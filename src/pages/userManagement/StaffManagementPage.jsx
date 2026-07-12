import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Power, UserRoundPlus } from 'lucide-react';
import DashboardLayout from '../../components/layouts/dashboardLayout';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ToastBanner from '../../components/common/ToastBanner';
import authService from '../../services/authservices';
import { theme } from '../../constant/theme';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';

const initialFormState = {
  staffId: '',
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  company: '',
  department: '',
  designation: '',
  password: '',
  accessLevel: '',
  role: '',
};

const extractPayload = (response) => {
  const payload = response?.data ?? response;
  if (Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload?.data)) {
    return payload.data;
  }
  if (Array.isArray(payload?.results)) {
    return payload.results;
  }
  if (Array.isArray(payload?.users)) {
    return payload.users;
  }
  if (Array.isArray(payload?.items)) {
    return payload.items;
  }
  if (Array.isArray(payload?.roles)) {
    return payload.roles;
  }
  if (Array.isArray(payload?.permissions)) {
    return payload.permissions;
  }
  return [];
};

const normalizeStaff = (customer, index) => {
  const roleSource = customer.role || customer.roleId || customer.role_id || customer.roleDetails || customer.roleData || customer.roleObject;
  const roleName = typeof roleSource === 'object' && roleSource !== null
    ? roleSource.name || roleSource.roleName || 'N/A'
    : customer.roleName || customer.role_name || roleSource || 'N/A';
  const roleId = typeof roleSource === 'object' && roleSource !== null
    ? roleSource._id || roleSource.id || ''
    : customer.roleId || customer.role_id || roleSource || '';

  return {
    id: customer._id || customer.id || customer.userId || `staff-${index + 1}`,
    staffId: customer.staffId || customer.staff_Id,
    firstName: customer.firstName || customer.first_name || '',
    lastName: customer.lastName || customer.last_name || '',
    fullName: [customer.firstName || customer.first_name, customer.middleName || customer.middle_name, customer.lastName || customer.last_name]
      .filter(Boolean)
      .join(' ')
      .trim() || 'N/A',
    email: customer.email || '',
    phoneNumber: customer.phoneNumber || customer.phone_number || 'N/A',
    department: customer.department || 'N/A',
    designation: customer.designation || 'N/A',
    role: roleName,
    roleId,
    accessLevel: customer.accessLevel || customer.access_level || 'N/A',
    status: String(customer.status || customer.accountStatus || '').toLowerCase() === 'active' ? 'active' : 'inactive',
    createdAt: customer.createdAt || customer.created_at || '',
    raw: customer,
  };
};

