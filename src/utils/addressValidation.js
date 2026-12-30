export const LABELS = ['Home', 'Work', 'Other'];

const REQUIRED = {
  fullName: 'Full name',
  phone: 'Phone number',
  house: 'House/Flat/Building',
  street: 'Street/Area',
  city: 'City',
  state: 'State',
  postalCode: 'PIN code',
  country: 'Country',
};

const inRange = (value, limit) => Number.isFinite(value) && Math.abs(value) <= limit;

// Returns { fieldName: message }. An empty object means the form is valid.
export function validateAddress(form) {
  const errors = {};
  Object.entries(REQUIRED).forEach(([key, name]) => {
    if (!String(form[key] ?? '').trim()) errors[key] = `${name} is required`;
  });
  if (!errors.phone && !/^[6-9]\d{9}$/.test(form.phone.trim())) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number';
  }
  if (!errors.postalCode && !/^\d{6}$/.test(form.postalCode.trim())) {
    errors.postalCode = 'PIN code must be exactly 6 digits';
  }
  if (!LABELS.includes(form.label)) errors.label = 'Choose an address type';
  if (!inRange(form.latitude, 90) || !inRange(form.longitude, 180)) {
    errors.location = 'Select a location on the map';
  }
  return errors;
}

export const formatAddress = f =>
  [f.house, f.street, f.landmark, f.city, f.state, f.postalCode, f.country]
    .map(part => String(part ?? '').trim())
    .filter(Boolean)
    .join(', ');
