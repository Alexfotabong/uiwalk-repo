import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = ({ user, onLogout }) => {
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddShift, setShowAddShift] = useState(false);
  const [formData, setFormData] = useState({
    date: '',
    start_time: '',
    end_time: '',
    department: '',
    requirements: '',
    pay_rate: ''
  });

  useEffect(() => {
    fetchShifts();
  }, []);

  const fetchShifts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/shifts`);
      setShifts(response.data);
    } catch (err) {
      setError('Failed to fetch shifts');
    } finally {
      setLoading(false);
    }
  };

  const handleAddShift = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/shifts`, {
        ...formData,
        pay_rate: parseFloat(formData.pay_rate)
      });
      
      setFormData({
        date: '',
        start_time: '',
        end_time: '',
        department: '',
        requirements: '',
        pay_rate: ''
      });
      setShowAddShift(false);
      await fetchShifts();
      setError('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create shift');
    }
  };

  const deleteShift = async (shiftId) => {
    if (!window.confirm('Are you sure you want to delete this shift?')) {
      return;
    }

    try {
      await axios.delete(`${API}/shifts/${shiftId}`);
      await fetchShifts();
      setError('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete shift');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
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

  const availableShifts = shifts.filter(shift => shift.status === 'available');
  const takenShifts = shifts.filter(shift => shift.status === 'taken');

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
              <p>Administrator Dashboard</p>
            </div>
          </div>
          <div className="user-info">
            <div className="user-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <h3 data-testid="admin-name">{user.name}</h3>
              <p data-testid="admin-department">{user.department} • {user.role}</p>
            </div>
            <button 
              className="btn-logout" 
              onClick={onLogout}
              data-testid="admin-logout-button"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="dashboard-main">
        <div className="welcome-section">
          <h2 className="welcome-title">Schedule Management</h2>
          <p className="welcome-subtitle">Create and manage hospital shifts</p>
        </div>

        {error && (
          <div data-testid="admin-error-message" className="error-message" style={{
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
            <div className="stat-value" data-testid="total-shifts-count">{shifts.length}</div>
            <div className="stat-label">Total Shifts</div>
          </div>
          <div className="stat-card teal">
            <div className="stat-value" data-testid="available-shifts-admin-count">{availableShifts.length}</div>
            <div className="stat-label">Available</div>
          </div>
          <div className="stat-card green">
            <div className="stat-value" data-testid="assigned-shifts-count">{takenShifts.length}</div>
            <div className="stat-label">Assigned</div>
          </div>
        </div>

        {/* All Shifts */}
        <div className="shifts-section">
          <div className="section-header">
            <h3 className="section-title" data-testid="manage-shifts-title">Manage Shifts</h3>
            <button
              className="btn-add-shift"
              data-testid="add-shift-button"
              onClick={() => setShowAddShift(true)}
            >
              + Add New Shift
            </button>
          </div>
          
          <div className="shifts-grid" data-testid="admin-shifts-grid">
            {shifts.length > 0 ? (
              shifts.map((shift) => (
                <div key={shift.id} className={`shift-card ${shift.status}`}>
                  <div className="shift-header">
                    <div className="shift-date">{formatDate(shift.date)}</div>
                    <span className={`shift-status ${shift.status}`}>
                      {shift.status === 'available' ? 'Available' : 'Assigned'}
                    </span>
                  </div>
                  <div className="shift-time">
                    {formatTime(shift.start_time)} - {formatTime(shift.end_time)}
                  </div>
                  <div className="shift-info">
                    <p><strong>Department:</strong> {shift.department}</p>
                    <p><strong>Requirements:</strong> {shift.requirements}</p>
                    {shift.assigned_to_name && (
                      <p><strong>Assigned to:</strong> {shift.assigned_to_name}</p>
                    )}
                  </div>
                  <div className="shift-pay">${shift.pay_rate}/hour</div>
                  <button
                    className="btn-delete"
                    data-testid={`delete-shift-${shift.id}`}
                    onClick={() => deleteShift(shift.id)}
                  >
                    Delete Shift
                  </button>
                </div>
              ))
            ) : (
              <div className="empty-state" data-testid="no-shifts-admin">
                <h3>No Shifts Created</h3>
                <p>Create your first shift to get started</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Shift Modal */}
      {showAddShift && (
        <div className="modal-overlay" data-testid="add-shift-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Add New Shift</h3>
              <button
                className="btn-close"
                data-testid="close-modal-button"
                onClick={() => setShowAddShift(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddShift}>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  name="date"
                  data-testid="shift-date-input"
                  className="form-input"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input
                    type="time"
                    name="start_time"
                    data-testid="shift-start-time-input"
                    className="form-input"
                    value={formData.start_time}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">End Time</label>
                  <input
                    type="time"
                    name="end_time"
                    data-testid="shift-end-time-input"
                    className="form-input"
                    value={formData.end_time}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Department</label>
                <select
                  name="department"
                  data-testid="shift-department-select"
                  className="form-input"
                  value={formData.department}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Department</option>
                  <option value="emergency">Emergency</option>
                  <option value="surgery">Surgery</option>
                  <option value="icu">ICU</option>
                  <option value="cardiology">Cardiology</option>
                  <option value="pediatrics">Pediatrics</option>
                  <option value="oncology">Oncology</option>
                  <option value="radiology">Radiology</option>
                  <option value="laboratory">Laboratory</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Requirements</label>
                <textarea
                  name="requirements"
                  data-testid="shift-requirements-input"
                  className="form-input"
                  value={formData.requirements}
                  onChange={handleChange}
                  required
                  placeholder="Enter shift requirements..."
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Pay Rate ($/hour)</label>
                <input
                  type="number"
                  name="pay_rate"
                  data-testid="shift-pay-rate-input"
                  className="form-input"
                  value={formData.pay_rate}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  placeholder="25.00"
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  data-testid="cancel-add-shift-button"
                  onClick={() => setShowAddShift(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  data-testid="create-shift-button"
                >
                  Create Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;