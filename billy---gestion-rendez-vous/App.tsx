import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Calendar as CalendarIcon, 
  CheckSquare, 
  FileText, 
  Settings, 
  Plus, 
  Bell, 
  User,
  MapPin,
  Clock,
  Phone,
  Mail,
  Download,
  Printer,
  Trash2,
  CheckCircle,
  XCircle,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
  Edit2,
  AlertCircle,
  MoreVertical
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Appointment, Location, Todo, ViewState, Notification, COPYRIGHT_TEXT } from './types';
import { generateId, formatDate, exportToCSV, getDaysInMonth, getMonthName } from './utils';

// --- Shared Components ---

const ToastContainer = ({ notifications, removeNotification }: { notifications: Notification[], removeNotification: (id: string) => void }) => {
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {notifications.map(n => (
        <div key={n.id} className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl transform transition-all animate-slide-in ${
          n.type === 'success' ? 'bg-green-600 text-white' : 
          n.type === 'error' ? 'bg-red-600 text-white' : 'bg-slate-800 text-white'
        }`}>
          {n.type === 'success' && <CheckCircle size={20} />}
          {n.type === 'error' && <XCircle size={20} />}
          {n.type === 'info' && <Bell size={20} />}
          <p className="font-medium text-sm">{n.message}</p>
          <button onClick={() => removeNotification(n.id)} className="ml-2 opacity-70 hover:opacity-100"><X size={16} /></button>
        </div>
      ))}
    </div>
  );
};

const Modal = ({ title, onClose, children }: { title: string, onClose: () => void, children?: React.ReactNode }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[90vh] flex flex-col">
      <div className="flex justify-between items-center p-6 border-b border-slate-100">
        <h3 className="text-xl font-bold text-slate-800">{title}</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors p-2 hover:bg-slate-100 rounded-full">
          <X size={24} />
        </button>
      </div>
      <div className="p-6 overflow-y-auto">
        {children}
      </div>
    </div>
  </div>
);

// --- Sub-Views ---

const Sidebar = ({ currentView, setView, mobileOpen, setMobileOpen }: { 
  currentView: ViewState, 
  setView: (v: ViewState) => void,
  mobileOpen: boolean,
  setMobileOpen: (v: boolean) => void
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard },
    { id: 'calendar', label: 'Calendrier & RDV', icon: CalendarIcon },
    { id: 'todos', label: 'Tâches & Notes', icon: CheckSquare },
    { id: 'export', label: 'Rapports & Exports', icon: FileText },
    { id: 'settings', label: 'Paramètres', icon: Settings },
  ];

  return (
    <div className={`fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 flex flex-col shadow-2xl no-print border-r border-slate-800`}>
      <div className="p-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-billy-500 to-billy-700 rounded-2xl flex items-center justify-center shadow-lg shadow-billy-600/50">
            <span className="font-bold text-2xl italic text-white font-serif">B</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Billy</h1>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <p className="text-xs text-slate-400 font-medium tracking-wide">ONLINE PRO</p>
            </div>
          </div>
        </div>
        <button onClick={() => setMobileOpen(false)} className="md:hidden text-slate-400 hover:text-white">
          <X size={24} />
        </button>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1.5">
        <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Menu Principal</div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id as ViewState);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group ${
                isActive 
                  ? 'bg-billy-600 text-white shadow-lg shadow-billy-600/25 translate-x-1' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white hover:translate-x-1'
              }`}
            >
              <Icon size={20} className={`${isActive ? 'text-white' : 'text-slate-500 group-hover:text-white'}`} />
              <span className="font-medium">{item.label}</span>
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white"></div>}
            </button>
          );
        })}
      </nav>

      <div className="p-6 bg-slate-950 mt-auto">
        <div className="flex items-center gap-3 mb-4 p-2 rounded-lg hover:bg-slate-900 transition-colors cursor-pointer">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold border-2 border-slate-800">
            BM
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-white truncate">Bilal Maayoud</p>
            <p className="text-xs text-slate-400 truncate">Admin</p>
          </div>
        </div>
        <p className="text-[10px] text-slate-600 text-center leading-relaxed opacity-60">
          {COPYRIGHT_TEXT}
        </p>
      </div>
    </div>
  );
};

