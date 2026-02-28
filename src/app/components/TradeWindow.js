'use client';

import { useWallet } from './WalletProvider';

export default function TradeWindow({ job, onAction }) {
    const { address } = useWallet();

    const hasDelivery = job.delivery || job.status >= 2;
    const hasScore = job.aiScore > 0;

    // Role detection
    const isClient = job.client?.toLowerCase() === address?.toLowerCase();
    const isFreelancer = job.freelancer?.toLowerCase() === address?.toLowerCase();
    const isUnassigned = !job.freelancer;

    return (
        <div className="trade-window">
            <div className="trade-header">⚔️ Takas Penceresi — İş #{job.id}</div>

            {/* 3-Step Confirmation */}
            <div className="confirm-steps" style={{ padding: '0 1.5rem' }}>
                <div className={`confirm-step ${job.status >= 2 ? 'done' : job.status === 1 ? 'active' : ''}`}>
                    <div className="step-num">{job.status >= 2 ? '✅' : '1️⃣'}</div>
                    <div className="step-title">Freelancer Teslimi</div>
                    <div className="step-desc">{job.status >= 2 ? 'Teslim edildi' : 'Bekleniyor'}</div>
                </div>
                <div className={`confirm-step ${job.status >= 3 ? 'done' : job.status === 2 ? 'active' : ''}`}>
                    <div className="step-num">{job.status >= 3 ? '✅' : '2️⃣'}</div>
                    <div className="step-title">AI Taraması</div>
                    <div className="step-desc">{hasScore ? `%${job.aiScore} skor` : 'Bekleniyor'}</div>
                </div>
                <div className={`confirm-step ${job.status >= 4 || job.status === 6 ? 'done' : job.status === 3 ? 'active' : ''}`}>
                    <div className="step-num">{job.status >= 4 || job.status === 6 ? '✅' : '3️⃣'}</div>
                    <div className="step-title">Müşteri Kararı</div>
                    <div className="step-desc">{job.status === 6 ? 'Onaylandı' : job.status === 5 ? 'İtiraz' : 'Bekleniyor'}</div>
                </div>
            </div>

            <div className="trade-body">
                {/* Client Side */}
                <div className="trade-side client-side">
                    <div className="trade-side-title">
                        👔 İŞVEREN
                        <span style={{ fontSize: '0.7rem', fontWeight: 400, color: 'var(--neutral-500)' }}>
                            {job.clientName}
                            {isClient && <span style={{ color: 'var(--primary-400)', marginLeft: 4 }}>(Siz)</span>}
                        </span>
                    </div>

                    <div className="trade-item">
                        <span className="trade-item-icon">💰</span>
                        <div style={{ flex: 1 }}>
                            <div className="trade-item-label">Kilitli Ödeme</div>
                            <div className="trade-item-value" style={{ color: 'var(--accent-400)' }}>{job.amount} ETH</div>
                        </div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--neutral-500)' }}>🔒 Escrow</span>
                    </div>

                    <div className="trade-item">
                        <span className="trade-item-icon">📋</span>
                        <div style={{ flex: 1 }}>
                            <div className="trade-item-label">Brief</div>
                            <div style={{ fontSize: '0.82rem', fontWeight: 400, color: 'var(--neutral-300)', maxHeight: 80, overflowY: 'auto', lineHeight: 1.5 }}>
                                {job.brief.split('\n').slice(0, 3).join('\n')}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="trade-divider" />

                {/* Freelancer Side */}
                <div className="trade-side freelancer-side">
                    <div className="trade-side-title">
                        💻 FREELANCER
                        <span style={{ fontSize: '0.7rem', fontWeight: 400, color: 'var(--neutral-500)' }}>
                            {job.freelancerName || 'Atanmadı'}
                            {isFreelancer && <span style={{ color: 'var(--accent-400)', marginLeft: 4 }}>(Siz)</span>}
                        </span>
                    </div>

                    {hasDelivery ? (
                        <div className="trade-item">
                            <span className="trade-item-icon">📦</span>
                            <div style={{ flex: 1 }}>
                                <div className="trade-item-label">Teslim Edilen İş</div>
                                <div className="trade-item-value" style={{ fontSize: '0.82rem' }}>
                                    <a href={job.delivery || '#'} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-400)', wordBreak: 'break-all' }}>
                                        {job.delivery || 'Henüz teslim edilmedi'}
                                    </a>
                                </div>
                            </div>
                            <span style={{ fontSize: '0.7rem', color: 'var(--accent-400)' }}>✅ Teslim</span>
                        </div>
                    ) : (
                        <div className="trade-item" style={{ border: '1px dashed var(--neutral-700)', background: 'transparent' }}>
                            <span className="trade-item-icon" style={{ opacity: 0.4 }}>📦</span>
                            <div style={{ flex: 1 }}>
                                <div className="trade-item-label">Teslim</div>
                                <div className="trade-item-value" style={{ color: 'var(--neutral-500)', fontSize: '0.82rem' }}>Bekleniyor...</div>
                            </div>
                        </div>
                    )}

                    {hasScore ? (
                        <div className="trade-item" style={{ borderColor: job.aiScore >= 75 ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)' }}>
                            <span className="trade-item-icon">🤖</span>
                            <div style={{ flex: 1 }}>
                                <div className="trade-item-label">AI Skoru</div>
                                <div className="trade-item-value" style={{ color: job.aiScore >= 75 ? 'var(--accent-400)' : 'var(--warning-400)' }}>{job.aiScore}%</div>
                            </div>
                            <span className={`badge ${job.aiScore >= 75 ? 'badge-approved' : 'badge-delivered'}`} style={{ fontSize: '0.65rem' }}>
                                {job.aiReport?.recommendation || 'N/A'}
                            </span>
                        </div>
                    ) : (
                        <div className="trade-item" style={{ border: '1px dashed var(--neutral-700)', background: 'transparent' }}>
                            <span className="trade-item-icon" style={{ opacity: 0.4 }}>🤖</span>
                            <div style={{ flex: 1 }}>
                                <div className="trade-item-label">AI Skor</div>
                                <div className="trade-item-value" style={{ color: 'var(--neutral-500)', fontSize: '0.82rem' }}>Henüz taranmadı</div>
                            </div>
                        </div>
                    )}

                    <div className="trade-item">
                        <span className="trade-item-icon">🔄</span>
                        <div style={{ flex: 1 }}>
                            <div className="trade-item-label">Revize Hakları</div>
                            <div className="trade-item-value">{job.revisionsLeft}/5 kalan</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Actions — role-based */}
            <div className="trade-footer">
                <TradeActions job={job} onAction={onAction} isClient={isClient} isFreelancer={isFreelancer} isUnassigned={isUnassigned} />
            </div>
        </div>
    );
}

