import './login.css';
import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiRequest from '../../lib/apiRequest';
import { AuthContext } from '../../context/authContext';
import ShellIcon from '../../components/shell/icons';

function Login() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { updateUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    const formData = new FormData(e.target);
    const username = formData.get('username');
    const password = formData.get('password');

    try {
      const res = await apiRequest.post('/auth/login', { username, password });
      updateUser(res.data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left: form panel */}
      <div className="login-panel">
        <div className="login-form-card">
          {/* Brand */}
          <Link to="/" className="login-brand">
            <img src="/logo.png" alt="Traffic Analysis logo" />
            <span className="login-brand__name">Traffic Analysis</span>
          </Link>

          {/* Heading */}
          <div className="login-heading">
            <h1>Welcome back</h1>
            <p>Sign in to your account to continue</p>
          </div>

          {/* Error */}
          {error && (
            <div className="login-error" role="alert">
              <span aria-hidden="true">⚠</span>
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="login-form" noValidate>
            <div className="login-field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                name="username"
                type="text"
                placeholder="Enter your username"
                required
                minLength={3}
                maxLength={20}
                autoComplete="username"
                autoFocus
              />
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* Footer */}
          <p className="login-footer">
            Don&apos;t have an account?{' '}
            <Link to="/register">Create one</Link>
          </p>
        </div>
      </div>

      {/* Right: visual panel */}
      <div className="login-visual">
        <div className="login-visual-placeholder">
          <ShellIcon name="trafficLight" className="visual-svg" aria-hidden="true" />
          <h2>Pune Traffic Intelligence</h2>
          <p>Real-time traffic insights, predictive analysis, and smart route planning for Pune.</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
