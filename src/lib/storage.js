export function readPreference(name, allowed) {
  try {
    const value = window.localStorage.getItem("enjaz.preferences." + name);
    if (allowed.includes(value)) return value;
  } catch {}
  return allowed[0];
}
export function savePreference(name, value) {
  try {
    window.localStorage.setItem("enjaz.preferences." + name, value);
    return true;
  } catch {
    return false; // The in-memory choice remains usable in private browsing.
  }
}
