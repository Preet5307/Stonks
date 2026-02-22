// FundSearch.jsx — Search any mutual fund from the full AMFI universe
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

function formatNAV(nav) {
    if (!nav) return '—'
    return `₹${Number(nav).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

// Highlight matching substring in text
function Highlight({ text = '', query = '' }) {
    if (!query) return <>{text}</>
    const idx = text.toLowerCase().indexOf(query.toLowerCase())
    if (idx === -1) return <>{text}</>
    return (
        <>
            {text.slice(0, idx)}
            <mark style={{ background: 'var(--violet-dim)', color: 'var(--violet-l)', borderRadius: '2px', padding: '0 2px' }}>
                {text.slice(idx, idx + query.length)}
            </mark>
            {text.slice(idx + query.length)}
        </>
    )
}

export default function FundSearch() {
    const navigate = useNavigate()
    const [query, setQuery] = useState('')
    const [results, setResults] = useState([])
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const debounceRef = useRef(null)

    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current)
        if (query.trim().length < 2) { setResults([]); setTotal(0); return }

        debounceRef.current = setTimeout(async () => {
            setLoading(true); setError('')
            try {
                const res = await fetch(`${API}/api/funds/search?q=${encodeURIComponent(query)}&limit=20`)
                if (!res.ok) throw new Error('Search failed')
                const data = await res.json()
                setResults(data.results)
                setTotal(data.total)
            } catch (e) {
                setError('Search unavailable — make sure the backend is running.')
            } finally {
                setLoading(false)
            }
        }, 300)
    }, [query])

    return (
        <div style={{ padding: '32px 16px', maxWidth: '900px', margin: '0 auto' }}>

            {/* Header */}
            <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontFamily: "'Instrument Serif',serif", fontWeight: 400, fontSize: 'clamp(1.8rem,3vw,2.5rem)', marginBottom: '8px' }}>
                    Fund <span className="gradient-text">Search</span>
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    Search 10,000+ mutual funds by name, AMC, or category. Instant results from AMFI.
                </p>
            </div>

            {/* Search Input */}
            <div style={{ position: 'relative', marginBottom: '24px' }}>
                <span style={{
                    position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)',
                    color: 'var(--text-muted)', fontSize: '1.1rem', pointerEvents: 'none'
                }}>🔍</span>
                <input
                    className="form-input"
                    type="text"
                    placeholder="e.g. Mirae, Parag Parikh, Small Cap, ELSS..."
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    autoFocus
                    style={{ paddingLeft: '46px', fontSize: '1rem', width: '100%' }}
                />
                {loading && (
                    <span style={{
                        position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)'
                    }}>
                        <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                    </span>
                )}
            </div>

            {/* Error */}
            {error && (
                <p style={{ color: 'var(--red)', fontSize: '0.85rem', marginBottom: '16px' }}>⚠️ {error}</p>
            )}

            {/* Result count */}
            {!loading && total > 0 && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '12px', fontFamily: "'JetBrains Mono',monospace" }}>
                    {total} fund{total !== 1 ? 's' : ''} matched{total > 20 ? ' — showing top 20' : ''}
                </p>
            )}

            {/* Results */}
            {results.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {results.map((fund, i) => (
                        <div key={fund.scheme_code}
                            className="glass"
                            style={{
                                padding: '16px 20px',
                                display: 'flex', alignItems: 'center', gap: '16px',
                                transition: 'border-color var(--transition), background var(--transition)',
                                cursor: 'default',
                                animationDelay: `${i * 30}ms`
                            }}
                            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--violet)'}
                            onMouseLeave={e => e.currentTarget.style.borderColor = ''}>

                            {/* Rank index */}
                            <span style={{
                                fontFamily: "'JetBrains Mono',monospace", fontSize: '0.75rem',
                                color: 'var(--text-dim)', minWidth: '28px', textAlign: 'right'
                            }}>
                                {String(i + 1).padStart(2, '0')}
                            </span>

                            {/* Info */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{
                                    fontWeight: 600, fontSize: '0.9rem',
                                    marginBottom: '4px',
                                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                                }}>
                                    <Highlight text={fund.scheme_name} query={query} />
                                </p>
                                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        <Highlight text={fund.amc} query={query} />
                                    </span>
                                    <span style={{
                                        fontSize: '0.72rem', color: 'var(--cyan)',
                                        background: 'rgba(34,211,238,0.08)', borderRadius: '4px',
                                        padding: '1px 6px', border: '1px solid rgba(34,211,238,0.2)'
                                    }}>
                                        <Highlight text={fund.category} query={query} />
                                    </span>
                                </div>
                            </div>

                            {/* NAV */}
                            <div style={{ textAlign: 'right', minWidth: '90px' }}>
                                <div style={{
                                    fontFamily: "'JetBrains Mono',monospace",
                                    fontWeight: 700, fontSize: '0.95rem', color: 'var(--green)'
                                }}>
                                    {formatNAV(fund.nav)}
                                </div>
                                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>
                                    {fund.nav_date}
                                </div>
                            </div>

                            {/* Scheme code badge */}
                            <div style={{
                                fontFamily: "'JetBrains Mono',monospace", fontSize: '0.7rem',
                                color: 'var(--text-dim)', minWidth: '52px', textAlign: 'right'
                            }}>
                                #{fund.scheme_code}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Empty state */}
            {!loading && query.length >= 2 && results.length === 0 && !error && (
                <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🔍</div>
                    <p style={{ fontSize: '0.95rem' }}>No funds matched <strong>"{query}"</strong></p>
                    <p style={{ fontSize: '0.8rem', marginTop: '6px' }}>Try a shorter keyword, AMC name, or category like "Large Cap"</p>
                </div>
            )}

            {/* Initial hint */}
            {query.length < 2 && (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                    {['Mirae Asset', 'Parag Parikh', 'Small Cap', 'ELSS', 'Nifty 50', 'Axis', 'Quant'].map(hint => (
                        <button key={hint}
                            onClick={() => setQuery(hint)}
                            style={{
                                padding: '5px 12px', borderRadius: '20px', fontSize: '0.78rem',
                                border: '1px solid var(--border)', background: 'transparent',
                                color: 'var(--text-muted)', cursor: 'pointer',
                                transition: 'all var(--transition)',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--violet)'; e.currentTarget.style.color = 'var(--violet-l)' }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)' }}>
                            {hint}
                        </button>
                    ))}
                </div>
            )}

            <p style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textAlign: 'center', marginTop: '32px' }}>
                Data sourced from AMFI · Updated daily · {new Date().toLocaleDateString('en-IN')}
            </p>
        </div>
    )
}
