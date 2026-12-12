const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

// ---------- Saving the login ----------
// After logging in, the token (JWT) and the user are kept in localStorage,
// so you stay logged in after a page refresh.

export function getSavedUser() {
  const user = localStorage.getItem('user')
  return user ? JSON.parse(user) : null
}

export function saveLogin(token, user) {
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
}

// Used after editing your profile, so the header shows the new name and color
export function saveUser(user) {
  localStorage.setItem('user', JSON.stringify(user))
}

export function clearLogin() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

// ---------- Talking to the API ----------

// Calls the API with the saved token and returns the JSON.
// If the API answers with an error, this throws an Error whose message is the
// first error from the API, and whose "errors" list has all of them.
async function request(path, options = {}) {
  const token = localStorage.getItem('token')
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(API_URL + path, { ...options, headers })
  } catch {
    throw new Error("Can't reach the server. Please try again in a moment.")
  }

  // The token is missing, wrong or expired: forget it and go back to the login page
  if (res.status === 401 && token) {
    clearLogin()
    window.location.assign('/login?expired=1')
    return new Promise(() => {}) // never finishes: the page is reloading anyway
  }

  const data = await res.json()
  if (!res.ok) {
    const errors = data.errors || []
    const error = new Error(errors[0]?.msg || 'Something went wrong.')
    error.status = res.status
    error.errors = errors
    throw error
  }
  return data
}

// Turns an error thrown by request() into a list of messages for <FormErrors>
export function errorMessages(err) {
  return err.errors?.length ? err.errors.map((e) => e.msg) : [err.message]
}

export function signup(fields) {
  return request('/auth/signup', { method: 'POST', body: JSON.stringify(fields) })
}

export function login(username, password) {
  return request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) })
}

export function searchUsers(search) {
  return request(`/users?search=${encodeURIComponent(search)}`)
}

export function getConversations() {
  return request('/conversations')
}

// Without "after": the latest messages. With "after": only messages newer than that id.
export function getChat(username, after) {
  const query = after ? `?after=${after}` : ''
  return request(`/messages/${encodeURIComponent(username)}${query}`)
}

export function sendMessage(username, body) {
  return request(`/messages/${encodeURIComponent(username)}`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  })
}

export function getUser(username) {
  return request(`/users/${encodeURIComponent(username)}`)
}

export function getMe() {
  return request('/users/me')
}

export function updateProfile(fields) {
  return request('/users/me', { method: 'PUT', body: JSON.stringify(fields) })
}