function TradeActions({ job, onAction, isClient, isFreelancer, isUnassigned }) {
    switch (job.status) {
        case 0:
            // Only non-clients can accept (freelancers)
            if (isClient) {
                return <span style={{ color: 'var(--neutral-400)', fontSize: '0.85rem' }}>📋 İlanınız açık — freelancer bekleniyor</span>;
            }
            return <button className="trade-btn approve" onClick={() => onAction('accept')}>✅ İŞİ ÜSTLEN</button>;

        case 1:
            // Only the freelancer can deliver
            if (isFreelancer) {
                return <button className="trade-btn approve" onClick={() => onAction('deliver')}>📦 TESLİM ET</button>;
            }
            return <span style={{ color: 'var(--neutral-400)', fontSize: '0.85rem' }}>⏳ Freelancer çalışıyor...</span>;

        case 2:
            return <span style={{ color: 'var(--neutral-400)', fontSize: '0.85rem' }}>⏳ AI Oracle taraması bekleniyor...</span>;

        case 3:
            // Client can approve/revise/dispute. Freelancer just waits.
            if (isClient) {
                return (
                    <>
                        <button className="trade-btn approve" onClick={() => onAction('approve')}>✅ ONAYLA & ÖDEME</button>
                        {job.aiScore >= 75 && job.revisionsLeft > 0 && (
                            <button className="trade-btn revise" onClick={() => onAction('revision')}>🔄 REVİZE İSTE</button>
                        )}
                        <button className="trade-btn reject" onClick={() => onAction('dispute')}>⚠️ İTİRAZ ET</button>
                    </>
                );
            }
            if (isFreelancer) {
                return (
                    <span style={{ color: 'var(--info-400)', fontSize: '0.85rem' }}>
                        🤖 AI skor: %{job.aiScore} — Müşteri kararı bekleniyor
                    </span>
                );
            }
            return <span style={{ color: 'var(--neutral-400)', fontSize: '0.85rem' }}>Taraflardan biri karar verecek</span>;

        case 5:
            return <span style={{ color: 'var(--danger-400)', fontSize: '0.85rem' }}>⚖️ Anlaşmazlık çözümü bekleniyor</span>;

        case 8:
            // Only the freelancer can re-deliver
            if (isFreelancer) {
                return (
                    <>
                        <button className="trade-btn approve" onClick={() => onAction('deliver')}>📦 REVİZE TESLİM ET</button>
                        <span style={{ fontSize: '0.78rem', color: 'var(--warning-400)' }}>🔄 {job.revisionsLeft} revize hakkı kaldı</span>
                    </>
                );
            }
            return (
                <span style={{ color: 'var(--warning-400)', fontSize: '0.85rem' }}>
                    🔄 Revize bekleniyor ({job.revisionsLeft} hak kaldı)
                </span>
            );

        case 6:
            return <span style={{ color: 'var(--accent-400)', fontSize: '0.85rem' }}>🏆 İş tamamlandı — Ödeme yapıldı</span>;

        case 7:
            return <span style={{ color: 'var(--neutral-500)', fontSize: '0.85rem' }}>❌ İş iptal edildi</span>;

        default:
            return null;
    }
}
