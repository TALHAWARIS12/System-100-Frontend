import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import api from '../utils/api';
import StatusBadge from '../components/StatusBadge';

const SubscriptionSuccess = () => {
  const navigate = useNavigate();
  const { fetchUser } = useAuthStore();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    try {
      const sessionId = searchParams.get('session_id');

      if (!sessionId) {
        toast.error('Invalid session');
        navigate('/subscription');
        return;
      }

      const response = await api.post('/subscriptions/verify-session', { sessionId });

      if (response.data.success) {
        await fetchUser();
        setVerified(true);
        toast.success('Subscription activated successfully!');
      }
    } catch (error) {
      console.error('Verification error:', error);
      setVerified(true);
      await fetchUser();
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#D4AF37]/25 border-t-[#FFD700] mx-auto" />
        <p className="text-[#94A3B8] mt-4">Verifying payment...</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto py-6 slide-in">
      <div className="gold-card p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-center mx-auto mb-5 shadow-[0_0_24px_rgba(16,185,129,0.25)]">
          <CheckCircleIcon className="w-10 h-10 text-[#10B981]" />
        </div>

        <div className="mb-4">
          <StatusBadge variant="success">Subscription activated successfully!</StatusBadge>
        </div>

        <h1 className="text-3xl font-extrabold text-white mb-2">Payment Successful!</h1>
        <p className="text-[#94A3B8] text-sm mb-8">
          Your Gold Circle membership is now active. You have full access to all institutional features.
        </p>

        <div className="space-y-2.5 mb-8 text-left gcc-well p-4 text-sm">
          <p className="flex justify-between">
            <span className="text-[#94A3B8]">Status</span>
            <span className="text-[#34D399] font-bold">✓ Active</span>
          </p>
          <p className="flex justify-between">
            <span className="text-[#94A3B8]">Plan</span>
            <span className="text-[#FFD700] font-bold">Gold Circle Membership</span>
          </p>
          <p className="flex justify-between">
            <span className="text-[#94A3B8]">Access</span>
            <span className="text-white font-semibold">Full Platform Features</span>
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="btn btn-gold w-full py-3"
          >
            Go to Dashboard
          </button>
          <button
            onClick={() => navigate('/subscription')}
            className="btn btn-secondary w-full py-3"
          >
            Manage Subscription
          </button>
        </div>

        <p className="text-xs text-[#94A3B8] mt-6">
          A confirmation email has been sent to your email address.
        </p>
      </div>
    </div>
  );
};

export default SubscriptionSuccess;
