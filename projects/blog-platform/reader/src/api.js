const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Calls the API and returns the JSON. If the API answers with an error,
// this throws an Error whose message is the first error from the API,
// and whose "errors" list has all of them (e.g. one per form field).
async function request(path, options = {}) {
  let res
  try {
    res = await fetch(API_URL + path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    })
  } catch {
    throw new Error("Can't reach the server. Please try again in a moment.")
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

export function getPosts() {
  return request('/posts')
}

export function getPost(postId) {
  return request(`/posts/${postId}`)
}

export function addComment(postId, comment) {
  return request(`/posts/${postId}/comments`, {
    method: 'POST',
    body: JSON.stringify(comment),
  })
}
