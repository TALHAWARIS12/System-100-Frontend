import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { toast } from 'react-hot-toast';
import { ServerIcon, PlusIcon } from '@heroicons/react/24/outline';

const DataSources = () => {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [testing, setTesting] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    provider: 'alphavantage',
    baseUrl: '',
    apiKey: '',
    rateLimit: 500,
    configuration: '{}'
  });

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
    try {
      const response = await api.get('/data-sources');
      setSources(response.data.sources);
    } catch (error) {
      toast.error('Failed to fetch data sources');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let config = {};
      try {
        config = JSON.parse(formData.configuration);
      } catch (err) {
        toast.error('Invalid JSON in configuration');
        return;
      }

      await api.post('/data-sources', {
        ...formData,
        configuration: config
      });

      toast.success('Data source added successfully');
      setShowModal(false);
      setFormData({
        name: '',
        provider: 'alphavantage',
        baseUrl: '',
        apiKey: '',
        rateLimit: 500,
        configuration: '{}'
      });
      fetchSources();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add data source');
    }
  };

  const handleToggle = async (id, currentStatus) => {
    try {
      await api.put(`/data-sources/${id}`, {
        isActive: !currentStatus
      });
      toast.success(`Data source ${!currentStatus ? 'activated' : 'deactivated'}`);
      fetchSources();
    } catch (error) {
      toast.error('Failed to update data source');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this data source?')) return;

    try {
      await api.delete(`/data-sources/${id}`);
      toast.success('Data source deleted');
      fetchSources();
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to delete data source';
      toast.error(errorMsg);
    }
  };

  const handleTest = async (id) => {
    setTesting((prev) => ({ ...prev, [id]: true }));
    try {
      const response = await api.post(`/data-sources/${id}/test`);
      if (response.data.success) {
        toast.success(`✅ Connection successful (${response.data.latency})`);
      } else {
        toast.error(`❌ ${response.data.error}`);
      }
    } catch (error) {
      toast.error('Test failed');
    } finally {
      setTesting((prev) => ({ ...prev, [id]: false }));
    }
  };

  const providerTemplates = {
    alphavantage: {
      baseUrl: 'https://www.alphavantage.co',
      description: 'Free tier: 25 calls/day (demo key), 500 calls/day (free API key)'
    },
    twelvedata: {
      baseUrl: 'https://api.twelvedata.com',
      description: 'Free tier: 800 calls/day'
    },
    polygon: {
      baseUrl: 'https://api.polygon.io',
      description: 'Paid service'
    },
    finnhub: {
      baseUrl: 'https://finnhub.io/api/v1',
      description: 'Free tier: 60 calls/minute'
    },
    custom: {
      baseUrl: '',
      description: 'Your own API endpoint'
    }
  };

  const handleProviderChange = (provider) => {
    setFormData((prev) => ({
      ...prev,
      provider,
      baseUrl: providerTemplates[provider].baseUrl
    }));
  };

  return (
    <div className="space-y-6 slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#D4AF37]/20">
        <div>
          <p className="metric-label mb-1">Feed Infrastructure</p>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Market Data Sources</h1>
          <p className="text-[#94A3B8] text-sm mt-1">Configure API providers for real-time market data feeds</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-gold">
          <PlusIcon className="w-5 h-5 mr-2 inline" />
          Add Data Source
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#D4AF37]/25 border-t-[#FFD700]" />
        </div>
      ) : sources.length === 0 ? (
        <div className="card p-12 text-center">
          <ServerIcon className="w-16 h-16 text-[#E5B83B] mx-auto mb-4 opacity-80" />
          <h3 className="text-xl font-extrabold text-white mb-2">No Data Sources Configured</h3>
          <p className="text-[#94A3B8] mb-6">Add a data source to start fetching real market data</p>
          <button onClick={() => setShowModal(true)} className="btn btn-gold">
            Add First Data Source
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sources.map((source) => (
            <div key={source.id} className="card p-6">
              <div className="flex flex-col lg:flex-row items-start justify-between gap-4">
                <div className="flex-1 min-w-0 w-full">
                  <div className="flex flex-wrap items-center gap-2.5 mb-2">
                    <h3 className="text-xl font-extrabold text-white">{source.name}</h3>
                    <span className={`badge ${source.isActive ? 'badge-success' : 'badge-secondary'}`}>
                      {source.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className="badge badge-cobalt capitalize">{source.provider}</span>
                    {source.isSystem && (
                      <span className="badge badge-gold">System</span>
                    )}
                    <span className="text-xs text-[#94A3B8] font-mono">Priority: {source.priority}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 gcc-well p-4">
                    <div>
                      <p className="metric-label !text-[10px] mb-1">Base URL</p>
                      <p className="text-white font-mono text-xs break-all">{source.baseUrl}</p>
                    </div>
                    <div>
                      <p className="metric-label !text-[10px] mb-1">Rate Limit</p>
                      <p className="text-white text-sm font-mono font-bold">{source.usageCount} / {source.rateLimit} calls</p>
                      <div className="w-full bg-[#091124] border border-[#D4AF37]/15 rounded-full h-2 mt-1.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#A37E1E] via-[#D4AF37] to-[#FFD700] h-full rounded-full"
                          style={{ width: `${Math.min((source.usageCount / source.rateLimit) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <p className="metric-label !text-[10px] mb-1">Last Used</p>
                      <p className="text-[#E2E8F0] text-xs font-mono">
                        {source.lastUsed ? new Date(source.lastUsed).toLocaleString() : 'Never'}
                      </p>
                    </div>
                  </div>

                  {source.lastError && (
                    <div className="mt-4 p-3 bg-[#EF4444]/10 border border-[#EF4444]/35 rounded-lg">
                      <p className="text-xs text-[#F87171]">
                        <strong>Last Error:</strong> {source.lastError}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-row lg:flex-col gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleTest(source.id)}
                    disabled={testing[source.id]}
                    className="btn btn-secondary text-xs"
                  >
                    {testing[source.id] ? 'Testing...' : 'Test Connection'}
                  </button>
                  <button
                    onClick={() => handleToggle(source.id, source.isActive)}
                    className={`btn text-xs ${source.isActive ? 'btn-secondary' : 'btn-gold'}`}
                  >
                    {source.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  {!source.isSystem ? (
                    <button
                      onClick={() => handleDelete(source.id)}
                      className="btn btn-danger text-xs"
                    >
                      Delete
                    </button>
                  ) : (
                    <div className="text-[11px] text-[#94A3B8] text-center py-1">
                      System source
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Data Source Modal */}
      {showModal && (
        <div className="gcc-modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="gold-card max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-extrabold text-white mb-6">Add Market Data Source</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block metric-label !text-[10px] mb-1.5">Data Source Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  placeholder="e.g., Alpha Vantage Primary"
                  required
                />
              </div>

              <div>
                <label className="block metric-label !text-[10px] mb-1.5">Provider Type</label>
                <select
                  value={formData.provider}
                  onChange={(e) => handleProviderChange(e.target.value)}
                  className="input"
                >
                  {Object.entries(providerTemplates).map(([key, value]) => (
                    <option key={key} value={key}>
                      {key.charAt(0).toUpperCase() + key.slice(1)} - {value.description}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block metric-label !text-[10px] mb-1.5">Base URL</label>
                <input
                  type="url"
                  value={formData.baseUrl}
                  onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
                  className="input font-mono text-sm"
                  placeholder="https://api.example.com"
                  required
                />
              </div>

              <div>
                <label className="block metric-label !text-[10px] mb-1.5">API Key</label>
                <input
                  type="password"
                  value={formData.apiKey}
                  onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                  className="input"
                  placeholder="Your API key"
                />
                <p className="text-xs text-[#94A3B8] mt-1">
                  Leave empty if the API doesn&apos;t require authentication
                </p>
              </div>

              <div>
                <label className="block metric-label !text-[10px] mb-1.5">Rate Limit (calls per day)</label>
                <input
                  type="number"
                  value={formData.rateLimit}
                  onChange={(e) => setFormData({ ...formData, rateLimit: parseInt(e.target.value) })}
                  className="input font-mono"
                  min="1"
                  required
                />
              </div>

              <div>
                <label className="block metric-label !text-[10px] mb-1.5">Additional Configuration (JSON)</label>
                <textarea
                  value={formData.configuration}
                  onChange={(e) => setFormData({ ...formData, configuration: e.target.value })}
                  className="input font-mono text-sm"
                  rows="3"
                  placeholder='{"customHeader": "value"}'
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn btn-gold flex-1">
                  Add Data Source
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataSources;
