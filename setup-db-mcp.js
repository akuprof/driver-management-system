console.log('🚀 Driver Management System Database Setup');
console.log('==========================================');
console.log('');
console.log('📋 Next Steps:');
console.log('');
console.log('1. Go to your Supabase dashboard:');
console.log('   https://supabase.com/dashboard/project/cznbiwvqjfbibwhswfii');
console.log('');
console.log('2. Navigate to SQL Editor');
console.log('');
console.log('3. Copy and paste this SQL script:');
console.log('');

const setupSQL = `
-- ==================================================
-- DRIVER MANAGEMENT SYSTEM - COMPLETE DATABASE SETUP
-- ==================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==================================================
-- CORE TABLES
-- ==================================================

-- Drivers table
CREATE TABLE IF NOT EXISTS drivers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    license_number VARCHAR(50) UNIQUE,
    license_expiry DATE,
    hire_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave')),
    safety_score INTEGER DEFAULT 100 CHECK (safety_score >= 0 AND safety_score <= 100),
    performance_rating DECIMAL(3,2) DEFAULT 0.00 CHECK (performance_rating >= 0 AND performance_rating <= 5),
    current_vehicle_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    vin VARCHAR(17) UNIQUE,
    plate_number VARCHAR(20) UNIQUE NOT NULL,
    make VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    year INTEGER CHECK (year > 1900 AND year <= EXTRACT(YEAR FROM NOW()) + 1),
    fuel_type VARCHAR(20) DEFAULT 'diesel' CHECK (fuel_type IN ('diesel', 'petrol', 'electric', 'hybrid')),
    status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'in_use', 'maintenance', 'retired')),
    odometer INTEGER DEFAULT 0,
    fuel_capacity DECIMAL(6,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trips table
CREATE TABLE IF NOT EXISTS trips (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
    vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
    route_start VARCHAR(200) NOT NULL,
    route_end VARCHAR(200) NOT NULL,
    planned_start TIMESTAMP WITH TIME ZONE,
    planned_end TIMESTAMP WITH TIME ZONE,
    actual_start TIMESTAMP WITH TIME ZONE,
    actual_end TIMESTAMP WITH TIME ZONE,
    distance_km DECIMAL(8,2),
    fuel_used DECIMAL(6,2),
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    safety_events JSONB DEFAULT '[]'::jsonb,
    delivery_status BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payroll runs table
CREATE TABLE IF NOT EXISTS payroll_runs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'processing', 'completed', 'cancelled')),
    total_amount DECIMAL(12,2),
    processed_by UUID REFERENCES drivers(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Payslips table
CREATE TABLE IF NOT EXISTS payslips (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    payroll_run_id UUID REFERENCES payroll_runs(id) ON DELETE CASCADE,
    driver_id UUID REFERENCES drivers(id) ON DELETE CASCADE,
    base_salary DECIMAL(10,2) NOT NULL DEFAULT 0,
    safety_bonus DECIMAL(10,2) DEFAULT 0,
    fuel_efficiency_bonus DECIMAL(10,2) DEFAULT 0,
    overtime_bonus DECIMAL(10,2) DEFAULT 0,
    deductions DECIMAL(10,2) DEFAULT 0,
    gross_salary DECIMAL(10,2) GENERATED ALWAYS AS (base_salary + safety_bonus + fuel_efficiency_bonus + overtime_bonus) STORED,
    net_salary DECIMAL(10,2) GENERATED ALWAYS AS (base_salary + safety_bonus + fuel_efficiency_bonus + overtime_bonus - deductions) STORED,
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'paid')),
    pdf_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Vehicle issues/defects table
CREATE TABLE IF NOT EXISTS vehicle_issues (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE,
    driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'cancelled')),
    photos JSONB DEFAULT '[]'::jsonb,
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- DVIR (Driver Vehicle Inspection Report) table
CREATE TABLE IF NOT EXISTS dvir_reports (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
    driver_id UUID REFERENCES drivers(id) ON DELETE CASCADE,
    vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE,
    inspection_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    checklist_items JSONB NOT NULL,
    defects_found JSONB DEFAULT '[]'::jsonb,
    overall_status VARCHAR(20) DEFAULT 'pass' CHECK (overall_status IN ('pass', 'fail', 'conditional')),
    driver_signature TEXT,
    odometer_reading INTEGER,
    fuel_level INTEGER CHECK (fuel_level >= 0 AND fuel_level <= 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User roles table for authentication
CREATE TABLE IF NOT EXISTS user_roles (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    driver_id UUID REFERENCES drivers(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('driver', 'admin', 'payroll', 'maintenance')),
    permissions JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, role)
);

-- ==================================================
-- INDEXES FOR PERFORMANCE
-- ==================================================

-- Drivers indexes
CREATE INDEX IF NOT EXISTS idx_drivers_email ON drivers(email);
CREATE INDEX IF NOT EXISTS idx_drivers_status ON drivers(status);
CREATE INDEX IF NOT EXISTS idx_drivers_license_expiry ON drivers(license_expiry);
CREATE INDEX IF NOT EXISTS idx_drivers_performance ON drivers(performance_rating);
CREATE INDEX IF NOT EXISTS idx_drivers_safety ON drivers(safety_score);

-- Vehicles indexes
CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status);
CREATE INDEX IF NOT EXISTS idx_vehicles_plate ON vehicles(plate_number);
CREATE INDEX IF NOT EXISTS idx_vehicles_vin ON vehicles(vin);

-- Trips indexes
CREATE INDEX IF NOT EXISTS idx_trips_driver_id ON trips(driver_id);
CREATE INDEX IF NOT EXISTS idx_trips_vehicle_id ON trips(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_trips_status ON trips(status);
CREATE INDEX IF NOT EXISTS idx_trips_planned_start ON trips(planned_start);
CREATE INDEX IF NOT EXISTS idx_trips_actual_start ON trips(actual_start);
CREATE INDEX IF NOT EXISTS idx_trips_created_at ON trips(created_at);

-- Payroll indexes
CREATE INDEX IF NOT EXISTS idx_payroll_runs_period ON payroll_runs(period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_payroll_runs_status ON payroll_runs(status);
CREATE INDEX IF NOT EXISTS idx_payslips_driver_id ON payslips(driver_id);
CREATE INDEX IF NOT EXISTS idx_payslips_payroll_run ON payslips(payroll_run_id);
CREATE INDEX IF NOT EXISTS idx_payslips_status ON payslips(status);

-- Issues indexes
CREATE INDEX IF NOT EXISTS idx_issues_vehicle_id ON vehicle_issues(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_issues_driver_id ON vehicle_issues(driver_id);
CREATE INDEX IF NOT EXISTS idx_issues_status ON vehicle_issues(status);
CREATE INDEX IF NOT EXISTS idx_issues_severity ON vehicle_issues(severity);
CREATE INDEX IF NOT EXISTS idx_issues_created_at ON vehicle_issues(created_at);

-- DVIR indexes
CREATE INDEX IF NOT EXISTS idx_dvir_trip_id ON dvir_reports(trip_id);
CREATE INDEX IF NOT EXISTS idx_dvir_driver_id ON dvir_reports(driver_id);
CREATE INDEX IF NOT EXISTS idx_dvir_vehicle_id ON dvir_reports(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_dvir_date ON dvir_reports(inspection_date);

-- User roles indexes
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_driver_id ON user_roles(driver_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON user_roles(role);

-- ==================================================
-- ROW LEVEL SECURITY SETUP
-- ==================================================

-- Enable RLS on all tables
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE payslips ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE dvir_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- ==================================================
-- RLS POLICIES - DRIVERS TABLE
-- ==================================================

-- Drivers can view their own profile
DROP POLICY IF EXISTS "Drivers can view own profile" ON drivers;
CREATE POLICY "Drivers can view own profile" ON drivers
    FOR SELECT USING (
        id IN (
            SELECT driver_id FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'driver'
        )
    );

-- Drivers can update their own profile
DROP POLICY IF EXISTS "Drivers can update own profile" ON drivers;
CREATE POLICY "Drivers can update own profile" ON drivers
    FOR UPDATE USING (
        id IN (
            SELECT driver_id FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'driver'
        )
    );

-- Admins can manage all drivers
DROP POLICY IF EXISTS "Admins can manage all drivers" ON drivers;
CREATE POLICY "Admins can manage all drivers" ON drivers
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

-- ==================================================
-- RLS POLICIES - VEHICLES TABLE
-- ==================================================

-- All authenticated users can view vehicles
DROP POLICY IF EXISTS "Authenticated users can view vehicles" ON vehicles;
CREATE POLICY "Authenticated users can view vehicles" ON vehicles
    FOR SELECT USING (auth.role() = 'authenticated');

-- Admins can manage vehicles
DROP POLICY IF EXISTS "Admins can manage vehicles" ON vehicles;
CREATE POLICY "Admins can manage vehicles" ON vehicles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

-- ==================================================
-- RLS POLICIES - TRIPS TABLE
-- ==================================================

-- Drivers can view their own trips
DROP POLICY IF EXISTS "Drivers can view own trips" ON trips;
CREATE POLICY "Drivers can view own trips" ON trips
    FOR SELECT USING (
        driver_id IN (
            SELECT driver_id FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'driver'
        )
    );

-- Drivers can update their own trips
DROP POLICY IF EXISTS "Drivers can update own trips" ON trips;
CREATE POLICY "Drivers can update own trips" ON trips
    FOR UPDATE USING (
        driver_id IN (
            SELECT driver_id FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'driver'
        )
    );

-- Admins can manage all trips
DROP POLICY IF EXISTS "Admins can manage all trips" ON trips;
CREATE POLICY "Admins can manage all trips" ON trips
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

-- ==================================================
-- RLS POLICIES - PAYROLL TABLES
-- ==================================================

-- Admins and payroll staff can manage payroll runs
DROP POLICY IF EXISTS "Admins can manage payroll runs" ON payroll_runs;
CREATE POLICY "Admins can manage payroll runs" ON payroll_runs
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_roles 
            WHERE user_id = auth.uid() AND role IN ('admin', 'payroll')
        )
    );

-- Drivers can view their own payslips
DROP POLICY IF EXISTS "Drivers can view own payslips" ON payslips;
CREATE POLICY "Drivers can view own payslips" ON payslips
    FOR SELECT USING (
        driver_id IN (
            SELECT driver_id FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'driver'
        )
    );

-- Admins and payroll can manage payslips
DROP POLICY IF EXISTS "Admins can manage payslips" ON payslips;
CREATE POLICY "Admins can manage payslips" ON payslips
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_roles 
            WHERE user_id = auth.uid() AND role IN ('admin', 'payroll')
        )
    );

-- ==================================================
-- RLS POLICIES - VEHICLE ISSUES TABLE
-- ==================================================

-- Drivers can create issues for their assigned vehicles
DROP POLICY IF EXISTS "Drivers can report vehicle issues" ON vehicle_issues;
CREATE POLICY "Drivers can report vehicle issues" ON vehicle_issues
    FOR INSERT WITH CHECK (
        driver_id IN (
            SELECT driver_id FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'driver'
        )
    );

-- Drivers can view issues they reported
DROP POLICY IF EXISTS "Drivers can view own reported issues" ON vehicle_issues;
CREATE POLICY "Drivers can view own reported issues" ON vehicle_issues
    FOR SELECT USING (
        driver_id IN (
            SELECT driver_id FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'driver'
        )
    );

-- Admins can manage all vehicle issues
DROP POLICY IF EXISTS "Admins can manage all vehicle issues" ON vehicle_issues;
CREATE POLICY "Admins can manage all vehicle issues" ON vehicle_issues
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_roles 
            WHERE user_id = auth.uid() AND role IN ('admin', 'maintenance')
        )
    );

-- ==================================================
-- RLS POLICIES - DVIR REPORTS TABLE
-- ==================================================

-- Drivers can create DVIR reports for their trips
DROP POLICY IF EXISTS "Drivers can create DVIR reports" ON dvir_reports;
CREATE POLICY "Drivers can create DVIR reports" ON dvir_reports
    FOR INSERT WITH CHECK (
        driver_id IN (
            SELECT driver_id FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'driver'
        )
    );

-- Drivers can view their own DVIR reports
DROP POLICY IF EXISTS "Drivers can view own DVIR reports" ON dvir_reports;
CREATE POLICY "Drivers can view own DVIR reports" ON dvir_reports
    FOR SELECT USING (
        driver_id IN (
            SELECT driver_id FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'driver'
        )
    );

-- Admins can view all DVIR reports
DROP POLICY IF EXISTS "Admins can view all DVIR reports" ON dvir_reports;
CREATE POLICY "Admins can view all DVIR reports" ON dvir_reports
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

-- ==================================================
-- RLS POLICIES - USER ROLES TABLE
-- ==================================================

-- Users can view their own roles
DROP POLICY IF EXISTS "Users can view own roles" ON user_roles;
CREATE POLICY "Users can view own roles" ON user_roles
    FOR SELECT USING (user_id = auth.uid());

-- Admins can manage all user roles
DROP POLICY IF EXISTS "Admins can manage user roles" ON user_roles;
CREATE POLICY "Admins can manage user roles" ON user_roles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_roles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

-- ==================================================
-- HELPER FUNCTIONS
-- ==================================================

-- Function to get user claims
CREATE OR REPLACE FUNCTION get_user_claims(user_id uuid)
RETURNS json
LANGUAGE sql
STABLE
AS $$
    SELECT json_build_object(
        'role', ur.role,
        'driver_id', ur.driver_id,
        'permissions', ur.permissions
    )
    FROM user_roles ur
    WHERE ur.user_id = get_user_claims.user_id
    LIMIT 1;
$$;

-- Function to update driver performance rating
CREATE OR REPLACE FUNCTION update_driver_performance()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    -- Update performance rating based on completed trips
    UPDATE drivers 
    SET performance_rating = (
        SELECT COALESCE(AVG(
            CASE 
                WHEN t.delivery_status = true THEN 5.0
                WHEN t.status = 'completed' THEN 4.0
                ELSE 2.0
            END
        ), 0.0)
        FROM trips t 
        WHERE t.driver_id = NEW.driver_id 
        AND t.status = 'completed'
        AND t.created_at >= NOW() - INTERVAL '30 days'
    )
    WHERE id = NEW.driver_id;
    
    RETURN NEW;
END;
$$;

-- Trigger to update performance on trip completion
DROP TRIGGER IF EXISTS trigger_update_driver_performance ON trips;
CREATE TRIGGER trigger_update_driver_performance
    AFTER UPDATE OF status ON trips
    FOR EACH ROW
    WHEN (NEW.status = 'completed')
    EXECUTE FUNCTION update_driver_performance();

-- ==================================================
-- SAMPLE DATA INSERT
-- ==================================================

-- Insert sample drivers
INSERT INTO drivers (email, name, phone, license_number, license_expiry, performance_rating, safety_score) VALUES
('john.smith@company.com', 'John Smith', '+91-9876543210', 'DL1234567890', '2026-03-15', 4.7, 98),
('mike.johnson@company.com', 'Mike Johnson', '+91-9876543211', 'DL1234567891', '2026-05-20', 4.2, 92),
('david.brown@company.com', 'David Brown', '+91-9876543212', 'DL1234567892', '2025-12-10', 3.9, 89),
('chris.wilson@company.com', 'Chris Wilson', '+91-9876543213', 'DL1234567893', '2026-08-25', 4.5, 96),
('admin@company.com', 'Admin User', '+91-9876543214', NULL, NULL, 0, 0)
ON CONFLICT (email) DO NOTHING;

-- Insert sample vehicles
INSERT INTO vehicles (vin, plate_number, make, model, year, fuel_type, fuel_capacity) VALUES
('1HGBH41JXMN109186', 'TK-101', 'Tata', '407', 2020, 'diesel', 100),
('1HGBH41JXMN109187', 'TK-102', 'Ashok Leyland', 'Dost', 2021, 'diesel', 80),
('1HGBH41JXMN109188', 'TK-103', 'Mahindra', 'Bolero Pickup', 2022, 'diesel', 60),
('1HGBH41JXMN109189', 'TK-104', 'Tata', 'Ace Gold', 2023, 'diesel', 35)
ON CONFLICT (plate_number) DO NOTHING;

-- Update drivers with vehicle assignments
UPDATE drivers SET current_vehicle_id = (SELECT id FROM vehicles WHERE plate_number = 'TK-101') WHERE email = 'john.smith@company.com';
UPDATE drivers SET current_vehicle_id = (SELECT id FROM vehicles WHERE plate_number = 'TK-102') WHERE email = 'mike.johnson@company.com';
UPDATE drivers SET current_vehicle_id = (SELECT id FROM vehicles WHERE plate_number = 'TK-103') WHERE email = 'david.brown@company.com';
UPDATE drivers SET current_vehicle_id = (SELECT id FROM vehicles WHERE plate_number = 'TK-104') WHERE email = 'chris.wilson@company.com';

-- Insert sample trips
INSERT INTO trips (driver_id, vehicle_id, route_start, route_end, planned_start, planned_end, distance_km, fuel_used, status, delivery_status) 
SELECT 
    d.id,
    v.id,
    'Warehouse A',
    'Store B1',
    '2025-08-16 08:00:00+05:30',
    '2025-08-16 10:30:00+05:30',
    45.5,
    12.0,
    'scheduled',
    false
FROM drivers d, vehicles v 
WHERE d.email = 'john.smith@company.com' AND v.plate_number = 'TK-101'
ON CONFLICT DO NOTHING;

INSERT INTO trips (driver_id, vehicle_id, route_start, route_end, planned_start, planned_end, distance_km, fuel_used, status, delivery_status)
SELECT 
    d.id,
    v.id,
    'Store B1',
    'Store C2',
    '2025-08-16 11:00:00+05:30',
    '2025-08-16 13:30:00+05:30',
    67.2,
    18.0,
    'scheduled',
    false
FROM drivers d, vehicles v 
WHERE d.email = 'john.smith@company.com' AND v.plate_number = 'TK-101'
ON CONFLICT DO NOTHING;

-- Insert sample vehicle issue
INSERT INTO vehicle_issues (vehicle_id, driver_id, description, severity, status)
SELECT 
    v.id,
    d.id,
    'Engine making unusual noise during startup',
    'medium',
    'open'
FROM drivers d, vehicles v 
WHERE d.email = 'john.smith@company.com' AND v.plate_number = 'TK-101'
ON CONFLICT DO NOTHING;
`;

console.log(setupSQL);
console.log('');
console.log('4. Click "Run" to execute the script');
console.log('');
console.log('5. Create auth users in Authentication > Users:');
console.log('   - Driver: john.smith@company.com / password123');
console.log('   - Admin: admin@company.com / password123');
console.log('');
console.log('6. Link users to roles by running this SQL:');
console.log(`
INSERT INTO user_roles (user_id, driver_id, role) 
SELECT 
    (SELECT id FROM auth.users WHERE email = d.email),
    d.id,
    CASE 
        WHEN d.email = 'admin@company.com' THEN 'admin'
        ELSE 'driver'
    END
FROM drivers d
WHERE d.email IN ('john.smith@company.com', 'admin@company.com');
`);
console.log('');
console.log('7. Start the React app: npm start');
console.log('');
console.log('🎯 Your Driver Management System will be ready!');
