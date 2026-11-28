import { useState, useEffect } from 'react'
import ResultModal from './ResultModal'
import { getSessionId } from '../utils/session'

const percent = (count, whole) => Math.round((count / whole) * 100)

// Where players put one item: share of votes for each spot, on a fixed 0–100% scale
function PlacementChart({ name, counts, totalVotes }) {
  return (
    <ul className="placement-chart" aria-label={`Where players ranked ${name}`}>
      {counts.map((count, i) => (
        <li key={i} className="placement-row" title={`${count} of ${totalVotes} put it at #${i + 1}`}>
          <span className="placement-spot">#{i + 1}</span>
          <span className="placement-track">
            {count > 0 && (
              <span className="placement-bar" style={{ width: `${(count / totalVotes) * 100}%` }} />
            )}
          </span>
          <span className="placement-value">{percent(count, totalVotes)}%</span>
        </li>
      ))}
    </ul>
  )
}

function Highlight({ label, children }) {
  return (
    <div className="stat-highlight">
      <span className="stat-highlight-label">{label}</span>
      <p>{children}</p>
    </div>
  )
}

function StatsBreakdown({ stats, communityItems }) {
  const [expandedId, setExpandedId] = useState(null)
  const { totalVotes, items, strongest, divisive, headToHead, boldest } = stats
  const nameOf = id => communityItems.find(item => item.id === id)?.name

  return (
    <>
      {boldest && (
        <Highlight label="Your boldest pick">
          You put <strong>{nameOf(boldest.id)}</strong> at #{boldest.yourRank}.{' '}
          {percent(boldest.count, boldest.others)}% of other players placed it that{' '}
          {boldest.direction} or {boldest.direction}er.
        </Highlight>
      )}

      <Highlight label="Most agreed on">
        {percent(strongest.count, totalVotes)}% put <strong>{nameOf(strongest.id)}</strong> at
        #{strongest.position}.
      </Highlight>

      {divisive && (
        <Highlight label="Most divisive">
          <strong>{nameOf(divisive.id)}</strong>: {percent(divisive.top3, totalVotes)}% put it in
          their top 3, {percent(divisive.bottom3, totalVotes)}% in their bottom 3.
        </Highlight>
      )}

      <Highlight label="Race for the top">
        {percent(headToHead.count, totalVotes)}% ranked <strong>{nameOf(headToHead.aboveId)}</strong>{' '}
        above <strong>{nameOf(headToHead.belowId)}</strong>.
      </Highlight>

      <h3 className="stat-section-title">Where players ranked each item</h3>
      <p className="history-summary">Tap an item. Listed in order of average position.</p>

      <ul className="stat-items">
        {items.map(({ id, counts }, index) => {
          const expanded = expandedId === id
          return (
            <li key={id}>
              <button
                className="stat-item-toggle"
                aria-expanded={expanded}
                onClick={() => setExpandedId(expanded ? null : id)}
              >
                <span className="history-number">{index + 1}</span>
                <span className="stat-item-name">{nameOf(id)}</span>
                <span aria-hidden="true">{expanded ? '▲' : '▼'}</span>
              </button>
              {expanded && (
                <PlacementChart name={nameOf(id)} counts={counts} totalVotes={totalVotes} />
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}

// Fetches when opened, so the numbers are current
function StatsModal({ puzzleId, communityItems, onClose }) {
  const [stats, setStats] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch(`/api/opinion/stats/${puzzleId}`, { headers: { 'X-Session-Id': getSessionId() } })
      .then(res => {
        if (!res.ok) throw new Error(`Stats request failed: ${res.status}`)
        return res.json()
      })
      .then(data => { if (!cancelled) setStats(data) })
      .catch(() => { if (!cancelled) setFailed(true) })
    return () => { cancelled = true }
  }, [puzzleId])

  let body
  if (failed) {
    body = <p className="history-summary">Couldn't load stats. Close this and try again.</p>
  } else if (!stats) {
    body = <p className="history-summary">Loading…</p>
  } else {
    body = (
      <>
        <p className="stat-total">
          <strong>{stats.totalVotes}</strong> {stats.totalVotes === 1 ? 'vote' : 'votes'}
        </p>
        {stats.enough ? (
          <StatsBreakdown stats={stats} communityItems={communityItems} />
        ) : (
          <p className="history-summary">
            Percentages appear once this puzzle has {stats.minVotes} votes.
          </p>
        )}
      </>
    )
  }

  return (
    <ResultModal title="Community Stats" closeLabel="Close community stats" onClose={onClose}>
      {body}
    </ResultModal>
  )
}

// Only mount this after the ranking game ends, since it reveals the answer
export default function CommunityStats({ puzzleId, communityItems }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button className="history-btn" onClick={() => setOpen(true)}>
        Community stats
      </button>
      {open && (
        <StatsModal
          puzzleId={puzzleId}
          communityItems={communityItems}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
