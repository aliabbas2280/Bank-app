import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROUTES } from '../constants';
import '../CSS/Signup.css';
import { showToast } from '../utils/toast';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const { signup, loading } = useAuth();

  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{1,}$/;
    return emailRegex.test(email);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.name) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Invalid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirm password is required';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        await signup(formData);
        showToast('Account created successfully! You can now login.', 'success');
        setFormData({ name: '', email: '', password: '', confirmPassword: '' });
      } catch (error) {
        showToast(error.message, 'error');
        setErrors({ email: error.message });
      }
    }
  };

  return (
    <div className="SignupBody">
      <div className="wrapper">
        <div className="title">SignUp</div>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Name:</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="form-control"
            />
            {errors.name && <p className="errorText">{errors.name}</p>}
          </div>

          <div className="field">
            <label>Email:</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="form-control"
            />
            {errors.email && <p className="errorText">{errors.email}</p>}
          </div>

          <div className="field">
            <label>Password:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="form-control"
            />
            {errors.password && <p className="errorText">{errors.password}</p>}
          </div>

          <div className="field">
            <label>Confirm Password:</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="form-control"
            />
            {errors.confirmPassword && <p className="errorText">{errors.confirmPassword}</p>}
          </div>

          <div className="field">
            <input 
              type="submit" 
              value={loading ? "Creating Account..." : "SignUp"}
              disabled={loading}
            />
          </div>

          <div className="signup-link">
            Already have an Account?<br />
            <Link to={ROUTES.LOGIN}>Login Now</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;