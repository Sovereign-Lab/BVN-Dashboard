import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../components/layouts/dashboardLayout';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ToastBanner from '../../components/common/ToastBanner';
import RowActionMenu from '../../components/common/RowActionMenu';
import authService from '../../services/authservices';
import { theme } from '../../constant/theme';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';

const initialFormState = {
  name: '',
  description: '',
  permissions: [],
};

const extractPayload = (response) => {
  const payload = response?.data ?? response;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.roles)) return payload.roles;
  if (Array.isArray(payload?.permissions)) return payload.permissions;
  return [];
};

// The role's own embedded permission objects (from roles/v1/all) carry no id at all -
// just name/description/resource/action - so a role's assigned permissions can only be
// matched back to the master permissions catalog by name, not by id.
const normalizePermissionName = (permission) => {
  if (!permission) return '';
  if (typeof permission === 'string') return permission.trim().toLowerCase();
  return String(permission.name || '').trim().toLowerCase();
};

const normalizeRole = (role, index) => {
  const permissions = role.permissions || role.permissionIds || [];
  const permissionNames = [...new Set(permissions.map(normalizePermissionName).filter(Boolean))];

  return {
    id: role._id || role.id || `role-${index + 1}`,
    name: role.name || role.roleName || "N/A",
    description: role.description || "No description provided",
    permissions,
    permissionNames,
    permissionCount: permissions.length,
    status:
      String(role.status || "").toLowerCase() === "active"
        ? "active"
        : "inactive",
    createdAt: role.createdAt || role.created_at || "",
    raw: role,
  };
};

