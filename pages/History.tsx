import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { mockBackend } from '../services/mockBackend';
import { Transaction } from '../types';
import { ArrowDownLeft, ArrowUpRight, Search, Inbox } from 'lucide-react';
import { format } from 'date-fns';

const History: React.FC = () => {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const loadData = async () => {
      if (!token) return;
      try {
        const data = await mockBackend.getHistory(token);
        setTransactions(data);
      } catch (err) {
        console.error("Failed to load history", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [token]);

  const filteredTransactions = transactions.filter(t =>
    t.sender_username.toLowerCase().includes(filter.toLowerCase()) ||
    t.receiver_username.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', marginBottom: 'var(--space-8)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div>
            <h1 className="page-title">Transaction History</h1>
            <p className="page-subtitle" style={{ marginTop: 'var(--space-1)' }}>
              {transactions.length > 0 ? `${transactions.length} transaction${transactions.length !== 1 ? 's' : ''}` : 'No transactions yet'}
            </p>
          </div>
          <div className="search-bar" style={{ width: 280 }}>
            <Search />
            <input
              type="text"
              placeholder="Search transactions..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Transaction List */}
      <div className="card animate-fade-in-up delay-2">
        {loading ? (
          <div style={{ padding: 'var(--space-12)', textAlign: 'center' }}>
            <div className="loading-dots" style={{ justifyContent: 'center' }}>
              <div className="loading-dot" />
              <div className="loading-dot" />
              <div className="loading-dot" />
            </div>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)', marginTop: 'var(--space-4)' }}>Loading transactions...</p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Inbox />
            </div>
            <p className="empty-state-text">
              {filter ? 'No transactions match your search.' : 'No transactions yet. Send money to get started!'}
            </p>
          </div>
        ) : (
          <div className="tx-list">
            {filteredTransactions.map((tx, index) => (
              <div
                key={tx.id}
                className="tx-item animate-fade-in-up"
                style={{ animationDelay: `${Math.min(index * 0.05, 0.4)}s` }}
              >
                <div className={`tx-icon ${tx.type === 'credit' ? 'tx-icon-credit' : 'tx-icon-debit'}`}>
                  {tx.type === 'credit' ? (
                    <ArrowDownLeft />
                  ) : (
                    <ArrowUpRight />
                  )}
                </div>
                <div className="tx-details">
                  <div className="tx-title">
                    {tx.type === 'credit' ? `Received from ${tx.sender_username}` : `Sent to ${tx.receiver_username}`}
                  </div>
                  <div className="tx-date">
                    {format(new Date(tx.timestamp), 'MMM d, yyyy • h:mm a')}
                  </div>
                </div>
                <div className={`tx-amount ${tx.type === 'credit' ? 'tx-amount-credit' : 'tx-amount-debit'}`}>
                  {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;