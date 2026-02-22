// Disclaimer.jsx — SEBI compliance footer

export default function Disclaimer({ text }) {
    return (
        <footer className="disclaimer">
            <div style={{ maxWidth: '700px', margin: '0 auto' }}>
                <strong>⚠️ Important Disclaimer</strong><br />
                {text || (
                    <>
                        This platform is for informational and educational purposes only. We are <strong>NOT</strong> registered
                        with SEBI as investment advisors. All fund analysis is based on historical data and should not be
                        interpreted as financial advice. Past performance does not guarantee future returns. Please consult
                        a SEBI-registered investment advisor before making any investment decisions.
                    </>
                )}
            </div>
        </footer>
    )
}
