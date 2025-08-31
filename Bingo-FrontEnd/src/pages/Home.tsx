import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { groupStore } from '../lib/store'


export default function Home() {
const nav = useNavigate()
const [hostName, setHostName] = useState('Host')
const [size, setSize] = useState(5)
const [joinId, setJoinId] = useState('')
const [joinName, setJoinName] = useState('Player')


return (
<div className="grid md:grid-cols-2 gap-6">
<div className="bg-white rounded-2xl shadow p-6">
<h2 className="text-xl font-semibold mb-3">Create Group</h2>
<label className="block text-sm mb-1">Display name</label>
<input className="input" value={hostName} onChange={e=>setHostName(e.target.value)} />
<label className="block text-sm mt-4 mb-1">Grid size (N×N)</label>
<input className="input" type="number" min={3} max={10} value={size} onChange={e=>setSize(parseInt(e.target.value||'5'))} />
<button
className="btn mt-4"
onClick={() => {
const { group, self } = groupStore.createGroup(hostName || 'Host', size)
sessionStorage.setItem('selfId', self.id)
sessionStorage.setItem('selfName', self.name)
nav(`/lobby/${group.id}`)
}}
>Create</button>
</div>


<div className="bg-white rounded-2xl shadow p-6">
<h2 className="text-xl font-semibold mb-3">Join Group</h2>
<label className="block text-sm mb-1">Group ID</label>
<input className="input" value={joinId} onChange={e=>setJoinId(e.target.value.trim())} />
<label className="block text-sm mt-4 mb-1">Display name</label>
<input className="input" value={joinName} onChange={e=>setJoinName(e.target.value)} />
<button
className="btn mt-4"
onClick={() => {
const { group, self } = groupStore.joinGroup(joinId, joinName || 'Player')
sessionStorage.setItem('selfId', self.id)
sessionStorage.setItem('selfName', self.name)
window.location.href = `/lobby/${group.id}`
}}
>Join</button>
</div>
</div>
)
}