/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { mockFirebase } from '../mockFirebase';
import { AppUser, DoctorProfile, PatientProfile, Appointment, Invoice } from '../types';
import { 
  Users, UserPlus, FileText, Calendar, DollarSign, Trash2, 
  UserCheck, ShieldAlert, BookOpen, Clock, Activity, Search, Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';

interface AdminDashboardProps {
  currentUser: AppUser;
}

export default function AdminDashboard({ currentUser }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'doctors' | 'patients' | 'users' | 'appointments'>('overview');
  
  // Data State
  const [users, setUsers] = useState<AppUser[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  
  // Search state
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Doctor Form State
  const [docName, setDocName] = useState<string>('');
  const [docEmail, setDocEmail] = useState<string>('');
  const [docPhone, setDocPhone] = useState<string>('');
  const [docDept, setDocDept] = useState<string>('Cardiology');
  const [docSchedule, setDocSchedule] = useState<string>('Mon-Fri, 9:00 AM - 5:00 PM');
  const [docSuccess, setDocSuccess] = useState<string>('');
  const [docError, setDocError] = useState<string>('');

  // Patient Form State
  const [patName, setPatName] = useState<string>('');
  const [patEmail, setPatEmail] = useState<string>('');
  const [patPhone, setPatPhone] = useState<string>('');
  const [patAge, setPatAge] = useState<string>('30');
  const [patBlood, setPatBlood] = useState<string>('O+');
  const [patSuccess, setPatSuccess] = useState<string>('');
  const [patError, setPatError] = useState<string>('');

  // Load data on mount and whenever lists change
  const reloadData = () => {
    setUsers(mockFirebase.firestore.getUsers());
    setDoctors(mockFirebase.firestore.getDoctors());
    setPatients(mockFirebase.firestore.getPatients());
    setAppointments(mockFirebase.firestore.getAppointments());
    setInvoices(mockFirebase.firestore.getBilling());
  };

  useEffect(() => {
    reloadData();
  }, []);

  // Handlers
  const handleAddDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    setDocSuccess('');
    setDocError('');

    try {
      if (!docName.trim() || !docEmail.trim() || !docPhone.trim() || !docSchedule.trim()) {
        throw new Error('All fields are required.');
      }
      
      // Call mock DB
      mockFirebase.firestore.addDoctor({
        name: docName,
        email: docEmail,
        phone: docPhone,
        department: docDept,
        schedule: docSchedule
      });

      setDocSuccess(`Doctor ${docName} added successfully! Credentials registered with default password 'doctor123'.`);
      
      // Reset form
      setDocName('');
      setDocEmail('');
      setDocPhone('');
      setDocSchedule('Mon-Fri, 9:00 AM - 5:00 PM');
      
      reloadData();
    } catch (err: any) {
      setDocError(err.message || 'Failed to add doctor.');
    }
  };

  const handleAddPatient = (e: React.FormEvent) => {
    e.preventDefault();
    setPatSuccess('');
    setPatError('');

    try {
      if (!patName.trim() || !patEmail.trim() || !patPhone.trim()) {
        throw new Error('All fields are required.');
      }

      // Call mock DB
      mockFirebase.firestore.addPatient({
        name: patName,
        email: patEmail,
        phone: patPhone,
        age: parseInt(patAge, 10) || 30,
        bloodGroup: patBlood
      });

      setPatSuccess(`Patient ${patName} registered successfully! Secure credentials generated automatically.`);
      
      // Reset form
      setPatName('');
      setPatEmail('');
      setPatPhone('');
      setPatAge('30');
      setPatBlood('O+');
      
      reloadData();
    } catch (err: any) {
      setPatError(err.message || 'Failed to register patient.');
    }
  };

  const handleDeleteUser = (id: string, name: string) => {
    if (confirm(`Are you absolutely sure you want to delete ${name} and all their linked records? This action is irreversible.`)) {
      mockFirebase.firestore.deleteUser(id);
      reloadData();
    }
  };

  // Calculations
  const totalRevenue = invoices
    .filter(inv => inv.status === 'Paid')
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const pendingAppointments = appointments.filter(apt => apt.status === 'Pending').length;

  // Filtered users for search
  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8" id="admin-dashboard">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight flex items-center gap-2">
            Admin Console
          </h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
            Comprehensive oversight of hospital systems and resources.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded border border-blue-100 self-start md:self-auto uppercase tracking-wider">
          <UserCheck size={14} />
          <span>Role: System Administrator</span>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex overflow-x-auto pb-1 border-b border-slate-200 gap-6 text-sm" id="admin-tabs">
        {[
          { id: 'overview', label: 'Overview', icon: Activity },
          { id: 'doctors', label: 'Doctors Department', icon: UserPlus },
          { id: 'patients', label: 'Patients Admission', icon: Users },
          { id: 'users', label: 'All Registered Users', icon: BookOpen },
          { id: 'appointments', label: 'Appointments Registry', icon: Calendar },
        ].map((tab) => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-3 px-1 border-b-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 font-extrabold'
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

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
          
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Doctors</span>
                <span className="text-3xl font-extrabold text-slate-950 block mt-1">{doctors.length}</span>
                <span className="text-[10px] text-blue-600 mt-1 block font-bold uppercase tracking-wider">Active Clinicians</span>
              </div>
              <div className="h-11 w-11 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <UserPlus size={20} />
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Patients</span>
                <span className="text-3xl font-extrabold text-slate-950 block mt-1">{patients.length}</span>
                <span className="text-[10px] text-blue-600 mt-1 block font-bold uppercase tracking-wider">Registered Profiles</span>
              </div>
              <div className="h-11 w-11 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <Users size={20} />
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Pending Apts</span>
                <span className="text-3xl font-extrabold text-slate-950 block mt-1">{pendingAppointments}</span>
                <span className="text-[10px] text-orange-600 mt-1 block font-bold uppercase tracking-wider">Awaiting Action</span>
              </div>
              <div className="h-11 w-11 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600">
                <Clock size={20} />
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Paid Revenue</span>
                <span className="text-3xl font-extrabold text-slate-950 block mt-1">${totalRevenue.toFixed(2)}</span>
                <span className="text-[10px] text-emerald-600 mt-1 block font-bold uppercase tracking-wider">Processed Bills</span>
              </div>
              <div className="h-11 w-11 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                <DollarSign size={20} />
              </div>
            </div>
          </div>

          {/* Quick Registry Summary & Action Items */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Quick Appointments list */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
                <Clock size={16} className="text-blue-600" />
                Recent Appointments Activity
              </h3>
              <div className="space-y-4">
                {appointments.slice(0, 4).map((apt) => (
                  <div key={apt.id} className="flex items-center justify-between p-3.5 bg-slate-50 rounded-lg text-xs border border-slate-200">
                    <div>
                      <p className="font-bold text-slate-900">{apt.patientName}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">with {apt.doctorName} • {apt.department}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-bold text-slate-700">{apt.date}</p>
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold mt-1 uppercase tracking-wider ${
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
                  <p className="text-xs text-slate-400 text-center py-6 font-medium">No scheduled appointments logged.</p>
                )}
              </div>
            </div>

            {/* Quick Doctors overview */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
                <Users size={16} className="text-blue-600" />
                Current Active Clinicians
              </h3>
              <div className="space-y-4">
                {doctors.slice(0, 4).map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-3.5 bg-slate-50 rounded-lg text-xs border border-slate-200">
                    <div>
                      <p className="font-bold text-slate-900">{doc.name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{doc.department} • {doc.phone}</p>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-blue-600 bg-blue-50/50 px-2 py-1 rounded font-bold border border-blue-100">
                      Active Hours
                    </span>
                  </div>
                ))}
                {doctors.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-6 font-medium">No clinicians added to the directory.</p>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Doctors Tab */}
      {activeTab === 'doctors' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Add Doctor Form */}
          <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-xs h-fit">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
              <UserPlus size={16} className="text-blue-600" />
              Add Hospital Doctor
            </h3>
            
            {docSuccess && (
              <div className="mb-4 p-3 bg-green-50 text-green-700 text-xs rounded border-l-4 border-green-500">
                {docSuccess}
              </div>
            )}
            {docError && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 text-xs rounded border-l-4 border-red-500">
                {docError}
              </div>
            )}

            <form onSubmit={handleAddDoctor} className="space-y-4" id="add-doctor-form">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Full Name</label>
                <input
                  type="text"
                  required
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                  placeholder="Dr. Alexander Pierce"
                  id="doc-name"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                <input
                  type="email"
                  required
                  value={docEmail}
                  onChange={(e) => setDocEmail(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                  placeholder="pierce@hospital.com"
                  id="doc-email"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Phone Number</label>
                <input
                  type="text"
                  required
                  value={docPhone}
                  onChange={(e) => setDocPhone(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                  placeholder="555-0199"
                  id="doc-phone"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Department</label>
                <select
                  value={docDept}
                  onChange={(e) => setDocDept(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
                  id="doc-dept"
                >
                  {['Cardiology', 'Pediatrics', 'Neurology', 'Orthopedics', 'Dermatology', 'General Medicine'].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Schedule</label>
                <input
                  type="text"
                  required
                  value={docSchedule}
                  onChange={(e) => setDocSchedule(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                  placeholder="Mon-Fri, 9:00 AM - 5:00 PM"
                  id="doc-schedule"
                />
              </div>

              <button
                type="submit"
                id="btn-add-doc-submit"
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-bold uppercase tracking-wider text-xs hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Register Clinician
              </button>
            </form>
          </div>

          {/* Clinicians Directory */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
              <Users size={16} className="text-blue-600" />
              Clinicians Directory ({doctors.length})
            </h3>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-left font-bold uppercase tracking-widest text-[10px] border-b border-slate-200">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Schedule</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-600">
                  {doctors.map(doc => (
                    <tr key={doc.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-900">{doc.name}</td>
                      <td className="py-3 px-4">
                        <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold text-[10px] border border-blue-100 uppercase tracking-wider">
                          {doc.department}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono">{doc.phone}</td>
                      <td className="py-3 px-4 font-mono text-slate-500">{doc.schedule}</td>
                      <td className="py-3 px-4">
                        <button
                           onClick={() => handleDeleteUser(doc.id, doc.name)}
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                          title="Delete Clinician Profile"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {doctors.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400 font-medium">No clinician records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* Patients Tab */}
      {activeTab === 'patients' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Add Patient Admission Form */}
          <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-xs h-fit">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
              <UserPlus size={16} className="text-blue-600" />
              Admit New Patient
            </h3>
            
            {patSuccess && (
              <div className="mb-4 p-3 bg-green-50 text-green-700 text-xs rounded border-l-4 border-green-500">
                {patSuccess}
              </div>
            )}
            {patError && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 text-xs rounded border-l-4 border-red-500">
                {patError}
              </div>
            )}

            <form onSubmit={handleAddPatient} className="space-y-4" id="add-patient-form">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Full Name</label>
                <input
                  type="text"
                  required
                  value={patName}
                  onChange={(e) => setPatName(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                  placeholder="e.g. Michael Thorne"
                  id="pat-name"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                <input
                  type="email"
                  required
                  value={patEmail}
                  onChange={(e) => setPatEmail(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                  placeholder="michael@gmail.com"
                  id="pat-email"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Phone Number</label>
                <input
                  type="text"
                  required
                  value={patPhone}
                  onChange={(e) => setPatPhone(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                  placeholder="555-0322"
                  id="pat-phone"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Age</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="120"
                    value={patAge}
                    onChange={(e) => setPatAge(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                    id="pat-age"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Blood Group</label>
                  <select
                    value={patBlood}
                    onChange={(e) => setPatBlood(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
                    id="pat-blood"
                  >
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                id="btn-add-pat-submit"
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-bold uppercase tracking-wider text-xs hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Admit Patient
              </button>
            </form>
          </div>

          {/* Admitted Patients Directory */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
              <Users size={16} className="text-blue-600" />
              Admitted Patients Directory ({patients.length})
            </h3>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-left font-bold uppercase tracking-widest text-[10px] border-b border-slate-200">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Age / Blood</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-600">
                  {patients.map(pat => (
                    <tr key={pat.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-900">{pat.name}</td>
                      <td className="py-3 px-4 font-medium">
                        <span className="font-bold text-slate-800">{pat.age}</span> yrs • 
                        <span className="ml-1.5 px-2 py-0.5 rounded bg-red-50 text-red-600 font-extrabold text-[10px] border border-red-100 uppercase tracking-wider">
                          {pat.bloodGroup}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono">{pat.phone}</td>
                      <td className="py-3 px-4 font-mono text-slate-500">{pat.email}</td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleDeleteUser(pat.id, pat.name)}
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                          title="Delete Patient Record"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {patients.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400 font-medium">No patient profiles logged.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <BookOpen size={16} className="text-blue-600" />
                All Cloud Auth Accounts
              </h3>
              <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-semibold">Users registerable and manageable in the system sandbox.</p>
            </div>
            
            {/* Search Input */}
            <div className="relative max-w-xs w-full">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                <Search size={14} />
              </span>
              <input
                type="text"
                placeholder="Search email, name or role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                id="search-users-input"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-left font-bold uppercase tracking-widest text-[10px] border-b border-slate-200">
                  <th className="py-3 px-4">Account ID</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role Assigned</th>
                  <th className="py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-600">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-mono text-slate-400 text-[10px]">{u.id}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{u.name}</td>
                    <td className="py-3 px-4 font-mono">{u.email}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                        u.role === 'admin' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                        u.role === 'doctor' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                        'bg-slate-50 text-slate-700 border-slate-200'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {u.id === currentUser.id ? (
                        <span className="text-[10px] uppercase font-bold text-slate-400 italic">Self</span>
                      ) : (
                        <button
                          onClick={() => handleDeleteUser(u.id, u.name)}
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                          title="Delete User"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <Calendar size={16} className="text-blue-600" />
                Hospital Wide Appointment Registry
              </h3>
              <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-semibold">Status ledger of all clinic appointments booked.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-left font-bold uppercase tracking-widest text-[10px] border-b border-slate-200">
                  <th className="py-3 px-4">Apt ID</th>
                  <th className="py-3 px-4">Patient Name</th>
                  <th className="py-3 px-4">Clinician Assignment</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Scheduled Date / Time</th>
                  <th className="py-3 px-4">Current Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-600">
                {appointments.map(apt => (
                  <tr key={apt.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-mono text-[10px] text-slate-400">{apt.id}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{apt.patientName}</td>
                    <td className="py-3 px-4">{apt.doctorName}</td>
                    <td className="py-3 px-4">
                      <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-100 font-bold text-[10px] uppercase tracking-wider">
                        {apt.department}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800">{apt.date}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 font-mono">{apt.time}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                        apt.status === 'Approved' ? 'bg-blue-100 text-blue-800' :
                        apt.status === 'Completed' ? 'bg-green-100 text-green-800' :
                        apt.status === 'Cancelled' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {apt.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {appointments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-slate-400 font-medium">No scheduled appointments found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

    </div>
  );
}
