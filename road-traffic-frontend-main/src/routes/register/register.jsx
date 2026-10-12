import './register.css';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import apiRequest from '../../lib/apiRequest';
import ShellIcon from '../../components/shell/icons';

function Register() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    const formData = new FormData(e.target);
    const username = formData.get('username');
    const email = formData.get('email');
    const password = formData.get('password');
    const mobile_number = formData.get('phone');

    try {
      await apiRequest.post('/auth/register', {
        username,
        email,
        password,
        mobile_number,
      });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-page">
      {/* Left: form panel */}
      <div className="register-panel">
        <div className="register-form-card">
          {/* Brand */}
          <Link to="/" className="register-brand">
            <img src="/logo.png" alt="Traffic Analysis logo" />
            <span className="register-brand__name">Traffic Analysis</span>
          </Link>

          {/* Heading */}
          <div className="register-heading">
            <h1>Create an account</h1>
            <p>Join Pune&apos;s traffic intelligence platform</p>
          </div>

          {/* Error */}
          {error && (
            <div className="register-error" role="alert">
              <span aria-hidden="true">⚠</span>
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="register-form" noValidate>
            <div className="register-field">
              <label htmlFor="reg-username">Username</label>
              <input
                id="reg-username"
                name="username"
                type="text"
                placeholder="Choose a username"
                required
                autoComplete="username"
                autoFocus
              />
            </div>

            <div className="register-field">
              <label htmlFor="reg-email">Email address</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="register-field">
              <label htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                name="password"
                type="password"
                placeholder="Create a password"
                required
                autoComplete="new-password"
              />
            </div>

            <div className="register-field">
              <label htmlFor="reg-phone">Phone number</label>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                placeholder="10-digit mobile number"
                pattern="[0-9]{10}"
                autoComplete="tel"
              />
              <span className="field-hint">Used for incident alerts (optional)</span>
            </div>

            <button
              type="submit"
              className="register-submit"
              disabled={isLoading}
            >
              {isLoading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          {/* Footer */}
          <p className="register-footer">
            Already have an account?{' '}
            <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>

      {/* Right: visual panel */}
      <div className="register-visual">
        <div className="register-visual-placeholder">
          <ShellIcon name="city" className="visual-svg" aria-hidden="true" />
          <h2>Be part of the solution</h2>
          <p>Report potholes, register events, and help keep Pune&apos;s roads safer for everyone.</p>
        </div>
      </div>
    </div>
  );
}

export default Register;
