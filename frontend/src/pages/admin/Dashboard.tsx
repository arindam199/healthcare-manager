import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const { user, token, logout } = useAuth();
  const [stats, setStats] = useState({ totalPatients: 0, totalDoctors: 0, totalAppointments: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:3000/api/admin/stats', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setStats(res.data))
    .catch(console.error);
  }, [token]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Admin Portal</h1>
        <div className="flex items-center space-x-4">
          <span className="text-slate-300">Welcome, {user?.name}</span>
          <button onClick={() => { logout(); navigate('/'); }} className="text-red-400 hover:underline">Logout</button>
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold text-slate-800">System Overview</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-slate-500 font-medium">Total Patients</h3>
            <p className="text-4xl font-bold text-slate-800 mt-2">{stats.totalPatients}</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-slate-500 font-medium">Total Doctors</h3>
            <p className="text-4xl font-bold text-slate-800 mt-2">{stats.totalDoctors}</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-slate-500 font-medium">Total Appointments</h3>
            <p className="text-4xl font-bold text-slate-800 mt-2">{stats.totalAppointments}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mt-8">
          <h3 className="font-bold text-lg mb-4">Doctor Management (Demo)</h3>
          <p className="text-slate-600 mb-4">
            In a complete system, this would list doctors and allow adding new ones, setting working hours, and marking leave days. 
            Currently, doctors are added via the database seed script.
          </p>
        </div>
      </main>
    </div>
  );
}
