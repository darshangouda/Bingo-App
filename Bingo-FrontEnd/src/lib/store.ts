// src/lib/store.ts
import { nanoid } from 'nanoid'

export type Player = { id: string; name: string }
export type Group = { id: string; hostId: string; size: number; players: Player[]; started: boolean }


const LS_KEY = 'bingo:groups'


function loadGroups(): Record<string, Group> {
try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') } catch { return {} }
}
function saveGroups(groups: Record<string, Group>) { localStorage.setItem(LS_KEY, JSON.stringify(groups)) }


export const groupStore = {
createGroup(hostName: string, size: number) {
const id = nanoid(6)
const hostId = nanoid(8)
const group: Group = { id, hostId, size, players: [{ id: hostId, name: hostName }], started: false }
const groups = loadGroups(); groups[id] = group; saveGroups(groups)
return { group, self: group.players[0] }
},
joinGroup(groupId: string, name: string) {
const groups = loadGroups()
const g = groups[groupId]
if (!g) throw new Error('Group not found')
const player: Player = { id: nanoid(8), name }
g.players.push(player); saveGroups(groups)
return { group: g, self: player }
},
get(groupId: string) { return loadGroups()[groupId] },
update(group: Group) { const groups = loadGroups(); groups[group.id] = group; saveGroups(groups) },
}