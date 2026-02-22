// Loader.jsx — Full-screen wipe-up intro (lorisbukvic.graphics inspired)
// Plays once on first visit (stored in sessionStorage so it doesn't repeat on nav)

import { useState, useEffect } from 'react'

export default function Loader() {
    const [phase, setPhase] = useState('in') // 'in' | 'out' | 'done'

    useEffect(() => {
        // Only show once per session
        if (sessionStorage.getItem('loader_shown')) {
            setPhase('done')
            return
        }
        // After 1.6s start the wipe-out animation
        const t1 = setTimeout(() => setPhase('out'), 1600)
        // After animation completes, unmount
        const t2 = setTimeout(() => {
            setPhase('done')
            sessionStorage.setItem('loader_shown', '1')
        }, 2600)

        return () => { clearTimeout(t1); clearTimeout(t2) }
    }, [])

    if (phase === 'done') return null

    return (
        <div className={`loader-overlay${phase === 'out' ? ' animating-out' : ''}`}>
            {/* Animated logo */}
            <div className="loader-logo">SIP Analyzer</div>

            {/* Progress bar */}
            <div className="loader-bar-track">
                <div className="loader-bar-fill" />
            </div>

            {/* Tagline */}
            <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.72rem',
                letterSpacing: '0.2em',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                marginTop: '8px',
                animation: 'word-in 0.5s 0.4s ease both'
            }}>
                B · L · A · S · T System
            </div>
        </div>
    )
}
