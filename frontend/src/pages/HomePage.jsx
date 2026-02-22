// HomePage.jsx — Premium redesign
// Patterns: aneshk (stagger/numbering), lorisbukvic (bracket btn), unseen (sparse type), cheggout (metrics)

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TickerStrip from '../components/TickerStrip'
import AnimatedNumber from '../components/AnimatedNumber'

/* ── Word-stagger helper ─────────────────────────────────────────────────── */
function StaggerText({ text, className = '', delay = 0 }) {
    const words = text.split(' ')
    return (
        <span className={`word-reveal ${className}`}>
            {words.map((word, i) => (
                <span key={i} className="word" style={{ animationDelay: `${delay + i * 60}ms` }}>
                    {word}{i < words.length - 1 ? '\u00a0' : ''}
                </span>
            ))}
        </span>
    )
}

/* ── Magnetic button ─────────────────────────────────────────────────────── */
function MagneticBtn({ children, className, onClick, style }) {
    const ref = useRef(null)

    const handleMove = (e) => {
        const el = ref.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        const dx = (e.clientX - cx) * 0.25
        const dy = (e.clientY - cy) * 0.25
        el.style.transform = `translate(${dx}px, ${dy}px)`
    }

    const handleLeave = () => {
        if (ref.current) ref.current.style.transform = 'translate(0,0)'
    }

    return (
        <button
            ref={ref}
            className={className}
            onClick={onClick}
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
            style={{ transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)', ...style }}>
            {children}
        </button>
    )
}

/* ── Main Component ──────────────────────────────────────────────────────── */
export default function HomePage() {
    const navigate = useNavigate()

    return (
        <div className="hero-bg min-h-screen flex flex-col">

            {/* ── Nav ─────────────────────────────────────────────────────────── */}
            <nav className="nav-bar">
                <button className="nav-logo" onClick={() => navigate('/')}>
                    SIP<span style={{ color: 'var(--violet)' }}>.</span>Analyzer
                </button>

                <div className="flex gap-2 items-center">
                    <button className="btn-bracket" onClick={() => navigate('/tools')}>
                        SIP Calculator
                    </button>
                    <MagneticBtn className="btn-gold" style={{ padding: '9px 20px', fontSize: '0.88rem' }}
                        onClick={() => navigate('/onboarding')}>
                        Get Started →
                    </MagneticBtn>
                </div>
            </nav>

            {/* ── Hero ─────────────────────────────────────────────────────────── */}
            <section className="hero-section-pad" style={{ padding: 'clamp(60px,10vw,120px) clamp(16px,5vw,80px)', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>

                {/* Editorial section number (aneshk style) */}
                <div className="flex items-center gap-3 mb-8">
                    <span className="section-num">01 / Hero</span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)', maxWidth: '80px' }} />
                </div>

                {/* Headline */}
                <h1 style={{
                    fontFamily: "'Instrument Serif', serif",
                    fontSize: 'clamp(3rem, 7vw, 6.5rem)',
                    fontWeight: 400,
                    lineHeight: 1.05,
                    letterSpacing: '-0.02em',
                    maxWidth: '900px',
                    marginBottom: '32px'
                }}>
                    <StaggerText text="Find Your Perfect" delay={100} />
                    <br />
                    <StaggerText text="SIP" delay={400} />{' '}
                    <span style={{ fontStyle: 'italic', color: 'var(--text-muted)', display: 'inline-block' }}>
                        <StaggerText text="in 60 Seconds" delay={500} />
                    </span>
                </h1>

                {/* Subheading */}
                <p style={{
                    fontSize: 'clamp(1rem, 2vw, 1.2rem)',
                    color: 'var(--text-muted)',
                    maxWidth: '520px',
                    lineHeight: 1.7,
                    marginBottom: '48px',
                    animation: 'word-in 0.6s 900ms ease both',
                    opacity: 0
                }}>
                    Answer 5 questions. Our AI scores 1,000+ mutual funds using the transparent
                    BLAST formula and returns your personalized top 10 — with honest crash data.
                </p>

                {/* CTA Row */}
                <div className="flex gap-4 items-center cta-row"
                    style={{ animation: 'word-in 0.6s 1100ms ease both', opacity: 0 }}>
                    <MagneticBtn className="btn-gold"
                        style={{ padding: '16px 40px', fontSize: '1.05rem' }}
                        onClick={() => navigate('/onboarding')}>
                        🚀 Find My Top Funds
                    </MagneticBtn>
                    <button className="btn-bracket" onClick={() => navigate('/tools')}
                        style={{ fontSize: '0.95rem', padding: '14px 24px' }}>
                        🧮 SIP Calculator
                    </button>
                </div>

                {/* Proof line */}
                <div className="flex items-center gap-4 mt-8 flex-wrap"
                    style={{ animation: 'word-in 0.5s 1300ms ease both', opacity: 0 }}>
                    {['No signup required', 'Live AMFI NAV data', 'Groq Llama 3.3 AI'].map((t, i) => (
                        <span key={t} className="flex items-center gap-2" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            <span style={{ color: 'var(--green)', fontSize: '0.7rem' }}>✦</span> {t}
                        </span>
                    ))}
                </div>
            </section>

            {/* ── Ticker ───────────────────────────────────────────────────────── */}
            <TickerStrip />

            {/* ── Metrics Section ──────────────────────────────────────────────── */}
            <section style={{ padding: 'clamp(60px,8vw,100px) clamp(16px,5vw,80px)', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>

                <div className="flex items-center gap-3 mb-12">
                    <span className="section-num">02 / Impact</span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)', maxWidth: '80px' }} />
                </div>

                <div className="metric-strip">
                    {[
                        { value: 1000, suffix: '+', label: 'Funds Analyzed', color: 'var(--blue)' },
                        { value: 4, suffix: '', label: 'Real Crash Events', color: 'var(--gold)' },
                        { value: 14.2, suffix: '%', label: 'Avg Historical CAGR', color: 'var(--green)' },
                        { value: 60, suffix: 's', label: 'To Your Personalized Results', color: 'var(--text)' },
                    ].map(({ value, suffix, label, color }) => (
                        <div key={label} className="metric-cell">
                            <div className="stat-counter" style={{ color }}>
                                <AnimatedNumber target={value} suffix={suffix} />
                            </div>
                            <div className="metric-label">{label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── Features Section ─────────────────────────────────────────────── */}
            <section style={{ padding: '0 clamp(16px,5vw,80px) clamp(60px,8vw,100px)', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>

                <div className="flex items-center gap-3 mb-4">
                    <span className="section-num">03 / Features</span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)', maxWidth: '80px' }} />
                </div>
                <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 400, marginBottom: '48px', lineHeight: 1.2 }}>
                    Everything Groww doesn't show you
                </h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '1px', background: 'var(--border)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
                    {[
                        { n: '01', icon: '💥', title: 'Market Crash Test', desc: "See exactly how each fund survived COVID-19, the 2008 GFC, the 2022 rate hike crash, and Demonetisation. Max drawdown, recovery gain, letter grade." },
                        { n: '02', icon: '🏆', title: 'BLAST Score Breakdown', desc: 'Transparent 40/30/20/10 formula. Quant Performance, Risk Stability, AI Quality, Cost Efficiency — documented and auditable.' },
                        { n: '03', icon: '⚖️', title: 'Fund vs Fund Radar', desc: 'Select up to 3 funds and compare them on 8 dimensions in a Recharts RadarChart. Full metrics table with best-value highlighting.' },
                        { n: '04', icon: '🧮', title: 'SIP Corpus Calculator', desc: 'Live sliders for amount, years, and return rate. Instant best/expected/worst corpus before you even onboard.' },
                        { n: '05', icon: '📈', title: '20-Year Corpus Projection', desc: 'Year-by-year area chart showing best, expected, and worst case corpus — based on your actual SIP amount.' },
                        { n: '06', icon: '🤖', title: 'AI Fund Explainer', desc: "Groq Llama 3.3 70B writes a plain-language take on each fund's strengths, weaknesses, and realistic expectations — no jargon." },
                    ].map(({ n, icon, title, desc }) => (
                        <div key={n} style={{
                            background: 'var(--bg-card)', padding: '32px 28px',
                            transition: 'background var(--transition)',
                            cursor: 'default'
                        }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(15,25,50,0.9)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}>
                            <div className="flex justify-between items-start mb-5">
                                <span style={{ fontSize: '1.8rem' }}>{icon}</span>
                                <span className="section-num">{n}</span>
                            </div>
                            <h3 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '10px' }}>{title}</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.65 }}>{desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── vs Competitors Table ─────────────────────────────────────────── */}
            <section style={{ padding: '0 clamp(16px,5vw,80px) clamp(60px,8vw,100px)', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>

                <div className="flex items-center gap-3 mb-4">
                    <span className="section-num">04 / Advantage</span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)', maxWidth: '80px' }} />
                </div>
                <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 400, marginBottom: '40px', lineHeight: 1.2 }}>
                    Objectively better
                </h2>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', minWidth: '540px' }}>
                        <thead>
                            <tr>
                                {['Feature', 'SIP Analyzer', 'Groww', 'ET Money'].map((h, i) => (
                                    <th key={h} style={{
                                        padding: '12px 16px', textAlign: i === 0 ? 'left' : 'center',
                                        borderBottom: '1px solid var(--border)',
                                        color: i === 1 ? 'var(--blue)' : 'var(--text-muted)',
                                        fontWeight: i === 1 ? 700 : 500,
                                        fontFamily: "'JetBrains Mono', monospace",
                                        fontSize: '0.78rem', letterSpacing: '0.05em'
                                    }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {[
                                ['Crash Survivability Score', '✅', '❌', '❌'],
                                ['Transparent Scoring Formula', '✅', '❌', '❌'],
                                ['AI Plain-Language Analysis', '✅', '❌', 'Partial'],
                                ['No Sponsored Fund Placements', '✅', '❌', '❌'],
                                ['Best / Worst / Expected Corpus', '✅', 'Partial', 'Partial'],
                                ['Fund vs Fund Radar Chart', '✅', '❌', '❌'],
                                ['Works Without Account', '✅', '❌', '❌'],
                            ].map(([feature, ...vals]) => (
                                <tr key={feature} style={{ borderBottom: '1px solid var(--border)' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                    <td style={{ padding: '13px 16px', color: 'var(--text-muted)' }}>{feature}</td>
                                    {vals.map((v, i) => (
                                        <td key={i} style={{
                                            padding: '13px 16px', textAlign: 'center',
                                            color: v === '✅' ? 'var(--green)' : v === '❌' ? 'var(--red)' : 'var(--text-muted)',
                                            fontWeight: i === 0 ? 700 : 400
                                        }}>{v}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Final CTA */}
                <div style={{ textAlign: 'center', marginTop: '64px' }}>
                    <h3 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(1.8rem,3.5vw,2.8rem)', marginBottom: '24px', fontWeight: 400 }}>
                        Ready to invest{' '}
                        <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>smarter?</span>
                    </h3>
                    <MagneticBtn className="btn-gold"
                        style={{ padding: '18px 48px', fontSize: '1.1rem' }}
                        onClick={() => navigate('/onboarding')}>
                        🚀 Find My Top Funds — Free
                    </MagneticBtn>
                </div>
            </section>

            {/* ── Footer ───────────────────────────────────────────────────────── */}
            <footer className="disclaimer">
                ⚠️ Not SEBI registered. For informational use only. Not financial advice.
                Consult a SEBI-registered investment advisor before investing.
            </footer>
        </div>
    )
}
