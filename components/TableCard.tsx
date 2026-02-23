import React from 'react';

interface TableCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const TableCard: React.FC<TableCardProps> = ({ title, subtitle, children }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-8">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-lg font-bold text-gray-800 uppercase">{title}</h3>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      <div className="overflow-x-auto w-full">
        {children}
      </div>
    </div>
  );
};
