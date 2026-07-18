/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { mockFirebase } from '../mockFirebase';
import { Invoice, PatientProfile } from '../types';
import { DollarSign, FileText, Plus, Search, Eye, Check, Calendar, Activity, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function BillingManager() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [filter, setFilter] = useState<'All' | 'Paid' | 'Unpaid'>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Invoice creation state
  const [selectedPatId, setSelectedPatId] = useState<string>('');
  const [consultFee, setConsultFee] = useState<string>('150');
  const [labCharges, setLabCharges] = useState<string>('0');
  const [medCharges, setMedCharges] = useState<string>('0');
  
  const [success, setSuccess] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Receipt modal state
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const reloadData = () => {
    setInvoices(mockFirebase.firestore.getBilling());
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

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    const patient = patients.find(p => p.id === selectedPatId);
    if (!patient) {
      setError('A valid patient selection is required.');
      return;
    }

    const cFee = parseFloat(consultFee) || 0;
    const lFee = parseFloat(labCharges) || 0;
    const mFee = parseFloat(medCharges) || 0;
    const total = cFee + lFee + mFee;

    if (total <= 0) {
      setError('Invoice total must be greater than $0.');
      return;
    }

    try {
      const newInvoice = mockFirebase.firestore.createInvoice({
        patientId: patient.id,
        patientName: patient.name,
        consultationFee: cFee,
        labCharges: lFee,
        medicineCharges: mFee,
        totalAmount: total,
        status: 'Unpaid'
      });

      setSuccess(`Invoice ${newInvoice.invoiceNumber} generated and saved successfully!`);
      
      // Reset charges
      setConsultFee('150');
      setLabCharges('0');
      setMedCharges('0');
      
      reloadData();
    } catch (err: any) {
      setError(err.message || 'Invoice generation failed.');
    }
  };

  const handleMarkAsPaid = (id: string) => {
    mockFirebase.firestore.payInvoice(id);
    reloadData();
    if (selectedInvoice && selectedInvoice.id === id) {
      setSelectedInvoice(prev => prev ? { ...prev, status: 'Paid' } : null);
    }
  };

  // Calculations
  const calculatedTotal = (parseFloat(consultFee) || 0) + (parseFloat(labCharges) || 0) + (parseFloat(medCharges) || 0);

  const filteredInvoices = invoices.filter(inv => {
    const matchesFilter = filter === 'All' || inv.status === filter;
    const matchesSearch = inv.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fadeIn" id="billing-manager">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight flex items-center gap-2">
            <DollarSign className="text-blue-600" />
            Hospital Billing Ledger
          </h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
            Create professional invoices, review patient accounts, and log processed payments.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Create Invoice Form */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-xs h-fit">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
            <Plus size={16} className="text-blue-600" />
            Generate New Invoice
          </h3>

          {success && (
            <div className="mb-4 p-3 bg-green-50 text-green-700 text-xs rounded border-l-4 border-green-500">
              {success}
            </div>
          )}
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-xs rounded border-l-4 border-red-500">
              {error}
            </div>
          )}

          <form onSubmit={handleCreateInvoice} className="space-y-4 font-sans" id="create-invoice-form">
            <div>
              <label htmlFor="inv-patient" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Patient Profile</label>
              <select
                id="inv-patient"
                value={selectedPatId}
                onChange={(e) => setSelectedPatId(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
              >
                {patients.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Age: {p.age}, Blood: {p.bloodGroup})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-200">
              <div>
                <label htmlFor="inv-fee" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Consultation Fee ($)</label>
                <input
                  id="inv-fee"
                  type="number"
                  required
                  min="0"
                  value={consultFee}
                  onChange={(e) => setConsultFee(e.target.value)}
                  className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                />
              </div>

              <div>
                <label htmlFor="inv-lab" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Laboratory Charges ($)</label>
                <input
                  id="inv-lab"
                  type="number"
                  min="0"
                  value={labCharges}
                  onChange={(e) => setLabCharges(e.target.value)}
                  className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                />
              </div>

              <div>
                <label htmlFor="inv-med" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Pharmacy Charges ($)</label>
                <input
                  id="inv-med"
                  type="number"
                  min="0"
                  value={medCharges}
                  onChange={(e) => setMedCharges(e.target.value)}
                  className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                />
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 mt-4 text-xs">
              <div className="flex justify-between items-center text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <span>Calculated Grand Total</span>
                <span className="text-sm font-bold text-blue-700 font-mono">${calculatedTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              id="btn-invoice-submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-lg text-xs transition-all cursor-pointer uppercase tracking-wider"
            >
              Generate Bill Statement
            </button>
          </form>
        </div>

        {/* Invoice Statement List */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col h-full space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
            {/* Filter buttons */}
            <div className="flex bg-slate-100 p-1 rounded-lg text-[10px] uppercase font-bold tracking-wider">
              {(['All', 'Paid', 'Unpaid'] as const).map(tab => (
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
                placeholder="Search patient or invoice..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs w-full max-w-[200px]"
                id="search-billing-input"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-left font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Patient Name</th>
                  <th className="py-3 px-4">Charges</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-600 text-xs">
                {filteredInvoices.map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-500">{inv.invoiceNumber}</td>
                    <td className="py-3 px-4 font-bold text-slate-800">{inv.patientName}</td>
                    <td className="py-3 px-4 text-[10px] text-slate-500 leading-normal">
                      <div>Consult: ${inv.consultationFee}</div>
                      {inv.labCharges > 0 && <div>Lab: ${inv.labCharges}</div>}
                      {inv.medicineCharges > 0 && <div>Meds: ${inv.medicineCharges}</div>}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 font-mono">${inv.totalAmount.toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        inv.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 flex items-center justify-center gap-2">
                      <button
                        onClick={() => setSelectedInvoice(inv)}
                        className="text-blue-600 hover:text-blue-800 p-1 border border-blue-200 rounded bg-blue-50 hover:bg-blue-100/40 transition-colors"
                        title="View Detailed Invoice Receipt"
                      >
                        <Eye size={14} />
                      </button>
                      {inv.status === 'Unpaid' && (
                        <button
                          onClick={() => handleMarkAsPaid(inv.id)}
                          className="text-green-600 hover:text-green-800 p-1 border border-green-200 rounded bg-green-50 hover:bg-green-100/40 transition-colors"
                          title="Record Cash Payment"
                        >
                          <Check size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredInvoices.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400 font-medium">No matching statements logged.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Detailed Invoice Receipt Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-xl max-w-lg w-full shadow-lg overflow-hidden border border-slate-200 font-sans"
          >
            {/* Ticket Header */}
            <div className="bg-slate-950 text-white p-6 flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-blue-400 uppercase">Invoice Receipt</span>
                <h4 className="text-lg font-bold font-mono mt-1">{selectedInvoice.invoiceNumber}</h4>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold block text-slate-400 uppercase tracking-wider">Issued On</span>
                <span className="text-xs font-bold block font-mono mt-0.5">{selectedInvoice.date}</span>
              </div>
            </div>

            {/* Receipt Body */}
            <div className="p-6 space-y-6">
              
              {/* Patient details */}
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 block font-bold uppercase tracking-wider text-[10px]">Billed Patient</span>
                  <span className="font-bold text-slate-800 text-sm block mt-0.5">{selectedInvoice.patientName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold uppercase tracking-wider text-[10px]">Payment Status</span>
                  <span className={`inline-block px-2.5 py-0.5 rounded font-bold mt-1 text-[10px] uppercase tracking-wider ${
                    selectedInvoice.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {selectedInvoice.status}
                  </span>
                </div>
              </div>

              {/* Items Breakdown */}
              <div className="space-y-4">
                <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Services Rendered</h5>
                <div className="divide-y divide-slate-200 text-xs">
                  <div className="flex justify-between py-2 text-slate-600">
                    <span>Clinical Specialist Consultation</span>
                    <span className="font-mono font-bold text-slate-900">${selectedInvoice.consultationFee.toFixed(2)}</span>
                  </div>
                  {selectedInvoice.labCharges > 0 && (
                    <div className="flex justify-between py-2 text-slate-600">
                      <span>Diagnostic Laboratory Testing</span>
                      <span className="font-mono font-bold text-slate-900">${selectedInvoice.labCharges.toFixed(2)}</span>
                    </div>
                  )}
                  {selectedInvoice.medicineCharges > 0 && (
                    <div className="flex justify-between py-2 text-slate-600">
                      <span>Prescribed Pharmacy Medication</span>
                      <span className="font-mono font-bold text-slate-900">${selectedInvoice.medicineCharges.toFixed(2)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Summary Total */}
              <div className="bg-slate-50 p-4 rounded-lg flex justify-between items-center border border-slate-200">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">Grand Total Billed</span>
                <span className="text-lg font-bold font-mono text-blue-700">${selectedInvoice.totalAmount.toFixed(2)}</span>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 pt-4 border-t border-slate-200">
                <button
                  onClick={() => setSelectedInvoice(null)}
                  className="flex-1 py-2 px-4 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                >
                  Close Receipt
                </button>
                {selectedInvoice.status === 'Unpaid' && (
                  <button
                    onClick={() => handleMarkAsPaid(selectedInvoice.id)}
                    className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Mark as Paid
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
