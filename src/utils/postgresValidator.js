// =======================
// Integer Validation
// =======================

export function isInteger(value) {
  if (value === null || value === undefined || value === "") {
    return false;
  }

  return /^-?\d+$/.test(value.toString().trim());
}

// =======================
// Decimal Validation
// =======================

export function isDecimal(value) {
  if (value === null || value === undefined || value === "") {
    return false;
  }

  return /^-?\d+(\.\d+)?$/.test(value.toString().trim());
}

// =======================
// Boolean Validation
// =======================

export function isBoolean(value) {
  if (value === null || value === undefined || value === "") {
    return false;
  }

  return /^(true|false|1|0)$/i.test(value.toString().trim());
}

// =======================
// Date Validation
// =======================

export function isDate(value) {
  if (!value) return false;

  const date = new Date(value);

  return !isNaN(date.getTime());
}

// =======================
// Timestamp / Datetime Validation
// =======================

export function isTimestamp(value) {
  if (!value) return false;

  const date = new Date(value);

  return !isNaN(date.getTime());
}

// =======================
// VARCHAR Validation
// =======================

export function isVarchar(value, maxLength) {
  if (value === null || value === undefined) {
    return false;
  }

  return value.toString().length <= maxLength;
}

// =======================
// TEXT Validation
// =======================

export function isText(value) {
  return value !== null && value !== undefined;
}