export function ratingValue(r) {
  return r === 'e' ? 0 : Number(r)
}

export function playerAvg(entries, playerId, set = null) {
  const filtered = entries.filter(
    e => e.playerId === playerId && (set === null || e.set === set)
  )
  if (filtered.length === 0) return null
  return filtered.reduce((acc, e) => acc + ratingValue(e.rating), 0) / filtered.length
}

export function teamAvg(entries, playerIds, set = null) {
  const filtered = entries.filter(
    e => playerIds.includes(e.playerId) && (set === null || e.set === set)
  )
  if (filtered.length === 0) return null
  return filtered.reduce((acc, e) => acc + ratingValue(e.rating), 0) / filtered.length
}

export function playerCount(entries, playerId, set = null) {
  return entries.filter(
    e => e.playerId === playerId && (set === null || e.set === set)
  ).length
}

export function playerKills(entries, playerId, set = null) {
  return entries.filter(
    e => e.playerId === playerId && e.kill && (set === null || e.set === set)
  ).length
}

export function teamKills(entries, playerIds, set = null) {
  return entries.filter(
    e => playerIds.includes(e.playerId) && e.kill && (set === null || e.set === set)
  ).length
}

export function playerAvgByType(entries, playerId, type, set = null) {
  const filtered = entries.filter(
    e => e.playerId === playerId && e.type === type && (set === null || e.set === set)
  )
  if (filtered.length === 0) return null
  return filtered.reduce((acc, e) => acc + ratingValue(e.rating), 0) / filtered.length
}

export function teamAvgByType(entries, playerIds, type, set = null) {
  const filtered = entries.filter(
    e => playerIds.includes(e.playerId) && e.type === type && (set === null || e.set === set)
  )
  if (filtered.length === 0) return null
  return filtered.reduce((acc, e) => acc + ratingValue(e.rating), 0) / filtered.length
}

export function fmt(val) {
  if (val === null) return '—'
  return val.toFixed(2)
}

export function setsPlayed(entries) {
  return [...new Set(entries.map(e => e.set))].sort()
}
