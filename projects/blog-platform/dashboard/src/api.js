const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// ---------- Saving the login ----------
// After logging in, the token (JWT) and the user are kept in localStorage,
// so the author stays logged in after a page refresh.

export function getSavedUser() {
  const user = localStorage.getItem('user')
  return user ? JSON.parse(user) : null
}

export function saveLogin(token, user) {
  localStorage.setItem('token', token)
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

  if (res.status === 204) return null // success, nothing to send back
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

export function login(username, password) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
}

export function getPosts() {
  return request('/author/posts')
}

export function getPost(postId) {
  return request(`/author/posts/${postId}`)
}

export function createPost(post) {
  return request('/posts', { method: 'POST', body: JSON.stringify(post) })
}

export function updatePost(postId, post) {
  return request(`/posts/${postId}`, { method: 'PUT', body: JSON.stringify(post) })
}

export function deletePost(postId) {
  return request(`/posts/${postId}`, { method: 'DELETE' })
}

export function updateComment(commentId, comment) {
  return request(`/comments/${commentId}`, { method: 'PUT', body: JSON.stringify(comment) })
}

export function deleteComment(commentId) {
  return request(`/comments/${commentId}`, { method: 'DELETE' })
}
