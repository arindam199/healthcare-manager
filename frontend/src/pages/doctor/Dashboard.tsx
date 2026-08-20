import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, LogOut, Users, Search, Brain, FilePlus2, Pill as PillIcon, Save } from 'lucide-react';

export default function DoctorDashboard() {
  const { user, token, logout } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedAppt, setSelectedAppt] = useState<any>(null);
  const [notes, setNotes] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  
  // Prescription state
  const [medication, setMedication] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [instructions, setInstructions] = useState('');

  const navigate = useNavigate();

  const fetchAppointments = () => {
    axios.get('http://localhost:3000/api/doctor/appointments', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setAppointments(res.data))
    .catch(console.error);
  };

  useEffect(() => {
    fetchAppointments();
  }, [token]);

  const handleSaveNotes = async () => {
    try {
      await axios.post(`http://localhost:3000/api/doctor/appointments/${selectedAppt.id}/notes`, {
        notes, diagnosis
      }, { headers: { Authorization: `Bearer ${token}` } });
      alert('Notes saved and AI summary generation triggered.');
      fetchAppointments();
      setSelectedAppt(null);
    } catch (error) {
      alert('Failed to save notes.');
    }
  };

  const handleSavePrescription = async () => {
    try {
      await axios.post(`http://localhost:3000/api/doctor/appointments/${selectedAppt.id}/prescription`, {
        medication, dosage, frequency, startDate, endDate, instructions
      }, { headers: { Authorization: `Bearer ${token}` } });
      alert('Prescription added.');
      fetchAppointments();
    } catch (error) {
      alert('Failed to add prescription.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-[#0F172A] text-slate-300 flex flex-col hidden md:flex h-screen sticky top-0">
        <div className="p-6 flex items-center gap-3 text-white border-b border-slate-800">
          <Stethoscope className="text-blue-500" size={28} />
          <span className="text-xl font-bold tracking-tight">Clinical EHR</span>
        </div>
        <div className="p-6 flex flex-col gap-2 flex-grow">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Workspace</div>
          <button className="flex items-center gap-3 px-4 py-3 rounded-lg bg-blue-600/20 text-blue-400 font-medium">
            <Users size={18} /> Daily Schedule
          </button>
        </div>
        <div className="p-6 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">
              {user?.name.charAt(0)}
            </div>
            <div className="text-sm">
              <p className="text-white font-medium">{user?.name}</p>
              <p className="text-slate-500">Provider</p>
            </div>
          </div>
          <button onClick={() => { logout(); navigate('/'); }} className="flex items-center gap-2 text-slate-400 hover:text-red-400 transition-colors w-full text-sm">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="bg-white px-8 py-4 border-b border-slate-200 flex justify-between items-center shrink-0">
          <h1 className="text-2xl font-semibold text-slate-800">Today's Appointments</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder="Search patients..." className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-64" />
          </div>
        </header>

        {/* Dashboard Split View */}
        <div className="flex-1 flex overflow-hidden">
          {/* Patient List */}
          <div className="w-1/3 min-w-[300px] border-r border-slate-200 bg-white overflow-y-auto">
            {appointments.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">No appointments scheduled for today.</div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {appointments.map(appt => {
                  const isSelected = selectedAppt?.id === appt.id;
                  const time = new Date(appt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  return (
                    <li 
                      key={appt.id} 
                      onClick={() => setSelectedAppt(appt)}
                      className={`p-4 cursor-pointer transition-colors border-l-4 ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-transparent hover:bg-slate-50'}`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-semibold text-slate-900">{appt.patient.user.name}</span>
                        <span className="text-xs font-medium text-slate-500">{time}</span>
                      </div>
                      <div className="flex justify-between items-center mt-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${appt.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                          {appt.status}
                        </span>
                        {appt.clinicalNote && <span className="text-xs text-blue-600 flex items-center gap-1"><FilePlus2 size={12}/> Documented</span>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Details Pane */}
          <div className="flex-1 bg-slate-50 overflow-y-auto p-6 md:p-8">
            {selectedAppt ? (
              <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
                
                {/* Patient Header */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-1">{selectedAppt.patient.user.name}</h2>
                    <p className="text-sm text-slate-500">Appointment Time: {new Date(selectedAppt.startTime).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <span className="block text-sm text-slate-500 mb-1">Patient ID</span>
                    <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">{selectedAppt.patientId.split('-')[0]}</span>
                  </div>
                </div>

                {/* AI & Symptoms Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="bg-slate-900 px-6 py-3 flex items-center gap-2">
                    <Brain size={18} className="text-blue-400" />
                    <h3 className="font-semibold text-white text-sm tracking-wide">Intake & Pre-Visit Analysis</h3>
                  </div>
                  <div className="p-6">
                    <div className="mb-4">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Reported Symptoms</span>
                      <p className="text-slate-800 bg-slate-50 p-4 rounded-lg text-sm border border-slate-100">{selectedAppt.symptoms?.symptoms || 'No symptoms provided.'}</p>
                    </div>

                    {selectedAppt.aiSummary?.type === 'PRE_VISIT' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 border-t border-slate-100 pt-6">
                        <div>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Urgency Level</span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            selectedAppt.aiSummary.urgencyLevel === 'High' ? 'bg-red-100 text-red-800' : 
                            selectedAppt.aiSummary.urgencyLevel === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {selectedAppt.aiSummary.urgencyLevel}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Chief Complaint</span>
                          <p className="text-sm font-medium text-slate-800">{selectedAppt.aiSummary.chiefComplaint}</p>
                        </div>
                        {selectedAppt.aiSummary.suggestedQuestions && (
                          <div className="md:col-span-2 mt-2">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Suggested Clinical Questions</span>
                            <ul className="space-y-1">
                              {selectedAppt.aiSummary.suggestedQuestions.map((q: string, i: number) => (
                                <li key={i} className="text-sm text-slate-700 flex gap-2">
                                  <span className="text-blue-500">•</span> {q}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Clinical Notes Form */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <h3 className="font-semibold text-slate-900 text-lg mb-4 flex items-center gap-2">
                    <FilePlus2 size={20} className="text-slate-400" /> Clinical Encounter Notes
                  </h3>
                  
                  {!selectedAppt.clinicalNote ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Primary Diagnosis</label>
                        <input 
                          type="text"
                          placeholder="e.g. Acute Bronchitis"
                          value={diagnosis}
                          onChange={e => setDiagnosis(e.target.value)}
                          className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Detailed Notes</label>
                        <textarea 
                          placeholder="Document observations, treatment plan, etc..."
                          value={notes}
                          onChange={e => setNotes(e.target.value)}
                          className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none min-h-[120px]"
                        />
                      </div>
                      <div className="flex justify-end">
                        <button onClick={handleSaveNotes} className="bg-slate-900 text-white px-5 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium flex items-center gap-2 shadow-sm">
                          <Save size={16} /> Save & Generate Patient Summary
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                      <div className="mb-3">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Diagnosis</span>
                        <p className="font-medium text-slate-900">{selectedAppt.clinicalNote.diagnosis}</p>
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Notes</span>
                        <p className="text-slate-700 text-sm whitespace-pre-wrap">{selectedAppt.clinicalNote.notes}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Prescriptions Section */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <h3 className="font-semibold text-slate-900 text-lg mb-4 flex items-center gap-2">
                    <PillIcon size={20} className="text-slate-400" /> Prescriptions
                  </h3>
                  
                  {selectedAppt.prescriptions?.length > 0 && (
                    <div className="mb-6 space-y-3">
                      {selectedAppt.prescriptions.map((p: any) => (
                        <div key={p.id} className="flex justify-between items-center p-3 border border-slate-200 rounded-lg bg-slate-50">
                          <div>
                            <p className="font-bold text-slate-800 text-sm">{p.medication} <span className="font-normal text-slate-500 ml-1">{p.dosage}</span></p>
                            <p className="text-xs text-slate-500 mt-0.5">Sig: {p.frequency} | {p.instructions}</p>
                          </div>
                          <div className="text-xs text-slate-400 text-right">
                            {new Date(p.startDate).toLocaleDateString()} <br/>to {new Date(p.endDate).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Add New Prescription</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                      <input type="text" placeholder="Medication Name" className="border border-slate-300 p-2 rounded-md text-sm outline-none focus:border-blue-500" value={medication} onChange={e=>setMedication(e.target.value)} />
                      <input type="text" placeholder="Dosage (e.g. 500mg)" className="border border-slate-300 p-2 rounded-md text-sm outline-none focus:border-blue-500" value={dosage} onChange={e=>setDosage(e.target.value)} />
                      <input type="text" placeholder="Frequency (e.g. Twice daily)" className="border border-slate-300 p-2 rounded-md text-sm outline-none focus:border-blue-500" value={frequency} onChange={e=>setFrequency(e.target.value)} />
                      <input type="text" placeholder="Instructions" className="border border-slate-300 p-2 rounded-md text-sm outline-none focus:border-blue-500" value={instructions} onChange={e=>setInstructions(e.target.value)} />
                      <input type="date" className="border border-slate-300 p-2 rounded-md text-sm text-slate-500 outline-none focus:border-blue-500" value={startDate} onChange={e=>setStartDate(e.target.value)} title="Start Date" />
                      <input type="date" className="border border-slate-300 p-2 rounded-md text-sm text-slate-500 outline-none focus:border-blue-500" value={endDate} onChange={e=>setEndDate(e.target.value)} title="End Date" />
                    </div>
                    <button onClick={handleSavePrescription} className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-50 transition-colors text-sm font-medium shadow-sm">
                      + Add Medication
                    </button>
                  </div>
                </div>

              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                <Users size={48} className="opacity-20" />
                <p>Select a patient from the schedule to view their chart.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
