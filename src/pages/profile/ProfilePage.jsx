import React, { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layouts/dashboardLayout';
import Breadcrumb from '../../components/common/Breadcrumb';
import ToastBanner from '../../components/common/ToastBanner';
import ProfileCard from '../../components/profile/ProfileCard';
import authService from '../../services/authservices';
import { useAuth } from '../../context/AuthContext';
import { isValidImageUrl, isValidNameLength, isValidPhone } from '../../utils/validators';
import { getApiErrorMessage } from '../../utils/apiError';

const normalizeProfile = (user) => {
  const roleSource = user?.role;
  const roleName =
    typeof roleSource === 'object' && roleSource !== null
      ? roleSource.name || roleSource.roleName || 'N/A'
      : roleSource || 'N/A';

  return {
    id: user?._id || user?.id || '',
    firstName: user?.firstName || user?.first_name || '',
    lastName: user?.lastName || user?.last_name || '',
    fullName:
      [user?.firstName || user?.first_name, user?.lastName || user?.last_name]
        .filter(Boolean)
        .join(' ')
        .trim() || 'N/A',
    email: user?.email || '',
    phoneNumber: user?.phoneNumber || user?.phone_number || '',
    role: roleName,
    department: user?.department || 'N/A',
    accessLevel: user?.accessLevel ?? user?.access_level ?? 'N/A',
    status: String(user?.status || user?.accountStatus || '').toLowerCase() === 'active' ? 'active' : 'inactive',
    createdAt: user?.createdAt || user?.created_at || '',
    lastLogin: user?.lastLogin || user?.lastLoginAt || user?.last_login || '',
    avatarUrl: user?.avatarUrl || user?.avatar || user?.photoUrl || '',
  };
};

const buildFormState = (profile) => ({
  firstName: profile.firstName,
  lastName: profile.lastName,
  phoneNumber: profile.phoneNumber,
  avatarUrl: profile.avatarUrl,
});

const ProfilePage = () => {
  const { currentUser, currentUserLoading, refreshUser } = useAuth();
  const [mode, setMode] = useState('view');
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const profile = useMemo(() => normalizeProfile(currentUser), [currentUser]);

  useEffect(() => {
    setForm(buildFormState(profile));
    setErrors({});
    setMode('view');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const handleChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!isValidNameLength(form.firstName)) {
      nextErrors.firstName = 'First name must be between 2 and 50 characters.';
    }

    if (!isValidNameLength(form.lastName)) {
      nextErrors.lastName = 'Last name must be between 2 and 50 characters.';
    }

    if (!form.phoneNumber.trim()) {
      nextErrors.phoneNumber = 'Phone number is required.';
    } else if (!isValidPhone(form.phoneNumber)) {
      nextErrors.phoneNumber = 'Enter a valid phone number.';
    }

    if (!isValidImageUrl(form.avatarUrl)) {
      nextErrors.avatarUrl = 'Enter a valid image URL starting with http(s)://';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleEdit = () => {
    setForm(buildFormState(profile));
    setErrors({});
    setMode('edit');
  };

  const handleCancel = () => {
    setForm(buildFormState(profile));
    setErrors({});
    setMode('view');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    setSaving(true);
    try {
      await authService.updateProfile(profile.id, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        avatarUrl: form.avatarUrl.trim(),
      });
      await refreshUser();
      setToast({ type: 'success', message: 'Profile updated successfully.' });
      setMode('view');
    } catch (error) {
      setToast({ type: 'error', message: getApiErrorMessage(error, 'Unable to update your profile right now.') });
    } finally {
      setSaving(false);
    }
  };

  const loading = currentUserLoading || !form;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Breadcrumb items={[{ label: 'Profile' }]} />

        {toast ? <ToastBanner type={toast.type} message={toast.message} onClose={() => setToast(null)} /> : null}

        <section>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-800">Account</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">My Profile</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">View and manage your personal information.</p>
        </section>

        <ProfileCard
          mode={mode}
          profile={profile}
          form={form || {}}
          errors={errors}
          loading={loading}
          saving={saving}
          onEdit={handleEdit}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
