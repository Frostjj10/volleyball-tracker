import {
  playerAvg, playerCount, playerKills,
  teamAvg, teamKills,
  playerAvgByType, teamAvgByType,
  fmt, setsPlayed,
} from '../utils/stats'

function TeamSummary({ team, entries, sets }) {
  const playerIds = team.players.map(p => p.id)
  const activePlayers = team.players.filter(p => playerCount(entries, p.id) > 0)

  return (
    <div className="bg-gray-800 rounded-2xl overflow-hidden">
      <div className="bg-yellow-400 px-4 py-3">
        <h2 className="text-gray-900 font-bold text-lg">{team.name}</h2>
      </div>

      {/* Main stats table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="text-left text-gray-400 px-3 py-2 font-medium">Player</th>
              {sets.map(s => (
                <th key={s} className="text-center text-gray-400 px-2 py-2 font-medium">
                  Set {s}
                </th>
              ))}
              <th className="text-center text-yellow-400 px-2 py-2 font-medium">Game</th>
              <th className="text-center text-green-400 px-2 py-2 font-medium">Kills</th>
            </tr>
          </thead>
          <tbody>
            {activePlayers.map(player => (
              <tr key={player.id} className="border-b border-gray-700">
                <td className="text-white px-3 py-3 font-medium">{player.name}</td>
                {sets.map(s => {
                  const avg = playerAvg(entries, player.id, s)
                  const cnt = playerCount(entries, player.id, s)
                  return (
                    <td key={s} className="text-center px-2 py-3">
                      {avg !== null ? (
                        <>
                          <span className="text-white">{fmt(avg)}</span>
                          <span className="block text-gray-500 text-xs">({cnt})</span>
                        </>
                      ) : (
                        <span className="text-gray-600">—</span>
                      )}
                    </td>
                  )
                })}
                <td className="text-center px-2 py-3">
                  <span className="text-yellow-400 font-bold">{fmt(playerAvg(entries, player.id))}</span>
                  <span className="block text-gray-500 text-xs">({playerCount(entries, player.id)})</span>
                </td>
                <td className="text-center px-2 py-3">
                  <span className="text-green-400 font-semibold">{playerKills(entries, player.id)}</span>
                </td>
              </tr>
            ))}

            {/* Team avg */}
            <tr className="bg-gray-700/40 border-t border-gray-600">
              <td className="text-yellow-400 font-bold px-3 py-2 text-xs uppercase tracking-wide">
                Team Avg
              </td>
              {sets.map(s => (
                <td key={s} className="text-center px-2 py-2 text-white font-semibold text-xs">
                  {fmt(teamAvg(entries, playerIds, s))}
                </td>
              ))}
              <td className="text-center px-2 py-2">
                <span className="text-yellow-400 font-bold">{fmt(teamAvg(entries, playerIds))}</span>
              </td>
              <td className="text-center px-2 py-2">
                <span className="text-green-400 font-semibold">{teamKills(entries, playerIds)}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Pass type breakdown */}
      {activePlayers.length > 0 && (
        <div className="px-4 py-3 border-t border-gray-700">
          <p className="text-gray-400 text-xs uppercase tracking-widest mb-3">Pass Type Breakdown</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left text-gray-500 px-0 py-1 font-medium text-xs">Player</th>
                  <th className="text-center text-gray-500 px-2 py-1 font-medium text-xs">Platform Avg</th>
                  <th className="text-center text-gray-500 px-2 py-1 font-medium text-xs">Hand Avg</th>
                </tr>
              </thead>
              <tbody>
                {activePlayers.map(player => {
                  const pAvg = playerAvgByType(entries, player.id, 'platform')
                  const hAvg = playerAvgByType(entries, player.id, 'hand')
                  if (pAvg === null && hAvg === null) return null
                  return (
                    <tr key={player.id} className="border-b border-gray-700/50 last:border-0">
                      <td className="text-gray-300 py-2 text-xs">{player.name}</td>
                      <td className="text-center py-2 text-xs text-white">{fmt(pAvg)}</td>
                      <td className="text-center py-2 text-xs text-white">{fmt(hAvg)}</td>
                    </tr>
                  )
                })}
                <tr className="border-t border-gray-600">
                  <td className="text-yellow-400 text-xs font-bold py-2">Team</td>
                  <td className="text-center text-xs text-yellow-400 font-bold py-2">
                    {fmt(teamAvgByType(entries, playerIds, 'platform'))}
                  </td>
                  <td className="text-center text-xs text-yellow-400 font-bold py-2">
                    {fmt(teamAvgByType(entries, playerIds, 'hand'))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

const MAX_SUBS = 18

export default function Summary({ teams, entries, setStats, onNewMatch }) {
  const sets = setsPlayed(entries)

  function getStat(set, teamIdx, key) {
    return setStats[`${set}-${teamIdx}`]?.[key] ?? 0
  }

  return (
    <div className="min-h-screen bg-gray-900 px-4 py-10 flex flex-col gap-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-yellow-400">Match Summary</h1>
        <p className="text-gray-400 text-sm mt-1">{teams[0].name} vs {teams[1].name}</p>
      </div>

      {sets.length === 0 ? (
        <p className="text-gray-500 text-center">No data recorded.</p>
      ) : (
        <>
          {teams.map((team, idx) => (
            <TeamSummary key={idx} team={team} entries={entries} sets={sets} />
          ))}

          {/* Subs & Missed Serves per set */}
          <div className="bg-gray-800 rounded-2xl overflow-hidden">
            <div className="bg-gray-700 px-4 py-3">
              <h2 className="text-white font-bold text-base">Subs & Missed Serves</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left text-gray-400 px-3 py-2 font-medium"></th>
                    {sets.map(s => (
                      <th key={s} className="text-center text-gray-400 px-3 py-2 font-medium">Set {s}</th>
                    ))}
                    <th className="text-center text-yellow-400 px-3 py-2 font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {teams.map((team, idx) => (
                    <>
                      <tr key={`${idx}-subs`} className="border-b border-gray-700/50">
                        <td className="px-3 py-2">
                          <span className="text-white font-medium text-xs">{team.name}</span>
                          <span className="block text-gray-500 text-xs">Subs</span>
                        </td>
                        {sets.map(s => (
                          <td key={s} className="text-center px-3 py-2 text-white">
                            {getStat(s, idx, 'subs')}
                            <span className="block text-gray-500 text-xs">/{MAX_SUBS - getStat(s, idx, 'subs')} left</span>
                          </td>
                        ))}
                        <td className="text-center px-3 py-2 text-yellow-400 font-bold">
                          {sets.reduce((acc, s) => acc + getStat(s, idx, 'subs'), 0)}
                        </td>
                      </tr>
                      <tr key={`${idx}-missed`} className={idx === teams.length - 1 ? '' : 'border-b border-gray-700'}>
                        <td className="px-3 py-2">
                          <span className="text-white font-medium text-xs">{team.name}</span>
                          <span className="block text-gray-500 text-xs">Missed Serves</span>
                        </td>
                        {sets.map(s => (
                          <td key={s} className="text-center px-3 py-2 text-white">
                            {getStat(s, idx, 'missed')}
                          </td>
                        ))}
                        <td className="text-center px-3 py-2 text-yellow-400 font-bold">
                          {sets.reduce((acc, s) => acc + getStat(s, idx, 'missed'), 0)}
                        </td>
                      </tr>
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Head-to-head */}
          <div className="bg-gray-800 rounded-2xl p-5">
            <h2 className="text-white font-bold text-base mb-4">Team Comparison</h2>
            <div className="grid grid-cols-2 gap-4 text-center">
              {teams.map((team, idx) => {
                const playerIds = team.players.map(p => p.id)
                return (
                  <div key={idx}>
                    <p className="text-gray-400 text-sm">{team.name}</p>
                    <p className="text-yellow-400 text-4xl font-bold mt-1">
                      {fmt(teamAvg(entries, playerIds))}
                    </p>
                    <p className="text-gray-500 text-xs mt-1">match average</p>
                    <p className="text-green-400 font-semibold mt-2">
                      {teamKills(entries, playerIds)} kills
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}

      <button
        onClick={onNewMatch}
        className="w-full bg-yellow-400 text-gray-900 font-bold text-lg py-4 rounded-2xl"
      >
        New Match
      </button>
    </div>
  )
}
