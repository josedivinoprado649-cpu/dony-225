
// services/dashboardService.ts

export interface DashboardStats {
    ordersToday: number;
    revenueToday: number;
    newClientsToday: number;
    averageTicket: number;
    lastUpdate: string; // ISO date string (YYYY-MM-DD)
}

export interface HistoricalData {
    date: string;
    ordersToday: number;
    revenueToday: number;
    newClientsToday: number;
    averageTicket: number;
}

export interface SaleRecord {
    id: string;
    orderId: string;
    customerName: string;
    items: string[];
    total: number;
    date: string; // ISO Date full string
    timestamp: number;
}

const DASHBOARD_STATS_STORAGE_KEY = 'donyburguers-dashboard-stats';
const DASHBOARD_HISTORY_STORAGE_KEY = 'donyburguers-dashboard-history';


const getTodayDateString = (): string => {
    return new Date().toISOString().split('T')[0];
};

// These values act as the base for a new day's stats.
const defaultStatsForNewDay: Omit<DashboardStats, 'lastUpdate'> = {
    ordersToday: 0,
    revenueToday: 0,
    newClientsToday: 0,
    averageTicket: 0,
};

const loadHistory = (): HistoricalData[] => {
    try {
        const storedHistory = localStorage.getItem(DASHBOARD_HISTORY_STORAGE_KEY);
        return storedHistory ? JSON.parse(storedHistory) : [];
    } catch (error) {
        console.error("Error loading dashboard history", error);
        return [];
    }
};

const saveHistory = (history: HistoricalData[]) => {
    try {
        localStorage.setItem(DASHBOARD_HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
        console.error("Error saving dashboard history", error);
    }
};

const loadStats = (): DashboardStats => {
    try {
        const storedStats = localStorage.getItem(DASHBOARD_STATS_STORAGE_KEY);
        if (storedStats) {
            const parsedStats: DashboardStats = JSON.parse(storedStats);
            const today = getTodayDateString();
            
            // If the stored data is from a previous day, reset the daily stats.
            if (parsedStats.lastUpdate !== today) {
                const newDayStats = {
                    ...defaultStatsForNewDay,
                    lastUpdate: today,
                };
                saveStats(newDayStats);
                return newDayStats;
            }
            return parsedStats;
        }
    } catch (error) {
        console.error("Error reading dashboard stats from local storage", error);
    }
    
    // Return initial stats for today if nothing is stored or if there's an error.
    const initialStats = {
        ...defaultStatsForNewDay,
        lastUpdate: getTodayDateString(),
    };
    saveStats(initialStats);
    return initialStats;
};

const saveStats = (stats: DashboardStats) => {
    try {
        localStorage.setItem(DASHBOARD_STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch (error) {
        console.error("Error saving dashboard stats to local storage", error);
    }
};

const archiveAndResetStats = (currentStats: DashboardStats): DashboardStats => {
    const statToArchive: HistoricalData = {
        date: currentStats.lastUpdate,
        ordersToday: currentStats.ordersToday,
        revenueToday: currentStats.revenueToday,
        newClientsToday: currentStats.newClientsToday,
        averageTicket: currentStats.averageTicket,
    };

    const history = loadHistory();
    const existingIndex = history.findIndex(h => h.date === statToArchive.date);
    
    if (existingIndex > -1) {
        // Update today's record if it already exists
        history[existingIndex] = statToArchive;
    } else {
        history.push(statToArchive);
    }
    
    history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    saveHistory(history);

    // Create and return the new reset stats for today
    const newDayStats: DashboardStats = {
        ...defaultStatsForNewDay,
        lastUpdate: getTodayDateString(),
    };
    saveStats(newDayStats); // also save them
    return newDayStats;
};

export const dashboardService = {
    loadStats,
    saveStats,
    loadHistory,
    archiveAndResetStats,
};
