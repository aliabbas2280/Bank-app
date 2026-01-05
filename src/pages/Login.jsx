import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROUTES } from '../constants';
import '../CSS/Login.css';
import { showToast } from '../utils/toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{1,}$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        await login(email, password);
        showToast('Login successful!', 'success');
        navigate(ROUTES.DASHBOARD);
      } catch (error) {
        showToast(error.message, 'error');
        setErrors({ email: error.message });
      }
    }
  };

  return (
    <div className="loginBody">
      <div className="wrapper">
        <div className="title">Login</div>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control"
            />
            {errors.email && <p className="errorText">{errors.email}</p>}
          </div>
          
          <div className="field">
            <label>Password:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-control"
            />
            {errors.password && <p className="errorText">{errors.password}</p>}
          </div>
          
          <div className="field">
            <input 
              type="submit" 
              value={loading ? "Logging in..." : "Login"} 
              disabled={loading}
            />
          </div>
          
          <div className="signup-link">
            Not a member? <Link to={ROUTES.SIGNUP}>Signup Now</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
