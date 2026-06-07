export function normalizeNational(input: string): string {
  return input.replace(/\D/g, '');
}

export function normalizeCountryCode(input: string): string {
  const trimmed = input.trim();
  const digits = trimmed.replace(/[^\d]/g, '');
  if (!digits) return trimmed;
  return `+${digits}`;
}

export function formatPhone(countryCode: string, national: string): string {
  const cc = normalizeCountryCode(countryCode);
  const n = normalizeNational(national);
  return `${cc} ${n}`.trim();
}
