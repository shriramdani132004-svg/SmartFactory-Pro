// HTTP streaming keeps JWT out of query strings and logs.
export function parseSseBlock(block) {
  const data = block.split(/\r?\n/).filter(s => s.startsWith('data:'))
    .map(s => s.slice(5).replace(/^ /, '')).join('\n');
  return data ? { data } : null;
}
export function openEventStream(url, token, { onEvent, onOpen, onError }) {
  const controller = new AbortController();
  let timer;
  async function connect() {
    try {
      const response = await fetch(url, { headers: { Authorization: 'Bearer ' + token, Accept: 'text/event-stream' }, signal: controller.signal });
      if (!response.ok || !response.body) {
        if ([401,403].includes(response.status)) { onError(); return; }
        throw Error('Stream unavailable');
      }
      onOpen();
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split(/\r?\n\r?\n/);
          buffer = chunks.pop();
          for (const block of chunks) { const event = parseSseBlock(block); if (event) onEvent(event); }
        }
      } finally { reader.releaseLock(); }
    } catch (err) {
      if (controller.signal.aborted) return;
    }
    if (!controller.signal.aborted) { onError(); timer = setTimeout(connect, 2000); }
  }
  connect();
  return { close() { controller.abort(); clearTimeout(timer); } };
}
