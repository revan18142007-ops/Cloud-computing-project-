/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'doctor' | 'patient';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
}

export interface PatientProfile {
  id: string; // matches user ID
  name: string;
  email: string;
  phone: string;
  age: number;
  bloodGroup: string;
  medicalHistory: string[];
}

export interface DoctorProfile {
  id: string; // matches user ID
  name: string;
  email: string;
  phone: string;
  department: string;
  schedule: string; // e.g. "Mon-Fri, 9:00 AM - 5:00 PM"
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  department: string;
  date: string;
  time: string;
  status: 'Pending' | 'Approved' | 'Completed' | 'Cancelled';
  notes?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName: string;
  consultationFee: number;
  labCharges: number;
  medicineCharges: number;
  totalAmount: number;
  status: 'Unpaid' | 'Paid';
  date: string;
}

export interface Medicine {
  id: string;
  name: string;
  stock: number;
  unit: string; // e.g., "Tablets", "Syrup (ml)"
  price: number;
  category: string;
}

export interface LabTest {
  id: string;
  testName: string;
  patientId: string;
  patientName: string;
  status: 'Pending' | 'Completed';
  date: string;
  resultSummary?: string;
  reportName?: string; // Simulated file upload name
  reportContent?: string; // Mock contents
}
