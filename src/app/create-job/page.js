'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '../components/WalletProvider';
import { useJobs } from '../components/JobsProvider';
import { useToast } from '../components/Toast';
import { CATEGORIES } from '../lib/mockData';

export default function CreateJobPage() {
    const router = useRouter();
    const { isConnected, address } = useWallet();
    const { addJob } = useJobs();
    const { addToast } = useToast();

    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [brief, setBrief] = useState('');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!isConnected) router.replace('/');
    }, [isConnected, router]);

    if (!isConnected) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title || !category || !brief || !amount) {
            addToast('error', 'Eksik Bilgi', 'Lütfen tüm alanları doldurun.');
            return;
        }

        if (parseFloat(amount) <= 0) {
            addToast('error', 'Geçersiz Miktar', 'Ödeme miktarı 0\'dan büyük olmalı.');
            return;
        }

        const wc = brief.trim().split(/\s+/).length;
        if (wc < 10) {
            addToast('warning', 'Brief Çok Kısa', 'AI Oracle için en az 30 kelimelik brief önerilir.');
        }

        setLoading(true);

        // Simulating contract interaction
        setTimeout(() => {
            const newJob = addJob({
                title,
                client: address,
                clientName: 'Siz (Demo)',
                freelancer: null,
                freelancerName: null,
                amount,
                category,
                status: 0,
                aiScore: 0,
                revisionsLeft: 5,
                totalRevisions: 0,
                createdAt: Date.now(),
                deliveredAt: null,
                aiScoredAt: null,
                deadline: Date.now() + 30 * 24 * 3600 * 1000,
                brief,
                delivery: null,
                aiReport: null,
            });

            addToast('success', 'İş Oluşturuldu! 🎉', `"${title}" ilanı açıldı ve ${amount} ETH escrow'a kilitlendi.`);
            setLoading(false);
            router.push(`/job/${newJob.id}`);
        }, 1200);
    };

    return (
        <div className="main-content">
            <div style={{ maxWidth: 720, margin: '0 auto' }}>
                <div style={{ textAlign: 'center', padding: '2rem 0 1.5rem' }}>
                    <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--neutral-100)' }}>Yeni İş Oluştur</h1>
                    <p style={{ fontSize: '0.9rem', color: 'var(--neutral-400)', marginTop: '0.5rem' }}>
                        Ödemeniz akıllı kontrata kilitlenecek. AI onayı sonrası ödeme serbest kalır.
                    </p>
                </div>

                <div className="card animate-in" style={{ cursor: 'default' }}>
                    <form onSubmit={handleSubmit}>
                        {/* Title */}
                        <div className="form-group">
                            <label className="form-label">İş Başlığı <span className="req">*</span></label>
                            <input type="text" className="form-input" value={title} onChange={e => setTitle(e.target.value)}
                                placeholder="Örn: E-Ticaret Sitesi Geliştirme" required minLength={5} maxLength={100} />
                        </div>

                        {/* Category */}
                        <div className="form-group">
                            <label className="form-label">Kategori <span className="req">*</span></label>
                            <select className="form-select" value={category} onChange={e => setCategory(e.target.value)} required>
                                <option value="">Kategori seçin...</option>
                                {CATEGORIES.map(c => (
                                    <option key={c.value} value={c.value}>{c.icon} {c.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Brief */}
                        <div className="form-group">
                            <label className="form-label">Brief (İş Tanımı) <span className="req">*</span></label>
                            <textarea className="form-textarea" value={brief} onChange={e => setBrief(e.target.value)}
                                placeholder={"İstediğiniz işi detaylı açıklayın. Her maddeyi ayrı satıra yazın.\n\nÖrnek:\n1. Responsive tasarım\n2. Admin paneli\n3. Ödeme sistemi entegrasyonu"}
                                required minLength={30} maxLength={3000} style={{ minHeight: 180 }} />
                            <div className="form-hint">
                                {brief.length}/3000 karakter · {brief.trim().split(/\s+/).filter(Boolean).length} kelime — AI Oracle bu brief ile teslimi karşılaştıracak.
                            </div>
                        </div>

                        {/* Amount */}
                        <div className="form-group">
                            <label className="form-label">Ödeme Miktarı (ETH) <span className="req">*</span></label>
                            <div style={{ position: 'relative' }}>
                                <input type="number" className="form-input" value={amount} onChange={e => setAmount(e.target.value)}
                                    placeholder="0.00" step="0.01" min="0.01" required style={{ paddingRight: 60 }} />
                                <span style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-400)' }}>ETH</span>
                            </div>
                            <div className="form-hint">Bu miktar akıllı kontrata (escrow) kilitlenecektir.</div>
                        </div>

                        {/* Rules Info Box */}
                        <div style={{ padding: '1.25rem', background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.2)', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <span>ℹ️</span>
                                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--info-400)' }}>Otomatik Kurallar</span>
                            </div>
                            <ul style={{ fontSize: '0.8rem', color: 'var(--neutral-400)', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
                                <li>İlan <strong style={{ color: 'var(--neutral-200)' }}>30 gün</strong> içinde üstlenilmezse otomatik kapanır ve ödeme iade edilir.</li>
                                <li>AI skoru ≥ %75 ise freelancer'a <strong style={{ color: 'var(--neutral-200)' }}>5 revize hakkı</strong> tanımlanır.</li>
                                <li>AI onayından sonra <strong style={{ color: 'var(--neutral-200)' }}>72 saat</strong> itiraz yoksa ödeme otomatik serbest.</li>
                                <li>Ödeme escrow'da kilitli — ne siz ne freelancer çekebilir.</li>
                            </ul>
                        </div>

                        {/* Actions */}
                        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                            <button type="button" className="btn btn-ghost" onClick={() => router.push('/dashboard')}>İptal</button>
                            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                                {loading ? '⏳ Kontrata yazılıyor...' : '🔒 İş Oluştur & ETH Kilitle'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
