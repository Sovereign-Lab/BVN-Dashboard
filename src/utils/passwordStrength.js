export const PASSWORD_REQUIREMENTS = [
  { key: 'length', label: 'Minimum 8 characters', test: (value) => value.length >= 8 },
  { key: 'uppercase', label: 'Uppercase letter', test: (value) => /[A-Z]/.test(value) },
  { key: 'lowercase', label: 'Lowercase letter', test: (value) => /[a-z]/.test(value) },
  { key: 'number', label: 'Number', test: (value) => /[0-9]/.test(value) },
  { key: 'special', label: 'Special character', test: (value) => /[^A-Za-z0-9]/.test(value) },
];

const STRENGTH_LABELS = ['Very Weak', 'Weak', 'Medium', 'Strong', 'Very Strong'];

// "Medium" (index 2) or above is required before a new password can be submitted.
export const MIN_ACCEPTABLE_PASSWORD_SCORE = 2;

export const getPasswordRequirementStatus = (password = '') =>
  PASSWORD_REQUIREMENTS.map((requirement) => ({
    ...requirement,
    met: requirement.test(password),
  }));

export const getPasswordStrength = (password = '') => {
  if (!password) {
    return { score: 0, label: STRENGTH_LABELS[0] };
  }

  const metCount = PASSWORD_REQUIREMENTS.filter((requirement) => requirement.test(password)).length;
  const score = Math.max(0, Math.min(metCount, STRENGTH_LABELS.length) - 1);

  return { score, label: STRENGTH_LABELS[score] };
};
