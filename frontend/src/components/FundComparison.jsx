// FundComparison.jsx — Side-by-side fund comparison page/component

import { useState } from 'react'
import {
    RadarChart, Radar, PolarGrid, PolarAngleAxis,
    ResponsiveContainer, Tooltip, Legend
} from 'recharts'

const METRICS = [
    { key: 'final_score', label: 'BLAST Score', max: 10 },
    { key: 'quant_score', label: 'Quant', max: 10 },
    { key: 'risk_score', label: 'Risk Stability', max: 10 },
    { key: 'ai_quality_score', label: 'AI Quality', max: 10 },
    { key: 'cost_score', label: 'Cost', max: 10 },
    { key: 'annual_returns_pct', label: 'CAGR %', max: 30 },
    { key: 'stability_score', label: 'Stability', max: 10 },
    { key: 'goal_achievement_probability', label: 'Goal Prob', max: 1, pct: true },
]

const COLORS = ['#3b82f6', '#f59e0b', '#10b981']

const riskColor = { Low: '#10b981', Moderate: '#f59e0b', High: '#ef4444' }

function formatINR(v) {
    if (!v) return '—'
    if (v >= 1e7) return `₹${(v / 1e7).toFixed(2)}Cr`
    if (v >= 1e5) return `₹${(v / 1e5).toFixed(1)}L`
    return `₹${v.toLocaleString()}`
}

