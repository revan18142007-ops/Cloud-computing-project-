/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AppUser,
  PatientProfile,
  DoctorProfile,
  Appointment,
  Invoice,
  Medicine,
  LabTest,
  UserRole
} from './types';

// Helper to load/save to localStorage
const getStorageItem = <T>(key: string, defaultValue: T): T => {
  const stored = localStorage.getItem(key);
  if (stored) {
    try {
      return JSON.parse(stored) as T;
    } catch {
      return defaultValue;
    }
  }
  return defaultValue;
};

const setStorageItem = <T>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Initial mock data
const INITIAL_USERS: AppUser[] = [
  {
    id: 'admin-1',
    name: 'Sarah Mitchell (Director)',
    email: 'admin@hospital.com',
    phone: '555-0100',
    role: 'admin',
    createdAt: '2026-01-10T08:00:00Z'
  },
  {
    id: 'doctor-smith',
    name: 'Dr. Arthur Smith',
    email: 'smith@hospital.com',
    phone: '555-0101',
    role: 'doctor',
    createdAt: '2026-01-12T09:00:00Z'
  },
  {
    id: 'doctor-jones',
    name: 'Dr. Emily Jones',
    email: 'jones@hospital.com',
    phone: '555-0102',
    role: 'doctor',
    createdAt: '2026-01-14T10:00:00Z'
  },
  {
    id: 'patient-john',
    name: 'John Doe',
    email: 'john@gmail.com',
    phone: '555-0200',
    role: 'patient',
    createdAt: '2026-02-01T11:00:00Z'
  },
  {
    id: 'patient-jane',
    name: 'Jane Smith',
    email: 'jane@gmail.com',
    phone: '555-0201',
    role: 'patient',
    createdAt: '2026-02-05T12:00:00Z'
  }
];

const INITIAL_DOCTORS: DoctorProfile[] = [
  {
    id: 'doctor-smith',
    name: 'Dr. Arthur Smith',
    email: 'smith@hospital.com',
    phone: '555-0101',
    department: 'Cardiology',
    schedule: 'Mon-Wed, 9:00 AM - 4:00 PM'
  },
  {
    id: 'doctor-jones',
    name: 'Dr. Emily Jones',
    email: 'jones@hospital.com',
    phone: '555-0102',
    department: 'Pediatrics',
    schedule: 'Tue-Fri, 10:00 AM - 5:00 PM'
  }
];

const INITIAL_PATIENTS: PatientProfile[] = [
  {
    id: 'patient-john',
    name: 'John Doe',
    email: 'john@gmail.com',
    phone: '555-0200',
    age: 42,
    bloodGroup: 'A+',
    medicalHistory: [
      'Hypertension diagnosed in 2024. Responding well to Lisinopril.',
      'Slight seasonal allergies.'
    ]
  },
  {
    id: 'patient-jane',
    name: 'Jane Smith',
    email: 'jane@gmail.com',
    phone: '555-0201',
    age: 29,
    bloodGroup: 'O-',
    medicalHistory: [
      'Post-natal checkup completed successfully (Feb 2025).',
      'No major chronic illnesses.'
    ]
  }
];

const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-1',
    patientId: 'patient-john',
    patientName: 'John Doe',
    doctorId: 'doctor-smith',
    doctorName: 'Dr. Arthur Smith',
    department: 'Cardiology',
    date: '2026-07-20',
    time: '10:30 AM',
    status: 'Approved',
    notes: 'Routine cardiovascular checkup and prescription refill review.'
  },
  {
    id: 'apt-2',
    patientId: 'patient-jane',
    patientName: 'Jane Smith',
    doctorId: 'doctor-jones',
    doctorName: 'Dr. Emily Jones',
    department: 'Pediatrics',
    date: '2026-07-22',
    time: '02:00 PM',
    status: 'Pending',
    notes: 'Inquiry regarding child wellness vaccination timeline.'
  },
  {
    id: 'apt-3',
    patientId: 'patient-john',
    patientName: 'John Doe',
    doctorId: 'doctor-jones',
    doctorName: 'Dr. Emily Jones',
    department: 'Pediatrics',
    date: '2026-07-15',
    time: '11:00 AM',
    status: 'Completed',
    notes: 'Consultation about generic pediatric cough syrup dosages.'
  }
];

const INITIAL_BILLING: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2026-001',
    patientId: 'patient-john',
    patientName: 'John Doe',
    consultationFee: 150,
    labCharges: 80,
    medicineCharges: 45,
    totalAmount: 275,
    status: 'Paid',
    date: '2026-07-15'
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-2026-002',
    patientId: 'patient-jane',
    patientName: 'Jane Smith',
    consultationFee: 120,
    labCharges: 0,
    medicineCharges: 15,
    totalAmount: 135,
    status: 'Unpaid',
    date: '2026-07-18'
  }
];

