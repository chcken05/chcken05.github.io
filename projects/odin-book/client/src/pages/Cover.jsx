// The front cover: shown on the log in and sign up pages
export default function Cover({ children }) {
  return (
    <div className="cover">
      <section className="cover-art" aria-labelledby="cover-title">
        <p className="cover-issue">Issue no. 1, made by you</p>
        <h1 id="cover-title">
          What are your friends up to?
        </h1>
        <p className="cover-lede">
          Stapled is a small social network. Post what you're doing, add a photo, follow your friends, and leave a
          like or a comment.
        </p>
      </section>
      <section className="cover-form">{children}</section>
    </div>
  )
}
