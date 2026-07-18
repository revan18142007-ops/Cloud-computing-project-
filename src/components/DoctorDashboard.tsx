/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { mockFirebase } from '../mockFirebase';
import { AppUser, Appointment, PatientProfile, Medicine } from '../types';
import { 
  Calendar, FileText, Activity, Clock, CheckCircle2, XCircle, 
  User, Clipboard, Send, Sparkles, Plus, AlertCircle, AlertOctagon
} from 'lucide-react';
import { motion } from 'motion/react';

interface DoctorDashboardProps {
  currentUser: AppUser;
}

export default function DoctorDashboard({ currentUser }: DoctorDashboardProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [pharmacy, setPharmacy] = useState<Medicine[]>([]);
  
  // Selected clinical session
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [activePatient, setActivePatient] = useState<PatientProfile | null>(null);

  // Diagnosis input
  const [diagnosisText, setDiagnosisText] = useState<string>('');
  
  // Prescription inputs
  const [prescMedId, setPrescMedId] = useState<string>('');
  const [prescDosage, setPrescDosage] = useState<string>('1 tablet daily');
  const [prescDuration, setPrescDuration] = useState<string>('7 days');
  const [prescNotes, setPrescNotes] = useState<string>('Take after meals');

  const [sessionSuccess, setSessionSuccess] = useState<string>('');
  const [sessionError, setSessionError] = useState<string>('');

  const reloadData = () => {
    const allApts = mockFirebase.firestore.getAppointments();
    // Filter appointments for this doctor (using email matching or name matching or id)
    // To make it robust, we match doctorName or doctorId
    const docApts = allApts.filter(
      apt => apt.doctorId === currentUser.id || apt.doctorName.toLowerCase().includes(currentUser.name.toLowerCase())
    );
    setAppointments(docApts);
    setPatients(mockFirebase.firestore.getPatients());
    setPharmacy(mockFirebase.firestore.getPharmacy());
  };

  useEffect(() => {
    reloadData();
  }, [currentUser]);

  // Handle patient selection when clicking an appointment
  const handleSelectApt = (apt: Appointment) => {
    setSelectedApt(apt);
    setSessionSuccess('');
    setSessionError('');
    setDiagnosisText('');
    
    // Find patient profile
    const profiles = mockFirebase.firestore.getPatients();
    const foundProfile = profiles.find(
      p => p.id === apt.patientId || p.name.toLowerCase() === apt.patientName.toLowerCase()
    );
    setActivePatient(foundProfile || null);
    
    // Pre-populate prescription medicine dropdown with first in stock medicine
    const stock = mockFirebase.firestore.getPharmacy();
    const inStock = stock.filter(m => m.stock > 0);
    if (inStock.length > 0 && !prescMedId) {
      setPrescMedId(inStock[0].name);
    }
  };

  // Appointment Status Updates
  const handleUpdateStatus = (aptId: string, status: Appointment['status']) => {
    mockFirebase.firestore.updateAppointmentStatus(aptId, status);
    reloadData();
    if (selectedApt && selectedApt.id === aptId) {
      setSelectedApt(prev => prev ? { ...prev, status } : null);
    }
  };

  // Submit Prescription and Diagnosis
  const handleSubmitSession = (e: React.FormEvent) => {
    e.preventDefault();
    setSessionSuccess('');
    setSessionError('');

    if (!selectedApt || !activePatient) {
      setSessionError('No active patient session selected.');
      return;
    }

    if (!diagnosisText.trim()) {
      setSessionError('Please write a clinical diagnosis or progress note.');
      return;
    }

    try {
      // 1. Create a detailed summary log
      const formattedPrescription = prescMedId 
        ? `Prescribed: ${prescMedId} (${prescDosage} for ${prescDuration}). Notes: ${prescNotes}`
        : 'No medication prescribed.';

      const historyLog = `Diagnosis/Consultation (${currentUser.name} - ${new Date().toLocaleDateString()}): ${diagnosisText}. ${formattedPrescription}`;

      // 2. Add to Patient Profile Medical History
      mockFirebase.firestore.updatePatientHistory(activePatient.id, historyLog);

      // 3. Deduct medicine stock if prescribed
      if (prescMedId) {
        const medInStock = pharmacy.find(m => m.name === prescMedId);
        if (medInStock) {
          const newStock = Math.max(0, medInStock.stock - 1);
          mockFirebase.firestore.updateMedicineStock(medInStock.id, newStock);
        }
      }

      // 4. Set appointment to completed
      mockFirebase.firestore.updateAppointmentStatus(selectedApt.id, 'Completed');

      setSessionSuccess('Clinical consultation logged and patient history updated successfully.');
      
      // Reset inputs
      setDiagnosisText('');
      setPrescMedId('');
      
      // Reload states
      reloadData();
      
      // Update local state to reflect changes
      const updatedProfile = mockFirebase.firestore.getPatients().find(p => p.id === activePatient.id);
      setActivePatient(updatedProfile || null);
      setSelectedApt(prev => prev ? { ...prev, status: 'Completed' } : null);
    } catch (err: any) {
      setSessionError(err.message || 'Consultation logging failed.');
    }
  };

  return (
    <div className="space-y-8" id="doctor-dashboard">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">
            Clinician Portal
          </h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
            Evaluate histories, write clinical treatment charts, and manage patient queues.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded border border-blue-100 self-start md:self-auto uppercase tracking-wider">
          <Activity size={14} className="animate-pulse" />
          <span>Departmental Staff Login</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Appointments Queue Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
              <Calendar size={16} className="text-blue-600" />
              Your Appointment Queue
            </h3>
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  onClick={() => handleSelectApt(apt)}
                  className={`p-4 rounded-lg text-xs border transition-all cursor-pointer ${
                    selectedApt?.id === apt.id
                      ? 'border-blue-600 bg-blue-50/40 shadow-xs'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100/40'
                  }`}
                  id={`apt-card-${apt.id}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-900 flex items-center gap-1">
                      <User size={14} className="text-blue-600" />
                      {apt.patientName}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      apt.status === 'Approved' ? 'bg-blue-100 text-blue-800' :
                      apt.status === 'Completed' ? 'bg-green-100 text-green-800' :
                      apt.status === 'Cancelled' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {apt.status}
                    </span>
                  </div>
                  
                  <p className="text-[11px] text-slate-500 mb-2 font-mono">
                    📅 {apt.date} • {apt.time}
                  </p>

                  {apt.notes && (
                    <p className="text-[11px] text-slate-400 line-clamp-1 italic mb-2">
                      &ldquo;{apt.notes}&rdquo;
                    </p>
                  )}

                  {/* Quick controls */}
                  {apt.status === 'Pending' && (
                    <div className="flex gap-2 mt-3 pt-2 border-t border-slate-200">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpdateStatus(apt.id, 'Approved');
                        }}
                        className="flex-1 py-1 px-2 bg-blue-600 text-white rounded text-[10px] font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                        id={`btn-approve-${apt.id}`}
                      >
                        <CheckCircle2 size={12} /> Approve
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpdateStatus(apt.id, 'Cancelled');
                        }}
                        className="py-1 px-2 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 rounded text-[10px] font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1 cursor-pointer"
                        id={`btn-cancel-${apt.id}`}
                      >
                        <XCircle size={12} /> Deny
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {appointments.length === 0 && (
                <div className="text-center py-10 text-slate-400">
                  <Calendar size={28} className="mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-medium">No scheduled consultations for you today.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Evaluation and Treatment Panel */}
        <div className="lg:col-span-2">
          {selectedApt ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="bg-slate-50 border-b border-slate-200 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <Clipboard size={16} className="text-blue-600" />
                    Clinical Treatment Console
                  </h3>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-0.5">Consultation session for {selectedApt.patientName}</p>
                </div>
                {activePatient && (
                  <div className="flex gap-2">
                    <span className="text-[10px] bg-red-50 text-red-700 font-extrabold px-2 py-0.5 rounded border border-red-100 uppercase tracking-wider">
                      Blood Group: {activePatient.bloodGroup}
                    </span>
                    <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded border border-slate-200 uppercase tracking-wider">
                      Age: {activePatient.age}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-6 space-y-6">
                {/* Session Messages */}
                {sessionSuccess && (
                  <div className="p-4 bg-green-50 text-green-700 text-xs rounded border-l-4 border-green-500 flex items-start gap-2">
                    <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                    <span>{sessionSuccess}</span>
                  </div>
                )}
                {sessionError && (
                  <div className="p-4 bg-red-50 text-red-700 text-xs rounded border-l-4 border-red-500 flex items-start gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{sessionError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Diagnosis & Prescription Form */}
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 mb-3 uppercase tracking-widest">
                      Diagnosis & Refills
                    </h4>
                    
                    {selectedApt.status === 'Completed' ? (
                      <div className="p-4 bg-slate-50 border border-slate-200 text-slate-500 rounded-lg text-xs space-y-2">
                        <CheckCircle2 size={24} className="text-green-500 mx-auto" />
                        <p className="text-center font-bold text-slate-800 uppercase tracking-wider text-[11px]">Consultation Completed</p>
                        <p className="text-center text-[11px] leading-relaxed">This treatment log has been successfully signed and stored in the secure patient history database.</p>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitSession} className="space-y-4" id="consultation-form">
                        <div>
                          <label htmlFor="diag-notes" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Consultation Notes & Diagnosis</label>
                          <textarea
                            id="diag-notes"
                            required
                            rows={3}
                            value={diagnosisText}
                            onChange={(e) => setDiagnosisText(e.target.value)}
                            className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                            placeholder="Describe diagnostic findings, evaluation results, and patient progress..."
                          />
                        </div>

                        <div className="border-t border-slate-200 pt-4 space-y-3">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Prescribe Medication</label>
                          
                          <div>
                            <label htmlFor="presc-med" className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Medicine</label>
                            <select
                              id="presc-med"
                              value={prescMedId}
                              onChange={(e) => setPrescMedId(e.target.value)}
                              className="mt-1 block w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
                            >
                              <option value="">-- No Medication --</option>
                              {pharmacy.map(med => (
                                <option 
                                  key={med.id} 
                                  value={med.name} 
                                  disabled={med.stock <= 0}
                                >
                                  {med.name} {med.stock <= 0 ? '(Out of Stock)' : `(${med.stock} ${med.unit} left)`}
                                </option>
                              ))}
                            </select>
                          </div>

                          {prescMedId && (
                            <div className="grid grid-cols-2 gap-2 animate-fadeIn">
                              <div>
                                <label htmlFor="presc-dosage" className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Dosage</label>
                                <input
                                  id="presc-dosage"
                                  type="text"
                                  value={prescDosage}
                                  onChange={(e) => setPrescDosage(e.target.value)}
                                  className="mt-1 block w-full px-2 py-1 border border-slate-200 rounded-lg text-xs"
                                  placeholder="1 daily"
                                />
                              </div>
                              <div>
                                <label htmlFor="presc-duration" className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Duration</label>
                                <input
                                  id="presc-duration"
                                  type="text"
                                  value={prescDuration}
                                  onChange={(e) => setPrescDuration(e.target.value)}
                                  className="mt-1 block w-full px-2 py-1 border border-slate-200 rounded-lg text-xs"
                                  placeholder="7 days"
                                />
                              </div>
                              <div className="col-span-2">
                                <label htmlFor="presc-notes" className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Instructions</label>
                                <input
                                  id="presc-notes"
                                  type="text"
                                  value={prescNotes}
                                  onChange={(e) => setPrescNotes(e.target.value)}
                                  className="mt-1 block w-full px-2 py-1 border border-slate-200 rounded-lg text-xs"
                                  placeholder="Take after food"
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          id="btn-prescribe-submit"
                          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          <Send size={12} /> Commit Treatment & Close
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Medical History Feed */}
                  <div className="border-t md:border-t-0 md:border-l border-slate-200 pt-6 md:pt-0 md:pl-6">
                    <h4 className="text-[10px] font-bold text-slate-400 mb-3 uppercase tracking-widest">
                      Patient Medical History
                    </h4>
                    
                    <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
                      {activePatient?.medicalHistory && activePatient.medicalHistory.length > 0 ? (
                        activePatient.medicalHistory.map((item, index) => (
                          <div key={index} className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600">
                            <p className="leading-relaxed font-sans">{item}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-[11px] text-slate-400 italic">No medical history logs recorded for this patient profile.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
              <Clipboard size={44} className="mx-auto text-slate-300 mb-4 animate-bounce" />
              <h3 className="font-bold text-slate-700 mb-1">No Active Session Selected</h3>
              <p className="text-xs max-w-sm mx-auto leading-normal">
                Click on any patient appointment in your queue on the left panel to open the evaluation console, review clinical history, and issue prescriptions.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
