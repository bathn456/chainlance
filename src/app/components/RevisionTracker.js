'use client';

export default function RevisionTracker({ job }) {
    const max = 5;
    const used = job.totalRevisions || 0;
    const left = job.revisionsLeft;
    const percent = (used / max) * 100;

    return (
        <div className="card" style={{ cursor: 'default' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <span>🔄</span>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--neutral-100)' }}>Revizyon Takibi</h3>
                <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: 'var(--neutral-400)' }}>{left} hak kaldı</span>
            </div>

            <div className="revision-dots">
                {Array.from({ length: max }, (_, i) => {
                    let cls = 'available';
                    if (i < used) cls = 'used';
                    else if (i === used && job.status === 8) cls = 'current';
                    return <div key={i} className={`rev-dot ${cls}`}>{i + 1}</div>;
                })}
            </div>

            <div className="rev-progress">
                <div className="rev-progress-bar" style={{ width: `${percent}%` }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.72rem', color: 'var(--neutral-500)' }}>
                <span>{used} kullanıldı</span>
                <span>{left === 0 ? '⚠️ Hak kalmadı!' : `${left} revize mevcut`}</span>
            </div>

            {left === 0 && (
                <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--danger-400)', textAlign: 'center' }}>
                    ⚠️ Tüm revize hakları kullanıldı.
                </div>
            )}
        </div>
    );
}
