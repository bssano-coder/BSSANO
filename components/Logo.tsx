import React from 'react';

export const DPSPLogo: React.FC<{ className?: string }> = ({ className = "w-12 h-12" }) => {
  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Background Circle */}
        <circle cx="50" cy="45" r="40" fill="#BAE6FD" />
        
        {/* Waves */}
        <path 
          d="M15 65 Q 25 60 35 65 T 55 65 T 75 65 T 85 65 L 85 75 L 15 75 Z" 
          fill="#0EA5E9" 
        />
        <path 
          d="M10 70 Q 20 65 30 70 T 50 70 T 70 70 T 90 70 L 90 80 L 10 80 Z" 
          fill="#0369A1" 
        />

        {/* Anchor */}
        <g fill="none" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          {/* Vertical shaft */}
          <line x1="50" y1="20" x2="50" y2="65" />
          {/* Top ring */}
          <circle cx="50" cy="15" r="4" />
          {/* Crossbar */}
          <line x1="38" y1="25" x2="62" y2="25" />
          {/* Bottom curve */}
          <path d="M30 50 Q 30 70 50 70 Q 70 70 70 50" />
          {/* Left hook */}
          <path d="M30 50 L 25 45 M30 50 L 35 45" />
          {/* Right hook */}
          <path d="M70 50 L 65 45 M70 50 L 75 45" />
        </g>

        {/* Snake/Rope */}
        <path 
          d="M50 20 Q 58 30 50 40 Q 42 50 50 60" 
          fill="none" 
          stroke="#374151" 
          strokeWidth="1.5" 
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[#0369A1] font-black text-[10px] mt-[-5px] tracking-tighter">DPSP</span>
    </div>
  );
};
