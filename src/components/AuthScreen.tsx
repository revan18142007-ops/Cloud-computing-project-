/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { mockFirebase } from '../mockFirebase';
import { UserRole, AppUser } from '../types';
import { Shield, Key, Mail, Phone, User, Activity, AlertCircle, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthScreenProps {
  onAuthSuccess: (user: AppUser) => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [role, setRole] = useState<UserRole>('patient');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Doctor-specific fields
  const [department, setDepartment] = useState<string>('General Medicine');
  const [schedule, setSchedule] = useState<string>('Mon-Fri, 9:00 AM - 5:00 PM');

  // Patient-specific fields
  const [age, setAge] = useState<string>('30');
  const [bloodGroup, setBloodGroup] = useState<string>('O+');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (isLogin) {
        const user = mockFirebase.auth.login(email, password);
        onAuthSuccess(user);
      } else {
        if (!name.trim()) throw new Error('Full Name is required.');
        if (!email.trim()) throw new Error('Email address is required.');
        if (!password.trim()) throw new Error('Password is required.');
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');

        const extraFields: any = {};
        if (role === 'patient') {
          extraFields.age = parseInt(age, 10) || 30;
          extraFields.bloodGroup = bloodGroup;
        } else if (role === 'doctor') {
          extraFields.department = department;
          extraFields.schedule = schedule;
        }

        const user = mockFirebase.auth.register(name, email, phone, role, extraFields);
        onAuthSuccess(user);
      }
    } catch (err: any) {
      setError(err.message || 'An authentication error occurred.');
    }
  };

  const fillDemoCredentials = (roleType: 'admin' | 'doctor' | 'patient') => {
    if (roleType === 'admin') {
      setEmail('admin@hospital.com');
      setPassword('admin123');
    } else if (roleType === 'doctor') {
      setEmail('smith@hospital.com');
      setPassword('doctor123');
    } else if (roleType === 'patient') {
      setEmail('john@gmail.com');
      setPassword('patient123');
    }
    setIsLogin(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="h-14 w-14 bg-blue-600 rounded-lg flex items-center justify-center shadow-md text-white">
            <Activity size={28} className="animate-pulse" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-slate-900 font-sans">
          CloudCare <span className="text-blue-600">Hospitals</span>
        </h2>
        <p className="mt-2 text-center text-xs uppercase font-bold tracking-widest text-slate-400">
          Cloud Computing Management System
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-4 shadow-sm rounded-xl sm:px-10 border border-slate-200">
          
          {/* Tabs */}
          <div className="flex rounded-lg bg-slate-100 p-1 mb-8" id="auth-tabs">
            <button
              id="tab-login"
              onClick={() => { setIsLogin(true); setError(''); }}
              className={`w-1/2 py-2.5 text-center text-xs font-bold uppercase tracking-wider rounded-md transition-all cursor-pointer ${
                isLogin ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Sign In
            </button>
            <button
              id="tab-register"
              onClick={() => { setIsLogin(false); setError(''); }}
              className={`w-1/2 py-2.5 text-center text-xs font-bold uppercase tracking-wider rounded-md transition-all cursor-pointer ${
                !isLogin ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-md text-xs flex items-start gap-2 animate-shake" id="auth-error">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" id="auth-form">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Role selection for registration */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                    Account Role
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['patient', 'doctor', 'admin'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`py-2 px-3 border rounded-lg text-xs font-bold uppercase tracking-wider text-center transition-all cursor-pointer ${
                          role === r
                            ? 'border-blue-600 bg-blue-50/50 text-blue-600 shadow-xs'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-bold uppercase tracking-wider text-slate-500">Full Name</label>
                  <div className="mt-1.5 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User size={16} />
                    </div>
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-xs"
                      placeholder="e.g. John Doe"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-bold uppercase tracking-wider text-slate-500">Phone Number</label>
                  <div className="mt-1.5 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Phone size={16} />
                    </div>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-xs"
                      placeholder="e.g. 555-0200"
                    />
                  </div>
                </div>

                {/* Role Specific Registration Fields */}
                {role === 'patient' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="reg-age" className="block text-xs font-bold uppercase tracking-wider text-slate-500">Age</label>
                      <input
                        id="reg-age"
                        type="number"
                        min="1"
                        max="120"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-xs"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-blood" className="block text-xs font-bold uppercase tracking-wider text-slate-500">Blood Group</label>
                      <select
                        id="reg-blood"
                        value={bloodGroup}
                        onChange={(e) => setBloodGroup(e.target.value)}
                        className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-xs bg-white"
                      >
                        {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {role === 'doctor' && (
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="reg-dept" className="block text-xs font-bold uppercase tracking-wider text-slate-500">Department</label>
                      <select
                        id="reg-dept"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-xs bg-white"
                      >
                        {['Cardiology', 'Pediatrics', 'Neurology', 'Orthopedics', 'Dermatology', 'General Medicine'].map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="reg-schedule" className="block text-xs font-bold uppercase tracking-wider text-slate-500">Weekly Schedule</label>
                      <input
                        id="reg-schedule"
                        type="text"
                        value={schedule}
                        onChange={(e) => setSchedule(e.target.value)}
                        className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-xs"
                        placeholder="e.g. Mon-Fri, 9:00 AM - 5:00 PM"
                      />
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-bold uppercase tracking-wider text-slate-500">Email Address</label>
              <div className="mt-1.5 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail size={16} />
                </div>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-xs"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-bold uppercase tracking-wider text-slate-500 font-sans">
                Password
              </label>
              <div className="mt-1.5 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Key size={16} />
                </div>
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-xs"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                id="btn-auth-submit"
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-xs text-xs font-bold uppercase tracking-wider text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all cursor-pointer"
              >
                {isLogin ? 'Sign In Securely' : 'Complete Registration'}
              </button>
            </div>
          </form>

          {/* Quick Demo Credentials Footer */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center mb-4">
              Demo Sandbox Fast Login
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => fillDemoCredentials('admin')}
                className="py-2 px-1 text-center bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-600 hover:bg-blue-50/50 hover:border-blue-200 hover:text-blue-600 transition-colors cursor-pointer"
                title="Login as System Admin"
                id="demo-admin-login"
              >
                🏥 Admin
              </button>
              <button
                onClick={() => fillDemoCredentials('doctor')}
                className="py-2 px-1 text-center bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-600 hover:bg-blue-50/50 hover:border-blue-200 hover:text-blue-600 transition-colors cursor-pointer"
                title="Login as Dr. Arthur Smith"
                id="demo-doctor-login"
              >
                🩺 Doctor
              </button>
              <button
                onClick={() => fillDemoCredentials('patient')}
                className="py-2 px-1 text-center bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-600 hover:bg-blue-50/50 hover:border-blue-200 hover:text-blue-600 transition-colors cursor-pointer"
                title="Login as John Doe"
                id="demo-patient-login"
              >
                👤 Patient
              </button>
            </div>
            <div className="mt-4 text-center">
              <p className="text-[10px] text-slate-400 leading-normal">
                Credentials verified via client-side storage simulator.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
