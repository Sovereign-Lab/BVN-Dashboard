export const isRequired = (value) => Boolean(String(value ?? '').trim());

export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? '').trim());

export const isValidPhone = (value) => /^\+?[0-9\s-]{7,15}$/.test(String(value ?? '').trim());

export const isValidNameLength = (value, min = 2, max = 50) => {
  const length = String(value ?? '').trim().length;
  return length >= min && length <= max;
};

export const isValidImageUrl = (value) => {
  const trimmed = String(value ?? '').trim();
  return !trimmed || /^https?:\/\//i.test(trimmed);
};
