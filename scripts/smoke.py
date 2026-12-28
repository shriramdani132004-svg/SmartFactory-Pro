"""Exercise the real PostgreSQL-backed simulation using a fresh local demo database."""
import concurrent.futures
import json
import time
import urllib.request
import urllib.error

BASE = "http://localhost:8080/api"

def req(path, body=None, token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    request = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body is not None else None, headers=headers)
    with urllib.request.urlopen(request, timeout=20) as response:
        return json.load(response)

def read_event(order_id, token):
    request = urllib.request.Request(BASE + f"/production-phases/events/{order_id}", headers={"Authorization":"Bearer "+token, "Accept":"text/event-stream"})
    with urllib.request.urlopen(request, timeout=15) as response:
        assert "text/event-stream" in response.headers["Content-Type"]
        while True:
            line = response.readline().decode()
            if not line:
                raise AssertionError("Event stream closed")
            if line.startswith("data:"):
                return json.loads(line[5:])

assert req("/health")["status"] == "UP"
try:
    req("/fleet")
except urllib.error.HTTPError as error:
    assert error.code == 401
else:
    raise AssertionError("Fleet must require authentication")

token = req("/auth/login", {"username":"admin", "password":"admin123"})["data"]["token"]
fleet = req("/fleet", token=token)
assert len(fleet) == 500 and len({m["lineCode"] for m in fleet}) == 10
print("Verified PostgreSQL fleet: 500 assets, 10 lines")
assert len(req("/production-orders/machine-capacities", token=token)) == 10
order = req("/production-orders", {"productId":1,"mangoQuantityKg":100,"bottleSizeMl":500,"priority":8,"deadline":None}, token)
assert order["status"] == "DRAFT"
assert req(f"/production-orders/{order['id']}/requirements-check", {}, token)["overallStatus"] == "READY"
order = req(f"/production-orders/{order['id']}/approve", {}, token)
assert order["status"] == "READY" and len(order["phases"]) == 10
print("Order created, checked and approved with 10 persisted phases")
phase = order["phases"][0]["id"]
with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
    event = pool.submit(read_event, order["id"], token)
    time.sleep(.5)
    assert req(f"/production-phases/{phase}/start", {}, token)["status"] == "RUNNING"
    assert event.result(timeout=20)["eventType"]
    print("Authenticated SSE event received")
for _ in range(30):
    time.sleep(.5)
    if not req(f"/production-phases/{phase}/status", token=token)["executing"]:
        break
else:
    raise AssertionError("Phase did not finish")
detail = req(f"/production-orders/{order['id']}", token=token)
assert detail["phases"][0]["status"] == "WAITING_FOR_QUALITY"
materials = req("/inventory", token=token)
assert any(m["materialCode"].startswith("INTERM-") and m["currentQuantity"] > 0 for m in materials)
assert any(m["materialCode"].startswith("WASTE-") and m["currentQuantity"] > 0 for m in materials)
print("Phase completed; output and generated-waste balances persisted.")
