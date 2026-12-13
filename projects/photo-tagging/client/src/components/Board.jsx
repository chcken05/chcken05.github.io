import { formatDay, formatTime } from '../format'

// The leaderboard, drawn like a departures board
export default function Board({ scores, highlightId, caption }) {
  if (scores.length === 0) {
    return <p className="board-empty">No times yet. Find all three travellers to be the first.</p>
  }
  return (
    <table className="board">
      <caption className="visually-hidden">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Place</th>
          <th scope="col">Name</th>
          <th scope="col">Time</th>
          <th scope="col" className="board-date">Date</th>
        </tr>
      </thead>
      <tbody>
        {scores.map((s, i) => (
          <tr key={s.id} className={s.id === highlightId ? 'you' : undefined}>
            <td>{i + 1}</td>
            <td className="board-name">
              {s.playerName}
              {s.id === highlightId && <span className="visually-hidden"> (you)</span>}
            </td>
            <td>{formatTime(s.timeMs)}</td>
            <td className="board-date">{formatDay(s.createdAt)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