const RolesPage = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingPermissions, setLoadingPermissions] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedRole, setSelectedRole] = useState(null);
  const [form, setForm] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [viewingRole, setViewingRole] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [toast, setToast] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const { currentUser } = useAuth();

  const pageSize = 8;

  useEffect(() => {
    loadRoles();
    loadPermissions();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const loadRoles = async () => {
    setLoading(true);
    try {
      const response = await authService.listRoles();
      const records = extractPayload(response).map(normalizeRole);
      setRoles(records);
    } catch (error) {
      setToast(error?.response?.data?.message || 'Unable to load roles at the moment.');
      setRoles([]);
    } finally {
      setLoading(false);
    }
  };

  const loadPermissions = async () => {
    setLoadingPermissions(true);
    try {
      const response = await authService.getPermissions();
      const rawResponse = response?.data ?? response;
      const records = Array.isArray(rawResponse?.permissions)
        ? rawResponse.permissions
        : extractPayload(response);
      setPermissions(records.map((permission) => ({
        id: permission._id || permission.id || permission.permissionId || '',
        name: permission.name || permission.permissionName || permission.title || 'Permission',
        description: permission.description || '',
        resource: permission.resource || permission.resourceName || permission.module || 'General',
        action: permission.action || permission.permissionAction || 'Access',
      })).filter((permission) => permission.id));
    } catch (error) {
      setPermissions([]);
      setToast(error?.response?.data?.message || 'Unable to load permissions right now.');
    } finally {
      setLoadingPermissions(false);
    }
  };

  const canViewRoles = useMemo(() => hasPermission(currentUser, "View Roles" ));
  const canCreateRole = useMemo(() => hasPermission(currentUser,"Create Roles"));
  const canEditRole = useMemo(() => hasPermission(currentUser, "Edit Roles"));
  const canToggleRoleStatus = useMemo(() => hasPermission(currentUser, "Activate Roles"));
  const canDeleteRole = useMemo(() => hasPermission(currentUser, "Delete Roles"));

  const filteredRoles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return roles.filter((role) => {
      const matchesSearch = !query || [role.name, role.description, role.permissionCount].join(' ').toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'all' || role.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [roles, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRoles.length / pageSize));
  const visibleRoles = filteredRoles.slice((page - 1) * pageSize, page * pageSize);

  const closeModal = () => {
    setShowModal(false);
    setSelectedRole(null);
    setForm(initialFormState);
    setErrors({});
  };

  const openCreateModal = () => {
    setModalMode('create');
    setSelectedRole(null);
    setForm(initialFormState);
    setErrors({});
    setShowModal(true);
  };

  const openEditModal = (role) => {
    setModalMode('edit');
    setSelectedRole(role);
    // Resolve the role's assigned permission names to the master catalog's ids, since that's
    // what the checkboxes are keyed on and what the update API expects to receive back.
    const assignedPermissionIds = permissions
      .filter((permission) => role.permissionNames.includes(permission.name.trim().toLowerCase()))
      .map((permission) => permission.id);
    setForm({
      name: role.name,
      description: role.description,
      permissions: assignedPermissionIds,
    });
    setErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Role name is required.';
    if (!form.description.trim()) nextErrors.description = 'Description is required.';
    if (!form.permissions.length) nextErrors.permissions = 'Select at least one permission.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const togglePermission = (permissionId) => {
    setForm((current) => ({
      ...current,
      permissions: current.permissions.includes(permissionId)
        ? current.permissions.filter((id) => id !== permissionId)
        : [...current.permissions, permissionId],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        permissions: form.permissions,
      };

      if (modalMode === 'create') {
        await authService.createRole(payload);
        setToast('Role created successfully.');
      } else {
        await authService.updateRole(selectedRole.id, payload);
        setToast('Role updated successfully.');
      }

      closeModal();
      loadRoles();
    } catch (error) {
      setToast(error?.response?.data?.message || 'The role operation could not be completed.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmStatusChange = async () => {
    if (!confirmAction?.role) return;

    try {
      const nextStatus = confirmAction.action === 'activate' ? 'active' : 'inactive';
      await authService.toggleRoleStatus(confirmAction.role.id, nextStatus);
      setToast(`Role ${nextStatus === 'active' ? 'activated' : 'deactivated'} successfully.`);
      setConfirmAction(null);
      loadRoles();
    } catch (error) {
      setToast(error?.response?.data?.message || 'The status update failed.');
      setConfirmAction(null);
    }
  };

  const confirmDelete = async () => {
    if (!confirmAction?.role) return;

    try {
      await authService.deleteRole(confirmAction.role.id);
      setToast('Role deleted successfully.');
      setConfirmAction(null);
      loadRoles();
    } catch (error) {
      setToast(error?.response?.data?.message || 'The role could not be deleted.');
      setConfirmAction(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {toast ? <ToastBanner type="success" message={toast} onClose={() => setToast(null)} /> : null}

        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-800">User management</p>
            <h1 className="mt-2 text-2xl font-semibold text-slate-950">Roles</h1>
            <p className="mt-2 text-sm text-slate-500">Create, update, and manage the access roles available to your staff.</p>
          </div>
          {canCreateRole ? (
            <button type="button" onClick={openCreateModal} className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90" style={{ backgroundColor: theme.colors.primary.DEFAULT }}>
              <Plus size={16} />
              Create Role
            </button>
          ) : null}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <Search size={16} className="text-slate-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search roles" className="w-full bg-transparent text-sm outline-none" />
          </label>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="space-y-3 p-6">
              {[...Array(5)].map((_, index) => (<div key={index} className="h-12 animate-pulse rounded-xl bg-slate-100" />))}
            </div>
          ) : visibleRoles.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">No roles found yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Role Name</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Permissions</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {visibleRoles.map((role) => (
                    <tr key={role.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{role.name}</td>
                      <td className="px-4 py-3 text-slate-600">{role.description}</td>
                      <td className="px-4 py-3 text-slate-600">
                      {role.permissionCount}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${role.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{role.status}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{role.createdAt ? new Date(role.createdAt).toLocaleDateString() : '—'}</td>
                      <td className="px-4 py-3">
                        <RowActionMenu
                          isOpen={openMenuId === role.id}
                          onToggle={() => setOpenMenuId((current) => (current === role.id ? null : role.id))}
                          onClose={() => setOpenMenuId(null)}
                          label={`Actions for ${role.name}`}
                          items={[
                            { key: 'view', label: 'View Role', icon: Eye, visible: canViewRoles, onClick: () => setViewingRole(role) },
                            { key: 'edit', label: 'Edit Role', icon: Pencil, visible: canEditRole, onClick: () => openEditModal(role) },
                            {
                              key: 'toggle-status',
                              label: role.status === 'inactive' ? 'Activate Role' : 'Deactivate Role',
                              icon: ShieldCheck,
                              visible: canToggleRoleStatus,
                              onClick: () => setConfirmAction({ action: role.status === 'inactive' ? 'activate' : 'deactivate', role }),
                            },
                            {
                              key: 'delete',
                              label: 'Delete Role',
                              icon: Trash2,
                              visible: canDeleteRole,
                              destructive: true,
                              onClick: () => setConfirmAction({ action: 'delete', role }),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-sm text-slate-500">Showing {Math.min(filteredRoles.length, pageSize)} of {filteredRoles.length} roles</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 disabled:opacity-50">Previous</button>
            <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page === totalPages} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>

      {showModal ? (
        <div className="fixed inset-0 z-[50] flex items-center justify-center bg-slate-900/60 px-4 py-6">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">{modalMode === 'create' ? 'Create Role' : 'Edit Role'}</h2>
                <p className="mt-1 text-sm text-slate-500">Assign the right resources and permissions for the role.</p>
              </div>
              <button type="button" onClick={closeModal} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600">Close</button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <label className="block text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-700">Role Name</span>
                <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400" />
                {errors.name ? <span className="mt-1 block text-xs text-rose-600">{errors.name}</span> : null}
              </label>
              <label className="block text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-700">Description</span>
                <textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} rows="3" className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400" />
                {errors.description ? <span className="mt-1 block text-xs text-rose-600">{errors.description}</span> : null}
              </label>
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900">Permissions</h3>
                    <p className="text-sm text-slate-500">Choose the permissions that belong to this role.</p>
                  </div>
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{form.permissions.length} selected</span>
                </div>
                {loadingPermissions ? <div className="text-sm text-slate-500">Loading permissions...</div> : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {permissions.map((permission) => (
                      <label key={permission.id} className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                        <input type="checkbox" checked={form.permissions.includes(permission.id)} onChange={() => togglePermission(permission.id)} className="mt-1" />
                        <span>
                          <span className="block font-medium text-slate-900">{permission.name}</span>
                          <span className="text-xs text-slate-500">{permission.resource} · {permission.action}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                )}
                {errors.permissions ? <span className="mt-2 block text-xs text-rose-600">{errors.permissions}</span> : null}
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={closeModal} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600">Cancel</button>
                <button type="submit" disabled={submitting} className="rounded-xl px-4 py-2 text-sm font-medium text-white" style={{ backgroundColor: theme.colors.primary.DEFAULT }}>
                  {submitting ? 'Saving...' : modalMode === 'create' ? 'Create Role' : 'Save Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {viewingRole ? (
        <div className="fixed inset-0 z-[50] flex items-center justify-center bg-slate-900/60 px-4 py-6">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Role Details</h2>
                <p className="mt-1 text-sm text-slate-500">{viewingRole.name}</p>
              </div>
              <button type="button" onClick={() => setViewingRole(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600">Close</button>
            </div>
            <div className="mt-6 space-y-3 text-sm text-slate-600">
              <div><span className="font-semibold text-slate-700">Description</span><div>{viewingRole.description}</div></div>
              <div><span className="font-semibold text-slate-700">Permissions <b>({viewingRole.permissionCount})</b></span><div>{viewingRole.permissions.map((permission) => permission.name).join(", ")}</div></div>
              <div><span className="font-semibold text-slate-700">Status</span><div>{viewingRole.status}</div></div>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.action === 'delete' ? 'Delete role' : confirmAction?.action === 'activate' ? 'Activate role' : 'Deactivate role'}
        message={confirmAction?.action === 'delete' ? 'Deleting this role is permanent. Continue?' : `Are you sure you want to ${confirmAction?.action} ${confirmAction?.role?.name || 'this role'}?`}
        confirmLabel={confirmAction?.action === 'delete' ? 'Delete' : confirmAction?.action === 'activate' ? 'Activate' : 'Deactivate'}
        onConfirm={confirmAction?.action === 'delete' ? confirmDelete : confirmStatusChange}
        onCancel={() => setConfirmAction(null)}
        confirmClassName={confirmAction?.action === 'delete' ? 'bg-rose-600 text-white hover:bg-rose-700' : confirmAction?.action === 'activate' ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-amber-600 text-white hover:bg-amber-700'}
      />
    </DashboardLayout>
  );
};

export default RolesPage;
