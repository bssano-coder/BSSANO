import React, { useState } from 'react';
import { TableCard } from '../components/TableCard';
import { useData } from '../context/DataContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import { Calendar, TrendingUp, Ship, ShieldCheck, AlertTriangle } from 'lucide-react';

export const QuarterlyReportingView: React.FC = () => {
  const { data } = useData();
  const [selectedQuarter, setSelectedQuarter] = useState('T1 2026');
  
  const months = ['Janvier', 'Février', 'Mars'];
  
  // Calculations
  const totalPatrols = months.reduce((acc, m) => acc + (Number(data.patrols[m].missions) || 0), 0);
  const totalHours = months.reduce((acc, m) => acc + (Number(data.patrols[m].hours) || 0), 0);
  const totalInfractions = months.reduce((acc, m) => acc + (Number(data.patrols[m].infractions) || 0), 0);
  
  const totalInspections = Object.values(data.inspections.national).reduce((acc: number, val) => acc + (Number(val) || 0), 0);
  
  const safetySummary = months.reduce((acc, m) => ({
    accidents: acc.accidents + (Number(data.genericTables['SAFETY_V1']?.[m]?.['accidents']) || 0),
    morts: acc.morts + (Number(data.genericTables['SAFETY_V1']?.[m]?.['morts']) || 0),
  }), { accidents: 0, morts: 0 });

  const monthlyData = months.map(m => ({
    name: m,
    patrouilles: Number(data.patrols[m].missions) || 0,
    infractions: Number(data.patrols[m].infractions) || 0,
    heures: Number(data.patrols[m].hours) || 0
  }));

  const stats = [
    { label: 'Patrouilles', value: totalPatrols, icon: <Ship className="text-blue-600" />, color: 'bg-blue-50' },
    { label: 'Heures Mer/Air', value: `${totalHours}h`, icon: <TrendingUp className="text-emerald-600" />, color: 'bg-emerald-50' },
    { label: 'Inspections', value: totalInspections, icon: <ShieldCheck className="text-purple-600" />, color: 'bg-purple-50' },
    { label: 'Infractions', value: totalInfractions, icon: <AlertTriangle className="text-amber-600" />, color: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Reporting Trimestriel</h2>
          <p className="text-gray-500">Analyse consolidée par période</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-gray-200 shadow-sm">
          <Calendar size={20} className="text-gray-400 ml-2" />
          <select 
            value={selectedQuarter}
            onChange={(e) => setSelectedQuarter(e.target.value)}
            className="bg-transparent border-none focus:ring-0 font-bold text-gray-700 pr-8"
          >
            <option>T1 2026</option>
            <option disabled>T2 2026 (À venir)</option>
            <option disabled>T3 2026 (À venir)</option>
            <option disabled>T4 2026 (À venir)</option>
          </select>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className={`${stat.color} p-6 rounded-2xl border border-white shadow-sm flex items-center gap-4`}>
            <div className="bg-white p-3 rounded-xl shadow-sm">
              {stat.icon}
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{stat.label}</p>
              <p className="text-2xl font-black text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <TableCard title="Évolution Mensuelle des Activités">
          <div className="h-80 w-full p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Legend />
                <Bar dataKey="patrouilles" name="Patrouilles" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                <Bar dataKey="infractions" name="Infractions" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </TableCard>

        <TableCard title="Intensité de Surveillance (Heures)">
          <div className="h-80 w-full p-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="heures" 
                  name="Heures de patrouille" 
                  stroke="#10b981" 
                  strokeWidth={4} 
                  dot={{r: 6, fill: '#10b981', strokeWidth: 2, stroke: '#fff'}}
                  activeDot={{r: 8}}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </TableCard>
      </div>

      <TableCard title="Résumé des Incidents de Sécurité">
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex justify-between items-end border-b border-gray-100 pb-2">
              <span className="text-gray-600 font-medium">Nombre d'accidents</span>
              <span className="text-2xl font-bold text-rose-600">{safetySummary.accidents}</span>
            </div>
            <div className="flex justify-between items-end border-b border-gray-100 pb-2">
              <span className="text-gray-600 font-medium">Pertes en vies humaines</span>
              <span className="text-2xl font-bold text-rose-800">{safetySummary.morts}</span>
            </div>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 italic text-slate-600 text-sm">
            "Ce trimestre a été marqué par une intensité accrue des patrouilles en zone Nord, 
            permettant une meilleure couverture des zones de pêche artisanale."
          </div>
        </div>
      </TableCard>
    </div>
  );
};
