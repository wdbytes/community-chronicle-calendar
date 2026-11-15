export function isVerifiedAdmin(role: unknown, error: unknown): boolean {
  return error == null && role === true;
}