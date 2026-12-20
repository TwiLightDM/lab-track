BEGIN;

DO $$
BEGIN
    IF (SELECT count(*) FROM equipments WHERE deleted_at IS NULL) <> 6
        OR EXISTS (SELECT 1 FROM equipments WHERE inventory_number LIKE 'LT-K6-%')
    THEN
        RAISE EXCEPTION 'Use a dedicated database with the six default equipment records';
    END IF;
END;
$$;

WITH models (model_id, category, name, description) AS (
    VALUES
        (0, 'Микроскопы', 'Микроскоп бинокулярный M-110', 'Оптическая система 40–1000×, светодиодная подсветка.'),
        (1, 'Микроскопы', 'Микроскоп исследовательский M-240', 'Тринокулярная насадка, фазовый контраст, держатель камеры.'),
        (2, 'Центрифуги', 'Центрифуга настольная C-320', 'Ротор на 24 пробирки по 2 мл, до 15 000 об/мин.'),
        (3, 'Центрифуги', 'Центрифуга с охлаждением C-450', 'Ротор на 8 пробирок по 50 мл, температурный диапазон от −10 до +40 °C.'),
        (4, 'Измерительные приборы', 'Термометр цифровой T-25', 'Диапазон от −50 до +200 °C, выносной зонд Pt100.'),
        (5, 'Измерительные приборы', 'Манометр цифровой P-40', 'Диапазон 0–10 МПа, класс точности 0,25.')
), rooms (room_index, address, room) AS (
    VALUES
        (0, 'ул. Ленина, д. 10', 101),
        (1, 'ул. Ленина, д. 10', 102),
        (2, 'ул. Ленина, д. 10', 103),
        (3, 'пр. Мира, д. 25', 201),
        (4, 'пр. Мира, д. 25', 202)
)
INSERT INTO equipments (
    name, inventory_number, serial_number, state, description,
    category_id, location_id, created_at, updated_at
)
SELECT
    model.name,
    'LT-K6-' || lpad(n::text, 5, '0'),
    'SN-LT-K6-' || lpad(n::text, 5, '0'),
    CASE
        WHEN n * 37 % 100 < 52 THEN 'in_use'
        WHEN n * 37 % 100 < 82 THEN 'idle'
        WHEN n * 37 % 100 < 92 THEN 'maintenance_required'
        WHEN n * 37 % 100 < 98 THEN 'in_repair'
        ELSE 'written_off'
    END,
    model.description,
    (SELECT id FROM equipment_categories WHERE name = model.category AND deleted_at IS NULL),
    (SELECT id FROM locations WHERE address = room.address AND locations.room = room.room AND deleted_at IS NULL),
    TIMESTAMP '2022-01-01' + (n % 1200) * INTERVAL '1 day',
    TIMESTAMP '2025-06-01' + (n % 150) * INTERVAL '1 day'
FROM generate_series(1, 9994) AS sequence(n)
JOIN models AS model ON model.model_id = (n - 1) % 6
JOIN rooms AS room ON room.room_index = ((n - 1) / 6) % 5;

COMMIT;
