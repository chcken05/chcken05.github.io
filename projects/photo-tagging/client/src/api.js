const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3003'

// Calls the API and returns the JSON. If the API answers with an error, this
// throws an Error whose message is the first error from the API.
async function request(path, options = {}) {
  let res
  try {
    res = await fetch(API_URL + path, {
      ...options,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch {
    throw new Error("Can't reach the game server. Check that the API is running.")
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const error = new Error(data?.errors?.[0]?.msg || 'Something went wrong. Please try again.')
    error.status = res.status
    throw error
  }
  return data
}

export const getScene = (slug) => request(`/scenes/${slug}`)
export const getScores = (slug) => request(`/scenes/${slug}/scores`)
export const startGame = (sceneSlug) => request('/games', { method: 'POST', body: JSON.stringify({ sceneSlug }) })
export const getGame = (id) => request(`/games/${id}`)
export const sendGuess = (id, guess) => request(`/games/${id}/guesses`, { method: 'POST', body: JSON.stringify(guess) })
export const saveScore = (id, playerName) =>
  request(`/games/${id}/score`, { method: 'POST', body: JSON.stringify({ playerName }) })
