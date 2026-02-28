'use client';

export default function AIScorePanel({ job }) {
    if (!job?.aiReport) {
        return (
            <div className="card" style={{ cursor: 'default' }}>
                <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--neutral-500)' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem', opacity: 0.4 }}>🤖</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--neutral-400)' }}>AI Raporu Henüz Yok</div>
                    <div style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>İş teslim edilince AI Oracle taraması başlayacak.</div>
                </div>
            </div>
        );
    }

    const { aiReport: report, aiScore: score } = job;
    const circumference = 2 * Math.PI * 60;
    const offset = circumference - (score / 100) * circumference;
    const scoreClass = score >= 75 ? 'score-high' : score >= 50 ? 'score-mid' : 'score-low';
    const metCount = report.requirements.filter(r => r.met).length;

    return (
        <div className="card" style={{ cursor: 'default' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '1.2rem' }}>🤖</span>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--neutral-100)' }}>AI Oracle Raporu</h3>
                <span className={`badge ${report.recommendation === 'APPROVED' ? 'badge-approved' : report.recommendation === 'REJECTED' ? 'badge-disputed' : 'badge-delivered'}`} style={{ marginLeft: 'auto' }}>
                    {report.recommendation}
                </span>
            </div>

            {/* Gauge */}
            <div className={`score-gauge ${scoreClass}`}>
                <svg viewBox="0 0 140 140">
                    <circle className="gauge-bg" cx="70" cy="70" r="60" />
                    <circle className="gauge-fill" cx="70" cy="70" r="60" strokeDasharray={circumference} strokeDashoffset={offset} />
                </svg>
                <div className="gauge-center">
                    <div className="gauge-number">{score}</div>
                    <div className="gauge-sublabel">Uyumluluk</div>
                </div>
            </div>

            {/* Summary */}
            <div style={{ textAlign: 'center', padding: '0 1rem 1.25rem', fontSize: '0.85rem', color: 'var(--neutral-300)', lineHeight: 1.6 }}>
                {report.summary}
            </div>

            {/* Requirements */}
            <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--neutral-400)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>
                    Gereksinimler ({metCount}/{report.requirements.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {report.requirements.map((req, i) => (
                        <div key={i} className={`ai-req-item ${req.met ? 'met' : 'unmet'}`}>
                            <span style={{ fontSize: '1rem' }}>{req.met ? '✅' : '❌'}</span>
                            <div style={{ flex: 1 }}>
                                <div style={{ color: 'var(--neutral-300)' }}>{req.item}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)', marginTop: 2 }}>{req.note}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Strengths & Weaknesses */}
            {report.strengths.length > 0 && (
                <div style={{ marginBottom: '0.75rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-400)', marginBottom: '0.5rem' }}>💪 Güçlü Yönler</div>
                    {report.strengths.map((s, i) => <div key={i} style={{ fontSize: '0.82rem', color: 'var(--neutral-300)', padding: '2px 0' }}>• {s}</div>)}
                </div>
            )}
            {report.weaknesses.length > 0 && (
                <div style={{ marginBottom: '0.75rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--danger-400)', marginBottom: '0.5rem' }}>⚠️ Zayıf Yönler</div>
                    {report.weaknesses.map((w, i) => <div key={i} style={{ fontSize: '0.82rem', color: 'var(--neutral-300)', padding: '2px 0' }}>• {w}</div>)}
                </div>
            )}

            {/* Confidence */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', marginTop: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--neutral-400)' }}>🎯 Güven</span>
                <div style={{ flex: 1, height: 6, background: 'var(--neutral-800)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${report.confidence}%`, background: 'linear-gradient(90deg,var(--primary-500),var(--accent-500))', borderRadius: 'var(--radius-full)', transition: 'width 1s ease' }} />
                </div>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-400)' }}>{report.confidence}%</span>
            </div>
        </div>
    );
}
