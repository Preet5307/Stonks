// AnimatedNumber.jsx — Counts from 0 to target when scrolled into view
// Uses IntersectionObserver + requestAnimationFrame (cheggout.com inspired)

import { useRef, useState, useEffect } from 'react'

export default function AnimatedNumber({ target, prefix = '', suffix = '', duration = 1800 }) {
    const ref = useRef(null)
    const [display, setDisplay] = useState('0')
    const [started, setStarted] = useState(false)

    useEffect(() => {
        const el = ref.current
        if (!el) return

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !started) {
                setStarted(true)
                observer.disconnect()

                const startTime = performance.now()
                const isFloat = typeof target === 'number' && !Number.isInteger(target)
                const numTarget = parseFloat(String(target).replace(/[^0-9.]/g, ''))

                const tick = (now) => {
                    const elapsed = now - startTime
                    const progress = Math.min(elapsed / duration, 1)
                    // Ease out cubic
                    const eased = 1 - (1 - progress) ** 3
                    const current = eased * numTarget

                    setDisplay(isFloat
                        ? current.toFixed(1)
                        : Math.round(current).toLocaleString('en-IN')
                    )

                    if (progress < 1) requestAnimationFrame(tick)
                }
                requestAnimationFrame(tick)
            }
        }, { threshold: 0.5 })

        observer.observe(el)
        return () => observer.disconnect()
    }, [target, duration, started])

    return <span ref={ref}>{prefix}{display}{suffix}</span>
}
