'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from './components/WalletProvider';

export default function LandingPage() {
  const router = useRouter();
  const { connect, isConnected, isConnecting } = useWallet();

  // Redirect if already connected — inside useEffect to avoid setState-during-render
  useEffect(() => {
    if (isConnected) {
      router.replace('/dashboard');
    }
  }, [isConnected, router]);

  const handleConnect = async () => {
    const success = await connect();
    if (success) {
      router.push('/dashboard');
    }
  };

  // Don't render landing if already connected (will redirect)
  if (isConnected) {
    return null;
  }

  return (
    <div className="landing">
      <h1>ChainLance</h1>
      <p>
        AI destekli akıllı kontrat escrow sistemi ile güvenli freelance platform.
        Cüzdanınızı bağlayın, iş oluşturun veya üstlenin.
      </p>

      <button className="connect-btn" onClick={handleConnect} disabled={isConnecting}>
        {isConnecting ? (
          <>⏳ Bağlanıyor...</>
        ) : (
          <>🦊 Connect Wallet</>
        )}
      </button>

      <div className="landing-features">
        <div className="landing-feature">
          <div className="feat-icon">🔒</div>
          <div className="feat-title">Escrow Güvenliği</div>
          <div className="feat-desc">Ödemeniz akıllı kontratta kilitli kalır, kimse tek başına çekemez.</div>
        </div>
        <div className="landing-feature">
          <div className="feat-icon">🤖</div>
          <div className="feat-title">AI Oracle Taraması</div>
          <div className="feat-desc">Teslim edilen iş otomatik olarak brief ile karşılaştırılır ve skorlanır.</div>
        </div>
        <div className="landing-feature">
          <div className="feat-icon">⚔️</div>
          <div className="feat-title">Metin2 Takas Sistemi</div>
          <div className="feat-desc">İki taraf da ne aldığını/verdiğini görür. 3 adımlı onay süreci.</div>
        </div>
        <div className="landing-feature">
          <div className="feat-icon">🛡️</div>
          <div className="feat-title">Suistimal Koruması</div>
          <div className="feat-desc">AI skoru yüksekse müşteri red edemez. Boş teslim yapılamaz.</div>
        </div>
      </div>

      {/* Architecture Info */}
      <div style={{ marginTop: '4rem', maxWidth: 600, textAlign: 'left' }}>
        <div className="card" style={{ cursor: 'default' }}>
          <div className="card-header">
            <div className="card-title">🏗️ Nasıl Çalışır?</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem', color: 'var(--neutral-400)' }}>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.2rem' }}>1️⃣</span>
              <div><strong style={{ color: 'var(--neutral-200)' }}>İş Aç & Kilitle</strong> — İşveren brief yazar ve ETH'yi escrow'a kilitler.</div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.2rem' }}>2️⃣</span>
              <div><strong style={{ color: 'var(--neutral-200)' }}>Teslim Et</strong> — Freelancer işi tamamlar ve URL/metin teslim eder (geri alınamaz).</div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.2rem' }}>3️⃣</span>
              <div><strong style={{ color: 'var(--neutral-200)' }}>AI Tarar</strong> — Oracle brief vs teslimi karşılaştırır, skor ve rapor üretir.</div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.2rem' }}>4️⃣</span>
              <div><strong style={{ color: 'var(--neutral-200)' }}>Karar</strong> — Müşteri onaylar veya revize ister (max 5). 72 saat itiraz yoksa → otomatik ödeme.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
