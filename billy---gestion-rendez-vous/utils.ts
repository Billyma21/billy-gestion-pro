
import { Appointment, Location } from './types';

export const generateId = () => Math.random().toString(36).substr(2, 9);

export const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const getMonthName = (date: Date) => {
  return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
};

export const getDaysInMonth = (year: number, month: number) => {
  const date = new Date(year, month, 1);
  const days = [];
  while (date.getMonth() === month) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
};

export const exportToCSV = (appointments: Appointment[], locations: Location[]) => {
  const headers = ['ID', 'Date', 'Heure', 'Client', 'Email', 'Téléphone', 'Lieu', 'Statut', 'Notes', 'Créé le'];
  
  const rows = appointments.map(appt => {
    const loc = locations.find(l => l.id === appt.locationId)?.name || 'Inconnu';
    return [
      appt.id,
      appt.date,
      appt.time,
      `"${appt.clientName}"`,
      appt.clientEmail,
      appt.clientPhone,
      `"${loc}"`,
      appt.status,
      `"${appt.notes.replace(/"/g, '""')}"`,
      appt.createdAt
    ].join(',');
  });

  const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(','), ...rows].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `billy_export_complet_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
