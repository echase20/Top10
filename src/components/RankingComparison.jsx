import { useState, useEffect } from 'react'
import ResultModal from './ResultModal'
import { getSessionId } from '../utils/session'

function describeDifference(yourRank, communityRank) {
  const diff = communityRank - yourRank
  if (diff === 0) return 'Same spot'
  return `You: ${Math.abs(diff)} ${diff > 0 ? 'higher' : 'lower'}`
}

function ComparisonModal({ communityItems, yourRanking, onClose }) {
  return (
    <ResultModal title="You vs. Community" closeLabel="Close comparison" onClose={onClose}>
      <p className="history-summary">Listed in community order</p>

      <table className="compare-table">
        <thead>
          <tr>
            <th>Community</th>
            <th>Item</th>
            <th>You</th>
          </tr>
        </thead>
        <tbody>
          {communityItems.map((item, index) => {
            const yourRank = yourRanking.indexOf(item.id) + 1
            return (
              <tr key={item.id}>
                <td className="compare-rank">{index + 1}</td>
                <td>
                  {item.name}
                  <span className="compare-diff">{describeDifference(yourRank, index + 1)}</span>
                </td>
                <td className="compare-rank">{yourRank}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </ResultModal>
  )
}

// Button + popup comparing the player's own opinion ranking for this puzzle with
// the community's. Renders nothing if they never submitted one. Only mount this
// after the ranking game ends, since it reveals the answer.
export default function RankingComparison({ puzzleId, communityItems }) {
  const [yourRanking, setYourRanking] = useState(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch(`/api/opinion/mine/${puzzleId}`, { headers: { 'X-Session-Id': getSessionId() } })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!cancelled) setYourRanking(data?.ranking ?? null)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [puzzleId])

  if (!yourRanking) return null

  return (
    <>
      <button className="history-btn" onClick={() => setOpen(true)}>
        Compare your ranking
      </button>
      {open && (
        <ComparisonModal
          communityItems={communityItems}
          yourRanking={yourRanking}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
