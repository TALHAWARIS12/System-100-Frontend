import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { fetchUser } = useAuthStore();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!password || password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post(`/auth/reset-password/${token}`, { password });

      if (res.data.token) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        await fetchUser();
      }

      toast.success('Password updated successfully! Logging you in...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Password reset failed or token expired';
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gold-card p-8 w-full">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-[#D4AF37]/10 border border-[#D4AF37]/35 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl shadow-[0_0_20px_rgba(212,175,55,0.2)]">
          🔑
        </div>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">Create New Password</h2>
        <p className="text-[#94A3B8] text-sm mt-2">
          Enter a new secure password for your Gold Circle Capital account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="password" className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B] mb-2">
            New Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            required
            minLength={8}
            className="input"
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B] mb-2">
            Confirm New Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat new password"
            required
            minLength={8}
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
            <span>Update Password &amp; Login</span>
          )}
        </button>

        <div className="text-center pt-2">
          <Link to="/login" className="text-sm text-[#E5B83B] hover:text-[#FFD700] font-semibold transition-colors">
            ← Back to Login
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ResetPassword;
