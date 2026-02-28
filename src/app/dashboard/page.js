'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '../components/WalletProvider';
import { useJobs } from '../components/JobsProvider';
import JobCard from '../components/JobCard';
import { getStats } from '../lib/mockData';

export default function DashboardPage() {
    const router = useRouter();
    const { isConnected, address } = useWallet();
    const { jobs } = useJobs();
    const [filter, setFilter] = useState('marketplace');
    const [statusFilter, setStatusFilter] = useState('all');

    // All hooks MUST be called before any early return
    const filteredJobs = useMemo(() => {
        let result = [...jobs];

        // Tab filter
        if (filter === 'my-created') {
            result = result.filter(j => j.client?.toLowerCase() === address?.toLowerCase());
        } else if (filter === 'my-taken') {
            result = result.filter(j => j.freelancer?.toLowerCase() === address?.toLowerCase());
        }

        // Status filter
        if (statusFilter === 'open') result = result.filter(j => j.status === 0);
        else if (statusFilter === 'active') result = result.filter(j => [1, 2, 8].includes(j.status));
        else if (statusFilter === 'scored') result = result.filter(j => j.status === 3);
        else if (statusFilter === 'completed') result = result.filter(j => j.status === 6);
        else if (statusFilter === 'disputed') result = result.filter(j => j.status === 5);

        return result;
    }, [jobs, filter, statusFilter, address]);

    // Redirect in useEffect, not during render
    useEffect(() => {
        if (!isConnected) {
            router.replace('/');
        }
    }, [isConnected, router]);

    if (!isConnected) return null;

    const stats = getStats(jobs);

    return (
        <div className="main-content">
            {/* Header */}
            <div style={{ textAlign: 'center', padding: '2rem 0 1.5rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.03em', color: 'var(--neutral-100)' }}>
                    Dashboard
                </h1>
                <p style={{ fontSize: '0.95rem', color: 'var(--neutral-400)', marginTop: '0.5rem' }}>
                    İş ilanlarını keşfet veya kendi işlerini yönet.
                </p>
            </div>

            {/* Stats */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon primary">📋</div>
                    <div>
                        <div className="stat-value">{stats.total}</div>
                        <div className="stat-label">Toplam İş</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon accent">⚡</div>
                    <div>
                        <div className="stat-value">{stats.active}</div>
                        <div className="stat-label">Aktif</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon warning">💰</div>
                    <div>
                        <div className="stat-value">{stats.escrow} ETH</div>
                        <div className="stat-label">Escrow Kilitli</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon info">🤖</div>
                    <div>
                        <div className="stat-value">%{stats.avgScore}</div>
                        <div className="stat-label">Ort. AI Skor</div>
                    </div>
                </div>
            </div>

            {/* Main Tabs */}
            <div className="section-header">
                <div>
                    <div className="tabs">
                        <button className={`tab ${filter === 'marketplace' ? 'active' : ''}`} onClick={() => setFilter('marketplace')}>
                            🏪 Marketplace
                        </button>
                        <button className={`tab ${filter === 'my-created' ? 'active' : ''}`} onClick={() => setFilter('my-created')}>
                            📋 Oluşturduklarım
                        </button>
                        <button className={`tab ${filter === 'my-taken' ? 'active' : ''}`} onClick={() => setFilter('my-taken')}>
                            💼 Üstlendiklerim
                        </button>
                    </div>
                </div>
                <button className="btn btn-primary" onClick={() => router.push('/create-job')}>
                    ➕ Yeni İş Aç
                </button>
            </div>

            {/* Status Filters */}
            <div className="tabs" style={{ marginBottom: '1.5rem' }}>
                {[
                    { key: 'all', label: 'Tümü' },
                    { key: 'open', label: 'Açık' },
                    { key: 'active', label: 'Aktif' },
                    { key: 'scored', label: 'Skorlandı' },
                    { key: 'completed', label: 'Tamamlandı' },
                    { key: 'disputed', label: 'Anlaşmazlık' },
                ].map(f => (
                    <button key={f.key} className={`tab ${statusFilter === f.key ? 'active' : ''}`} onClick={() => setStatusFilter(f.key)}>
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Jobs Grid */}
            {filteredJobs.length > 0 ? (
                <div className="jobs-grid">
                    {filteredJobs.map(job => (
                        <JobCard key={job.id} job={job} />
                    ))}
                </div>
            ) : (
                <div className="empty-state">
                    <div className="empty-icon">🔍</div>
                    <h3>Bu filtreye uygun iş bulunamadı</h3>
                    <p style={{ fontSize: '0.85rem' }}>Farklı bir filtre deneyin veya yeni iş oluşturun.</p>
                </div>
            )}
        </div>
    );
}
