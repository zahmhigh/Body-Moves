'use client';

import { useEffect, useRef, useState } from 'react';
import { formatTime } from '@/lib/ritual-data';

interface TimerProps {
  duration: number;
  isActive: boolean;
  onComplete: () => void;
  onTick?: (timeRemaining: number) => void;
  audioEnabled?: boolean;
  phase?: 'work' | 'rest' | 'transition';
}

export default function Timer({ 
  duration, 
  isActive, 
  onComplete, 
  onTick,
  audioEnabled = true,
  phase = 'work'
}: TimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(duration);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    setTimeRemaining(duration);
  }, [duration]);

  useEffect(() => {
    if (isActive && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          const newTime = prev - 1;
          onTick?.(newTime);
          
          // Audio cues
          if (audioEnabled && newTime <= 3 && newTime > 0) {
            playBeep();
          }
          
          if (newTime === 0) {
            if (audioEnabled) {
              playCompleteSound();
            }
            onComplete();
          }
          
          return newTime;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, timeRemaining, onComplete, onTick, audioEnabled]);

  const playBeep = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContextRef.current.currentTime);
      gainNode.gain.setValueAtTime(0.3, audioContextRef.current.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + 0.1);
      
      oscillator.start(audioContextRef.current.currentTime);
      oscillator.stop(audioContextRef.current.currentTime + 0.1);
    } catch (error) {
      console.warn('Audio not supported:', error);
    }
  };

  const playCompleteSound = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      
      oscillator.frequency.setValueAtTime(600, audioContextRef.current.currentTime);
      oscillator.frequency.setValueAtTime(800, audioContextRef.current.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(1000, audioContextRef.current.currentTime + 0.2);
      
      gainNode.gain.setValueAtTime(0.3, audioContextRef.current.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + 0.3);
      
      oscillator.start(audioContextRef.current.currentTime);
      oscillator.stop(audioContextRef.current.currentTime + 0.3);
    } catch (error) {
      console.warn('Audio not supported:', error);
    }
  };

  const progress = ((duration - timeRemaining) / duration) * 100;
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = `${(progress / 100) * circumference} ${circumference}`;

  const getPhaseColor = () => {
    switch (phase) {
      case 'work':
        return 'stroke-primary-600';
      case 'rest':
        return 'stroke-gray-400';
      case 'transition':
        return 'stroke-warning-500';
      default:
        return 'stroke-primary-600';
    }
  };

  const getPhaseBgColor = () => {
    switch (phase) {
      case 'work':
        return 'bg-primary-50';
      case 'rest':
        return 'bg-gray-50';
      case 'transition':
        return 'bg-warning-50';
      default:
        return 'bg-primary-50';
    }
  };

  return (
    <div className={`relative flex items-center justify-center w-80 h-80 ${getPhaseBgColor()} rounded-full`}>
      {/* Progress Ring */}
      <svg className="absolute inset-0 w-full h-full progress-ring" viewBox="0 0 300 300">
        {/* Background circle */}
        <circle
          cx="150"
          cy="150"
          r={radius}
          stroke="currentColor"
          strokeWidth="8"
          fill="transparent"
          className="text-gray-200"
        />
        {/* Progress circle */}
        <circle
          cx="150"
          cy="150"
          r={radius}
          stroke="currentColor"
          strokeWidth="8"
          fill="transparent"
          strokeDasharray={strokeDasharray}
          strokeLinecap="round"
          className={`progress-ring-circle ${getPhaseColor()}`}
          style={{
            '--progress': strokeDasharray,
          } as React.CSSProperties}
        />
      </svg>
      
      {/* Timer Display */}
      <div className="relative z-10 text-center">
        <div className="text-6xl font-bold text-gray-900 mb-2">
          {formatTime(timeRemaining)}
        </div>
        <div className="text-lg text-gray-600 capitalize">
          {phase}
        </div>
      </div>
    </div>
  );
}
