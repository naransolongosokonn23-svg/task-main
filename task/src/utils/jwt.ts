const enc = (o: object) =>
  btoa(JSON.stringify(o)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");

export function makeToken(payload: object, seconds: number) {
  const now = Math.floor(Date.now() / 1000);
  return `${enc({ alg: "HS256", typ: "JWT" })}.${enc({ ...payload, iat: now, exp: now + seconds })}.mock-signature`;
}

export function decodeToken(token: string): any | null {
  try {
    const p = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(p));
  } catch {
    return null;
  }
}

export function isExpired(token: string) {
  const d = decodeToken(token);
  return !d || d.exp * 1000 < Date.now();
}