// ParticleBackground.jsx
// Floating constellation particles with mouse parallax & glowing orbs
// Inspired by premium DeFi / fintech hero sections

import { useEffect, useRef } from 'react'

const PARTICLE_COUNT = 85
const CONNECTION_DIST = 140
const SPEED = 0.28

const COLORS = [
    'rgba(139,92,246,',   // violet
    'rgba(6,182,212,',    // cyan
    'rgba(168,85,247,',   // purple
    'rgba(34,211,238,',   // sky
    'rgba(99,102,241,',   // indigo
]

export default function ParticleBackground() {
    const canvasRef = useRef(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        let animId
        let mouse = { x: -9999, y: -9999 }

        // Particles
        const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vx: (Math.random() - 0.5) * SPEED,
            vy: (Math.random() - 0.5) * SPEED,
            r: Math.random() * 1.8 + 0.4,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            alpha: Math.random() * 0.5 + 0.2,
        }))

        // A few large glowing orbs (slow, big, barely visible)
        const orbs = Array.from({ length: 4 }, (_, i) => ({
            x: (i % 2 === 0 ? 0.2 : 0.8) * window.innerWidth,
            y: (i < 2 ? 0.25 : 0.75) * window.innerHeight,
            r: Math.random() * 180 + 120,
            vx: (Math.random() - 0.5) * 0.12,
            vy: (Math.random() - 0.5) * 0.12,
            color: i % 2 === 0 ? 'rgba(139,92,246,' : 'rgba(6,182,212,',
        }))

        const resize = () => {
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
        }
        resize()
        window.addEventListener('resize', resize)

        const onMouse = (e) => { mouse.x = e.clientX; mouse.y = e.clientY }
        window.addEventListener('mousemove', onMouse)

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height)

            // Draw glowing orbs
            orbs.forEach(orb => {
                orb.x += orb.vx; orb.y += orb.vy
                if (orb.x < -orb.r || orb.x > canvas.width + orb.r) orb.vx *= -1
                if (orb.y < -orb.r || orb.y > canvas.height + orb.r) orb.vy *= -1

                const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r)
                grad.addColorStop(0, orb.color + '0.08)')
                grad.addColorStop(0.5, orb.color + '0.04)')
                grad.addColorStop(1, orb.color + '0)')
                ctx.fillStyle = grad
                ctx.beginPath()
                ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2)
                ctx.fill()
            })

            // Update & draw particles
            particles.forEach(p => {
                // Gentle mouse repulsion
                const dx = p.x - mouse.x
                const dy = p.y - mouse.y
                const dist = Math.sqrt(dx * dx + dy * dy)
                if (dist < 100) {
                    p.vx += dx / dist * 0.04
                    p.vy += dy / dist * 0.04
                }
                // Dampen
                p.vx *= 0.995; p.vy *= 0.995

                p.x += p.vx; p.y += p.vy
                if (p.x < 0) p.x = canvas.width
                if (p.x > canvas.width) p.x = 0
                if (p.y < 0) p.y = canvas.height
                if (p.y > canvas.height) p.y = 0

                // Draw dot with glow
                ctx.beginPath()
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
                ctx.fillStyle = p.color + p.alpha + ')'
                ctx.shadowColor = p.color + '0.8)'
                ctx.shadowBlur = 6
                ctx.fill()
                ctx.shadowBlur = 0
            })

            // Draw connections
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x
                    const dy = particles[i].y - particles[j].y
                    const dist = Math.sqrt(dx * dx + dy * dy)
                    if (dist < CONNECTION_DIST) {
                        const alpha = (1 - dist / CONNECTION_DIST) * 0.18
                        ctx.beginPath()
                        ctx.moveTo(particles[i].x, particles[i].y)
                        ctx.lineTo(particles[j].x, particles[j].y)
                        ctx.strokeStyle = particles[i].color + alpha + ')'
                        ctx.lineWidth = 0.6
                        ctx.stroke()
                    }
                }
            }

            animId = requestAnimationFrame(draw)
        }
        draw()

        return () => {
            cancelAnimationFrame(animId)
            window.removeEventListener('resize', resize)
            window.removeEventListener('mousemove', onMouse)
        }
    }, [])

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed', top: 0, left: 0,
                width: '100vw', height: '100vh',
                pointerEvents: 'none', zIndex: 0,
            }}
        />
    )
}