const INITIAL_PHARMACY: Medicine[] = [
  {
    id: 'med-1',
    name: 'Lisinopril 10mg',
    stock: 120,
    unit: 'Tablets',
    price: 0.35,
    category: 'Cardiovascular'
  },
  {
    id: 'med-2',
    name: 'Amoxicillin 500mg',
    stock: 85,
    unit: 'Capsules',
    price: 0.50,
    category: 'Antibiotic'
  },
  {
    id: 'med-3',
    name: 'Paracetamol 500mg',
    stock: 12, // Low stock!
    unit: 'Tablets',
    price: 0.10,
    category: 'Analgesic'
  },
  {
    id: 'med-4',
    name: 'Ibuprofen 400mg',
    stock: 200,
    unit: 'Tablets',
    price: 0.15,
    category: 'Anti-inflammatory'
  },
  {
    id: 'med-5',
    name: 'Cetirizine 10mg',
    stock: 0, // Out of stock!
    unit: 'Tablets',
    price: 0.25,
    category: 'Antihistamine'
  }
];

const INITIAL_LABORATORY: LabTest[] = [
  {
    id: 'lab-1',
    testName: 'Complete Blood Count (CBC)',
    patientId: 'patient-john',
    patientName: 'John Doe',
    status: 'Completed',
    date: '2026-07-15',
    resultSummary: 'Hemoglobin: 14.5 g/dL (Normal), WBC: 6.8 x10^3/uL (Normal), Platelets: 250 x10^3/uL (Normal).',
    reportName: 'cbc_report_john_doe.pdf',
    reportContent: 'CLOUD LABORATORY SERVICES\nPatient Name: John Doe\nTest: CBC (Complete Blood Count)\nStatus: Normal reference ranges met. General cell count profiles are excellent.'
  },
  {
    id: 'lab-2',
    testName: 'Lipid Panel',
    patientId: 'patient-john',
    patientName: 'John Doe',
    status: 'Pending',
    date: '2026-07-18'
  }
];

