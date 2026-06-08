import type { NextApiRequest, NextApiResponse } from 'next'
import {WC26_TEAMS, teamsByName} from '../../utils/teams'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const BASE = (process.env.WORLD_CUP_API_BASE as string) || 'https://worldcup26.ir'
  
  try {
      // Fetch both groups and teams from API
      const [groupsResponse, teamsResponse] = await Promise.all([
          fetch(`${BASE}/get/groups`),
          fetch(`${BASE}/get/teams`)
      ])

      if (!groupsResponse.ok || !teamsResponse.ok) {
          throw new Error(`API error: groups ${groupsResponse.status}, teams ${teamsResponse.status}`)
      }

      const groupsData = await groupsResponse.json()
      const teamsData = await teamsResponse.json()

      console.log('Groups data keys:', Object.keys(groupsData || {}))
      console.log('Teams data keys:', Object.keys(teamsData || {}))
      console.log('First team sample:', teamsData.teams?.[0])
      console.log('First group sample:', groupsData.groups?.[0])

      // Create a map of team IDs to team objects
    const teamMap: Record<string, any> = {}

      // First, try to map from API teams
      if (teamsData.teams && Array.isArray(teamsData.teams)) {
          for (const apiTeam of teamsData.teams) {
              const teamId = apiTeam.id || apiTeam.team_id
              const teamName = apiTeam.name_en || apiTeam.name || apiTeam.team_name || ''
              if (!teamName) {
                  console.log('Team without name:', apiTeam)
                  continue
              }
              const teamObj = teamsByName[teamName.toLowerCase()] || WC26_TEAMS.find((tm: any) => tm.name.toLowerCase() === teamName.toLowerCase())
              if (teamId) {
                  teamMap[teamId] = teamObj || {name: teamName, iso2: apiTeam.iso2 || apiTeam.country_code}
              }
          }
    }

      // Parse group name from "Group A" format
      const groups = (groupsData.groups || [])
          .map((g: any) => {
              let groupName = g.name || g.group_name || ''
              // Ensure it starts with "Group "
              if (groupName && !groupName.includes('Group')) {
                  groupName = `Group ${groupName}`
              }
              return {
                  name: groupName,
                  table: (g.teams || []).map((t: any) => {
                      // Try to find team by ID, fallback to name lookup
                      const teamId = t.team_id || t.id
                      let teamObj = teamId ? teamMap[teamId] : null

                      if (!teamObj) {
                          const teamName = t.team || t.team_name || t.name_en || ''
                          teamObj = teamsByName[teamName.toLowerCase()] || WC26_TEAMS.find((tm: any) => tm.name.toLowerCase() === teamName.toLowerCase())
                      }

                      return {
                          team: teamObj?.name || t.team || t.team_name || t.name_en || `Team ${t.team_id}`,
                          iso2: teamObj?.iso2,
                          played: parseInt(t.mp) || parseInt(t.played) || 0,
                          wins: parseInt(t.w) || parseInt(t.wins) || 0,
                          draws: parseInt(t.d) || parseInt(t.draws) || 0,
                          losses: parseInt(t.l) || parseInt(t.losses) || 0,
                          gf: parseInt(t.gf) || parseInt(t.goals_for) || 0,
                          ga: parseInt(t.ga) || parseInt(t.goals_against) || 0,
                          gd: parseInt(t.gd) || (parseInt(t.gf || t.goals_for || 0) - parseInt(t.ga || t.goals_against || 0)) || 0,
                          points: parseInt(t.pts) || parseInt(t.points) || 0
                      }
                  })
        }
      })
          .sort((a: any, b: any) => a.name.localeCompare(b.name))

    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=60')
    res.status(200).json({
      lastUpdated: new Date().toISOString(),
      groups
    })
  } catch (e) {
      console.error('Standings API error:', e)
      res.status(500).json({
      lastUpdated: new Date().toISOString(),
          groups: [],
          error: `Failed to fetch standings data: ${e instanceof Error ? e.message : 'Unknown error'}`
    })
  }
}

