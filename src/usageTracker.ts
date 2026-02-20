import { Storage } from './storage';

interface UsageRecord {
    timestamp: number;
    tokens: number;
}

const STORAGE_KEY = 'antigravity.tokenUsage';

export class UsageTracker {
    constructor(private storage: Storage) {}

    public async addUsage(tokens: number): Promise<void> {
        let history = this.storage.get<UsageRecord[]>(STORAGE_KEY, []);
        const now = Date.now();
        history.push({ timestamp: now, tokens });

        // Prune records older than 8 days to keep storage clean
        const cutoff = now - (8 * 24 * 60 * 60 * 1000);
        history = history.filter(r => r.timestamp > cutoff);

        await this.storage.update(STORAGE_KEY, history);
    }

    public getDailyUsage(): number {
        const history = this.storage.get<UsageRecord[]>(STORAGE_KEY, []);
        const now = Date.now();
        // Start of today (local time)
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const startTimestamp = startOfDay.getTime();

        return history
            .filter(r => r.timestamp >= startTimestamp)
            .reduce((sum, r) => sum + r.tokens, 0);
    }

    public getWeeklyUsage(): number {
        const history = this.storage.get<UsageRecord[]>(STORAGE_KEY, []);
        const now = Date.now();
        // Last 7 days rolling window
        const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000);

        return history
            .filter(r => r.timestamp >= oneWeekAgo)
            .reduce((sum, r) => sum + r.tokens, 0);
    }

    public async resetStats(): Promise<void> {
        await this.storage.update(STORAGE_KEY, []);
    }
}
