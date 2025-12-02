import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { mockBackend } from '../services/mockBackend';
import { Button } from '../components/ui/Button';
import { PlusCircle, ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingMoney, setAddingMoney] = useState(false);

  const fetchBalance = async () => {
    if (!token) return;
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
      // Simulate adding $500
      await mockBackend.addMoney(token, 500);
      await fetchBalance();
      alert('Successfully added $500 to wallet!');
    } catch (error) {
      alert('Failed to add money');
    } finally {
      setAddingMoney(false);
    }
  };

  return (
    <div className="space-y-6 px-4 sm:px-0">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Balance Card */}
        <div className="bg-white overflow-hidden shadow-lg rounded-xl border border-slate-100">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Balance</h2>
              <RefreshCw 
                className={`w-5 h-5 text-slate-400 cursor-pointer hover:text-blue-500 transition-colors ${loading ? 'animate-spin' : ''}`} 
                onClick={fetchBalance}
              />
            </div>
            <div className="mt-4 flex items-baseline">
              <span className="text-4xl font-extrabold text-slate-900">
                ${balance !== null ? balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '---'}
              </span>
              <span className="ml-1 text-xl font-semibold text-slate-500">USD</span>
            </div>
            <div className="mt-6">
               <Button 
                onClick={handleAddMoney} 
                isLoading={addingMoney}
                variant="secondary"
                className="w-full sm:w-auto"
               >
                 <PlusCircle className="w-4 h-4 mr-2" />
                 Add Money ($500)
               </Button>
            </div>
          </div>
          <div className="bg-slate-50 px-6 py-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">Wallet ID: {user?.id.split('-')[0]}...</p>
          </div>
        </div>

        {/* Quick Actions / Promo */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 overflow-hidden shadow-lg rounded-xl text-white">
          <div className="p-6 h-full flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold">Quick Transfer</h3>
              <p className="mt-2 text-blue-100 text-sm">Send money instantly to anyone in the PayFlow network with zero fees.</p>
            </div>
            <div className="mt-6">
              <Link to="/transfer">
                <Button variant="outline" className="w-full sm:w-auto border-transparent bg-white/10 text-white hover:bg-white/20">
                  Send Money Now <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      {/* Recent Activity Hint */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-slate-900">Recent Activity</h3>
          <Link to="/history" className="text-sm text-blue-600 hover:text-blue-500">View all</Link>
        </div>
        <p className="text-slate-500 text-sm">Check your transaction history for detailed records.</p>
      </div>
    </div>
  );
};

export default Dashboard;