import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { mockBackend } from '../services/mockBackend';
import { Button } from '../components/ui/Button';
import { PlusCircle, ArrowRight, RefreshCw, TrendingUp, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingMoney, setAddingMoney] = useState(false);

  const fetchBalance = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const bal = await mockBackend.getBalance(token);
      setBalance(bal);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleAddMoney = async () => {
    if (!token) return;
    setAddingMoney(true);
    try {
      await mockBackend.addMoney(token, 500);
      await fetchBalance();
      alert('Successfully added ₹500 to wallet!');
    } catch (error) {
      alert('Failed to add money');
    } finally {
      setAddingMoney(false);
    }
  };

  return (
    <div>
      {/* Page Header with Greeting */}
      <div className="page-header animate-fade-in-up">
        <h1 className="page-title">{getGreeting()}, {user?.username}</h1>
        <p className="page-subtitle">Here's what's happening with your wallet today.</p>
      </div>

      {/* Cards Grid */}
      <div className="grid-2">
        {/* Balance Card */}
        <div className="card animate-fade-in-up delay-2">
          <div className="card-body">
            <div className="flex-between mb-2">
              <span className="stat-label">Total Balance</span>
              <RefreshCw
                style={{ width: 18, height: 18 }}
                className={`refresh-icon ${loading ? 'spinning' : ''}`}
                onClick={fetchBalance}
              />
            </div>
            <div className="mt-6 mb-2">
              <span className="balance-amount">
                ₹{balance !== null ? balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '---'}
              </span>
              <span className="balance-currency">INR</span>
            </div>
            <div className="mt-8">
              <Button
                onClick={handleAddMoney}
                isLoading={addingMoney}
                variant="secondary"
              >
                <PlusCircle style={{ width: 16, height: 16 }} />
                Add Money (₹500)
              </Button>
            </div>
          </div>
          <div className="card-footer">
            <span className="wallet-id">Wallet ID: {user?.id.split('-')[0]}...</span>
          </div>
        </div>

        {/* Quick Transfer Card */}
        <div className="card card-gradient animate-fade-in-up delay-3">
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', minHeight: 220 }}>
            <div>
              <div className="flex-gap-2 mb-4">
                <Sparkles style={{ width: 20, height: 20, color: 'var(--accent-violet)' }} />
                <span style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Quick Transfer
                </span>
              </div>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)' }}>
                Send money instantly to anyone in the PayFlow network with zero fees. Fast, secure, and simple.
              </p>
            </div>
            <div className="mt-6">
              <Link to="/transfer">
                <Button variant="primary">
                  Send Money
                  <ArrowRight style={{ width: 16, height: 16 }} />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card mt-6 animate-fade-in-up delay-4">
        <div className="card-body">
          <div className="flex-between">
            <div className="flex-gap-3">
              <TrendingUp style={{ width: 20, height: 20, color: 'var(--accent-blue)' }} />
              <span style={{ fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-primary)' }}>
                Recent Activity
              </span>
            </div>
            <Link to="/history" className="link">View all</Link>
          </div>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-4)' }}>
            Check your transaction history for detailed records of all your transfers.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;