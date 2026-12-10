// utils/nationalId.js — national ID number checks (14-digit Egyptian format)
//   digit 1      century: 2 = 1900s, 3 = 2000s
//   digits 2-7   date of birth YYMMDD
//   digits 8-9   governorate code
//   digits 10-14 serial + check digit

export const normalizeNationalId = (value) => (typeof value === 'string' ? value.replace(/[\s-]/g, '') : '');

// Returns the birth date (YYYY-MM-DD) encoded in the ID, or null when the number is not valid
export function birthDateFromNationalId(value) {
  const id = normalizeNationalId(value);
  const match = /^([23])(\d{2})(\d{2})(\d{2})(\d{7})$/.exec(id);
  if (!match) return null;
  const year = (match[1] === '2' ? 1900 : 2000) + Number(match[2]);
  const month = Number(match[3]);
  const day = Number(match[4]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  if (date > new Date()) return null;
  return date.toISOString().slice(0, 10);
}

export function ageOn(birthDate, now = new Date()) {
  const b = new Date(`${birthDate}T00:00:00Z`);
  let age = now.getUTCFullYear() - b.getUTCFullYear();
  const beforeBirthday = now.getUTCMonth() < b.getUTCMonth()
    || (now.getUTCMonth() === b.getUTCMonth() && now.getUTCDate() < b.getUTCDate());
  return beforeBirthday ? age - 1 : age;
}
