import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants';
import '../CSS/Profile.css';
import { showToast } from '../utils/toast';
import LoadingSpinner from '../components/LoadingSpinner';
import ApiService from '../services/api';

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Check authentication
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      navigate(ROUTES.LOGIN);
      return;
    }
    fetchUserProfile();
  }, [navigate]);

  const fetchUserProfile = async () => {
    try {
      const loggedInUserId = localStorage.getItem("userId");
      
      if (loggedInUserId) {
        const userData = await ApiService.getUser(loggedInUserId);
        setUser(userData);
        setFormData({
          name: userData.name || '',
          email: userData.email || '',
          phone: userData.phone || '',
          address: userData.address || ''
        });
      } else {
        throw new Error("No user logged in");
      }
    } catch (error) {
      console.error("Profile fetch error:", error);
      showToast("Failed to load profile", "error");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name?.trim()) newErrors.name = "Name is required";
    if (!formData.email?.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }
    if (formData.phone && !/^\d{11}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = "Phone must be 11 digits";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    
    setSaving(true);
    try {
      const userId = user.id || localStorage.getItem("userId");
      const updatedUser = await ApiService.updateUser(userId, {
        ...user,
        ...formData
      });
      
      setUser(updatedUser);
      setEditing(false);
      showToast('Profile updated successfully!', 'success');
    } catch (error) {
      console.error('Update error:', error);
      showToast('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || ''
    });
    setErrors({});
    setEditing(false);
  };

  if (loading) {
    return <LoadingSpinner message="Loading profile..." />;
  }

  if (!user) {
    return <div className="profile-container"><p>Profile not available</p></div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1 className="profile-title">User Profile</h1>
        {!editing ? (
          <button className="btn-primary" onClick={() => setEditing(true)}>
            Edit Profile
          </button>
        ) : (
          <div className="btn-group">
            <button 
              className="btn-success" 
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button className="btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="profile-card">
        <h2>Basic Information</h2>
        <div className="profile-form">
          <div className="form-group">
            <label>Name:</label>
            {editing ? (
              <div>
                <input
                  type="text"
                  name="name"
                  value={formData.name || ''}
                  onChange={handleInputChange}
                  className={errors.name ? 'error' : ''}
                />
                {errors.name && <span className="error-text">{errors.name}</span>}
              </div>
            ) : (
              <span>{user.name}</span>
            )}
          </div>

          <div className="form-group">
            <label>Email:</label>
            {editing ? (
              <div>
                <input
                  type="email"
                  name="email"
                  value={formData.email || ''}
                  onChange={handleInputChange}
                  className={errors.email ? 'error' : ''}
                />
                {errors.email && <span className="error-text">{errors.email}</span>}
              </div>
            ) : (
              <span>{user.email}</span>
            )}
          </div>

          <div className="form-group">
            <label>Phone:</label>
            {editing ? (
              <div>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleInputChange}
                  className={errors.phone ? 'error' : ''}
                  placeholder="03XXXXXXXXX"
                />
                {errors.phone && <span className="error-text">{errors.phone}</span>}
              </div>
            ) : (
              <span>{user.phone || 'Not provided'}</span>
            )}
          </div>

          <div className="form-group">
            <label>Address:</label>
            {editing ? (
              <div>
                <textarea
                  name="address"
                  value={formData.address || ''}
                  onChange={handleInputChange}
                  className={errors.address ? 'error' : ''}
                  rows="3"
                  placeholder="Enter your address"
                />
                {errors.address && <span className="error-text">{errors.address}</span>}
              </div>
            ) : (
              <span>{user.address || 'Not provided'}</span>
            )}
          </div>

          <div className="form-group">
            <label>Role:</label>
            <span>{user.role || 'User'}</span>
          </div>
        </div>
      </div>

      <div className="profile-card">
        <h2>Security</h2>
        <div className="profile-grid">
          <p>
            <span>Two Factor Auth:</span>{" "}
            {user.security?.twoFA ? "Enabled" : "Disabled"}
          </p>
          <p>
            <span>Last Password Change:</span> {user.security?.lastPasswordChange || "Not available"}
          </p>
        </div>
      </div>
    </div>
  );
}
