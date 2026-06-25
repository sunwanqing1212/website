export function escapeHtml(text) {
  if (typeof text !== 'string') return ''
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export function extractTags(text) {
  if (!text) return []
  const matches = text.match(/#[^#\s]+/g)
  return matches ? [...new Set(matches.map(t => t.slice(1)))] : []
}
