import React from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircleIcon } from '@heroicons/react/24/outline';

const SubscriptionCancelled = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-md mx-auto py-6 slide-in">
      <div className="card p-8 text-center border-[#EF4444]/35">
        <div className="w-16 h-16 rounded-full bg-[#EF4444]/15 border border-[#EF4444]/40 flex items-center justify-center mx-auto mb-5">
          <XCircleIcon className="w-10 h-10 text-[#EF4444]" />
        </div>

        <h1 className="text-3xl font-extrabold text-white mb-2">Payment Cancelled</h1>
        <p className="text-[#94A3B8] text-sm mb-6">
          You cancelled the payment process. Your subscription was not activated.
        </p>

        <p className="text-xs text-[#94A3B8] mb-8">
          You can try again at any time. All your account data remains safe.
        </p>

        <div className="space-y-3">
          <button
            onClick={() => navigate('/subscription')}
            className="btn btn-gold w-full py-3"
          >
            Back to Subscription
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn btn-secondary w-full py-3"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionCancelled;
