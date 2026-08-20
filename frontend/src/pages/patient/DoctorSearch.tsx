import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function DoctorSearch() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [symptoms, setSymptoms] = useState('');
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:3000/api/patient/doctors', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setDoctors(res.data)).catch(console.error);
  }, [token]);

  const handleCheckSlots = async () => {
    if (!date || !selectedDoctor) return;
    try {
      const { data } = await axios.get(`http://localhost:3000/api/patient/doctors/${selectedDoctor.id}/slots?date=${date}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSlots(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleHoldSlot = async (slot: string) => {
    try {
      await axios.post('http://localhost:3000/api/patient/appointments/hold', {
        doctorId: selectedDoctor.id,
        startTime: slot
      }, { headers: { Authorization: `Bearer ${token}` } });
      setSelectedSlot(slot);
      setStep(2);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Slot is unavailable.');
      handleCheckSlots(); // Refresh slots
    }
  };

  const handleBook = async () => {
    try {
      await axios.post('http://localhost:3000/api/patient/appointments', {
        doctorId: selectedDoctor.id,
        startTime: selectedSlot,
        symptoms
      }, { headers: { Authorization: `Bearer ${token}` } });
      alert('Appointment booked successfully!');
      navigate('/patient');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to book appointment.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <button onClick={() => navigate('/patient')} className="text-indigo-600 hover:underline mb-4 inline-block">&larr; Back to Dashboard</button>
        
        <h2 className="text-2xl font-bold text-slate-800">Book an Appointment</h2>

        {step === 1 && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-medium text-lg mb-4">1. Select a Doctor</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {doctors.map(doc => (
                <div 
                  key={doc.id} 
                  onClick={() => setSelectedDoctor(doc)}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${selectedDoctor?.id === doc.id ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300'}`}
                >
                  <p className="font-semibold text-slate-800">Dr. {doc.user.name}</p>
                  <p className="text-sm text-slate-600">{doc.specialization}</p>
                </div>
              ))}
            </div>

            {selectedDoctor && (
              <div className="space-y-4">
                <h3 className="font-medium text-lg">2. Select Date</h3>
                <div className="flex items-center space-x-4">
                  <input 
                    type="date" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)}
                    className="p-2 border rounded-md border-slate-300"
                  />
                  <button onClick={handleCheckSlots} className="px-4 py-2 bg-slate-800 text-white rounded-md hover:bg-slate-700">
                    Check Availability
                  </button>
                </div>

                {slots.length > 0 && (
                  <div className="pt-4">
                    <h3 className="font-medium text-lg mb-4">3. Select Time</h3>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                      {slots.map(slot => {
                        const d = new Date(slot);
                        return (
                          <button 
                            key={slot}
                            onClick={() => handleHoldSlot(slot)}
                            className="p-2 border border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md text-sm font-medium"
                          >
                            {d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <h3 className="font-medium text-lg text-slate-800">4. Enter Symptoms</h3>
            <div className="bg-orange-50 text-orange-800 p-4 rounded-md text-sm">
              Note: This slot is held for you for 5 minutes. Please complete this form to confirm your booking.
            </div>
            <textarea
              className="w-full p-3 border border-slate-300 rounded-md"
              rows={4}
              placeholder="Please describe your symptoms, how long you've had them, etc."
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
            />
            <div className="flex space-x-4">
              <button onClick={handleBook} className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700">
                Confirm Booking
              </button>
              <button onClick={() => setStep(1)} className="px-6 py-2 border border-slate-300 font-medium rounded-md hover:bg-slate-50">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
