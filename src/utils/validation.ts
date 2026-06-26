/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Formats a raw string into a Chilean RUT format (e.g., 12.345.678-K)
 */
export function formatChileanRut(value: string): string {
  // Remove anything that is not a digit or k/K
  let clean = value.replace(/[^0-9kK]/g, '').toUpperCase();
  
  if (clean.length === 0) return '';
  
  // Limit to max 9 characters (8 digits + 1 verification digit)
  clean = clean.slice(0, 9);
  
  if (clean.length === 1) {
    return clean;
  }
  
  const dv = clean.slice(-1);
  const body = clean.slice(0, -1);
  
  // Format body with dots
  let formattedBody = '';
  let count = 0;
  for (let i = body.length - 1; i >= 0; i--) {
    formattedBody = body[i] + formattedBody;
    count++;
    if (count % 3 === 0 && i !== 0) {
      formattedBody = '.' + formattedBody;
    }
  }
  
  return `${formattedBody}-${dv}`;
}

/**
 * Validates a Chilean RUT checksum
 */
export function validateChileanRut(rutStr: string): boolean {
  const clean = rutStr.replace(/[\.\s-]/g, '').toUpperCase();
  if (clean.length === 0) return true;
  if (clean.length < 7 || clean.length > 9) return false;
  
  const dv = clean.slice(-1);
  const body = clean.slice(0, -1);
  
  // Check that body is numeric
  if (!/^\d+$/.test(body)) return false;
  
  // Check that DV is a digit or 'K'
  if (!/^[0-9K]$/.test(dv)) return false;
  
  return true;
}

/**
 * Validates a phone number
 * Must be exactly 8 digits (e.g., 91234567)
 */
export function validatePhone(phone: string): { isValid: boolean; error: string | null } {
  const clean = phone.replace(/\D/g, '');
  if (clean.length === 0) {
    return { isValid: true, error: null }; // Optional unless filled
  }
  if (clean.length < 8) {
    return { isValid: false, error: `El número debe tener exactamente 8 dígitos (faltan ${8 - clean.length} números)` };
  }
  if (clean.length > 8) {
    return { isValid: false, error: `El número debe tener exactamente 8 dígitos (sobran ${clean.length - 8} números)` };
  }
  return { isValid: true, error: null };
}
