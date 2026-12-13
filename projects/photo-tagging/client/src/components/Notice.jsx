// The lost-and-found notice: who to look for, and who you've found already
export default function Notice({ characters, foundIds = [] }) {
  return (
    <ul className="notice-list">
      {characters.map((c) => {
        const found = foundIds.includes(c.id)
        return (
          <li key={c.id} className={found ? 'traveller found' : 'traveller'}>
            <img src={c.portraitPath} alt="" width="64" height="80" />
            <div>
              <p className="traveller-name">
                {c.name}
                {found && <span className="found-tag">Found</span>}
              </p>
              <p className="traveller-hint">{c.hint}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
