'use client';

import { useEffect, useState } from 'react';
import { Download, Filter, Calendar, Clock, Target } from 'lucide-react';
import { SessionEntry } from '@/types';
import { getAllSessions, exportToCSV } from '@/lib/data';
import { formatTime } from '@/lib/ritual-data';
import Navigation from '@/components/Navigation';

export default function HistoryPage() {
  const [sessions, setSessions] = useState<SessionEntry[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<SessionEntry[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    if (selectedMonth) {
      const filtered = sessions.filter(session => 
        session.dateISO.startsWith(selectedMonth)
      );
      setFilteredSessions(filtered);
    } else {
      setFilteredSessions(sessions);
    }
  }, [sessions, selectedMonth]);

  const loadSessions = async () => {
    try {
      const allSessions = await getAllSessions();
      const sortedSessions = allSessions.sort((a, b) => 
        b.dateISO.localeCompare(a.dateISO)
      );
      setSessions(sortedSessions);
      setFilteredSessions(sortedSessions);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    const csvContent = exportToCSV(sessions);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `body-ritual-sessions-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const getMonthOptions = () => {
    const months = new Set<string>();
    sessions.forEach(session => {
      const month = session.dateISO.substring(0, 7); // YYYY-MM
      months.add(month);
    });
    return Array.from(months).sort().reverse();
  };

  const formatDate = (dateISO: string) => {
    const date = new Date(dateISO);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getRoundsLabel = (rounds: 2 | 3) => {
    return rounds === 3 ? 'Full (3 rounds)' : 'Short (2 rounds)';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-6">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Session History</h1>
            <button
              onClick={handleExportCSV}
              className="p-2 rounded-lg bg-primary-100 hover:bg-primary-200 text-primary-700 transition-colors"
              aria-label="Export to CSV"
            >
              <Download size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Filters */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
            <Filter size={20} className="text-gray-400" />
          </div>
          
          <div className="space-y-3">
            <div>
              <label htmlFor="monthFilter" className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Month
              </label>
              <select
                id="monthFilter"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">All Months</option>
                {getMonthOptions().map(month => (
                  <option key={month} value={month}>
                    {new Date(month + '-01').toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long' 
                    })}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="text-sm text-gray-600">
              Showing {filteredSessions.length} of {sessions.length} sessions
            </div>
          </div>
        </div>

        {/* Sessions List */}
        <div className="space-y-4">
          {filteredSessions.length === 0 ? (
            <div className="card text-center py-8">
              <Calendar size={48} className="text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions found</h3>
              <p className="text-gray-600">
                {selectedMonth ? 'No sessions for the selected month.' : 'Start your first ritual to see your history here.'}
              </p>
            </div>
          ) : (
            filteredSessions.map((session) => (
              <div key={session.id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {formatDate(session.dateISO)}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {getRoundsLabel(session.roundsCompleted)}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold text-gray-900">
                      {formatTime(session.totalDurationSec)}
                    </div>
                    <div className="text-sm text-gray-600">
                      Duration
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div className="flex items-center space-x-2">
                    <Target size={16} className="text-primary-600" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {session.plankAchievedSec}s
                      </div>
                      <div className="text-xs text-gray-600">Plank</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Clock size={16} className="text-warning-600" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {session.modifiedPushups ? 'Modified' : 'Standard'}
                      </div>
                      <div className="text-xs text-gray-600">Push-ups</div>
                    </div>
                  </div>
                </div>

                {session.anchorLine && (
                  <div className="border-t border-gray-100 pt-3">
                    <p className="text-sm text-gray-700 italic">
                      "{session.anchorLine}"
                    </p>
                  </div>
                )}

                {session.notes && (
                  <div className="mt-2 text-sm text-gray-600">
                    {session.notes}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <Navigation />
    </div>
  );
}
