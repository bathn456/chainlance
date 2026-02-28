'use client';

import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { DEMO_ADDRESS } from '../lib/mockData';

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
    const [address, setAddress] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const [chainId, setChainId] = useState(null);
    const [isConnecting, setIsConnecting] = useState(false);

    const shortAddress = address
        ? `${address.slice(0, 6)}...${address.slice(-4)}`
        : '';

    const connect = useCallback(async () => {
        if (typeof window === 'undefined' || !window.ethereum) {
            // MetaMask yüklü değilse demo moduna geç
            setAddress(DEMO_ADDRESS);
            setIsConnected(true);
            setChainId('0x89'); // Polygon
            return true;
        }

        try {
            setIsConnecting(true);
            const accounts = await window.ethereum.request({
                method: 'eth_requestAccounts',
            });

            if (accounts.length > 0) {
                setAddress(accounts[0]);
                setIsConnected(true);

                const chain = await window.ethereum.request({ method: 'eth_chainId' });
                setChainId(chain);
                return true;
            }
        } catch (err) {
            console.error('Wallet connection failed:', err);
            // Fallback to demo mode
            setAddress(DEMO_ADDRESS);
            setIsConnected(true);
            setChainId('0x89');
            return true;
        } finally {
            setIsConnecting(false);
        }
        return false;
    }, []);

    const disconnect = useCallback(() => {
        setAddress(null);
        setIsConnected(false);
        setChainId(null);
    }, []);

    // Listen for account/chain changes
    useEffect(() => {
        if (typeof window === 'undefined' || !window.ethereum) return;

        const handleAccountsChanged = (accounts) => {
            if (accounts.length === 0) {
                disconnect();
            } else {
                setAddress(accounts[0]);
            }
        };

        const handleChainChanged = (chain) => {
            setChainId(chain);
        };

        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);

        return () => {
            window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
            window.ethereum.removeListener('chainChanged', handleChainChanged);
        };
    }, [disconnect]);

    return (
        <WalletContext.Provider
            value={{
                address,
                shortAddress,
                isConnected,
                isConnecting,
                chainId,
                connect,
                disconnect,
            }}
        >
            {children}
        </WalletContext.Provider>
    );
}

export function useWallet() {
    const ctx = useContext(WalletContext);
    if (!ctx) throw new Error('useWallet must be used within WalletProvider');
    return ctx;
}
