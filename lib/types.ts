export type UserRole = 'admin' | 'employee';

export interface User {
  id: string;
  name: string;
  cpf: string;
  email: string;
  phone: string;
  role: UserRole;
  position: string;
  department: string;
  registrationNumber: string;
  admissionDate: string;
  salary?: number;
  status: 'active' | 'inactive';
  password?: string;
  photo?: string;
  workScheduleId: string;
}

export interface WorkSchedule {
  id: string;
  name: string;
  entryTime: string; // HH:mm
  exitTime: string; // HH:mm
  breakDuration: number; // minutes
  tolerance: number; // minutes
  workDays: number[]; // 0-6 (Sunday-Saturday)
}

export type PunchType = 'entry' | 'break_start' | 'break_end' | 'exit';

export interface TimeEntry {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  type: PunchType;
  timestamp: string; // ISO string
  location?: {
    latitude: number;
    longitude: number;
  };
  photo?: string;
  isAdjustment?: boolean;
  adjustedBy?: string;
  adjustmentReason?: string;
}

export interface AdjustmentRequest {
  id: string;
  userId: string;
  entryId?: string; // If editing existing
  date: string;
  type: PunchType;
  newTime: string; // HH:mm
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedBy?: string;
  reviewDate?: string;
  reviewComment?: string;
}

export interface DailySummary {
  date: string;
  userId: string;
  punches: TimeEntry[];
  totalWorkMinutes: number;
  totalBreakMinutes: number;
  extraMinutes: number;
  delayMinutes: number;
  status: 'complete' | 'incomplete' | 'absent' | 'pending';
}

export interface CompanySettings {
  companyName: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  requireLocation: boolean;
  requirePhoto: boolean;
  allowMobilePunch: boolean;
  notifyDelays: boolean;
  notifyAdjustments: boolean;
  defaultToleranceMinutes: number;
}
