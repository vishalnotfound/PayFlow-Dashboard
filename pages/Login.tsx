import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { mockBackend } from '../services/mockBackend';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Wallet, AlertCircle } from 'lucide-react';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await mockBackend.login(username, password);
      login(response);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Animated mesh background */}
      <div className="auth-mesh">
        <div className="auth-mesh-orb auth-mesh-orb-1" />
        <div className="auth-mesh-orb auth-mesh-orb-2" />
        <div className="auth-mesh-orb auth-mesh-orb-3" />
      </div>

      <div className="auth-container">
        {/* Header */}
        <div className="auth-header animate-fade-in-up">
          <div className="auth-logo">
            <Wallet />
          </div>
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to your PayFlow account</p>
        </div>

        {/* Form Card */}
        <div className="auth-card animate-fade-in-up delay-2">
          <form onSubmit={handleSubmit}>
            {error && (
              <div className="alert alert-error mb-6">
                <AlertCircle />
                <span>{error}</span>
              </div>
            )}

            <Input
              label="Username"
              type="text"
              placeholder="Enter your username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <div className="mt-2">
              <Button type="submit" fullWidth isLoading={loading}>
                Sign In
              </Button>
            </div>
          </form>

          <div className="auth-divider">
            <span className="auth-divider-text">New to PayFlow?</span>
          </div>

          <Link to="/register">
            <Button variant="outline" fullWidth>
              Create an account
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;