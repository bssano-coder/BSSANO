import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { TableCard } from '../components/TableCard';
import { LayoutDashboard, Ship, Shield, Activity, Trash2 } from 'lucide-react';
import { useData } from '../context/DataContext';

const COLORS = ['#0369a1', '#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd'];

export const OverviewView: React.FC = () => {
  const { data } = useData();
  const months = ['Janvier', 'Février', 'Mars'];

  const totalPatrouilles = months.reduce((acc, m) => acc + (Number(data.patrols[m].missions) || 0), 0);
  const totalInfractions = months.reduce((acc, m) => acc + (Number(data.patrols[m].infractions) || 0), 0);
  
  const patrolData = [
    { name: 'Zone Nord', value: months.reduce((acc, m) => acc + (Number(data.patrols[m].zoneN) || 0), 0) || 0 },
    { name: 'Zone Centre', value: months.reduce((acc, m) => acc + (Number(data.patrols[m].zoneC) || 0), 0) || 0 },
    { name: 'Zone Sud', value: months.reduce((acc, m) => acc + (Number(data.patrols[m].zoneS) || 0), 0) || 0 },
  ].filter(d => d.value > 0);

  const activityData = months.map(m => ({
    name: m.substring(0, 3),
    patrouilles: Number(data.patrols[m].missions) || 0,
    inspections: 0, // To be implemented with inspections context
  }));

  const safetyRegions = ['Thiès', 'Dakar', 'Ziguinchor', 'Fatick', 'Saint-Louis', 'Louga'];
  const safetyData = safetyRegions.map(region => ({
    name: region,
    value: Number(data.genericTables['SAFETY_V2']?.[region]?.['accidents']) || 0
  })).filter(d => d.value > 0);

  const hasData = totalPatrouilles > 0 || safetyData.length > 0;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Tableau de Bord Réel</h2>
        <button 
          onClick={() => {
            if(confirm('Voulez-vous effacer TOUTES les données de l\'application ?')) {
              localStorage.removeItem('dpsp_stats_data');
              window.location.reload();
            }
          }}
          className="flex items-center gap-2 text-rose-600 hover:text-rose-700 font-medium text-sm px-3 py-1 rounded-md border border-rose-200 hover:bg-rose-50 transition-colors"
        >
          <Trash2 size={16} />
          Réinitialiser tout
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Ship className="text-blue-600" />} label="Total Patrouilles" value={totalPatrouilles.toString()} subValue="Données saisies" />
        <StatCard icon={<Shield className="text-emerald-600" />} label="Inspections" value="0" subValue="Données saisies" />
        <StatCard icon={<Activity className="text-orange-600" />} label="Infractions" value={totalInfractions.toString()} subValue="Données saisies" />
        <StatCard icon={<LayoutDashboard className="text-purple-600" />} label="Taux de Saisie" value={hasData ? "En cours" : "Vide"} subValue="Trimestre 1" />
      </div>

      {!hasData ? (
        <div className="bg-white p-12 rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
            <LayoutDashboard className="text-gray-300 w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-800">Aucune donnée saisie</h3>
          <p className="text-gray-500 max-w-sm mt-2">
            Commencez par saisir les informations dans les onglets "Patrouilles", "Inspections" ou "Sécurité" pour voir les graphiques s'afficher ici.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <TableCard title="Répartition des Patrouilles par Zone">
              <div className="h-80 w-full">
                {patrolData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={patrolData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {patrolData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-400 italic">Pas de données de zone</div>
                )}
              </div>
            </TableCard>

            <TableCard title="Répartition des Évènements par Région">
              <div className="h-80 w-full">
                {safetyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={safetyData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {safetyData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-400 italic">Pas de données d'évènements par région</div>
                )}
              </div>
            </TableCard>

            <TableCard title="Évolution Mensuelle des Patrouilles">
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="patrouilles" name="Patrouilles" fill="#0369a1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </TableCard>
          </div>
        </>
      )}
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string; subValue: string }> = ({ icon, label, value, subValue }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start gap-4">
    <div className="p-3 bg-gray-50 rounded-lg">
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
      <p className={`text-xs mt-1 font-medium ${subValue.startsWith('+') ? 'text-emerald-600' : subValue.startsWith('-') ? 'text-rose-600' : 'text-gray-400'}`}>
        {subValue}
      </p>
    </div>
  </div>
);
