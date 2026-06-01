import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!email || !password || !fullName) {
      setValidationError('Please fill in all required fields');
      return;
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters long');
      return;
    }

    setIsSubmitting(true);
    const result = await register(email, password, fullName, role);
    setIsSubmitting(false);

    if (result?.success) {
      // Redirect to login page on success
      navigate('/login');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Create Account</h1>
          <p>Join us to streamline your task workflows</p>
        </div>

        <form onSubmit={handleSubmit}>
          {validationError && (
            <div style={{ color: 'var(--accent-rose)', marginBottom: '1rem', fontSize: '0.9rem', fontWeight: 600 }}>
              {validationError}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="name-input">Full Name</label>
            <div className="form-input-container">
              <input
                className="form-input"
                id="name-input"
                type="text"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email-input">Email Address</label>
            <div className="form-input-container">
              <input
                className="form-input"
                id="email-input"
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password-input">Password</label>
            <div className="form-input-container">
              <input
                className="form-input"
                id="password-input"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="role-select">Account Type (Role)</label>
            <div className="form-input-container">
              <select
                className="form-input"
                id="role-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="user">Standard User (Manage own tasks)</option>
                <option value="admin">Administrator (Full global control)</option>
              </select>
            </div>
          </div>

          <button className="btn-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="auth-redirect">
          Already have an account? <Link to="/login">Sign In</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
