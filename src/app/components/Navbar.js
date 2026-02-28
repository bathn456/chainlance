'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWallet } from './WalletProvider';
import { useJobs } from './JobsProvider';

export default function Navbar() {
    const pathname = usePathname();
    const { isConnected, shortAddress, address, connect, disconnect } = useWallet();
    const { jobs } = useJobs();
    const [showWalletMenu, setShowWalletMenu] = useState(false);
    const menuRef = useRef(null);

    // Close menu on outside click
    useEffect(() => {
        function handleClickOutside(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setShowWalletMenu(false);
            }
        }
        if (showWalletMenu) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [showWalletMenu]);

    // All hooks are above — safe to early return now
    if (!isConnected) return null;

    const disputeCount = jobs.filter(j => j.status === 5).length;

    const handleCopyAddress = () => {
        if (address) {
            navigator.clipboard.writeText(address).catch(() => { });
        }
        setShowWalletMenu(false);
    };

    const handleDisconnect = () => {
        setShowWalletMenu(false);
        // Small delay so menu closes first
        setTimeout(() => disconnect(), 50);
    };

    return (
        <nav className="navbar">
            <Link href="/dashboard" style={{ textDecoration: 'none' }}>
                <div className="navbar-brand">
                    <div className="logo-icon">⛓️</div>
                    <span>ChainLance</span>
                </div>
            </Link>

            <div className="navbar-links">
                <Link href="/dashboard" className={`nav-link ${pathname === '/dashboard' ? 'active' : ''}`}>
                    📊 Dashboard
                </Link>
                <Link href="/create-job" className={`nav-link ${pathname === '/create-job' ? 'active' : ''}`}>
                    ➕ Yeni İş
                </Link>
                <Link href="/disputes" className={`nav-link ${pathname === '/disputes' ? 'active' : ''}`}>
                    ⚖️ Anlaşmazlıklar
                    {disputeCount > 0 && (
                        <span style={{
                            marginLeft: 4, padding: '1px 7px', borderRadius: 'var(--radius-full)',
                            background: 'var(--danger-500)', color: 'white', fontSize: '0.68rem', fontWeight: 700
                        }}>
                            {disputeCount}
                        </span>
                    )}
                </Link>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Link href="/profile" className={`nav-link ${pathname === '/profile' ? 'active' : ''}`} style={{ padding: '0.35rem 0.75rem' }}>
                    👤
                </Link>

                {/* Wallet Dropdown */}
                <div ref={menuRef} style={{ position: 'relative' }}>
                    <button
                        className="wallet-btn"
                        onClick={() => setShowWalletMenu(prev => !prev)}
                    >
                        <span className="dot" />
                        {shortAddress}
                        <span style={{ fontSize: '0.6rem', marginLeft: 2, opacity: 0.6 }}>▼</span>
                    </button>

                    {showWalletMenu && (
                        <div className="wallet-dropdown">
                            <div className="wallet-dropdown-header">
                                <div style={{ fontSize: '0.72rem', color: 'var(--neutral-500)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>Bağlı Cüzdan</div>
                                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--accent-400)', marginTop: 4, wordBreak: 'break-all' }}>{address}</div>
                                <div style={{ fontSize: '0.72rem', color: 'var(--neutral-500)', marginTop: 4 }}>🟣 Polygon Network</div>
                            </div>

                            <button className="wallet-dropdown-item" onClick={handleCopyAddress}>
                                📋 Adresi Kopyala
                            </button>
                            <Link href="/profile" className="wallet-dropdown-item" onClick={() => setShowWalletMenu(false)} style={{ textDecoration: 'none' }}>
                                👤 Profilim
                            </Link>
                            <Link href="/dashboard" className="wallet-dropdown-item" onClick={() => setShowWalletMenu(false)} style={{ textDecoration: 'none' }}>
                                📊 Dashboard
                            </Link>
                            <div style={{ borderTop: '1px solid var(--border-default)', margin: '0.25rem 0' }} />
                            <button className="wallet-dropdown-item danger" onClick={handleDisconnect}>
                                🔌 Bağlantıyı Kes
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
