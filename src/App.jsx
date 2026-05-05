import { useState } from 'react'
import Setup from './components/Setup'
import Tracker from './components/Tracker'
import Summary from './components/Summary'

const DEFAULT_TEAMS = [
  { name: 'Team 1', players: [] },
  { name: 'Team 2', players: [] },
]

export default function App() {
  const [phase, setPhase] = useState('setup')
  const [teams, setTeams] = useState(DEFAULT_TEAMS)
  const [entries, setEntries] = useState([])
  const [currentSet, setCurrentSet] = useState(1)
  const [setStats, setSetStats] = useState({}) // key: `${set}-${teamIdx}` → { subs, missed }

  function addEntry(playerId, teamIdx, rating, type, kill) {
    setEntries(prev => [...prev, { playerId, teamIdx, set: currentSet, rating, type, kill }])
  }

  function undoLast() {
    setEntries(prev => prev.slice(0, -1))
  }

  function adjustSetStat(set, teamIdx, key, delta) {
    const k = `${set}-${teamIdx}`
    setSetStats(prev => {
      const cur = prev[k] ?? { subs: 0, missed: 0 }
      return { ...prev, [k]: { ...cur, [key]: Math.max(0, (cur[key] ?? 0) + delta) } }
    })
  }

  function resetMatch() {
    setTeams(DEFAULT_TEAMS)
    setEntries([])
    setCurrentSet(1)
    setSetStats({})
    setPhase('setup')
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {phase === 'setup' && (
        <Setup teams={teams} setTeams={setTeams} onStart={() => setPhase('tracking')} />
      )}
      {phase === 'tracking' && (
        <Tracker
          teams={teams}
          setTeams={setTeams}
          entries={entries}
          addEntry={addEntry}
          undoLast={undoLast}
          currentSet={currentSet}
          setCurrentSet={setCurrentSet}
          setStats={setStats}
          adjustSetStat={adjustSetStat}
          onEnd={() => setPhase('summary')}
        />
      )}
      {phase === 'summary' && (
        <Summary teams={teams} entries={entries} setStats={setStats} onNewMatch={resetMatch} />
      )}
    </div>
  )
}
