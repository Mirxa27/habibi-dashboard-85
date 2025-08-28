-- Complete Database Schema for Habibi Dashboard
-- PostgreSQL Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS property_managers CASCADE;
DROP TABLE IF EXISTS property_amenities CASCADE;
DROP TABLE IF EXISTS property_images CASCADE;
DROP TABLE IF EXISTS maintenance_requests CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS investments CASCADE;
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS system_settings CASCADE;
DROP TABLE IF EXISTS properties CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS roles CASCADE;
DROP TABLE IF EXISTS permissions CASCADE;
DROP TABLE IF EXISTS role_permissions CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;

-- Roles table for RBAC
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    is_system BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Permissions table
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resource VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(resource, action)
);

-- Role-Permission mapping
CREATE TABLE role_permissions (
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (role_id, permission_id)
);

-- Users table with enhanced fields
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone_number VARCHAR(20),
    profile_picture TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    is_superuser BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255),
    reset_token VARCHAR(255),
    reset_token_expires TIMESTAMP,
    last_login TIMESTAMP,
    login_attempts INT DEFAULT 0,
    locked_until TIMESTAMP,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret VARCHAR(255),
    preferences JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User-Role mapping
CREATE TABLE user_roles (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    assigned_by UUID REFERENCES users(id),
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id)
);

-- Properties table with comprehensive fields
CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    property_type VARCHAR(50) NOT NULL, -- apartment, villa, office, retail, warehouse
    status VARCHAR(50) DEFAULT 'draft', -- draft, active, inactive, sold, rented
    address_line1 VARCHAR(255),
    address_line2 VARCHAR(255),
    city VARCHAR(100),
    state_province VARCHAR(100),
    postal_code VARCHAR(20),
    country VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    size_sqft DECIMAL(10, 2),
    bedrooms INT,
    bathrooms DECIMAL(3, 1),
    parking_spaces INT,
    year_built INT,
    price DECIMAL(15, 2),
    rental_price DECIMAL(10, 2),
    currency VARCHAR(3) DEFAULT 'USD',
    is_featured BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE,
    available_from DATE,
    minimum_lease_term INT, -- in months
    maximum_occupancy INT,
    pet_policy VARCHAR(50),
    smoking_allowed BOOLEAN DEFAULT FALSE,
    utilities_included JSONB DEFAULT '[]',
    property_features JSONB DEFAULT '[]',
    nearby_amenities JSONB DEFAULT '[]',
    house_rules TEXT,
    cancellation_policy TEXT,
    check_in_time TIME,
    check_out_time TIME,
    security_deposit DECIMAL(10, 2),
    cleaning_fee DECIMAL(10, 2),
    service_fee_percentage DECIMAL(5, 2),
    tax_percentage DECIMAL(5, 2),
    virtual_tour_url TEXT,
    floor_plan_url TEXT,
    energy_rating VARCHAR(10),
    total_views INT DEFAULT 0,
    average_rating DECIMAL(3, 2),
    total_reviews INT DEFAULT 0,
    seo_title VARCHAR(255),
    seo_description TEXT,
    seo_keywords TEXT[],
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Property managers association table
CREATE TABLE property_managers (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'manager', -- manager, maintenance, cleaner
    permissions JSONB DEFAULT '{}',
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by UUID REFERENCES users(id),
    PRIMARY KEY (user_id, property_id)
);

-- Property amenities
CREATE TABLE property_amenities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    category VARCHAR(50), -- kitchen, bathroom, entertainment, security, outdoor
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    is_premium BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Property images
CREATE TABLE property_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    thumbnail_url TEXT,
    caption VARCHAR(255),
    image_type VARCHAR(50), -- main, bedroom, bathroom, kitchen, exterior, amenity
    display_order INT DEFAULT 0,
    is_primary BOOLEAN DEFAULT FALSE,
    width INT,
    height INT,
    size_bytes INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bookings table with comprehensive tracking
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    booking_reference VARCHAR(20) UNIQUE NOT NULL,
    status VARCHAR(50) DEFAULT 'pending', -- pending, confirmed, cancelled, completed, no_show
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    guests_count INT DEFAULT 1,
    adults_count INT DEFAULT 1,
    children_count INT DEFAULT 0,
    infants_count INT DEFAULT 0,
    base_price DECIMAL(10, 2),
    cleaning_fee DECIMAL(10, 2),
    service_fee DECIMAL(10, 2),
    taxes DECIMAL(10, 2),
    total_amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_status VARCHAR(50) DEFAULT 'pending', -- pending, partial, paid, refunded
    payment_method VARCHAR(50),
    payment_reference VARCHAR(255),
    special_requests TEXT,
    guest_notes TEXT,
    host_notes TEXT,
    check_in_time TIME,
    check_out_time TIME,
    actual_check_in TIMESTAMP,
    actual_check_out TIMESTAMP,
    cancellation_date TIMESTAMP,
    cancellation_reason TEXT,
    refund_amount DECIMAL(10, 2),
    refund_status VARCHAR(50),
    rating INT CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    review_date TIMESTAMP,
    host_rating INT CHECK (host_rating >= 1 AND host_rating <= 5),
    host_review TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Investments table
