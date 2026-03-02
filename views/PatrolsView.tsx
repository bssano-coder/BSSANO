import React, { useState } from 'react';
import { TableCard } from '../components/TableCard';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useData } from '../context/DataContext';
import { Trash2, Plus, Edit2, Check, X, Save } from 'lucide-react';
import { Mission } from '../types';

const COLORS = ['#0369a1', '#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd'];

export const PatrolsView: React.FC = () => {
  const { data, updatePatrol, updateCSSC, updateMarine, updateDPSPVedette, addMission, updateMission, deleteMission } = useData();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [newMission, setNewMission] = useState<Omit<Mission, 'id'>>({
    date: new Date().toISOString().split('T')[0],
    type: 'Aérienne',
    vessel: '',
    zone: 'N',
    infraction: false,
    description: ''
  });

  const handleAdd = () => {
    addMission(newMission);
    setIsAdding(false);
    setNewMission({
      date: new Date().toISOString().split('T')[0],
      type: 'Aérienne',
      vessel: '',
      zone: 'N',
      infraction: false,
      description: ''
    });
  };

  const tableClasses = "min-w-full divide-y divide-gray-200 text-sm";
  const thClasses = "px-4 py-3 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200";
  const thCenterClasses = "px-4 py-3 bg-gray-50 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200 border-l";
  const tdClasses = "px-4 py-3 whitespace-nowrap text-gray-700 border-b border-gray-100";
  const tdCenterClasses = "px-4 py-3 whitespace-nowrap text-center text-gray-700 border-b border-gray-100 border-l p-0";
  const trHover = "hover:bg-blue-50 transition-colors";

  const inputClasses = "w-full h-full bg-transparent border-none text-center focus:ring-2 focus:ring-blue-500 py-3";

  const months = ['Janvier', 'Février', 'Mars'];
  
  const zoneData = [
    { name: 'Nord', value: months.reduce((acc, m) => acc + (Number(data.patrols[m].zoneN) || 0), 0) || 1 },
    { name: 'Centre', value: months.reduce((acc, m) => acc + (Number(data.patrols[m].zoneC) || 0), 0) || 1 },
    { name: 'Sud', value: months.reduce((acc, m) => acc + (Number(data.patrols[m].zoneS) || 0), 0) || 1 },
  ];

  const csscList = ['CAP SKIRRING', 'CAYAR', 'DJIFFÉRE', 'FASS BOYE', 'JOAL', 'KAFOUNTINE', 'LOMPOUL', 'MBOUR', 'NGAPAROU', 'SAINT LOUIS', 'YOFF'];

  return (
    <div className="space-y-8 animate-fade-in">
      
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Saisie des Patrouilles</h2>
        <button 
          onClick={() => {
            if(confirm('Voulez-vous vraiment effacer toutes les données de patrouille ?')) {
              months.forEach(m => {
                ['missions', 'hours', 'detected', 'overflown', 'identified', 'infractions', 'zoneN', 'zoneC', 'zoneS'].forEach(f => {
                  updatePatrol(m, f as any, '');
                });
                ['missions', 'daysAtSea', 'canoesInspected', 'vesselsInspected', 'canoesArrested', 'vesselsArrested'].forEach(f => {
                  updateMarine(m, f, '');
                  updateDPSPVedette(m, f, '');
                });
              });
              // Also clear CSSC
              csscList.forEach(c => {
                ['patrols', 'percent', 'canoesInspected', 'canoesArrested', 'vesselsControlled', 'vesselsArrested'].forEach(f => {
                  updateCSSC(c, f, '');
                });
              });
            }
          }}
          className="flex items-center gap-2 text-rose-600 hover:text-rose-700 font-medium text-sm px-3 py-1 rounded-md border border-rose-200 hover:bg-rose-50 transition-colors"
        >
          <Trash2 size={16} />
          Effacer les totaux
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Charts will update based on entry */}
        <TableCard title="Répartition des Patrouilles par Zone (Basé sur la saisie)">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={zoneData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {zoneData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </TableCard>

        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 flex flex-col justify-center">
          <h3 className="text-lg font-bold text-blue-900 mb-2">Instructions de saisie</h3>
          <p className="text-blue-800 text-sm leading-relaxed">
            Veuillez remplir les tableaux ci-dessous avec les chiffres officiels du trimestre. 
            Les totaux et les graphiques se mettront à jour automatiquement.
          </p>
        </div>
      </div>

      {/* Journal des Missions */}
      <TableCard 
        title="Journal des Missions de Patrouille"
        actions={
          <div className="flex items-center gap-3">
            {saveSuccess === 'journal' && (
              <span className="text-emerald-600 text-xs font-bold animate-fade-in flex items-center gap-1">
                <Check size={14} /> Données enregistrées
              </span>
            )}
            <button 
              onClick={() => {
                setSaveSuccess('journal');
                setTimeout(() => setSaveSuccess(null), 3000);
              }}
              className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition-colors text-sm font-bold shadow-sm"
            >
              <Save size={16} />
              Enregistrer
            </button>
          </div>
        }
      >
        <div className="p-4 border-b border-gray-100 flex justify-end">
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors shadow-sm text-sm font-medium"
          >
            <Plus size={18} />
            Ajouter une mission
          </button>
        </div>
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>Date</th>
              <th className={thClasses}>Type</th>
              <th className={thClasses}>Navire</th>
              <th className={thCenterClasses}>Zone</th>
              <th className={thCenterClasses}>Infraction</th>
              <th className={thClasses}>Description</th>
              <th className={thCenterClasses}>Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {isAdding && (
              <tr className="bg-emerald-50">
                <td className="px-4 py-2"><input type="date" className="w-full border rounded px-2 py-1" value={newMission.date} onChange={e => setNewMission({...newMission, date: e.target.value})} /></td>
                <td className="px-4 py-2">
                  <select className="w-full border rounded px-2 py-1" value={newMission.type} onChange={e => setNewMission({...newMission, type: e.target.value})}>
                    <option>Aérienne</option>
                    <option>Maritime</option>
                    <option>Mixte</option>
                  </select>
                </td>
                <td className="px-4 py-2"><input type="text" placeholder="Nom du navire" className="w-full border rounded px-2 py-1" value={newMission.vessel} onChange={e => setNewMission({...newMission, vessel: e.target.value})} /></td>
                <td className="px-4 py-2">
                  <select className="w-full border rounded px-2 py-1" value={newMission.zone} onChange={e => setNewMission({...newMission, zone: e.target.value as any})}>
                    <option value="N">Nord</option>
                    <option value="C">Centre</option>
                    <option value="S">Sud</option>
                  </select>
                </td>
                <td className="px-4 py-2 text-center"><input type="checkbox" checked={newMission.infraction} onChange={e => setNewMission({...newMission, infraction: e.target.checked})} /></td>
                <td className="px-4 py-2"><input type="text" placeholder="Observations" className="w-full border rounded px-2 py-1" value={newMission.description} onChange={e => setNewMission({...newMission, description: e.target.value})} /></td>
                <td className="px-4 py-2 text-center flex justify-center gap-2">
                  <button onClick={handleAdd} className="text-emerald-600 hover:text-emerald-700"><Check size={20} /></button>
                  <button onClick={() => setIsAdding(false)} className="text-rose-600 hover:text-rose-700"><X size={20} /></button>
                </td>
              </tr>
            )}
            {data.missions.length === 0 && !isAdding ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-400 italic">Aucune mission enregistrée</td>
              </tr>
            ) : (
              data.missions.map((mission) => (
                <tr key={mission.id} className={trHover}>
                  <td className={tdClasses}>{mission.date}</td>
                  <td className={tdClasses}>{mission.type}</td>
                  <td className={tdClasses}>{mission.vessel}</td>
                  <td className={tdCenterClasses}>{mission.zone}</td>
                  <td className={tdCenterClasses}>
                    {mission.infraction ? 
                      <span className="px-2 py-0.5 bg-rose-100 text-rose-700 rounded-full text-xs font-bold">OUI</span> : 
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">NON</span>
                    }
                  </td>
                  <td className={tdClasses}>{mission.description}</td>
                  <td className={tdCenterClasses}>
                    <div className="flex justify-center gap-3 px-4">
                      <button onClick={() => setEditingId(mission.id)} className="text-blue-600 hover:text-blue-700"><Edit2 size={16} /></button>
                      <button onClick={() => deleteMission(mission.id)} className="text-rose-600 hover:text-rose-700"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableCard>
      
      {/* Tableau Patrouille aérienne */}
      <TableCard 
        title="III.1 : Tableau Patrouille aérienne (Totaux mensuels)" 
        subtitle="Saisissez les valeurs consolidées pour chaque mois"
        actions={
          <div className="flex items-center gap-3">
            {saveSuccess === 'aerial' && (
              <span className="text-emerald-600 text-xs font-bold animate-fade-in flex items-center gap-1">
                <Check size={14} /> Données enregistrées
              </span>
            )}
            <button 
              onClick={() => {
                setSaveSuccess('aerial');
                setTimeout(() => setSaveSuccess(null), 3000);
              }}
              className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition-colors text-sm font-bold shadow-sm"
            >
              <Save size={16} />
              Enregistrer
            </button>
          </div>
        }
      >
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses} rowSpan={2}>Trimestre</th>
              <th className={thCenterClasses} rowSpan={2}>Nombre de missions</th>
              <th className={thCenterClasses} rowSpan={2}>Nombre d’heures de vol</th>
              <th className={thCenterClasses} rowSpan={2}>Nombre de navires détectés</th>
              <th className={thCenterClasses} rowSpan={2}>Nombre de navires survolés</th>
              <th className={thCenterClasses} rowSpan={2}>Nombre de navires identifiés</th>
              <th className={thCenterClasses} rowSpan={2}>Nombre de navires en infraction</th>
              <th className={thCenterClasses} colSpan={3}>Zones de patrouille</th>
            </tr>
            <tr>
              <th className={thCenterClasses}>N</th>
              <th className={thCenterClasses}>C</th>
              <th className={thCenterClasses}>S</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {months.map((month) => (
              <tr key={month} className={trHover}>
                <td className={`${tdClasses} font-medium`}>{month}</td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.patrols[month].missions} 
                    onChange={(e) => updatePatrol(month, 'missions', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.patrols[month].hours} 
                    onChange={(e) => updatePatrol(month, 'hours', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.patrols[month].detected} 
                    onChange={(e) => updatePatrol(month, 'detected', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.patrols[month].overflown} 
                    onChange={(e) => updatePatrol(month, 'overflown', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.patrols[month].identified} 
                    onChange={(e) => updatePatrol(month, 'identified', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.patrols[month].infractions} 
                    onChange={(e) => updatePatrol(month, 'infractions', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.patrols[month].zoneN} 
                    onChange={(e) => updatePatrol(month, 'zoneN', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.patrols[month].zoneC} 
                    onChange={(e) => updatePatrol(month, 'zoneC', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.patrols[month].zoneS} 
                    onChange={(e) => updatePatrol(month, 'zoneS', e.target.value)} 
                  />
                </td>
              </tr>
            ))}
            <tr className="bg-gray-100 font-bold">
              <td className={tdClasses}>Total Trim 1 / 2026</td>
              <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.patrols[m].missions) || 0), 0)}</td>
              <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.patrols[m].hours) || 0), 0)}</td>
              <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.patrols[m].detected) || 0), 0)}</td>
              <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.patrols[m].overflown) || 0), 0)}</td>
              <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.patrols[m].identified) || 0), 0)}</td>
              <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.patrols[m].infractions) || 0), 0)}</td>
              <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.patrols[m].zoneN) || 0), 0)}</td>
              <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.patrols[m].zoneC) || 0), 0)}</td>
              <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.patrols[m].zoneS) || 0), 0)}</td>
            </tr>
          </tbody>
        </table>
      </TableCard>

      {/* Tableau Patrouilles maritimes CSSC */}
      <TableCard 
        title="III.2 : Tableau Patrouilles maritimes de surveillance participative par les CSSC"
        actions={
          <div className="flex items-center gap-3">
            {saveSuccess === 'cssc' && (
              <span className="text-emerald-600 text-xs font-bold animate-fade-in flex items-center gap-1">
                <Check size={14} /> Données enregistrées
              </span>
            )}
            <button 
              onClick={() => {
                setSaveSuccess('cssc');
                setTimeout(() => setSaveSuccess(null), 3000);
              }}
              className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition-colors text-sm font-bold shadow-sm"
            >
              <Save size={16} />
              Enregistrer
            </button>
          </div>
        }
      >
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>Centres secondaire de surveillances côtières (CSSC)</th>
              <th className={thCenterClasses}>Nombre de patrouilles</th>
              <th className={thCenterClasses}>% Nbre de patrouille</th>
              <th className={thCenterClasses}>Pirogues inspectées</th>
              <th className={thCenterClasses}>Pirogues arraisonnées</th>
              <th className={thCenterClasses}>Navires contrôlés</th>
              <th className={thCenterClasses}>Navires arraisonnés</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {csscList.map((cssc) => (
              <tr key={cssc} className={trHover}>
                <td className={`${tdClasses} font-medium`}>{cssc}</td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.cssc[cssc]?.patrols || ''} 
                    onChange={(e) => updateCSSC(cssc, 'patrols', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.cssc[cssc]?.percent || ''} 
                    onChange={(e) => updateCSSC(cssc, 'percent', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.cssc[cssc]?.canoesInspected || ''} 
                    onChange={(e) => updateCSSC(cssc, 'canoesInspected', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.cssc[cssc]?.canoesArrested || ''} 
                    onChange={(e) => updateCSSC(cssc, 'canoesArrested', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.cssc[cssc]?.vesselsControlled || ''} 
                    onChange={(e) => updateCSSC(cssc, 'vesselsControlled', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.cssc[cssc]?.vesselsArrested || ''} 
                    onChange={(e) => updateCSSC(cssc, 'vesselsArrested', e.target.value)} 
                  />
                </td>
              </tr>
            ))}
            <tr className="bg-gray-100 font-bold">
              <td className={tdClasses}>Total</td>
              <td className={tdCenterClasses}>{csscList.reduce((acc, c) => acc + (Number(data.cssc[c]?.patrols) || 0), 0)}</td>
              <td className={tdCenterClasses}>-</td>
              <td className={tdCenterClasses}>{csscList.reduce((acc, c) => acc + (Number(data.cssc[c]?.canoesInspected) || 0), 0)}</td>
              <td className={tdCenterClasses}>{csscList.reduce((acc, c) => acc + (Number(data.cssc[c]?.canoesArrested) || 0), 0)}</td>
              <td className={tdCenterClasses}>{csscList.reduce((acc, c) => acc + (Number(data.cssc[c]?.vesselsControlled) || 0), 0)}</td>
              <td className={tdCenterClasses}>{csscList.reduce((acc, c) => acc + (Number(data.cssc[c]?.vesselsArrested) || 0), 0)}</td>
            </tr>
          </tbody>
        </table>
      </TableCard>

      {/* Tableau Marine Nationale */}
      <TableCard 
        title="III.3 : Tableau des Patrouilles de surveillance maritime par la Marine Nationale"
        actions={
          <div className="flex items-center gap-3">
            {saveSuccess === 'marine' && (
              <span className="text-emerald-600 text-xs font-bold animate-fade-in flex items-center gap-1">
                <Check size={14} /> Données enregistrées
              </span>
            )}
            <button 
              onClick={() => {
                setSaveSuccess('marine');
                setTimeout(() => setSaveSuccess(null), 3000);
              }}
              className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition-colors text-sm font-bold shadow-sm"
            >
              <Save size={16} />
              Enregistrer
            </button>
          </div>
        }
      >
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses} rowSpan={2}>Périodes</th>
              <th className={thCenterClasses} rowSpan={2}>Nombre de missions</th>
              <th className={thCenterClasses} rowSpan={2}>Nombre de jours en mer</th>
              <th className={thCenterClasses} colSpan={2}>Unités inspectées ou observées</th>
              <th className={thCenterClasses} colSpan={2}>Unités arraisonnées</th>
            </tr>
            <tr>
              <th className={thCenterClasses}>Pirogues</th>
              <th className={thCenterClasses}>Navires (pêche Ind.)</th>
              <th className={thCenterClasses}>Pirogues</th>
              <th className={thCenterClasses}>Navires (pêche Ind.)</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {months.map((month) => (
              <tr key={month} className={trHover}>
                <td className={`${tdClasses} font-medium`}>{month}</td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.marine[month]?.missions || ''} 
                    onChange={(e) => updateMarine(month, 'missions', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.marine[month]?.daysAtSea || ''} 
                    onChange={(e) => updateMarine(month, 'daysAtSea', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.marine[month]?.canoesInspected || ''} 
                    onChange={(e) => updateMarine(month, 'canoesInspected', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.marine[month]?.vesselsInspected || ''} 
                    onChange={(e) => updateMarine(month, 'vesselsInspected', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.marine[month]?.canoesArrested || ''} 
                    onChange={(e) => updateMarine(month, 'canoesArrested', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.marine[month]?.vesselsArrested || ''} 
                    onChange={(e) => updateMarine(month, 'vesselsArrested', e.target.value)} 
                  />
                </td>
              </tr>
            ))}
             <tr className="bg-gray-100 font-bold">
                <td className={tdClasses}>Total</td>
                <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.marine[m]?.missions) || 0), 0)}</td>
                <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.marine[m]?.daysAtSea) || 0), 0)}</td>
                <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.marine[m]?.canoesInspected) || 0), 0)}</td>
                <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.marine[m]?.vesselsInspected) || 0), 0)}</td>
                <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.marine[m]?.canoesArrested) || 0), 0)}</td>
                <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.marine[m]?.vesselsArrested) || 0), 0)}</td>
              </tr>
          </tbody>
        </table>
      </TableCard>

       {/* Tableau DPSP */}
       <TableCard 
        title="III.4 : Tableau des Patrouilles de surveillance maritime par la vedette DPSP"
        actions={
          <div className="flex items-center gap-3">
            {saveSuccess === 'dpsp' && (
              <span className="text-emerald-600 text-xs font-bold animate-fade-in flex items-center gap-1">
                <Check size={14} /> Données enregistrées
              </span>
            )}
            <button 
              onClick={() => {
                setSaveSuccess('dpsp');
                setTimeout(() => setSaveSuccess(null), 3000);
              }}
              className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition-colors text-sm font-bold shadow-sm"
            >
              <Save size={16} />
              Enregistrer
            </button>
          </div>
        }
      >
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses} rowSpan={2}>Périodes</th>
              <th className={thCenterClasses} rowSpan={2}>Nombre de missions</th>
              <th className={thCenterClasses} rowSpan={2}>Nombre de jours en mer</th>
              <th className={thCenterClasses} colSpan={2}>Unités inspectées ou observées</th>
              <th className={thCenterClasses} colSpan={2}>Unités arraisonnées</th>
            </tr>
            <tr>
              <th className={thCenterClasses}>Pirogues</th>
              <th className={thCenterClasses}>Navires (pêche Ind.)</th>
              <th className={thCenterClasses}>Pirogues</th>
              <th className={thCenterClasses}>Navires (pêche Ind.)</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {months.map((month) => (
              <tr key={month} className={trHover}>
                <td className={`${tdClasses} font-medium`}>{month}</td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.dpsp_vedette[month]?.missions || ''} 
                    onChange={(e) => updateDPSPVedette(month, 'missions', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.dpsp_vedette[month]?.daysAtSea || ''} 
                    onChange={(e) => updateDPSPVedette(month, 'daysAtSea', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.dpsp_vedette[month]?.canoesInspected || ''} 
                    onChange={(e) => updateDPSPVedette(month, 'canoesInspected', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.dpsp_vedette[month]?.vesselsInspected || ''} 
                    onChange={(e) => updateDPSPVedette(month, 'vesselsInspected', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.dpsp_vedette[month]?.canoesArrested || ''} 
                    onChange={(e) => updateDPSPVedette(month, 'canoesArrested', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.dpsp_vedette[month]?.vesselsArrested || ''} 
                    onChange={(e) => updateDPSPVedette(month, 'vesselsArrested', e.target.value)} 
                  />
                </td>
              </tr>
            ))}
             <tr className="bg-gray-100 font-bold">
                <td className={tdClasses}>Total</td>
                <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.dpsp_vedette[m]?.missions) || 0), 0)}</td>
                <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.dpsp_vedette[m]?.daysAtSea) || 0), 0)}</td>
                <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.dpsp_vedette[m]?.canoesInspected) || 0), 0)}</td>
                <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.dpsp_vedette[m]?.vesselsInspected) || 0), 0)}</td>
                <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.dpsp_vedette[m]?.canoesArrested) || 0), 0)}</td>
                <td className={tdCenterClasses}>{months.reduce((acc, m) => acc + (Number(data.dpsp_vedette[m]?.vesselsArrested) || 0), 0)}</td>
              </tr>
          </tbody>
        </table>
      </TableCard>

    </div>
  );
};
