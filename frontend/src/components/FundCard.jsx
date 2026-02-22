// FundCard.jsx — v3.0 — shows BLAST score, risk, CAGR + trend arrows
const riskColor = { Low: 'var(--green)', Moderate: 'var(--gold)', High: 'var(--red)' }
const scoreClass = (s) => s >= 7.5 ? 'score-high' : s >= 5.5 ? 'score-mid' : 'score-low'

function TrendArrow({ value, label }) {
    if (value == null) return null
    const positive = value >= 0
    const color = positive ? 'var(--green)' : 'var(--red)'
    const arrow = positive ? '▲' : '▼'
    return (
        <span style={{ color, fontSize: '0.72rem' }}>
            {arrow} {Math.abs(value).toFixed(1)}% <span style={{ color: 'var(--text-dim)', fontSize: '0.68rem' }}>{label}</span>
        </span>
    )
}

export default function FundCard({ fund, rank, isSelected, onClick }) {
    const isTopTier = rank <= 3
    const hasFullAI = rank <= 15  // top 15 get Groq AI analysis

    return (
        <div className={`fund-card${isSelected ? ' selected' : ''}`} onClick={onClick}>
            <div className="flex items-center gap-3">

                {/* Rank badge */}
                <div style={{
                    width: '36px', height: '36px', borderRadius: '6px', flexShrink: 0,
                    background: isTopTier
                        ? 'linear-gradient(135deg, var(--gold), #c49830)'
                        : 'var(--violet-dim)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: 700, fontSize: '0.78rem',
                    color: isTopTier ? '#0a0d16' : 'var(--violet-l)'
                }}>
                    #{rank}
                </div>

                {/* Name & Category */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                        fontWeight: 600, fontSize: '0.87rem',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                        color: 'var(--text)'
                    }}>
                        {fund.scheme_name}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: '2px', display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <span>{fund.category}</span>
                        {hasFullAI && (
                            <span style={{
                                fontSize: '0.62rem', padding: '1px 5px', borderRadius: '3px',
                                background: 'rgba(139,92,246,0.15)', color: 'var(--violet-l)',
                                border: '1px solid rgba(139,92,246,0.3)'
                            }}>🤖 AI</span>
                        )}
                    </div>
                </div>

                {/* Score + Risk */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <span className={`score-badge ${scoreClass(fund.final_score)}`}>
                        {fund.final_score?.toFixed(1)}
                    </span>
                    <div style={{
                        fontSize: '0.7rem', marginTop: '4px', fontWeight: 600,
                        color: riskColor[fund.risk_label] ?? 'var(--text-muted)'
                    }}>
                        {fund.risk_label} Risk
                    </div>
                </div>
            </div>

            {/* Mini stats: CAGR + trend arrows */}
            <div style={{
                display: 'flex', gap: '12px', marginTop: '10px', flexWrap: 'wrap',
                fontSize: '0.75rem', color: 'var(--text-muted)',
                fontFamily: "'JetBrains Mono', monospace"
            }}>
                <span>↑ {fund.annual_returns_pct?.toFixed(1)}% CAGR</span>
                <span>⊙ {(fund.goal_achievement_probability * 100).toFixed(0)}% goal</span>
                <span>~ {fund.volatility_tier}</span>
                <TrendArrow value={fund.ret_30d} label="1M" />
                <TrendArrow value={fund.ret_90d} label="3M" />
            </div>
        </div>
    )
}
