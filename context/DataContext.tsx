import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppData, MonthlyPatrols, Mission, InspectionRecord, MarinePatrolData, CSSCData } from '../types';

interface DataContextType {
  data: AppData;
  updatePatrol: (month: string, field: keyof MonthlyPatrols, value: string) => void;
  updateInspection: (category: 'national' | 'foreign' | 'nationality', key: string, value: string) => void;
  updateCSSC: (csscName: string, field: string, value: string) => void;
  updateMarine: (month: string, field: string, value: string) => void;
  updateDPSPVedette: (month: string, field: string, value: string) => void;
  updateGenericTable: (tableName: string, rowKey: string, field: string, value: string) => void;
  addMission: (mission: Omit<Mission, 'id'>) => void;
  updateMission: (id: string, mission: Partial<Mission>) => void;
  deleteMission: (id: string) => void;
  addInspectionRecord: (record: Omit<InspectionRecord, 'id'>) => void;
  updateInspectionRecord: (id: string, record: Partial<InspectionRecord>) => void;
  deleteInspectionRecord: (id: string) => void;
}

const initialPatrol = (): MonthlyPatrols => ({
  missions: '', hours: '', detected: '', overflown: '', identified: '', infractions: '', zoneN: '', zoneC: '', zoneS: ''
});

const initialCSSC = () => ({
  patrols: '', percent: '', canoesInspected: '', canoesArrested: '', vesselsControlled: '', vesselsArrested: ''
});

const initialMarine = (): MarinePatrolData => ({
  missions: '', daysAtSea: '', canoesInspected: '', vesselsInspected: '', canoesArrested: '', vesselsArrested: ''
});

const initialData: AppData = {
  missions: [],
  inspectionsList: [],
  cssc: {},
  genericTables: {},
  marine: {
    'Janvier': initialMarine(),
    'Février': initialMarine(),
    'Mars': initialMarine(),
  },
  dpsp_vedette: {
    'Janvier': initialMarine(),
    'Février': initialMarine(),
    'Mars': initialMarine(),
  },
  patrols: {
    'Janvier': initialPatrol(),
    'Février': initialPatrol(),
    'Mars': initialPatrol(),
  },
  inspections: {
    national: {},
    foreign: {},
    nationality: {},
  }
};

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppData>(() => {
    const saved = localStorage.getItem('dpsp_stats_data');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure new fields exist for backward compatibility
      return {
        ...initialData,
        ...parsed,
        missions: parsed.missions || [],
        inspectionsList: parsed.inspectionsList || [],
        cssc: parsed.cssc || {},
        marine: parsed.marine || initialData.marine,
        dpsp_vedette: parsed.dpsp_vedette || initialData.dpsp_vedette,
        genericTables: parsed.genericTables || {}
      };
    }
    return initialData;
  });

  useEffect(() => {
    localStorage.setItem('dpsp_stats_data', JSON.stringify(data));
  }, [data]);

  const updatePatrol = (month: string, field: keyof MonthlyPatrols, value: string) => {
    setData(prev => ({
      ...prev,
      patrols: {
        ...prev.patrols,
        [month]: {
          ...prev.patrols[month],
          [field]: value
        }
      }
    }));
  };

  const updateInspection = (category: 'national' | 'foreign' | 'nationality', key: string, value: string) => {
    setData(prev => ({
      ...prev,
      inspections: {
        ...prev.inspections,
        [category]: {
          ...prev.inspections[category],
          [key]: value
        }
      }
    }));
  };

  const updateCSSC = (csscName: string, field: string, value: string) => {
    setData(prev => ({
      ...prev,
      cssc: {
        ...prev.cssc,
        [csscName]: {
          ...(prev.cssc[csscName] || initialCSSC()),
          [field]: value
        }
      }
    }));
  };

  const updateMarine = (month: string, field: string, value: string) => {
    setData(prev => ({
      ...prev,
      marine: {
        ...prev.marine,
        [month]: {
          ...prev.marine[month],
          [field]: value
        }
      }
    }));
  };

  const updateDPSPVedette = (month: string, field: string, value: string) => {
    setData(prev => ({
      ...prev,
      dpsp_vedette: {
        ...prev.dpsp_vedette,
        [month]: {
          ...prev.dpsp_vedette[month],
          [field]: value
        }
      }
    }));
  };

  const updateGenericTable = (tableName: string, rowKey: string, field: string, value: string) => {
    setData(prev => ({
      ...prev,
      genericTables: {
        ...prev.genericTables,
        [tableName]: {
          ...(prev.genericTables[tableName] || {}),
          [rowKey]: {
            ...(prev.genericTables[tableName]?.[rowKey] || {}),
            [field]: value
          }
        }
      }
    }));
  };

  const addMission = (mission: Omit<Mission, 'id'>) => {
    const newMission = { ...mission, id: crypto.randomUUID() };
    setData(prev => ({ ...prev, missions: [...prev.missions, newMission] }));
  };

  const updateMission = (id: string, mission: Partial<Mission>) => {
    setData(prev => ({
      ...prev,
      missions: prev.missions.map(m => m.id === id ? { ...m, ...mission } : m)
    }));
  };

  const deleteMission = (id: string) => {
    setData(prev => ({ ...prev, missions: prev.missions.filter(m => m.id !== id) }));
  };

  const addInspectionRecord = (record: Omit<InspectionRecord, 'id'>) => {
    const newRecord = { ...record, id: crypto.randomUUID() };
    setData(prev => ({ ...prev, inspectionsList: [...prev.inspectionsList, newRecord] }));
  };

  const updateInspectionRecord = (id: string, record: Partial<InspectionRecord>) => {
    setData(prev => ({
      ...prev,
      inspectionsList: prev.inspectionsList.map(r => r.id === id ? { ...r, ...record } : r)
    }));
  };

  const deleteInspectionRecord = (id: string) => {
    setData(prev => ({ ...prev, inspectionsList: prev.inspectionsList.filter(r => r.id !== id) }));
  };

  return (
    <DataContext.Provider value={{ 
      data, updatePatrol, updateInspection, updateCSSC, updateMarine, updateDPSPVedette, updateGenericTable,
      addMission, updateMission, deleteMission,
      addInspectionRecord, updateInspectionRecord, deleteInspectionRecord
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
};
