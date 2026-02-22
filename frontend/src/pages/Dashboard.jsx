import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import FundCard from '../components/FundCard'
import PredictionChart from '../components/PredictionChart'
import ChatBot from '../components/ChatBot'
import Disclaimer from '../components/Disclaimer'
import CrashTest from '../components/CrashTest'
import FundComparison from '../components/FundComparison'
import { loadSavedFunds, loadSavedProfile } from './Onboarding'

const TABS = ['🏆 Results', '⚖️ Compare', '💥 Crash Test', '📊 Prediction']

export default function Dashboard() {
    const { state } = useLocation()
    const navigate = useNavigate()
    const [selected, setSelected] = useState(null)
    const [tab, setTab] = useState(0)
    const [visibleCount, setVisibleCount] = useState(10)

    // Fall back to localStorage if state was lost (page refresh, direct link, etc.)
    const savedFunds = loadSavedFunds()
    const savedProfile = loadSavedProfile()

    const funds = state?.funds ?? savedFunds?.funds ?? []
    const profile = state?.profile ?? savedProfile ?? {}
    const disclaimer = state?.disclaimer ?? savedFunds?.disclaimer ?? ''

    if (!funds.length) {
        return (
            <div className="hero-bg min-h-screen flex items-center justify-center">
                <div className="glass p-10 text-center" style={{ maxWidth: '400px' }}>
                    <p style={{ fontSize: '1.1rem', marginBottom: '16px' }}>No fund data found.</p>
                    <button className="btn-gold" onClick={() => navigate('/onboarding')}>← Retry Onboarding</button>
                </div>
            </div>
        )
    }

    const topFund = funds[0]
    const selectedFund = selected ?? topFund
    // Add rank field for FundComparison
    const fundsWithRank = funds.map((f, i) => ({ ...f, rank: i + 1 }))

    return (
        <div className="hero-bg min-h-screen flex flex-col">
            {/* ── Nav ─────────────────────────────────────────────────────── */}
            <nav className="nav-bar">
                <button onClick={() => navigate('/')} className="nav-logo">
                    SIP<span style={{ color: 'var(--violet)' }}>.</span>Analyzer
                </button>

                {/* Tabs */}
                <div className="flex gap-1" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
                    {TABS.map((t, i) => (
                        <button key={t} onClick={() => setTab(i)}
                            className={`tab-pill${tab === i ? ' active' : ''}`}>
                            {t}
                        </button>
                    ))}
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <button onClick={() => navigate('/tools', { state: { funds } })} className="btn-bracket"
                        style={{ fontSize: '0.82rem', padding: '7px 14px' }}>
                        🧮 SIP Calc
                    </button>
                    <button className="btn-primary"
                        style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                        onClick={() => navigate('/onboarding')}>
                        ✏️ Redo
                    </button>
                </div>
            </nav>

            {/* ── Profile Strip ──────────────────────────────────────────── */}
            <div style={{
                padding: '10px 24px', background: 'rgba(10,7,25,0.7)',
                borderBottom: '1px solid var(--border)',
                display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap'
            }}>
                {[
                    ['Age', profile.age + 'y'],
                    ['SIP', `₹${profile.sip_amount?.toLocaleString()}/mo`],
                    ['Goal', profile.goal],
                    ['Risk', profile.risk_tolerance],
                    ['Horizon', profile.horizon_years + ' yrs'],
                ].map(([k, v]) => (
                    <span key={k} style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <span style={{ color: 'var(--text)', fontWeight: 600 }}>{k}:</span> {v}
                    </span>
                ))}
                <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {funds.length} funds analyzed
                </span>
            </div>

            {/* ── Main Content ──────────────────────────────────────────────────── */}
            <main style={{ flex: 1, padding: '24px 16px', maxWidth: '1280px', margin: '0 auto', width: '100%' }}>

                {/* ══ TAB 0: Results ══ */}
                {tab === 0 && (
                    <>
                        <h1 style={{ fontFamily: "'Instrument Serif', serif", fontWeight: 400, fontSize: 'clamp(1.6rem,3vw,2.2rem)', marginBottom: '4px' }}>
                            Your Top <span className="gradient-text">{funds.length} Analyzed Funds</span>
                        </h1>
                        <p style={{ color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.75rem', letterSpacing: '0.1em', marginBottom: '4px', textTransform: 'uppercase' }}>
                            Ranked by BLAST Score · Click any fund for details
                        </p>
                        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
                            🤖 <span style={{ color: 'var(--violet-l)' }}>Ranks 1–15</span> — full Groq AI analysis &nbsp;·&nbsp;
                            📊 <span style={{ color: 'var(--text-2)' }}>Ranks 16–50</span> — heuristic analysis + trend data
                        </p>

                        <div className="flex gap-6 dashboard-split" style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
                            {/* Fund List — paginated */}
                            <div style={{ flex: '1 1 360px', minWidth: '280px' }}>
                                <div className="flex flex-col gap-3"
                                    style={{ maxHeight: 'none', overflowY: 'visible' }}>
                                    {fundsWithRank.slice(0, visibleCount).map((fund, i) => (
                                        <FundCard key={fund.scheme_code} fund={fund} rank={i + 1}
                                            isSelected={selectedFund?.scheme_code === fund.scheme_code}
                                            onClick={() => { setSelected(fund); setTab(0) }} />
                                    ))}
                                </div>

                                {/* Show More */}
                                {visibleCount < fundsWithRank.length && (
                                    <button
                                        onClick={() => setVisibleCount(c => Math.min(c + 10, fundsWithRank.length))}
                                        className="btn-bracket"
                                        style={{ width: '100%', marginTop: '12px', fontSize: '0.82rem', padding: '10px' }}>
                                        Show {Math.min(10, fundsWithRank.length - visibleCount)} more
                                        &nbsp;↓&nbsp;
                                        <span style={{ color: 'var(--text-dim)', fontSize: '0.72rem' }}>
                                            ({visibleCount}/{fundsWithRank.length} shown)
                                        </span>
                                    </button>
                                )}
                                {visibleCount >= fundsWithRank.length && fundsWithRank.length > 10 && (
                                    <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '10px' }}>
                                        ✓ All {fundsWithRank.length} funds shown
                                    </p>
                                )}
                            </div>

                            {/* Detail Panel */}
                            <div style={{ flex: '1 1 360px', minWidth: '280px' }}>
                                {/* BLAST Breakdown */}
                                <div className="glass p-6 mb-4">
                                    <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '16px' }}>
                                        📊 BLAST Score — {selectedFund.scheme_name.slice(0, 38)}
                                    </h3>
                                    {[
                                        ['Quant Performance', selectedFund.quant_score, 'var(--violet-l)', '40%'],
                                        ['Risk Stability', selectedFund.risk_score, 'var(--green)', '30%'],
                                        ['AI Quality', selectedFund.ai_quality_score, 'var(--cyan)', '20%'],
                                        ['Cost Efficiency', selectedFund.cost_score, 'var(--cta)', '10%'],
                                    ].map(([label, score, color, weight]) => (
                                        <div key={label} style={{ marginBottom: '12px' }}>
                                            <div className="flex justify-between" style={{ fontSize: '0.82rem', marginBottom: '4px' }}>
                                                <span style={{ color: 'var(--text-2)' }}>{label} <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>({weight})</span></span>
                                                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600, color }}>{score?.toFixed(1)}/10</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div style={{ height: '100%', background: color, borderRadius: '999px', transition: 'width 0.9s cubic-bezier(0.4,0,0.2,1)', width: `${(score / 10) * 100}%` }} />
                                            </div>
                                        </div>
                                    ))}
                                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px', marginTop: '4px', display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-2)' }}>Final Score</span>
                                        <span className="gradient-text" style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, fontSize: '1.3rem' }}>
                                            {selectedFund.final_score?.toFixed(1)}/10
                                        </span>
                                    </div>
                                </div>

                                {/* Corpus Cards */}
                                <div className="glass p-5 mb-4">
                                    <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '12px' }}>
                                        💰 Predicted Corpus ({profile.horizon_years}Y)
                                    </h3>
                                    <div className="flex gap-3" style={{ flexWrap: 'wrap' }}>
                                        {[
                                            ['Best', selectedFund.best_case_value, 'var(--green)'],
                                            ['Expected', selectedFund.future_predicted_value, 'var(--violet-l)'],
                                            ['Worst', selectedFund.worst_case_value, 'var(--red)'],
                                        ].map(([label, val, color]) => {
                                            const disp = val >= 1e7 ? `₹${(val / 1e7).toFixed(2)}Cr` : val >= 1e5 ? `₹${(val / 1e5).toFixed(1)}L` : `₹${val?.toLocaleString()}`
                                            return (
                                                <div key={label} className="glass" style={{ flex: 1, minWidth: '90px', padding: '12px', textAlign: 'center', border: `1px solid ${color}33` }}>
                                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '3px' }}>{label}</div>
                                                    <div style={{ fontWeight: 700, color, fontSize: '0.9rem' }}>{disp}</div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                    <div style={{ marginTop: '10px', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                                        Goal Achievement: <strong style={{ color: 'var(--green)', fontFamily: "'JetBrains Mono',monospace" }}>
                                            {(selectedFund.goal_achievement_probability * 100).toFixed(0)}%
                                        </strong>
                                    </div>
                                </div>

                                {/* AI Explanation */}
                                {selectedFund.ai_explanation && (
                                    <div className="glass p-5 mb-4">
                                        <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '10px' }}>🤖 AI Analysis</h3>
                                        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '12px' }}>
                                            {selectedFund.ai_explanation.summary}
                                        </p>
                                        <div className="flex gap-3" style={{ flexWrap: 'wrap' }}>
                                            <div style={{ flex: 1, minWidth: '140px' }}>
                                                <div style={{ fontWeight: 600, fontSize: '0.78rem', color: '#10b981', marginBottom: '6px' }}>✅ Strengths</div>
                                                {selectedFund.ai_explanation.strengths?.map((s, i) =>
                                                    <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '3px' }}>• {s}</p>
                                                )}
                                            </div>
                                            <div style={{ flex: 1, minWidth: '140px' }}>
                                                <div style={{ fontWeight: 600, fontSize: '0.78rem', color: '#ef4444', marginBottom: '6px' }}>⚠️ Watch Out</div>
                                                {selectedFund.ai_explanation.weaknesses?.map((w, i) =>
                                                    <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '3px' }}>• {w}</p>
                                                )}
                                            </div>
                                        </div>
                                        <div style={{ marginTop: '12px', padding: '10px 12px', background: 'var(--violet-dim)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.8rem', color: 'var(--text-2)', lineHeight: 1.5 }}>
                                            💡 {selectedFund.ai_explanation.realistic_expectation}
                                        </div>
                                    </div>
                                )}

                                {/* Crash Test inline (per selected fund) */}
                                <CrashTest schemeCode={selectedFund.scheme_code} schemeName={selectedFund.scheme_name} />

                                {/* Quick action */}
                                <button className="btn-primary" style={{ width: '100%', marginTop: '16px' }}
                                    onClick={() => setTab(3)}>
                                    📈 View Detailed Prediction Chart →
                                </button>
                            </div>
                        </div>
                    </>
                )}

                {/* ══ TAB 1: Compare ══ */}
                {tab === 1 && (
                    <FundComparison funds={fundsWithRank} />
                )}

                {/* ══ TAB 2: Crash Test (All Top 3) ══ */}
                {tab === 2 && (
                    <div style={{ maxWidth: '860px', margin: '0 auto' }}>
                        <h1 style={{ fontFamily: "'Instrument Serif',serif", fontWeight: 400, fontSize: 'clamp(1.6rem,3vw,2.2rem)', marginBottom: '4px' }}>
                            💥 Crash Test — <span className="gradient-text">Market Resilience</span>
                        </h1>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.88rem' }}>
                            See how your top funds held up during real market crashes. This is what Groww & ET Money don't show you.
                        </p>
                        {fundsWithRank.slice(0, 3).map((f, i) => (
                            <div key={f.scheme_code} style={{ marginBottom: '20px' }}>
                                <div style={{ fontWeight: 600, fontFamily: "'JetBrains Mono',monospace", fontSize: '0.82rem', color: 'var(--cyan)', marginBottom: '4px', letterSpacing: '0.05em' }}>
                                    #{i + 1} — {f.scheme_name.slice(0, 50)}
                                </div>
                                <CrashTest schemeCode={f.scheme_code} schemeName={f.scheme_name} />
                            </div>
                        ))}
                    </div>
                )}

                {/* ══ TAB 3: Prediction Chart ══ */}
                {tab === 3 && (
                    <div style={{ maxWidth: '860px', margin: '0 auto' }}>
                        <h1 style={{ fontFamily: "'Instrument Serif',serif", fontWeight: 400, fontSize: 'clamp(1.6rem,3vw,2.2rem)', marginBottom: '4px' }}>
                            📈 Corpus <span className="gradient-text">Prediction</span>
                        </h1>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.88rem' }}>
                            Select a fund below to see its year-by-year corpus projection.
                        </p>
                        {/* Fund selector */}
                        <div className="flex gap-2 mb-6" style={{ flexWrap: 'wrap' }}>
                            {fundsWithRank.slice(0, 5).map(f => (
                                <button key={f.scheme_code}
                                    onClick={() => setSelected(f)}
                                    className={`tab-pill${selectedFund.scheme_code === f.scheme_code ? ' active' : ''}`}>
                                    #{f.rank} {f.scheme_name.split(' ').slice(0, 3).join(' ')}
                                </button>
                            ))}
                        </div>
                        <PredictionChart fund={selectedFund} profile={profile} />
                        <div className="glass p-5 mt-4">
                            <div className="flex gap-8" style={{ flexWrap: 'wrap' }}>
                                {[
                                    ['Annual CAGR', `${selectedFund.annual_returns_pct?.toFixed(1)}%`],
                                    ['Best Case', selectedFund.best_case_value >= 1e7 ? `₹${(selectedFund.best_case_value / 1e7).toFixed(2)}Cr` : `₹${(selectedFund.best_case_value / 1e5).toFixed(1)}L`],
                                    ['Expected', selectedFund.future_predicted_value >= 1e7 ? `₹${(selectedFund.future_predicted_value / 1e7).toFixed(2)}Cr` : `₹${(selectedFund.future_predicted_value / 1e5).toFixed(1)}L`],
                                    ['Worst Case', selectedFund.worst_case_value >= 1e7 ? `₹${(selectedFund.worst_case_value / 1e7).toFixed(2)}Cr` : `₹${(selectedFund.worst_case_value / 1e5).toFixed(1)}L`],
                                    ['Goal Prob', `${(selectedFund.goal_achievement_probability * 100).toFixed(0)}%`],
                                ].map(([k, v]) => (
                                    <div key={k}>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{k}</div>
                                        <div style={{ fontWeight: 700, fontSize: '1rem' }}>{v}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* Floating Chat */}
            <ChatBot profile={profile} topFund={topFund} />
            <Disclaimer text={disclaimer} />
        </div>
    )
}
