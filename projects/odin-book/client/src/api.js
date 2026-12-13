export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3004'

// ---------- Saving the login ----------
// The token (JWT) and the user are kept in localStorage, so a refresh keeps you logged in.

export function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

export function saveLogin(token, user) {
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
}

export function saveUser(user) {
  localStorage.setItem('user', JSON.stringify(user))
}

export function clearLogin() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

// ---------- Talking to the API ----------

// Calls the API with the saved token and returns the JSON (or null for "204 No Content").
// If the API answers with an error, this throws an Error whose message is the
// first error from the API, and whose "errors" list has all of them.
async function request(path, { body, ...options } = {}) {
  const token = localStorage.getItem('token')
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  // A FormData body (a post with a photo) sets its own Content-Type
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json'

  let res
  try {
    res = await fetch(API_URL + path, {
      ...options,
      headers,
      body: body && !(body instanceof FormData) ? JSON.stringify(body) : body,
    })
  } catch {
    throw new Error("Can't reach the server. Please try again in a moment.")
  }

  // The token is missing, wrong or expired: forget it and go back to the login page
  if (res.status === 401 && token) {
    clearLogin()
    window.location.assign('/login?expired=1')
    return new Promise(() => {}) // never finishes: the page is reloading anyway
  }

  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))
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

const u = (username) => encodeURIComponent(username)
const page = (before) => (before ? `?before=${before}` : '')

export const signup = (fields) => request('/auth/signup', { method: 'POST', body: fields })
export const login = (username, password) => request('/auth/login', { method: 'POST', body: { username, password } })
export const loginAsGuest = () => request('/auth/guest', { method: 'POST' })
export const getMe = () => request('/auth/me')

export const getFeed = (before) => request(`/posts/feed${page(before)}`)
export const createPost = (formData) => request('/posts', { method: 'POST', body: formData })
export const getPost = (id) => request(`/posts/${id}`)
export const deletePost = (id) => request(`/posts/${id}`, { method: 'DELETE' })
export const likePost = (id, liked) => request(`/posts/${id}/like`, { method: liked ? 'POST' : 'DELETE' })
export const getLikes = (id) => request(`/posts/${id}/likes`)
export const addComment = (id, text) => request(`/posts/${id}/comments`, { method: 'POST', body: { text } })
export const deleteComment = (id) => request(`/comments/${id}`, { method: 'DELETE' })

export const getUsers = (q = '') => request(`/users?q=${encodeURIComponent(q)}`)
export const getProfile = (username) => request(`/users/${u(username)}`)
export const getUserPosts = (username, before) => request(`/users/${u(username)}/posts${page(before)}`)
export const getConnections = (username, which) => request(`/users/${u(username)}/${which}`)
export const updateProfile = (fields) => request('/users/me', { method: 'PATCH', body: fields })
export const follow = (username) => request(`/users/${u(username)}/follow`, { method: 'POST' })
export const unfollow = (username) => request(`/users/${u(username)}/follow`, { method: 'DELETE' })

export const getRequests = () => request('/follow-requests')
export const acceptRequest = (username) => request(`/follow-requests/${u(username)}/accept`, { method: 'POST' })
export const declineRequest = (username) => request(`/follow-requests/${u(username)}`, { method: 'DELETE' })
