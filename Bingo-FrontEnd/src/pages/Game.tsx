import React, { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { groupStore } from '../lib/store'
import { makeBoard, linesCompleted, shuffle, generateNumbers } from '../lib/bingo'
import { transport } from '../lib/transport'


export default function Game() {
const { groupId = '' } = useParams()
const group = groupStore.get(groupId)
const selfId = sessionStorage.getItem('selfId') || ''
const isHost = group?.hostId === selfId
const n = group?.size ?? 5


const [board] = useState<number[]>(() => makeBoard(n))
const [called, setCalled] = useState<number[]>([])
const [marks, setMarks] = useState<Set<number>>(new Set())
const [winner, setWinner] = useState<string | null>(null)

useEffect(() => {
if (!group) return
const unsub = transport.subscribe(group.id, (ev) => {
if (ev.type === 'CALL_NEXT') {
const num: number = ev.payload.number
setCalled(prev => prev.includes(num) ? prev : [...prev, num])
if (board.includes(num)) setMarks(prev => new Set(prev).add(num))
}
if (ev.type === 'WIN') {
setWinner(ev.payload.name)
}
})
return unsub
}, [groupId])


useEffect(() => {
const lines = linesCompleted(board, marks, n)
if (lines >= 1 && !winner) {
transport.publish({ type: 'WIN', groupId: groupId, senderId: selfId, ts: Date.now(), payload: { name: sessionStorage.getItem('selfName') } })
setWinner(sessionStorage.getItem('selfName'))
}
}, [marks])
if (!group) return <div className="text-red-600">Group not found</div>


const onCallNext = () => {
const pool = generateNumbers(n).filter(x => !called.includes(x))
if (pool.length === 0) return
const next = shuffle(pool)[0]
transport.publish({ type: 'CALL_NEXT', groupId: group.id, senderId: selfId, ts: Date.now(), payload: { number: next } })
setCalled(prev => [...prev, next])
if (board.includes(next)) setMarks(prev => new Set(prev).add(next))
}


return (
<div className="grid lg:grid-cols-[1fr,320px] gap-6 items-start">
<div className="bg-white rounded-2xl shadow p-4">
<h2 className="text-lg font-semibold mb-3">Your Board ({n}×{n})</h2>
<div className={`grid gap-2`} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
{board.map((num) => (
<button key={num}
className={`aspect-square rounded-lg border text-lg font-semibold flex items-center justify-center select-none transition ${marks.has(num) ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-slate-50 hover:bg-slate-100'}`}
onClick={() => { if (board.includes(num)) setMarks(prev => new Set(prev).add(num)) }}
>{num}</button>
))}
</div>
<div className="mt-4 text-sm text-slate-600">Lines: <span className="font-semibold">{linesCompleted(board, marks, n)}</span></div>
</div>


<aside className="space-y-4">
<div className="bg-white rounded-2xl shadow p-4">
<h3 className="font-semibold">Called Numbers</h3>
<div className="mt-2 flex flex-wrap gap-2">
{called.map(n => <span key={n} className="px-2 py-1 rounded bg-slate-200 text-sm font-mono">{n}</span>)}
</div>
{isHost && (
<button className="btn mt-3" onClick={onCallNext}>Call Next</button>
)}
</div>
<div className="bg-white rounded-2xl shadow p-4">
<h3 className="font-semibold">Status</h3>
<p className="text-sm mt-1">Group: <span className="font-mono">{group.id}</span></p>
{winner ? <p className="mt-2 text-emerald-600 font-semibold">🏆 Winner: {winner}</p> : <p className="text-sm text-slate-500 mt-2">No winner yet</p>}
<p className="text-xs text-slate-500 mt-2">Open this app in another tab and join the same group to simulate multiplayer.</p>
</div>
</aside>
</div>
)
}