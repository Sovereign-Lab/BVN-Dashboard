const toDisplayValue = (value) => {
  if (value === null || value === undefined) {
    return 'N/A';
  }

  if (typeof value === 'string' && value.trim() === '') {
    return 'N/A';
  }

  return value;
};

const resolveStatus = (validationStatus) => {
  const normalized = String(validationStatus || '').toLowerCase();

  if (normalized === 'verified') return 'verified';
  if (normalized === 'pending') return 'pending';
  return 'failed';
};

// Single source of truth for turning a raw bvn/v1 customer record into the shape used
// throughout the app - history/dashboard tables (a handful of fields) and the shared
// ValidationDetailsModal report (the full customer + validation detail set).
export const normalizeValidationRecord = (customer, index = 0) => {
  const fullName = [customer.first_name, customer.middle_name, customer.last_name]
    .filter(Boolean)
    .join(' ')
    .trim() || 'N/A';

  const status = resolveStatus(customer.validation_status);
  const validationDate = customer.createdAt ? new Date(customer.createdAt).toLocaleString() : 'N/A';

  return {
    id: customer._id || customer.id || `validation-${index + 1}`,
    fullName,

    // Customer Information
    bvn: toDisplayValue(customer.bvn),
    title: toDisplayValue(customer.title),
    firstName: toDisplayValue(customer.first_name),
    middleName: toDisplayValue(customer.middle_name),
    lastName: toDisplayValue(customer.last_name),
    gender: toDisplayValue(customer.gender),
    dateOfBirth: toDisplayValue(customer.date_of_birth),
    phoneNumber1: toDisplayValue(customer.phone_number_1),
    phoneNumber2: toDisplayValue(customer.phone_number_2),
    email: toDisplayValue(customer.email),
    maritalStatus: toDisplayValue(customer.marital_status),
    stateOfOrigin: toDisplayValue(customer.state_of_origin),
    lgaOfOrigin: toDisplayValue(customer.lga_of_origin),
    stateOfResidence: toDisplayValue(customer.state_of_residence),
    lgaOfResidence: toDisplayValue(customer.lga_of_residence),
    residentialAddress: toDisplayValue(customer.residential_address),
    enrollmentBank: toDisplayValue(customer.enrollment_bank),
    enrollmentBranch: toDisplayValue(customer.enrollment_branch),
    registrationDate: toDisplayValue(customer.registration_date),
    levelOfAccount: toDisplayValue(customer.level_of_account),

    // Customer photograph - image_base64 takes priority over image (URL); see CustomerPhotograph.
    imageBase64: customer.image_base64 || '',
    image: customer.image || '',

    // Validation details
    status,
    validationStatus: status,
    validationDate,
    dateValidated: validationDate,
    validatedAt: customer.createdAt || null,
    validatedBy: toDisplayValue(customer.validated_by_name || customer.validated_by),
    requestReference: toDisplayValue(customer.request_reference),

    // Convenience fields consumed by existing table/card components
    phoneNumber: toDisplayValue(customer.phone_number_1 || customer.phone_number_2),
    address: toDisplayValue(customer.residential_address),

    failure: {
      reason: toDisplayValue(customer.failure_reason),
      providerMessage: toDisplayValue(customer.provider_message),
      errorCode: toDisplayValue(customer.error_code),
    },
  };
};
