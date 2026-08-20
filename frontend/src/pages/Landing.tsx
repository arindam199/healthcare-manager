import { Link } from 'react-router-dom';
import { Activity, Calendar, ShieldCheck, ArrowRight } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex flex-col font-sans">
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center space-x-2 text-blue-700 font-bold text-2xl">
          <Activity size={32} />
          <span>HealthSync</span>
        </div>
        <div className="space-x-4">
          <Link to="/login" className="text-slate-600 font-medium hover:text-blue-700 transition">Login</Link>
          <Link to="/register" className="bg-blue-600 text-white px-5 py-2 rounded-full font-medium shadow-md shadow-blue-200 hover:bg-blue-700 hover:shadow-lg transition">Sign Up</Link>
        </div>
      </nav>

      <main className="flex-grow flex flex-col md:flex-row items-center max-w-7xl mx-auto w-full p-6 lg:p-12 gap-12">
        <div className="flex-1 space-y-8 animate-in slide-in-from-bottom-8 duration-700 fade-in">
          <div className="inline-block px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold tracking-wide uppercase">
            Next-Gen Healthcare
          </div>
          <h1 className="text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight">
            Smart Care, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Simpler Scheduling</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-lg leading-relaxed">
            Experience the future of healthcare. Book appointments instantly, receive AI-driven clinical summaries, and never miss a follow-up with intelligent reminders.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link to="/register" className="flex items-center justify-center space-x-2 bg-blue-600 text-white px-8 py-3.5 rounded-full font-semibold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:shadow-xl transition-all hover:-translate-y-0.5">
              <span>Get Started</span>
              <ArrowRight size={20} />
            </Link>
          </div>

          <div className="flex gap-8 pt-8 border-t border-slate-200">
            <div className="flex items-center space-x-2 text-slate-700">
              <Calendar className="text-blue-600" />
              <span className="font-medium">Instant Booking</span>
            </div>
            <div className="flex items-center space-x-2 text-slate-700">
              <ShieldCheck className="text-blue-600" />
              <span className="font-medium">AI Insights</span>
            </div>
          </div>
        </div>

        <div className="flex-1 w-full relative animate-in fade-in zoom-in-95 duration-1000 delay-150">
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-200 to-indigo-100 rounded-3xl transform rotate-3 scale-105 -z-10 blur-lg opacity-60"></div>
          <img 
            src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=1200" 
            alt="Doctor interacting with patient" 
            className="w-full h-auto rounded-3xl shadow-2xl object-cover object-center aspect-[4/3] border border-white/50"
          />
        </div>
      </main>
    </div>
  );
}
