import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Register.css';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password1: '',
    password2: '',
    is_landlord: true,
    is_tenant: false,
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password1 !== formData.password2) {
      setError('Passwords do not match');
      return;
    }
    if (!formData.is_landlord && !formData.is_tenant) {
      setError('Select at least one role');
      return;
    }
    try {
      await register(formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h1><i className="fas fa-user-plus"></i> Create Account</h1>
        <p className="subtitle">Join Seek-Keep</p>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="password"
              name="password1"
              placeholder="Password"
              value={formData.password1}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="password"
              name="password2"
              placeholder="Confirm Password"
              value={formData.password2}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <div className="checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="is_landlord"
                  checked={formData.is_landlord}
                  onChange={handleChange}
                />
                Landlord
              </label>
              <label>
                <input
                  type="checkbox"
                  name="is_tenant"
                  checked={formData.is_tenant}
                  onChange={handleChange}
                />
                Tenant
              </label>
            </div>
          </div>
          <button type="submit" className="btn-register">Register</button>
        </form>
        <div className="footer-text">
          Already have an account? <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;