const STORAGE_PREFIX = 'suishouji_vue_'

export function useLocalStorage(key) {
  const fullKey = STORAGE_PREFIX + key

  function getItem(defaultValue = null) {
    try {
      const item = localStorage.getItem(fullKey)
      return item ? JSON.parse(item) : defaultValue
    } catch {
      return defaultValue
    }
  }

  function setItem(value) {
    localStorage.setItem(fullKey, JSON.stringify(value))
  }

  function removeItem() {
    localStorage.removeItem(fullKey)
  }

  return { getItem, setItem, removeItem }
}
