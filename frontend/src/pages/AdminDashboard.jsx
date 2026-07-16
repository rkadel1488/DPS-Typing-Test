import { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import api from '../api';
import { useAuth } from '../context/AuthContext.jsx';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [competitions, setCompetitions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [stats, setStats] = useState(null);
  const [newComp, setNewComp] = useState({ name: 'DPS Typing Championship', level: 'Middle', durationSeconds: 180 });

  async function loadCompetitions() {
    const { data } = await api.get('/competitions');
    setCompetitions(data.competitions);
  }

  useEffect(() => {
    loadCompetitions();
  }, []);

  useEffect(() => {
    if (!selected) return;
    api.get(`/results/dashboard/${selected}`).then((res) => setStats(res.data));
  }, [selected]);

  async function createCompetition(e) {
    e.preventDefault();
    await api.post('/competitions', newComp);
    loadCompetitions();
  }

  async function startCompetition(id) {
    await api.post(`/competitions/${id}/start`);
    loadCompetitions();
  }

  async function stopCompetition(id) {
    await api.post(`/competitions/${id}/stop`);
    loadCompetitions();
  }

  const chartData = stats && {
    labels: ['Avg WPM', 'Highest WPM', 'Lowest WPM', 'Avg Accuracy'],
    datasets: [
      {
        label: 'Competition Stats',
        data: [stats.averageWpm, stats.highestWpm, stats.lowestWpm, stats.averageAccuracy],
        backgroundColor: ['#2563eb', '#16a34a', '#dc2626', '#ca8a04'],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold text-slate-800">
            {user.role === 'admin' ? 'Admin Dashboard' : 'Teacher Dashboard'}
          </h1>
          <button onClick={logout} className="text-sm text-slate-500 hover:text-slate-800">
            Log out
          </button>
        </div>

        {user.role === 'admin' && (
          <form onSubmit={createCompetition} className="bg-white rounded-2xl shadow p-6 mb-6 space-y-3">
            <h2 className="font-semibold text-slate-700">Create Competition</h2>
            <div className="grid grid-cols-3 gap-3">
              <input
                className="border border-slate-300 rounded-lg px-3 py-2 col-span-1"
                value={newComp.name}
                onChange={(e) => setNewComp({ ...newComp, name: e.target.value })}
                placeholder="Competition name"
              />
              <select
                className="border border-slate-300 rounded-lg px-3 py-2"
                value={newComp.level}
                onChange={(e) => setNewComp({ ...newComp, level: e.target.value })}
              >
                <option value="Junior">Junior (3-5)</option>
                <option value="Middle">Middle (6-8)</option>
                <option value="Senior">Senior (9-12)</option>
              </select>
              <select
                className="border border-slate-300 rounded-lg px-3 py-2"
                value={newComp.durationSeconds}
                onChange={(e) => setNewComp({ ...newComp, durationSeconds: Number(e.target.value) })}
              >
                <option value={60}>1 minute</option>
                <option value={180}>3 minutes</option>
                <option value={300}>5 minutes</option>
                <option value={600}>10 minutes</option>
              </select>
            </div>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
              Create
            </button>
          </form>
        )}

        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="font-semibold text-slate-700 mb-4">Competitions</h2>
          <div className="space-y-2">
            {competitions.map((c) => (
              <div
                key={c._id}
                className={`flex justify-between items-center p-3 rounded-lg border cursor-pointer ${
                  selected === c._id ? 'border-blue-500 bg-blue-50' : 'border-slate-200'
                }`}
                onClick={() => setSelected(c._id)}
              >
                <div>
                  <p className="font-medium text-slate-800">{c.name}</p>
                  <p className="text-xs text-slate-500">
                    {c.level} • {c.durationSeconds / 60}min •{' '}
                    <span className="capitalize">{c.status}</span>
                  </p>
                </div>
                {user.role === 'admin' && (
                  <div className="flex gap-2">
                    {c.status !== 'running' && c.status !== 'completed' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          startCompetition(c._id);
                        }}
                        className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg"
                      >
                        Start
                      </button>
                    )}
                    {c.status === 'running' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          stopCompetition(c._id);
                        }}
                        className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg"
                      >
                        Stop
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {stats && (
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="font-semibold text-slate-700 mb-4">Result Overview</h2>
            <div className="grid grid-cols-3 gap-4 mb-6 text-center">
              <div>
                <p className="text-2xl font-bold text-slate-800">{stats.totalParticipants}</p>
                <p className="text-xs text-slate-500">Participants</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{stats.fastestTypist?.name || '-'}</p>
                <p className="text-xs text-slate-500">Fastest Typist ({stats.fastestTypist?.netWpm || 0} WPM)</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">{stats.mostAccurateTypist?.name || '-'}</p>
                <p className="text-xs text-slate-500">
                  Most Accurate ({stats.mostAccurateTypist?.accuracy || 0}%)
                </p>
              </div>
            </div>
            {chartData && <Bar data={chartData} />}
          </div>
        )}
      </div>
    </div>
  );
}
