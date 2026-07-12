const STATUS_MESSAGES = {
  400: 'Some of the information provided is invalid. Please check the form and try again.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  500: 'Something went wrong on our end. Please try again shortly.',
};

export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const status = error?.response?.status;
  const serverMessage = error?.response?.data?.message;

  if (serverMessage) {
    return serverMessage;
  }

  if (!error?.response) {
    return 'Network error. Please check your connection and try again.';
  }

  if (status && STATUS_MESSAGES[status]) {
    return STATUS_MESSAGES[status];
  }

  return fallback;
};
