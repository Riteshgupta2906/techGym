'use client';

import { useState, useEffect } from 'react';
import { getCurrentCycleDay } from '@/lib/scoring';

export default function ScoreboardPage() {
  const [scoreboard, setScoreboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cycle, setCycle] = useState(null);
  const [cycleInfo, setCycleInfo] = useState(null);

  useEffect(() => {
    loadCycle();
  }, []);

  useEffect(() => {
    if (cycle) {
      const info = getCurrentCycleDay(cycle.startDate);
      setCycleInfo(info);
      loadScoreboard(cycle.id);
    }
  }, [cycle]);

  useEffect(() => {
    if (cycle) {
      const interval = setInterval(() => loadScoreboard(cycle.id), 30000);
      return () => clearInterval(interval);
    }
  }, [cycle]);

  const loadCycle = async () => {
    try {
      const res = await fetch('/api/cycle');
      const data = await res.json();
      if (data && data.id) {
        setCycle(data);
      }
    } catch (error) {
      console.error('Failed to load cycle:', error);
    }
  };

  const loadScoreboard = async (cycleId) => {
    try {
      const res = await fetch(`/api/scoreboard?cycleId=${cycleId}`);
      const data = await res.json();
      setScoreboard(data);
    } catch (error) {
      console.error('Failed to load scoreboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMedalEmoji = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return null;
  };

  if (loading || !cycleInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
        <div className="text-2xl text-blue-600">Loading...</div>
      </div>
    );
  }

  if (!cycle) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
        <div className="max-w-md text-center">
          <div className="text-6xl mb-4">📊</div>
          <h1 className="text-2xl font-bold text-blue-700 mb-2">No Active Cycle</h1>
          <p className="text-gray-600">Ask your admin to start a new cycle!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-blue-700 mb-2">🏆 Leaderboard</h1>
            <p className="text-lg text-gray-600">{cycleInfo.displayDate}</p>
            <div className="flex items-center justify-center gap-3 mt-2">
              <p className="text-blue-600 font-semibold">Day {cycleInfo.day} of 30</p>
              <span className="text-gray-400">•</span>
              <p className="text-gray-500 text-sm">Started: {cycleInfo.displayStartDate}</p>
            </div>
          </div>
        </div>

        {/* Excel-Style Table */}
        {scoreboard.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500">No data yet. Check back after entries are recorded!</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                {/* Table Header */}
                <thead className="bg-gradient-to-r from-blue-500 to-blue-600">
                  <tr>
                    <th className="px-4 py-4 text-left text-sm font-bold text-white uppercase tracking-wider border-r border-blue-400">
                      Rank
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider border-r border-blue-400">
                      Name
                    </th>
                    <th className="px-4 py-4 text-center text-sm font-bold text-white uppercase tracking-wider border-r border-blue-400">
                      Score
                    </th>
                    <th className="px-4 py-4 text-center text-sm font-bold text-white uppercase tracking-wider border-r border-blue-400">
                      Reply Streak
                    </th>
                    <th className="px-4 py-4 text-center text-sm font-bold text-white uppercase tracking-wider border-r border-blue-400">
                      Penalties
                    </th>
                    <th className="px-4 py-4 text-center text-sm font-bold text-white uppercase tracking-wider border-r border-blue-400">
                      Bonuses
                    </th>
                    <th className="px-4 py-4 text-center text-sm font-bold text-white uppercase tracking-wider">
                      Participation
                    </th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-blue-100">
                  {scoreboard.map((participant, index) => {
                    const medal = getMedalEmoji(participant.rank);
                    const isTop3 = participant.rank <= 3;
                    const rowBg = index % 2 === 0 ? 'bg-white' : 'bg-blue-50/50';
                    
                    return (
                      <tr 
                        key={participant.id} 
                        className={`${rowBg} hover:bg-blue-100/50 transition-colors ${isTop3 ? 'font-semibold' : ''}`}
                      >
                        {/* Rank */}
                        <td className="px-4 py-4 border-r border-blue-100">
                          <div className="flex items-center gap-2">
                            {medal && <span className="text-2xl">{medal}</span>}
                            <span className={`text-lg ${isTop3 ? 'text-blue-700 font-bold' : 'text-gray-700'}`}>
                              {participant.rank}
                            </span>
                          </div>
                        </td>

                        {/* Name */}
                        <td className="px-6 py-4 border-r border-blue-100">
                          <span className={`text-base ${isTop3 ? 'text-blue-900 font-bold' : 'text-gray-900'}`}>
                            {participant.name}
                          </span>
                        </td>

                        {/* Score */}
                        <td className="px-4 py-4 text-center border-r border-blue-100">
                          <span className="text-2xl font-bold text-blue-600">
                            {participant.finalScore}
                          </span>
                        </td>

                        {/* Reply Streak */}
                        <td className="px-4 py-4 text-center border-r border-blue-100">
                          <div className="flex items-center justify-center gap-1">
                            <span className="text-lg font-semibold text-orange-600">
                              {participant.currentReplyStreak}
                            </span>
                            {participant.currentReplyStreak >= 7 && (
                              <span className="text-lg">🔥</span>
                            )}
                          </div>
                        </td>

                        {/* Penalties */}
                        <td className="px-4 py-4 text-center border-r border-blue-100">
                          <span className="text-lg font-semibold text-red-600">
                            {participant.totalPenalties > 0 ? `-${participant.totalPenalties}` : '0'}
                          </span>
                        </td>

                        {/* Bonuses */}
                        <td className="px-4 py-4 text-center border-r border-blue-100">
                          <span className="text-lg font-semibold text-green-600">
                            {participant.bonuses > 0 ? `+${participant.bonuses}` : '0'}
                          </span>
                        </td>

                        {/* Participation */}
                        <td className="px-4 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-blue-500 rounded-full transition-all"
                                style={{ width: `${participant.participationRate * 100}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium text-gray-700">
                              {Math.round(participant.participationRate * 100)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
          <h3 className="font-semibold text-blue-700 mb-3 text-center">📊 Scoring System</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <div className="font-semibold text-green-600">✅ Replied</div>
              <div className="text-gray-600">+2 points</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-yellow-600">⭐ Best Answer</div>
              <div className="text-gray-600">+5 points</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-orange-600">🔥 7-Day Streak</div>
              <div className="text-gray-600">+10 bonus</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-red-600">❌ No Reply</div>
              <div className="text-gray-600">-1, -2, -4, -8...</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
