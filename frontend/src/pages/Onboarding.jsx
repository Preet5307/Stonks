// Onboarding.jsx — Redesigned with new design system
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getTopFunds } from '../api/sipApi'

// ── localStorage helpers ────────────────────────────────────────────────────
const PROFILE_KEY = 'sip_profile'
const FUNDS_KEY = 'sip_funds'

export const loadSavedProfile = () => {
    try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null') } catch { return null }
}
export const loadSavedFunds = () => {
    try { return JSON.parse(localStorage.getItem(FUNDS_KEY) || 'null') } catch { return null }
}
const saveProfile = (profile) => {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)) } catch { }
}
const saveFunds = (funds, disclaimer) => {
    try { localStorage.setItem(FUNDS_KEY, JSON.stringify({ funds, disclaimer })) } catch { }
}

const STEPS = [
    {
        id: 'age',
        num: '01',
        question: "How old are you?",
        sub: "Helps us align funds with your investment timeline.",
        type: 'number', min: 18, max: 75, placeholder: "e.g. 28"
    },
    {
        id: 'sip_amount',
        num: '02',
        question: "Monthly SIP amount (₹)",
        sub: "Even ₹500/mo compounds into life-changing wealth over 20 years.",
        type: 'number', min: 500, placeholder: "e.g. 5000"
    },
    {
        id: 'goal',
        num: '03',
        question: "What's your primary goal?",
        sub: "This shapes which fund categories we prioritize exclusively for you.",
        type: 'select',
        options: [
            { value: 'retirement', label: '🏖️ Retirement / Long-term wealth' },
            { value: 'house', label: '🏠 Buying a house' },
            { value: 'education', label: "🎓 Child's education" },
            { value: 'wealth', label: '💰 General wealth creation' },
            { value: 'tax_saving', label: '🧾 Tax saving (ELSS only)' },
        ]
    },
    {
        id: 'risk_tolerance',
        num: '04',
        question: "Risk comfort level?",
        sub: "How would you feel if your investments dropped 20% temporarily?",
        type: 'select',
        options: [
            { value: 'conservative', label: '🛡️ Conservative — Stability over returns' },
            { value: 'moderate', label: '⚖️ Moderate — Some ups and downs are fine' },
            { value: 'aggressive', label: '🚀 Aggressive — Maximum growth, I can wait' },
        ]
    },
    {
        id: 'horizon_years',
        num: '05',
        question: "Investment horizon (years)",
        sub: "Longer = better compounding. Be honest with yourself.",
        type: 'number', min: 1, max: 40, placeholder: "e.g. 20"
    },
]

