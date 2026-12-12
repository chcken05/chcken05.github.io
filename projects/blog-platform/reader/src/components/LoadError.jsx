// Shown when a page couldn't load its data (e.g. the server is down)
function LoadError({ message }) {
  return (
    <div className="status error" role="alert">
      <p>{message}</p>
      <button type="button" onClick={() => window.location.reload()}>
        Try again
      </button>
    </div>
  )
}

export default LoadError
