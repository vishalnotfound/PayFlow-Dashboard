import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { mockBackend } from '../services/mockBackend';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Wallet, AlertCircle, Gift } from 'lucide-react';

const Register: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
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
      const response = await mockBackend.register(username, email, password);
      login(response);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to register');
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
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">Join PayFlow and start sending money instantly</p>
          <div className="mt-4 flex-center">
            <span className="auth-bonus-badge">
              <Gift style={{ width: 14, height: 14 }} />
              ₹1,000 sign-up bonus
            </span>
          </div>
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
              placeholder="Choose a username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Create a strong password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <div className="mt-2">
              <Button type="submit" fullWidth isLoading={loading}>
                Create Account
              </Button>
            </div>
          </form>

          <div className="auth-divider">
            <span className="auth-divider-text">Already have an account?</span>
          </div>

          <Link to="/login">
            <Button variant="outline" fullWidth>
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;