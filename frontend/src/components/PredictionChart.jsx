// PredictionChart.jsx — Year-by-year corpus projection with Recharts

import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { useMemo } from 'react'

function formatCrore(value) {
    if (value >= 1e7) return `₹${(value / 1e7).toFixed(2)}Cr`
    if (value >= 1e5) return `₹${(value / 1e5).toFixed(1)}L`
    return `₹${value?.toLocaleString()}`
}

export default function PredictionChart({ fund, profile }) {
    const horizonYears = profile?.horizon_years ?? 10
    const sip = profile?.sip_amount ?? 5000
    const cagr = (fund?.annual_returns_pct ?? 12) / 100

    const chartData = useMemo(() => {
        const bestRate = (cagr * 1.5) / 12
        const expectedR = cagr / 12
        const worstRate = Math.max(0.001, (cagr * 0.5)) / 12

        return Array.from({ length: horizonYears }, (_, i) => {
            const n = (i + 1) * 12
            const fv = (r) => sip * (((1 + r) ** n - 1) / r) * (1 + r)
            return {
                year: `Y${i + 1}`,
                Best: Math.round(fv(bestRate)),
                Expected: Math.round(fv(expectedR)),
                Worst: Math.round(fv(worstRate)),
            }
        })
    }, [cagr, horizonYears, sip])

    const CustomTooltip = ({ active, payload, label }) => {
        if (!active || !payload?.length) return null
        return (
            <div className="glass" style={{ padding: '12px 16px', fontSize: '0.82rem' }}>
                <div style={{ fontWeight: 700, marginBottom: '6px' }}>{label}</div>
                {payload.map(p => (
                    <div key={p.name} style={{ color: p.color, marginBottom: '2px' }}>
                        {p.name}: {formatCrore(p.value)}
                    </div>
                ))}
            </div>
        )
    }

    return (
        <div className="glass p-5">
            <h3 style={{ fontWeight: 700, marginBottom: '4px', fontSize: '1rem' }}>
                📈 Corpus Projection — {horizonYears} Years
            </h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                ₹{sip?.toLocaleString()}/mo SIP · Based on {fund?.annual_returns_pct?.toFixed(1)}% historical CAGR
            </p>
            <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="best" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="expected" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="worst" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(59,130,246,0.1)" />
                    <XAxis dataKey="year" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tickFormatter={v => v >= 1e7 ? `${(v / 1e7).toFixed(1)}Cr` : v >= 1e5 ? `${(v / 1e5).toFixed(0)}L` : v}
                        tick={{ fill: '#94a3b8', fontSize: 10 }} width={52} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '0.8rem' }} />
                    <Area type="monotone" dataKey="Best" stroke="#10b981" fill="url(#best)" strokeWidth={2} />
                    <Area type="monotone" dataKey="Expected" stroke="#3b82f6" fill="url(#expected)" strokeWidth={2} />
                    <Area type="monotone" dataKey="Worst" stroke="#ef4444" fill="url(#worst)" strokeWidth={2} />
                </AreaChart>
            </ResponsiveContainer>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '8px' }}>
                Past performance does not guarantee future returns.
            </p>
        </div>
    )
}
