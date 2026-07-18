/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { mockFirebase } from '../mockFirebase';
import { Medicine } from '../types';
import { 
  Plus, Search, ShoppingBag, Trash2, ArrowUpRight, 
  AlertTriangle, Check, RefreshCw, Layers, Edit2, ShieldCheck
} from 'lucide-react';
import { motion } from 'motion/react';

export default function PharmacyManager() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filter, setFilter] = useState<'All' | 'Low' | 'Out'>('All');

  // New drug input state
  const [name, setName] = useState<string>('');
  const [stock, setStock] = useState<string>('100');
  const [unit, setUnit] = useState<string>('Tablets');
  const [price, setPrice] = useState<string>('0.25');
  const [category, setCategory] = useState<string>('Analgesic');

  const [success, setSuccess] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Editing stock state
  const [editingMedId, setEditingMedId] = useState<string | null>(null);
  const [editStockVal, setEditStockVal] = useState<string>('');

  const reloadData = () => {
    setMedicines(mockFirebase.firestore.getPharmacy());
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    if (!name.trim()) {
      setError('Medicine name is required.');
      return;
    }

    try {
      mockFirebase.firestore.addMedicine({
        name,
        stock: parseInt(stock, 10) || 0,
        unit,
        price: parseFloat(price) || 0.1,
        category
      });

      setSuccess(`Medication ${name} logged into pharmacy catalogs successfully!`);
      setName('');
      setStock('100');
      setPrice('0.25');
      
      reloadData();
    } catch (err: any) {
      setError(err.message || 'Adding drug failed.');
    }
  };

  const handleDeleteMed = (id: string, drugName: string) => {
    if (confirm(`Remove ${drugName} from hospital pharmacy logs?`)) {
      mockFirebase.firestore.deleteMedicine(id);
      reloadData();
    }
  };

  const handleUpdateStock = (id: string, newStock: number) => {
    mockFirebase.firestore.updateMedicineStock(id, newStock);
    reloadData();
    setEditingMedId(null);
  };

  // Stock status checks
  const totalMeds = medicines.length;
  const lowStockMeds = medicines.filter(m => m.stock > 0 && m.stock <= 15).length;
  const outOfStockMeds = medicines.filter(m => m.stock === 0).length;

  const filteredMeds = medicines.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          m.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filter === 'Low') return matchesSearch && m.stock > 0 && m.stock <= 15;
    if (filter === 'Out') return matchesSearch && m.stock === 0;
    return matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fadeIn" id="pharmacy-manager">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight flex items-center gap-2">
            <ShoppingBag className="text-blue-600" />
            Hospital Pharmacy Dispensing
          </h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
            Monitor active drug stock, register medications, and manage dosage inventory.
          </p>
        </div>
      </div>

      {/* Top metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Total Cataloged Drugs</span>
            <span className="text-2xl font-extrabold text-slate-950 block mt-1">{totalMeds}</span>
          </div>
          <div className="h-10 w-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
            <Layers size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Low Stock Alert (≤ 15)</span>
            <span className="text-2xl font-extrabold text-amber-600 block mt-1">{lowStockMeds}</span>
          </div>
          <div className="h-10 w-10 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
            <AlertTriangle size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Out of Stock Alert (0)</span>
            <span className="text-2xl font-extrabold text-red-600 block mt-1">{outOfStockMeds}</span>
          </div>
          <div className="h-10 w-10 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center text-red-600">
            <AlertTriangle size={20} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Add Drug Form */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-xs h-fit">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
            <Plus size={16} className="text-blue-600" />
            Log New Medication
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

          <form onSubmit={handleAddMedicine} className="space-y-4 font-sans" id="add-medicine-form">
            <div>
              <label htmlFor="med-name" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Medicine Name</label>
              <input
                id="med-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs text-slate-800"
                placeholder="e.g. Metformin 500mg"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="med-stock" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Initial Stock</label>
                <input
                  id="med-stock"
                  type="number"
                  required
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs text-slate-800"
                />
              </div>

              <div>
                <label htmlFor="med-unit" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Dispensing Unit</label>
                <select
                  id="med-unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white text-slate-800"
                >
                  {['Tablets', 'Capsules', 'Syrup (ml)', 'Injections', 'Ointment (g)'].map(u => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="med-price" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Unit Price ($)</label>
                <input
                  id="med-price"
                  type="number"
                  required
                  step="0.01"
                  min="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-mono text-slate-800"
                />
              </div>

              <div>
                <label htmlFor="med-cat" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Drug Category</label>
                <select
                  id="med-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white text-slate-800"
                >
                  {['Analgesic', 'Antibiotic', 'Cardiovascular', 'Antihistamine', 'Antidiabetic', 'Anti-inflammatory'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              id="btn-add-med-submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer uppercase tracking-wider"
            >
              Add to Dispensary
            </button>
          </form>
        </div>

        {/* Drug Inventories List */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col h-full space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
            {/* Filter buttons */}
            <div className="flex bg-slate-100 p-1 rounded-lg text-[10px] uppercase font-bold tracking-wider">
              {[
                { id: 'All', label: 'All Stocks' },
                { id: 'Low', label: 'Low Stock' },
                { id: 'Out', label: 'Out of Stock' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id as any)}
                  className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
                    filter === tab.id ? 'bg-white text-blue-700 font-extrabold shadow-xs' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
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
                placeholder="Search medication name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs w-full max-w-[200px]"
                id="search-pharmacy-input"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-left font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4">Drug Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Unit Price</th>
                  <th className="py-3 px-4">Stock Level</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-600 text-xs">
                {filteredMeds.map(med => (
                  <tr key={med.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-bold text-slate-800">{med.name}</td>
                    <td className="py-3 px-4">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                        {med.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-700">${med.price.toFixed(2)}</td>
                    <td className="py-3 px-4">
                      {editingMedId === med.id ? (
                        <div className="flex items-center gap-1.5 animate-fadeIn">
                          <input
                            type="number"
                            value={editStockVal}
                            onChange={(e) => setEditStockVal(e.target.value)}
                            className="w-16 px-1.5 py-1 border border-slate-200 rounded text-center text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                          />
                          <button
                            onClick={() => handleUpdateStock(med.id, parseInt(editStockVal, 10) || 0)}
                            className="p-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors cursor-pointer"
                            title="Confirm Stock Update"
                          >
                            <Check size={12} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            med.stock === 0 ? 'bg-red-100 text-red-800' :
                            med.stock <= 15 ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {med.stock} {med.unit}
                          </span>
                          <button
                            onClick={() => { setEditingMedId(med.id); setEditStockVal(String(med.stock)); }}
                            className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                            title="Quick Adjust Stock"
                          >
                            <Edit2 size={12} />
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleDeleteMed(med.id, med.name)}
                        className="text-red-500 hover:text-red-700 p-1 transition-colors cursor-pointer"
                        title="Delete Medication"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredMeds.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400 font-medium">No matching drug inventories recorded.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
