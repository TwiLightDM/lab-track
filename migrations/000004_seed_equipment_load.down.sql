DELETE FROM equipments
WHERE inventory_number ~ '^LT-K6-[0-9]{5}$'
  AND serial_number = 'SN-' || inventory_number;
