const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

function getAuthHeaders() {
  const headers = { 'Content-Type': 'application/json' }
  const token = localStorage.getItem('suishouji_token')
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

async function request(method, path, body) {
  const url = `${baseURL}${path}`
  const options = {
    method,
    headers: getAuthHeaders()
  }

  if (body !== undefined) {
    options.body = JSON.stringify(body)
  }

  const response = await fetch(url, options)

  if (response.status === 401) {
    localStorage.removeItem('suishouji_token')
    const data = await response.json().catch(() => ({}))
    const error = new Error(data.message || '登录已过期，请重新登录')
    error.status = 401
    throw error
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.message || `请求失败 (${response.status})`)
    error.status = response.status
    throw error
  }

  return data
}

export const client = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  patch: (path, body) => request('PATCH', path, body),
  del: (path) => request('DELETE', path)
}
