import React, { useEffect, useState, useMemo } from 'react';
import api from '../../utils/api';
import { toast } from 'react-hot-toast';
import {
  PlusIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({ total: 0, inactive: 0, pending: 0, approved: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [newEducator, setNewEducator] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: ''
  });

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [singleDeleting, setSingleDeleting] = useState(false);
  const [showBulkConfirm, setShowBulkConfirm] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [activeTab]);

  const fetchUsers = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    try {
      const params = { limit: 500 };
      if (activeTab === 'inactive') params.filter = 'inactive';
      if (activeTab === 'active') params.filter = 'active';
      if (activeTab === 'pending') params.filter = 'pending';
      if (activeTab === 'suspended') params.memberStatus = 'suspended';

      const response = await api.get('/users', { params });
      setUsers(response.data.users || []);
      if (response.data.counts) {
        setCounts(response.data.counts);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const q = searchQuery.toLowerCase().trim();
    return users.filter((u) => {
      const fullName = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
      const email = (u.email || '').toLowerCase();
      const role = (u.role || '').toLowerCase();
      return fullName.includes(q) || email.includes(q) || role.includes(q);
    });
  }, [users, searchQuery]);

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    setSingleDeleting(true);
    try {
      const res = await api.delete(`/users/${userToDelete.id}`);
      toast.success(res.data.message || `User ${userToDelete.email} deleted successfully`);
      setUserToDelete(null);
      setSelectedIds((prev) => prev.filter((id) => id !== userToDelete.id));
      await fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    } finally {
      setSingleDeleting(false);
    }
  };

  const confirmBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setBulkDeleting(true);
    try {
      const res = await api.post('/users/bulk-delete', { userIds: selectedIds });
      toast.success(res.data.message || `Deleted ${selectedIds.length} users successfully`);
      setSelectedIds([]);
      setShowBulkConfirm(false);
      await fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete selected users');
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const visibleIds = filteredUsers.map((u) => u.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    } else {
      const visibleIdsSet = new Set(filteredUsers.map((u) => u.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleIdsSet.has(id)));
    }
  };

  const toggleSelectUser = (userId) => {
    setSelectedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const createEducator = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/educator', newEducator);
      toast.success('Educator created successfully');
      setShowModal(false);
      setNewEducator({ email: '', password: '', firstName: '', lastName: '' });
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create educator');
    }
  };

  const handleMemberStatusChange = async (userId, newStatus) => {
    try {
      await api.put(`/admin/users/${userId}/member-status`, { memberStatus: newStatus });
      toast.success(`Member status updated to ${newStatus}`);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update member status');
    }
  };

  const handleConciergeReset = async (userId, userEmail) => {
    if (!confirm(`Trigger Concierge Password Reset for ${userEmail}? A secure recovery email will be sent.`)) return;

    try {
      const res = await api.post(`/admin/users/${userId}/reset-password`);
      toast.success(res.data.message || 'Concierge reset triggered');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to trigger reset');
    }
  };

  const getMemberStatusBadge = (status = 'pending') => {
    const badges = {
      approved: 'bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/35',
      active: 'bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/35',
      pending: 'bg-[#D4AF37]/15 text-[#FFD700] border border-[#D4AF37]/40',
      suspended: 'bg-[#E5B83B]/15 text-[#E5B83B] border border-[#E5B83B]/40',
      revoked: 'bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/40'
    };
    return badges[status] || 'bg-[#091124]/70 text-[#E2E8F0] border border-[#D4AF37]/20';
  };

  const getRoleBadge = (role) => {
    const badges = {
      admin: 'badge badge-gold',
      educator: 'badge badge-cobalt',
      client: 'badge badge-secondary'
    };
    return badges[role] || 'badge badge-secondary';
  };

  const getStatusBadge = (status) => {
    const badges = {
      active: 'badge badge-green',
      inactive: 'badge badge-red',
      cancelled: 'badge badge-gold',
      past_due: 'badge badge-gold'
    };
    return badges[status] || 'badge badge-secondary';
  };

  const isAllVisibleSelected =
    filteredUsers.length > 0 &&
    filteredUsers.every((u) => selectedIds.includes(u.id));

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#D4AF37]/25 border-t-[#FFD700]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 slide-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#D4AF37]/20">
        <div>
          <p className="metric-label mb-1">Access Governance</p>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">User Management &amp; Access Control</h1>
          <p className="text-[#94A3B8] text-sm mt-1">
            Manage member accounts, authorization lists, cleanup inactive users, and concierge password recovery.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchUsers(true)}
            className="btn btn-secondary flex items-center gap-2 text-xs"
            disabled={refreshing}
            title="Refresh Users"
          >
            <ArrowPathIcon className={`w-4 h-4 text-[#E5B83B] ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button onClick={() => setShowModal(true)} className="btn btn-gold flex items-center gap-2 text-xs">
            <PlusIcon className="w-4 h-4 inline" />
            Add Educator
          </button>
        </div>
      </div>

      {/* Tabs & Search Filter Bar */}
      <div className="card p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="tab-group">
            <button
              onClick={() => setActiveTab('all')}
              className={`tab-pill !py-1.5 !px-3 text-xs ${activeTab === 'all' ? 'tab-pill-active' : ''}`}
            >
              All Users ({counts.total || users.length})
            </button>
            <button
              onClick={() => setActiveTab('inactive')}
              className={`tab-pill !py-1.5 !px-3 text-xs ${
                activeTab === 'inactive'
                  ? '!bg-[#EF4444]/15 !text-[#F87171] !border-[#EF4444]'
                  : 'text-[#F87171]/80 hover:text-[#F87171]'
              }`}
            >
              <span>Inactive / None</span>
              <span className="px-1.5 py-0.5 bg-[#EF4444]/20 text-[#F87171] text-[10px] rounded-full font-bold">
                {counts.inactive || 0}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('active')}
              className={`tab-pill !py-1.5 !px-3 text-xs ${activeTab === 'active' ? 'tab-pill-active' : ''}`}
            >
              <span>Active Subscriptions</span>
              <span className="px-1.5 py-0.5 bg-[#10B981]/15 text-[#34D399] text-[10px] rounded-full font-bold">
                {counts.approved || 0}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`tab-pill !py-1.5 !px-3 text-xs ${activeTab === 'pending' ? 'tab-pill-active' : ''}`}
            >
              <span>Pending Approval</span>
              <span className="px-1.5 py-0.5 bg-[#D4AF37]/15 text-[#FFD700] text-[10px] rounded-full font-bold">
                {counts.pending || 0}
              </span>
            </button>
          </div>

          <div className="relative min-w-[260px]">
            <MagnifyingGlassIcon className="w-4 h-4 text-[#E5B83B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by email, name..."
              className="input !pl-9 !pr-8 !py-2 text-xs w-full"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white"
              >
                <XMarkIcon className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center justify-between p-3 bg-[#D4AF37]/10 border border-[#D4AF37]/35 rounded-xl text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#FFD700]">{selectedIds.length} user(s) selected</span>
              <button
                onClick={() => setSelectedIds([])}
                className="text-[#94A3B8] hover:text-white underline text-xs ml-2"
              >
                Deselect All
              </button>
            </div>
            <button
              onClick={() => setShowBulkConfirm(true)}
              className="btn btn-danger !py-1.5 !px-3.5 text-xs flex items-center gap-1.5"
            >
              <TrashIcon className="w-4 h-4 inline" />
              Delete Selected ({selectedIds.length})
            </button>
          </div>
        )}
      </div>

      {/* Users Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="gcc-table">
            <thead>
              <tr>
                <th className="w-10">
                  <input
                    type="checkbox"
                    checked={isAllVisibleSelected}
                    onChange={handleSelectAll}
                    className="rounded border-[#D4AF37]/40 text-[#D4AF37] focus:ring-[#D4AF37]/30 bg-[#091124] cursor-pointer"
                    title="Select / Deselect all visible"
                  />
                </th>
                <th>User</th>
                <th>Role</th>
                <th>List Access Status</th>
                <th>Subscription</th>
                <th>Joined</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-[#94A3B8] text-sm">
                    No users found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isSelected = selectedIds.includes(user.id);
                  const isInactive =
                    user.subscriptionStatus === 'inactive' ||
                    user.subscriptionTier === 'none' ||
                    user.memberStatus === 'suspended' ||
                    user.memberStatus === 'revoked';

                  return (
                    <tr key={user.id} className={isSelected ? 'bg-[#D4AF37]/[0.08]' : ''}>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectUser(user.id)}
                          className="rounded border-[#D4AF37]/40 text-[#D4AF37] focus:ring-[#D4AF37]/30 bg-[#091124] cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-bold text-white flex items-center gap-2">
                            <span>
                              {user.firstName || user.lastName
                                ? `${user.firstName || ''} ${user.lastName || ''}`.trim()
                                : 'No Name'}
                            </span>
                            {isInactive && (
                              <span className="badge badge-red !px-2 !py-0.5 !text-[9px]">
                                Inactive
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#94A3B8] font-mono">{user.email}</div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={getRoleBadge(user.role)}>{user.role}</span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <select
                          value={user.memberStatus || 'pending'}
                          onChange={(e) => handleMemberStatusChange(user.id, e.target.value)}
                          className={`text-xs font-bold rounded-lg px-2.5 py-1.5 focus:outline-none ${getMemberStatusBadge(
                            user.memberStatus
                          )}`}
                        >
                          <option value="approved">Approved</option>
                          <option value="active">Active</option>
                          <option value="pending">Pending Approval</option>
                          <option value="suspended">Suspended</option>
                          <option value="revoked">Revoked</option>
                        </select>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={getStatusBadge(user.subscriptionStatus)}>
                          {user.subscriptionStatus} ({user.subscriptionTier || 'none'})
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-xs text-[#94A3B8] font-mono">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        <button
                          onClick={() => handleConciergeReset(user.id, user.email)}
                          className="px-2.5 py-1.5 bg-[#D4AF37]/12 hover:bg-[#D4AF37]/22 text-[#FFD700] border border-[#D4AF37]/35 rounded-lg text-xs font-bold transition"
                          title="Concierge Password Reset"
                        >
                          🔑 Reset Password
                        </button>
                        <button
                          onClick={() => setUserToDelete(user)}
                          className="p-1.5 text-[#F87171] hover:text-[#EF4444] hover:bg-[#EF4444]/15 rounded-lg transition inline-block align-middle"
                          title="Delete User"
                        >
                          <TrashIcon className="w-5 h-5 inline" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Single User Delete Confirmation Modal */}
      {userToDelete && (
        <div className="gcc-modal-backdrop" onClick={() => setUserToDelete(null)}>
          <div className="card max-w-md w-full p-6 border-[#EF4444]/40" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4 text-[#F87171]">
              <ExclamationTriangleIcon className="w-7 h-7 flex-shrink-0" />
              <h3 className="text-xl font-extrabold text-white">Delete User Permanently</h3>
            </div>
            <p className="text-sm text-[#E2E8F0] mb-3">
              Are you sure you want to permanently delete user{' '}
              <span className="font-bold text-[#FFD700] font-mono">{userToDelete.email}</span>?
            </p>
            <p className="text-xs text-[#94A3B8] mb-6 gcc-well p-3">
              ⚠️ This will cleanly remove all associated personal data (chat messages, trade journals, notifications, referrals, etc.). This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="btn btn-secondary text-xs"
                disabled={singleDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteUser}
                disabled={singleDeleting}
                className="btn btn-danger text-xs flex items-center gap-2"
              >
                {singleDeleting ? (
                  <>
                    <ArrowPathIcon className="w-4 h-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <TrashIcon className="w-4 h-4" />
                    Confirm Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {showBulkConfirm && (
        <div className="gcc-modal-backdrop" onClick={() => setShowBulkConfirm(false)}>
          <div className="card max-w-md w-full p-6 border-[#EF4444]/40" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4 text-[#F87171]">
              <ExclamationTriangleIcon className="w-7 h-7 flex-shrink-0" />
              <h3 className="text-xl font-extrabold text-white">Bulk Delete {selectedIds.length} Users</h3>
            </div>
            <p className="text-sm text-[#E2E8F0] mb-3">
              Are you sure you want to permanently delete all{' '}
              <span className="font-bold text-[#FFD700]">{selectedIds.length} selected users</span>?
            </p>
            <p className="text-xs text-[#94A3B8] mb-6 gcc-well p-3">
              ⚠️ All associated user records will be cascaded and cleaned up safely. Master admin and your own account will be protected.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowBulkConfirm(false)}
                className="btn btn-secondary text-xs"
                disabled={bulkDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmBulkDelete}
                disabled={bulkDeleting}
                className="btn btn-danger text-xs flex items-center gap-2"
              >
                {bulkDeleting ? (
                  <>
                    <ArrowPathIcon className="w-4 h-4 animate-spin" />
                    Deleting Users...
                  </>
                ) : (
                  <>
                    <TrashIcon className="w-4 h-4" />
                    Delete {selectedIds.length} Users
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Educator Modal */}
      {showModal && (
        <div className="gcc-modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="gold-card p-8 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-extrabold text-white mb-6">Create Educator Account</h2>

            <form onSubmit={createEducator} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">First Name</label>
                  <input
                    type="text"
                    value={newEducator.firstName}
                    onChange={(e) => setNewEducator({ ...newEducator, firstName: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Last Name</label>
                  <input
                    type="text"
                    value={newEducator.lastName}
                    onChange={(e) => setNewEducator({ ...newEducator, lastName: e.target.value })}
                    className="input"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block metric-label !text-[10px] mb-1.5">Email</label>
                <input
                  type="email"
                  value={newEducator.email}
                  onChange={(e) => setNewEducator({ ...newEducator, email: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block metric-label !text-[10px] mb-1.5">Password</label>
                <input
                  type="password"
                  value={newEducator.password}
                  onChange={(e) => setNewEducator({ ...newEducator, password: e.target.value })}
                  className="input"
                  required
                  minLength="8"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button type="submit" className="btn btn-gold flex-1">
                  Create Educator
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

export default UserManagement;
