'use client';

const STEPS = [
    { icon: '📋', label: 'İş Aç' },
    { icon: '🤝', label: 'Freelancer Al' },
    { icon: '📦', label: 'Teslim' },
    { icon: '🤖', label: 'AI Tarama' },
    { icon: '✅', label: 'Onay' },
    { icon: '💰', label: 'Ödeme' },
];

function getActiveStep(status) {
    const map = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 3, 6: 5, 7: -1, 8: 2 };
    return map[status] ?? 0;
}

export default function Pipeline({ status }) {
    const activeIdx = getActiveStep(status);
    const isFailed = status === 5;

    if (status === 7) {
        return (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--neutral-500)' }}>
                <span style={{ fontSize: '2rem' }}>❌</span>
                <div style={{ marginTop: '0.5rem' }}>İlan iptal edildi</div>
            </div>
        );
    }

    return (
        <div className="pipeline">
            {STEPS.map((step, idx) => {
                let cls = '';
                if (idx < activeIdx) cls = 'completed';
                else if (idx === activeIdx) cls = isFailed ? 'failed' : 'active';

                return (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center' }}>
                        <div className={`pipeline-step ${cls}`}>
                            <div className="step-icon">{step.icon}</div>
                            <div className="step-label">{step.label}</div>
                        </div>
                        {idx < STEPS.length - 1 && (
                            <div className={`pipeline-connector ${idx < activeIdx ? 'completed' : idx === activeIdx ? 'active' : ''}`} />
                        )}
                    </div>
                );
            })}
        </div>
    );
}
