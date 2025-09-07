-- HappyV Backend Database Schema
-- MySQL Database Schema

-- Users table for authentication and user management
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
    lastLogin TIMESTAMP NULL
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_active ON users(active);
CREATE INDEX idx_users_role ON users(role);

-- Insert default admin user (password: admin123)
-- Note: Change this password in production!
INSERT IGNORE INTO users (email, password, firstName, lastName, role, active, createdAt)
VALUES (
    'admin@happyv.com', 
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.Gm.F5e', -- admin123
    'Admin', 
    'User', 
    'admin', 
    TRUE, 
    NOW()
);

-- Purchased Orders table (from your existing setup)
-- Note: Adjust columns based on your actual requirements
CREATE TABLE IF NOT EXISTS purchased_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(100),
    customer_name VARCHAR(255),
    customer_email VARCHAR(255),
    product_name VARCHAR(255),
    quantity INT,
    unit_price DECIMAL(10,2),
    total_amount DECIMAL(10,2),
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'pending',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Create indexes for purchased_orders
CREATE INDEX idx_purchased_orders_order_number ON purchased_orders(order_number);
CREATE INDEX idx_purchased_orders_customer_email ON purchased_orders(customer_email);
CREATE INDEX idx_purchased_orders_status ON purchased_orders(status);
CREATE INDEX idx_purchased_orders_order_date ON purchased_orders(order_date);

-- Sample data for purchased_orders
INSERT IGNORE INTO purchased_orders (order_number, customer_name, customer_email, product_name, quantity, unit_price, total_amount, status)
VALUES 
    ('ORD-001', 'John Doe', 'john@example.com', 'Product A', 2, 25.99, 51.98, 'completed'),
    ('ORD-002', 'Jane Smith', 'jane@example.com', 'Product B', 1, 49.99, 49.99, 'processing'),
    ('ORD-003', 'Bob Johnson', 'bob@example.com', 'Product C', 3, 15.50, 46.50, 'pending');

-- Sessions table for token management (optional - for more advanced session handling)
CREATE TABLE IF NOT EXISTS user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    user_agent VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token_hash ON user_sessions(token_hash);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);

-- Audit log table for tracking important actions
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(100),
    record_id INT,
    old_values TEXT,
    new_values TEXT,
    ip_address VARCHAR(45),
    user_agent VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
