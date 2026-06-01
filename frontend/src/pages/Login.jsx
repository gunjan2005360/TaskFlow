import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    
    if (!email || !password) {
      setValidationError('Please fill in all fields');
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);
    
    if (result?.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Welcome Back</h1>
          <p>Login to manage your tasks with ease</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          {validationError && (
            <div style={{ color: 'var(--accent-rose)', marginBottom: '1rem', fontSize: '0.9rem', fontWeight: 600 }}>
              {validationError}
            </div>
          )}
          
          <div className="form-group">
            <label className="form-label" htmlFor="email-input">Email Address</label>
            <div className="form-input-container">
              <input
                className="form-input"
                id="email-input"
                type="email"
                placeholder="you@example.com"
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
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          
          <button className="btn-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Verifying...' : 'Sign In'}
          </button>
        </form>
        
        <div className="auth-redirect">
          Don't have an account? <Link to="/register">Register here</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
