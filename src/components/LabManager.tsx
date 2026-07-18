/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { mockFirebase } from '../mockFirebase';
import { LabTest, PatientProfile } from '../types';
import { 
  Activity, Plus, Search, FileText, CheckCircle2, 
  Upload, Clock, AlertCircle, Sparkles, Database, FileCheck
} from 'lucide-react';
import { motion } from 'motion/react';

export default function LabManager() {
  const [labTests, setLabTests] = useState<LabTest[]>([]);
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Completed'>('All');

  // Add Test Form State
  const [selectedPatId, setSelectedPatId] = useState<string>('');
  const [testName, setTestName] = useState<string>('Complete Blood Count (CBC)');
  const [addSuccess, setAddSuccess] = useState<string>('');
  const [addError, setAddError] = useState<string>('');

  // Results Sign Off State
  const [activeSignOffTest, setActiveSignOffTest] = useState<LabTest | null>(null);
  const [resultSummary, setResultSummary] = useState<string>('');
  const [customTranscript, setCustomTranscript] = useState<string>('');
  const [signOffSuccess, setSignOffSuccess] = useState<string>('');
  const [signOffError, setSignOffError] = useState<string>('');

  const reloadData = () => {
    setLabTests(mockFirebase.firestore.getLaboratory());
    setPatients(mockFirebase.firestore.getPatients());
  };

  useEffect(() => {
    reloadData();
  }, []);

  useEffect(() => {
    if (patients.length > 0 && !selectedPatId) {
      setSelectedPatId(patients[0].id);
    }
  }, [patients]);

  const handleAddTest = (e: React.FormEvent) => {
    e.preventDefault();
    setAddSuccess('');
    setAddError('');

    const patient = patients.find(p => p.id === selectedPatId);
    if (!patient) {
      setAddError('Patient selection is required.');
      return;
    }

    try {
      mockFirebase.firestore.addLabTest({
        testName,
        patientId: patient.id,
        patientName: patient.name
      });

      setAddSuccess(`Diagnostic order for "${testName}" created successfully!`);
      reloadData();
    } catch (err: any) {
      setAddError(err.message || 'Creating test order failed.');
    }
  };

  // Open overlay to sign off test
  const handleOpenSignOff = (test: LabTest) => {
    setActiveSignOffTest(test);
    setResultSummary('');
    setSignOffSuccess('');
    setSignOffError('');
    
    // Autofill draft report transcript template
    setCustomTranscript(
      `CLOUD CARE LABORATORY DIAGNOSTICS\n` +
      `===============================\n` +
      `PATIENT: ${test.patientName}\n` +
      `DIAGNOSTIC TEST: ${test.testName}\n` +
      `DATE LOGGED: ${test.date}\n` +
      `STATUS: SIGNED & VERIFIED\n\n` +
      `CLINICAL OBSERVATIONS:\n` +
      `---------------------\n`
    );
  };

  const handleSubmitSignOff = (e: React.FormEvent) => {
    e.preventDefault();
    setSignOffSuccess('');
    setSignOffError('');

    if (!activeSignOffTest) return;

    if (!resultSummary.trim()) {
      setSignOffError('Please write a quick analytical summary of results.');
      return;
    }

    try {
      const reportName = `${testName.toLowerCase().replace(/\s+/g, '_')}_report_${activeSignOffTest.patientName.toLowerCase().replace(/\s+/g, '_')}.txt`;
      const fullContent = customTranscript + `Result Summary: ${resultSummary}\n\nDigitally Authorized: Dr. Arthur Smith (Director of Lab Pathology)`;

      mockFirebase.firestore.updateLabReport(
        activeSignOffTest.id,
        resultSummary,
        reportName,
        fullContent
      );

      // Create a billing charge of $80 automatically for this laboratory testing
      mockFirebase.firestore.createInvoice({
        patientId: activeSignOffTest.patientId,
        patientName: activeSignOffTest.patientName,
        consultationFee: 0,
        labCharges: 80,
        medicineCharges: 0,
        totalAmount: 80,
        status: 'Unpaid'
      });

      setSignOffSuccess('Diagnostic values logged, billing statement auto-issued, and official report generated!');
      setTimeout(() => {
        setActiveSignOffTest(null);
        setSignOffSuccess('');
        reloadData();
      }, 2000);
    } catch (err: any) {
      setSignOffError(err.message || 'Reporting failed.');
    }
  };

  const filteredTests = labTests.filter(test => {
    const matchesFilter = filter === 'All' || test.status === filter;
    const matchesSearch = test.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          test.testName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fadeIn" id="laboratory-manager">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight flex items-center gap-2">
            <Activity className="text-blue-600 animate-pulse" />
            Pathology Laboratory Console
          </h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
            Order tests, evaluate diagnostic readings, and upload certified reports with integrated billing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Order Test Form */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-xs h-fit">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
            <Plus size={16} className="text-blue-600" />
            Order Laboratory Test
          </h3>

          {addSuccess && (
            <div className="mb-4 p-3 bg-green-50 text-green-700 text-xs rounded border-l-4 border-green-500">
              {addSuccess}
            </div>
          )}
          {addError && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-xs rounded border-l-4 border-red-500">
              {addError}
            </div>
          )}

          <form onSubmit={handleAddTest} className="space-y-4 font-sans" id="order-test-form">
            <div>
              <label htmlFor="lab-patient" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select Patient</label>
              <select
                id="lab-patient"
                value={selectedPatId}
                onChange={(e) => setSelectedPatId(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white text-slate-800"
              >
                {patients.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} (ID: {p.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="lab-test-select" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Diagnostic Test Type</label>
              <select
                id="lab-test-select"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white text-slate-800"
              >
                {[
                  'Complete Blood Count (CBC)',
                  'Lipid Cholesterol Panel',
                  'Urinalysis Toxicology Screen',
                  'Basic Metabolic Panel (BMP)',
                  'Thyroid Panel TSH',
                  'Glycated Hemoglobin HbA1c'
                ].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              id="btn-order-test-submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer uppercase tracking-wider"
            >
              Issue Laboratory Order
            </button>
          </form>
        </div>

        {/* Tests Registry Queue */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col h-full space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
            {/* Filter buttons */}
            <div className="flex bg-slate-100 p-1 rounded-lg text-[10px] uppercase font-bold tracking-wider">
              {(['All', 'Pending', 'Completed'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
                    filter === tab ? 'bg-white text-blue-700 font-extrabold shadow-xs' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 pointer-events-none">
                <Search size={14} />
              </span>
              <input
                type="text"
                placeholder="Search patient or test name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs w-full max-w-[200px]"
                id="search-labs-input"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-left font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4">Test ID</th>
                  <th className="py-3 px-4">Patient Name</th>
                  <th className="py-3 px-4">Test Requested</th>
                  <th className="py-3 px-4">Ordered Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-600 text-xs">
                {filteredTests.map(test => (
                  <tr key={test.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-500">{test.id}</td>
                    <td className="py-3 px-4 font-bold text-slate-800">{test.patientName}</td>
                    <td className="py-3 px-4 font-medium">{test.testName}</td>
                    <td className="py-3 px-4 text-xs font-mono font-semibold">{test.date}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        test.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {test.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {test.status === 'Pending' ? (
                        <button
                          onClick={() => handleOpenSignOff(test)}
                          className="inline-flex items-center gap-1 bg-blue-600 text-white px-2.5 py-1.5 rounded text-[10px] font-bold hover:bg-blue-700 transition-colors cursor-pointer uppercase tracking-wider"
                        >
                          <Upload size={12} /> Sign Off
                        </button>
                      ) : (
                        <span className="text-slate-400 italic text-[11px] font-medium flex items-center justify-center gap-1">
                          <FileCheck size={12} className="text-green-500" /> Signed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredTests.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400 font-medium">No pathological readings recorded.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Sign Off Overlay Dialog */}
      {activeSignOffTest && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-xl max-w-lg w-full shadow-lg overflow-hidden border border-slate-200 font-sans"
          >
            <div className="bg-slate-950 text-white p-6">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Database size={18} className="text-blue-400" />
                Sign Off Lab Diagnosis
              </h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Completing results order for {activeSignOffTest.patientName}</p>
            </div>

            <div className="p-6">
              {signOffSuccess ? (
                <div className="text-center py-6 space-y-3">
                  <div className="h-12 w-12 bg-green-50 rounded-full flex items-center justify-center text-green-500 mx-auto">
                    <CheckCircle2 size={32} />
                  </div>
                  <p className="font-bold text-slate-800">{signOffSuccess}</p>
                  <p className="text-xs text-slate-400 font-medium">Archiving and dispatching invoicing statement...</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitSignOff} className="space-y-4" id="lab-signoff-form">
                  {signOffError && (
                    <div className="p-3 bg-red-50 text-red-700 text-xs rounded border-l-4 border-red-500 flex items-start gap-1">
                      <AlertCircle size={14} className="mt-0.5" />
                      <span>{signOffError}</span>
                    </div>
                  )}

                  <div>
                    <label htmlFor="signoff-summary" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Technical Analysis Summary</label>
                    <input
                      id="signoff-summary"
                      type="text"
                      required
                      placeholder="e.g. Hemoglobin: 14.2 g/dL (Normal), WBC count stable..."
                      value={resultSummary}
                      onChange={(e) => setResultSummary(e.target.value)}
                      className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs text-slate-800"
                    />
                  </div>

                  <div>
                    <label htmlFor="signoff-transcript" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Certify Official Transcript Document</label>
                    <textarea
                      id="signoff-transcript"
                      required
                      rows={5}
                      value={customTranscript}
                      onChange={(e) => setCustomTranscript(e.target.value)}
                      className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-mono bg-slate-50 text-slate-700"
                    />
                  </div>

                  <div className="bg-amber-50 border-l-4 border-amber-500 p-3 text-amber-900 text-[10px] leading-relaxed rounded font-medium">
                    ⚠️ Signing off this pathology test will automatically dispatch an official report download key to the Patient Portal, and issue a standard laboratory testing charge of $80 to their invoicing account.
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setActiveSignOffTest(null)}
                      className="flex-1 py-2 px-4 border border-slate-200 hover:bg-slate-50 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer text-slate-600"
                    >
                      Dismiss
                    </button>
                    <button
                      type="submit"
                      id="btn-sign-off-submit"
                      className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-[10px] uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Certify & Dispatch Results
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
