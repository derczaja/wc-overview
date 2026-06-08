import React from 'react'
import { getFlagUrl } from '../utils/flags'

export default function TeamBadge({ team }: { team: any }) {
  const flag = getFlagUrl(team)
  return (
    <div className="flex items-center gap-3">
      {flag ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={flag} alt={team?.name} className="w-12 h-8 object-cover rounded-sm" />
      ) : (
        <div className="w-12 h-8 bg-gray-200" />
      )}
      <div className="text-lg font-medium">{team?.name}</div>
    </div>
  )
}

