-- Explicit IDs were used in V2/V4.1; generated IDs must start beyond existing rows.
SELECT setval(pg_get_serial_sequence('factory','factory_id'), GREATEST((SELECT MAX(factory_id) FROM factory), (SELECT last_value FROM factory_factory_id_seq)), true);
SELECT setval(pg_get_serial_sequence('production_lines','line_id'), GREATEST((SELECT MAX(line_id) FROM production_lines), (SELECT last_value FROM production_lines_line_id_seq)), true);
SELECT setval(pg_get_serial_sequence('machine_types','type_id'), GREATEST((SELECT MAX(type_id) FROM machine_types), (SELECT last_value FROM machine_types_type_id_seq)), true);
SELECT setval(pg_get_serial_sequence('materials','material_id'), GREATEST((SELECT MAX(material_id) FROM materials), (SELECT last_value FROM materials_material_id_seq)), true);
SELECT setval(pg_get_serial_sequence('products','product_id'), GREATEST((SELECT MAX(product_id) FROM products), (SELECT last_value FROM products_product_id_seq)), true);
SELECT setval(pg_get_serial_sequence('recipes','recipe_id'), GREATEST((SELECT MAX(recipe_id) FROM recipes), (SELECT last_value FROM recipes_recipe_id_seq)), true);
SELECT setval(pg_get_serial_sequence('users','user_id'), GREATEST((SELECT MAX(user_id) FROM users), (SELECT last_value FROM users_user_id_seq)), true);
