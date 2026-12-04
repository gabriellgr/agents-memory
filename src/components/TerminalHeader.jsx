import React, { useState, useEffect } from 'react';

export default function TerminalHeader({ activeTab, activeAgentCount, blockedCount }) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('pt-BR', { hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-12 border-b border-[#242c38] bg-[#0d1117] px-4 flex items-center justify-between select-none text-xs font-mono">
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-1.5 mr-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]/80 inline-block hover:opacity-100 transition-opacity"></span>
          <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]/80 inline-block hover:opacity-100 transition-opacity"></span>
          <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]/80 inline-block hover:opacity-100 transition-opacity"></span>
        </div>

        <div className="flex items-center text-[#8b949e]">
          <span className="text-[#34d399] font-semibold">agent-mesh</span>
          <span className="text-[#6e7681] mx-1">:</span>
          <span className="text-[#38bdf8]">~/workspace</span>
          <span className="text-[#f59e0b] ml-1.5">[git:main*]</span>
          <span className="text-[#10b981] ml-2 animate-pulse font-bold">&gt;_</span>
        </div>
      </div>

      <div className="hidden md:flex items-center space-x-2 text-[11px]">
        <span className="px-2 py-0.5 rounded border border-[#238636]/40 bg-[#238636]/10 text-[#34d399] flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-ping"></span>
          <span>CLUSTER: {activeAgentCount}/3 ONLINE</span>
        </span>
        
        <span className="px-2 py-0.5 rounded border border-[#06b6d4]/40 bg-[#06b6d4]/10 text-[#38bdf8]">
          POLÍTICAS: ATIVAS
        </span>

        {blockedCount > 0 && (
          <span className="px-2 py-0.5 rounded border border-[#ef4444]/40 bg-[#ef4444]/10 text-[#f87171] font-semibold">
            {blockedCount} AÇÕES INTERCEPTADAS
          </span>
        )}
      </div>

      <div className="flex items-center space-x-3 text-[#8b949e]">
        <span className="text-[11px] bg-[#161b22] px-2 py-0.5 rounded border border-[#30363d]">
          LOCAL: <span className="text-[#e6edf3] font-bold">{time || '08:00:00'}</span>
        </span>
        <span className="text-[#34d399] text-[11px] hidden sm:inline">
          [MOCK_MODE]
        </span>
      </div>
    </header>
  );
}
