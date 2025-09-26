import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { SessionEntry, Settings, Metrics } from '@/types';

interface RitualDB extends DBSchema {
  sessions: {
    key: string;
    value: SessionEntry;
    indexes: { 'by-date': string };
  };
  settings: {
    key: string;
    value: Settings;
  };
}

const DB_NAME = 'ritual-db';
const DB_VERSION = 1;

let db: IDBPDatabase<RitualDB> | null = null;

async function getDB(): Promise<IDBPDatabase<RitualDB>> {
  if (db) return db;
  
  db = await openDB<RitualDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const sessionStore = db.createObjectStore('sessions', { keyPath: 'id' });
      sessionStore.createIndex('by-date', 'dateISO');
      
      db.createObjectStore('settings', { keyPath: 'id' });
    },
  });
  
  return db;
}

// Fallback to localStorage if IndexedDB fails
function getFallbackStorage() {
  if (typeof window === 'undefined') return null;
  return window.localStorage;
}

// Session Storage
export async function saveSession(session: SessionEntry): Promise<void> {
  try {
    const database = await getDB();
    await database.put('sessions', session);
  } catch (error) {
    console.warn('IndexedDB failed, falling back to localStorage:', error);
    const storage = getFallbackStorage();
    if (storage) {
      const sessions = JSON.parse(storage.getItem('sessions') || '[]');
      const existingIndex = sessions.findIndex((s: SessionEntry) => s.id === session.id);
      if (existingIndex >= 0) {
        sessions[existingIndex] = session;
      } else {
        sessions.push(session);
      }
      storage.setItem('sessions', JSON.stringify(sessions));
    }
  }
}

export async function getSession(dateISO: string): Promise<SessionEntry | null> {
  try {
    const database = await getDB();
    const sessions = await database.getAllFromIndex('sessions', 'by-date', dateISO);
    return sessions[0] || null;
  } catch (error) {
    console.warn('IndexedDB failed, falling back to localStorage:', error);
    const storage = getFallbackStorage();
    if (storage) {
      const sessions: SessionEntry[] = JSON.parse(storage.getItem('sessions') || '[]');
      return sessions.find(s => s.dateISO === dateISO) || null;
    }
    return null;
  }
}

export async function getAllSessions(): Promise<SessionEntry[]> {
  try {
    const database = await getDB();
    return await database.getAll('sessions');
  } catch (error) {
    console.warn('IndexedDB failed, falling back to localStorage:', error);
    const storage = getFallbackStorage();
    if (storage) {
      return JSON.parse(storage.getItem('sessions') || '[]');
    }
    return [];
  }
}

export async function deleteSession(id: string): Promise<void> {
  try {
    const database = await getDB();
    await database.delete('sessions', id);
  } catch (error) {
    console.warn('IndexedDB failed, falling back to localStorage:', error);
    const storage = getFallbackStorage();
    if (storage) {
      const sessions: SessionEntry[] = JSON.parse(storage.getItem('sessions') || '[]');
      const filtered = sessions.filter(s => s.id !== id);
      storage.setItem('sessions', JSON.stringify(filtered));
    }
  }
}

// Settings Storage
export async function saveSettings(settings: Settings): Promise<void> {
  try {
    const database = await getDB();
    await database.put('settings', { id: 'settings', ...settings } as any);
  } catch (error) {
    console.warn('IndexedDB failed, falling back to localStorage:', error);
    const storage = getFallbackStorage();
    if (storage) {
      storage.setItem('settings', JSON.stringify(settings));
    }
  }
}

export async function getSettings(): Promise<Settings> {
  const defaultSettings: Settings = {
    defaultRounds: 3,
    audioEnabled: true,
    timezone: 'Africa/Lagos',
  };

  try {
    const database = await getDB();
    const settings = await database.get('settings', 'settings');
    return settings || defaultSettings;
  } catch (error) {
    console.warn('IndexedDB failed, falling back to localStorage:', error);
    const storage = getFallbackStorage();
    if (storage) {
      const saved = storage.getItem('settings');
      if (saved) {
        return { ...defaultSettings, ...JSON.parse(saved) };
      }
    }
    return defaultSettings;
  }
}

