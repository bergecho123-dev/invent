-- Seed users table
INSERT INTO users (name, email, password_hash, role, is_active) VALUES
('Admin User', 'admin@ims.local', '$2b$10$YjhF5C5wZzT5J5K5L5M5N5O5P5Q5R5S5T5U5V5W5X5Y5Z5A5B5C5', 'admin', true),
('Store Manager', 'manager@ims.local', '$2b$10$YjhF5C5wZzT5J5K5L5M5N5O5P5Q5R5S5T5U5V5W5X5Y5Z5A5B5C5', 'store_manager', true),
('Employee 1', 'employee1@ims.local', '$2b$10$YjhF5C5wZzT5J5K5L5M5N5O5P5Q5R5S5T5U5V5W5X5Y5Z5A5B5C5', 'employee', true),
('Employee 2', 'employee2@ims.local', '$2b$10$YjhF5C5wZzT5J5K5L5M5N5O5P5Q5R5S5T5U5V5W5X5Y5Z5A5B5C5', 'employee', true);

-- Fixed column names from 'quantity' to 'quantity_in_storage', 'quantity_in_use', 'quantity_total'
-- Seed inventory_items table
INSERT INTO inventory_items (name, category, description, quantity_in_storage, quantity_in_use, quantity_total, unit, location, source, serial_number, added_by, updated_by) VALUES
('Laptop Dell XPS 13', 'Electronics', 'High-performance laptop for development', 5, 2, 7, 'units', 'Storage Room A', 'Dell Supplier', 'DELL-XPS-001', 1, 1),
('Wireless Mouse', 'Accessories', 'USB wireless mouse', 15, 8, 23, 'units', 'Desk Storage', 'TechMart', 'MOUSE-001', 1, 1),
('USB-C Cable', 'Accessories', '2-meter USB-C charging cable', 50, 30, 80, 'units', 'Cable Box', 'Amazon', 'CABLE-001', 1, 1),
('Monitor Samsung 27"', 'Electronics', '4K UHD Monitor', 3, 5, 8, 'units', 'Storage Room B', 'Samsung Direct', 'MON-27-001', 1, 1),
('Keyboard Mechanical', 'Accessories', 'RGB Mechanical Keyboard', 10, 4, 14, 'units', 'Desk Storage', 'Corsair', 'KEY-RGB-001', 1, 1),
('Office Chair', 'Furniture', 'Ergonomic office chair', 8, 12, 20, 'units', 'Storage Room C', 'Furniture Plus', 'CHAIR-001', 1, 1),
('Desk Lamp', 'Accessories', 'LED Desk Lamp', 20, 5, 25, 'units', 'Lighting Storage', 'Philips', 'LAMP-LED-001', 1, 1),
('Notebook A4', 'Supplies', 'A4 Notebook 100 sheets', 100, 45, 145, 'units', 'Supply Closet', 'Staples', 'NB-A4-001', 1, 1),
('Pen Blue', 'Supplies', 'Blue ballpoint pen', 500, 200, 700, 'units', 'Supply Closet', 'Staples', 'PEN-BLUE-001', 1, 1),
('Desk Organizer', 'Accessories', 'Wooden desk organizer', 12, 6, 18, 'units', 'Desk Storage', 'Office Depot', 'ORG-001', 1, 1);
