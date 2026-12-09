// Storage can throw (private mode, blocked site data), and the site must still work.
export function readJson(key, fallback, store = 'localStorage') {
  try {
    return JSON.parse(window[store].getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function writeJson(key, value, store = 'localStorage') {
  try {
    window[store].setItem(key, JSON.stringify(value))
  } catch {
    /* ignore */
  }
}
