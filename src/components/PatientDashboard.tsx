/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { mockFirebase } from '../mockFirebase';
import { AppUser, Appointment, PatientProfile, DoctorProfile, Invoice, LabTest } from '../types';
import { 
  User, Calendar, FileText, CreditCard, Download, Clock, CheckCircle2, 
  ChevronRight, Heart, Sparkles, Activity, AlertCircle, RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';

interface PatientDashboardProps {
  currentUser: AppUser;
}

export default function PatientDashboard({ currentUser }: PatientDashboardProps) {
  const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [labTests, setLabTests] = useState<LabTest[]>([]);

  // Appointment booking state
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [aptDate, setAptDate] = useState<string>('');
  const [aptTime, setAptTime] = useState<string>('09:00 AM');
  const [aptNotes, setAptNotes] = useState<string>('');
  
  const [bookingSuccess, setBookingSuccess] = useState<string>('');
  const [bookingError, setBookingError] = useState<string>('');

  // Billing state
  const [payingInvoice, setPayingInvoice] = useState<Invoice | null>(null);
  const [cardNumber, setCardNumber] = useState<string>('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState<string>('12/28');
  const [cardCVC, setCardCVC] = useState<string>('123');
  const [paySuccess, setPaySuccess] = useState<string>('');
  
  // Tabs within patient dashboard
  const [activeTab, setActiveTab] = useState<'profile' | 'book' | 'history' | 'billing'>('profile');

  const reloadData = () => {
    const profiles = mockFirebase.firestore.getPatients();
    // Find profile
    const profile = profiles.find(p => p.id === currentUser.id || p.email === currentUser.email);
    setPatientProfile(profile || null);

    const allApts = mockFirebase.firestore.getAppointments();
    setAppointments(allApts.filter(a => a.patientId === currentUser.id || a.patientName === currentUser.name));

    setDoctors(mockFirebase.firestore.getDoctors());

    const allInvoices = mockFirebase.firestore.getBilling();
    setInvoices(allInvoices.filter(i => i.patientId === currentUser.id || i.patientName === currentUser.name));

    const allLabs = mockFirebase.firestore.getLaboratory();
    setLabTests(allLabs.filter(l => l.patientId === currentUser.id || l.patientName === currentUser.name));
  };

  useEffect(() => {
    reloadData();
  }, [currentUser]);

  // Set default doctor on load
  useEffect(() => {
    if (doctors.length > 0 && !selectedDocId) {
      setSelectedDocId(doctors[0].id);
    }
  }, [doctors]);

  // Handle appointment booking
  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingSuccess('');
    setBookingError('');

    if (!aptDate) {
      setBookingError('Please specify an appointment date.');
      return;
    }

    const doctor = doctors.find(d => d.id === selectedDocId);
    if (!doctor) {
      setBookingError('Clinician is required.');
      return;
    }

    try {
      mockFirebase.firestore.bookAppointment({
        patientId: currentUser.id,
        patientName: currentUser.name,
        doctorId: doctor.id,
        doctorName: doctor.name,
        department: doctor.department,
        date: aptDate,
        time: aptTime,
        notes: aptNotes
      });

      setBookingSuccess('Appointment request lodged successfully! Standard review pending.');
      setAptNotes('');
      setAptDate('');
      
      reloadData();
    } catch (err: any) {
      setBookingError(err.message || 'Loding appointment failed.');
    }
  };

  // Pay Invoice
  const handlePayInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice) return;

    try {
      mockFirebase.firestore.payInvoice(payingInvoice.id);
      setPaySuccess('Payment processed successfully. Digital invoice signed.');
      setTimeout(() => {
        setPayingInvoice(null);
        setPaySuccess('');
        reloadData();
      }, 2000);
    } catch (err: any) {
      alert('Payment processing error');
    }
  };

  // Simulated Report Download
  const handleDownloadReport = (test: LabTest) => {
    const reportContent = test.reportContent || `CLOUD CARE LABORATORY\nReport for ${test.patientName}\nTest: ${test.testName}\nStatus: Normal`;
    
    // Convert to file representation
    const element = document.createElement('a');
    const file = new Blob([reportContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = test.reportName || `${test.testName.toLowerCase().replace(/\s+/g, '_')}_report.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Extract explicit prescription lines from patient history logs
  const parsePrescriptions = () => {
    if (!patientProfile) return [];
    
    const prescList: { date: string; doc: string; med: string }[] = [];
    patientProfile.medicalHistory.forEach(log => {
      // Look for logs containing "Prescribed:" and parse them
      if (log.includes('Prescribed:')) {
        const parts = log.split(':');
        const header = parts[0] || '';
        const body = parts.slice(1).join(':') || '';
        
        // Extract doctor name e.g. "Diagnosis/Consultation (Dr. Arthur Smith - 7/15/2026)"
        const docMatch = header.match(/\(([^)]+)\)/);
        const docDetails = docMatch ? docMatch[1] : 'Clinician';
        
        // Split date and name if possible
        const docParts = docDetails.split(' - ');
        const docName = docParts[0] || 'Clinician';
        const docDate = docParts[1] || 'Recent';

        // Extract medicine details
        const medParts = body.split('. Notes:');
        const medLine = medParts[0] || 'Prescription Details';
        const cleanedMed = medLine.replace('Prescribed:', '').trim();

        prescList.push({
          date: docDate,
          doc: docName,
          med: cleanedMed
        });
      }
    });

    return prescList;
  };

  const prescriptions = parsePrescriptions();

  return (
    <div className="space-y-8" id="patient-dashboard">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight flex items-center gap-2">
            Patient Portal
          </h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
            Request consultations, review medical charts, and process medical billing statements.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded border border-blue-100 self-start md:self-auto uppercase tracking-wider">
          <Heart size={14} className="text-red-500 fill-red-500" />
          <span>Patient Account Connected</span>
        </div>
      </div>

      {/* Internal Tabs */}
      <div className="flex overflow-x-auto pb-1 border-b border-slate-200 gap-6 text-sm" id="patient-tabs">
        {[
          { id: 'profile', label: 'My Profile & Records', icon: User },
          { id: 'book', label: 'Book Consultation', icon: Calendar },
          { id: 'history', label: 'Prescriptions & Labs', icon: FileText },
          { id: 'billing', label: 'Invoices & Payments', icon: CreditCard },
        ].map((tab) => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-3 px-1 border-b-2 font-bold uppercase tracking-wider text-xs transition-all cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-700 font-extrabold'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
              id={`tab-btn-${tab.id}`}
            >
              <IconComponent size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Profile & Records Tab */}
      {activeTab === 'profile' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Patient Profile Details */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6">
              <div className="text-center pb-4 border-b border-slate-200">
                <div className="h-20 w-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mx-auto border-2 border-blue-100">
                  <User size={36} />
                </div>
                <h3 className="mt-4 font-bold text-base text-slate-900">{currentUser.name}</h3>
                <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">Patient ID: {currentUser.id}</span>
              </div>

              <div className="space-y-4 text-xs text-slate-600">
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-400 font-medium uppercase tracking-wider text-[10px]">Email Address</span>
                  <span className="font-bold text-slate-800">{currentUser.email}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-400 font-medium uppercase tracking-wider text-[10px]">Phone Number</span>
                  <span className="font-bold text-slate-800">{currentUser.phone || 'Not provided'}</span>
                </div>
                {patientProfile && (
                  <>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-400 font-medium uppercase tracking-wider text-[10px]">Age</span>
                      <span className="font-bold text-slate-800">{patientProfile.age} yrs</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-400 font-medium uppercase tracking-wider text-[10px]">Blood Group</span>
                      <span className="px-2 py-0.5 rounded bg-red-50 text-red-600 font-extrabold border border-red-100 text-[10px] uppercase tracking-wider">
                        {patientProfile.bloodGroup}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Consultation Timelines & Updates */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Scheduled Consultations */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
                <Clock size={16} className="text-blue-600" />
                Scheduled Consultations
              </h3>

              <div className="space-y-4">
                {appointments.map(apt => (
                  <div key={apt.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{apt.doctorName}</p>
                      <p className="text-[11px] text-slate-500">{apt.department} Department</p>
                      {apt.notes && <p className="text-[11px] text-slate-400 mt-2 italic">&ldquo;{apt.notes}&rdquo;</p>}
                    </div>
                    <div className="flex items-center gap-4 justify-between md:justify-end shrink-0">
                      <div className="text-right">
                        <p className="font-bold text-slate-700">{apt.date}</p>
                        <p className="text-[11px] text-slate-400 font-mono">{apt.time}</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        apt.status === 'Approved' ? 'bg-blue-100 text-blue-800' :
                        apt.status === 'Completed' ? 'bg-green-100 text-green-800' :
                        apt.status === 'Cancelled' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {apt.status}
                      </span>
                    </div>
                  </div>
                ))}

                {appointments.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-6 font-medium">You have no scheduled consultations.</p>
                )}
              </div>
            </div>

            {/* Diagnostic Logs */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
                <Activity size={16} className="text-blue-600" />
                Diagnostic Medical Ledger
              </h3>
              
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                {patientProfile?.medicalHistory && patientProfile.medicalHistory.length > 0 ? (
                  patientProfile.medicalHistory.map((log, index) => (
                    <div key={index} className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 leading-relaxed">
                      {log}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 text-center py-6 font-medium">No historical medical files cataloged.</p>
                )}
              </div>
            </div>

          </div>
        </motion.div>
      )}

      {/* Book Consultation Tab */}
      {activeTab === 'book' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
            <Calendar size={16} className="text-blue-600" />
            Book Specialist Consultation
          </h3>

          {bookingSuccess && (
            <div className="mb-6 p-4 bg-green-50 text-green-700 text-xs rounded border-l-4 border-green-500">
              {bookingSuccess}
            </div>
          )}
          {bookingError && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 text-xs rounded border-l-4 border-red-500">
              {bookingError}
            </div>
          )}

          <form onSubmit={handleBookAppointment} className="space-y-6" id="book-apt-form">
            <div>
              <label htmlFor="apt-doc" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select Specialist</label>
              <select
                id="apt-doc"
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
              >
                {doctors.map(doc => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} ({doc.department}) • Schedule: {doc.schedule}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="apt-date" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Appointment Date</label>
                <input
                  id="apt-date"
                  type="date"
                  required
                  value={aptDate}
                  onChange={(e) => setAptDate(e.target.value)}
                  className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                />
              </div>

              <div>
                <label htmlFor="apt-time" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Appointment Time</label>
                <select
                  id="apt-time"
                  value={aptTime}
                  onChange={(e) => setAptTime(e.target.value)}
                  className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
                >
                  {['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'].map(slot => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="apt-notes" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Reason for Consultation</label>
              <textarea
                id="apt-notes"
                rows={3}
                value={aptNotes}
                onChange={(e) => setAptNotes(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                placeholder="e.g. Heart checkup, prescription refill, cold symptoms..."
              />
            </div>

            <button
              type="submit"
              id="btn-book-apt-submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-lg shadow-xs transition-all cursor-pointer text-xs uppercase tracking-wider"
            >
              Submit Appointment Request
            </button>
          </form>
        </motion.div>
      )}

      {/* Prescriptions & Labs Tab */}
      {activeTab === 'history' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Prescriptions List */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
                <FileText size={16} className="text-blue-600" />
                Active Prescriptions
              </h3>

              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                {prescriptions.map((p, idx) => (
                  <div key={idx} className="p-4 bg-blue-50/30 border border-blue-100 rounded-lg text-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-blue-800">{p.med}</span>
                      <span className="text-[10px] text-slate-400 font-mono font-bold">{p.date}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">Authorized by {p.doc}</p>
                  </div>
                ))}

                {prescriptions.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-10 font-medium">No medication prescriptions active.</p>
                )}
              </div>
            </div>

            {/* Diagnostic Lab Tests */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
                <Activity size={16} className="text-blue-600" />
                Diagnostic Laboratory Tests
              </h3>

              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                {labTests.map(test => (
                  <div key={test.id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-slate-800">{test.testName}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        test.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {test.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mb-3 font-mono">Ordered on: {test.date}</p>
                    
                    {test.status === 'Completed' && test.resultSummary && (
                      <div className="mt-2 pt-2 border-t border-slate-200">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Result Summary:</p>
                        <p className="text-[11px] text-slate-700 mt-1 font-mono bg-white p-2.5 rounded border border-slate-200 leading-normal">{test.resultSummary}</p>
                        <button
                          onClick={() => handleDownloadReport(test)}
                          className="mt-3 inline-flex items-center gap-1 bg-blue-600 text-white font-bold text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-md hover:bg-blue-700 transition-colors cursor-pointer"
                        >
                          <Download size={12} /> Download Official Transcript
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {labTests.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-10 font-medium">No diagnostic laboratory tests scheduled.</p>
                )}
              </div>
            </div>
          </div>

        </motion.div>
      )}

      {/* Billing & Invoices Tab */}
      {activeTab === 'billing' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
              <CreditCard size={16} className="text-blue-600" />
              Your Invoices & Transactions
            </h3>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-left font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <th className="py-3 px-4">Invoice #</th>
                    <th className="py-3 px-4">Charges Breakdown</th>
                    <th className="py-3 px-4">Total Amount</th>
                    <th className="py-3 px-4">Date Issued</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-600">
                  {invoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-mono text-xs text-slate-500 font-bold">{inv.invoiceNumber}</td>
                      <td className="py-3 px-4 text-[11px] leading-relaxed">
                        <div>🩺 Consult: ${inv.consultationFee}</div>
                        {inv.labCharges > 0 && <div>🧪 Laboratory: ${inv.labCharges}</div>}
                        {inv.medicineCharges > 0 && <div>💊 Pharmacy: ${inv.medicineCharges}</div>}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 font-mono text-xs">${inv.totalAmount.toFixed(2)}</td>
                      <td className="py-3 px-4 text-xs font-mono">{inv.date}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          inv.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {inv.status === 'Unpaid' ? (
                          <button
                            onClick={() => { setPayingInvoice(inv); setPaySuccess(''); }}
                            className="bg-blue-600 text-white font-bold text-[10px] uppercase tracking-wider px-3 py-1 rounded hover:bg-blue-700 transition-colors cursor-pointer"
                          >
                            Pay Invoice
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Settled</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {invoices.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-400 text-xs font-medium">No medical billing statements cataloged.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Checkout dialog simulator */}
          {payingInvoice && (
            <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-xl max-w-md w-full shadow-lg overflow-hidden border border-slate-200"
              >
                <div className="bg-blue-600 text-white p-6">
                  <h3 className="font-bold uppercase tracking-wider text-xs">Secure Gateway Checkout</h3>
                  <p className="text-[11px] text-blue-100 mt-1 uppercase tracking-wider">Processing Statement {payingInvoice.invoiceNumber}</p>
                </div>

                <div className="p-6">
                  {paySuccess ? (
                    <div className="text-center py-6 space-y-3">
                      <div className="h-12 w-12 bg-green-50 rounded-full flex items-center justify-center text-green-500 mx-auto">
                        <CheckCircle2 size={32} />
                      </div>
                      <p className="font-bold text-slate-800 uppercase text-xs tracking-wider">{paySuccess}</p>
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Updating digital patient records...</p>
                    </div>
                  ) : (
                    <form onSubmit={handlePayInvoice} className="space-y-4" id="checkout-form">
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs space-y-2">
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span className="uppercase tracking-wider font-semibold text-[10px]">Patient Name</span>
                          <span className="font-bold text-slate-800">{payingInvoice.patientName}</span>
                        </div>
                        <div className="flex justify-between font-bold border-t border-slate-200 pt-2 text-slate-800">
                          <span className="uppercase tracking-wider text-[10px] pt-1">Grand Total Due</span>
                          <span className="text-blue-700 text-sm font-mono">${payingInvoice.totalAmount.toFixed(2)}</span>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="card-num" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Credit Card Number</label>
                        <input
                          id="card-num"
                          type="text"
                          required
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="card-exp" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Expiry Date</label>
                          <input
                            id="card-exp"
                            type="text"
                            required
                            placeholder="MM/YY"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label htmlFor="card-cvc" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Security CVC</label>
                          <input
                            id="card-cvc"
                            type="text"
                            required
                            placeholder="CVC"
                            value={cardCVC}
                            onChange={(e) => setCardCVC(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                          />
                        </div>
                      </div>

                      <div className="flex gap-3 pt-4">
                        <button
                          type="button"
                          onClick={() => setPayingInvoice(null)}
                          className="flex-1 py-2 px-4 border border-slate-200 hover:bg-slate-50 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer text-slate-600"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          id="btn-process-payment"
                          className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-[10px] uppercase tracking-wider shadow-xs transition-all cursor-pointer"
                        >
                          Confirm & Pay
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </motion.div>
      )}

    </div>
  );
}
