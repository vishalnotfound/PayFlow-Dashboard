import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { mockBackend } from '../services/mockBackend';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Send, AlertCircle, CheckCircle2 } from 'lucide-react';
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
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Transfer failed');
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
          <CheckCircle2 className="h-6 w-6 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Transfer Successful!</h2>
        <p className="text-slate-500 mb-6">You successfully sent ${parseFloat(amount).toFixed(2)} to {recipient}.</p>
        <Button onClick={() => navigate('/')} variant="primary">Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-0">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800 flex items-center">
            <Send className="w-5 h-5 mr-2 text-blue-600" /> Send Money
          </h2>
        </div>
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}

            <Input
              label="Recipient Username"
              placeholder="e.g. johndoe"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount (USD)
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">$</span>
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md py-2 border"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">USD</span>
                </div>
              </div>
            </div>

            <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
              Transfer Funds
            </Button>
          </form>
        </div>
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 text-sm text-slate-500">
          Transfers are secure and happen instantly. Double-check the username before sending.
        </div>
      </div>
    </div>
  );
};

export default Transfer;