'use client';

import Link from 'next/link';
import { STATUS_MAP, getCategoryInfo, daysLeft } from '../lib/mockData';

export default function JobCard({ job }) {
    const status = STATUS_MAP[job.status] || STATUS_MAP[0];
    const cat = getCategoryInfo(job.category);
    const remaining = daysLeft(job.deadline);

    return (
        <Link href={`/job/${job.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="job-card">
                <div className="job-card-header">
                    <div>
                        <div className="job-card-title">{job.title}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                            <span className={`badge ${status.badge}`}>{status.icon} {status.text}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>{cat.icon} {cat.label}</span>
                        </div>
                    </div>
                    <div className="job-card-amount">{job.amount} ETH</div>
                </div>

                <div className="job-card-brief">{job.brief.split('\n')[0]}</div>

                <div className="job-card-meta">
                    {job.clientName && <span>👤 {job.clientName}</span>}
                    {job.freelancerName && <span>💻 {job.freelancerName}</span>}
                    {job.aiScore > 0 && <span>🤖 {job.aiScore}%</span>}
                    <span style={{ marginLeft: 'auto' }}>
                        ⏱️ {remaining > 0 ? `${remaining} gün` : 'Süre doldu'}
                    </span>
                </div>
            </div>
        </Link>
    );
}
