import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { mockBackend } from '../services/mockBackend';
import { Transaction } from '../types';
import { ArrowDownLeft, ArrowUpRight, Search } from 'lucide-react';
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
    <div className="px-4 sm:px-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-4 sm:mb-0">Transaction History</h1>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md leading-5 bg-white placeholder-slate-500 focus:outline-none focus:placeholder-slate-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Search transactions..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden rounded-md">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading history...</div>
        ) : filteredTransactions.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-500 text-lg">No transactions found.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {filteredTransactions.map((tx) => (
              <li key={tx.id} className="hover:bg-slate-50 transition-colors">
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${tx.type === 'credit' ? 'bg-green-100' : 'bg-red-100'}`}>
                        {tx.type === 'credit' ? (
                          <ArrowDownLeft className="h-5 w-5 text-green-600" />
                        ) : (
                          <ArrowUpRight className="h-5 w-5 text-red-600" />
                        )}
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-blue-600 truncate">
                          {tx.type === 'credit' ? `Received from ${tx.sender_username}` : `Sent to ${tx.receiver_username}`}
                        </p>
                        <p className="text-sm text-slate-500">
                          {format(new Date(tx.timestamp), 'MMM d, yyyy • h:mm a')}
                        </p>
                      </div>
                    </div>
                    <div className="ml-2 flex-shrink-0 flex">
                      <p className={`px-2 inline-flex text-sm leading-5 font-semibold rounded-full ${tx.type === 'credit' ? 'text-green-800 bg-green-100' : 'text-slate-900'}`}>
                        {tx.type === 'credit' ? '+' : '-'}${tx.amount.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default History;