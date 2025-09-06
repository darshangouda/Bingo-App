// src/lib/transport.ts
// Why: Abstract comms; current impl uses BroadcastChannel so multiple browser tabs act as separate players.
export type EventBase = { type: string; groupId: string; senderId: string; ts: number; payload?: any }


export interface Transport {
subscribe: (groupId: string, onEvent: (ev: EventBase) => void) => () => void
publish: (event: EventBase) => void
}


export class BroadcastTransport implements Transport {
private channels = new Map<string, BroadcastChannel>()
subscribe(groupId: string, onEvent: (ev: EventBase) => void) {
const ch = new BroadcastChannel(`bingo:${groupId}`)
const handler = (e: MessageEvent) => onEvent(e.data as EventBase)
ch.addEventListener('message', handler)
this.channels.set(groupId, ch)
return () => {
ch.removeEventListener('message', handler)
ch.close()
this.channels.delete(groupId)
}
}
publish(event: EventBase) {
const ch = this.channels.get(event.groupId) ?? new BroadcastChannel(`bingo:${event.groupId}`)
if (!this.channels.has(event.groupId)) this.channels.set(event.groupId, ch)
ch.postMessage(event)
}
}


export const transport = new BroadcastTransport()