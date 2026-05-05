import { useState } from 'react'

function TeamSetup({ team, onChange }) {
  const [input, setInput] = useState('')

  function addPlayer() {
    const name = input.trim()
    if (!name) return
    onChange({
      ...team,
      players: [...team.players, { id: crypto.randomUUID(), name }],
    })
    setInput('')
  }

  function removePlayer(id) {
    onChange({ ...team, players: team.players.filter(p => p.id !== id) })
  }

  function handleKey(e) {
    if (e.key === 'Enter') addPlayer()
  }

  return (
    <div className="bg-gray-800 rounded-2xl p-5 flex flex-col gap-4">
      <input
        className="bg-gray-700 text-white text-lg font-bold rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-yellow-400"
        value={team.name}
        onChange={e => onChange({ ...team, name: e.target.value })}
        placeholder="Team name"
      />

      <div className="flex gap-2">
        <input
          className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Player name"
        />
        <button
          onClick={addPlayer}
          className="bg-yellow-400 text-gray-900 font-bold px-4 py-2 rounded-lg active:opacity-75"
        >
          Add
        </button>
      </div>

      <ul className="flex flex-col gap-2">
        {team.players.map(p => (
          <li
            key={p.id}
            className="flex items-center justify-between bg-gray-700 rounded-lg px-3 py-2"
          >
            <span className="text-white">{p.name}</span>
            <button
              onClick={() => removePlayer(p.id)}
              className="text-gray-400 hover:text-red-400 text-xl leading-none"
            >
              ×
            </button>
          </li>
        ))}
        {team.players.length === 0 && (
          <li className="text-gray-500 text-sm text-center py-2">
            No players yet
          </li>
        )}
      </ul>
    </div>
  )
}

export default function Setup({ teams, setTeams, onStart }) {
  function updateTeam(idx, updated) {
    setTeams(prev => prev.map((t, i) => (i === idx ? updated : t)))
  }

  const canStart = teams.every(t => t.players.length > 0)

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center px-4 py-10 gap-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-yellow-400">Volleyball</h1>
        <p className="text-gray-300 text-sm mt-1">Serve Receive Tracker</p>
      </div>

      <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-6">
        {teams.map((team, idx) => (
          <TeamSetup
            key={idx}
            team={team}
            onChange={updated => updateTeam(idx, updated)}
          />
        ))}
      </div>

      <button
        onClick={onStart}
        disabled={!canStart}
        className="w-full max-w-2xl bg-yellow-400 text-gray-900 font-bold text-lg py-4 rounded-2xl disabled:opacity-40 active:opacity-75"
      >
        Start Match
      </button>

      {!canStart && (
        <p className="text-gray-500 text-sm -mt-4">
          Add at least one player to each team to start.
        </p>
      )}
    </div>
  )
}
