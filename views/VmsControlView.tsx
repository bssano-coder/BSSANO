import React from 'react';
import { TableCard } from '../components/TableCard';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useData } from '../context/DataContext';

const COLORS = ['#0369a1', '#0ea5e9'];

export const VmsControlView: React.FC = () => {
  const { data, updateInspection, updateGenericTable } = useData();
  
  const tableClasses = "min-w-full divide-y divide-gray-200 text-sm";
  const thClasses = "px-4 py-3 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200";
  const thCenterClasses = "px-4 py-3 bg-gray-50 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200 border-l";
  const tdClasses = "px-4 py-3 whitespace-nowrap text-gray-700 border-b border-gray-100";
  const tdCenterClasses = "px-4 py-3 whitespace-nowrap text-center text-gray-700 border-b border-gray-100 border-l p-0";
  const trHover = "hover:bg-blue-50 transition-colors";
  const inputClasses = "w-full h-full bg-transparent border-none text-center focus:ring-2 focus:ring-blue-500 py-3";

  const nationalVms = Number(data.inspections.national['VMS_NAT']) || 0;
  const foreignVms = Number(data.inspections.national['VMS_FOR']) || 0;

  const vmsData = [
    { name: 'Navires Nationaux', value: nationalVms || 0 },
    { name: 'Navires Étrangers', value: foreignVms || 0 },
  ].filter(d => d.value > 0);

  const renderVmsRow = (tableId: string, rowId: string) => {
    const val2026 = Number(data.genericTables[tableId]?.[rowId]?.['2026']) || 0;
    const val2025 = Number(data.genericTables[tableId]?.[rowId]?.['2025']) || 0;
    const variation = val2026 - val2025;
    const evolution = val2025 !== 0 ? ((variation / val2025) * 100).toFixed(1) : '0';

    return (
      <>
        <td className={tdCenterClasses}>
          <input 
            type="number" 
            className={inputClasses} 
            value={data.genericTables[tableId]?.[rowId]?.['2026'] || ''} 
            onChange={(e) => updateGenericTable(tableId, rowId, '2026', e.target.value)} 
          />
        </td>
        <td className={tdCenterClasses}>
          <input 
            type="number" 
            className={inputClasses} 
            value={data.genericTables[tableId]?.[rowId]?.['2025'] || ''} 
            onChange={(e) => updateGenericTable(tableId, rowId, '2025', e.target.value)} 
          />
        </td>
        <td className={`${tdCenterClasses} font-medium ${variation >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
          {variation > 0 ? `+${variation}` : variation}
        </td>
        <td className={`${tdCenterClasses} font-bold ${Number(evolution) >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
          {val2025 !== 0 ? (Number(evolution) > 0 ? `+${evolution}%` : `${evolution}%`) : '-'}
        </td>
      </>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <TableCard title="Répartition VMS (Basé sur la saisie)">
          <div className="h-64 w-full">
            {vmsData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={vmsData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {vmsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 italic">Saisissez les données VMS plus bas</div>
            )}
          </div>
        </TableCard>
        
        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 flex flex-col justify-center">
          <h3 className="text-lg font-bold text-blue-900 mb-2">Suivi VMS</h3>
          <p className="text-blue-800 text-sm leading-relaxed">
            Saisissez le nombre de navires suivis par VMS pour mettre à jour les statistiques.
          </p>
        </div>
      </div>

      <h2 className="text-xl font-bold text-gray-800 border-b pb-2">IV : INSPECTION ET CONTROLE</h2>
      
      <TableCard title="Saisie Suivi VMS">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>Catégorie</th>
              <th className={thCenterClasses}>Nombre de navires suivis</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            <tr className={trHover}>
              <td className={tdClasses}>Navires Nationaux</td>
              <td className={tdCenterClasses}>
                <input 
                  type="number" 
                  className={inputClasses} 
                  value={data.inspections.national['VMS_NAT'] || ''} 
                  onChange={(e) => updateInspection('national', 'VMS_NAT', e.target.value)} 
                />
              </td>
            </tr>
            <tr className={trHover}>
              <td className={tdClasses}>Navires Étrangers</td>
              <td className={tdCenterClasses}>
                <input 
                  type="number" 
                  className={inputClasses} 
                  value={data.inspections.national['VMS_FOR'] || ''} 
                  onChange={(e) => updateInspection('national', 'VMS_FOR', e.target.value)} 
                />
              </td>
            </tr>
          </tbody>
        </table>
      </TableCard>
      
      {/* IV.1 */}
      <TableCard title="IV.1 : Tableau Suivi VMS des navires nationaux par type de pêche">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>Type de Licence de Pêche</th>
              <th className={thCenterClasses}>1er Trimestre 2026</th>
              <th className={thCenterClasses}>Rappel 1er Trimestre 2025</th>
              <th className={thCenterClasses}>Variation</th>
              <th className={thCenterClasses}>Evolution</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {['Démersale Côtière (LPDC)', 'Démersale Profonde (LPDP)', 'Pélagique Côtière (LPPC)', 'Pélagique Hauturière (LPPH)'].map((type) => (
              <tr key={type} className={trHover}>
                <td className={`${tdClasses} font-medium`}>{type}</td>
                {renderVmsRow('IV.1', type)}
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

      {/* IV.2 */}
      <TableCard title="IV.2 : Tableau Suivi VMS des navires étrangers par type de pêche">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>Nationalité</th>
              <th className={thClasses}>Type de licence</th>
              <th className={thCenterClasses}>1er Trimestre 2026</th>
              <th className={thCenterClasses}>Rappel 1er Trimestre 2025</th>
              <th className={thCenterClasses}>Variation</th>
              <th className={thCenterClasses}>Evolution en %</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {[
              { nat: 'ESPAGNOLE', type: 'Licence Pêche Démersale Profonde (LPDP)' },
              { nat: 'ESPAGNOLE', type: 'Licence Pêche Pélagique Hauturière (LPPH)' },
              { nat: 'FRANCAISE', type: 'Licence Pêche Pélagique Hauturière (LPPH)' }
            ].map((row) => (
              <tr key={`${row.nat}-${row.type}`} className={trHover}>
                <td className={`${tdClasses} font-bold`}>{row.nat}</td>
                <td className={tdClasses}>{row.type}</td>
                {renderVmsRow('IV.2', `${row.nat}-${row.type}`)}
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

      {/* IV.3 */}
      <TableCard title="IV.3 : Tableau récapitulatif du suivi VMS des navires nationaux et étrangers">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>Type de licence de pêche</th>
              <th className={thCenterClasses}>1er Trimestre 2026</th>
              <th className={thCenterClasses}>Rappel 1er Trimestre 2025</th>
              <th className={thCenterClasses}>Variation</th>
              <th className={thCenterClasses}>Evolution en %</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {['Navires nationaux', 'Navires étrangers'].map((type) => (
              <tr key={type} className={trHover}>
                <td className={`${tdClasses} font-medium`}>{type}</td>
                {renderVmsRow('IV.3', type)}
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

    </div>
  );
};