export default function Onboarding() {
    const navigate = useNavigate()

    // Pre-fill from localStorage if profile was previously saved
    const saved = loadSavedProfile()
    const [step, setStep] = useState(0)
    const [answers, setAnswers] = useState(() => {
        if (!saved) return {}
        return {
            age: saved.age,
            sip_amount: saved.sip_amount,
            goal: saved.goal,
            risk_tolerance: saved.risk_tolerance,
            horizon_years: saved.horizon_years,
        }
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const current = STEPS[step]
    const value = answers[current.id] ?? ''
    const progress = ((step) / STEPS.length) * 100

    const handleNext = async () => {
        if (!value) return
        const updated = { ...answers, [current.id]: current.type === 'number' ? Number(value) : value }
        setAnswers(updated)

        if (step < STEPS.length - 1) { setStep(s => s + 1); return }

        setLoading(true); setError('')
        try {
            const profile = { ...updated, income_stability: 'stable', has_emergency_fund: true }
            // 💾 Persist profile + funds to localStorage
            saveProfile(profile)
            const data = await getTopFunds(profile)
            saveFunds(data.funds, data.disclaimer)
            navigate('/dashboard', { state: { funds: data.funds, profile: data.user_profile, disclaimer: data.disclaimer } })
        } catch (e) {
            setError('Connection failed. Make sure the backend is running on port 8000.')
            setLoading(false)
        }
    }

    return (
        <div className="hero-bg min-h-screen flex flex-col">

            {/* Nav */}
            <nav className="nav-bar">
                <button className="nav-logo" onClick={() => navigate('/')}>
                    SIP<span style={{ color: 'var(--violet)' }}>.</span>Analyzer
                </button>
                <span className="section-num">{current.num} / 05 — {current.id.replace('_', ' ')}</span>
            </nav>

            {/* Progress line */}
            <div className="progress-bar" style={{ borderRadius: 0, height: '2px' }}>
                <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>

            {/* Card */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
                <div style={{ width: '100%', maxWidth: '520px' }}>

                    {/* Step counter */}
                    <div className="flex items-center gap-3 mb-8">
                        <span style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '3.5rem',
                            fontWeight: 600,
                            color: 'var(--text-dim)',
                            lineHeight: 1
                        }}>{current.num}</span>
                        <div style={{ height: '1px', background: 'var(--border)', flex: 1 }} />
                        <span className="section-num">{step + 1} of {STEPS.length}</span>
                    </div>

                    {/* Question */}
                    <h2 style={{
                        fontFamily: "'Instrument Serif', serif",
                        fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
                        fontWeight: 400,
                        lineHeight: 1.2,
                        marginBottom: '10px',
                        letterSpacing: '-0.01em'
                    }}>
                        {current.question}
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '32px' }}>
                        {current.sub}
                    </p>

                    {/* Input */}
                    {current.type === 'select' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {current.options.map(o => (
                                <button key={o.value}
                                    onClick={() => setAnswers(a => ({ ...a, [current.id]: o.value }))}
                                    style={{
                                        width: '100%', padding: '14px 18px', textAlign: 'left',
                                        background: value === o.value ? 'var(--blue-dim)' : 'rgba(14,22,40,0.6)',
                                        border: `1px solid ${value === o.value ? 'var(--blue)' : 'var(--border)'}`,
                                        borderRadius: '8px',
                                        color: value === o.value ? 'var(--text)' : 'var(--text-muted)',
                                        fontSize: '0.92rem', cursor: 'pointer',
                                        transition: 'all var(--transition)',
                                        fontFamily: "'DM Sans', sans-serif",
                                        fontWeight: value === o.value ? 600 : 400,
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                                    }}>
                                    {o.label}
                                    {value === o.value && <span style={{ color: 'var(--blue)', fontSize: '0.8rem' }}>✦</span>}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <input
                            className="form-input"
                            type="number"
                            min={current.min}
                            max={current.max}
                            placeholder={current.placeholder}
                            value={value}
                            onChange={e => setAnswers(a => ({ ...a, [current.id]: e.target.value }))}
                            onKeyDown={e => e.key === 'Enter' && value && handleNext()}
                            style={{ fontSize: '1.4rem', padding: '18px 20px', fontFamily: "'JetBrains Mono', monospace" }}
                            autoFocus
                        />
                    )}

                    {error && (
                        <p style={{ color: 'var(--red)', fontSize: '0.85rem', marginTop: '12px' }}>⚠️ {error}</p>
                    )}

                    {/* Buttons */}
                    <div className="flex gap-3 mt-8">
                        {step > 0 && (
                            <button onClick={() => setStep(s => s - 1)}
                                className="btn-primary"
                                style={{ background: 'transparent', border: '1px solid var(--border)', flex: 1 }}>
                                ← Back
                            </button>
                        )}
                        <button className="btn-gold" style={{ flex: 2 }} onClick={handleNext}
                            disabled={!value || loading}>
                            {loading
                                ? <span className="flex items-center justify-center gap-2">
                                    <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> Analyzing 1,000+ funds…
                                </span>
                                : step === STEPS.length - 1 ? '🔍 Find My Top Funds' : 'Continue →'
                            }
                        </button>
                    </div>

                    {/* Loading hint */}
                    {loading && (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', textAlign: 'center', marginTop: '16px' }}>
                            🤖 Groq Llama is analyzing funds and writing AI explanations… ~30–60s
                        </p>
                    )}
                </div>
            </div>

            <footer className="disclaimer">
                ⚠️ Not SEBI registered. For informational use only.
            </footer>
        </div>
    )
}
