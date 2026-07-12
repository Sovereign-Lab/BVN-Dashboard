import React, { useState } from 'react';
import DashboardLayout from '../../components/layouts/dashboardLayout';
import Breadcrumb from '../../components/common/Breadcrumb';
import ToastBanner from '../../components/common/ToastBanner';
import ChangePasswordForm from '../../components/settings/ChangePasswordForm';
import authService from '../../services/authservices';
import { getPasswordStrength, MIN_ACCEPTABLE_PASSWORD_SCORE } from '../../utils/passwordStrength';
import { getApiErrorMessage } from '../../utils/apiError';

const initialFormState = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

const SettingsPage = () => {
  const [form, setForm] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const handleChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.currentPassword) {
      nextErrors.currentPassword = 'Current password is required.';
    }

    if (!form.newPassword) {
      nextErrors.newPassword = 'New password is required.';
    } else if (getPasswordStrength(form.newPassword).score < MIN_ACCEPTABLE_PASSWORD_SCORE) {
      nextErrors.newPassword = 'Choose a stronger password. It should be at least Medium strength.';
    } else if (form.currentPassword && form.newPassword === form.currentPassword) {
      nextErrors.newPassword = 'New password must be different from your current password.';
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password.';
    } else if (form.confirmPassword !== form.newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCancel = () => {
    setForm(initialFormState);
    setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      await authService.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm(initialFormState);
      setErrors({});
      setToast({ type: 'success', message: 'Your password has been updated successfully.' });
    } catch (error) {
      setToast({ type: 'error', message: getApiErrorMessage(error, 'Unable to update your password right now.') });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Breadcrumb items={[{ label: 'Settings' }]} />

        {toast ? <ToastBanner type={toast.type} message={toast.message} onClose={() => setToast(null)} /> : null}

        <section>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-800">Account</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Settings</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">Manage your account security preferences.</p>
        </section>

        <ChangePasswordForm
          form={form}
          errors={errors}
          submitting={submitting}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
