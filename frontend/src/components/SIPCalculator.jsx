// SIPCalculator.jsx — Pure frontend SIP corpus calculator with live sliders
import { useState, useMemo } from 'react'
import { loadSavedProfile } from '../pages/Onboarding'
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Legend
} from 'recharts'

function formatINR(value) {
    if (value >= 1e7) return `₹${(value / 1e7).toFixed(2)} Cr`
    if (value >= 1e5) return `₹${(value / 1e5).toFixed(1)} L`
    return `₹${Math.round(value).toLocaleString()}`
}

const PRESETS = [
    { label: '☕ Daily Coffee', amount: 100, note: '₹100/day = ₹3,000/mo' },
    { label: '🛵 Starter', amount: 1000, note: 'Most common first SIP' },
    { label: '💼 Working Pro', amount: 5000, note: 'Recommended for salaried' },
    { label: '🚀 Aggressive', amount: 25000, note: 'For high earners' },
]

export default function SIPCalculator() {
    // 💾 Load from saved profile if available
    const saved = loadSavedProfile()
    const [sip, setSip] = useState(saved?.sip_amount ?? 5000)
    const [years, setYears] = useState(saved?.horizon_years ?? 10)
    const [rate, setRate] = useState(12)
    const profileLoaded = !!(saved?.sip_amount || saved?.horizon_years)

    const stats = useMemo(() => {
        const n = years * 12
        const r = rate / 100 / 12
        const fv = r > 0 ? sip * (((1 + r) ** n - 1) / r) * (1 + r) : sip * n
        const invested = sip * n
        const gains = fv - invested
        const bestFV = (() => { const rb = (rate * 1.5) / 100 / 12; return sip * (((1 + rb) ** n - 1) / rb) * (1 + rb) })()
        const worstFV = (() => { const rw = Math.max(0.001, rate * 0.5) / 100 / 12; return sip * (((1 + rw) ** n - 1) / rw) * (1 + rw) })()
        return { fv, invested, gains, bestFV, worstFV }
    }, [sip, years, rate])

    const chartData = useMemo(() =>
        Array.from({ length: years }, (_, i) => {
            const n = (i + 1) * 12
            const r = rate / 100 / 12
            const rb = (rate * 1.5) / 100 / 12
            const rw = Math.max(0.001, rate * 0.5) / 100 / 12
            const fv = (rv) => rv > 0 ? sip * (((1 + rv) ** n - 1) / rv) * (1 + rv) : sip * n
            return {
                year: `Y${i + 1}`,
                Invested: Math.round(sip * n),
                Expected: Math.round(fv(r)),
                Best: Math.round(fv(rb)),
                Worst: Math.round(fv(rw)),
            }
        }),
        [sip, years, rate])

    return (
        <div style={{ padding: '32px 16px', maxWidth: '900px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontFamily: "'Instrument Serif',serif", fontWeight: 400, fontSize: 'clamp(1.8rem,3vw,2.5rem)' }}>
                    SIP <span className="gradient-text">Calculator</span>
                </h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '6px', fontSize: '0.88rem' }}>
                    Drag the sliders to see your wealth grow in real-time.
                </p>
            </div>

            {/* 💾 Profile-loaded banner */}
            {profileLoaded && (
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '10px 16px', marginBottom: '20px',
                    background: 'var(--violet-dim)', border: '1px solid var(--border-2)',
                    borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', color: 'var(--violet-l)'
                }}>
                    <span>💾</span>
                    <span>Pre-filled from your onboarding profile — SIP ₹{saved.sip_amount?.toLocaleString()}/mo, {saved.horizon_years} year horizon.</span>
                </div>
            )}

            <div className="flex gap-6" style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
                {/* Controls */}
                <div className="glass p-6" style={{ flex: '1 1 300px', minWidth: '280px' }}>
                    {/* Presets */}
                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
                            Quick Presets
                        </label>
                        <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                            {PRESETS.map(p => (
                                <button key={p.amount}
                                    onClick={() => setSip(p.amount)}
                                    className={`tab-pill${sip === p.amount ? ' active' : ''}`}>
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* SIP Amount */}
                    <SliderField
                        label="Monthly SIP"
                        value={sip}
                        min={500} max={100000} step={500}
                        display={`₹${sip.toLocaleString()}/mo`}
                        onChange={setSip}
                        color="var(--violet-l)"
                    />

                    {/* Years */}
                    <SliderField
                        label="Investment Period"
                        value={years}
                        min={1} max={40} step={1}
                        display={`${years} years`}
                        onChange={setYears}
                        color="var(--cyan)"
                    />

                    {/* Expected Return */}
                    <SliderField
                        label="Expected Annual Return"
                        value={rate}
                        min={4} max={30} step={0.5}
                        display={`${rate}% p.a.`}
                        onChange={setRate}
                        color="var(--green)"
                    />

                    {/* Total invested */}
                    <div style={{
                        marginTop: '20px', padding: '14px', borderRadius: '10px',
                        background: 'var(--violet-dim)', border: '1px solid var(--border)'
                    }}>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '2px' }}>Total Invested</div>
                        <div style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600, fontSize: '1.1rem', color: 'var(--text)' }}>{formatINR(stats.invested)}</div>
                    </div>
                </div>

                {/* Results */}
                <div style={{ flex: '1 1 340px', minWidth: '280px' }}>
                    {/* Corpus Cards */}
                    <div className="flex gap-3 mb-4" style={{ flexWrap: 'wrap' }}>
                        {[
                            ['Expected Corpus', stats.fv, 'var(--violet-l)'],
                            ['Best Case', stats.bestFV, 'var(--green)'],
                            ['Worst Case', stats.worstFV, 'var(--red)'],
                        ].map(([label, val, color]) => (
                            <div key={label} className="glass" style={{
                                flex: '1 1 110px', padding: '16px', textAlign: 'center',
                                border: `1px solid ${color}33`
                            }}>
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>{label}</div>
                                <div style={{ fontWeight: 800, color, fontSize: '1rem' }}>{formatINR(val)}</div>
                            </div>
                        ))}
                    </div>

                    {/* Wealth Gained callout */}
                    <div className="glass p-5 mb-4" style={{
                        border: '1px solid rgba(16,185,129,0.3)',
                        background: 'rgba(16,185,129,0.05)', textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Wealth Gained (Returns)</div>
                        <div className="gradient-text" style={{ fontWeight: 800, fontSize: '2rem', marginTop: '4px' }}>
                            {formatINR(stats.gains)}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                            on {formatINR(stats.invested)} invested
                        </div>
                    </div>

                    {/* Chart */}
                    <div className="glass p-4">
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '12px' }}>
                            Year-by-Year Growth
                        </div>
                        <ResponsiveContainer width="100%" height={200}>
                            <AreaChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                                <defs>
                                    {[['best', '#10b981'], ['exp', '#3b82f6'], ['worst', '#ef4444'], ['inv', '#64748b']].map(([id, c]) => (
                                        <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={c} stopOpacity={0.25} />
                                            <stop offset="95%" stopColor={c} stopOpacity={0} />
                                        </linearGradient>
                                    ))}
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(59,130,246,0.08)" />
                                <XAxis dataKey="year" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                <YAxis tickFormatter={v => v >= 1e7 ? `${(v / 1e7).toFixed(0)}Cr` : v >= 1e5 ? `${(v / 1e5).toFixed(0)}L` : v}
                                    tick={{ fill: '#94a3b8', fontSize: 10 }} width={48} />
                                <Tooltip formatter={(v) => formatINR(v)} labelStyle={{ color: 'var(--text)' }}
                                    contentStyle={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                                <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
                                <Area type="monotone" dataKey="Best" stroke="var(--green)" fill="url(#best)" strokeWidth={1.5} dot={false} />
                                <Area type="monotone" dataKey="Expected" stroke="var(--violet-l)" fill="url(#exp)" strokeWidth={2} dot={false} />
                                <Area type="monotone" dataKey="Worst" stroke="var(--red)" fill="url(#worst)" strokeWidth={1.5} dot={false} />
                                <Area type="monotone" dataKey="Invested" stroke="var(--text-muted)" fill="url(#inv)" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '24px' }}>
                ⚠️ Returns are based on assumed rates, not guaranteed. Past performance ≠ future results.
            </p>
        </div>
    )
}

function SliderField({ label, value, min, max, step, display, onChange, color }) {
    const pct = ((value - min) / (max - min)) * 100
    return (
        <div style={{ marginBottom: '20px' }}>
            <div className="flex justify-between" style={{ marginBottom: '8px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{label}</label>
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color }}>{display}</span>
            </div>
            <div style={{ position: 'relative', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '999px' }}>
                <div style={{
                    position: 'absolute', left: 0, top: 0, height: '100%', width: `${pct}%`,
                    background: color, borderRadius: '999px', transition: 'width 0.1s'
                }} />
            </div>
            <input type="range" min={min} max={max} step={step} value={value}
                onChange={e => onChange(Number(e.target.value))}
                style={{ width: '100%', marginTop: '4px', accentColor: color, cursor: 'pointer' }} />
        </div>
    )
}
