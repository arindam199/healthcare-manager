import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, User, Clock, FileText, Pill, LogOut } from 'lucide-react';

export default function PatientDashboard() {
  const { user, token, logout } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:3000/api/patient/appointments', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setAppointments(res.data))
    .catch(console.error);
  }, [token]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      <nav className="bg-white sticky top-0 z-10 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="bg-emerald-500 text-white p-2 rounded-lg">
              <User size={20} />
            </div>
            <span className="text-xl font-bold text-slate-800 tracking-tight">Patient Portal</span>
          </div>
          <div className="flex items-center space-x-6">
            <span className="text-sm font-medium text-slate-600">Hello, {user?.name}</span>
            <button 
              onClick={() => { logout(); navigate('/'); }} 
              className="text-slate-400 hover:text-red-500 transition-colors"
              title="Sign Out"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        <div className="bg-emerald-600 rounded-2xl p-8 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-semibold mb-2">Need to see a doctor?</h2>
            <p className="text-emerald-100 max-w-md">
              Schedule a visit with one of our specialists. We'll find a time that works perfectly for your schedule.
            </p>
          </div>
          <Link to="/patient/doctors" className="bg-white text-emerald-700 px-6 py-3 rounded-xl font-semibold shadow-sm hover:bg-emerald-50 transition-colors whitespace-nowrap">
            Book Appointment
          </Link>
        </div>

        <div>
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Calendar className="text-slate-400" size={24} />
            Your Appointments
          </h3>
          
          {appointments.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500">
              <Calendar className="mx-auto mb-4 opacity-50" size={48} />
              <p>You have no upcoming or past appointments.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
              {appointments.map(appt => {
                const apptDate = new Date(appt.startTime);
                const isPast = apptDate < new Date();
                
                return (
                  <div key={appt.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                          {isPast ? 'Past Visit' : 'Upcoming'}
                        </p>
                        <h4 className="text-lg font-bold text-slate-800">Dr. {appt.doctor.user.name}</h4>
                        <p className="text-sm text-slate-500">{appt.doctor.specialization}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        appt.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {appt.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600 mb-6 bg-slate-50 p-3 rounded-xl">
                      <Clock size={16} className="text-slate-400" />
                      <span className="font-medium">{apptDate.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' })}</span>
                      <span className="text-slate-300">•</span>
                      <span>{apptDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>
                    </div>

                    {(appt.aiSummary?.type === 'POST_VISIT' || appt.prescriptions?.length > 0) && (
                      <div className="border-t border-slate-100 pt-4 mt-2 space-y-3">
                        {appt.aiSummary?.type === 'POST_VISIT' && (
                          <div className="flex items-start gap-3">
                            <FileText size={18} className="text-blue-500 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs font-semibold text-slate-700 mb-1">Doctor's Summary</p>
                              <p className="text-sm text-slate-600 leading-relaxed">{appt.aiSummary.patientSummary}</p>
                            </div>
                          </div>
                        )}
                        {appt.prescriptions?.length > 0 && (
                          <div className="flex items-start gap-3">
                            <Pill size={18} className="text-purple-500 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs font-semibold text-slate-700 mb-1">Prescription</p>
                              <p className="text-sm text-slate-600">Active medication plan available.</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
