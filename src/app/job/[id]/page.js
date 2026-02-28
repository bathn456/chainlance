'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '../../components/WalletProvider';
import { useJobs } from '../../components/JobsProvider';
import { useToast } from '../../components/Toast';
import Pipeline from '../../components/Pipeline';
import TradeWindow from '../../components/TradeWindow';
import AIScorePanel from '../../components/AIScorePanel';
import RevisionTracker from '../../components/RevisionTracker';
import { STATUS_MAP, getCategoryInfo, formatDate, timeAgo, daysLeft } from '../../lib/mockData';

export default function JobDetailPage({ params }) {
    const { id } = use(params);
    const router = useRouter();
    const { isConnected, address } = useWallet();
    const { getJob, updateJob } = useJobs();
    const { addToast } = useToast();
    const [showDeliverModal, setShowDeliverModal] = useState(false);
    const [deliveryUrl, setDeliveryUrl] = useState('');
    const [aiLoading, setAiLoading] = useState(false);

    useEffect(() => {
        if (!isConnected) router.replace('/');
    }, [isConnected, router]);

    if (!isConnected) return null;

    const jobId = parseInt(id);
    const job = getJob(jobId);

    if (!job) {
        return (
            <div className="main-content">
                <div className="empty-state">
                    <div className="empty-icon">🔍</div>
                    <h3>İş bulunamadı</h3>
                    <p>İş #{jobId} mevcut değil.</p>
                    <button className="btn btn-ghost" style={{ marginTop: 16 }} onClick={() => router.push('/dashboard')}>← Dashboard</button>
                </div>
            </div>
        );
    }

    const status = STATUS_MAP[job.status];
    const cat = getCategoryInfo(job.category);
    const remaining = daysLeft(job.deadline);
    const isClient = job.client?.toLowerCase() === address?.toLowerCase();
    const isFreelancer = job.freelancer?.toLowerCase() === address?.toLowerCase();

    const simulateAI = (jobData) => {
        const score = 70 + Math.floor(Math.random() * 25);
        const reqs = jobData.brief.split('\n').filter(l => l.trim().match(/^\d+\./)).map(l => ({
            item: l.replace(/^\d+\.\s*/, '').trim(),
            met: Math.random() > 0.25,
            note: Math.random() > 0.3 ? 'Başarıyla uygulanmış' : 'Kısmi uygulama',
        }));
        const metCount = reqs.filter(r => r.met).length;

        return {
            aiScore: score,
            aiScoredAt: Date.now(),
            status: 3,
            aiReport: {
                score,
                summary: `Brief'teki ${reqs.length} maddeden ${metCount} karşılanmış. Uyumluluk %${score}.`,
                requirements: reqs.length > 0 ? reqs : [{ item: 'Genel teslim kalitesi', met: true, note: 'Kabul edilebilir' }],
                strengths: ['Temel yapı eksiksiz', 'Temiz kod'],
                weaknesses: reqs.filter(r => !r.met).length > 0 ? ['Bazı gereksinimler kısmen karşılanmış'] : [],
                recommendation: score >= 75 ? 'APPROVED' : score >= 50 ? 'UNCERTAIN' : 'REJECTED',
                confidence: Math.min(95, 60 + reqs.length * 3),
            },
        };
    };

    const handleAction = (action) => {
        switch (action) {
            case 'accept':
                updateJob(jobId, {
                    status: 1,
                    freelancer: address || '0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199',
                    freelancerName: 'Demo Freelancer',
                });
                addToast('success', 'İş Üstlenildi! 🤝', `İş #${jobId} başarıyla üstlenildi.`);
                break;

            case 'deliver':
                // Open the delivery URL modal
                setShowDeliverModal(true);
                return; // Don't forceUpdate yet

            case 'approve':
                updateJob(jobId, { status: 6 });
                addToast('success', 'Ödeme Serbest! 🏆', `${job.amount} ETH freelancer'a aktarıldı.`);
                break;

            case 'revision':
                if (job.revisionsLeft > 0 && job.aiScore >= 75) {
                    updateJob(jobId, {
                        revisionsLeft: job.revisionsLeft - 1,
                        totalRevisions: job.totalRevisions + 1,
                        status: 8,
                    });
                    addToast('warning', 'Revizyon Talep Edildi 🔄', `${job.revisionsLeft - 1} revize hakkı kaldı.`);
                } else {
                    addToast('error', 'Revize Hakkı Yok', 'Tüm haklar kullanılmış veya skor yeterli değil.');
                }
                break;

            case 'dispute':
                updateJob(jobId, { status: 5 });
                addToast('error', 'Anlaşmazlık Açıldı ⚠️', 'İş dispute moduna alındı.');
                break;
        }
    };

    const handleDeliverSubmit = () => {
        if (!deliveryUrl.trim()) {
            addToast('error', 'URL Gerekli', 'Teslim edilecek iş için URL veya metin girin.');
            return;
        }
        setShowDeliverModal(false);
        setAiLoading(true);

        updateJob(jobId, {
            status: 2,
            deliveredAt: Date.now(),
            delivery: deliveryUrl.trim(),
        });
        addToast('success', 'İş Teslim Edildi! 📦', 'AI Oracle taraması başlıyor...');
        setDeliveryUrl('');

        // Simulate AI scoring after 2.5s
        setTimeout(() => {
            const aiResult = simulateAI(job);
            updateJob(jobId, aiResult);
            setAiLoading(false);
            addToast('info', 'AI Tarama Tamamlandı 🤖', `Skor: %${aiResult.aiScore} — ${aiResult.aiReport.recommendation}`);
        }, 2500);
    };

    return (
        <div className="main-content">
            {/* Back */}
            <button className="btn btn-ghost btn-sm" onClick={() => router.push('/dashboard')} style={{ marginBottom: '1rem' }}>
                ← Dashboard
            </button>

            {/* Header */}
            <div className="animate-in" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--neutral-100)', letterSpacing: '-0.02em' }}>{job.title}</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                        <span className={`badge ${status.badge}`}>{status.icon} {status.text}</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--neutral-500)' }}>{cat.icon} {cat.label}</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--neutral-500)' }}>📅 {formatDate(job.createdAt)}</span>
                        <span style={{ fontSize: '0.8rem', color: remaining < 5 ? 'var(--danger-400)' : 'var(--neutral-500)' }}>⏱️ {remaining} gün kaldı</span>
                        {isClient && <span className="badge badge-open" style={{ fontSize: '0.65rem' }}>👔 İŞVEREN (Siz)</span>}
                        {isFreelancer && <span className="badge badge-approved" style={{ fontSize: '0.65rem' }}>💻 FREELANCER (Siz)</span>}
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-400)' }}>{job.amount} ETH</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>🔒 Escrow Kilitli</div>
                </div>
            </div>

            {/* AI Loading Indicator */}
            {aiLoading && (
                <div className="card" style={{ cursor: 'default', marginBottom: '1.5rem', textAlign: 'center', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.25)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                        <span style={{ fontSize: '1.5rem', animation: 'pulse 1s infinite' }}>🤖</span>
                        <span style={{ color: 'var(--primary-300)', fontWeight: 600 }}>AI Oracle brief ile teslimi karşılaştırıyor...</span>
                    </div>
                </div>
            )}

            {/* Pipeline */}
            <div className="card animate-in" style={{ cursor: 'default', marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--neutral-400)', marginBottom: '0.5rem' }}>İş Akışı</div>
                <Pipeline status={job.status} />
            </div>

            {/* Main Grid */}
            <div className="detail-grid">
                {/* Left Column */}
                <div>
                    <TradeWindow job={job} onAction={handleAction} />

                    {/* Brief */}
                    <div className="card" style={{ cursor: 'default', marginTop: '1.5rem' }}>
                        <div className="card-header">
                            <div className="card-title">📋 İş Tanımı (Brief)</div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>{job.brief.trim().split(/\s+/).length} kelime</span>
                        </div>
                        <div style={{ fontSize: '0.88rem', color: 'var(--neutral-300)', lineHeight: 1.8, whiteSpace: 'pre-line' }}>{job.brief}</div>
                    </div>

                    {/* Timeline */}
                    <div className="card" style={{ cursor: 'default', marginTop: '1.5rem' }}>
                        <div className="card-header">
                            <div className="card-title">📜 Zaman Çizelgesi</div>
                        </div>
                        <div className="timeline">
                            <TimelineItem done icon="📋" title="İş oluşturuldu" time={timeAgo(job.createdAt)} />
                            {job.freelancer && <TimelineItem done icon="🤝" title={`${job.freelancerName || 'Freelancer'} işi üstlendi`} time={timeAgo(job.createdAt + 2 * 3600000)} />}
                            {job.deliveredAt && <TimelineItem done icon="📦" title="İş teslim edildi" time={timeAgo(job.deliveredAt)} />}
                            {job.aiScore > 0 && <TimelineItem done icon="🤖" title={`AI skor: %${job.aiScore} — ${job.aiReport?.recommendation}`} time={timeAgo(job.aiScoredAt)} />}
                            {job.totalRevisions > 0 && <TimelineItem done icon="🔄" title={`${job.totalRevisions} revizyon tamamlandı`} time="Geçmiş" />}
                            {job.status === 5 && <TimelineItem active icon="⚠️" title="Anlaşmazlık açıldı" time="Devam ediyor" />}
                            {job.status === 8 && <TimelineItem active icon="🔄" title={`Revizyon talep edildi (${job.totalRevisions}. revizyon)`} time="Devam ediyor" />}
                            {job.status === 6 && <TimelineItem done icon="🏆" title={`Ödeme serbest: ${job.amount} ETH`} time="Tamamlandı" />}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <AIScorePanel job={job} />
                    <RevisionTracker job={job} />

                    {/* Auto-Rules Reminder */}
                    <div className="card" style={{ cursor: 'default' }}>
                        <div className="card-header">
                            <div className="card-title">⏰ Otomatik Kurallar</div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--neutral-400)' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '0.5rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                                <span>📅</span>
                                <div><strong style={{ color: 'var(--neutral-300)' }}>30 Gün Kuralı:</strong> Üstlenilmezse ilan kapanır, ETH iade edilir.</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '0.5rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                                <span>🤖</span>
                                <div><strong style={{ color: 'var(--neutral-300)' }}>AI Skor ≥ %75:</strong> Freelancer'a 5 revize hakkı. Müşteri reddedemez.</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '0.5rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                                <span>⏳</span>
                                <div><strong style={{ color: 'var(--neutral-300)' }}>72 Saat Kuralı:</strong> İtiraz yoksa ödeme otomatik serbest.</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '0.5rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                                <span>🔒</span>
                                <div><strong style={{ color: 'var(--neutral-300)' }}>Anti-Suistimal:</strong> Boş teslim yapılamaz. Skor yüksekse red engellenir.</div>
                            </div>
                        </div>
                    </div>

                    {/* Info */}
                    <div className="card" style={{ cursor: 'default' }}>
                        <div className="card-header">
                            <div className="card-title">ℹ️ Detaylar</div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <InfoRow label="👔 İşveren" value={job.clientName || 'Bilinmiyor'} sub={job.client} />
                            <InfoRow label="💻 Freelancer" value={job.freelancerName || 'Atanmadı'} sub={job.freelancer} />
                            <InfoRow label="📂 Kategori" value={`${cat.icon} ${cat.label}`} />
                            <InfoRow label="📅 Oluşturulma" value={formatDate(job.createdAt)} />
                            {job.deliveredAt && <InfoRow label="📦 Teslim" value={formatDate(job.deliveredAt)} />}
                            <InfoRow label="⏱️ Son Tarih" value={formatDate(job.deadline)} />
                        </div>
                    </div>

                    {/* Contract */}
                    <div className="card" style={{ cursor: 'default' }}>
                        <div className="card-header">
                            <div className="card-title">⛓️ Kontrat Bilgisi</div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.8rem', color: 'var(--neutral-400)' }}>
                            <div><span style={{ color: 'var(--neutral-500)' }}>Kontrat:</span> <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--primary-400)' }}>0x5FbDB2315678af...0aa3</span></div>
                            <div><span style={{ color: 'var(--neutral-500)' }}>Ağ:</span> Polygon Mumbai (Testnet)</div>
                            <div><span style={{ color: 'var(--neutral-500)' }}>İş ID:</span> <span style={{ fontFamily: 'var(--font-mono)' }}>#{job.id}</span></div>
                            <div><span style={{ color: 'var(--neutral-500)' }}>Escrow:</span> <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-400)' }}>{job.amount} ETH</span></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Delivery Modal */}
            {showDeliverModal && (
                <div className="modal-overlay" onClick={() => setShowDeliverModal(false)}>
                    <div className="card animate-in" style={{ maxWidth: 520, width: '90%', cursor: 'default' }} onClick={e => e.stopPropagation()}>
                        <div className="card-header" style={{ marginBottom: '1.25rem' }}>
                            <div className="card-title">📦 İş Teslimi</div>
                            <button className="btn btn-icon btn-ghost" onClick={() => setShowDeliverModal(false)}>✕</button>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--neutral-400)', marginBottom: '1rem' }}>
                            Teslim ettiğiniz iş AI Oracle tarafından taranacaktır. Teslim <strong style={{ color: 'var(--danger-400)' }}>geri alınamaz</strong>.
                        </p>
                        <div className="form-group">
                            <label className="form-label">Teslim URL / Açıklama <span className="req">*</span></label>
                            <input
                                type="text"
                                className="form-input"
                                value={deliveryUrl}
                                onChange={e => setDeliveryUrl(e.target.value)}
                                placeholder="https://github.com/... veya https://demo.vercel.app"
                                autoFocus
                            />
                            <div className="form-hint">GitHub repo, Vercel/Netlify demo URL veya IPFS hash girin.</div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                            <button className="btn btn-ghost" onClick={() => setShowDeliverModal(false)}>İptal</button>
                            <button className="btn btn-accent" onClick={handleDeliverSubmit}>📦 Teslim Et & AI Taraması Başlat</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function TimelineItem({ done, active, icon, title, time }) {
    return (
        <div className={`timeline-item ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
            <div className="timeline-dot">{icon}</div>
            <div className="timeline-content">
                <div className="timeline-title">{title}</div>
                <div className="timeline-time">{time}</div>
            </div>
        </div>
    );
}

function InfoRow({ label, value, sub }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--border-default)' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--neutral-500)' }}>{label}</span>
            <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--neutral-200)' }}>{value}</div>
                {sub && <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--neutral-600)' }}>{sub.substring(0, 16)}...</div>}
            </div>
        </div>
    );
}