export default function FundComparison({ funds = [] }) {
    const [selected, setSelected] = useState(
        funds.slice(0, 3).map(f => f.scheme_code)
    )

    const toggleFund = (code) => {
        if (selected.includes(code)) {
            if (selected.length > 1) setSelected(s => s.filter(c => c !== code))
        } else {
            if (selected.length < 3) setSelected(s => [...s, code])
        }
    }

    const compared = funds.filter(f => selected.includes(f.scheme_code))

    // Build radar data
    const radarData = METRICS.map(m => {
        const row = { metric: m.label }
        compared.forEach(f => {
            let val = f[m.key] ?? 0
            if (m.pct) val = val * 10       // normalize 0–1 to 0–10
            row[f.scheme_code] = Number(((val / m.max) * 10).toFixed(1))
        })
        return row
    })

    if (!funds.length) return (
        <div className="glass p-8 text-center" style={{ color: 'var(--text-muted)' }}>
            Complete onboarding first to compare funds.
        </div>
    )

    return (
        <div style={{ padding: '32px 16px', maxWidth: '1100px', margin: '0 auto' }}>
            <h1 style={{ fontWeight: 800, fontSize: '2rem', marginBottom: '6px' }}>
                ⚖️ Fund <span className="gradient-text">Comparison</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '28px' }}>
                Select up to 3 funds to compare side-by-side.
            </p>

            {/* Fund Selector */}
            <div className="glass p-4 mb-6">
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
                    Pick funds to compare ({selected.length}/3 selected):
                </div>
                <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                    {funds.map(f => {
                        const isOn = selected.includes(f.scheme_code)
                        return (
                            <button key={f.scheme_code} onClick={() => toggleFund(f.scheme_code)}
                                style={{
                                    padding: '6px 12px', borderRadius: '8px', fontSize: '0.78rem',
                                    border: isOn ? '1px solid #3b82f6' : '1px solid var(--glass-border)',
                                    background: isOn ? 'rgba(59,130,246,0.15)' : 'transparent',
                                    color: isOn ? '#60a5fa' : 'var(--text-muted)', cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}>
                                #{f.rank} {f.scheme_name.split(' ').slice(0, 3).join(' ')}
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Radar Chart */}
            {compared.length > 1 && (
                <div className="glass p-6 mb-6">
                    <div style={{ fontWeight: 700, marginBottom: '12px' }}>Radar Comparison</div>
                    <ResponsiveContainer width="100%" height={280}>
                        <RadarChart data={radarData}>
                            <PolarGrid stroke="rgba(59,130,246,0.15)" />
                            <PolarAngleAxis dataKey="metric" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                            {compared.map((f, i) => (
                                <Radar key={f.scheme_code} name={f.scheme_name.split(' ').slice(0, 3).join(' ')}
                                    dataKey={f.scheme_code} stroke={COLORS[i]} fill={COLORS[i]}
                                    fillOpacity={0.12} strokeWidth={2} />
                            ))}
                            <Tooltip contentStyle={{ background: 'var(--navy-card)', border: '1px solid var(--glass-border)', borderRadius: '8px', fontSize: '0.82rem' }} />
                            <Legend wrapperStyle={{ fontSize: '0.8rem' }} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Comparison Table */}
            <div className="glass" style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                            <th style={{ padding: '14px 16px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, width: '170px' }}>
                                Metric
                            </th>
                            {compared.map((f, i) => (
                                <th key={f.scheme_code} style={{ padding: '14px 16px', textAlign: 'center', color: COLORS[i], fontWeight: 700 }}>
                                    #{f.rank} {f.scheme_name.split(' ').slice(0, 3).join(' ')}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {[
                            { label: '🏆 BLAST Score', key: 'final_score', fmt: v => `${v?.toFixed(1)}/10` },
                            { label: '📈 Annual CAGR', key: 'annual_returns_pct', fmt: v => `${v?.toFixed(1)}%` },
                            { label: '🛡️ Risk Level', key: 'risk_label', fmt: v => v, isRisk: true },
                            { label: '⚡ Quant Score', key: 'quant_score', fmt: v => `${v?.toFixed(1)}/10` },
                            { label: '🎯 Risk Score', key: 'risk_score', fmt: v => `${v?.toFixed(1)}/10` },
                            { label: '🤖 AI Score', key: 'ai_quality_score', fmt: v => `${v?.toFixed(1)}/10` },
                            { label: '💸 Cost Score', key: 'cost_score', fmt: v => `${v?.toFixed(1)}/10` },
                            { label: '📊 Stability', key: 'stability_score', fmt: v => `${v?.toFixed(1)}/10` },
                            { label: '🎯 Goal Probability', key: 'goal_achievement_probability', fmt: v => `${(v * 100).toFixed(0)}%` },
                            { label: '💰 Expected Corpus', key: 'future_predicted_value', fmt: formatINR },
                            { label: '🚀 Best Case', key: 'best_case_value', fmt: formatINR },
                            { label: '⚠️ Worst Case', key: 'worst_case_value', fmt: formatINR },
                            { label: '📦 Volatility Tier', key: 'volatility_tier', fmt: v => v },
                        ].map((row, ri) => {
                            // Find best value (for highlighting)
                            const vals = compared.map(f => f[row.key])
                            const numVals = vals.map(Number).filter(v => !isNaN(v))
                            const best = numVals.length ? Math.max(...numVals) : null

                            return (
                                <tr key={row.key} style={{ borderBottom: '1px solid rgba(59,130,246,0.06)', background: ri % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent' }}>
                                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 500 }}>{row.label}</td>
                                    {compared.map((f, i) => {
                                        const raw = f[row.key]
                                        const num = Number(raw)
                                        const isBest = !isNaN(num) && numVals.length > 1 && num === best
                                        return (
                                            <td key={f.scheme_code} style={{
                                                padding: '12px 16px', textAlign: 'center', fontWeight: isBest ? 700 : 400,
                                                color: row.isRisk ? riskColor[raw] : isBest ? COLORS[i] : 'var(--text)',
                                                background: isBest ? `${COLORS[i]}0d` : 'transparent'
                                            }}>
                                                {row.fmt(raw)}
                                                {isBest && <span style={{ marginLeft: 4, fontSize: '0.7rem' }}>✦</span>}
                                            </td>
                                        )
                                    })}
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '14px' }}>
                ✦ indicates the best value for each metric. Not financial advice. Past performance ≠ future returns.
            </p>
        </div>
    )
}
