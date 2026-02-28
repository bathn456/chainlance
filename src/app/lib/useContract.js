'use client';

import { useState, useCallback, useEffect } from 'react';
import { useWallet } from '../components/WalletProvider';

/**
 * Hook for interacting with the FreelanceEscrow smart contract.
 * In demo mode, returns mock functions. With MetaMask, uses ethers.js.
 */
export function useContract() {
    const { address, isConnected } = useWallet();
    const [contract, setContract] = useState(null);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        async function init() {
            if (!isConnected || typeof window === 'undefined' || !window.ethereum) {
                // Demo mode — no real contract
                setIsReady(true);
                return;
            }

            try {
                const { BrowserProvider, Contract } = await import('ethers');
                const { CONTRACT_ADDRESS, FREELANCE_ESCROW_ABI } = await import('./contractABI');

                const provider = new BrowserProvider(window.ethereum);
                const signer = await provider.getSigner();
                const c = new Contract(CONTRACT_ADDRESS, FREELANCE_ESCROW_ABI, signer);
                setContract(c);
                setIsReady(true);
            } catch (err) {
                console.warn('Contract init failed (demo mode):', err.message);
                setIsReady(true);
            }
        }
        init();
    }, [isConnected, address]);

    const createJob = useCallback(async (briefHash, amountEth) => {
        if (!contract) {
            console.log('[Demo] createJob:', briefHash, amountEth, 'ETH');
            return { hash: '0xdemo...tx' };
        }
        const { parseEther } = await import('ethers');
        const tx = await contract.createJob(briefHash, { value: parseEther(amountEth) });
        return await tx.wait();
    }, [contract]);

    const acceptJob = useCallback(async (jobId) => {
        if (!contract) {
            console.log('[Demo] acceptJob:', jobId);
            return { hash: '0xdemo...tx' };
        }
        const tx = await contract.acceptJob(jobId);
        return await tx.wait();
    }, [contract]);

    const deliverWork = useCallback(async (jobId, deliveryHash) => {
        if (!contract) {
            console.log('[Demo] deliverWork:', jobId, deliveryHash);
            return { hash: '0xdemo...tx' };
        }
        const tx = await contract.deliverWork(jobId, deliveryHash);
        return await tx.wait();
    }, [contract]);

    const approveAndRelease = useCallback(async (jobId) => {
        if (!contract) {
            console.log('[Demo] approveAndRelease:', jobId);
            return { hash: '0xdemo...tx' };
        }
        const tx = await contract.approveAndRelease(jobId);
        return await tx.wait();
    }, [contract]);

    const requestRevision = useCallback(async (jobId) => {
        if (!contract) {
            console.log('[Demo] requestRevision:', jobId);
            return { hash: '0xdemo...tx' };
        }
        const tx = await contract.requestRevision(jobId);
        return await tx.wait();
    }, [contract]);

    const openDispute = useCallback(async (jobId) => {
        if (!contract) {
            console.log('[Demo] openDispute:', jobId);
            return { hash: '0xdemo...tx' };
        }
        const tx = await contract.openDispute(jobId);
        return await tx.wait();
    }, [contract]);

    const resolveDispute = useCallback(async (jobId, clientPercent) => {
        if (!contract) {
            console.log('[Demo] resolveDispute:', jobId, clientPercent);
            return { hash: '0xdemo...tx' };
        }
        const tx = await contract.resolveDispute(jobId, clientPercent);
        return await tx.wait();
    }, [contract]);

    return {
        contract,
        isReady,
        createJob,
        acceptJob,
        deliverWork,
        approveAndRelease,
        requestRevision,
        openDispute,
        resolveDispute,
    };
}
