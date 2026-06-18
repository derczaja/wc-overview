import {getFlagUrl} from '../utils/flags'

export default function GroupTable({group, liveTeams}: { group: any; liveTeams?: Set<string> }) {
  return (
      <div className="p-3 md:p-4 bg-white rounded-lg shadow-md border">
          <h3 className="text-lg md:text-xl font-semibold mb-3">{group.name}</h3>
          <table className="w-full text-left text-sm">
        <thead>
        <tr className="text-xs md:text-sm text-gray-500">
            <th className="pb-2">Team</th>
            <th className="pb-2 text-center">MP</th>
            <th className="pb-2 text-center">W</th>
            <th className="pb-2 text-center">D</th>
            <th className="pb-2 text-center">L</th>
            <th className="pb-2 text-center">GF</th>
            <th className="pb-2 text-center">GA</th>
            <th className="pb-2 text-center">GD</th>
            <th className="pb-2 text-center font-bold">PTS</th>
          </tr>
        </thead>
        <tbody>
        {group.table?.map((t: any, i: number) => {
            const flagUrl = getFlagUrl({iso2: t.iso2})
            return (
                <tr key={i} className="border-t hover:bg-gray-50">
                    <td className="py-1.5 md:py-2 truncate flex items-center gap-2">
                        {flagUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={flagUrl} alt={t.team}
                                 className="w-5 h-3.5 object-cover rounded-sm flex-shrink-0"/>
                        ) : (
                            <div className="w-5 h-3.5 bg-gray-200 rounded-sm flex-shrink-0"/>
                        )}
                        <span>{t.team}</span>
                        {liveTeams?.has(t.team) && (
                            <div className="flex items-center gap-0.5 text-red-600 font-semibold flex-shrink-0">
                                <div className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"/>
                                <span className="text-xs">LIVE</span>
                            </div>
                        )}
                    </td>
                    <td className="py-1.5 md:py-2 text-center">{t.played}</td>
                    <td className="py-1.5 md:py-2 text-center">{t.wins ?? t.w}</td>
                    <td className="py-1.5 md:py-2 text-center">{t.draws ?? t.d}</td>
                    <td className="py-1.5 md:py-2 text-center">{t.losses ?? t.l}</td>
                    <td className="py-1.5 md:py-2 text-center">{t.gf ?? t.goals_for}</td>
                    <td className="py-1.5 md:py-2 text-center">{t.ga ?? t.goals_against}</td>
                    <td className="py-1.5 md:py-2 text-center">{t.gd ?? (t.gf - t.ga)}</td>
                    <td className="py-1.5 md:py-2 text-center font-bold">{t.points ?? t.pts}</td>
                </tr>
            )
        })}
        </tbody>
      </table>
    </div>
  )
}

