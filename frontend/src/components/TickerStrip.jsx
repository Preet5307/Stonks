// TickerStrip.jsx — Horizontally scrolling stats marquee (cheggout.com inspired)

const ITEMS = [
    { label: 'Avg CAGR', value: '14.2%' },
    { label: 'Funds Scored', value: '1,000+' },
    { label: 'Crash Events', value: '4 Real' },
    { label: 'Data Source', value: 'AMFI Live' },
    { label: 'AI Engine', value: 'Groq Llama 3.3' },
    { label: 'BLAST Formula', value: '40/30/20/10' },
    { label: 'Bias', value: 'Zero Ads' },
    { label: 'Registration', value: 'No Signup' },
    { label: 'Top Funds', value: '10 Ranked' },
    { label: 'Prediction', value: 'Best/Expected/Worst' },
]

export default function TickerStrip() {
    // Duplicate for seamless loop
    const doubled = [...ITEMS, ...ITEMS]

    return (
        <div className="ticker-strip">
            <div className="ticker-inner">
                {doubled.map((item, i) => (
                    <div key={i} className="ticker-item">
                        {item.label} <span>{item.value}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}
