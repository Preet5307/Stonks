// ChatBot.jsx — Floating AI Chat powered by Groq Llama

import { useState, useRef, useEffect } from 'react'
import { sendChat } from '../api/sipApi'

export default function ChatBot({ profile, topFund }) {
    const [open, setOpen] = useState(false)
    const [input, setInput] = useState('')
    const [history, setHistory] = useState([
        { role: 'assistant', content: `Hi! 👋 I'm your SIP Advisor. Ask me anything about your recommended funds, how SIPs work, or what "${topFund?.scheme_name?.split(' ').slice(0, 3).join(' ')}" means for your goals!` }
    ])
    const [loading, setLoading] = useState(false)
    const bottomRef = useRef(null)

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [history])

    const send = async () => {
        if (!input.trim() || loading) return
        const msg = input.trim()
        setInput('')
        setHistory(h => [...h, { role: 'user', content: msg }])
        setLoading(true)

        try {
            const result = await sendChat(msg, history.slice(-10), profile, topFund)
            setHistory(result.updated_history)
        } catch {
            setHistory(h => [...h, { role: 'assistant', content: "Sorry, I couldn't connect right now. Please try again!" }])
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setOpen(o => !o)}
                style={{
                    position: 'fixed', bottom: '24px', right: '24px', zIndex: 1000,
                    width: '56px', height: '56px', borderRadius: '50%',
                    background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
                    border: 'none', cursor: 'pointer', fontSize: '1.4rem',
                    boxShadow: '0 0 24px rgba(59,130,246,0.5)',
                    transition: 'transform 0.2s',
                    transform: open ? 'rotate(45deg)' : 'none'
                }}>
                {open ? '✕' : '🤖'}
            </button>

            {/* Chat Window */}
            {open && (
                <div
                    className="glass"
                    style={{
                        position: 'fixed', bottom: '94px', right: '24px', zIndex: 999,
                        width: 'min(380px, calc(100vw - 48px))',
                        height: '480px', display: 'flex', flexDirection: 'column',
                        boxShadow: '0 8px 40px rgba(0,0,0,0.5)'
                    }}>
                    {/* Header */}
                    <div style={{
                        padding: '14px 16px', borderBottom: '1px solid var(--glass-border)',
                        display: 'flex', alignItems: 'center', gap: '10px'
                    }}>
                        <span style={{ fontSize: '1.2rem' }}>🤖</span>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>SIP Advisor</div>
                            <div style={{ fontSize: '0.72rem', color: '#10b981' }}>● Online · Powered by Groq Llama</div>
                        </div>
                    </div>

                    {/* Messages */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {history.map((msg, i) => (
                            <div key={i} className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}
                                style={{ fontSize: '0.85rem', lineHeight: 1.5 }}>
                                {msg.content}
                            </div>
                        ))}
                        {loading && (
                            <div className="chat-bubble-bot" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                <span>● ● ●</span>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <div style={{ padding: '12px', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '8px' }}>
                        <input
                            className="form-input"
                            style={{ flex: 1, padding: '10px 12px', fontSize: '0.85rem' }}
                            placeholder="Ask about your funds..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && send()}
                        />
                        <button className="btn-primary" style={{ padding: '10px 14px', fontSize: '0.85rem' }}
                            onClick={send} disabled={loading || !input.trim()}>
                            ↑
                        </button>
                    </div>

                    {/* Disclaimer in chat */}
                    <div style={{ padding: '6px 14px 10px', fontSize: '0.68rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                        Not financial advice · Not SEBI registered
                    </div>
                </div>
            )}
        </>
    )
}
