'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useWallet } from '../components/WalletProvider';
import { useJobs } from '../components/JobsProvider';
import { useToast } from '../components/Toast';
import { STATUS_MAP, getCategoryInfo, formatDate, timeAgo } from '../lib/mockData';

export default function DisputesPage() {
    const router = useRouter();
    const { isConnected, address } = useWallet();
    const { jobs, updateJob } = useJobs();
    const { addToast } = useToast();

    useEffect(() => {
        if (!isConnected) router.replace('/');
    }, [isConnected, router]);

    if (!isConnected) return null;

    const disputedJobs = jobs.filter(j => j.status === 5);
    const resolvedJobs = jobs.filter(j => j.status === 6 && j.aiScore > 0);

    const handleResolve = (jobId, resolution) => {
        const job = jobs.find(j => j.id === jobId);
        if (!job) return;

        if (resolution === 'freelancer') {
            updateJob(jobId, { status: 6 });
            addToast('success', 'Anlaşmazlık Çözüldü ✅', `${job.amount} ETH freelancer'a ödendi.`);
        } else if (resolution === 'client') {
            updateJob(jobId, { status: 7 });
            addToast('info', 'Anlaşmazlık Çözüldü 💰', `${job.amount} ETH müşteriye iade edildi.`);
        } else if (resolution === 'split') {
            updateJob(jobId, { status: 6 });
            const half = (parseFloat(job.amount) / 2).toFixed(2);
            addToast('info', 'Anlaşmazlık Çözüldü ⚖️', `${half} ETH her iki tarafa paylaştırıldı.`);
        }
    };

    return (
        <div className="main-content">
            <div style={{ textAlign: 'center', padding: '2rem 0 1.5rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--neutral-100)' }}>⚖️ Anlaşmazlıklar</h1>
                <p style={{ fontSize: '0.9rem', color: 'var(--neutral-400)', marginTop: '0.5rem' }}>
                    Aktif anlaşmazlıkları yönetin. DAO oylama veya admin kararı simülasyonu.
                </p>
            </div>

            {/* Anti-Abuse Info */}
            <div className="card animate-in" style={{ cursor: 'default', marginBottom: '1.5rem' }}>
                <div className="card-header">
                    <div className="card-title">🛡️ Suistimal Koruması</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    {/* Client Protection */}
                    <div style={{ padding: '1rem', background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-300)', marginBottom: '0.5rem' }}>👔 Müşteri Koruması</div>
                        <ul style={{ fontSize: '0.78rem', color: 'var(--neutral-400)', paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <li>Freelancer <strong style={{ color: 'var(--neutral-200)' }}>boş teslim</strong> yapamaz</li>
                            <li>AI skoru <strong style={{ color: 'var(--neutral-200)' }}>&lt; %50</strong> ise ödeme otomatik iade</li>
                            <li>Teslim bir kez yapılır, <strong style={{ color: 'var(--neutral-200)' }}>geri alınamaz</strong></li>
                            <li>Dispute açılınca ödeme <strong style={{ color: 'var(--neutral-200)' }}>escrow'da bekler</strong></li>
                        </ul>
                    </div>
                    {/* Freelancer Protection */}
                    <div style={{ padding: '1rem', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent-400)', marginBottom: '0.5rem' }}>💻 Freelancer Koruması</div>
                        <ul style={{ fontSize: '0.78rem', color: 'var(--neutral-400)', paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <li>AI skoru <strong style={{ color: 'var(--neutral-200)' }}>≥ %75</strong> ise müşteri reddedemez</li>
                            <li>72 saat itiraz yoksa <strong style={{ color: 'var(--neutral-200)' }}>otomatik ödeme</strong></li>
                            <li>Revize süresi dolduysa <strong style={{ color: 'var(--neutral-200)' }}>ödeme serbest</strong></li>
                            <li>ETH <strong style={{ color: 'var(--neutral-200)' }}>escrow'da güvende</strong> — müşteri çekemez</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Resolution Process */}
            <div className="card animate-in" style={{ cursor: 'default', marginBottom: '2rem' }}>
                <div className="card-header">
                    <div className="card-title">📋 Çözüm Süreci</div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 140, textAlign: 'center', padding: '1rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>1️⃣</div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--neutral-200)' }}>İtiraz Açılır</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--neutral-500)', marginTop: 4 }}>Müşteri veya freelancer</div>
                    </div>
                    <div style={{ flex: 1, minWidth: 140, textAlign: 'center', padding: '1rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>2️⃣</div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--neutral-200)' }}>Kanıt Sunulur</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--neutral-500)', marginTop: 4 }}>Brief + teslim + AI rapor</div>
                    </div>
                    <div style={{ flex: 1, minWidth: 140, textAlign: 'center', padding: '1rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>3️⃣</div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--neutral-200)' }}>DAO Oylaması</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--neutral-500)', marginTop: 4 }}>Topluluk karar verir</div>
                    </div>
                    <div style={{ flex: 1, minWidth: 140, textAlign: 'center', padding: '1rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>4️⃣</div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--neutral-200)' }}>Ödeme Dağıtılır</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--neutral-500)', marginTop: 4 }}>Otomatik kontrat</div>
                    </div>
                </div>
            </div>

            {/* Active Disputes */}
            <div className="section-header">
                <div>
                    <div className="section-title">🔴 Aktif Anlaşmazlıklar</div>
                    <div className="section-subtitle">{disputedJobs.length} adet çözülmeyi bekliyor</div>
                </div>
            </div>

            {disputedJobs.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                    {disputedJobs.map(job => (
                        <DisputeCard key={job.id} job={job} onResolve={handleResolve} />
                    ))}
                </div>
            ) : (
                <div className="empty-state" style={{ marginBottom: '2rem' }}>
                    <div className="empty-icon">✅</div>
                    <h3>Aktif anlaşmazlık yok</h3>
                    <p style={{ fontSize: '0.85rem' }}>Tüm işler sorunsuz ilerliyor!</p>
                </div>
            )}

            {/* Recently Resolved */}
            {resolvedJobs.length > 0 && (
                <>
                    <div className="section-header" style={{ marginTop: '1rem' }}>
                        <div>
                            <div className="section-title">✅ Son Tamamlanan İşler</div>
                            <div className="section-subtitle">AI taraması geçmiş ve onaylanmış</div>
                        </div>
                    </div>
                    <div className="jobs-grid">
                        {resolvedJobs.slice(0, 3).map(job => {
                            const cat = getCategoryInfo(job.category);
                            return (
                                <Link key={job.id} href={`/job/${job.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                    <div className="job-card">
                                        <div className="job-card-header">
                                            <div className="job-card-title">{job.title}</div>
                                            <div className="job-card-amount">{job.amount} ETH</div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: 'var(--neutral-400)' }}>
                                            <span className="badge badge-completed">🏆 Tamamlandı</span>
                                            <span>🤖 %{job.aiScore}</span>
                                            <span>{cat.icon} {cat.label}</span>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}

function DisputeCard({ job, onResolve }) {
    const cat = getCategoryInfo(job.category);

    return (
        <div className="card" style={{ cursor: 'default', borderColor: 'rgba(244,63,94,0.25)', background: 'rgba(244,63,94,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <div>
                    <Link href={`/job/${job.id}`} style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--neutral-100)' }}>
                        {job.title}
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                        <span className="badge badge-disputed">⚠️ Anlaşmazlık</span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>{cat.icon} {cat.label}</span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>📅 {formatDate(job.createdAt)}</span>
                    </div>
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-400)' }}>
                    {job.amount} ETH
                </div>
            </div>

            {/* Parties */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ padding: '0.75rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--neutral-500)', textTransform: 'uppercase', marginBottom: 4 }}>👔 İşveren</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--neutral-200)' }}>{job.clientName || 'Bilinmiyor'}</div>
                    <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--neutral-600)' }}>{job.client?.substring(0, 16)}...</div>
                </div>
                <div style={{ padding: '0.75rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--neutral-500)', textTransform: 'uppercase', marginBottom: 4 }}>💻 Freelancer</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--neutral-200)' }}>{job.freelancerName || 'Bilinmiyor'}</div>
                    <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--neutral-600)' }}>{job.freelancer?.substring(0, 16)}...</div>
                </div>
            </div>

            {/* AI Score Summary */}
            {job.aiReport && (
                <div style={{ padding: '0.75rem 1rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <span>🤖</span>
                        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--neutral-200)' }}>AI Raporu Özeti</span>
                        <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontWeight: 700, color: job.aiScore >= 75 ? 'var(--accent-400)' : 'var(--warning-400)' }}>%{job.aiScore}</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--neutral-400)' }}>{job.aiReport.summary}</div>
                </div>
            )}

            {/* Resolution Actions */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button className="btn btn-accent btn-sm" onClick={() => onResolve(job.id, 'freelancer')}>
                    💻 Freelancer'a Öde
                </button>
                <button className="btn btn-warning btn-sm" onClick={() => onResolve(job.id, 'split')}>
                    ⚖️ Yarı Yarıya Paylaştır
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => onResolve(job.id, 'client')}>
                    👔 Müşteriye İade
                </button>
                <Link href={`/job/${job.id}`} className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto' }}>
                    📋 Detay Gör
                </Link>
            </div>
        </div>
    );
}
