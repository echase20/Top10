// Pure calculations over opinion rankings. A ranking is an array of item ids,
// where index 0 is rank 1.

const SIZE = 10

// Ignore malformed rows (wrong length, repeats, unknown ids) so they can't skew percentages
export function isCompleteRanking(ranking) {
  return (
    Array.isArray(ranking) &&
    ranking.length === SIZE &&
    new Set(ranking).size === SIZE &&
    ranking.every(id => Number.isInteger(id) && id >= 1 && id <= SIZE)
  )
}

// Community order: item ids sorted by average position (ties fall back to id order)
export function rankByAverage(rankings) {
  const sums = {}
  const counts = {}
  for (const ranking of rankings) {
    ranking.forEach((id, index) => {
      sums[id] = (sums[id] ?? 0) + index + 1
      counts[id] = (counts[id] ?? 0) + 1
    })
  }
  return Object.keys(sums)
    .map(id => ({ id: Number(id), avg: sums[id] / counts[id] }))
    .sort((a, b) => a.avg - b.avg)
    .map(x => x.id)
}

const total = list => list.reduce((sum, n) => sum + n, 0)

function spread(counts, votes) {
  const mean = total(counts.map((n, i) => n * (i + 1))) / votes
  return total(counts.map((n, i) => n * (i + 1 - mean) ** 2)) / votes
}

// The item the player placed where the fewest others would go: for an item they
// ranked above its average, the share of others who put it at least that high
// (and the reverse for below). Ties go to the one furthest from the average.
function findBoldestPick(own, others) {
  if (!own || others.length === 0) return null
  let boldest = null
  own.forEach((id, index) => {
    const yourRank = index + 1
    const theirRanks = others.map(r => r.indexOf(id) + 1)
    const gap = total(theirRanks) / others.length - yourRank
    if (gap === 0) return
    const direction = gap > 0 ? 'high' : 'low'
    const count = theirRanks.filter(r => (direction === 'high' ? r <= yourRank : r >= yourRank)).length
    const share = count / others.length
    const distance = Math.abs(gap)
    if (!boldest || share < boldest.share || (share === boldest.share && distance > boldest.distance)) {
      boldest = { id, yourRank, direction, count, others: others.length, share, distance }
    }
  })
  if (!boldest) return null
  const { share, distance, ...result } = boldest
  return result
}

// entries: [{ sessionId, ranking }]. All percentages are sent as raw counts.
export function computeStats(entries, sessionId, minVotes) {
  const valid = entries.filter(e => isCompleteRanking(e.ranking))
  const totalVotes = valid.length

  // Below the minimum, send no breakdown at all
  if (totalVotes === 0 || totalVotes < minVotes) {
    return { totalVotes, minVotes, enough: false }
  }

  const rankings = valid.map(e => e.ranking)
  const order = rankByAverage(rankings)
  const items = order.map(id => {
    const counts = Array(SIZE).fill(0)
    rankings.forEach(r => { counts[r.indexOf(id)]++ })
    return { id, counts }
  })

  // Most agreed-upon single (item, spot) pair
  let strongest = null
  for (const { id, counts } of items) {
    counts.forEach((count, i) => {
      if (!strongest || count > strongest.count) strongest = { id, position: i + 1, count }
    })
  }

  // Widest spread of placements. Null when every vote is identical.
  let widest = null
  for (const item of items) {
    const value = spread(item.counts, totalVotes)
    if (value > 1e-9 && (!widest || value > widest.value)) widest = { ...item, value }
  }
  const divisive = widest && {
    id: widest.id,
    top3: total(widest.counts.slice(0, 3)),
    bottom3: total(widest.counts.slice(-3)),
  }

  // How often the community's #1 was ranked above its #2
  const [aboveId, belowId] = order
  const headToHead = {
    aboveId,
    belowId,
    count: rankings.filter(r => r.indexOf(aboveId) < r.indexOf(belowId)).length,
  }

  const own = valid.find(e => e.sessionId === sessionId)
  const others = valid.filter(e => e !== own).map(e => e.ranking)
  const boldest = findBoldestPick(own?.ranking, others)

  return { totalVotes, minVotes, enough: true, items, strongest, divisive, headToHead, boldest }
}
