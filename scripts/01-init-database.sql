-- Restructured database schema to properly support item management with storage/in-use tracking
-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'store_manager', 'employee')),
  is_active BOOLEAN DEFAULT true,
  profile_image VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Redesigned inventory_items table to track storage vs in-use quantities
-- Create inventory_items table
CREATE TABLE IF NOT EXISTS inventory_items (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT,
  quantity_in_storage INTEGER NOT NULL DEFAULT 0,
  quantity_in_use INTEGER NOT NULL DEFAULT 0,
  quantity_total INTEGER NOT NULL DEFAULT 0,
  unit VARCHAR(50) NOT NULL,
  location VARCHAR(255),
  source VARCHAR(255),
  serial_number VARCHAR(255),
  receipt_path VARCHAR(500),
  image_path VARCHAR(500),
  added_by INTEGER NOT NULL REFERENCES users(id),
  updated_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- New table to track lending/borrowing transactions
-- Create lendings table (who borrowed what and when)
CREATE TABLE IF NOT EXISTS lendings (
  id SERIAL PRIMARY KEY,
  item_id INTEGER NOT NULL REFERENCES inventory_items(id),
  borrower_id INTEGER NOT NULL REFERENCES users(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  lent_by INTEGER NOT NULL REFERENCES users(id),
  lent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  returned_at TIMESTAMP,
  notes TEXT
);

-- Activity logs for tracking all system actions
-- Create activity_logs table
CREATE TABLE IF NOT EXISTS activity_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  item_id INTEGER REFERENCES inventory_items(id),
  lending_id INTEGER REFERENCES lendings(id),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_inventory_category ON inventory_items(category);
CREATE INDEX idx_inventory_added_by ON inventory_items(added_by);
CREATE INDEX idx_activity_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_created_at ON activity_logs(created_at);
CREATE INDEX idx_lendings_item_id ON lendings(item_id);
CREATE INDEX idx_lendings_borrower_id ON lendings(borrower_id);
CREATE INDEX idx_lendings_returned_at ON lendings(returned_at);
