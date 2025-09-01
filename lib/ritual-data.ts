import { WarmupExercise, CoreExercise, MobilityExercise } from '@/types';

export const WARMUP_EXERCISES: WarmupExercise[] = [
  {
    name: 'Neck Rolls',
    duration: 20,
    description: 'Roll your neck slowly in each direction',
  },
  {
    name: 'Neck Rolls',
    duration: 20,
    description: 'Roll your neck slowly in each direction',
  },
  {
    name: 'Arm Circles Forward',
    duration: 20,
    description: 'Make small circles with your arms forward',
  },
  {
    name: 'Arm Circles Backward',
    duration: 20,
    description: 'Make small circles with your arms backward',
  },
  {
    name: 'Hip Circles',
    duration: 30,
    description: 'Circle your hips in one direction',
  },
  {
    name: 'Hip Circles',
    duration: 30,
    description: 'Circle your hips in the opposite direction',
  },
  {
    name: 'High Knees',
    duration: 60,
    description: 'March in place, bringing knees up high',
  },
];

export const CORE_EXERCISES: CoreExercise[] = [
  {
    name: 'Bodyweight Squats',
    workDuration: 45,
    restDuration: 15,
    description: 'Stand with feet shoulder-width apart, squat down and back up',
  },
  {
    name: 'Push-ups',
    workDuration: 45,
    restDuration: 15,
    description: 'Standard push-ups or modified on knees',
    modification: 'Knee push-ups for modification',
  },
  {
    name: 'Glute Bridges',
    workDuration: 45,
    restDuration: 15,
    description: 'Lie on back, feet flat, lift hips up and down',
  },
  {
    name: 'Plank Hold',
    workDuration: 45,
    restDuration: 15,
    description: 'Hold plank position, progress from 20-30s to 45s',
  },
  {
    name: 'Fast March / Jog in Place',
    workDuration: 45,
    restDuration: 15,
    description: 'March or jog in place at a quick pace',
  },
];

export const MOBILITY_EXERCISES: MobilityExercise[] = [
  {
    name: 'Forward Fold + Deep Breath',
    duration: 60,
    description: 'Stand and fold forward, take deep breaths',
  },
  {
    name: 'Cat-Cow',
    duration: 60,
    description: 'On hands and knees, alternate cat and cow poses',
  },
  {
    name: 'Hip Flexor Stretch Left',
    duration: 60,
    description: 'Lunge position, stretch left hip flexor',
  },
  {
    name: 'Hip Flexor Stretch Right',
    duration: 60,
    description: 'Lunge position, stretch right hip flexor',
  },
  {
    name: 'Shoulder/Arm Stretch',
    duration: 60,
    description: 'Stretch arms and shoulders gently',
  },
  {
    name: 'Final Breathing',
    duration: 60,
    description: '3 deep breaths, eyes closed, palms on chest',
  },
];

export function calculateTotalDuration(rounds: 2 | 3): number {
  // Warm-up: 3 minutes (180 seconds)
  const warmupDuration = 180;
  
  // Core: 5 exercises × (45s work + 15s rest) × rounds
  const coreDuration = 5 * 60 * rounds;
  
  // Mobility: 5 minutes (300 seconds)
  const mobilityDuration = 300;
  
  return warmupDuration + coreDuration + mobilityDuration;
}

export function getPlankProgression(currentPlankSec: number): number {
  // Start at 20s, progress in 5s increments to 45s
  const minPlank = 20;
  const maxPlank = 45;
  const increment = 5;
  
  if (currentPlankSec < minPlank) return minPlank;
  if (currentPlankSec >= maxPlank) return maxPlank;
  
  // Find the next 5s increment
  const nextTarget = Math.ceil(currentPlankSec / increment) * increment;
  return Math.min(nextTarget, maxPlank);
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getCurrentDateISO(): string {
  // Get current date in Africa/Lagos timezone
  const now = new Date();
  const lagosTime = new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Lagos' }));
  return lagosTime.toISOString().split('T')[0];
}

export function getYesterdayDateISO(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const lagosTime = new Date(yesterday.toLocaleString('en-US', { timeZone: 'Africa/Lagos' }));
  return lagosTime.toISOString().split('T')[0];
}
