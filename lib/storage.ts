import { User, TimeEntry, WorkSchedule, AdjustmentRequest, CompanySettings, PunchType } from './types';

const STORAGE_KEYS = {
  USERS: 'pontopro_users',
  SCHEDULES: 'pontopro_schedules',
  ENTRIES: 'pontopro_entries',
  ADJUSTMENTS: 'pontopro_adjustments',
  CURRENT_USER: 'pontopro_current_user',
  SETTINGS: 'pontopro_settings',
};

// Initial Data
const DEFAULT_SCHEDULE: WorkSchedule = {
  id: 'default',
  name: 'Comercial Padrão',
  entryTime: '08:00',
  exitTime: '18:00',
  breakDuration: 60,
  tolerance: 15,
  workDays: [1, 2, 3, 4, 5],
};

const DEFAULT_SETTINGS: CompanySettings = {
  companyName: 'PontoPro Tecnologia Ltda',
  cnpj: '12.345.678/0001-90',
  email: 'contato@pontopro.com.br',
  phone: '(11) 3333-4444',
  address: 'Av. Paulista, 1000 - São Paulo, SP',
  requireLocation: true,
  requirePhoto: false,
  allowMobilePunch: true,
  notifyDelays: true,
  notifyAdjustments: true,
  defaultToleranceMinutes: 15,
};

const ADMIN_USER: User = {
  id: 'admin-1',
  name: 'Administrador Sistema',
  cpf: '000.000.000-00',
  email: 'admin@pontopro.com',
  phone: '(11) 99999-9999',
  role: 'admin',
  position: 'Gestor',
  department: 'RH',
  registrationNumber: 'ADM001',
  admissionDate: '2024-01-01',
  status: 'active',
  password: 'admin',
  workScheduleId: 'default',
};

export const storage = {
  init: () => {
    if (typeof window === 'undefined') return;
    
    if (!localStorage.getItem(STORAGE_KEYS.SCHEDULES)) {
      localStorage.setItem(STORAGE_KEYS.SCHEDULES, JSON.stringify([DEFAULT_SCHEDULE]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([ADMIN_USER]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ENTRIES)) {
      localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ADJUSTMENTS)) {
      localStorage.setItem(STORAGE_KEYS.ADJUSTMENTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }
  },

  // Settings
  getSettings: (): CompanySettings => {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : DEFAULT_SETTINGS;
  },
  saveSettings: (settings: CompanySettings) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  // Users
  getUsers: (): User[] => {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },
  saveUser: (user: User) => {
    const users = storage.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index >= 0) {
      users[index] = user;
    } else {
      users.push(user);
    }
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },
  deleteUser: (id: string) => {
    const users = storage.getUsers().filter(u => u.id !== id);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  // Schedules
  getSchedules: (): WorkSchedule[] => {
    const data = localStorage.getItem(STORAGE_KEYS.SCHEDULES);
    return data ? JSON.parse(data) : [];
  },
  saveSchedule: (schedule: WorkSchedule) => {
    const schedules = storage.getSchedules();
    const index = schedules.findIndex(s => s.id === schedule.id);
    if (index >= 0) {
      schedules[index] = schedule;
    } else {
      schedules.push(schedule);
    }
    localStorage.setItem(STORAGE_KEYS.SCHEDULES, JSON.stringify(schedules));
  },
  deleteSchedule: (id: string) => {
    const schedules = storage.getSchedules().filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.SCHEDULES, JSON.stringify(schedules));
  },

  // Entries
  getEntries: (): TimeEntry[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ENTRIES);
    return data ? JSON.parse(data) : [];
  },
  addEntry: (entry: TimeEntry) => {
    const entries = storage.getEntries();
    entries.push(entry);
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
  },
  updateEntry: (entry: TimeEntry) => {
    const entries = storage.getEntries();
    const index = entries.findIndex(e => e.id === entry.id);
    if (index >= 0) {
      entries[index] = entry;
      localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
    }
  },

  // Adjustments
  getAdjustments: (): AdjustmentRequest[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ADJUSTMENTS);
    return data ? JSON.parse(data) : [];
  },
  addAdjustment: (request: AdjustmentRequest) => {
    const adjustments = storage.getAdjustments();
    adjustments.push(request);
    localStorage.setItem(STORAGE_KEYS.ADJUSTMENTS, JSON.stringify(adjustments));
  },
  updateAdjustment: (request: AdjustmentRequest) => {
    const adjustments = storage.getAdjustments();
    const index = adjustments.findIndex(a => a.id === request.id);
    if (index >= 0) {
      adjustments[index] = request;
      localStorage.setItem(STORAGE_KEYS.ADJUSTMENTS, JSON.stringify(adjustments));
    }
  },

  // Auth
  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },
  setCurrentUser: (user: User | null) => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }
};
