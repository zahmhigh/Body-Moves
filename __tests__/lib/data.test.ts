import { 
  calculateMetrics, 
  exportToCSV, 
  getSettings, 
  saveSettings 
} from '@/lib/data';
import { SessionEntry, Settings } from '@/types';

// Mock the data functions
jest.mock('@/lib/data', () => ({
  ...jest.requireActual('@/lib/data'),
  getAllSessions: jest.fn(),
  getDB: jest.fn(),
}));

describe('Data Layer Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('calculateMetrics', () => {
    it('should calculate metrics correctly for empty sessions', async () => {
      const mockSessions: SessionEntry[] = [];
      
      // Mock getAllSessions to return empty array
      const { getAllSessions } = require('@/lib/data');
      getAllSessions.mockResolvedValue(mockSessions);

      const metrics = await calculateMetrics();

      expect(metrics).toEqual({
        currentStreak: 0,
        bestStreak: 0,
        adherence7: 0,
        adherence30: 0,
        avgDurationSec: 0,
        avgPlankSec: 0,
      });
    });

    it('should calculate metrics correctly for sessions with data', async () => {
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const mockSessions: SessionEntry[] = [
        {
          id: '1',
          dateISO: today,
          roundsCompleted: 3,
          totalDurationSec: 1800,
          plankTargetSec: 30,
          plankAchievedSec: 30,
          modifiedPushups: false,
          anchorLine: 'I feel energized',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          dateISO: yesterday,
          roundsCompleted: 2,
          totalDurationSec: 1200,
          plankTargetSec: 25,
          plankAchievedSec: 25,
          modifiedPushups: true,
          anchorLine: 'I feel accomplished',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const { getAllSessions } = require('@/lib/data');
      getAllSessions.mockResolvedValue(mockSessions);

      const metrics = await calculateMetrics();

      expect(metrics.currentStreak).toBe(2);
      expect(metrics.bestStreak).toBe(2);
      expect(metrics.avgDurationSec).toBe(1500);
      expect(metrics.avgPlankSec).toBe(27.5);
    });
  });

  describe('exportToCSV', () => {
    it('should export sessions to CSV format', () => {
      const mockSessions: SessionEntry[] = [
        {
          id: '1',
          dateISO: '2024-01-01',
          roundsCompleted: 3,
          totalDurationSec: 1800,
          plankTargetSec: 30,
          plankAchievedSec: 30,
          modifiedPushups: false,
          anchorLine: 'I feel energized',
          notes: 'Great session',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const csv = exportToCSV(mockSessions);

      expect(csv).toContain('Date,Completed,Rounds,Total Duration (sec)');
      expect(csv).toContain('2024-01-01,Yes,3,1800,30,30,No,"I feel energized","Great session"');
    });

    it('should handle empty sessions', () => {
      const csv = exportToCSV([]);
      
      expect(csv).toContain('Date,Completed,Rounds,Total Duration (sec)');
      expect(csv.split('\n')).toHaveLength(2); // Header + empty line
    });
  });

  describe('getSettings', () => {
    it('should return default settings when no settings exist', async () => {
      const { getDB } = require('@/lib/data');
      getDB.mockResolvedValue({
        get: jest.fn().mockResolvedValue(null),
      });

      const settings = await getSettings();

      expect(settings).toEqual({
        defaultRounds: 3,
        audioEnabled: true,
        timezone: 'Africa/Lagos',
      });
    });
  });
});
