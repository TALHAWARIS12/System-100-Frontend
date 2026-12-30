import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import useAuthStore from '../../store/authStore';

const Login = () => {
  const navigate = useNavigate();
  const { login, loading } = useAuthStore();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await login(formData.email, formData.password);

    if (result.success) {
      toast.success('Login successful!');
      navigate('/dashboard');
    } else {
      toast.error(result.error || 'Login failed');
    }
  };

  return (
    <div className="gold-card p-8">
      <div className="mb-6">
        <p className="metric-label mb-1">Member Access</p>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">Sign In</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B] mb-2">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="input"
            placeholder="member@goldcirclecapital.com"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="password" className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B]">
              Password
            </label>
            <Link to="/forgot-password" className="text-xs text-[#E5B83B] hover:text-[#FFD700] font-semibold transition-colors">
              Forgot Password?
            </Link>
          </div>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            className="input"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full btn btn-gold py-3"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#94A3B8]">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="text-[#E5B83B] hover:text-[#FFD700] font-semibold transition-colors">
          Sign up
        </Link>
      </p>
    </div>
  );
};

export default Login;
