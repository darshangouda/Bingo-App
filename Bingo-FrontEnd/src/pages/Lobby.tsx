import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { groupStore, Group, Player } from '../lib/store'
import { transport } from '../lib/transport'

export default function Lobby() {
const { groupId = '' } = useParams()
const nav = useNavigate()
const [group, setGroup] = useState<Group | null>(groupStore.get(groupId) || null)
const selfId = sessionStorage.getItem('selfId') || ''
const selfName = sessionStorage.getItem('selfName') || ''
const isHost = group?.hostId === selfId

useEffect(() => {
if (!group) return
const unsub = transport.subscribe(group.id, (ev) => {
if (ev.type === 'PLAYER_JOINED' && ev.groupId === group.id) {
const g = groupStore.get(group.id)!; setGroup(g)
}
if (ev.type === 'GAME_STARTED') {
nav(`/game/${group.id}`)
}
})
return unsub
}, [groupId, group])


useEffect(() => {
if (!group) return
if (!group.players.find(p=>p.id===selfId)) {
// announce join if reloaded
const p: Player = { id: selfId, name: selfName }
group.players.push(p); groupStore.update(group); setGroup({ ...group })
transport.publish({ type: 'PLAYER_JOINED', groupId: group.id, senderId: selfId, ts: Date.now(), payload: p })
}
}, [group?.id])

if (!group) return <div className="text-red-600">Group not found</div>


return (
<div className="space-y-4">
<div className="bg-white rounded-2xl shadow p-6">
<div className="flex items-center justify-between">
<div>
<h2 className="text-xl font-semibold">Lobby · Group <span className="font-mono">{group.id}</span></h2>
<p className="text-sm text-slate-600">Grid: {group.size}×{group.size}</p>
</div>
<div className="text-right">
<p className="text-sm">You: <span className="font-semibold">{selfName}</span> {isHost && <span className="ml-2 text-green-600">(Host)</span>}</p>
<button
className="btn mt-2 disabled:opacity-50"
disabled={!isHost || group.players.length < 2}
onClick={() => {
const g = groupStore.get(group.id)!; g.started = true; groupStore.update(g)
transport.publish({ type: 'GAME_STARTED', groupId: group.id, senderId: selfId, ts: Date.now() })
nav(`/game/${group.id}`)
}}
>Start Game</button>
</div>
</div>
</div>


<div className="bg-white rounded-2xl shadow p-6">
<h3 className="font-semibold mb-2">Players ({group.players.length})</h3>
<ul className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
{group.players.map(p => (
<li key={p.id} className={`border rounded-lg p-3 ${p.id===group.hostId? 'border-indigo-400 bg-indigo-50':''}`}>
<div className="font-medium">{p.name}</div>
<div className="text-xs text-slate-500 font-mono">{p.id}</div>
</li>
))}
</ul>
{!isHost && <p className="text-sm text-slate-500 mt-3">Waiting for host to start…</p>}
</div>
</div>
)
}