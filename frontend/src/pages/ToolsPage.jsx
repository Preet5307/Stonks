// ToolsPage.jsx — Standalone SIP Calculator + Fund Comparison
// Falls back to localStorage funds if navigated without router state

import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import SIPCalculator from '../components/SIPCalculator'
import FundComparison from '../components/FundComparison'
import FundSearch from '../components/FundSearch'
import Disclaimer from '../components/Disclaimer'
import { loadSavedFunds } from './Onboarding'

const TABS = ['🧮 SIP Calculator', '⚖️ Fund Comparison', '🔍 Fund Search']

export default function ToolsPage() {
    const { state } = useLocation()
    const navigate = useNavigate()
    const [tab, setTab] = useState(0)

    // Prefer router state (passed directly), fall back to localStorage
    const savedFunds = loadSavedFunds()
    const funds = state?.funds ?? savedFunds?.funds ?? []

    return (
        <div className="hero-bg min-h-screen flex flex-col">
            {/* Nav */}
            <nav className="nav-bar">
                <button onClick={() => navigate('/')} className="nav-logo">
                    SIP<span style={{ color: 'var(--violet)' }}>.</span>Analyzer
                </button>
                <div className="flex gap-2">
                    {TABS.map((t, i) => (
                        <button key={t} onClick={() => setTab(i)}
                            className={`tab-pill${tab === i ? ' active' : ''}`}>
                            {t}
                        </button>
                    ))}
                </div>
                <button className="btn-gold" style={{ padding: '7px 16px', fontSize: '0.82rem' }}
                    onClick={() => navigate('/onboarding')}>
                    🚀 Get My Top Funds
                </button>
            </nav>

            <main style={{ flex: 1 }}>
                {tab === 0 && <SIPCalculator />}
                {tab === 2 && <FundSearch />}
                {tab === 1 && (
                    funds.length > 0
                        ? <FundComparison funds={funds.map((f, i) => ({ ...f, rank: i + 1 }))} />
                        : (
                            <div style={{
                                display: 'flex', flexDirection: 'column', alignItems: 'center',
                                justifyContent: 'center', minHeight: '60vh', padding: '40px 16px', textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '3.5rem', marginBottom: '20px' }}>⚖️</div>
                                <h2 style={{
                                    fontFamily: "'Instrument Serif',serif", fontWeight: 400,
                                    fontSize: 'clamp(1.6rem,3vw,2.2rem)', marginBottom: '12px'
                                }}>
                                    No fund results yet
                                </h2>
                                <p style={{
                                    color: 'var(--text-muted)', maxWidth: '420px',
                                    fontSize: '0.9rem', lineHeight: 1.7, marginBottom: '8px'
                                }}>
                                    Fund comparison uses your personalised top‑10 list. Complete the quick 5‑question profile to generate your list — it only takes 60 seconds.
                                </p>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '28px' }}>
                                    💡 Tip: if you already have results, click <strong>SIP Calc</strong> from the Dashboard page — it carries your funds over automatically.
                                </p>
                                <div className="flex gap-3" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
                                    <button className="btn-gold" onClick={() => navigate('/onboarding')}>
                                        🚀 Find My Top Funds
                                    </button>
                                    <button className="btn-bracket" onClick={() => navigate('/dashboard')}>
                                        ← Back to Dashboard
                                    </button>
                                </div>
                            </div>
                        )
                )}
            </main>

            <Disclaimer />
        </div>
    )
}
