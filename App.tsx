import React, { useState } from 'react';
import { AppView } from './types';
import { Sidebar } from './components/Sidebar';
import { PatrolsView } from './views/PatrolsView';
import { VmsControlView } from './views/VmsControlView';
import { InspectionsView } from './views/InspectionsView';
import { SafetyView } from './views/SafetyView';
import { OverviewView } from './views/OverviewView';
import { ReportingView } from './views/ReportingView';
import { QuarterlyReportingView } from './views/QuarterlyReportingView';
import { DPSPLogo } from './components/Logo';
import { DataProvider } from './context/DataContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginView } from './views/LoginView';
import { LogOut, User as UserIcon } from 'lucide-react';

const MainApp: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeView, setActiveView] = useState<AppView>(AppView.OVERVIEW);

  if (!user) {
    return <LoginView />;
  }

  const renderContent = () => {
    switch (activeView) {
      case AppView.OVERVIEW:
        return <OverviewView />;
      case AppView.REPORTING:
        return <ReportingView />;
      case AppView.QUARTERLY_REPORT:
        return <QuarterlyReportingView />;
      case AppView.PATROLS:
        return <PatrolsView />;
      case AppView.VMS_CONTROL:
        return <VmsControlView />;
      case AppView.INSPECTIONS:
        return <InspectionsView />;
      case AppView.SAFETY:
        return <SafetyView />;
      default:
        return <OverviewView />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans text-gray-900">
      <Sidebar activeView={activeView} onViewChange={setActiveView} />
      
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-8">
          <header className="mb-8 flex justify-between items-end border-b border-gray-300 pb-4">
            <div className="flex items-center gap-4">
              <DPSPLogo className="w-16 h-16" />
              <div>
                <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">
                  Rapport d'Activités
                </h2>
                <p className="text-gray-500 mt-1">
                  Direction de la Protection et de la Surveillance des Pêches (DPSP)
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                  <UserIcon size={16} />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-900 leading-tight">{user.username}</span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">{user.role}</span>
                </div>
                <button 
                  onClick={logout}
                  className="ml-2 p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-all"
                  title="Déconnexion"
                >
                  <LogOut size={16} />
                </button>
              </div>
              <div className="text-sm font-medium text-gray-500 bg-white px-4 py-2 rounded-md shadow-sm border border-gray-200">
                1er Trimestre 2026
              </div>
            </div>
          </header>
          
          <div className="pb-12">
            {renderContent()}
          </div>
        </div>
      </main>

      {/* Global simple animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }
        .animate-shake {
          animation: shake 0.2s ease-in-out 0s 2;
        }
      `}} />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <DataProvider>
        <MainApp />
      </DataProvider>
    </AuthProvider>
  );
};

export default App;
