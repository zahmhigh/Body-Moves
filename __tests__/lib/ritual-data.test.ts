import { 
  calculateTotalDuration, 
  getPlankProgression, 
  formatTime,
  getCurrentDateISO 
} from '@/lib/ritual-data';

describe('Ritual Data Tests', () => {
  describe('calculateTotalDuration', () => {
    it('should calculate total duration for 3 rounds', () => {
      const duration = calculateTotalDuration(3);
      
      // Warm-up: 180s + Core: 5 * 60 * 3 = 900s + Mobility: 300s = 1380s
      expect(duration).toBe(1380);
    });

    it('should calculate total duration for 2 rounds', () => {
      const duration = calculateTotalDuration(2);
      
      // Warm-up: 180s + Core: 5 * 60 * 2 = 600s + Mobility: 300s = 1080s
      expect(duration).toBe(1080);
    });
  });

  describe('getPlankProgression', () => {
    it('should return minimum plank duration for low values', () => {
      expect(getPlankProgression(15)).toBe(20);
      expect(getPlankProgression(0)).toBe(20);
    });

    it('should return maximum plank duration for high values', () => {
      expect(getPlankProgression(50)).toBe(45);
      expect(getPlankProgression(100)).toBe(45);
    });

    it('should progress in 5-second increments', () => {
      expect(getPlankProgression(20)).toBe(20);
      expect(getPlankProgression(22)).toBe(25);
      expect(getPlankProgression(27)).toBe(30);
      expect(getPlankProgression(33)).toBe(35);
      expect(getPlankProgression(38)).toBe(40);
      expect(getPlankProgression(42)).toBe(45);
    });
  });

  describe('formatTime', () => {
    it('should format seconds correctly', () => {
      expect(formatTime(0)).toBe('0:00');
      expect(formatTime(30)).toBe('0:30');
      expect(formatTime(60)).toBe('1:00');
      expect(formatTime(90)).toBe('1:30');
      expect(formatTime(120)).toBe('2:00');
      expect(formatTime(3661)).toBe('61:01');
    });

    it('should handle edge cases', () => {
      expect(formatTime(1)).toBe('0:01');
      expect(formatTime(59)).toBe('0:59');
      expect(formatTime(3600)).toBe('60:00');
    });
  });

  describe('getCurrentDateISO', () => {
    it('should return date in YYYY-MM-DD format', () => {
      const date = getCurrentDateISO();
      
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Date(date)).toBeInstanceOf(Date);
    });
  });
});