CREATE TABLE investments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    investor_id UUID REFERENCES users(id) ON DELETE CASCADE,
    investment_type VARCHAR(50), -- equity, debt, hybrid
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    share_percentage DECIMAL(5, 2),
    investment_date DATE NOT NULL,
    maturity_date DATE,
    expected_return DECIMAL(5, 2),
    actual_return DECIMAL(5, 2),
    status VARCHAR(50) DEFAULT 'active', -- pending, active, matured, withdrawn, defaulted
    contract_url TEXT,
    terms TEXT,
    risk_level VARCHAR(20), -- low, medium, high
    payment_schedule VARCHAR(50), -- monthly, quarterly, annually, at_maturity
    last_payment_date DATE,
    next_payment_date DATE,
    total_paid DECIMAL(15, 2) DEFAULT 0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Financial transactions
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
    booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
    investment_id UUID REFERENCES investments(id) ON DELETE SET NULL,
    transaction_type VARCHAR(50) NOT NULL, -- payment, refund, payout, fee, commission
    category VARCHAR(50), -- rent, booking, investment, maintenance, utilities
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed, reversed
    payment_method VARCHAR(50),
    payment_gateway VARCHAR(50),
    gateway_transaction_id VARCHAR(255),
    gateway_response JSONB,
    description TEXT,
    reference_number VARCHAR(50) UNIQUE,
    from_account VARCHAR(255),
    to_account VARCHAR(255),
    fee_amount DECIMAL(10, 2),
    net_amount DECIMAL(15, 2),
    processed_at TIMESTAMP,
    failed_at TIMESTAMP,
    failure_reason TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance requests
