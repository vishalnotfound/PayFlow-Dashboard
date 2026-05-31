import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { mockBackend } from '../services/mockBackend';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Send, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Transfer: React.FC = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setError(null);
    setLoading(true);

    try {
      const val = parseFloat(amount);
      if (isNaN(val) || val <= 0) throw new Error("Please enter a valid positive amount");

      await mockBackend.transfer(token, recipient, val);
      setSuccess(true);
      setTimeout(() => {
        navigate('/history');
      }, 2500);
    } catch (err: any) {
      setError(err.message || 'Transfer failed');
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="animate-scale-in" style={{ maxWidth: 480, margin: '0 auto', paddingTop: 'var(--space-16)' }}>
        <div className="card">
          <div className="card-body transfer-success">
            <div className="success-icon-container">
              <CheckCircle2 />
            </div>
            <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
              Transfer Successful!
            </h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-8)' }}>
              You sent <strong style={{ color: 'var(--text-primary)' }}>₹{parseFloat(amount).toFixed(2)}</strong> to <strong style={{ color: 'var(--text-primary)' }}>{recipient}</strong>
            </p>
            <Button onClick={() => navigate('/')} variant="secondary">
              <ArrowLeft style={{ width: 16, height: 16 }} />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up" style={{ maxWidth: 540, margin: '0 auto' }}>
      {/* Page Header */}
      <div className="page-header">
        <div className="flex-gap-3">
          <Send style={{ width: 28, height: 28, color: 'var(--accent-blue)' }} />
          <h1 className="page-title">Send Money</h1>
        </div>
        <p className="page-subtitle">Transfer funds instantly to any PayFlow user.</p>
      </div>

      {/* Transfer Card */}
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            {error && (
              <div className="alert alert-error mb-6">
                <AlertCircle />
                <span>{error}</span>
              </div>
            )}

            <Input
              label="Recipient Username"
              placeholder="e.g. johndoe"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              required
            />

            {/* Amount Input */}
            <div className="input-group">
              <label className="input-label">Amount (INR)</label>
              <div style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-4)',
                textAlign: 'center',
                transition: 'all var(--duration-normal) var(--ease-out)'
              }}>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)', marginBottom: 'var(--space-2)' }}>INR</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 'var(--text-3xl)', fontWeight: 300, color: 'var(--text-tertiary)', marginRight: 4 }}>₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="transfer-amount-input"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="mt-6">
              <Button type="submit" variant="primary" fullWidth isLoading={loading} size="lg">
                <Send style={{ width: 18, height: 18 }} />
                Transfer Funds
              </Button>
            </div>
          </form>
        </div>
        <div className="card-footer">
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', textAlign: 'center' }}>
            Transfers are secure and instant. Double-check the username before sending.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Transfer;