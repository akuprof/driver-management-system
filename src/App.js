import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import './App.css';

// Supabase Configuration
const supabaseUrl = 'https://cznbiwvqjfbibwhswfii.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6bmJpd3ZxamZiaWJ3aHN3ZmlpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyODU4NzIsImV4cCI6MjA3MDg2MTg3Mn0.mYomg6V7jFMA6oR-F5ShknyX0WMzxuXXX6eWCI3sbrQ';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Components
const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;
      onLogin(data.user);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>🚛 Driver Management System</h1>
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>
          <div className="form-group">
            <label>Password:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className="demo-credentials">
          <h3>Demo Credentials:</h3>
          <p><strong>Driver:</strong> john.smith@company.com / password123</p>
          <p><strong>Admin:</strong> admin@company.com / password123</p>
        </div>
      </div>
    </div>
  );
};

const DriverDashboard = ({ user, onLogout }) => {
  const [driver, setDriver] = useState(null);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDriverData();
  }, [user]);

  const fetchDriverData = async () => {
    try {
      // Get driver profile
      const { data: driverData } = await supabase
        .from('drivers')
        .select('*')
        .eq('email', user.email)
        .single();

      if (driverData) {
        setDriver(driverData);
        
        // Get driver's trips
        const { data: tripsData } = await supabase
          .from('trips')
          .select('*')
          .eq('driver_id', driverData.id)
          .order('created_at', { ascending: false });

        setTrips(tripsData || []);
      }
    } catch (error) {
      console.error('Error fetching driver data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>🚛 Driver Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {driver?.name || user.email}</span>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Safety Score</h3>
            <div className="stat-value">{driver?.safety_score || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Performance Rating</h3>
            <div className="stat-value">{driver?.performance_rating || 0}/5</div>
          </div>
          <div className="stat-card">
            <h3>Total Trips</h3>
            <div className="stat-value">{trips.length}</div>
          </div>
          <div className="stat-card">
            <h3>Status</h3>
            <div className="stat-value">{driver?.status || 'Active'}</div>
          </div>
        </div>

        <div className="trips-section">
          <h2>Recent Trips</h2>
          {trips.length > 0 ? (
            <div className="trips-grid">
              {trips.map(trip => (
                <div key={trip.id} className="trip-card">
                  <h4>{trip.route_start} → {trip.route_end}</h4>
                  <p><strong>Status:</strong> {trip.status}</p>
                  <p><strong>Distance:</strong> {trip.distance_km} km</p>
                  <p><strong>Fuel Used:</strong> {trip.fuel_used} L</p>
                  <p><strong>Date:</strong> {new Date(trip.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          ) : (
            <p>No trips found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = ({ user, onLogout }) => {
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      // Get all drivers
      const { data: driversData } = await supabase
        .from('drivers')
        .select('*')
        .order('name');

      // Get all vehicles
      const { data: vehiclesData } = await supabase
        .from('vehicles')
        .select('*')
        .order('plate_number');

      setDrivers(driversData || []);
      setVehicles(vehiclesData || []);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>👨‍💼 Admin Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {user.email}</span>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Drivers</h3>
            <div className="stat-value">{drivers.length}</div>
          </div>
          <div className="stat-card">
            <h3>Total Vehicles</h3>
            <div className="stat-value">{vehicles.length}</div>
          </div>
          <div className="stat-card">
            <h3>Active Drivers</h3>
            <div className="stat-value">{drivers.filter(d => d.status === 'active').length}</div>
          </div>
          <div className="stat-card">
            <h3>Available Vehicles</h3>
            <div className="stat-value">{vehicles.filter(v => v.status === 'available').length}</div>
          </div>
        </div>

        <div className="data-sections">
          <div className="section">
            <h2>Drivers</h2>
            <div className="data-grid">
              {drivers.map(driver => (
                <div key={driver.id} className="data-card">
                  <h4>{driver.name}</h4>
                  <p><strong>Email:</strong> {driver.email}</p>
                  <p><strong>Status:</strong> {driver.status}</p>
                  <p><strong>Safety Score:</strong> {driver.safety_score}</p>
                  <p><strong>Performance:</strong> {driver.performance_rating}/5</p>
                </div>
              ))}
            </div>
          </div>

          <div className="section">
            <h2>Vehicles</h2>
            <div className="data-grid">
              {vehicles.map(vehicle => (
                <div key={vehicle.id} className="data-card">
                  <h4>{vehicle.make} {vehicle.model}</h4>
                  <p><strong>Plate:</strong> {vehicle.plate_number}</p>
                  <p><strong>Status:</strong> {vehicle.status}</p>
                  <p><strong>Fuel Type:</strong> {vehicle.fuel_type}</p>
                  <p><strong>Year:</strong> {vehicle.year}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        fetchUserRole(session.user);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          await fetchUserRole(session.user);
        } else {
          setUser(null);
          setUserRole(null);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserRole = async (user) => {
    try {
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      setUserRole(data?.role || 'driver');
    } catch (error) {
      console.error('Error fetching user role:', error);
      setUserRole('driver'); // Default to driver
    }
  };

  const handleLogin = (user) => {
    setUser(user);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserRole(null);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Router>
      <div className="App">
        {userRole === 'admin' ? (
          <AdminDashboard user={user} onLogout={handleLogout} />
        ) : (
          <DriverDashboard user={user} onLogout={handleLogout} />
        )}
      </div>
    </Router>
  );
}

export default App;
