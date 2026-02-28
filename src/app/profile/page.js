'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useWallet } from '../components/WalletProvider';
import { useJobs } from '../components/JobsProvider';
import { STATUS_MAP, getCategoryInfo, getStats } from '../lib/mockData';

export default function ProfilePage() {
    const router = useRouter();
    const { isConnected, address, shortAddress, chainId } = useWallet();
    const { jobs } = useJobs();

    useEffect(() => {
        if (!isConnected) router.replace('/');
    }, [isConnected, router]);

    if (!isConnected) return null;

    const myClientJobs = jobs.filter(j => j.client?.toLowerCase() === address?.toLowerCase());
    const myFreelancerJobs = jobs.filter(j => j.freelancer?.toLowerCase() === address?.toLowerCase());
    const allMyJobs = [...new Set([...myClientJobs, ...myFreelancerJobs])];

    const totalSpent = myClientJobs.filter(j => j.status === 6).reduce((s, j) => s + parseFloat(j.amount), 0);
    const totalEarned = myFreelancerJobs.filter(j => j.status === 6).reduce((s, j) => s + parseFloat(j.amount), 0);
    const activeEscrow = allMyJobs.filter(j => ![6, 7].includes(j.status)).reduce((s, j) => s + parseFloat(j.amount), 0);
    const avgScore = myFreelancerJobs.filter(j => j.aiScore > 0);
    const avgScoreVal = avgScore.length > 0 ? Math.round(avgScore.reduce((s, j) => s + j.aiScore, 0) / avgScore.length) : 0;

    return (
        <div className="main-content">
            <div style={{ textAlign: 'center', padding: '2rem 0 1.5rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>👤</div>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--neutral-100)' }}>Profilim</h1>
                <p style={{ fontSize: '0.9rem', color: 'var(--neutral-400)', marginTop: '0.5rem' }}>
                    Cüzdan bilgileri ve aktivite özeti
                </p>
            </div>

            {/* Wallet Info Card */}
            <div className="card animate-in" style={{ cursor: 'default', maxWidth: 600, margin: '0 auto 2rem' }}>
                <div className="card-header">
                    <div className="card-title">🦊 Cüzdan</div>
                    <span className="badge badge-approved">Bağlı</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-default)' }}>
                        <span style={{ fontSize: '0.82rem', color: 'var(--neutral-500)' }}>Adres</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--primary-400)' }}>{shortAddress}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-default)' }}>
                        <span style={{ fontSize: '0.82rem', color: 'var(--neutral-500)' }}>Tam Adres</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--neutral-300)', wordBreak: 'break-all', maxWidth: '60%', textAlign: 'right' }}>{address}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-default)' }}>
                        <span style={{ fontSize: '0.82rem', color: 'var(--neutral-500)' }}>Ağ</span>
                        <span style={{ fontSize: '0.82rem', color: 'var(--neutral-200)' }}>
                            {chainId === '0x89' ? '🟣 Polygon' : chainId === '0x1' ? '🔷 Ethereum' : `Chain ${chainId}`}
                        </span>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div style={{ maxWidth: 800, margin: '0 auto 2rem' }}>
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon primary">👔</div>
                        <div>
                            <div className="stat-value">{myClientJobs.length}</div>
                            <div className="stat-label">Oluşturduğum İşler</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon accent">💻</div>
                        <div>
                            <div className="stat-value">{myFreelancerJobs.length}</div>
                            <div className="stat-label">Üstlendiğim İşler</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon warning">💰</div>
                        <div>
                            <div className="stat-value">{activeEscrow.toFixed(1)} ETH</div>
                            <div className="stat-label">Aktif Escrow</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon info">🤖</div>
                        <div>
                            <div className="stat-value">%{avgScoreVal}</div>
                            <div className="stat-label">Ort. AI Skor</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Earnings Summary */}
            <div style={{ maxWidth: 800, margin: '0 auto 2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div className="card" style={{ cursor: 'default', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--neutral-500)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>Toplam Harcama</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--danger-400)' }}>{totalSpent.toFixed(2)} ETH</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)', marginTop: 4 }}>İşveren olarak ödenen</div>
                </div>
                <div className="card" style={{ cursor: 'default', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--neutral-500)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>Toplam Kazanç</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-400)' }}>{totalEarned.toFixed(2)} ETH</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)', marginTop: 4 }}>Freelancer olarak kazanılan</div>
                </div>
            </div>

            {/* Recent Activity */}
            <div style={{ maxWidth: 800, margin: '0 auto' }}>
                <div className="section-header">
                    <div>
                        <div className="section-title">📊 Son Aktivite</div>
                        <div className="section-subtitle">{allMyJobs.length} toplam iş</div>
                    </div>
                </div>

                {allMyJobs.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {allMyJobs.map(job => {
                            const status = STATUS_MAP[job.status] || STATUS_MAP[0];
                            const cat = getCategoryInfo(job.category);
                            const isJobClient = job.client?.toLowerCase() === address?.toLowerCase();

                            return (
                                <Link key={job.id} href={`/job/${job.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                    <div className="card" style={{ cursor: 'pointer', padding: '1rem 1.25rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: 0 }}>
                                                <span className={`badge ${isJobClient ? 'badge-open' : 'badge-approved'}`} style={{ fontSize: '0.6rem', flexShrink: 0 }}>
                                                    {isJobClient ? '👔 İŞVEREN' : '💻 FREELANCER'}
                                                </span>
                                                <div style={{ minWidth: 0 }}>
                                                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--neutral-100)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{job.title}</div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                                                        <span className={`badge ${status.badge}`} style={{ fontSize: '0.6rem' }}>{status.icon} {status.text}</span>
                                                        <span style={{ fontSize: '0.72rem', color: 'var(--neutral-500)' }}>{cat.icon} {cat.label}</span>
                                                        {job.aiScore > 0 && <span style={{ fontSize: '0.72rem', color: 'var(--neutral-400)' }}>🤖 %{job.aiScore}</span>}
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-400)', flexShrink: 0 }}>
                                                {job.amount} ETH
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-icon">🏗️</div>
                        <h3>Henüz aktivite yok</h3>
                        <p style={{ fontSize: '0.85rem' }}>İş oluşturun veya marketplace'den bir iş üstlenin.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
