const GAME_KEY = "cmb_chess_state_v1";
const PREFS_KEY = "cmb_chess_prefs_v1";

export function loadStoredGame() {
  try {
    const raw = localStorage.getItem(GAME_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveStoredGame(value) {
  try {
    localStorage.setItem(GAME_KEY, JSON.stringify(value));
  } catch {}
}

export function clearStoredGame() {
  try {
    localStorage.removeItem(GAME_KEY);
  } catch {}
}

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function savePrefs(value) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(value));
  } catch {}
}
