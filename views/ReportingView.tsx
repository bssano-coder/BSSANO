import React, { useRef } from 'react';
import { TableCard } from '../components/TableCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, Trash2, Loader2, MessageSquare, FileCheck } from 'lucide-react';
import { useData } from '../context/DataContext';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const COLORS = ['#0369a1', '#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd'];

export const ReportingView: React.FC = () => {
  const { data, updateGenericTable } = useData();
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = React.useState(false);
  const months = ['Janvier', 'Février', 'Mars'];

  const quarterlyData = [
    { name: 'T1 2026', patrouilles: months.reduce((acc: number, m: string) => acc + (Number(data.patrols[m].missions) || 0), 0), incidents: 0 },
  ];

  let totalInspections = 0;
  const inspectionDistribution = Object.entries(data.inspections.national).map(([key, value]) => {
    const val = Number(value) || 0;
    totalInspections += val;
    return { name: key, value: val };
  }).filter(item => item.value > 0);

  const activityData = months.map(m => ({
    name: m,
    patrouilles: Number(data.patrols[m].missions) || 0,
    inspections: totalInspections / 3,
  }));

  const comments = data.genericTables['REPORT_COMMENTS']?.['GENERAL']?.['text'] || '';

  // VMS Data extraction
  let csscSummary = { patrols: 0, canoes: 0, vessels: 0 };
  Object.values(data.cssc).forEach((curr: any) => {
    csscSummary.patrols += (Number(curr.patrols) || 0);
    csscSummary.canoes += (Number(curr.canoesInspected) || 0);
    csscSummary.vessels += (Number(curr.vesselsControlled) || 0);
  });

  // Safety Data extraction
  const safetySummary = months.reduce((acc, m) => ({
    accidents: acc.accidents + (Number(data.genericTables['SAFETY_V1']?.[m]?.['accidents']) || 0),
    morts: acc.morts + (Number(data.genericTables['SAFETY_V1']?.[m]?.['morts']) || 0),
    disparus: acc.disparus + (Number(data.genericTables['SAFETY_V1']?.[m]?.['disparus']) || 0),
    rescapes: acc.rescapes + (Number(data.genericTables['SAFETY_V1']?.[m]?.['rescapes']) || 0),
  }), { accidents: 0, morts: 0, disparus: 0, rescapes: 0 });

  const exportToPDF = async () => {
    if (!reportRef.current) return;
    
    setIsExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      // If content is longer than one page, we might need to handle it, 
      // but for now let's assume it fits or scales down.
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Rapport_Global_DPSP_T1_2026.pdf`);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Erreur lors de l\'exportation du PDF');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Rapport Global d'Activités</h2>
        <div className="flex gap-4">
          <button 
            onClick={() => {
              if(confirm('Tout réinitialiser ?')) {
                localStorage.removeItem('dpsp_stats_data');
                window.location.reload();
              }
            }}
            className="flex items-center gap-2 text-rose-600 hover:text-rose-700 font-medium text-sm px-3 py-1 rounded-md border border-rose-200 hover:bg-rose-50 transition-colors"
          >
            <Trash2 size={16} />
            Effacer tout
          </button>
          <button 
            onClick={exportToPDF}
            disabled={isExporting}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
            <span className="font-bold">{isExporting ? 'Génération...' : 'Exporter le Rapport de Sortie (PDF)'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white p-6 rounded-xl border border-blue-100 shadow-sm">
          <div className="flex items-center gap-2 mb-4 text-blue-800">
            <MessageSquare size={20} />
            <h3 className="font-bold">Commentaires et Analyse Globale</h3>
          </div>
          <textarea
            className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
            placeholder="Saisissez ici les commentaires généraux sur l'ensemble des activités (Patrouilles, VMS, Inspections, Sécurité)..."
            value={comments}
            onChange={(e) => updateGenericTable('REPORT_COMMENTS', 'GENERAL', 'text', e.target.value)}
          />
        </div>
      </div>

      <div ref={reportRef} className="bg-white p-10 space-y-10 border border-gray-200 shadow-sm">
        {/* PDF Header */}
        <div className="flex justify-between items-start border-b-2 border-blue-800 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center border border-blue-100">
              <span className="text-blue-800 font-black text-xl">DPSP</span>
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-900 uppercase">Rapport de Sortie d'Activités</h1>
              <p className="text-blue-700 font-bold">Direction de la Protection et de la Surveillance des Pêches</p>
              <p className="text-gray-500 text-sm">Période : 1er Trimestre 2026 (Janvier - Mars)</p>
            </div>
          </div>
          <div className="text-right">
            <div className="bg-blue-800 text-white px-4 py-1 rounded text-xs font-bold mb-1">DOCUMENT OFFICIEL</div>
            <p className="text-gray-400 text-[10px]">Généré le {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {/* Section 1: Patrouilles et Surveillance */}
        <div className="space-y-4">
          <h2 className="text-lg font-black text-blue-800 border-b border-blue-200 pb-2 uppercase flex items-center gap-2">
            <div className="w-2 h-6 bg-blue-800"></div>
            I. Patrouilles et Surveillance
          </h2>
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <p className="text-[10px] text-blue-600 font-bold uppercase mb-1 text-center">Missions de Patrouille</p>
              <p className="text-3xl font-black text-blue-900 text-center">{quarterlyData[0].patrouilles}</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <p className="text-[10px] text-blue-600 font-bold uppercase mb-1 text-center">Heures de Vol/Mer</p>
              <p className="text-3xl font-black text-blue-900 text-center">
                {months.reduce((acc, m) => acc + (Number(data.patrols[m].hours) || 0), 0)}h
              </p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <p className="text-[10px] text-blue-600 font-bold uppercase mb-1 text-center">Infractions Détectées</p>
              <p className="text-3xl font-black text-blue-900 text-center">
                {months.reduce((acc, m) => acc + (Number(data.patrols[m].infractions) || 0), 0)}
              </p>
            </div>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 10}} />
                <YAxis tick={{fontSize: 10}} />
                <Tooltip />
                <Bar dataKey="patrouilles" name="Patrouilles" fill="#0369a1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Section 2: Suivi VMS (CSSC) */}
        <div className="space-y-4">
          <h2 className="text-lg font-black text-blue-800 border-b border-blue-200 pb-2 uppercase flex items-center gap-2">
            <div className="w-2 h-6 bg-blue-800"></div>
            II. Suivi VMS (CSSC)
          </h2>
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <p className="text-[10px] text-slate-600 font-bold uppercase mb-1 text-center">Navires Contrôlés</p>
              <p className="text-2xl font-black text-slate-900 text-center">{csscSummary.vessels}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <p className="text-[10px] text-slate-600 font-bold uppercase mb-1 text-center">Pirogues Inspectées</p>
              <p className="text-2xl font-black text-slate-900 text-center">{csscSummary.canoes}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <p className="text-[10px] text-slate-600 font-bold uppercase mb-1 text-center">Patrouilles VMS</p>
              <p className="text-2xl font-black text-slate-900 text-center">{csscSummary.patrols}</p>
            </div>
          </div>
        </div>

        {/* Section 3: Inspections et Contrôles */}
        <div className="space-y-4">
          <h2 className="text-lg font-black text-blue-800 border-b border-blue-200 pb-2 uppercase flex items-center gap-2">
            <div className="w-2 h-6 bg-blue-800"></div>
            III. Inspections et Contrôles
          </h2>
          <div className="grid grid-cols-2 gap-8">
            <div className="bg-emerald-50 p-6 rounded-lg border border-emerald-100 flex flex-col items-center justify-center">
              <p className="text-xs text-emerald-600 font-bold uppercase mb-2">Total Inspections Nationales</p>
              <p className="text-4xl font-black text-emerald-900">{totalInspections}</p>
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={inspectionDistribution.length > 0 ? inspectionDistribution : [{name: 'Aucune', value: 1}]}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {inspectionDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{fontSize: '10px'}} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Section 4: Sécurité des Pêcheurs Artisans */}
        <div className="space-y-4">
          <h2 className="text-lg font-black text-blue-800 border-b border-blue-200 pb-2 uppercase flex items-center gap-2">
            <div className="w-2 h-6 bg-blue-800"></div>
            IV. Sécurité des Pêcheurs Artisans
          </h2>
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-rose-50 p-3 rounded-lg border border-rose-100 text-center">
              <p className="text-[9px] text-rose-600 font-bold uppercase mb-1">Accidents</p>
              <p className="text-xl font-black text-rose-900">{safetySummary.accidents}</p>
            </div>
            <div className="bg-rose-50 p-3 rounded-lg border border-rose-100 text-center">
              <p className="text-[9px] text-rose-600 font-bold uppercase mb-1">Morts</p>
              <p className="text-xl font-black text-rose-900">{safetySummary.morts}</p>
            </div>
            <div className="bg-rose-50 p-3 rounded-lg border border-rose-100 text-center">
              <p className="text-[9px] text-rose-600 font-bold uppercase mb-1">Disparus</p>
              <p className="text-xl font-black text-rose-900">{safetySummary.disparus}</p>
            </div>
            <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100 text-center">
              <p className="text-[9px] text-emerald-600 font-bold uppercase mb-1">Rescapés</p>
              <p className="text-xl font-black text-emerald-900">{safetySummary.rescapes}</p>
            </div>
          </div>
        </div>

        {/* Comments Section in PDF */}
        <div className="space-y-4">
          <h3 className="text-sm font-black text-gray-800 border-l-4 border-blue-800 pl-2 uppercase">Analyse et Recommandations</h3>
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 text-sm text-gray-700 leading-relaxed min-h-[100px] whitespace-pre-wrap italic">
            {comments || "Aucun commentaire saisi pour ce rapport global."}
          </div>
        </div>

        {/* Footer PDF */}
        <div className="pt-10 border-t border-gray-100 flex justify-between items-center opacity-50">
          <div className="flex items-center gap-2">
            <FileCheck size={14} />
            <span className="text-[10px] font-bold uppercase tracking-widest">statdpsp - Rapport de Sortie Global</span>
          </div>
          <p className="text-[10px]">Généré le {new Date().toLocaleDateString()} - Page 1 sur 1</p>
        </div>
      </div>
    </div>
  );
};
