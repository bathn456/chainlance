'use client';

import { createContext, useContext, useState, useCallback } from 'react';
import { INITIAL_JOBS } from '../lib/mockData';

const JobsContext = createContext(null);

export function JobsProvider({ children }) {
    const [jobs, setJobs] = useState(() => INITIAL_JOBS.map(j => ({ ...j })));
    const [version, setVersion] = useState(0);

    const getJob = useCallback((id) => {
        return jobs.find(j => j.id === id);
    }, [jobs]);

    const updateJob = useCallback((id, updates) => {
        setJobs(prev => prev.map(j => j.id === id ? { ...j, ...updates } : j));
        setVersion(v => v + 1);
    }, []);

    const addJob = useCallback((job) => {
        const newJob = { ...job, id: Math.max(0, ...jobs.map(j => j.id)) + 1 };
        setJobs(prev => [...prev, newJob]);
        setVersion(v => v + 1);
        return newJob;
    }, [jobs]);

    const getJobsByClient = useCallback((address) => {
        if (!address) return [];
        return jobs.filter(j => j.client?.toLowerCase() === address.toLowerCase());
    }, [jobs]);

    const getJobsByFreelancer = useCallback((address) => {
        if (!address) return [];
        return jobs.filter(j => j.freelancer?.toLowerCase() === address.toLowerCase());
    }, [jobs]);

    const getDisputedJobs = useCallback(() => {
        return jobs.filter(j => j.status === 5);
    }, [jobs]);

    return (
        <JobsContext.Provider value={{
            jobs,
            version,
            getJob,
            updateJob,
            addJob,
            getJobsByClient,
            getJobsByFreelancer,
            getDisputedJobs,
        }}>
            {children}
        </JobsContext.Provider>
    );
}

export function useJobs() {
    const ctx = useContext(JobsContext);
    if (!ctx) throw new Error('useJobs must be used within JobsProvider');
    return ctx;
}
