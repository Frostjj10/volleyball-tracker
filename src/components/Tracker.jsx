import { useState } from 'react'
import { playerAvg, playerCount, teamAvg, fmt } from '../utils/stats'

const RATINGS = ['E', '0', '1', '2', '3']
const MAX_SETS = 5
const MAX_SUBS = 18

const RATING_STYLE = {
  E:   'bg-red-600',
  '0': 'bg-orange-600',
  '1': 'bg-yellow-600',
  '2': 'bg-lime-600',
  '3': 'bg-green-600',
}

const CHIP_STYLE = {
  e: 'bg-red-900/70 text-red-300',
  0: 'bg-orange-900/70 text-orange-300',
  1: 'bg-yellow-900/70 text-yellow-200',
  2: 'bg-lime-900/70 text-lime-300',
  3: 'bg-green-900/70 text-green-300',
}

function EntryChip({ entry }) {
  const r = entry.rating
  return (
    <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-mono ${CHIP_STYLE[r]}`}>
      <span className="font-bold">{r === 'e' ? 'E' : r}</span>
      <span className="opacity-60">{entry.type === 'platform' ? 'P' : 'H'}</span>
      {entry.kill && <span className="text-green-400 opacity-100">★</span>}
    </div>
  )
}

function EntryModal({ player, currentSet, onLog, onClose }) {
  const [rating, setRating] = useState(null)
  const [type, setType] = useState('platform')
  const [kill, setKill] = useState(false)

  function submit() {
    if (rating === null) return
    onLog(rating === 'E' ? 'e' : Number(rating), type, kill)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60" />
      <div
        className="absolute bottom-0 left-0 right-0 bg-gray-800 rounded-t-2xl p-5 flex flex-col gap-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-white font-bold text-lg">
            {player.name} <span className="text-gray-400 font-normal">— Set {currentSet}</span>
          </h3>
          <button onClick={onClose} className="text-gray-400 text-2xl leading-none">×</button>
        </div>

        <div>
          <p className="text-gray-400 text-xs uppercase tracking-widest mb-2">Rating</p>
          <div className="grid grid-cols-5 gap-2">
            {RATINGS.map(r => (
              <button
                key={r}
                onClick={() => setRating(r)}
                className={`py-4 rounded-xl font-bold text-white text-lg transition-all ${RATING_STYLE[r]} ${
                  rating === r ? 'ring-2 ring-white scale-105' : 'opacity-50'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-gray-400 text-xs uppercase tracking-widest mb-2">Pass Type</p>
          <div className="grid grid-cols-2 gap-2">
            {[['platform', 'Platform'], ['hand', 'Hand']].map(([val, label]) => (
              <button
                key={val}
                onClick={() => setType(val)}
                className={`py-3 rounded-xl font-semibold transition-colors ${
                  type === val ? 'bg-yellow-400 text-gray-900' : 'bg-gray-700 text-gray-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-gray-400 text-xs uppercase tracking-widest mb-2">Result</p>
          <button
            onClick={() => setKill(k => !k)}
            className={`w-full py-3 rounded-xl font-semibold transition-colors ${
              kill ? 'bg-green-500 text-white' : 'bg-gray-700 text-gray-400'
            }`}
          >
            {kill ? 'Kill' : 'No Kill'}
          </button>
        </div>

        <button
          onClick={submit}
          disabled={rating === null}
          className="w-full bg-yellow-400 text-gray-900 font-bold py-4 rounded-xl disabled:opacity-40 text-base"
        >
          Log Entry
        </button>
      </div>
    </div>
  )
}

function SetStatsBar({ teams, currentSet, setStats, onAdjust }) {
  function get(teamIdx, key) {
    return setStats[`${currentSet}-${teamIdx}`]?.[key] ?? 0
  }

  return (
    <div className="grid grid-cols-2 gap-2 px-4 pt-2 pb-1">
      {teams.map((team, idx) => {
        const subs = get(idx, 'subs')
        const missed = get(idx, 'missed')
        const remaining = MAX_SUBS - subs
        const subsColor = remaining <= 3 ? 'text-red-400' : remaining <= 6 ? 'text-yellow-400' : 'text-white'

        return (
          <div key={idx} className="bg-gray-700/50 rounded-xl px-3 py-2 flex flex-col gap-1.5">
            <p className="text-gray-400 text-xs font-semibold truncate">{team.name}</p>

            {/* Subs */}
            <div className="flex items-center justify-between gap-1">
              <div className="flex flex-col leading-tight">
                <span className="text-gray-400 text-xs">Subs</span>
                <span className={`font-bold text-sm ${subsColor}`}>
                  {subs}
                  <span className="text-gray-500 font-normal text-xs"> / {remaining} left</span>
                </span>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => onAdjust(currentSet, idx, 'subs', -1)}
                  className="w-6 h-6 rounded bg-gray-600 text-gray-300 text-sm font-bold flex items-center justify-center active:opacity-60"
                >−</button>
                <button
                  onClick={() => onAdjust(currentSet, idx, 'subs', 1)}
                  disabled={subs >= MAX_SUBS}
                  className="w-6 h-6 rounded bg-gray-600 text-yellow-400 text-sm font-bold flex items-center justify-center active:opacity-60 disabled:opacity-30"
                >+</button>
              </div>
            </div>

            {/* Missed serves */}
            <div className="flex items-center justify-between gap-1">
              <div className="flex flex-col leading-tight">
                <span className="text-gray-400 text-xs">Missed Serves</span>
                <span className="text-white font-bold text-sm">{missed}</span>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => onAdjust(currentSet, idx, 'missed', -1)}
                  className="w-6 h-6 rounded bg-gray-600 text-gray-300 text-sm font-bold flex items-center justify-center active:opacity-60"
                >−</button>
                <button
                  onClick={() => onAdjust(currentSet, idx, 'missed', 1)}
                  className="w-6 h-6 rounded bg-gray-600 text-yellow-400 text-sm font-bold flex items-center justify-center active:opacity-60"
                >+</button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function TeamTable({ team, teamIdx, currentSet, entries, onSelectPlayer, onAddPlayer }) {
  const [addInput, setAddInput] = useState('')
  const playerIds = team.players.map(p => p.id)

  function addPlayer() {
    const name = addInput.trim()
    if (!name) return
    onAddPlayer(name)
    setAddInput('')
  }

  return (
    <div className="bg-gray-800 rounded-2xl overflow-hidden">
      <div className="bg-yellow-400 px-4 py-3">
        <h2 className="text-gray-900 font-bold text-lg">{team.name}</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="text-left text-gray-400 px-3 py-2 font-medium w-24 sticky left-0 bg-gray-800 z-10">
                Player
              </th>
              {Array.from({ length: MAX_SETS }, (_, i) => i + 1).map(s => (
                <th
                  key={s}
                  className={`text-center px-2 py-2 font-medium min-w-[72px] ${
                    s === currentSet ? 'text-yellow-400' : 'text-gray-600'
                  }`}
                >
                  Set {s}
                </th>
              ))}
              <th className="text-center text-yellow-400 px-2 py-2 font-medium min-w-[56px]">Game</th>
            </tr>
          </thead>
          <tbody>
            {team.players.map(player => {
              const gameAvg = playerAvg(entries, player.id)
              const gameCount = playerCount(entries, player.id)
              return (
                <tr
                  key={player.id}
                  onClick={() => onSelectPlayer(player)}
                  className="border-b border-gray-700 last:border-0 cursor-pointer active:bg-gray-700/60 transition-colors"
                >
                  {/* Sticky player name */}
                  <td className="text-white px-3 py-3 font-medium align-top sticky left-0 bg-gray-800 z-10">
                    {player.name}
                  </td>

                  {Array.from({ length: MAX_SETS }, (_, i) => i + 1).map(s => {
                    const isCurrent = s === currentSet
                    const setEntries = entries.filter(e => e.playerId === player.id && e.set === s)
                    const avg = playerAvg(entries, player.id, s)
                    const cnt = playerCount(entries, player.id, s)

                    if (isCurrent) {
                      return (
                        <td key={s} className="px-2 py-2 align-top bg-yellow-400/5 min-w-[72px]">
                          {setEntries.length === 0 ? (
                            <span className="text-yellow-400/50 text-base flex justify-center">+</span>
                          ) : (
                            <div className="flex flex-col gap-1 items-center">
                              {setEntries.map((entry, i) => (
                                <EntryChip key={i} entry={entry} />
                              ))}
                              <span className="text-yellow-400 font-bold text-xs mt-1 border-t border-yellow-400/20 pt-1 w-full text-center">
                                {fmt(avg)}
                              </span>
                            </div>
                          )}
                        </td>
                      )
                    }

                    return (
                      <td key={s} className="text-center px-2 py-3 align-top">
                        {avg !== null ? (
                          <>
                            <span className="text-gray-400">{fmt(avg)}</span>
                            <span className="block text-gray-600 text-xs">({cnt})</span>
                          </>
                        ) : (
                          <span className="text-gray-700">—</span>
                        )}
                      </td>
                    )
                  })}

                  {/* Game avg */}
                  <td className="text-center px-2 py-3 align-top">
                    <span className="text-yellow-400 font-bold">{fmt(gameAvg)}</span>
                    {gameCount > 0 && (
                      <span className="block text-gray-600 text-xs">({gameCount})</span>
                    )}
                  </td>
                </tr>
              )
            })}

            {/* Team avg row */}
            <tr className="bg-gray-700/40 border-t border-gray-600">
              <td className="text-yellow-400 font-bold px-3 py-2 text-xs uppercase tracking-wide sticky left-0 bg-gray-700/40 z-10">
                Team Avg
              </td>
              {Array.from({ length: MAX_SETS }, (_, i) => i + 1).map(s => (
                <td
                  key={s}
                  className={`text-center px-2 py-2 text-xs font-semibold ${
                    s === currentSet ? 'text-white bg-yellow-400/5' : 'text-gray-500'
                  }`}
                >
                  {fmt(teamAvg(entries, playerIds, s))}
                </td>
              ))}
              <td className="text-center px-2 py-2">
                <span className="text-yellow-400 font-bold">{fmt(teamAvg(entries, playerIds))}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex gap-2 px-3 py-3 border-t border-gray-700">
        <input
          className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          value={addInput}
          onChange={e => setAddInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addPlayer()}
          placeholder="Add player..."
        />
        <button
          onClick={addPlayer}
          className="bg-yellow-400 text-gray-900 font-bold px-3 py-2 rounded-lg text-sm"
        >
          Add
        </button>
      </div>
    </div>
  )
}

export default function Tracker({ teams, setTeams, entries, addEntry, undoLast, currentSet, setCurrentSet, setStats, adjustSetStat, onEnd }) {
  const [selectedPlayer, setSelectedPlayer] = useState(null)
  const [selectedTeamIdx, setSelectedTeamIdx] = useState(null)

  function handleSelectPlayer(player, teamIdx) {
    setSelectedPlayer(player)
    setSelectedTeamIdx(teamIdx)
  }

  function handleLog(rating, type, kill) {
    addEntry(selectedPlayer.id, selectedTeamIdx, rating, type, kill)
  }

  function addPlayerToTeam(teamIdx, name) {
    setTeams(prev =>
      prev.map((t, i) =>
        i === teamIdx
          ? { ...t, players: [...t.players, { id: crypto.randomUUID(), name }] }
          : t
      )
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      <div className="bg-gray-800 px-4 pt-6 pb-3 flex flex-col gap-3 sticky top-0 z-20 shadow-lg">
        <div className="flex items-center justify-between">
          <h1 className="text-yellow-400 font-bold text-lg">
            {teams[0].name} vs {teams[1].name}
          </h1>
          <button
            onClick={onEnd}
            className="bg-gray-700 text-white text-sm px-3 py-1.5 rounded-lg"
          >
            End Match
          </button>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: MAX_SETS }, (_, i) => i + 1).map(s => (
            <button
              key={s}
              onClick={() => setCurrentSet(s)}
              className={`flex-1 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                currentSet === s ? 'bg-yellow-400 text-gray-900' : 'bg-gray-700 text-gray-300'
              }`}
            >
              S{s}
            </button>
          ))}
        </div>
      </div>

      <SetStatsBar
        teams={teams}
        currentSet={currentSet}
        setStats={setStats}
        onAdjust={adjustSetStat}
      />

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-6">
        {teams.map((team, idx) => (
          <TeamTable
            key={idx}
            team={team}
            teamIdx={idx}
            currentSet={currentSet}
            entries={entries}
            onSelectPlayer={player => handleSelectPlayer(player, idx)}
            onAddPlayer={name => addPlayerToTeam(idx, name)}
          />
        ))}
      </div>

      <div className="bg-gray-800 px-4 py-3 flex justify-between items-center border-t border-gray-700">
        <span className="text-gray-400 text-sm">
          {entries.filter(e => e.set === currentSet).length} entries · Set {currentSet}
        </span>
        <button
          onClick={undoLast}
          disabled={entries.length === 0}
          className="bg-gray-700 text-white text-sm px-4 py-2 rounded-lg disabled:opacity-40"
        >
          Undo Last
        </button>
      </div>

      {selectedPlayer && (
        <EntryModal
          player={selectedPlayer}
          currentSet={currentSet}
          onLog={handleLog}
          onClose={() => { setSelectedPlayer(null); setSelectedTeamIdx(null) }}
        />
      )}
    </div>
  )
}
