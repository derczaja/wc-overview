export default function GroupTable({ group }: { group: any }){
  return (
    <div className="p-4 bg-white rounded shadow-sm">
      <h3 className="text-xl font-semibold mb-3">{group.name}</h3>
      <table className="w-full text-left">
        <thead>
          <tr className="text-sm text-gray-500">
            <th className="pb-2">Team</th>
            <th className="pb-2">P</th>
            <th className="pb-2">W</th>
            <th className="pb-2">D</th>
            <th className="pb-2">L</th>
            <th className="pb-2">GF</th>
            <th className="pb-2">GA</th>
            <th className="pb-2">GD</th>
            <th className="pb-2">Pts</th>
          </tr>
        </thead>
        <tbody>
          {group.table?.map((t: any, i: number) => (
            <tr key={i} className="border-t">
              <td className="py-2">{t.team}</td>
              <td className="py-2">{t.played}</td>
              <td className="py-2">{t.wins ?? t.w}</td>
              <td className="py-2">{t.draws ?? t.d}</td>
              <td className="py-2">{t.losses ?? t.l}</td>
              <td className="py-2">{t.gf ?? t.goals_for}</td>
              <td className="py-2">{t.ga ?? t.goals_against}</td>
              <td className="py-2">{t.gd ?? (t.gf - t.ga)}</td>
              <td className="py-2">{t.points ?? t.pts}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

