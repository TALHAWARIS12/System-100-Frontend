import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/StatusBadge';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState('');
  const [resetUrl, setResetUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
      setMessage(res.data.message || 'Password reset link sent if an account exists.');
      if (res.data.resetUrl) {
        setResetUrl(res.data.resetUrl);
      }
      toast.success('Reset link dispatched!');
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to send reset link';
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gold-card p-8 w-full">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-[#D4AF37]/10 border border-[#D4AF37]/35 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl shadow-[0_0_20px_rgba(212,175,55,0.2)]">
          🔐
        </div>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">Forgot Password</h2>
        <p className="text-[#94A3B8] text-sm mt-2">
          Enter your registered email address to receive secure recovery instructions.
        </p>
      </div>

      {submitted ? (
        <div className="bg-[#10B981]/10 border border-[#10B981]/35 rounded-xl p-6 text-center space-y-4">
          <StatusBadge variant="success">Recovery Dispatched</StatusBadge>
          <p className="text-[#E2E8F0] text-sm">{message}</p>

          {resetUrl && (
            <div className="my-4 p-4 gcc-well border-[#D4AF37]/35 text-left space-y-3">
              <div className="flex items-center space-x-2 text-[#FFD700] text-xs font-bold uppercase tracking-wider">
                <span>⚡ Instant Password Reset</span>
              </div>
              <p className="text-xs text-[#94A3B8]">
                You can immediately reset your password using the secure link below:
              </p>
              <a
                href={resetUrl}
                className="btn btn-gold w-full py-3"
              >
                Reset Password Now →
              </a>
            </div>
          )}

          <p className="text-[#94A3B8] text-xs">
            The reset link expires in 30 minutes. If you don&apos;t see the email, check your spam folder or use the instant button above.
          </p>
          <div className="pt-2">
            <Link to="/login" className="btn btn-secondary w-full py-3">
              Return to Login
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B] mb-2">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="member@goldcirclecapital.com"
              required
              className="input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn btn-gold py-3"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-[#091124] border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Send Reset Instructions</span>
            )}
          </button>

          <div className="text-center pt-2">
            <Link to="/login" className="text-sm text-[#E5B83B] hover:text-[#FFD700] font-semibold transition-colors">
              ← Back to Login
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};

export default ForgotPassword;
