import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { toast } from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import { CheckCircleIcon, XCircleIcon, SparklesIcon, StarIcon } from '@heroicons/react/24/outline';
import { CheckIcon } from '@heroicons/react/24/solid';
import StatusBadge from '../components/StatusBadge';

const Subscription = () => {
  const navigate = useNavigate();
  const { user, hasActiveSubscription } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState('gold-circle');
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    fetchPlans();
    fetchSubscriptionStatus();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await api.get('/subscriptions/plans');
      setPlans(res.data.plans || []);
    } catch (error) {
      console.error('Failed to fetch plans:', error);
      toast.error('Failed to load subscription plans');
    } finally {
      setPlansLoading(false);
    }
  };

  const fetchSubscriptionStatus = async () => {
    try {
      const response = await api.get('/subscriptions/status');
      setSubscription(response.data.subscription);
    } catch (error) {
      console.error('Failed to fetch subscription status:', error);
    }
  };

  const handleSubscribe = async (planId) => {
    setLoading(true);
    try {
      const response = await api.post('/subscriptions/create-checkout', { planId });
      if (response.data.url) {
        window.location.href = response.data.url;
      } else {
        toast.error('Failed to get checkout session');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.message || 'Failed to create checkout session');
    } finally {
      setLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    setLoading(true);
    try {
      const response = await api.post('/subscriptions/create-portal');
      if (response.data?.url) {
        window.location.href = response.data.url;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to open billing portal');
    } finally {
      setLoading(false);
    }
  };

  const hasAccess = hasActiveSubscription();
  const isExpired = Boolean(subscription?.endDate && new Date(subscription.endDate) < new Date());

  if (plansLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-[#D4AF37]/25 border-t-[#FFD700] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-10 slide-in">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-[#FFD700] via-[#D4AF37] to-[#A37E1E] mb-6 shadow-[0_0_32px_rgba(212,175,55,0.38)]">
          <SparklesIcon className="w-10 h-10 text-[#091124]" />
        </div>
        <h1 className="text-4xl font-extrabold mb-3 text-gold-metallic tracking-tight">
          Gold Circle Membership
        </h1>
        <p className="text-[#94A3B8] text-lg max-w-2xl mx-auto">
          Join the Gold Circle and unlock institutional-grade signals, scanners, and desk analytics.
        </p>
      </div>

      {/* Current Status */}
      <div className="gold-card p-6">
        <h2 className="text-lg font-extrabold text-white mb-4 flex items-center gap-2">
          <StarIcon className="w-5 h-5 text-[#FFD700]" />
          <span>Current Membership Status</span>
        </h2>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center">
            {hasAccess ? (
              <>
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center mr-4 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                  <CheckCircleIcon className="w-8 h-8 text-white" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-lg font-extrabold text-white">
                      Active <span className="text-[#FFD700]">Gold Circle</span> Membership
                    </p>
                    <StatusBadge variant="success">Active</StatusBadge>
                  </div>
                  <p className="text-sm text-[#94A3B8] mt-0.5">
                    {subscription?.endDate && `Renews on ${new Date(subscription.endDate).toLocaleDateString('en-GB')}`}
                  </p>
                </div>
              </>
            ) : isExpired ? (
              <>
                <div className="w-14 h-14 rounded-full bg-[#EF4444]/20 border border-[#EF4444]/40 flex items-center justify-center mr-4">
                  <XCircleIcon className="w-8 h-8 text-[#F87171]" />
                </div>
                <div>
                  <p className="text-lg font-extrabold text-white">Membership Expired</p>
                  <p className="text-sm text-[#94A3B8]">
                    Expired on {new Date(subscription.endDate).toLocaleDateString('en-GB')}. Choose a plan below to renew your access.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="w-14 h-14 rounded-full bg-[#091124]/70 border border-[#D4AF37]/25 flex items-center justify-center mr-4">
                  <XCircleIcon className="w-8 h-8 text-[#94A3B8]" />
                </div>
                <div>
                  <p className="text-lg font-extrabold text-white">No Active Membership</p>
                  <p className="text-sm text-[#94A3B8]">Choose a plan below to join the Gold Circle</p>
                </div>
              </>
            )}
          </div>
          {hasAccess ? (
            <button onClick={handleManageSubscription} disabled={loading} className="btn btn-gold-secondary">
              Manage Subscription
            </button>
          ) : (
            <a href="#plans" className="btn btn-gold px-6 py-2.5">
              {isExpired ? 'Renew Membership' : 'Select Plan'}
            </a>
          )}
        </div>
      </div>

      {/* Plans Grid */}
      {!hasAccess && plans.length > 0 && (
        <>
          <div id="plans" className="text-center scroll-mt-6">
            <p className="metric-label mb-1">Membership Tiers</p>
            <h2 className="text-2xl font-extrabold text-white mb-2">Choose Your Gold Circle Plan</h2>
            <p className="text-[#94A3B8] text-sm">All plans include full platform access &bull; USD pricing &bull; Cancel anytime</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const isSelected = selectedPlan === plan.planId;
              const monthly = plan.monthlyPrice ?? plan.price ?? 0;
              const setup = plan.setupFee ?? 0;
              const isSetupPlan = setup > 0;

              return (
                <div
                  key={plan.planId}
                  onClick={() => setSelectedPlan(plan.planId)}
                  className={`gold-plan-card cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-[#FFD700] border-[#FFD700] shadow-[0_12px_36px_rgba(27,61,138,0.45),0_0_24px_rgba(212,175,55,0.3)] scale-[1.015]'
                      : 'hover:border-[#D4AF37]/50'
                  }`}
                >
                  {plan.planId === 'gold-circle' && (
                    <div className="absolute -top-3.5 left-1/2 transform -translate-x-1/2 z-10">
                      <span className="bg-gradient-to-r from-[#FFD700] via-[#E5B83B] to-[#D4AF37] text-[#091124] text-[11px] font-extrabold px-4 py-1 rounded-full shadow-[0_4px_16px_rgba(212,175,55,0.4)] uppercase tracking-wider">
                        Most Popular
                      </span>
                    </div>
                  )}

                  {plan.noTest && (
                    <div className="absolute top-4 right-4 z-10">
                      <span className="badge badge-green !text-[10px]">No Test</span>
                    </div>
                  )}

                  <div className={`absolute top-4 left-4 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                    isSelected ? 'border-[#FFD700] bg-[#FFD700]' : 'border-[#94A3B8]/50'
                  }`}>
                    {isSelected && <CheckIcon className="w-4 h-4 text-[#091124]" />}
                  </div>

                  <div className="p-6 pt-9">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FFD700] via-[#D4AF37] to-[#A37E1E] flex items-center justify-center mb-4 shadow-[0_0_18px_rgba(212,175,55,0.3)]">
                      <SparklesIcon className="w-6 h-6 text-[#091124]" />
                    </div>

                    <h3 className="text-lg font-extrabold text-[#FFD700] mb-1 pr-16">{plan.name}</h3>
                    <p className="text-sm text-[#94A3B8] mb-5">{plan.description}</p>

                    <div className="mb-6">
                      {isSetupPlan ? (
                        <>
                          <div className="flex items-baseline mb-1">
                            <span className="text-sm text-[#94A3B8] mr-1">$</span>
                            <span className="text-3xl font-extrabold text-white metric-value">{Number(setup).toFixed(2)}</span>
                          </div>
                          <p className="text-xs text-[#94A3B8] mb-3">One-off setup fee</p>
                          <div className="flex items-baseline border-t border-[#D4AF37]/20 pt-3">
                            <span className="text-sm text-[#E5B83B] mr-1">then $</span>
                            <span className="text-xl font-extrabold text-[#FFD700] metric-value">{Number(monthly).toFixed(2)}</span>
                            <span className="text-[#94A3B8] ml-1 text-sm">/month</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-baseline">
                          <span className="text-sm text-[#94A3B8] mr-1">$</span>
                          <span className="text-4xl font-extrabold text-[#FFD700] metric-value">{Number(monthly).toFixed(2)}</span>
                          <span className="text-[#94A3B8] ml-1">/month</span>
                        </div>
                      )}
                    </div>

                    {plan.hasAssimilationAccount && (
                      <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-xl p-3 mb-5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center flex-shrink-0">
                            <span className="text-[#FFD700] font-extrabold text-xs">{plan.accountSize}</span>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#FFD700]">Assimilation Account</p>
                            <p className="text-xs text-[#94A3B8]">Funded {plan.accountSize} account included</p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {[
                        'Multi-Pair Trade Scanner',
                        'Freedom Strategy Nehemiah 6:3 (XAUUSD)',
                        'Economic Calendar',
                        'Community Chat',
                        'Trade Journal & Analytics',
                        'Premium Educator Signals',
                        'Strategy Education',
                        'Referral Programme',
                        'Priority Support'
                      ].map((feature) => (
                        <div key={feature} className="flex items-start gap-2.5">
                          <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-gradient-to-br from-[#FFD700] to-[#D4AF37]">
                            <CheckIcon className="w-2.5 h-2.5 text-[#091124]" />
                          </div>
                          <span className="text-sm text-[#E2E8F0]">{feature}</span>
                        </div>
                      ))}
                      {plan.hasAssimilationAccount && (
                        <div className="flex items-start gap-2.5">
                          <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-[#10B981]">
                            <CheckIcon className="w-2.5 h-2.5 text-[#091124]" />
                          </div>
                          <span className="text-sm text-[#34D399] font-semibold">{plan.accountSize} Funded Account &mdash; No Test</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Subscribe CTA */}
          <div className="text-center">
            {(() => {
              const plan = plans.find((p) => p.planId === selectedPlan);
              if (!plan) return null;
              const pm = plan.monthlyPrice ?? plan.price ?? 0;
              const ps = plan.setupFee ?? 0;
              const label = ps > 0
                ? `Get Started — $${Number(ps).toFixed(2)} + $${Number(pm).toFixed(2)}/mo`
                : `Subscribe — $${Number(pm).toFixed(2)}/mo`;
              return (
                <button
                  onClick={() => handleSubscribe(selectedPlan)}
                  disabled={loading}
                  className="btn btn-gold text-base px-12 py-4 pulse-glow"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Processing...
                    </span>
                  ) : (
                    <>
                      <SparklesIcon className="w-5 h-5 inline mr-2" />
                      {label}
                    </>
                  )}
                </button>
              );
            })()}
            <p className="mt-4 text-sm text-[#94A3B8]">Secure payment powered by Stripe &bull; Cancel anytime</p>
          </div>

          {/* Plan Comparison Table */}
          <div className="card p-6 overflow-x-auto">
            <h3 className="text-lg font-extrabold text-white mb-5">Plan Comparison</h3>
            <table className="gcc-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  {plans.map((p) => (
                    <th key={p.planId} className="text-center">
                      {p.name.replace('Gold Circle ', '').replace('Subscription', '').trim() || 'Monthly'}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  'Multi-Pair Scanner',
                  'Freedom Strategy Nehemiah 6:3 (XAUUSD)',
                  'Economic Calendar',
                  'Community Chat',
                  'Trade Journal',
                  'Premium Signals',
                  'Strategy Education',
                  'Referral Programme',
                  'Priority Support',
                ].map((feature) => (
                  <tr key={feature}>
                    <td className="p-3 text-[#E2E8F0]">{feature}</td>
                    {plans.map((p) => (
                      <td key={p.planId} className="text-center p-3">
                        <span className="text-[#10B981] font-extrabold">✓</span>
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td className="p-3 text-[#34D399] font-semibold">10k Funded Account</td>
                  {plans.map((p) => (
                    <td key={p.planId} className="text-center p-3">
                      {p.hasAssimilationAccount ? <span className="text-[#10B981] font-extrabold">✓</span> : <span className="text-[#94A3B8]">&mdash;</span>}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 text-[#34D399] font-semibold">No Test Required</td>
                  {plans.map((p) => (
                    <td key={p.planId} className="text-center p-3">
                      {p.noTest ? <span className="text-[#10B981] font-extrabold">✓</span> : <span className="text-[#94A3B8]">&mdash;</span>}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 text-[#94A3B8] font-bold">Setup Fee</td>
                  {plans.map((p) => (
                    <td key={p.planId} className="text-center p-3 font-bold text-white font-mono">
                      {(p.setupFee ?? 0) > 0 ? `$${Number(p.setupFee).toFixed(2)}` : '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 text-[#94A3B8] font-bold">Monthly</td>
                  {plans.map((p) => (
                    <td key={p.planId} className="text-center p-3 font-extrabold text-[#FFD700] font-mono">
                      ${Number(p.monthlyPrice ?? p.price ?? 0).toFixed(2)}/mo
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Trust Badges */}
      <div className="flex flex-wrap justify-center items-center gap-6 py-6 border-t border-[#D4AF37]/20">
        <div className="flex items-center text-[#94A3B8] text-sm">
          <svg className="w-5 h-5 mr-2 text-[#FFD700]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
          Secure Payments
        </div>
        <div className="flex items-center text-[#94A3B8] text-sm">
          <svg className="w-5 h-5 mr-2 text-[#FFD700]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>
          USD Pricing
        </div>
        <div className="flex items-center text-[#94A3B8] text-sm">
          <svg className="w-5 h-5 mr-2 text-[#FFD700]" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>
          Cancel Anytime
        </div>
      </div>
    </div>
  );
};

export default Subscription;
