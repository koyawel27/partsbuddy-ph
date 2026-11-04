// Client-side login lockout deterrent. Not real security; enforced UI only.
const KEY = "partsph_login_lockout";
const MAX = 5;
const WINDOW_MS = 15 * 60 * 1000;

type State = { count: number; firstAt: number; lockedUntil?: number };

function read(): State {
  if (typeof localStorage === "undefined") return { count: 0, firstAt: 0 };
  try {
    return JSON.parse(localStorage.getItem(KEY) || "") as State;
  } catch {
    return { count: 0, firstAt: 0 };
  }
}
function write(s: State) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function getLockRemainingMs(): number {
  const s = read();
  if (s.lockedUntil && s.lockedUntil > Date.now()) return s.lockedUntil - Date.now();
  return 0;
}

export function recordFailedLogin(): number {
  const now = Date.now();
  let s = read();
  if (!s.firstAt || now - s.firstAt > WINDOW_MS) s = { count: 0, firstAt: now };
  s.count += 1;
  if (s.count >= MAX) s.lockedUntil = now + WINDOW_MS;
  write(s);
  return s.lockedUntil ? s.lockedUntil - now : 0;
}

export function clearLockout() {
  if (typeof localStorage !== "undefined") localStorage.removeItem(KEY);
}

export function formatLockRemaining(ms: number) {
  const m = Math.ceil(ms / 60000);
  return `${m} minute${m === 1 ? "" : "s"}`;
}
