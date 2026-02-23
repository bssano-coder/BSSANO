import React from 'react';
import { TableCard } from '../components/TableCard';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useData } from '../context/DataContext';

const COLORS = ['#0369a1', '#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd', '#0c4a6e'];

const regionData = [
  { name: 'Thiès', value: 45 },
  { name: 'Dakar', value: 25 },
  { name: 'Saint-Louis', value: 15 },
  { name: 'Ziguinchor', value: 8 },
  { name: 'Fatick', value: 4 },
  { name: 'Louga', value: 3 },
];

export const SafetyView: React.FC = () => {
  const { data, updateGenericTable } = useData();
  const tableClasses = "min-w-full divide-y divide-gray-200 text-sm";
  const thClasses = "px-4 py-3 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200";
  const thCenterClasses = "px-4 py-3 bg-gray-50 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200 border-l";
  const tdClasses = "px-4 py-3 whitespace-nowrap text-gray-700 border-b border-gray-100";
  const tdCenterClasses = "px-4 py-3 whitespace-nowrap text-center text-gray-700 border-b border-gray-100 border-l p-0";
  const trHover = "hover:bg-blue-50 transition-colors";
  const inputClasses = "w-full h-full px-2 py-3 bg-transparent border-none focus:ring-2 focus:ring-blue-500 outline-none text-center text-sm";

  const renderInput = (tableName: string, rowKey: string, field: string) => (
    <input
      type="text"
      className={inputClasses}
      value={data.genericTables[tableName]?.[rowKey]?.[field] || ''}
      onChange={(e) => updateGenericTable(tableName, rowKey, field, e.target.value)}
    />
  );

  return (
    <div className="space-y-8 animate-fade-in">
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <TableCard title="Répartition des Évènements par Région">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={regionData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {regionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </TableCard>
        
        <div className="bg-orange-50 p-6 rounded-xl border border-orange-100 flex flex-col justify-center">
          <h3 className="text-lg font-bold text-orange-900 mb-2">Alerte Sécurité</h3>
          <p className="text-orange-800 text-sm leading-relaxed">
            La région de Thiès concentre la majorité des évènements marins ce trimestre. 
            Une vigilance accrue est recommandée pour les sorties en mer dans cette zone.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-bold text-orange-700 uppercase tracking-wider">Vigilance Orange</span>
          </div>
        </div>
      </div>

      <h2 className="text-xl font-bold text-gray-800 border-b pb-2">V : SECURITE DES PECHEURS ARTISANS</h2>
      
      {/* V.1 */}
      <TableCard title="V.1 : Tableau Bilan des évènements marins par trimestre">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>MOIS</th>
              <th className={thCenterClasses}>ACCIDENTS</th>
              <th className={thCenterClasses}>PORTES DISPARUS</th>
              <th className={thCenterClasses}>RESCAPES</th>
              <th className={thCenterClasses}>MORTS</th>
              <th className={thCenterClasses}>Montant estimé du matériel perdu en F CFA</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {['Janvier', 'Février', 'Mars'].map((month) => (
              <tr key={month} className={trHover}>
                <td className={`${tdClasses} font-medium`}>{month}</td>
                <td className={tdCenterClasses}>{renderInput('SAFETY_V1', month, 'accidents')}</td>
                <td className={tdCenterClasses}>{renderInput('SAFETY_V1', month, 'disparus')}</td>
                <td className={tdCenterClasses}>{renderInput('SAFETY_V1', month, 'rescapes')}</td>
                <td className={tdCenterClasses}>{renderInput('SAFETY_V1', month, 'morts')}</td>
                <td className={tdCenterClasses}>{renderInput('SAFETY_V1', month, 'montant')}</td>
              </tr>
            ))}
            <tr className="bg-gray-100 font-bold">
              <td className={tdClasses}>TOTAL</td>
              <td className={tdCenterClasses}>{renderInput('SAFETY_V1', 'TOTAL', 'accidents')}</td>
              <td className={tdCenterClasses}>{renderInput('SAFETY_V1', 'TOTAL', 'disparus')}</td>
              <td className={tdCenterClasses}>{renderInput('SAFETY_V1', 'TOTAL', 'rescapes')}</td>
              <td className={tdCenterClasses}>{renderInput('SAFETY_V1', 'TOTAL', 'morts')}</td>
              <td className={tdCenterClasses}>{renderInput('SAFETY_V1', 'TOTAL', 'montant')}</td>
            </tr>
          </tbody>
        </table>
      </TableCard>

      {/* V.2 */}
      <TableCard title="V.2 : Tableau Bilan des évènements marins par régions">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>REGIONS</th>
              <th className={thCenterClasses}>ACCIDENTS</th>
              <th className={thCenterClasses}>PORTES DISPARUS</th>
              <th className={thCenterClasses}>RESCAPES</th>
              <th className={thCenterClasses}>MORTS</th>
              <th className={thCenterClasses}>Montant estimé du matériel perdu en F CFA</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {['Thiès', 'Dakar', 'Ziguinchor', 'Fatick', 'Saint-Louis', 'Louga'].map((region) => (
               <tr key={region} className={trHover}>
                 <td className={`${tdClasses} font-medium`}>{region}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V2', region, 'accidents')}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V2', region, 'disparus')}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V2', region, 'rescapes')}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V2', region, 'morts')}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V2', region, 'montant')}</td>
               </tr>
            ))}
            {['TRIM 1 / 2026', 'RAPPEL TRIM 1 / 2025', 'Variation', 'Evolution %'].map((row, idx) => (
               <tr key={row} className={idx === 0 ? "bg-gray-100 font-bold" : trHover}>
                 <td className={`${tdClasses} ${idx === 0 ? '' : 'text-gray-500'}`}>{row}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V2', row, 'accidents')}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V2', row, 'disparus')}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V2', row, 'rescapes')}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V2', row, 'morts')}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V2', row, 'montant')}</td>
               </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

      {/* V.3 */}
      <TableCard title="V.3 : Typologie des accidents 2026">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>MOIS</th>
              <th className={thCenterClasses}>ACCIDENTS</th>
              <th className={thClasses}>NATURE</th>
              <th className={thClasses}>CAUSES</th>
              <th className={thClasses}>BILAN</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {['Janvier', 'Février', 'Mars'].map((month) => (
              <tr key={month} className={trHover}>
                <td className={`${tdClasses} font-medium`}>{month}</td>
                <td className={tdCenterClasses}>{renderInput('SAFETY_V3', month, 'accidents')}</td>
                <td className={`${tdClasses} p-0`}>{renderInput('SAFETY_V3', month, 'nature')}</td>
                <td className={`${tdClasses} p-0`}>{renderInput('SAFETY_V3', month, 'causes')}</td>
                <td className={`${tdClasses} p-0`}>{renderInput('SAFETY_V3', month, 'bilan')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

      {/* V.4 */}
      <TableCard title="V.4 : Synthèse des évènements marins de janvier à décembre 2026">
        <table className={tableClasses}>
          <thead>
            <tr>
              <th className={thClasses}>MOIS</th>
              <th className={thCenterClasses}>ACCIDENTS</th>
              <th className={thCenterClasses}>PORTES DISPARUS</th>
              <th className={thCenterClasses}>RESCAPES</th>
              <th className={thCenterClasses}>MORTS</th>
              <th className={thCenterClasses}>Montants estimés du matériel perdu en F CFA</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
             {['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'].map((month) => (
              <tr key={month} className={trHover}>
                <td className={`${tdClasses} font-medium`}>{month}</td>
                <td className={tdCenterClasses}>{renderInput('SAFETY_V4', month, 'accidents')}</td>
                <td className={tdCenterClasses}>{renderInput('SAFETY_V4', month, 'disparus')}</td>
                <td className={tdCenterClasses}>{renderInput('SAFETY_V4', month, 'rescapes')}</td>
                <td className={tdCenterClasses}>{renderInput('SAFETY_V4', month, 'morts')}</td>
                <td className={tdCenterClasses}>{renderInput('SAFETY_V4', month, 'montant')}</td>
              </tr>
            ))}
            {['TOTAL', 'Rappel 2025', 'Variation', 'Evolution %'].map((row, idx) => (
               <tr key={row} className={idx === 0 ? "bg-gray-100 font-bold" : trHover}>
                 <td className={`${tdClasses} ${idx === 0 ? '' : 'text-gray-500'}`}>{row}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V4', row, 'accidents')}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V4', row, 'disparus')}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V4', row, 'rescapes')}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V4', row, 'morts')}</td>
                 <td className={tdCenterClasses}>{renderInput('SAFETY_V4', row, 'montant')}</td>
               </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

    </div>
  );
};