const StaffManagementPage = () => {
  const [staffs, setStaffs] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [form, setForm] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [viewingStaff, setViewingStaff] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [toast, setToast] = useState(null);
  const { currentUser } = useAuth();

  const pageSize = 8;

  useEffect(() => {
    loadStaffs();
    loadRoles();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, departmentFilter, roleFilter]);

  const loadStaffs = async () => {
    setLoading(true);
    try {
      const response = await authService.listStaffs();
      const records = extractPayload(response).map(normalizeStaff);
      setStaffs(records);
    } catch (error) {
      setToast(error?.response?.data?.message || 'Unable to load staff records right now.');
      setStaffs([]);
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    setLoadingRoles(true);
    try {
      const response = await authService.listRoles();
      const rawResponse = response?.data ?? response;
      const records = Array.isArray(rawResponse?.roles)
        ? rawResponse.roles
        : extractPayload(response);
      const mappedRoles = records.map((role) => ({
        id: role._id || role.id || role.roleId || '',
        name: role.name || role.roleName || role.title || 'Role',
      })).filter((role) => role.id);
      setRoles(mappedRoles);
    } catch (error) {
      setRoles([]);
      setToast(error?.response?.data?.message || 'Unable to load roles right now.');
    } finally {
      setLoadingRoles(false);
    }
  };

    const canViewUsers      =    hasPermission(currentUser, "View Users");
    const canCreateStaff    =    hasPermission(currentUser, "Create User");
    const canEditStaff      =    hasPermission(currentUser, "Edit User");

  const filteredStaffs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return staffs.filter((staff) => {
      const matchesSearch =
        !query ||
        [staff.fullName, staff.email, staff.department, staff.designation, staff.role, staff.staffId]
          .join(' ')
          .toLowerCase()
          .includes(query);
      const matchesStatus = statusFilter === 'all' || staff.status === statusFilter;
      const matchesDepartment = departmentFilter === 'all' || staff.department === departmentFilter;
      const matchesRole = roleFilter === 'all' || staff.role === roleFilter;

      return matchesSearch && matchesStatus && matchesDepartment && matchesRole;
    });
  }, [staffs, search, statusFilter, departmentFilter, roleFilter]);

  const departmentOptions = useMemo(() => [...new Set(staffs.map((staff) => staff.department).filter(Boolean))], [staffs]);
  const roleOptions = useMemo(() => [...new Set(staffs.map((staff) => staff.role).filter(Boolean))], [staffs]);
  const totalPages = Math.max(1, Math.ceil(filteredStaffs.length / pageSize));
  const visibleStaffs = filteredStaffs.slice((page - 1) * pageSize, page * pageSize);

  const closeModal = () => {
    setShowModal(false);
    setSelectedStaff(null);
    setForm(initialFormState);
    setErrors({});
  };

  const openCreateModal = () => {
    setModalMode('create');
    setSelectedStaff(null);
    setForm(initialFormState);
    setErrors({});
    setShowModal(true);
  };

  const openEditModal = (staff) => {
    setModalMode('edit');
    setSelectedStaff(staff);
    setForm({
      staffId: staff.staffId,
      firstName: staff.firstName,
      lastName: staff.lastName,
      email: staff.email,
      phoneNumber: staff.phoneNumber,
      department: staff.department,
      designation: staff.designation,
      password: '',
      accessLevel: staff.accessLevel,
      role: staff.roleId || staff.role || '',
    });
    setErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!form.staffId.trim()) nextErrors.staffId = 'staffId name is required.';
    if (!form.firstName.trim()) nextErrors.firstName = 'First name is required.';
    if (!form.lastName.trim()) nextErrors.lastName = 'Last name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (!/^\+?[0-9\s-]{7,15}$/.test(form.phoneNumber)) nextErrors.phoneNumber = 'Enter a valid phone number.';
    if (!form.department.trim()) nextErrors.department = 'Department is required.';
    if (!form.designation.trim()) nextErrors.designation = 'Designation is required.';
    if (!form.accessLevel) nextErrors.accessLevel = 'Access level is required.';
    if (!form.role) nextErrors.role = 'Role is required.';
    if (modalMode === 'create') {
      if (form.password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
      if (!/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
        nextErrors.password = 'Use at least one uppercase letter and one number.';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        staffId:form.staffId.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim(),
        department: form.department.trim(),
        designation: form.designation.trim(),
        accessLevel: form.accessLevel,
        role: form.role,
      };

      if (modalMode === 'create') {
        payload.password = form.password;
        await authService.createStaff(payload);
        setToast('Staff created successfully.');
      } else {
        await authService.updateStaff(selectedStaff.id, payload);
        setToast('Staff updated successfully.');
      }

      closeModal();
      loadStaffs();
    } catch (error) {
      setToast(error?.response?.data?.message || 'The staff update could not be completed.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmStatusChange = async () => {
    if (!confirmAction?.staff) {
      return;
    }

    try {
      const nextStatus = confirmAction.action === 'activate' ? 'active' : 'inactive';
      await authService.toggleStaffStatus(confirmAction.staff.id, nextStatus);
      setToast(`Staff ${nextStatus === 'active' ? 'activated' : 'deactivated'} successfully.`);
      setConfirmAction(null);
      loadStaffs();
    } catch (error) {
      setToast(error?.response?.data?.message || 'The status update failed.');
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
            <h1 className="mt-2 text-2xl font-semibold text-slate-950">Staff Management</h1>
            <p className="mt-2 text-sm text-slate-500">Manage staff accounts, access levels, and their current status.</p>
          </div>
          {canCreateStaff ? (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
              style={{ backgroundColor: theme.colors.primary.DEFAULT }}
            >
              <UserRoundPlus size={16} />
              Add Staff
            </button>
          ) : null}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-4">
            <label className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Search</span>
              <div className="flex items-center gap-2">
                <Search size={16} className="text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Name, email, role"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </label>
            <label className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Status</span>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full bg-transparent text-sm outline-none">
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
            <label className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Department</span>
              <select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)} className="w-full bg-transparent text-sm outline-none">
                <option value="all">All</option>
                {departmentOptions.map((department) => (
                  <option key={department} value={department}>{department}</option>
                ))}
              </select>
            </label>
            <label className="rounded-xl border border-slate-200 bg-slate-200/40 px-3 py-2">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Role</span>
              <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="w-full bg-transparent text-sm outline-none">
                <option value="all">All</option>
                {roleOptions.map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="space-y-3 p-6">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="h-12 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : visibleStaffs.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">No staff records found for the current filters.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Staff ID</th>
                    <th className="px-4 py-3">Full Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Designation</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Access</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {visibleStaffs.map((staff) => (
                    <tr key={staff.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-700">{staff.staffId}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{staff.fullName}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{staff.email}</td>
                      <td className="px-4 py-3 text-slate-600">{staff.phoneNumber}</td>
                      <td className="px-4 py-3 text-slate-600">{staff.department}</td>
                      <td className="px-4 py-3 text-slate-600">{staff.designation}</td>
                      <td className="px-4 py-3 text-slate-600">{staff.role}</td>
                      <td className="px-4 py-3 text-slate-600">{staff.accessLevel}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${staff.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                          {staff.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{staff.createdAt ? new Date(staff.createdAt).toLocaleDateString() : '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          {canViewUsers ? (
                            <button type="button" onClick={() => setViewingStaff(staff)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50">
                              <Eye size={14} className="mr-1 inline" />
                              View
                            </button>
                          ) : null}
                          {canEditStaff ? (
                            <button type="button" onClick={() => openEditModal(staff)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50">
                              <Pencil size={14} className="mr-1 inline" />
                              Edit
                            </button>
                          ) : null}
                          {staff.status === 'inactive' ? (
                            <button type="button" onClick={() => setConfirmAction({ action: 'activate', staff })} className="rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50">
                              <Power size={14} className="mr-1 inline" />
                              Activate
                            </button>
                          ) : (
                            <button type="button" onClick={() => setConfirmAction({ action: 'deactivate', staff })} className="rounded-lg border border-amber-200 px-2.5 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-50">
                              <Power size={14} className="mr-1 inline" />
                              Deactivate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-sm text-slate-500">Showing {Math.min(filteredStaffs.length, pageSize)} of {filteredStaffs.length} staff members</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 disabled:opacity-50">
              Previous
            </button>
            <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page === totalPages} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 disabled:opacity-50">
              Next
            </button>
          </div>
        </div>
      </div>

      {showModal ? (
        <div className="fixed inset-0 z-[50] flex items-center justify-center bg-slate-900/60 px-4 py-6">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">{modalMode === 'create' ? 'Add Staff' : 'Edit Staff'}</h2>
                <p className="mt-1 text-sm text-slate-500">{modalMode === 'create' ? 'Create a new user account with the right access level.' : 'Adjust staff details without affecting the email address.'}</p>
              </div>
              <button type="button" onClick={closeModal} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600">Close</button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-700">First Name</span>
                <input value={form.firstName} onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400" />
                {errors.firstName ? <span className="mt-1 block text-xs text-rose-600">{errors.firstName}</span> : null}
              </label>
              <label className="text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-700">Last Name</span>
                <input value={form.lastName} onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400" />
                {errors.lastName ? <span className="mt-1 block text-xs text-rose-600">{errors.lastName}</span> : null}
              </label>
              <label className="text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-700">Email</span>
                <input value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} disabled={modalMode === 'edit'} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400 disabled:bg-slate-50" />
                {errors.email ? <span className="mt-1 block text-xs text-rose-600">{errors.email}</span> : null}
              </label>
              <label className="text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-700">Phone Number</span>
                <input value={form.phoneNumber} onChange={(event) => setForm((current) => ({ ...current, phoneNumber: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400" />
                {errors.phoneNumber ? <span className="mt-1 block text-xs text-rose-600">{errors.phoneNumber}</span> : null}
              </label>
              <label className="text-sm text-slate-600">
                  <span className="mb-1 block font-medium text-slate-700">
                    Department
                  </span>

                  <select
                    value={form.department}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        department: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400"
                  >
                    <option value="">Select Department</option>

                    {[
                      "ICT",
                      "Credit",
                      "Finance",
                      "Operation",
                      "Admin",
                      "Marketing",
                      "Internal Control",
                      "Audit",
                    ].map((department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    ))}
                  </select>

                  {errors.department ? (
                    <span className="mt-1 block text-xs text-rose-600">
                      {errors.department}
                    </span>
                  ) : null}
                </label>
              <label className="text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-700">Designation</span>
                <input value={form.designation} onChange={(event) => setForm((current) => ({ ...current, designation: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400" />
                {errors.designation ? <span className="mt-1 block text-xs text-rose-600">{errors.designation}</span> : null}
              </label>
              {modalMode === 'create' ? (
                <label className="text-sm text-slate-600">
                  <span className="mb-1 block font-medium text-slate-700">Password</span>
                  <input type="password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400" />
                  {errors.password ? <span className="mt-1 block text-xs text-rose-600">{errors.password}</span> : null}
                </label>
              ) : null}
              <label className="text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-700">staff Id</span>
                <input value={form.staffId} onChange={(event) => setForm((current) => ({ ...current, staffId: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400" />
                {errors.staffId ? <span className="mt-1 block text-xs text-rose-600">{errors.staffId}</span> : null}
              </label>
              <label className="text-sm text-slate-600">
              
            <span className="mb-1 block font-medium text-slate-700">
              Access Level
            </span>

                  <select
                    value={form.accessLevel}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        accessLevel: Number(event.target.value),
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400"
                  >
                    <option value="">Select Access Level</option>

                    {Array.from({ length: 5 }, (_, index) => (
                      <option key={index + 1} value={index + 1}>
                        {index + 1}
                      </option>
                    ))}
                  </select>

                  {errors.accessLevel ? (
                    <span className="mt-1 block text-xs text-rose-600">
                      {errors.accessLevel}
                    </span>
                  ) : null}
                </label>
              <label className="text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-700">Role</span>
                <select value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400">
                  <option value="">{loadingRoles ? 'Loading roles...' : 'Select role'}</option>
                  {!loadingRoles && roles.length > 0 ? roles.map((role) => (
                    <option key={role.id} value={role.id}>{role.name}</option>
                  )) : null}
                </select>
                {errors.role ? <span className="mt-1 block text-xs text-rose-600">{errors.role}</span> : null}
              </label>
              <div className="md:col-span-2 flex justify-end gap-3">
                <button type="button" onClick={closeModal} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600">Cancel</button>
                <button type="submit" disabled={submitting} className="rounded-xl px-4 py-2 text-sm font-medium text-white" style={{ backgroundColor: theme.colors.primary.DEFAULT }}>
                  {submitting ? 'Saving...' : modalMode === 'create' ? 'Create Staff' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {viewingStaff ? (
        <div className="fixed inset-0 z-[50] flex items-center justify-center bg-slate-900/60 px-4 py-6">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Staff Details</h2>
                <p className="mt-1 text-sm text-slate-500">{viewingStaff.fullName}</p>
              </div>
              <button type="button" onClick={() => setViewingStaff(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600">Close</button>
            </div>
            <div className="mt-6 grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
              <div><span className="font-semibold text-slate-700">Email</span><div>{viewingStaff.email}</div></div>
              <div><span className="font-semibold text-slate-700">Phone</span><div>{viewingStaff.phoneNumber}</div></div>
              <div><span className="font-semibold text-slate-700">Department</span><div>{viewingStaff.department}</div></div>
              <div><span className="font-semibold text-slate-700">Designation</span><div>{viewingStaff.designation}</div></div>
              <div><span className="font-semibold text-slate-700">Role</span><div>{viewingStaff.role}</div></div>
              <div><span className="font-semibold text-slate-700">Access Level</span><div>{viewingStaff.accessLevel}</div></div>
              <div><span className="font-semibold text-slate-700">Status</span><div>{viewingStaff.status}</div></div>
              <div><span className="font-semibold text-slate-700">Created</span><div>{viewingStaff.createdAt ? new Date(viewingStaff.createdAt).toLocaleDateString() : '—'}</div></div>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.action === 'activate' ? 'Activate staff account' : 'Deactivate staff account'}
        message={`Are you sure you want to ${confirmAction?.action} ${confirmAction?.staff?.fullName || 'this staff member'}?`}
        confirmLabel={confirmAction?.action === 'activate' ? 'Activate' : 'Deactivate'}
        onConfirm={confirmStatusChange}
        onCancel={() => setConfirmAction(null)}
        confirmClassName={confirmAction?.action === 'activate' ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-amber-600 text-white hover:bg-amber-700'}
      />
    </DashboardLayout>
  );
};

export default StaffManagementPage;
