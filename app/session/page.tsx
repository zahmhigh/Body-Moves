'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX,
  RotateCcw,
  CheckCircle
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { SessionState, SessionPhase } from '@/types';
import { 
  WARMUP_EXERCISES, 
  CORE_EXERCISES, 
  MOBILITY_EXERCISES,
  calculateTotalDuration,
  getPlankProgression,
  formatTime,
  getCurrentDateISO
} from '@/lib/ritual-data';
import { getSettings, saveSession, getSession } from '@/lib/data';
import Timer from '@/components/Timer';
import AnchorModal from '@/components/AnchorModal';
import Navigation from '@/components/Navigation';

export default function SessionPage() {
  const router = useRouter();
  const [sessionState, setSessionState] = useState<SessionState>({
    isActive: false,
    isPaused: false,
    currentPhase: 'warmup',
    currentExercise: 0,
    currentRound: 1,
    timeRemaining: 0,
    totalTime: 0,
    modifiedPushups: false,
    rounds: 3,
  });
  
  const [settings, setSettings] = useState({ audioEnabled: true, defaultRounds: 3 });
  const [showAnchorModal, setShowAnchorModal] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [plankTarget, setPlankTarget] = useState(20);
  const [sessionData, setSessionData] = useState({
    totalDurationSec: 0,
    plankAchievedSec: 0,
    anchorLine: '',
    notes: '',
  });

  // Load settings and check for existing session
  useEffect(() => {
    async function initializeSession() {
      const userSettings = await getSettings();
      setSettings(userSettings);
      
      const todaySession = await getSession(getCurrentDateISO());
      if (todaySession) {
        // Session already completed today
        router.push('/');
        return;
      }

      // Get plank progression from recent sessions
      const sessions = await getSession(getCurrentDateISO());
      // For now, start with 20s plank target
      setPlankTarget(20);
      
      setSessionState(prev => ({
        ...prev,
        rounds: userSettings.defaultRounds,
        totalTime: calculateTotalDuration(userSettings.defaultRounds),
        timeRemaining: WARMUP_EXERCISES[0].duration,
      }));
    }

    initializeSession();
  }, [router]);

  const getCurrentExercise = () => {
    switch (sessionState.currentPhase) {
      case 'warmup':
        return WARMUP_EXERCISES[sessionState.currentExercise];
      case 'core':
        return CORE_EXERCISES[sessionState.currentExercise];
      case 'mobility':
        return MOBILITY_EXERCISES[sessionState.currentExercise];
      default:
        return null;
    }
  };

  const getCurrentPhaseProgress = () => {
    switch (sessionState.currentPhase) {
      case 'warmup':
        return (sessionState.currentExercise / WARMUP_EXERCISES.length) * 100;
      case 'core':
        return (sessionState.currentExercise / (CORE_EXERCISES.length * sessionState.rounds)) * 100;
      case 'mobility':
        return (sessionState.currentExercise / MOBILITY_EXERCISES.length) * 100;
      default:
        return 0;
    }
  };

  const getPhaseColor = () => {
    switch (sessionState.currentPhase) {
      case 'warmup':
        return 'bg-blue-100 text-blue-800';
      case 'core':
        return 'bg-orange-100 text-orange-800';
      case 'mobility':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleTimerComplete = useCallback(() => {
    const currentExercise = getCurrentExercise();
    if (!currentExercise) return;

    // Update plank achievement if this was a plank exercise
    if (sessionState.currentPhase === 'core' && 
        sessionState.currentExercise === 3 && // Plank is the 4th exercise (index 3)
        currentExercise.name === 'Plank Hold') {
      const plankDuration = 'workDuration' in currentExercise 
        ? currentExercise.workDuration 
        : currentExercise.duration;
      setSessionData(prev => ({
        ...prev,
        plankAchievedSec: plankDuration,
      }));
    }

    // Move to next exercise
    let nextPhase = sessionState.currentPhase;
    let nextExercise = sessionState.currentExercise + 1;
    let nextRound = sessionState.currentRound;

    switch (sessionState.currentPhase) {
      case 'warmup':
        if (nextExercise >= WARMUP_EXERCISES.length) {
          nextPhase = 'core';
          nextExercise = 0;
        }
        break;
      case 'core':
        if (nextExercise >= CORE_EXERCISES.length) {
          if (nextRound < sessionState.rounds) {
            nextRound++;
            nextExercise = 0;
          } else {
            nextPhase = 'mobility';
            nextExercise = 0;
          }
        }
        break;
      case 'mobility':
        if (nextExercise >= MOBILITY_EXERCISES.length) {
          // Session complete!
          setShowAnchorModal(true);
          return;
        }
        break;
    }

    const nextExerciseData = getNextExerciseData(nextPhase, nextExercise);
    
    setSessionState(prev => ({
      ...prev,
      currentPhase: nextPhase,
      currentExercise: nextExercise,
      currentRound: nextRound,
      timeRemaining: nextExerciseData.duration,
    }));
  }, [sessionState.currentPhase, sessionState.currentExercise, sessionState.currentRound, sessionState.rounds]);

  const getNextExerciseData = (phase: SessionPhase, exerciseIndex: number) => {
    switch (phase) {
      case 'warmup':
        return WARMUP_EXERCISES[exerciseIndex];
      case 'core':
        const coreExercise = CORE_EXERCISES[exerciseIndex];
        // Alternate between work and rest periods
        const isWorkPeriod = sessionState.currentExercise % 2 === 0;
        return {
          ...coreExercise,
          duration: isWorkPeriod ? coreExercise.workDuration : coreExercise.restDuration,
        };
      case 'mobility':
        return MOBILITY_EXERCISES[exerciseIndex];
      default:
        return { name: '', duration: 0, description: '' };
    }
  };

  const handleStart = () => {
    if (!sessionStartTime) {
      setSessionStartTime(Date.now());
    }
    setSessionState(prev => ({ ...prev, isActive: true, isPaused: false }));
  };

  const handlePause = () => {
    setSessionState(prev => ({ ...prev, isActive: false, isPaused: true }));
  };

  const handleResume = () => {
    setSessionState(prev => ({ ...prev, isActive: true, isPaused: false }));
  };

  const handleSkip = () => {
    handleTimerComplete();
  };

  const handleBack = () => {
    // Go back one exercise
    let prevPhase = sessionState.currentPhase;
    let prevExercise = sessionState.currentExercise - 1;
    let prevRound = sessionState.currentRound;

    if (prevExercise < 0) {
      switch (sessionState.currentPhase) {
        case 'core':
          if (prevRound > 1) {
            prevRound--;
            prevExercise = CORE_EXERCISES.length - 1;
          } else {
            prevPhase = 'warmup';
            prevExercise = WARMUP_EXERCISES.length - 1;
          }
          break;
        case 'mobility':
          prevPhase = 'core';
          prevExercise = CORE_EXERCISES.length - 1;
          break;
        default:
          return; // Can't go back from warmup
      }
    }

    const prevExerciseData = getNextExerciseData(prevPhase, prevExercise);
    
    setSessionState(prev => ({
      ...prev,
      currentPhase: prevPhase,
      currentExercise: prevExercise,
      currentRound: prevRound,
      timeRemaining: prevExerciseData.duration,
    }));
  };

  const handleRoundsChange = (newRounds: 2 | 3) => {
    setSessionState(prev => ({
      ...prev,
      rounds: newRounds,
      totalTime: calculateTotalDuration(newRounds),
    }));
  };

  const handleAnchorComplete = async (anchorLine: string, notes?: string) => {
    if (!sessionStartTime) return;

    const totalDuration = Math.floor((Date.now() - sessionStartTime) / 1000);
    
    const sessionEntry = {
      id: uuidv4(),
      dateISO: getCurrentDateISO(),
      roundsCompleted: sessionState.rounds,
      totalDurationSec: totalDuration,
      plankTargetSec: plankTarget,
      plankAchievedSec: sessionData.plankAchievedSec,
      modifiedPushups: sessionState.modifiedPushups,
      anchorLine,
      notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await saveSession(sessionEntry);
    setShowAnchorModal(false);
    router.push('/');
  };

  const currentExercise = getCurrentExercise();
  const isWorkPeriod = sessionState.currentPhase === 'core' && sessionState.currentExercise % 2 === 0;

  if (!currentExercise) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900">Body Ritual</h1>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getPhaseColor()}`}>
              {sessionState.currentPhase.charAt(0).toUpperCase() + sessionState.currentPhase.slice(1)}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-3">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Progress</span>
              <span>{Math.round(getCurrentPhaseProgress())}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getCurrentPhaseProgress()}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6">
        {/* Exercise Info */}
        <div className="card mb-6">
          <div className="text-center mb-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {currentExercise.name}
            </h2>
            <p className="text-gray-600">{currentExercise.description}</p>
            
            {sessionState.currentPhase === 'core' && (
              <div className="mt-3">
                <div className="text-sm text-gray-500 mb-1">
                  Round {sessionState.currentRound} of {sessionState.rounds}
                </div>
                <div className="text-sm text-gray-500">
                  Exercise {sessionState.currentExercise + 1} of {CORE_EXERCISES.length}
                </div>
              </div>
            )}
          </div>

          {/* Timer */}
          <div className="flex justify-center mb-6">
            <Timer
              duration={sessionState.timeRemaining}
              isActive={sessionState.isActive}
              onComplete={handleTimerComplete}
              audioEnabled={settings.audioEnabled}
              phase={isWorkPeriod ? 'work' : 'rest'}
            />
          </div>

          {/* Controls */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={handleBack}
              disabled={sessionState.currentExercise === 0 && sessionState.currentPhase === 'warmup'}
              className="p-3 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous exercise"
            >
              <SkipBack size={20} />
            </button>

            {sessionState.isActive ? (
              <button
                onClick={handlePause}
                className="p-4 rounded-full bg-primary-600 hover:bg-primary-700 text-white transition-colors"
                aria-label="Pause"
              >
                <Pause size={24} />
              </button>
            ) : (
              <button
                onClick={sessionState.isPaused ? handleResume : handleStart}
                className="p-4 rounded-full bg-primary-600 hover:bg-primary-700 text-white transition-colors"
                aria-label={sessionState.isPaused ? 'Resume' : 'Start'}
              >
                <Play size={24} />
              </button>
            )}

            <button
              onClick={handleSkip}
              className="p-3 rounded-full bg-gray-200 hover:bg-gray-300 transition-colors"
              aria-label="Next exercise"
            >
              <SkipForward size={20} />
            </button>
          </div>
        </div>

        {/* Quick Controls */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Quick Controls</h3>
            <button
              onClick={() => setSettings(prev => ({ ...prev, audioEnabled: !prev.audioEnabled }))}
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
              aria-label={settings.audioEnabled ? 'Mute audio' : 'Unmute audio'}
            >
              {settings.audioEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Rounds</span>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleRoundsChange(2)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    sessionState.rounds === 2
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  2
                </button>
                <button
                  onClick={() => handleRoundsChange(3)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    sessionState.rounds === 3
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  3
                </button>
              </div>
            </div>

            {sessionState.currentPhase === 'core' && sessionState.currentExercise === 1 && (
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Push-up Modification</span>
                <button
                  onClick={() => setSessionState(prev => ({ ...prev, modifiedPushups: !prev.modifiedPushups }))}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    sessionState.modifiedPushups
                      ? 'bg-warning-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {sessionState.modifiedPushups ? 'Knee Push-ups' : 'Standard'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <AnchorModal
        isOpen={showAnchorModal}
        onComplete={handleAnchorComplete}
        onClose={() => setShowAnchorModal(false)}
      />

      <Navigation />
    </div>
  );
}
