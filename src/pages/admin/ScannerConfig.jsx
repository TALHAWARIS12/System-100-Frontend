import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { toast } from 'react-hot-toast';
import { Cog6ToothIcon, PlayIcon } from '@heroicons/react/24/outline';

const ScannerConfig = () => {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConfigs();
  }, []);

  const fetchConfigs = async () => {
    try {
      const response = await api.get('/scanner/configs');
      setConfigs(response.data.configs);
    } catch (error) {
      toast.error('Failed to fetch scanner configs');
    } finally {
      setLoading(false);
    }
  };

  const toggleConfig = async (configId, isEnabled) => {
    try {
      await api.put(`/scanner/configs/${configId}`, { isEnabled: !isEnabled });
      toast.success('Config updated successfully');
      fetchConfigs();
    } catch (error) {
      toast.error('Failed to update config');
    }
  };

  const runScanner = async () => {
    try {
      await api.post('/scanner/run');
      toast.success('Scanner started successfully');
    } catch (error) {
      toast.error('Failed to start scanner');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#D4AF37]/25 border-t-[#FFD700]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#D4AF37]/20">
        <div>
          <p className="metric-label mb-1">Algorithm Controls</p>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Scanner Configuration</h1>
          <p className="text-[#94A3B8] text-sm mt-1">Manage active scanner strategies, timeframes, and scan intervals</p>
        </div>
        <button onClick={runScanner} className="btn btn-gold">
          <PlayIcon className="w-5 h-5 mr-2 inline" />
          Run Scanner Now
        </button>
      </div>

      <div className="space-y-5">
        {configs.map((config) => (
          <div key={config.id} className="card p-6">
            <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-4">
              <div className="flex-1 w-full">
                <h3 className="text-xl font-extrabold text-white mb-1">{config.strategyName}</h3>
                {config.description && (
                  <p className="text-[#94A3B8] text-sm mb-4">{config.description}</p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 gcc-well p-4">
                  <div>
                    <p className="metric-label !text-[10px] mb-2">Timeframes</p>
                    <div className="flex flex-wrap gap-1.5">
                      {config.timeframes.map((tf) => (
                        <span key={tf} className="badge badge-cobalt !text-[10px]">
                          {tf}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="metric-label !text-[10px] mb-2">Pairs</p>
                    <div className="flex flex-wrap gap-1.5">
                      {config.pairs.slice(0, 3).map((pair) => (
                        <span key={pair} className="badge badge-gold !text-[10px]">
                          {pair}
                        </span>
                      ))}
                      {config.pairs.length > 3 && (
                        <span className="badge badge-secondary !text-[10px]">+{config.pairs.length - 3}</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="metric-label !text-[10px] mb-2">Scan Interval</p>
                    <p className="text-sm font-bold text-white font-mono">{config.scanInterval} minutes</p>
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0">
                <button
                  onClick={() => toggleConfig(config.id, config.isEnabled)}
                  className={`px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider border transition-all ${
                    config.isEnabled
                      ? 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/45 hover:bg-[#10B981]/25'
                      : 'bg-[#EF4444]/15 text-[#F87171] border-[#EF4444]/45 hover:bg-[#EF4444]/25'
                  }`}
                >
                  {config.isEnabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-[#D4AF37]/15">
              <p className="text-xs text-[#94A3B8] font-mono">
                Last updated: {new Date(config.updatedAt).toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      {configs.length === 0 && (
        <div className="card p-12 text-center">
          <Cog6ToothIcon className="w-16 h-16 text-[#E5B83B] mx-auto mb-4 opacity-80" />
          <h3 className="text-xl font-extrabold text-white mb-2">No Configurations Found</h3>
          <p className="text-[#94A3B8]">Scanner configurations will appear here</p>
        </div>
      )}
    </div>
  );
};

export default ScannerConfig;