const Dashboard = ({ appointments, todos, locations }: { appointments: Appointment[], todos: Todo[], locations: Location[] }) => {
  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const total = appointments.length;
    const upcoming = appointments.filter(a => a.status === 'scheduled' && a.date >= today).length;
    const completed = appointments.filter(a => a.status === 'completed').length;
    const todayCount = appointments.filter(a => a.date === today && a.status === 'scheduled').length;
    return { total, upcoming, completed, todayCount };
  }, [appointments]);

  const recentActivity = useMemo(() => {
    // Simulate activity feed based on appointments creation/dates
    return [...appointments]
      .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [appointments]);

  const chartData = useMemo(() => {
    return locations.map(loc => ({
      name: loc.name,
      count: appointments.filter(a => a.locationId === loc.id).length
    }));
  }, [appointments, locations]);

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Tableau de Bord</h2>
          <p className="text-slate-500 mt-1">Vue d'ensemble de votre activité et performances.</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm text-sm text-slate-600">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          Système opérationnel
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'RDV Aujourd\'hui', value: stats.todayCount, color: 'bg-indigo-500', icon: CalendarIcon, sub: 'Urgent' },
          { label: 'RDV à Venir', value: stats.upcoming, color: 'bg-blue-500', icon: Clock, sub: 'Total planifié' },
          { label: 'RDV Terminés', value: stats.completed, color: 'bg-green-500', icon: CheckCircle, sub: 'Historique' },
          { label: 'Tâches en attente', value: todos.filter(t => !t.completed).length, color: 'bg-orange-500', icon: CheckSquare, sub: 'To-Do' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-lg transition-all duration-300 group cursor-default">
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{stat.label}</p>
              <p className="text-3xl font-extrabold text-slate-800">{stat.value}</p>
              <span className="text-xs text-slate-400 mt-1 inline-block">{stat.sub}</span>
            </div>
            <div className={`w-14 h-14 rounded-2xl ${stat.color} bg-opacity-10 flex items-center justify-center text-${stat.color.replace('bg-', '')} group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
              <stat.icon size={26} className={stat.color.replace('bg-', 'text-')} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
             <h3 className="font-bold text-lg text-slate-800">Fréquentation par Lieu</h3>
          </div>
          <div className="h-[320px] w-full">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{top: 10, right: 30, left: 0, bottom: 0}}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}} 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}} 
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={50} animationDuration={1000} />
                </BarChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="font-bold text-lg text-slate-800 mb-6">Activité Récente</h3>
          <div className="flex-1 overflow-y-auto space-y-6 pr-2">
            {recentActivity.length > 0 ? recentActivity.map((appt) => (
              <div key={appt.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-2 h-2 rounded-full bg-billy-500 ring-4 ring-billy-50"></div>
                  <div className="w-0.5 h-full bg-slate-100 my-1"></div>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">Nouveau RDV : {appt.clientName}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {formatDate(appt.date)} à {appt.time} • {locations.find(l => l.id === appt.locationId)?.name}
                  </p>
                  <span className="text-[10px] text-slate-400 mt-1 block">Ajouté le {new Date(appt.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            )) : (
              <p className="text-slate-400 text-sm text-center">Aucune activité récente.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const CalendarView = ({ 
  appointments, 
  addAppointment, 
  locations,
  updateAppointment,
  deleteAppointment,
  addNotification
}: { 
  appointments: Appointment[], 
  addAppointment: (a: Appointment) => void,
  locations: Location[],
  updateAppointment: (a: Appointment) => void,
  deleteAppointment: (id: string) => void,
  addNotification: (t: 'success'|'error', m: string) => void
}) => {
  const [mode, setMode] = useState<'month' | 'list'>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [viewAppointment, setViewAppointment] = useState<Appointment | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<Partial<Appointment>>({
    time: '09:00',
    locationId: locations[0]?.id || ''
  });

  const calendarDays = useMemo(() => {
    return getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  }, [currentDate]);

  const handleDayClick = (day: Date) => {
    setSelectedDay(day);
    setFormData({
      ...formData,
      date: day.toISOString().split('T')[0],
      locationId: locations[0]?.id || ''
    });
    setShowModal(true);
  };

  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(formData.clientName && formData.date && formData.locationId) {
      if (formData.id) {
        // Edit mode
        updateAppointment({
          ...viewAppointment!,
          ...formData as Appointment
        });
        addNotification('success', 'Rendez-vous mis à jour avec succès.');
      } else {
        // Create mode
        addAppointment({
          id: generateId(),
          createdAt: new Date().toISOString(),
          clientName: formData.clientName!,
          clientEmail: formData.clientEmail || '',
          clientPhone: formData.clientPhone || '',
          date: formData.date!,
          time: formData.time!,
          duration: 60,
          locationId: formData.locationId!,
          notes: formData.notes || '',
          status: 'scheduled'
        });
        addNotification('success', `Rendez-vous confirmé. Email et SMS envoyés à ${formData.clientName}.`);
      }
      closeModal();
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setViewAppointment(null);
    setFormData({ time: '09:00', locationId: locations[0]?.id || '' });
  };

  const openAppointmentDetails = (appt: Appointment, e: React.MouseEvent) => {
    e.stopPropagation();
    setViewAppointment(appt);
    setFormData(appt);
    setShowModal(true);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Calendrier & Agenda</h2>
          <p className="text-slate-500 text-sm">Gérez le planning de toutes vos succursales.</p>
        </div>
        <div className="flex items-center bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setMode('month')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'month' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Mois
          </button>
          <button 
            onClick={() => setMode('list')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Liste
          </button>
        </div>
        <button 
          onClick={() => {
            setFormData({ date: new Date().toISOString().split('T')[0], time: '09:00', locationId: locations[0]?.id });
            setViewAppointment(null);
            setShowModal(true);
          }}
          className="bg-billy-600 hover:bg-billy-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-billy-600/30 flex items-center gap-2 font-medium transition-all"
        >
          <Plus size={18} /> Nouveau RDV
        </button>
      </div>

      {mode === 'month' && (
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          {/* Calendar Header */}
          <div className="flex items-center justify-between p-4 border-b border-slate-100">
            <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ChevronLeft size={20} /></button>
            <h3 className="text-xl font-bold text-slate-800 capitalize">{getMonthName(currentDate)}</h3>
            <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ChevronRight size={20} /></button>
          </div>
          
          {/* Days Header */}
          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50">
            {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
              <div key={day} className="py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">{day}</div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 flex-1 auto-rows-fr overflow-y-auto">
             {/* Empty cells for offset */}
            {Array.from({ length: (calendarDays[0].getDay() + 6) % 7 }).map((_, i) => (
              <div key={`empty-${i}`} className="bg-slate-50/30 border-b border-r border-slate-100 min-h-[100px]"></div>
            ))}
            
            {calendarDays.map((day) => {
              const dateKey = day.toISOString().split('T')[0];
              const dayAppts = appointments.filter(a => a.date === dateKey);
              const isToday = dateKey === new Date().toISOString().split('T')[0];

              return (
                <div 
                  key={dateKey} 
                  onClick={() => handleDayClick(day)}
                  className={`min-h-[120px] p-2 border-b border-r border-slate-100 relative group cursor-pointer transition-colors hover:bg-slate-50 ${isToday ? 'bg-blue-50/50' : ''}`}
                >
                  <div className={`text-sm font-medium mb-2 w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-billy-600 text-white shadow-md' : 'text-slate-700'}`}>
                    {day.getDate()}
                  </div>
                  <div className="space-y-1">
                    {dayAppts.map(appt => (
                      <div 
                        key={appt.id} 
                        onClick={(e) => openAppointmentDetails(appt, e)}
                        className={`text-[11px] px-2 py-1 rounded border truncate flex items-center gap-1 shadow-sm transition-transform hover:scale-105 ${
                          appt.status === 'completed' ? 'bg-green-50 border-green-200 text-green-800' :
                          appt.status === 'cancelled' ? 'bg-red-50 border-red-200 text-red-800 line-through opacity-70' :
                          'bg-white border-billy-200 text-billy-900'
                        }`}
                      >
                         <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${appt.status === 'completed' ? 'bg-green-500' : appt.status === 'cancelled' ? 'bg-red-500' : 'bg-billy-500'}`}></div>
                         <span className="font-bold">{appt.time}</span>
                         <span>{appt.clientName}</span>
                      </div>
                    ))}
                  </div>
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Plus size={16} className="text-billy-400" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {mode === 'list' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex-1">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500">
                  <th className="p-4 font-semibold">Date</th>
                  <th className="p-4 font-semibold">Client</th>
                  <th className="p-4 font-semibold">Contact</th>
                  <th className="p-4 font-semibold">Lieu</th>
                  <th className="p-4 font-semibold">Statut</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments
                  .sort((a,b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())
                  .map(appt => (
                  <tr key={appt.id} className="hover:bg-slate-50 group cursor-pointer" onClick={(e) => openAppointmentDetails(appt, e)}>
                    <td className="p-4">
                       <div className="font-bold text-slate-800">{formatDate(appt.date)}</div>
                       <div className="text-sm text-slate-500">{appt.time}</div>
                    </td>
                    <td className="p-4 font-medium">{appt.clientName}</td>
                    <td className="p-4 text-sm text-slate-600">
                      <div>{appt.clientPhone}</div>
                      <div className="text-xs text-slate-400">{appt.clientEmail}</div>
                    </td>
                    <td className="p-4"><span className="px-2 py-1 bg-slate-100 rounded text-xs text-slate-600">{locations.find(l => l.id === appt.locationId)?.name}</span></td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        appt.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                        appt.status === 'completed' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {appt.status === 'scheduled' ? 'Prévu' : appt.status === 'completed' ? 'Terminé' : 'Annulé'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button className="text-slate-400 hover:text-billy-600 px-2"><Edit2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Appointment Modal */}
      {showModal && (
        <Modal title={viewAppointment ? "Détails du Rendez-vous" : "Nouveau Rendez-vous"} onClose={closeModal}>
           <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date</label>
                  <input required type="date" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-billy-500 outline-none text-slate-800"
                    value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Heure</label>
                  <input required type="time" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-billy-500 outline-none text-slate-800"
                    value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Lieu</label>
                <select className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-billy-500 outline-none text-slate-800"
                  value={formData.locationId} onChange={e => setFormData({...formData, locationId: e.target.value})}
                >
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                </select>
              </div>

              <div className="border-t border-slate-100 pt-4">
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Client</label>
                 <input required type="text" placeholder="Nom Complet" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-billy-500 outline-none text-slate-800 mb-3"
                    value={formData.clientName} onChange={e => setFormData({...formData, clientName: e.target.value})}
                 />
                 <div className="grid grid-cols-2 gap-4">
                    <input type="email" placeholder="Email" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-billy-500 outline-none text-slate-800"
                      value={formData.clientEmail} onChange={e => setFormData({...formData, clientEmail: e.target.value})}
                    />
                    <input type="tel" placeholder="Téléphone" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-billy-500 outline-none text-slate-800"
                      value={formData.clientPhone} onChange={e => setFormData({...formData, clientPhone: e.target.value})}
                    />
                 </div>
              </div>

              <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Notes</label>
                 <textarea rows={3} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-billy-500 outline-none text-slate-800 resize-none"
                    value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})}
                 />
              </div>

              {viewAppointment && (
                 <div className="flex gap-2 p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <button type="button" onClick={() => setFormData({...formData, status: 'scheduled'})} className={`flex-1 py-1.5 text-xs font-bold rounded ${formData.status === 'scheduled' ? 'bg-blue-100 text-blue-700' : 'text-slate-500'}`}>Prévu</button>
                    <button type="button" onClick={() => setFormData({...formData, status: 'completed'})} className={`flex-1 py-1.5 text-xs font-bold rounded ${formData.status === 'completed' ? 'bg-green-100 text-green-700' : 'text-slate-500'}`}>Terminé</button>
                    <button type="button" onClick={() => setFormData({...formData, status: 'cancelled'})} className={`flex-1 py-1.5 text-xs font-bold rounded ${formData.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'text-slate-500'}`}>Annulé</button>
                 </div>
              )}

              <div className="pt-4 flex gap-3 border-t border-slate-100">
                {viewAppointment && (
                  <button type="button" onClick={() => { if(confirm('Supprimer ?')) { deleteAppointment(viewAppointment.id); closeModal(); } }} className="px-4 py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors">
                    <Trash2 size={20} />
                  </button>
                )}
                <button type="submit" className="flex-1 bg-billy-600 hover:bg-billy-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-billy-600/30 transition-all flex items-center justify-center gap-2">
                  {viewAppointment ? 'Mettre à jour' : 'Confirmer le RDV'}
                  {!viewAppointment && <CheckCircle size={18} />}
                </button>
              </div>
           </form>
        </Modal>
      )}
    </div>
  );
};

const TodoView = ({ todos, setTodos }: { todos: Todo[], setTodos: (t: Todo[]) => void }) => {
  const [newTodo, setNewTodo] = useState('');
  const [priority, setPriority] = useState<'low'|'medium'|'high'>('medium');

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if(!newTodo.trim()) return;
    setTodos([...todos, { id: generateId(), text: newTodo, completed: false, priority }]);
    setNewTodo('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
         <div>
            <h2 className="text-2xl font-bold text-slate-800">Gestion des Tâches</h2>
            <p className="text-slate-500">Organisez vos priorités quotidiennes.</p>
         </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <form onSubmit={addTodo} className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="flex-1 relative">
            <input 
              type="text" 
              placeholder="Nouvelle tâche à accomplir..." 
              className="w-full border border-slate-200 rounded-xl pl-4 pr-4 py-3 focus:ring-2 focus:ring-billy-500 outline-none transition-all"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
            />
          </div>
          <select 
            value={priority}
            onChange={(e) => setPriority(e.target.value as any)}
            className="border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-billy-500 outline-none bg-white"
          >
            <option value="low">Basse</option>
            <option value="medium">Moyenne</option>
            <option value="high">Haute</option>
          </select>
          <button type="submit" className="bg-billy-600 hover:bg-billy-700 text-white px-6 py-3 rounded-xl font-medium shadow-lg shadow-billy-600/20 transition-all flex items-center justify-center gap-2">
            <Plus size={18} /> Ajouter
          </button>
        </form>

        <div className="space-y-3">
          {todos.sort((a,b) => (a.completed === b.completed ? 0 : a.completed ? 1 : -1)).map(todo => (
            <div key={todo.id} className={`group flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${
              todo.completed 
                ? 'bg-slate-50 border-slate-100 opacity-60' 
                : 'bg-white border-slate-100 hover:border-billy-200 hover:shadow-md'
            }`}>
               <div className="flex items-center gap-4">
                 <button 
                  onClick={() => toggleTodo(todo.id)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    todo.completed ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 text-transparent hover:border-billy-500'
                  }`}
                 >
                   <CheckCircle size={14} />
                 </button>
                 <div>
                   <p className={`${todo.completed ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}`}>{todo.text}</p>
                   <div className="flex gap-2 mt-1">
                     <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                       todo.priority === 'high' ? 'bg-red-100 text-red-600' : 
                       todo.priority === 'medium' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                     }`}>
                       {todo.priority === 'high' ? 'Urgent' : todo.priority === 'medium' ? 'Normal' : 'Faible'}
                     </span>
                   </div>
                 </div>
               </div>
               <button onClick={() => deleteTodo(todo.id)} className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                 <Trash2 size={20} />
               </button>
            </div>
          ))}
          {todos.length === 0 && (
            <div className="text-center py-12 text-slate-400 flex flex-col items-center">
              <CheckSquare size={48} className="mb-3 opacity-20" />
              <p>Tout est calme par ici.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const SettingsView = ({ locations, setLocations, addNotification }: { locations: Location[], setLocations: any, addNotification: any }) => {
  const [newLoc, setNewLoc] = useState('');

  const addLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (newLoc.trim()) {
      setLocations([...locations, { id: generateId(), name: newLoc }]);
      setNewLoc('');
      addNotification('success', `Lieu "${newLoc}" ajouté.`);
    }
  };

  const removeLocation = (id: string) => {
    if (locations.length <= 1) {
      addNotification('error', 'Impossible de supprimer le dernier lieu.');
      return;
    }
    setLocations(locations.filter(l => l.id !== id));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
       <div className="border-b border-slate-200 pb-4">
          <h2 className="text-2xl font-bold text-slate-800">Paramètres</h2>
          <p className="text-slate-500">Configuration de l'application et des lieux.</p>
       </div>

       <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
              <MapPin size={20} className="text-billy-600"/> Gestion des Lieux
            </h3>
            <form onSubmit={addLocation} className="flex gap-2 mb-4">
              <input 
                value={newLoc}
                onChange={e => setNewLoc(e.target.value)}
                placeholder="Nouveau nom de lieu..." 
                className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-billy-500"
              />
              <button type="submit" className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-900">Ajouter</button>
            </form>
            <div className="space-y-2">
              {locations.map(loc => (
                <div key={loc.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="font-medium text-slate-700">{loc.name}</span>
                  <button onClick={() => removeLocation(loc.id)} className="text-slate-400 hover:text-red-500">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
               <User size={20} className="text-billy-600"/> Profil Utilisateur
             </h3>
             <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 font-bold text-xl">BM</div>
                <div>
                   <p className="font-bold text-slate-800">Bilal Maayoud</p>
                   <p className="text-slate-500 text-sm">bilal.maayoud@live.fr</p>
                   <div className="mt-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded inline-block">Compte Administrateur</div>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};

const ExportView = ({ appointments, locations }: { appointments: Appointment[], locations: Location[] }) => {
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Rapports & Exports</h2>
        <p className="text-slate-500">Générez des documents professionnels.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center group hover:border-billy-200 transition-colors">
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-600 mb-6 group-hover:scale-110 transition-transform">
            <FileText size={32} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Export Excel / CSV</h3>
          <p className="text-slate-500 text-sm mb-8 px-4">Téléchargez l'historique complet de vos rendez-vous, incluant les statuts, les notes et les coordonnées clients pour vos analyses.</p>
          <button 
            onClick={() => exportToCSV(appointments, locations)}
            className="w-full py-3 bg-slate-800 text-white rounded-xl font-medium hover:bg-slate-900 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-slate-800/20"
          >
            <Download size={18} /> Télécharger les Données
          </button>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center group hover:border-billy-200 transition-colors">
          <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
            <Printer size={32} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Impression Planning</h3>
          <p className="text-slate-500 text-sm mb-8 px-4">Générez une version optimisée pour l'impression de votre planning journalier ou mensuel pour affichage au bureau.</p>
          <button 
            onClick={() => window.print()}
            className="w-full py-3 bg-slate-800 text-white rounded-xl font-medium hover:bg-slate-900 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-slate-800/20"
          >
            <Printer size={18} /> Imprimer la Vue
          </button>
        </div>
      </div>

      <div className="hidden print-only mt-8">
        <div className="flex justify-between border-b pb-4 mb-4">
           <h1 className="text-2xl font-bold">Rapport d'Activité Billy</h1>
           <span>{new Date().toLocaleDateString()}</span>
        </div>
        <table className="w-full text-left text-sm">
           <thead>
             <tr className="bg-slate-100">
               <th className="p-2">Date/Heure</th>
               <th className="p-2">Client</th>
               <th className="p-2">Lieu</th>
               <th className="p-2">Statut</th>
             </tr>
           </thead>
           <tbody>
             {appointments.map(a => (
               <tr key={a.id} className="border-b">
                 <td className="p-2">{formatDate(a.date)} {a.time}</td>
                 <td className="p-2">{a.clientName}</td>
                 <td className="p-2">{locations.find(l => l.id === a.locationId)?.name}</td>
                 <td className="p-2">{a.status}</td>
               </tr>
             ))}
           </tbody>
        </table>
        <div className="mt-8 text-center text-xs text-slate-500">
          {COPYRIGHT_TEXT}
        </div>
      </div>
    </div>
  );
};

// --- Root Component ---

const App = () => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // State
  const [locations, setLocations] = useState<Location[]>([
    { id: '1', name: 'Annessens' },
    { id: '2', name: 'Querelle' },
    { id: '3', name: 'Louise' },
    { id: '4', name: 'Brucity' },
    { id: '5', name: 'Jacquemain' },
  ]);

  const [appointments, setAppointments] = useState<Appointment[]>([
    { id: '101', createdAt: new Date().toISOString(), clientName: 'Sarah Connor', clientEmail: 'sarah@future.com', clientPhone: '0499123456', date: new Date().toISOString().split('T')[0], time: '14:00', duration: 60, locationId: '1', notes: 'Premier bilan', status: 'scheduled' },
    { id: '102', createdAt: new Date(Date.now() - 86400000).toISOString(), clientName: 'John Doe', clientEmail: 'john@mail.com', clientPhone: '0488112233', date: new Date().toISOString().split('T')[0], time: '10:00', duration: 60, locationId: '3', notes: '', status: 'completed' },
  ]);

  const [todos, setTodos] = useState<Todo[]>([
    { id: 't1', text: 'Vérifier le stock de fournitures', completed: false, priority: 'medium' },
    { id: 't2', text: 'Appeler le comptable', completed: true, priority: 'high' },
  ]);

  // Notification Helpers
  const addNotification = (type: 'success'|'error'|'info', message: string) => {
    const id = generateId();
    setNotifications(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Logic Handlers
  const handleAddAppointment = (appt: Appointment) => setAppointments([...appointments, appt]);
  const handleUpdateAppointment = (appt: Appointment) => setAppointments(appointments.map(a => a.id === appt.id ? appt : a));
  const handleDeleteAppointment = (id: string) => {
    setAppointments(appointments.filter(a => a.id !== id));
    addNotification('info', 'Rendez-vous supprimé.');
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden select-none">
      <Sidebar currentView={view} setView={setView} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <div className="md:hidden h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0 no-print z-30">
          <div className="font-bold text-xl text-billy-900 italic font-serif">Billy</div>
          <button onClick={() => setMobileOpen(true)} className="text-slate-600 p-2 hover:bg-slate-100 rounded-lg">
            <Menu size={24} />
          </button>
        </div>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative scroll-smooth">
           {view === 'dashboard' && <Dashboard appointments={appointments} todos={todos} locations={locations} />}
           
           {view === 'calendar' && (
             <CalendarView 
                appointments={appointments} 
                addAppointment={handleAddAppointment} 
                locations={locations} 
                updateAppointment={handleUpdateAppointment}
                deleteAppointment={handleDeleteAppointment}
                addNotification={addNotification}
             />
           )}
           
           {view === 'todos' && <TodoView todos={todos} setTodos={setTodos} />}
           
           {view === 'settings' && <SettingsView locations={locations} setLocations={setLocations} addNotification={addNotification} />}

           {view === 'export' && <ExportView appointments={appointments} locations={locations} />}
        </main>

        <ToastContainer notifications={notifications} removeNotification={removeNotification} />
      </div>
    </div>
  );
};

export default App;