// Mock database wrapper mimicking firestore and auth
export const mockFirebase = {
  // Auth simulation
  auth: {
    login: (email: string, password: string): AppUser => {
      // Find user
      const users = getStorageItem<AppUser[]>('hms_users', INITIAL_USERS);
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (!user) {
        throw new Error('No user found with this email address.');
      }
      
      // We accept password 'admin123' for admin, 'doctor123' for smith/jones, 'patient123' for others, or any password >= 6 chars for testing
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }
      
      if (user.role === 'admin' && password !== 'admin123') {
        // Allow fallback password for quick testing
        if (password !== 'password' && password !== 'admin123') {
          throw new Error('Incorrect password for Administrator (hint: use admin123).');
        }
      }
      
      if (user.role === 'doctor' && password !== 'doctor123' && password !== 'password') {
        throw new Error('Incorrect password for Doctor (hint: use doctor123).');
      }

      setStorageItem<AppUser>('hms_current_user', user);
      return user;
    },

    register: (name: string, email: string, phone: string, role: UserRole, extraFields: { age?: number; bloodGroup?: string; department?: string; schedule?: string }): AppUser => {
      const users = getStorageItem<AppUser[]>('hms_users', INITIAL_USERS);
      
      // Check if email already registered
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('Email address is already in use by another account.');
      }

      const newUserId = `${role}-${Date.now()}`;
      const newUser: AppUser = {
        id: newUserId,
        name,
        email,
        phone,
        role,
        createdAt: new Date().toISOString()
      };

      // Add to main user table
      users.push(newUser);
      setStorageItem<AppUser[]>('hms_users', users);

      // Create role-specific profiles
      if (role === 'patient') {
        const patients = getStorageItem<PatientProfile[]>('hms_patients', INITIAL_PATIENTS);
        const newPatient: PatientProfile = {
          id: newUserId,
          name,
          email,
          phone,
          age: extraFields.age || 30,
          bloodGroup: extraFields.bloodGroup || 'O+',
          medicalHistory: ['Account registered on ' + new Date().toLocaleDateString()]
        };
        patients.push(newPatient);
        setStorageItem<PatientProfile[]>('hms_patients', patients);
      } else if (role === 'doctor') {
        const doctors = getStorageItem<DoctorProfile[]>('hms_doctors', INITIAL_DOCTORS);
        const newDoctor: DoctorProfile = {
          id: newUserId,
          name,
          email,
          phone,
          department: extraFields.department || 'General Medicine',
          schedule: extraFields.schedule || 'Mon-Fri, 9:00 AM - 5:00 PM'
        };
        doctors.push(newDoctor);
        setStorageItem<DoctorProfile[]>('hms_doctors', doctors);
      }

      // Automatically log in
      setStorageItem<AppUser>('hms_current_user', newUser);
      return newUser;
    },

    getCurrentUser: (): AppUser | null => {
      return getStorageItem<AppUser | null>('hms_current_user', null);
    },

    logout: (): void => {
      localStorage.removeItem('hms_current_user');
    }
  },

  // Firestore simulation
  firestore: {
    // USERS / DOCTORS / PATIENTS
    getUsers: (): AppUser[] => getStorageItem<AppUser[]>('hms_users', INITIAL_USERS),
    
    getDoctors: (): DoctorProfile[] => getStorageItem<DoctorProfile[]>('hms_doctors', INITIAL_DOCTORS),
    
    addDoctor: (doc: Omit<DoctorProfile, 'id'>): DoctorProfile => {
      const doctors = getStorageItem<DoctorProfile[]>('hms_doctors', INITIAL_DOCTORS);
      const users = getStorageItem<AppUser[]>('hms_users', INITIAL_USERS);
      
      const newId = `doctor-${Date.now()}`;
      
      // 1. Add doctor profile
      const newDoctor: DoctorProfile = { id: newId, ...doc };
      doctors.push(newDoctor);
      setStorageItem<DoctorProfile[]>('hms_doctors', doctors);
      
      // 2. Add auth-linked user
      const newUser: AppUser = {
        id: newId,
        name: doc.name,
        email: doc.email,
        phone: doc.phone,
        role: 'doctor',
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      setStorageItem<AppUser[]>('hms_users', users);
      
      return newDoctor;
    },

    getPatients: (): PatientProfile[] => getStorageItem<PatientProfile[]>('hms_patients', INITIAL_PATIENTS),
    
    addPatient: (pat: Omit<PatientProfile, 'id' | 'medicalHistory'>): PatientProfile => {
      const patients = getStorageItem<PatientProfile[]>('hms_patients', INITIAL_PATIENTS);
      const users = getStorageItem<AppUser[]>('hms_users', INITIAL_USERS);
      
      const newId = `patient-${Date.now()}`;
      
      // 1. Add patient profile
      const newPatient: PatientProfile = {
        id: newId,
        ...pat,
        medicalHistory: ['Patient registered by staff on ' + new Date().toLocaleDateString()]
      };
      patients.push(newPatient);
      setStorageItem<PatientProfile[]>('hms_patients', patients);
      
      // 2. Add auth-linked user
      const newUser: AppUser = {
        id: newId,
        name: pat.name,
        email: pat.email,
        phone: pat.phone,
        role: 'patient',
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      setStorageItem<AppUser[]>('hms_users', users);
      
      return newPatient;
    },

    deleteUser: (id: string): void => {
      // Delete from main users
      const users = getStorageItem<AppUser[]>('hms_users', INITIAL_USERS);
      const updatedUsers = users.filter(u => u.id !== id);
      setStorageItem<AppUser[]>('hms_users', updatedUsers);

      // Delete from doctor/patient profiles if applicable
      const doctors = getStorageItem<DoctorProfile[]>('hms_doctors', INITIAL_DOCTORS);
      setStorageItem<DoctorProfile[]>('hms_doctors', doctors.filter(d => d.id !== id));

      const patients = getStorageItem<PatientProfile[]>('hms_patients', INITIAL_PATIENTS);
      setStorageItem<PatientProfile[]>('hms_patients', patients.filter(p => p.id !== id));

      // Clean up appointments
      const appointments = getStorageItem<Appointment[]>('hms_appointments', INITIAL_APPOINTMENTS);
      setStorageItem<Appointment[]>('hms_appointments', appointments.filter(a => a.patientId !== id && a.doctorId !== id));
    },

    updatePatientHistory: (patientId: string, entry: string): void => {
      const patients = getStorageItem<PatientProfile[]>('hms_patients', INITIAL_PATIENTS);
      const pIdx = patients.findIndex(p => p.id === patientId);
      if (pIdx !== -1) {
        patients[pIdx].medicalHistory = [
          entry,
          ...patients[pIdx].medicalHistory
        ];
        setStorageItem<PatientProfile[]>('hms_patients', patients);
      }
    },

    // APPOINTMENTS
    getAppointments: (): Appointment[] => getStorageItem<Appointment[]>('hms_appointments', INITIAL_APPOINTMENTS),
    
    bookAppointment: (apt: Omit<Appointment, 'id' | 'status'>): Appointment => {
      const appointments = getStorageItem<Appointment[]>('hms_appointments', INITIAL_APPOINTMENTS);
      const newApt: Appointment = {
        id: `apt-${Date.now()}`,
        status: 'Pending',
        ...apt
      };
      appointments.push(newApt);
      setStorageItem<Appointment[]>('hms_appointments', appointments);
      return newApt;
    },

    updateAppointmentStatus: (id: string, status: Appointment['status']): void => {
      const appointments = getStorageItem<Appointment[]>('hms_appointments', INITIAL_APPOINTMENTS);
      const index = appointments.findIndex(a => a.id === id);
      if (index !== -1) {
        appointments[index].status = status;
        setStorageItem<Appointment[]>('hms_appointments', appointments);
      }
    },

    // BILLING
    getBilling: (): Invoice[] => getStorageItem<Invoice[]>('hms_billing', INITIAL_BILLING),
    
    createInvoice: (inv: Omit<Invoice, 'id' | 'invoiceNumber' | 'date'>): Invoice => {
      const billing = getStorageItem<Invoice[]>('hms_billing', INITIAL_BILLING);
      const invoiceNumber = `INV-${new Date().getFullYear()}-${String(billing.length + 1).padStart(3, '0')}`;
      const newInvoice: Invoice = {
        id: `inv-${Date.now()}`,
        invoiceNumber,
        date: new Date().toISOString().split('T')[0],
        ...inv
      };
      billing.push(newInvoice);
      setStorageItem<Invoice[]>('hms_billing', billing);
      return newInvoice;
    },

    payInvoice: (id: string): void => {
      const billing = getStorageItem<Invoice[]>('hms_billing', INITIAL_BILLING);
      const index = billing.findIndex(b => b.id === id);
      if (index !== -1) {
        billing[index].status = 'Paid';
        setStorageItem<Invoice[]>('hms_billing', billing);
      }
    },

    // PHARMACY
    getPharmacy: (): Medicine[] => getStorageItem<Medicine[]>('hms_pharmacy', INITIAL_PHARMACY),
    
    addMedicine: (med: Omit<Medicine, 'id'>): Medicine => {
      const pharmacy = getStorageItem<Medicine[]>('hms_pharmacy', INITIAL_PHARMACY);
      const newMed: Medicine = {
        id: `med-${Date.now()}`,
        ...med
      };
      pharmacy.push(newMed);
      setStorageItem<Medicine[]>('hms_pharmacy', pharmacy);
      return newMed;
    },

    updateMedicineStock: (id: string, amount: number): void => {
      const pharmacy = getStorageItem<Medicine[]>('hms_pharmacy', INITIAL_PHARMACY);
      const index = pharmacy.findIndex(m => m.id === id);
      if (index !== -1) {
        pharmacy[index].stock = amount;
        setStorageItem<Medicine[]>('hms_pharmacy', pharmacy);
      }
    },

    deleteMedicine: (id: string): void => {
      const pharmacy = getStorageItem<Medicine[]>('hms_pharmacy', INITIAL_PHARMACY);
      setStorageItem<Medicine[]>('hms_pharmacy', pharmacy.filter(m => m.id !== id));
    },

    // LABORATORY
    getLaboratory: (): LabTest[] => getStorageItem<LabTest[]>('hms_laboratory', INITIAL_LABORATORY),
    
    addLabTest: (test: Omit<LabTest, 'id' | 'status' | 'date'>): LabTest => {
      const laboratory = getStorageItem<LabTest[]>('hms_laboratory', INITIAL_LABORATORY);
      const newTest: LabTest = {
        id: `lab-${Date.now()}`,
        status: 'Pending',
        date: new Date().toISOString().split('T')[0],
        ...test
      };
      laboratory.push(newTest);
      setStorageItem<LabTest[]>('hms_laboratory', laboratory);
      return newTest;
    },

    updateLabReport: (id: string, summary: string, reportName: string, reportContent: string): void => {
      const laboratory = getStorageItem<LabTest[]>('hms_laboratory', INITIAL_LABORATORY);
      const index = laboratory.findIndex(l => l.id === id);
      if (index !== -1) {
        laboratory[index].status = 'Completed';
        laboratory[index].resultSummary = summary;
        laboratory[index].reportName = reportName;
        laboratory[index].reportContent = reportContent;
        setStorageItem<LabTest[]>('hms_laboratory', laboratory);
      }
    }
  }
};
