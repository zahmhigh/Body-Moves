'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Play, TrendingUp, Calendar, Clock, Target } from 'lucide-react';
import { Metrics } from '@/types';
import { calculateMetrics, getSession } from '@/lib/data';
import { getCurrentDateISO, getYesterdayDateISO } from '@/lib/ritual-data';
import ProgressRing from '@/components/ProgressRing';
import Navigation from '@/components/Navigation';

export default function Dashboard() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [todayCompleted, setTodayCompleted] = useState(false);
  const [yesterdayCompleted, setYesterdayCompleted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [metricsData, todaySession, yesterdaySession] = await Promise.all([
          calculateMetrics(),
          getSession(getCurrentDateISO()),
          getSession(getYesterdayDateISO()),
        ]);
        
        setMetrics(metricsData);
        setTodayCompleted(!!todaySession);
        setYesterdayCompleted(!!yesterdaySession);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your ritual data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-6">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Non-Negotiable Body Ritual</h1>
          <p className="text-gray-600 text-sm">
            Prove your body is a resilient ally
          </p>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Today's Status */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Today's Ritual</h2>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              todayCompleted 
                ? 'bg-success-100 text-success-800' 
                : 'bg-gray-100 text-gray-800'
            }`}>
              {todayCompleted ? 'Completed' : 'Not Started'}
            </div>
          </div>
          
          {todayCompleted ? (
            <div className="text-center py-4">
              <div className="text-success-600 mb-2">
                <Target size={48} className="mx-auto" />
              </div>
              <p className="text-gray-600">You've completed today's ritual!</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-gray-600 text-sm">
                Ready to move your body and prove its resilience?
              </p>
              <Link href="/session" className="btn-primary w-full flex items-center justify-center">
                <Play size={20} className="mr-2" />
                Start Today's Ritual
              </Link>
            </div>
          )}
        </div>

        {/* Yesterday Reminder */}
        {!yesterdayCompleted && !todayCompleted && (
          <div className="card bg-warning-50 border-warning-200">
            <div className="flex items-start space-x-3">
              <div className="text-warning-600 mt-1">
                <Calendar size={20} />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-warning-900 mb-1">Missed yesterday?</h3>
                <p className="text-warning-700 text-sm mb-3">
                  Remember: Never zero. Even one round counts as success.
                </p>
                <Link href="/session" className="btn-primary text-sm py-2 px-4">
                  Start Now
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* KPIs */}
        {metrics && (
          <div className="grid grid-cols-2 gap-4">
            <div className="card text-center">
              <div className="flex justify-center mb-2">
                <TrendingUp size={24} className="text-primary-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {metrics.currentStreak}
              </div>
              <div className="text-sm text-gray-600">Current Streak</div>
            </div>

            <div className="card text-center">
              <div className="flex justify-center mb-2">
                <Target size={24} className="text-success-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {metrics.bestStreak}
              </div>
              <div className="text-sm text-gray-600">Best Streak</div>
            </div>

            <div className="card text-center">
              <div className="flex justify-center mb-2">
                <Calendar size={24} className="text-warning-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {metrics.adherence7}%
              </div>
              <div className="text-sm text-gray-600">7-Day Adherence</div>
            </div>

            <div className="card text-center">
              <div className="flex justify-center mb-2">
                <Clock size={24} className="text-primary-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {Math.round(metrics.avgDurationSec / 60)}
              </div>
              <div className="text-sm text-gray-600">Avg Duration (min)</div>
            </div>
          </div>
        )}

        {/* Quick Stats */}
        {metrics && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">This Week</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">30-Day Adherence</span>
                <div className="flex items-center space-x-2">
                  <ProgressRing progress={metrics.adherence30} size={24} strokeWidth={3} />
                  <span className="font-medium">{metrics.adherence30}%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Avg Plank Duration</span>
                <span className="font-medium">{metrics.avgPlankSec}s</span>
              </div>
            </div>
          </div>
        )}

        {/* Philosophy */}
        <div className="card bg-primary-50 border-primary-200">
          <h3 className="text-lg font-semibold text-primary-900 mb-2">The Philosophy</h3>
          <p className="text-primary-800 text-sm leading-relaxed">
            This ritual is less about "fitness" and more about proving to yourself that your Body is a resilient ally that doesn't collapse under stress.
          </p>
          <div className="mt-3 text-center">
            <span className="text-primary-900 font-bold text-lg">Never zero.</span>
          </div>
        </div>
      </div>

      <Navigation />
    </div>
  );
}
