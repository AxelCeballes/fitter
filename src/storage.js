export function readStored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(`fitter-${key}`)) ?? fallback } catch { return fallback }
}
