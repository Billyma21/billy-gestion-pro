
export interface Location {
  id: string;
  name: string;
  address?: string;
}

export interface Appointment {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  duration: number; // minutes
  locationId: string;
  notes: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export type ViewState = 'dashboard' | 'calendar' | 'todos' | 'export' | 'settings';

export const COPYRIGHT_TEXT = "© Bilal Maayoud - bilal.maayoud@live.fr - Tous droits réservés. Reproduction interdite.";