// Metrics Calculation
export async function calculateMetrics(): Promise<Metrics> {
  const sessions = await getAllSessions();
  
  // Get today's date in Africa/Lagos timezone (same as session storage)
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' });
  
  // Sort sessions by date (newest first)
  const sortedSessions = sessions.sort((a, b) => b.dateISO.localeCompare(a.dateISO));
  
  if (sortedSessions.length === 0) {
    return {
      currentStreak: 0,
      bestStreak: 0,
      adherence7: 0,
      adherence30: 0,
      avgDurationSec: 0,
      avgPlankSec: 0,
    };
  }
  
  // Calculate streaks
  let currentStreak = 0;
  let bestStreak = 0;
  
  // Check if today has a session
  const todaySession = sessions.find(s => s.dateISO === today);
  
  if (todaySession) {
    // Calculate current streak starting from today
    currentStreak = 1;
    let checkDate = new Date(today + 'T00:00:00');
    
    for (let i = 1; i < sortedSessions.length; i++) {
      checkDate.setDate(checkDate.getDate() - 1);
      const checkDateStr = checkDate.toISOString().split('T')[0];
      
      if (sessions.find(s => s.dateISO === checkDateStr)) {
        currentStreak++;
      } else {
        break; // Streak broken
      }
    }
  }
  
  // Calculate best streak by finding the longest consecutive sequence
  let tempStreak = 1;
  bestStreak = 1;
  
  for (let i = 0; i < sortedSessions.length - 1; i++) {
    const currentDate = new Date(sortedSessions[i].dateISO + 'T00:00:00');
    const nextDate = new Date(sortedSessions[i + 1].dateISO + 'T00:00:00');
    const diffDays = Math.floor((currentDate.getTime() - nextDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      tempStreak++;
    } else {
      bestStreak = Math.max(bestStreak, tempStreak);
      tempStreak = 1;
    }
  }
  
  bestStreak = Math.max(bestStreak, tempStreak);
  
  // Calculate adherence using Africa/Lagos timezone
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  // Convert to date strings in Africa/Lagos timezone for comparison
  const sevenDaysAgoStr = sevenDaysAgo.toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' });
  const thirtyDaysAgoStr = thirtyDaysAgo.toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' });
  
  const sessions7Days = sessions.filter(s => s.dateISO >= sevenDaysAgoStr);
  const sessions30Days = sessions.filter(s => s.dateISO >= thirtyDaysAgoStr);
  
  const adherence7 = sessions7Days.length > 0 ? (sessions7Days.length / 7) * 100 : 0;
  const adherence30 = sessions30Days.length > 0 ? (sessions30Days.length / 30) * 100 : 0;
  
  // Calculate averages
  const totalDuration = sessions.reduce((sum, s) => sum + s.totalDurationSec, 0);
  const totalPlank = sessions.reduce((sum, s) => sum + s.plankAchievedSec, 0);
  
  const avgDurationSec = sessions.length > 0 ? totalDuration / sessions.length : 0;
  const avgPlankSec = sessions.length > 0 ? totalPlank / sessions.length : 0;
  
  return {
    currentStreak,
    bestStreak,
    adherence7: Math.round(adherence7),
    adherence30: Math.round(adherence30),
    avgDurationSec: Math.round(avgDurationSec),
    avgPlankSec: Math.round(avgPlankSec),
  };
}

// CSV Export
export function exportToCSV(sessions: SessionEntry[]): string {
  const headers = [
    'Date',
    'Completed',
    'Rounds',
    'Total Duration (sec)',
    'Plank Target (sec)',
    'Plank Achieved (sec)',
    'Modified Pushups',
    'Anchor Line',
    'Notes',
  ];
  
  const rows = sessions.map(session => [
    session.dateISO,
    'Yes',
    session.roundsCompleted,
    session.totalDurationSec,
    session.plankTargetSec,
    session.plankAchievedSec,
    session.modifiedPushups ? 'Yes' : 'No',
    session.anchorLine,
    session.notes || '',
  ]);
  
  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');
  
  return csvContent;
}

// Data Reset
export async function resetAllData(): Promise<void> {
  try {
    const database = await getDB();
    await database.clear('sessions');
    await database.clear('settings');
  } catch (error) {
    console.warn('IndexedDB failed, falling back to localStorage:', error);
    const storage = getFallbackStorage();
    if (storage) {
      storage.removeItem('sessions');
      storage.removeItem('settings');
    }
  }
}
