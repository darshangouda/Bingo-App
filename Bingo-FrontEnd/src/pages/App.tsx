import React from 'react'
import { Outlet, Link } from 'react-router-dom'


export default function App() {
return (
<div className="min-h-screen flex flex-col">
<header className="border-b bg-white">
<div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
<Link to="/" className="font-bold text-lg">🎲 Bingo</Link>
<nav className="text-sm text-slate-600">Vite + React</nav>
</div>
</header>
<main className="flex-1 max-w-5xl mx-auto w-full p-4">
<Outlet />
</main>
<footer className="py-4 text-center text-xs text-slate-500">Demo uses BroadcastChannel for multi-tab play.</footer>
</div>
)
}