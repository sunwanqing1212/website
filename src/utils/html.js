export function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

export function extractTags(text) {
  if (!text) return []
  const matches = text.match(/#[^#\s]+/g)
  return matches ? [...new Set(matches.map(t => t.slice(1)))] : []
}
