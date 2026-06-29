import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import DashboardLayout from '../../components/layouts/dashboardLayout';
import ToastBanner from '../../components/common/ToastBanner';
import authService from '../../services/authservices';
import { hasAnyPermission } from '../../utils/permissions';

const extractPayload = (response) => {
  const payload = response?.data ?? response;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.permissions)) return payload.permissions;
  return [];
};

const SystemAccessPage = () => {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [resourceFilter, setResourceFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [toast, setToast] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const loadCurrentUser = async () => {
      try {
        const response = await authService.userDetails();
        const userPayload = response?.user || response?.data?.user || response?.data || response;
        setCurrentUser(userPayload || null);
      } catch (error) {
        console.error('Unable to load current user permissions', error);
        setCurrentUser(null);
      }
    };

    const loadPermissions = async () => {
      setLoading(true);
      try {
        const response = await authService.getPermissions();
        const records = extractPayload(response).map((permission) => ({
          id: permission._id || permission.id,
          name: permission.name || permission.permissionName || 'Permission',
          description: permission.description || '',
          resource: permission.resource || permission.resourceName || 'General',
          action: permission.action || permission.permissionAction || 'Access',
        }));
        setPermissions(records);
      } catch (error) {
        setToast(error?.response?.data?.message || 'Unable to load permissions.');
        setPermissions([]);
      } finally {
        setLoading(false);
      }
    };

    loadCurrentUser();
    loadPermissions();
  }, []);

  const canViewSystemAccess = useMemo(() => hasAnyPermission(currentUser, [
    'view.system.access',
    'view.permissions',
    'view.access',
    'permissions.view',
    'access.view',
    'manage.roles',
    'permission.manage',
  ]), [currentUser]);

  const filteredPermissions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return permissions.filter((permission) => {
      const matchesSearch = !query || [permission.name, permission.description, permission.resource, permission.action].join(' ').toLowerCase().includes(query);
      const matchesResource = resourceFilter === 'all' || permission.resource === resourceFilter;
      const matchesAction = actionFilter === 'all' || permission.action === actionFilter;
      return matchesSearch && matchesResource && matchesAction;
    });
  }, [permissions, search, resourceFilter, actionFilter]);

  const resources = useMemo(() => [...new Set(permissions.map((permission) => permission.resource).filter(Boolean))], [permissions]);
  const actions = useMemo(() => [...new Set(permissions.map((permission) => permission.action).filter(Boolean))], [permissions]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {toast ? <ToastBanner type="info" message={toast} onClose={() => setToast(null)} /> : null}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-800">User management</p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-950">System Access</h1>
          <p className="mt-2 text-sm text-slate-500">Review permissions and understand the access level that each role provides.</p>
        </div>

        {!canViewSystemAccess ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
            You do not currently have permission to view system access details.
          </div>
        ) : null}

        {canViewSystemAccess ? (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="grid gap-3 md:grid-cols-3">
                <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <Search size={16} className="text-slate-400" />
                  <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search permission" className="w-full bg-transparent text-sm outline-none" />
                </label>
                <label className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Resource</span>
                  <select value={resourceFilter} onChange={(event) => setResourceFilter(event.target.value)} className="w-full bg-transparent text-sm outline-none">
                    <option value="all">All resources</option>
                    {resources.map((resource) => <option key={resource} value={resource}>{resource}</option>)}
                  </select>
                </label>
                <label className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Action</span>
                  <select value={actionFilter} onChange={(event) => setActionFilter(event.target.value)} className="w-full bg-transparent text-sm outline-none">
                    <option value="all">All actions</option>
                    {actions.map((action) => <option key={action} value={action}>{action}</option>)}
                  </select>
                </label>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {loading ? (
                <div className="space-y-3 p-6">
                  {[...Array(5)].map((_, index) => (<div key={index} className="h-12 animate-pulse rounded-xl bg-slate-100" />))}
                </div>
              ) : filteredPermissions.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">No permissions are available for the current filters.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Permission Name</th>
                        <th className="px-4 py-3">Description</th>
                        <th className="px-4 py-3">Resource</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredPermissions.map((permission) => (
                        <tr key={permission.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-medium text-slate-900">{permission.name}</td>
                          <td className="px-4 py-3 text-slate-600">{permission.description}</td>
                          <td className="px-4 py-3 text-slate-600">{permission.resource}</td>
                          <td className="px-4 py-3 text-slate-600">{permission.action}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </DashboardLayout>
  );
};

export default SystemAccessPage;
