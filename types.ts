import React from 'react';

export interface MonthlyPatrols {
  missions: string;
  hours: string;
  detected: string;
  overflown: string;
  identified: string;
  infractions: string;
  zoneN: string;
  zoneC: string;
  zoneS: string;
}

export interface Mission {
  id: string;
  date: string;
  type: string;
  vessel: string;
  zone: 'N' | 'C' | 'S';
  infraction: boolean;
  description: string;
}

export interface InspectionRecord {
  id: string;
  date: string;
  vesselName: string;
  nationality: string;
  type: string;
  result: string;
}

export interface CSSCData {
  patrols: string;
  percent: string;
  canoesInspected: string;
  canoesArrested: string;
  vesselsControlled: string;
  vesselsArrested: string;
}

export interface MarinePatrolData {
  missions: string;
  daysAtSea: string;
  canoesInspected: string;
  vesselsInspected: string;
  canoesArrested: string;
  vesselsArrested: string;
}

export interface GenericTableData {
  [key: string]: string;
}

export interface User {
  username: string;
  role: 'admin' | 'stat' | 'plan';
}

export interface AppData {
  missions: Mission[];
  inspectionsList: InspectionRecord[];
  cssc: {
    [key: string]: CSSCData;
  };
  marine: {
    [key: string]: MarinePatrolData;
  };
  dpsp_vedette: {
    [key: string]: MarinePatrolData;
  };
  genericTables: {
    [key: string]: {
      [key: string]: GenericTableData;
    };
  };
  patrols: {
    [key: string]: MonthlyPatrols;
  };
  inspections: {
    national: { [key: string]: string };
    foreign: { [key: string]: string };
    nationality: { [key: string]: string };
  };
}

export enum AppView {
  OVERVIEW = 'OVERVIEW',
  REPORTING = 'REPORTING',
  QUARTERLY_REPORT = 'QUARTERLY_REPORT',
  PATROLS = 'PATROLS',
  VMS_CONTROL = 'VMS_CONTROL',
  INSPECTIONS = 'INSPECTIONS',
  SAFETY = 'SAFETY'
}

export interface NavItem {
  id: AppView;
  label: string;
  icon: React.ReactNode;
}
