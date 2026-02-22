// CrashTest.jsx — Market crash performance visualization for a given fund

import { useState, useEffect } from 'react'
import axios from 'axios'

export default function CrashTest({ schemeCode, schemeName }) {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        if (!schemeCode) return
        setLoading(true)
        setError('')
        axios.get(`/api/funds/${schemeCode}/crash-test`)
            .then(r => { setData(r.data); setLoading(false) })
            .catch(() => { setError('Could not load crash data for this fund.'); setLoading(false) })
    }, [schemeCode])

    if (!schemeCode) return null

    return (
        <div className="glass p-6 mt-4">
            <h3 style={{ fontWeight: 800, fontSize: '1.05rem', marginBottom: '4px' }}>
                💥 Crash Test — Market Resilience
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
                How did <strong>{schemeName?.split(' ').slice(0, 4).join(' ')}</strong> perform during real market crashes?
            </p>

            {loading && (
                <div className="flex items-center gap-3" style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> Loading crash data...
                </div>
            )}

            {error && <p style={{ color: 'var(--red)', fontSize: '0.85rem' }}>{error}</p>}

            {data && (
                <>
                    {/* Overall Grade */}
                    <div className="flex items-center gap-4 mb-5 p-4 glass" style={{ border: '1px solid rgba(59,130,246,0.2)', borderRadius: '10px' }}>
                        <div style={{
                            width: 56, height: 56, borderRadius: '12px', flexShrink: 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '1.8rem', fontWeight: 900,
                            background: data.overall_crash_grade === 'A' ? 'rgba(16,185,129,0.15)' :
                                data.overall_crash_grade === 'B' ? 'rgba(245,158,11,0.15)' :
                                    data.overall_crash_grade === 'C' ? 'rgba(249,115,22,0.15)' : 'rgba(239,68,68,0.15)',
                            color: data.overall_crash_grade === 'A' ? '#10b981' :
                                data.overall_crash_grade === 'B' ? '#f59e0b' :
                                    data.overall_crash_grade === 'C' ? '#f97316' : '#ef4444'
                        }}>
                            {data.overall_crash_grade}
                        </div>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Overall Crash Resilience Grade</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                                {data.overall_crash_grade === 'A' ? '🟢 Excellent — This fund held up very well during crashes' :
                                    data.overall_crash_grade === 'B' ? '🟡 Good — Reasonable resilience, within acceptable range' :
                                        data.overall_crash_grade === 'C' ? '🟠 Average — Fell significantly but recovered' :
                                            '🔴 Weak — Heavy losses during downturns; high-risk fund'}
                            </div>
                        </div>
                    </div>

                    {/* Individual Crashes */}
                    <div className="flex flex-col gap-3">
                        {data.crash_results.map(crash => (
                            <div key={crash.id} style={{
                                padding: '14px 16px', borderRadius: '10px',
                                border: `1px solid ${crash.crash_color}33`,
                                background: `${crash.crash_color}08`
                            }}>
                                <div className="flex justify-between items-start" style={{ flexWrap: 'wrap', gap: '8px' }}>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                                            {crash.emoji} {crash.label}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                                            {crash.desc}
                                        </div>
                                    </div>
                                    <span style={{
                                        padding: '3px 10px', borderRadius: '20px', fontWeight: 700,
                                        fontSize: '0.78rem', background: `${crash.crash_color}20`,
                                        color: crash.crash_color, border: `1px solid ${crash.crash_color}40`
                                    }}>
                                        {crash.crash_label}
                                    </span>
                                </div>

                                {crash.fund_had_data ? (
                                    <div className="flex gap-6 mt-3" style={{ flexWrap: 'wrap' }}>
                                        <Stat label="Max Drawdown" value={`${crash.drawdown_pct?.toFixed(1)}%`} color={crash.crash_color} />
                                        {crash.recovery_return_pct !== null && (
                                            <Stat label="Recovery Gain" value={`+${crash.recovery_return_pct?.toFixed(1)}%`} color="#10b981" />
                                        )}
                                    </div>
                                ) : (
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                                        Fund didn't exist during this crash period.
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '14px' }}>
                        ⚠️ Past crash behavior does not predict future performance. All investments carry market risk.
                    </p>
                </>
            )}
        </div>
    )
}

function Stat({ label, value, color }) {
    return (
        <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{label}</div>
            <div style={{ fontWeight: 700, color, fontSize: '1rem' }}>{value}</div>
        </div>
    )
}
