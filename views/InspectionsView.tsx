import React, { useState } from 'react';
import { TableCard } from '../components/TableCard';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useData } from '../context/DataContext';
import { Trash2, Plus, Edit2, Check, X, Save } from 'lucide-react';
import { InspectionRecord } from '../types';

const COLORS = ['#0369a1', '#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd', '#0c4a6e', '#0284c7'];

export const InspectionsView: React.FC = () => {
  const { data, updateInspection, updateGenericTable, addInspectionRecord, updateInspectionRecord, deleteInspectionRecord } = useData();
  const [isAdding, setIsAdding] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{[key: string]: boolean}>({});
  
  const handleSaveFeedback = (tableId: string) => {
    setSaveStatus(prev => ({ ...prev, [tableId]: true }));
    setTimeout(() => {
      setSaveStatus(prev => ({ ...prev, [tableId]: false }));
    }, 2000);
  };
  const [newRecord, setNewRecord] = useState<Omit<InspectionRecord, 'id'>>({
    date: new Date().toISOString().split('T')[0],
    vesselName: '',
    nationality: 'SENEGALAISE',
    type: 'CANNEUR',
    result: 'Conforme'
  });
  
  const handleAdd = () => {
    addInspectionRecord(newRecord);
    setIsAdding(false);
    setNewRecord({
      date: new Date().toISOString().split('T')[0],
      vesselName: '',
      nationality: 'SENEGALAISE',
      type: 'CANNEUR',
      result: 'Conforme'
    });
  };

  const tableClasses = "min-w-full divide-y divide-gray-200 text-sm";
  const thClasses = "px-4 py-3 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200";
  const thCenterClasses = "px-4 py-3 bg-gray-50 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200 border-l";
  const tdClasses = "px-4 py-3 whitespace-nowrap text-gray-700 border-b border-gray-100";
  const tdCenterClasses = "px-4 py-3 whitespace-nowrap text-center text-gray-700 border-b border-gray-100 border-l p-0";
  const trHover = "hover:bg-blue-50 transition-colors";
  const inputClasses = "w-full h-full bg-transparent border-none text-center focus:ring-2 focus:ring-blue-500 py-3";

  const nationalOptions = ['CANNEUR', 'CC DEMC', 'CC DEMP', 'CP DEMC', 'CP DEMP', 'CP PELC', 'SENNEUR', 'PALANGRIER'];
  
  const nationalityData = Object.entries(data.inspections.nationality)
    .map(([name, value]) => ({ name, value: Number(value) || 0 }))
    .filter(d => d.value > 0);

  return (
    <div className="space-y-8 animate-fade-in">
      
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Saisie des Inspections</h2>
        <button 
          onClick={() => {
            if(confirm('Effacer toutes les données d\'inspection ?')) {
              window.location.reload();
            }
          }}
          className="flex items-center gap-2 text-rose-600 hover:text-rose-700 font-medium text-sm px-3 py-1 rounded-md border border-rose-200 hover:bg-rose-50 transition-colors"
        >
          <Trash2 size={16} />
          Effacer les totaux
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <TableCard title="Répartition par Nationalité (Basé sur la saisie)">
          <div className="h-64 w-full">
            {nationalityData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nationalityData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {nationalityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 italic">Saisissez des données par nationalité plus bas</div>
            )}
          </div>
        </TableCard>

        <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-100 flex flex-col justify-center">
          <h3 className="text-lg font-bold text-emerald-900 mb-2">Saisie des Inspections</h3>
          <p className="text-emerald-800 text-sm leading-relaxed">
            Les données saisies ici alimentent les statistiques de contrôle à quai et les arraisonnements.
          </p>
        </div>
      </div>

      {/* Journal des Inspections */}
      <TableCard title="Journal des Inspections à Quai">
        <div className="p-4 border-b border-gray-100 flex justify-end">
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors shadow-sm text-sm font-medium"
          >
            <Plus size={18} />
            Nouvelle Inspection
          </button>
        </div>
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>Date</th>
              <th className={thClasses}>Navire</th>
              <th className={thClasses}>Nationalité</th>
              <th className={thClasses}>Type</th>
              <th className={thClasses}>Résultat</th>
              <th className={thCenterClasses}>Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {isAdding && (
              <tr className="bg-emerald-50">
                <td className="px-4 py-2"><input type="date" className="w-full border rounded px-2 py-1" value={newRecord.date} onChange={e => setNewRecord({...newRecord, date: e.target.value})} /></td>
                <td className="px-4 py-2"><input type="text" placeholder="Nom du navire" className="w-full border rounded px-2 py-1" value={newRecord.vesselName} onChange={e => setNewRecord({...newRecord, vesselName: e.target.value})} /></td>
                <td className="px-4 py-2">
                  <select className="w-full border rounded px-2 py-1" value={newRecord.nationality} onChange={e => setNewRecord({...newRecord, nationality: e.target.value})}>
                    <option>SENEGALAISE</option>
                    <option>ESPAGNOLE</option>
                    <option>CHINOISE</option>
                    <option>GAMBIENNE</option>
                  </select>
                </td>
                <td className="px-4 py-2">
                  <select className="w-full border rounded px-2 py-1" value={newRecord.type} onChange={e => setNewRecord({...newRecord, type: e.target.value})}>
                    {nationalOptions.map(opt => <option key={opt}>{opt}</option>)}
                  </select>
                </td>
                <td className="px-4 py-2">
                  <select className="w-full border rounded px-2 py-1" value={newRecord.result} onChange={e => setNewRecord({...newRecord, result: e.target.value})}>
                    <option>Conforme</option>
                    <option>Infraction mineure</option>
                    <option>Arraisonnement</option>
                  </select>
                </td>
                <td className="px-4 py-2 text-center flex justify-center gap-2">
                  <button onClick={handleAdd} className="text-emerald-600 hover:text-emerald-700"><Check size={20} /></button>
                  <button onClick={() => setIsAdding(false)} className="text-rose-600 hover:text-rose-700"><X size={20} /></button>
                </td>
              </tr>
            )}
            {data.inspectionsList.length === 0 && !isAdding ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-400 italic">Aucune inspection enregistrée</td>
              </tr>
            ) : (
              data.inspectionsList.map((record) => (
                <tr key={record.id} className={trHover}>
                  <td className={tdClasses}>{record.date}</td>
                  <td className={tdClasses}>{record.vesselName}</td>
                  <td className={tdClasses}>{record.nationality}</td>
                  <td className={tdClasses}>{record.type}</td>
                  <td className={tdClasses}>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                      record.result === 'Conforme' ? 'bg-emerald-100 text-emerald-700' : 
                      record.result === 'Arraisonnement' ? 'bg-rose-100 text-rose-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {record.result}
                    </span>
                  </td>
                  <td className={tdCenterClasses}>
                    <div className="flex justify-center gap-3 px-4">
                      <button className="text-blue-600 hover:text-blue-700"><Edit2 size={16} /></button>
                      <button onClick={() => deleteInspectionRecord(record.id)} className="text-rose-600 hover:text-rose-700"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableCard>

      <h2 className="text-xl font-bold text-gray-800 border-b pb-2">IV.4 : Statistiques consolidées</h2>
      
      {/* IV.4.1 */}
      <TableCard title="IV.4.1 : Tableau nombre d’inspections de navires nationaux par option">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>Indicateurs</th>
              {nationalOptions.map(opt => (
                <th key={opt} className={thCenterClasses}>{opt}</th>
              ))}
              <th className={thCenterClasses}>Total</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            <tr className={trHover}>
              <td className={`${tdClasses} font-medium`}>Nombre</td>
              {nationalOptions.map(opt => (
                <td key={opt} className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.inspections.national[opt] || ''} 
                    onChange={(e) => updateInspection('national', opt, e.target.value)} 
                  />
                </td>
              ))}
              <td className={tdCenterClasses + " font-bold"}>
                {nationalOptions.reduce((acc, opt) => acc + (Number(data.inspections.national[opt]) || 0), 0)}
              </td>
            </tr>
          </tbody>
        </table>
      </TableCard>

      {/* IV.4.3 */}
      <TableCard title="IV.4.3 : Tableau nombre d’inspections par nationalité" subtitle="Saisissez le nombre pour chaque nationalité">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>Nationalités</th>
              <th className={thCenterClasses}>Nombre</th>
              <th className={thCenterClasses}>%</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {(() => {
              const nats = ['SENEGALAISE', 'ESPAGNOLE', 'CHINOISE', 'GAMBIENNE', 'IVOIRIENNE', 'MAURITANIENNE'];
              const total = nats.reduce((acc, nat) => acc + (Number(data.inspections.nationality[nat]) || 0), 0);
              return (
                <>
                  {nats.map(nat => {
                    const count = Number(data.inspections.nationality[nat]) || 0;
                    const percent = total > 0 ? ((count / total) * 100).toFixed(1) : '0';
                    return (
                      <tr key={nat} className={trHover}>
                        <td className={`${tdClasses} font-medium`}>{nat}</td>
                        <td className={tdCenterClasses}>
                          <input 
                            type="number" 
                            className={inputClasses} 
                            value={data.inspections.nationality[nat] || ''} 
                            onChange={(e) => updateInspection('nationality', nat, e.target.value)} 
                          />
                        </td>
                        <td className={tdCenterClasses + " font-medium text-blue-600"}>
                          {total > 0 ? `${percent}%` : '-'}
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-gray-50 font-bold">
                    <td className={tdClasses}>TOTAL</td>
                    <td className={tdCenterClasses}>{total}</td>
                    <td className={tdCenterClasses}>100%</td>
                  </tr>
                </>
              );
            })()}
          </tbody>
        </table>
      </TableCard>

      {/* IV.4.2 */}
      <div className="relative">
        <TableCard title="IV.4.2 : Tableau nombre d’inspections de navires étrangers par option">
          <div className="p-4 border-b border-gray-100 flex justify-end bg-white">
            <button 
              onClick={() => handleSaveFeedback('IV.4.2')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium shadow-sm ${
                saveStatus['IV.4.2'] 
                ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {saveStatus['IV.4.2'] ? <Check size={18} /> : <Save size={18} />}
              {saveStatus['IV.4.2'] ? 'Données enregistrées' : 'Enregistrer le tableau'}
            </button>
          </div>
          <table className={tableClasses}>
            <thead>
              <tr>
                <th className={thClasses}>Indicateurs</th>
                {['CC DEMC', 'CC DEMP', 'CP DEMC', 'CP DEMP', 'PALANGRIER', 'REEFER', 'SENNEUR', 'CANNEUR', 'SARDINIER'].map(opt => (
                  <th key={opt} className={thCenterClasses}>{opt}</th>
                ))}
                <th className={thCenterClasses}>Total général</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
               {['Nombre Trim.1', 'Part en %', 'Rappel Trim 1/ 2025', 'Variation', 'Evolution en %'].map((row) => {
                const options = ['CC DEMC', 'CC DEMP', 'CP DEMC', 'CP DEMP', 'PALANGRIER', 'REEFER', 'SENNEUR', 'CANNEUR', 'SARDINIER'];
                
                const totalCurrent = options.reduce((acc, opt) => acc + (Number(data.genericTables['IV.4.2']?.['Nombre Trim.1']?.[opt]) || 0), 0);
                const totalPrevious = options.reduce((acc, opt) => acc + (Number(data.genericTables['IV.4.2']?.['Rappel Trim 1/ 2025']?.[opt]) || 0), 0);
                const totalVariation = totalCurrent - totalPrevious;
                const totalEvolution = totalPrevious !== 0 ? ((totalVariation / totalPrevious) * 100).toFixed(1) : '0';

                return (
                  <tr key={row} className={trHover}>
                    <td className={`${tdClasses} font-medium`}>{row}</td>
                    {options.map(opt => {
                      const valCurrent = Number(data.genericTables['IV.4.2']?.['Nombre Trim.1']?.[opt]) || 0;
                      const valPrevious = Number(data.genericTables['IV.4.2']?.['Rappel Trim 1/ 2025']?.[opt]) || 0;
                      const variation = valCurrent - valPrevious;
                      const evolution = valPrevious !== 0 ? ((variation / valPrevious) * 100).toFixed(1) : '0';
                      const part = totalCurrent > 0 ? ((valCurrent / totalCurrent) * 100).toFixed(1) : '0';

                      if (row === 'Nombre Trim.1' || row === 'Rappel Trim 1/ 2025') {
                        return (
                          <td key={opt} className={tdCenterClasses}>
                            <input 
                              type="number" 
                              className={inputClasses} 
                              value={data.genericTables['IV.4.2']?.[row]?.[opt] || ''} 
                              onChange={(e) => updateGenericTable('IV.4.2', row, opt, e.target.value)} 
                            />
                          </td>
                        );
                      }

                      let displayValue = '';
                      let colorClass = 'text-gray-700';

                      if (row === 'Part en %') {
                        displayValue = `${part}%`;
                      } else if (row === 'Variation') {
                        displayValue = variation > 0 ? `+${variation}` : `${variation}`;
                        colorClass = variation > 0 ? 'text-emerald-600 font-medium' : variation < 0 ? 'text-rose-600 font-medium' : 'text-gray-400';
                      } else if (row === 'Evolution en %') {
                        displayValue = valPrevious !== 0 ? (Number(evolution) > 0 ? `+${evolution}%` : `${evolution}%`) : '-';
                        colorClass = Number(evolution) > 0 ? 'text-emerald-700 font-bold' : Number(evolution) < 0 ? 'text-rose-700 font-bold' : 'text-gray-400';
                      }

                      return (
                        <td key={opt} className={`${tdCenterClasses} ${colorClass} py-3`}>
                          {displayValue}
                        </td>
                      );
                    })}
                    <td className={tdCenterClasses + " font-bold bg-gray-50"}>
                      {row === 'Nombre Trim.1' ? totalCurrent :
                       row === 'Rappel Trim 1/ 2025' ? totalPrevious :
                       row === 'Part en %' ? '100%' :
                       row === 'Variation' ? (totalVariation > 0 ? `+${totalVariation}` : totalVariation) :
                       row === 'Evolution en %' ? (totalPrevious !== 0 ? (Number(totalEvolution) > 0 ? `+${totalEvolution}%` : `${totalEvolution}%`) : '-') :
                       ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableCard>
      </div>

      {/* IV.4.3 (Débarquements) */}
      <TableCard title="IV.4.3 : Tableau nombre d’inspections par nationalité" subtitle="Débarquements par nationalité">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>Nationalités</th>
              <th className={thCenterClasses}>Nombre</th>
              <th className={thCenterClasses}>%</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {(() => {
              const nats = ['SENEGALAISE', 'ESPAGNOLE', 'CHINOISE', 'GAMBIENNE', 'IVOIRIENNE', 'BISSAU GUINENNE', 'MAURITANIENNE', 'EGYPTIENNE', 'SAN SALVADORIENNE', 'PANAMEENNE', 'GUINEENNE', 'ANGOLAIS', 'TAIWANAISE', 'COREENNE'];
              const total = nats.reduce((acc, nat) => acc + (Number(data.genericTables['IV.4.3_deb']?.[nat]?.['count']) || 0), 0);
              return (
                <>
                  {nats.map(nat => {
                    const count = Number(data.genericTables['IV.4.3_deb']?.[nat]?.['count']) || 0;
                    const percent = total > 0 ? ((count / total) * 100).toFixed(1) : '0';
                    return (
                      <tr key={nat} className={trHover}>
                        <td className={`${tdClasses} font-medium`}>{nat}</td>
                        <td className={tdCenterClasses}>
                          <input 
                            type="number" 
                            className={inputClasses} 
                            value={data.genericTables['IV.4.3_deb']?.[nat]?.['count'] || ''} 
                            onChange={(e) => updateGenericTable('IV.4.3_deb', nat, 'count', e.target.value)} 
                          />
                        </td>
                        <td className={tdCenterClasses + " font-medium text-blue-600"}>
                          {total > 0 ? `${percent}%` : '-'}
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-gray-50 font-bold">
                    <td className={tdClasses}>TOTAL</td>
                    <td className={tdCenterClasses}>{total}</td>
                    <td className={tdCenterClasses}>100%</td>
                  </tr>
                </>
              );
            })()}
          </tbody>
        </table>
      </TableCard>

      <h2 className="text-xl font-bold text-gray-800 border-b pb-2 pt-4">IV.5 : Arraisonnements</h2>
      
      {/* IV.5.1 */}
      <TableCard title="IV.5.1 : Tableau nombre de navires nationaux arraisonnés par option">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>PREMIER TRIMESTRE 2026</th>
              {['CP DemC', 'CC DemC', 'CC DemP', 'CP DemP', 'CP PelC', 'Senneur', 'Canneur'].map(opt => (
                <th key={opt} className={thCenterClasses}>{opt}</th>
              ))}
              <th className={thCenterClasses}>Total</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
             <tr className={trHover}>
                <td className={`${tdClasses} text-gray-400 italic`}>Nombre</td>
                {['CP DemC', 'CC DemC', 'CC DemP', 'CP DemP', 'CP PelC', 'Senneur', 'Canneur'].map(opt => (
                  <td key={opt} className={tdCenterClasses}>
                    <input 
                      type="number" 
                      className={inputClasses} 
                      value={data.genericTables['IV.5.1']?.['Nombre']?.[opt] || ''} 
                      onChange={(e) => updateGenericTable('IV.5.1', 'Nombre', opt, e.target.value)} 
                    />
                  </td>
                ))}
                <td className={tdCenterClasses + " font-bold"}>
                  {['CP DemC', 'CC DemC', 'CC DemP', 'CP DemP', 'CP PelC', 'Senneur', 'Canneur'].reduce((acc, opt) => acc + (Number(data.genericTables['IV.5.1']?.['Nombre']?.[opt]) || 0), 0)}
                </td>
              </tr>
          </tbody>
        </table>
      </TableCard>

      {/* IV.5.2 */}
      <TableCard title="IV.5.2 : Tableau nombre de navires étrangers arraisonnés par option">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>PREMIER TRIMESTRE 2026</th>
              {['CP DemC', 'CC DemC', 'CC DemP', 'CP DemP', 'CP PelC', 'Senneur', 'Canneur'].map(opt => (
                <th key={opt} className={thCenterClasses}>{opt}</th>
              ))}
              <th className={thCenterClasses}>Total</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
             <tr className={trHover}>
                <td className={`${tdClasses} text-gray-400 italic`}>Nombre</td>
                {['CP DemC', 'CC DemC', 'CC DemP', 'CP DemP', 'CP PelC', 'Senneur', 'Canneur'].map(opt => (
                  <td key={opt} className={tdCenterClasses}>
                    <input 
                      type="number" 
                      className={inputClasses} 
                      value={data.genericTables['IV.5.2']?.['Nombre']?.[opt] || ''} 
                      onChange={(e) => updateGenericTable('IV.5.2', 'Nombre', opt, e.target.value)} 
                    />
                  </td>
                ))}
                <td className={tdCenterClasses + " font-bold"}>
                  {['CP DemC', 'CC DemC', 'CC DemP', 'CP DemP', 'CP PelC', 'Senneur', 'Canneur'].reduce((acc, opt) => acc + (Number(data.genericTables['IV.5.2']?.['Nombre']?.[opt]) || 0), 0)}
                </td>
              </tr>
          </tbody>
        </table>
      </TableCard>

      {/* IV.5.3 */}
      <TableCard title="IV.5.3 : Tableau des déclarations de préjudices et montants des conciliations">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>Période</th>
              <th className={thClasses}>Régions</th>
              <th className={thCenterClasses}>Nombre de cas de destruction de filets</th>
              <th className={thCenterClasses}>Montants estimés des dégâts F CFA</th>
              <th className={thCenterClasses}>Montant des conciliations F CFA</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {['DAKAR', 'THIES', 'SAINT-LOUIS'].map((region, idx) => (
              <tr key={region} className={trHover}>
                {idx === 0 && <td className={`${tdClasses} font-medium`} rowSpan={3}>PREMIER TRIMESTRE 2026</td>}
                <td className={tdClasses}>{region}</td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.genericTables['IV.5.3']?.[region]?.['cases'] || ''} 
                    onChange={(e) => updateGenericTable('IV.5.3', region, 'cases', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.genericTables['IV.5.3']?.[region]?.['damage'] || ''} 
                    onChange={(e) => updateGenericTable('IV.5.3', region, 'damage', e.target.value)} 
                  />
                </td>
                <td className={tdCenterClasses}>
                  <input 
                    type="number" 
                    className={inputClasses} 
                    value={data.genericTables['IV.5.3']?.[region]?.['conciliation'] || ''} 
                    onChange={(e) => updateGenericTable('IV.5.3', region, 'conciliation', e.target.value)} 
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

      {/* IV.6 */}
      <TableCard title="IV.6 : Tableau nombre d’embarquement des observateurs par type de pêche">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses} colSpan={2} rowSpan={2}>Période</th>
              <th className={thCenterClasses} colSpan={5}>Embarquement</th>
              <th className={thCenterClasses} rowSpan={2}>Total</th>
            </tr>
            <tr>
              <th className={thCenterClasses}>Canneurs</th>
              <th className={thCenterClasses}>Senneurs SN</th>
              <th className={thCenterClasses}>Senneurs UE</th>
              <th className={thCenterClasses}>Merlutiers</th>
              <th className={thCenterClasses}>Chalutiers SN</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {['Janvier', 'Février', 'Mars'].map((month, idx) => (
              <tr key={month} className={trHover}>
                {idx === 0 && <td className={`${tdClasses} font-medium bg-gray-50`} rowSpan={3}>Trimestre</td>}
                <td className={tdClasses}>{month}</td>
                {['Canneurs', 'Senneurs SN', 'Senneurs UE', 'Merlutiers', 'Chalutiers SN'].map(type => (
                  <td key={type} className={tdCenterClasses}>
                    <input 
                      type="number" 
                      className={inputClasses} 
                      value={data.genericTables['IV.6']?.[month]?.[type] || ''} 
                      onChange={(e) => updateGenericTable('IV.6', month, type, e.target.value)} 
                    />
                  </td>
                ))}
                <td className={tdCenterClasses + " font-bold"}>
                  {['Canneurs', 'Senneurs SN', 'Senneurs UE', 'Merlutiers', 'Chalutiers SN'].reduce((acc, type) => acc + (Number(data.genericTables['IV.6']?.[month]?.[type]) || 0), 0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

       {/* IV.7 */}
       <TableCard title="IV.7 : Tableau Certification de capture des produits de la pêche">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses} colSpan={2} rowSpan={2}>Période</th>
              <th className={thCenterClasses} colSpan={2}>Produits certifiés Direction</th>
              <th className={thCenterClasses} colSpan={2}>Produits certifiés Aéroport</th>
            </tr>
            <tr>
              <th className={thCenterClasses}>Nombre de certificat de capture</th>
              <th className={thCenterClasses}>Poids (tonnes)</th>
              <th className={thCenterClasses}>Nombre de certificat de capture</th>
              <th className={thCenterClasses}>Poids (tonnes)</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
             {['Janvier', 'Février', 'Mars'].map((month, idx) => (
              <tr key={month} className={trHover}>
                {idx === 0 && <td className={`${tdClasses} font-medium bg-gray-50`} rowSpan={3}>Trimestre</td>}
                <td className={tdClasses}>{month}</td>
                {['dir_count', 'dir_weight', 'air_count', 'air_weight'].map(field => (
                  <td key={field} className={tdCenterClasses}>
                    <input 
                      type="number" 
                      className={inputClasses} 
                      value={data.genericTables['IV.7']?.[month]?.[field] || ''} 
                      onChange={(e) => updateGenericTable('IV.7', month, field, e.target.value)} 
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

    </div>
  );
};
