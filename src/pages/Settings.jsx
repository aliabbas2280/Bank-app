import { useUser } from '../hooks/useUser';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants';
import '../CSS/Settings.css';
import { showToast } from '../utils/toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { useState, useEffect } from 'react';

export default function Settings() {
  const navigate = useNavigate();
  const { user, loading, updateUser } = useUser();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});

 
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      navigate(ROUTES.LOGIN);
    }
  }, [navigate]);

 

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (formData.password && formData.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setSaving(true);
    try {
      const payload = {
        ...user,
        security: { ...user.security, twoFA: formData.twoFA }
      };
      if (formData.password) payload.password = formData.password;

      await updateUser(payload);
      showToast("Settings updated successfully!", "success");
      setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
    } catch (error) {
      showToast("Failed to update settings", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading settings..." />;
  if (!user) return <div className="settings-container"><p>Settings not available</p></div>;

  return (
    <div className="settings-container">
      <h1 className="settings-title">Account Settings</h1>

      <div className="settings-card">
        <h2>Change Password</h2>
        <div className="settings-form">
          <div className="form-group">
            <label>New Password:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className={errors.password ? 'error' : ''}
              
            />
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label>Confirm Password:</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              className={errors.confirmPassword ? 'error' : ''}
              placeholder="Confirm new password"
            />
            {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
          </div>
        </div>
      </div>

    

      <div className="settings-actions">
        <button className="btn-save" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
