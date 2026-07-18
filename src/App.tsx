/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { mockFirebase } from './mockFirebase';
import { AppUser } from './types';
import AuthScreen from './components/AuthScreen';
import AdminDashboard from './components/AdminDashboard';
import DoctorDashboard from './components/DoctorDashboard';
import PatientDashboard from './components/PatientDashboard';
import BillingManager from './components/BillingManager';
import PharmacyManager from './components/PharmacyManager';
import LabManager from './components/LabManager';
import { 
  Activity, LogOut, Shield, DollarSign, ShoppingBag, 
  FlaskConical, User, LayoutDashboard, Heart, Sparkles, CheckCircle2
} from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [currentView, setCurrentView] = useState<string>('');

  // Initial load
  useEffect(() => {
    const user = mockFirebase.auth.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      // Default views based on roles
      if (user.role === 'admin') setCurrentView('admin');
      else if (user.role === 'doctor') setCurrentView('doctor');
      else setCurrentView('patient');
    }
  }, []);

  const handleAuthSuccess = (user: AppUser) => {
    setCurrentUser(user);
    if (user.role === 'admin') setCurrentView('admin');
    else if (user.role === 'doctor') setCurrentView('doctor');
    else setCurrentView('patient');
  };

  const handleLogout = () => {
    mockFirebase.auth.logout();
    setCurrentUser(null);
    setCurrentView('');
  };

  if (!currentUser) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  // Active view router
  const renderActiveView = () => {
    switch (currentView) {
      case 'admin':
        return <AdminDashboard currentUser={currentUser} />;
      case 'doctor':
        return <DoctorDashboard currentUser={currentUser} />;
      case 'patient':
        return <PatientDashboard currentUser={currentUser} />;
      case 'billing':
        return <BillingManager />;
      case 'pharmacy':
        return <PharmacyManager />;
      case 'laboratory':
        return <LabManager />;
      default:
        return (
          <div className="text-center py-12 text-slate-500">
            <Activity className="animate-spin h-10 w-10 mx-auto text-teal-600 mb-4" />
            <p>Allocating system channels...</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-800">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 text-slate-300 md:sticky md:top-0 md:h-screen" id="sidebar-navigation">
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="h-9 w-9 bg-blue-600 rounded flex items-center justify-center text-white shadow-md">
            <Activity size={18} className="animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm tracking-tight text-white leading-none">CloudCare</span>
            <span className="text-[10px] text-blue-400 font-semibold tracking-widest uppercase mt-1">Hospitals</span>
          </div>
        </div>

        {/* Navigation links */}
        <div className="flex-1 p-4 space-y-6 overflow-y-auto">
          <div>
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 mb-2">
              Core Workspace
            </span>
            <nav className="space-y-1">
              
              {/* Role Specific Home Dashboard */}
              {currentUser.role === 'admin' && (
                <button
                  onClick={() => setCurrentView('admin')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    currentView === 'admin' 
                      ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20' 
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white border border-transparent'
                  }`}
                  id="nav-admin"
                >
                  <div className={`w-5 h-5 rounded-sm flex items-center justify-center text-[10px] ${
                    currentView === 'admin' ? 'bg-blue-500 text-white' : 'border border-slate-600'
                  }`}>
                    {currentView === 'admin' ? '●' : ' '}
                  </div>
                  <Shield size={14} />
                  System Admin Panel
                </button>
              )}

              {currentUser.role === 'doctor' && (
                <button
                  onClick={() => setCurrentView('doctor')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    currentView === 'doctor' 
                      ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20' 
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white border border-transparent'
                  }`}
                  id="nav-doctor"
                >
                  <div className={`w-5 h-5 rounded-sm flex items-center justify-center text-[10px] ${
                    currentView === 'doctor' ? 'bg-blue-500 text-white' : 'border border-slate-600'
                  }`}>
                    {currentView === 'doctor' ? '●' : ' '}
                  </div>
                  <LayoutDashboard size={14} />
                  Clinician Console
                </button>
              )}

              {currentUser.role === 'patient' && (
                <button
                  onClick={() => setCurrentView('patient')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    currentView === 'patient' 
                      ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20' 
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white border border-transparent'
                  }`}
                  id="nav-patient"
                >
                  <div className={`w-5 h-5 rounded-sm flex items-center justify-center text-[10px] ${
                    currentView === 'patient' ? 'bg-blue-500 text-white' : 'border border-slate-600'
                  }`}>
                    {currentView === 'patient' ? '●' : ' '}
                  </div>
                  <Heart size={14} />
                  My Patient Portal
                </button>
              )}

            </nav>
          </div>

          {/* Shared Operational Modules */}
          {(currentUser.role === 'admin' || currentUser.role === 'doctor') && (
            <div>
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 mb-2">
                Clinic Departments
              </span>
              <nav className="space-y-1">
                
                {currentUser.role === 'admin' && (
                  <button
                    onClick={() => setCurrentView('billing')}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      currentView === 'billing' 
                        ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20' 
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-white border border-transparent'
                    }`}
                    id="nav-billing"
                  >
                    <div className={`w-5 h-5 rounded-sm flex items-center justify-center text-[10px] ${
                      currentView === 'billing' ? 'bg-blue-500 text-white' : 'border border-slate-600'
                    }`}>
                      {currentView === 'billing' ? '●' : ' '}
                    </div>
                    <DollarSign size={14} />
                    Billing & Invoicing
                  </button>
                )}

                {currentUser.role === 'admin' && (
                  <button
                    onClick={() => setCurrentView('pharmacy')}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      currentView === 'pharmacy' 
                        ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20' 
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-white border border-transparent'
                    }`}
                    id="nav-pharmacy"
                  >
                    <div className={`w-5 h-5 rounded-sm flex items-center justify-center text-[10px] ${
                      currentView === 'pharmacy' ? 'bg-blue-500 text-white' : 'border border-slate-600'
                    }`}>
                      {currentView === 'pharmacy' ? '●' : ' '}
                    </div>
                    <ShoppingBag size={14} />
                    Pharmacy Stock
                  </button>
                )}

                <button
                  onClick={() => setCurrentView('laboratory')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    currentView === 'laboratory' 
                      ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20' 
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white border border-transparent'
                  }`}
                  id="nav-lab"
                >
                  <div className={`w-5 h-5 rounded-sm flex items-center justify-center text-[10px] ${
                    currentView === 'laboratory' ? 'bg-blue-500 text-white' : 'border border-slate-600'
                  }`}>
                    {currentView === 'laboratory' ? '●' : ' '}
                  </div>
                  <FlaskConical size={14} />
                  Pathology Laboratory
                </button>

              </nav>
            </div>
          )}

          <div className="pt-4 border-t border-slate-800">
            <div className="p-3 bg-blue-950/40 rounded-lg border border-blue-900/40">
              <span className="text-[10px] font-bold text-blue-400 flex items-center gap-1 uppercase tracking-wider">
                ● Sandbox Active
              </span>
              <p className="text-[9px] text-slate-500 leading-normal mt-1">
                Data persists securely in client-side storage layers.
              </p>
            </div>
          </div>
        </div>

        {/* Profile / Logout Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/20">
          <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-800/40 border border-slate-800/60">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 bg-blue-600 rounded flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm">
                {currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-white text-xs font-semibold truncate leading-tight">{currentUser.name}</span>
                <span className="text-slate-500 text-[9px] uppercase font-bold tracking-wider truncate mt-0.5">{currentUser.role} console</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title="Secure Log Out"
              id="btn-logout"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between shadow-xs sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-bold tracking-widest text-slate-400">Department /</span>
            <span className="text-sm font-bold text-slate-800 capitalize">
              {currentView === 'laboratory' ? 'Pathology Laboratory' : 
               currentView === 'pharmacy' ? 'Pharmacy Stock' :
               currentView === 'billing' ? 'Billing & Invoicing' : 
               currentView === 'doctor' ? 'Clinician Dashboard' :
               currentView === 'admin' ? 'System Administration' : 'Patient Portal'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-mono font-medium text-slate-400 hidden sm:inline bg-slate-100 px-2.5 py-1 rounded border border-slate-200/50">
              UTC Status: ACTIVE
            </span>
          </div>
        </header>

        {/* Workspace content */}
        <main className="p-6 sm:p-8 flex-1 overflow-y-auto animate-fadeIn" id="main-content">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
          >
            {renderActiveView()}
          </motion.div>
        </main>

        {/* Horizontal Status Bar */}
        <footer className="h-10 bg-slate-100 border-t border-slate-200 px-6 sm:px-8 flex items-center justify-between text-[10px] text-slate-500 font-medium">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Database Synchronized
            </span>
          </div>
          <span className="font-mono text-[9px] text-slate-400 uppercase">
            &copy; {new Date().getFullYear()} CloudCare HMS
          </span>
        </footer>

      </div>

    </div>
  );
}