CREATE TABLE maintenance_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    reported_by UUID REFERENCES users(id) ON DELETE SET NULL,
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50), -- plumbing, electrical, hvac, appliance, structural, other
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, urgent
    status VARCHAR(50) DEFAULT 'open', -- open, in_progress, on_hold, resolved, closed
    estimated_cost DECIMAL(10, 2),
    actual_cost DECIMAL(10, 2),
    scheduled_date DATE,
    completed_date DATE,
    resolution_notes TEXT,
    attachments JSONB DEFAULT '[]',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Documents storage
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    document_type VARCHAR(50), -- contract, invoice, receipt, report, legal, insurance
    title VARCHAR(255) NOT NULL,
    description TEXT,
    file_url TEXT NOT NULL,
    file_name VARCHAR(255),
    file_size INT,
    mime_type VARCHAR(100),
    is_public BOOLEAN DEFAULT FALSE,
    expiry_date DATE,
    tags TEXT[],
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- booking, payment, maintenance, system, marketing
    title VARCHAR(255) NOT NULL,
    message TEXT,
    action_url TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    priority VARCHAR(20) DEFAULT 'normal', -- low, normal, high, urgent
    expires_at TIMESTAMP,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50),
    resource_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    request_id VARCHAR(100),
    response_status INT,
    duration_ms INT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System settings for admin configuration
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category VARCHAR(50) NOT NULL,
    key VARCHAR(100) NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    is_encrypted BOOLEAN DEFAULT FALSE,
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(category, key)
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_is_active ON users(is_active);
CREATE INDEX idx_properties_owner ON properties(owner_id);
CREATE INDEX idx_properties_status ON properties(status);
CREATE INDEX idx_properties_city ON properties(city);
CREATE INDEX idx_properties_type ON properties(property_type);
CREATE INDEX idx_properties_price ON properties(price);
CREATE INDEX idx_bookings_property ON bookings(property_id);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_dates ON bookings(check_in_date, check_out_date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_property ON transactions(property_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_date ON transactions(created_at);
CREATE INDEX idx_investments_property ON investments(property_id);
CREATE INDEX idx_investments_investor ON investments(investor_id);
CREATE INDEX idx_maintenance_property ON maintenance_requests(property_id);
CREATE INDEX idx_maintenance_status ON maintenance_requests(status);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);

-- Create update timestamp trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update trigger to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_properties_updated_at BEFORE UPDATE ON properties
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_investments_updated_at BEFORE UPDATE ON investments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maintenance_requests_updated_at BEFORE UPDATE ON maintenance_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_system_settings_updated_at BEFORE UPDATE ON system_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default roles
INSERT INTO roles (name, description, is_system) VALUES
    ('super_admin', 'Full system access', true),
    ('admin', 'Administrative access', true),
    ('property_owner', 'Property owner access', true),
    ('property_manager', 'Property management access', true),
    ('investor', 'Investment access', true),
    ('tenant', 'Tenant/Guest access', true),
    ('maintenance_staff', 'Maintenance staff access', true),
    ('viewer', 'Read-only access', true);

-- Insert default permissions
INSERT INTO permissions (resource, action, description) VALUES
    -- User permissions
    ('users', 'create', 'Create new users'),
    ('users', 'read', 'View user details'),
    ('users', 'update', 'Update user information'),
    ('users', 'delete', 'Delete users'),
    ('users', 'manage_roles', 'Manage user roles'),
    
    -- Property permissions
    ('properties', 'create', 'Create new properties'),
    ('properties', 'read', 'View property details'),
    ('properties', 'update', 'Update property information'),
    ('properties', 'delete', 'Delete properties'),
    ('properties', 'manage_all', 'Manage all properties'),
    
    -- Booking permissions
    ('bookings', 'create', 'Create new bookings'),
    ('bookings', 'read', 'View booking details'),
    ('bookings', 'update', 'Update booking information'),
    ('bookings', 'delete', 'Cancel bookings'),
    ('bookings', 'manage_all', 'Manage all bookings'),
    
    -- Investment permissions
    ('investments', 'create', 'Create new investments'),
    ('investments', 'read', 'View investment details'),
    ('investments', 'update', 'Update investment information'),
    ('investments', 'delete', 'Delete investments'),
    ('investments', 'manage_all', 'Manage all investments'),
    
    -- Financial permissions
    ('transactions', 'create', 'Create transactions'),
    ('transactions', 'read', 'View transaction details'),
    ('transactions', 'update', 'Update transactions'),
    ('transactions', 'delete', 'Delete transactions'),
    ('transactions', 'manage_all', 'Manage all transactions'),
    
    -- Maintenance permissions
    ('maintenance', 'create', 'Create maintenance requests'),
    ('maintenance', 'read', 'View maintenance requests'),
    ('maintenance', 'update', 'Update maintenance requests'),
    ('maintenance', 'delete', 'Delete maintenance requests'),
    ('maintenance', 'manage_all', 'Manage all maintenance'),
    
    -- System permissions
    ('system', 'manage_settings', 'Manage system settings'),
    ('system', 'view_logs', 'View audit logs'),
    ('system', 'manage_users', 'Manage all users'),
    ('system', 'view_analytics', 'View system analytics'),
    ('system', 'manage_roles', 'Manage roles and permissions');

-- Assign permissions to roles
-- Super Admin gets all permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p WHERE r.name = 'super_admin';

-- Admin gets most permissions except system management
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.name = 'admin' AND p.resource != 'system';

-- Property Owner permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.name = 'property_owner' 
AND (
    (p.resource = 'properties' AND p.action IN ('create', 'read', 'update', 'delete')) OR
    (p.resource = 'bookings' AND p.action IN ('read', 'update')) OR
    (p.resource = 'transactions' AND p.action = 'read') OR
    (p.resource = 'maintenance' AND p.action IN ('create', 'read', 'update'))
);

-- Property Manager permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.name = 'property_manager' 
AND (
    (p.resource = 'properties' AND p.action IN ('read', 'update')) OR
    (p.resource = 'bookings' AND p.action IN ('create', 'read', 'update')) OR
    (p.resource = 'maintenance' AND p.action IN ('create', 'read', 'update'))
);

-- Investor permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.name = 'investor' 
AND (
    (p.resource = 'investments' AND p.action IN ('create', 'read')) OR
    (p.resource = 'properties' AND p.action = 'read') OR
    (p.resource = 'transactions' AND p.action = 'read')
);

-- Tenant permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.name = 'tenant' 
AND (
    (p.resource = 'bookings' AND p.action IN ('create', 'read')) OR
    (p.resource = 'properties' AND p.action = 'read') OR
    (p.resource = 'maintenance' AND p.action IN ('create', 'read'))
);

-- Create super admin user (password will be hashed by the application)
-- Default password: Admin@123! (must be changed on first login)
INSERT INTO users (
    email, 
    hashed_password, 
    first_name, 
    last_name, 
    is_active, 
    is_superuser, 
    is_verified
) VALUES (
    'admin@habibi.com',
    '$2b$12$iWYZRG.VxWYZRG.VxWYZRG.VxWYZRG.VxWYZRG.VxWYZRG.VxWYZRG.', -- Placeholder, will be updated by app
    'Super',
    'Admin',
    true,
    true,
    true
);

-- Assign super_admin role to the super admin user
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r 
WHERE u.email = 'admin@habibi.com' AND r.name = 'super_admin';

-- Insert default system settings
INSERT INTO system_settings (category, key, value, description, is_public) VALUES
    ('general', 'site_name', '"Habibi Property Management"', 'Site name', true),
    ('general', 'site_url', '"https://habibi.com"', 'Site URL', true),
    ('general', 'support_email', '"support@habibi.com"', 'Support email', true),
    ('general', 'default_currency', '"USD"', 'Default currency', true),
    ('general', 'timezone', '"UTC"', 'System timezone', true),
    
    ('booking', 'min_booking_days', '1', 'Minimum booking days', true),
    ('booking', 'max_booking_days', '365', 'Maximum booking days', true),
    ('booking', 'booking_buffer_hours', '24', 'Hours between bookings', false),
    ('booking', 'cancellation_hours', '48', 'Hours before check-in for cancellation', true),
    
    ('payment', 'service_fee_percentage', '5', 'Service fee percentage', false),
    ('payment', 'tax_percentage', '10', 'Default tax percentage', false),
    ('payment', 'payment_gateways', '["stripe", "paypal"]', 'Enabled payment gateways', false),
    
    ('email', 'smtp_host', '"smtp.gmail.com"', 'SMTP host', false),
    ('email', 'smtp_port', '587', 'SMTP port', false),
    ('email', 'smtp_secure', 'true', 'Use TLS/SSL', false),
    
    ('security', 'max_login_attempts', '5', 'Maximum login attempts', false),
    ('security', 'lockout_duration_minutes', '30', 'Account lockout duration', false),
    ('security', 'password_min_length', '8', 'Minimum password length', true),
    ('security', 'require_2fa', 'false', 'Require 2FA for all users', false),
    ('security', 'session_timeout_minutes', '60', 'Session timeout in minutes', false),
    
    ('api', 'rate_limit_requests', '100', 'API rate limit per minute', false),
    ('api', 'cors_origins', '["http://localhost:3000", "https://habibi.com"]', 'Allowed CORS origins', false),
    
    ('features', 'enable_investments', 'true', 'Enable investment features', false),
    ('features', 'enable_maintenance', 'true', 'Enable maintenance requests', false),
    ('features', 'enable_chat', 'true', 'Enable chat features', false),
    ('features', 'enable_analytics', 'true', 'Enable analytics dashboard', false);

-- Create views for common queries
CREATE OR REPLACE VIEW property_overview AS
SELECT 
    p.*,
    u.email as owner_email,
    u.first_name as owner_first_name,
    u.last_name as owner_last_name,
    COUNT(DISTINCT b.id) as total_bookings,
    COUNT(DISTINCT i.id) as total_investments,
    COALESCE(SUM(i.amount), 0) as total_investment_amount
FROM properties p
LEFT JOIN users u ON p.owner_id = u.id
LEFT JOIN bookings b ON p.id = b.property_id
LEFT JOIN investments i ON p.id = i.property_id
GROUP BY p.id, u.id;

CREATE OR REPLACE VIEW user_dashboard_stats AS
SELECT 
    u.id,
    u.email,
    COUNT(DISTINCT p.id) as owned_properties,
    COUNT(DISTINCT b.id) as total_bookings,
    COUNT(DISTINCT i.id) as total_investments,
    COALESCE(SUM(t.amount), 0) as total_transactions
FROM users u
LEFT JOIN properties p ON u.id = p.owner_id
LEFT JOIN bookings b ON u.id = b.user_id
LEFT JOIN investments i ON u.id = i.investor_id
LEFT JOIN transactions t ON u.id = t.user_id
GROUP BY u.id;

-- Grant appropriate permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO postgres;