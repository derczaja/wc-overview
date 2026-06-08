import React from 'react'
import { getFlagUrl } from '../utils/flags'

export default function TeamBadge({ 
  team, 
  size = 'lg',
  showName = true
}: { 
  team: any
  size?: 'sm' | 'md' | 'lg'
  showName?: boolean
}) {
  const flag = getFlagUrl(team)
  
  const sizeClass = {
      sm: 'w-6 h-4',
    md: 'w-10 h-7',
    lg: 'w-12 h-8'
  }[size]
  
  const textClass = {
      sm: 'text-xs',
    md: 'text-base',
    lg: 'text-lg'
  }[size]

  return (
      <div className={`flex items-center gap-1 min-w-0`}>
      {flag ? (
        // eslint-disable-next-line @next/next/no-img-element
          <img src={flag} alt={team?.name} className={`${sizeClass} object-cover rounded-sm flex-shrink-0`}/>
      ) : (
          <div className={`${sizeClass} bg-gray-200 rounded-sm flex-shrink-0`}/>
      )}
          {showName && <div className={`${textClass} font-medium truncate`}>{team?.name}</div>}
    </div>
  )
}

