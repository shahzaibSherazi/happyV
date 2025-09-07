-- HappyV Backend Database Schema
-- SQL Server Database Schema

-- Users table for authentication and user management
CREATE TABLE users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    email NVARCHAR(255) NOT NULL UNIQUE,
    password NVARCHAR(255) NOT NULL,
    firstName NVARCHAR(100) NOT NULL,
    lastName NVARCHAR(100) NOT NULL,
    role NVARCHAR(50) NOT NULL DEFAULT 'user', -- 'user', 'admin'
    active BIT NOT NULL DEFAULT 1,
    createdAt DATETIME2 NOT NULL DEFAULT GETDATE(),
    updatedAt DATETIME2 NULL,
    lastLogin DATETIME2 NULL
);

-- Create indexes for better performance
CREATE INDEX IX_users_email ON users(email);
CREATE INDEX IX_users_active ON users(active);
CREATE INDEX IX_users_role ON users(role);

-- Insert default admin user (password: admin123)
-- Note: Change this password in production!
INSERT INTO users (email, password, firstName, lastName, role, active, createdAt)
VALUES (
    'admin@happyv.com', 
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.Gm.F5e', -- admin123
    'Admin', 
    'User', 
    'admin', 
    1, 
    GETDATE()
);

-- Purchased Orders table (from your existing setup)
-- Note: Adjust columns based on your actual requirements
CREATE TABLE purchased_orders (
    id INT IDENTITY(1,1) PRIMARY KEY,
    order_number NVARCHAR(100),
    customer_name NVARCHAR(255),
    customer_email NVARCHAR(255),
    product_name NVARCHAR(255),
    quantity INT,
    unit_price DECIMAL(10,2),
    total_amount DECIMAL(10,2),
    order_date DATETIME2 DEFAULT GETDATE(),
    status NVARCHAR(50) DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'cancelled'
    created_by INT,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 NULL,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Create indexes for purchased_orders
CREATE INDEX IX_purchased_orders_order_number ON purchased_orders(order_number);
CREATE INDEX IX_purchased_orders_customer_email ON purchased_orders(customer_email);
CREATE INDEX IX_purchased_orders_status ON purchased_orders(status);
CREATE INDEX IX_purchased_orders_order_date ON purchased_orders(order_date);

-- Sample data for purchased_orders
INSERT INTO purchased_orders (order_number, customer_name, customer_email, product_name, quantity, unit_price, total_amount, status)
VALUES 
    ('ORD-001', 'John Doe', 'john@example.com', 'Product A', 2, 25.99, 51.98, 'completed'),
    ('ORD-002', 'Jane Smith', 'jane@example.com', 'Product B', 1, 49.99, 49.99, 'processing'),
    ('ORD-003', 'Bob Johnson', 'bob@example.com', 'Product C', 3, 15.50, 46.50, 'pending');

-- Sessions table for token management (optional - for more advanced session handling)
CREATE TABLE user_sessions (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    token_hash NVARCHAR(255) NOT NULL,
    expires_at DATETIME2 NOT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    ip_address NVARCHAR(45),
    user_agent NVARCHAR(500),
    is_active BIT DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IX_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IX_user_sessions_token_hash ON user_sessions(token_hash);
CREATE INDEX IX_user_sessions_expires_at ON user_sessions(expires_at);

-- Audit log table for tracking important actions
CREATE TABLE audit_logs (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT,
    action NVARCHAR(100) NOT NULL,
    table_name NVARCHAR(100),
    record_id INT,
    old_values NVARCHAR(MAX),
    new_values NVARCHAR(MAX),
    ip_address NVARCHAR(45),
    user_agent NVARCHAR(500),
    created_at DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX IX_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IX_audit_logs_action ON audit_logs(action);
CREATE INDEX IX_audit_logs_created_at ON audit_logs(created_at);
