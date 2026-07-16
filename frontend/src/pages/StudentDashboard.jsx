import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext.jsx';
import HouseBadge from '../components/HouseBadge.jsx';

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const [competitions, setCompetitions] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/competitions', { params: { status: 'running' } }).then((res) => {
      setCompetitions(res.data.competitions);
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold text-slate-800">DPS Typing Championship</h1>
          <button onClick={logout} className="text-sm text-slate-500 hover:text-slate-800">
            Log out
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 mb-6 flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center text-2xl font-bold text-slate-500">
            {user.photoUrl ? (
              <img src={user.photoUrl} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              user.name?.[0]
            )}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-800">{user.name}</h2>
            <p className="text-sm text-slate-500">
              Class {user.class}-{user.section} • Roll No. {user.rollNumber}
            </p>
            <div className="mt-2">
              <HouseBadge house={user.house} />
            </div>
          </div>
        </div>

        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
          Active Competitions
        </h3>

        {competitions.length === 0 && (
          <p className="text-slate-400 text-sm">No competitions are currently running.</p>
        )}

        <div className="space-y-3">
          {competitions.map((c) => (
            <div key={c._id} className="bg-white rounded-xl shadow p-5 flex justify-between items-center">
              <div>
                <p className="font-medium text-slate-800">{c.name}</p>
                <p className="text-sm text-slate-500">
                  {c.level} level • {c.durationSeconds / 60} minute test
                </p>
              </div>
              <button
                onClick={() => navigate(`/test/${c._id}`)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
              >
                Start Test
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
