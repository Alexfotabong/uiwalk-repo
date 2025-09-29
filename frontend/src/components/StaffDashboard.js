import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const StaffDashboard = ({ user, onLogout }) => {
  const [availableShifts, setAvailableShifts] = useState([]);
  const [myShifts, setMyShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchShifts();
  }, []);

  const fetchShifts = async () => {
    try {
      setLoading(true);
      const [availableResponse, myShiftsResponse] = await Promise.all([
        axios.get(`${API}/shifts/available`),
        axios.get(`${API}/my-shifts`)
      ]);

      setAvailableShifts(availableResponse.data);
      setMyShifts(myShiftsResponse.data);
    } catch (err) {
      setError('Failed to fetch shifts');
    } finally {
      setLoading(false);
    }
  };

  const pickupShift = async (shiftId) => {
    try {
      await axios.post(`${API}/shifts/${shiftId}/pickup`);
      await fetchShifts(); // Refresh data
      setError(''); // Clear any previous errors
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to pick up shift');
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="dashboard-main">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <div className="hospital-brand">
            <div className="brand-icon">⚕️</div>
            <div className="brand-text">
              <h1>Georgia Regional Hospital</h1>
              <p>Staff Dashboard</p>
            </div>
          </div>
          <div className="user-info">
            <div className="user-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <h3 data-testid="user-name">{user.name}</h3>
              <p data-testid="user-department">{user.department} • {user.role}</p>
            </div>
            <button 
              className="btn-logout" 
              onClick={onLogout}
              data-testid="logout-button"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="dashboard-main">
        <div className="welcome-section">
          <h2 className="welcome-title">Welcome back, {user.name}!</h2>
          <p className="welcome-subtitle">Here are your available shifts and schedule</p>
        </div>

        {error && (
          <div data-testid="error-message" className="error-message" style={{
            background: '#fef2f2',
            color: '#dc2626',
            padding: '16px',
            borderRadius: '8px',
            marginBottom: '24px',
            border: '1px solid #fecaca'
          }}>
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value" data-testid="available-shifts-count">{availableShifts.length}</div>
            <div className="stat-label">Available Shifts</div>
          </div>
          <div className="stat-card teal">
            <div className="stat-value" data-testid="my-shifts-count">{myShifts.length}</div>
            <div className="stat-label">My Shifts</div>
          </div>
          <div className="stat-card green">
            <div className="stat-value" data-testid="hours-scheduled">
              {myShifts.reduce((total, shift) => {
                const start = new Date(`1970-01-01T${shift.start_time}`);
                const end = new Date(`1970-01-01T${shift.end_time}`);
                return total + ((end - start) / (1000 * 60 * 60));
              }, 0)}
            </div>
            <div className="stat-label">Hours Scheduled</div>
          </div>
        </div>

        {/* Available Shifts */}
        <div className="shifts-section">
          <div className="section-header">
            <h3 className="section-title" data-testid="available-shifts-title">Available Shifts</h3>
          </div>
          
          <div className="shifts-grid" data-testid="available-shifts-grid">
            {availableShifts.length > 0 ? (
              availableShifts.map((shift) => (
                <div key={shift.id} className="shift-card available">
                  <div className="shift-header">
                    <div className="shift-date">{formatDate(shift.date)}</div>
                    <span className="shift-status available">Available</span>
                  </div>
                  <div className="shift-time">
                    {formatTime(shift.start_time)} - {formatTime(shift.end_time)}
                  </div>
                  <div className="shift-info">
                    <p><strong>Department:</strong> {shift.department}</p>
                    <p><strong>Requirements:</strong> {shift.requirements}</p>
                  </div>
                  <div className="shift-pay">${shift.pay_rate}/hour</div>
                  <button
                    className="btn-pickup"
                    data-testid={`pickup-shift-${shift.id}`}
                    onClick={() => pickupShift(shift.id)}
                  >
                    Pick Up Shift
                  </button>
                </div>
              ))
            ) : (
              <div className="empty-state" data-testid="no-available-shifts">
                <h3>No Available Shifts</h3>
                <p>Check back later for new opportunities</p>
              </div>
            )}
          </div>
        </div>

        {/* My Shifts */}
        <div className="shifts-section" style={{ marginTop: '32px' }}>
          <div className="section-header">
            <h3 className="section-title" data-testid="my-shifts-title">My Scheduled Shifts</h3>
          </div>
          
          <div className="shifts-grid" data-testid="my-shifts-grid">
            {myShifts.length > 0 ? (
              myShifts.map((shift) => (
                <div key={shift.id} className="shift-card taken">
                  <div className="shift-header">
                    <div className="shift-date">{formatDate(shift.date)}</div>
                    <span className="shift-status taken">Scheduled</span>
                  </div>
                  <div className="shift-time">
                    {formatTime(shift.start_time)} - {formatTime(shift.end_time)}
                  </div>
                  <div className="shift-info">
                    <p><strong>Department:</strong> {shift.department}</p>
                    <p><strong>Requirements:</strong> {shift.requirements}</p>
                  </div>
                  <div className="shift-pay">${shift.pay_rate}/hour</div>
                </div>
              ))
            ) : (
              <div className="empty-state" data-testid="no-scheduled-shifts">
                <h3>No Scheduled Shifts</h3>
                <p>Pick up some available shifts above</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;