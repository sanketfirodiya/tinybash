/**
 * Normalize a US phone number to E.164 (+1XXXXXXXXXX).
 * Returns null if the input is not a valid US number.
 */
export function normalizeUsPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  let national = digits;

  if (national.length === 11 && national.startsWith("1")) {
    national = national.slice(1);
  }

  if (national.length !== 10) return null;
  if (national[0] === "0" || national[0] === "1") return null;

  return `+1${national}`;
}

export function formatUsPhoneDisplay(e164: string): string {
  const digits = e164.replace(/\D/g, "");
  const national = digits.startsWith("1") ? digits.slice(1) : digits;
  if (national.length !== 10) return e164;
  return `(${national.slice(0, 3)}) ${national.slice(3, 6)}-${national.slice(6)}`;
}
