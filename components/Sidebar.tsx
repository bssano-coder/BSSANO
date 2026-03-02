import React from 'react';
import { AppView } from '../types';
import { ShipIcon, ChartIcon, ShieldIcon, LifebuoyIcon, QuarterlyIcon } from './Icons';
import { LayoutDashboard, FileText } from 'lucide-react';
import { DPSPLogo } from './Logo';

interface SidebarProps {
  activeView: AppView;
  onViewChange: (view: AppView) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange }) => {
  const navItems = [
    { id: AppView.OVERVIEW, label: "Vue d'ensemble", icon: <LayoutDashboard size={20} /> },
    { id: AppView.REPORTING, label: 'Reporting Activités', icon: <FileText size={20} /> },
    { id: AppView.QUARTERLY_REPORT, label: 'Reporting Trimestriel', icon: <QuarterlyIcon /> },
    { id: AppView.PATROLS, label: 'Patrouilles', icon: <ShipIcon /> },
    { id: AppView.VMS_CONTROL, label: 'Suivi VMS', icon: <ChartIcon /> },
    { id: AppView.INSPECTIONS, label: 'Inspections & Contrôles', icon: <ShieldIcon /> },
    { id: AppView.SAFETY, label: 'Sécurité des Pêcheurs', icon: <LifebuoyIcon /> },
  ];

  return (
    <div className="w-64 bg-maritime-900 text-white flex flex-col h-screen sticky top-0">
      <div className="p-6 flex flex-col items-center">
        <DPSPLogo className="w-20 h-20 mb-2" />
        <p className="text-xs text-blue-300 uppercase font-bold text-center">Statistiques des activités de la DPSP</p>
      </div>
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${
              activeView === item.id
                ? 'bg-maritime-700 text-white shadow-inner'
                : 'text-gray-300 hover:bg-maritime-800 hover:text-white'
            }`}
          >
            {item.icon}
            <span className="font-medium text-sm text-left">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-4 text-xs text-maritime-500 text-center flex flex-col gap-1">
        <span>Année de Reporting: 2026</span>
        <span className="font-mono opacity-50">statdpsp</span>
      </div>
    </div>
  );
};
