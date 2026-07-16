import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import HouseBadge from '../components/HouseBadge.jsx';

export default function Leaderboard() {
  const { competitionId } = useParams();
  const [leaderboard, setLeaderboard] = useState([]);
  const [scoreboard, setScoreboard] = useState([]);

  useEffect(() => {
    async function fetchData() {
      const [lb, sb] = await Promise.all([
        api.get(`/results/leaderboard/${competitionId}`),
        api.get(`/results/house-scoreboard/${competitionId}`),
      ]);
      setLeaderboard(lb.data.leaderboard);
      setScoreboard(sb.data.scoreboard);
    }
    fetchData();
    const interval = setInterval(fetchData, 5000); // refresh every 5s
    return () => clearInterval(interval);
  }, [competitionId]);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-xl font-bold text-slate-800 mb-6">Live Leaderboard</h1>

        <div className="grid grid-cols-4 gap-3 mb-6">
          {scoreboard.map((h) => (
            <div key={h.house} className="bg-white rounded-xl shadow p-4 text-center">
              <HouseBadge house={h.house} />
              <p className="text-2xl font-bold text-slate-800 mt-2">{h.points}</p>
              <p className="text-xs text-slate-500">points</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-slate-500 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">Rank</th>
                <th className="px-4 py-3 text-left">Student</th>
                <th className="px-4 py-3 text-left">Class</th>
                <th className="px-4 py-3 text-left">House</th>
                <th className="px-4 py-3 text-right">Net WPM</th>
                <th className="px-4 py-3 text-right">Accuracy</th>
                <th className="px-4 py-3 text-right">Score</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((row) => (
                <tr key={row.rank} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold">{row.rank}</td>
                  <td className="px-4 py-3">{row.student?.name}</td>
                  <td className="px-4 py-3">
                    {row.student?.class}-{row.student?.section}
                  </td>
                  <td className="px-4 py-3">
                    <HouseBadge house={row.house} />
                  </td>
                  <td className="px-4 py-3 text-right">{row.netWpm}</td>
                  <td className="px-4 py-3 text-right">{row.accuracy}%</td>
                  <td className="px-4 py-3 text-right font-semibold">{row.score}</td>
                </tr>
              ))}
              {leaderboard.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">
                    No submissions yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
