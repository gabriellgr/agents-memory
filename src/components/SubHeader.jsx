import React from 'react';

export default function SubHeader({
  sidebarOpen,
  setSidebarOpen,
  currentChatTitle,
  onNewChat,
  onOpenSettings,
  splitPanelOpen,
  onToggleSplitPanel,
  onOpenWizard
}) {
  return (
    <div className="h-9 border-b border-[#242c38] bg-[#0d1117] px-3 flex items-center justify-between text-xs font-mono select-none flex-shrink-0">
      {/* Left: Sidebar toggle + breadcrumb */}
      <div className="flex items-center space-x-2 truncate">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          title={sidebarOpen ? "Recolher barra lateral" : "Expandir barra lateral"}
          className="p-1 rounded text-[#8b949e] hover:text-[#e6edf3] hover:bg-[#161b22] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="1.75" />
            <path d="M9 3v18" strokeWidth="1.75" />
          </svg>
        </button>

        <div className="flex items-center space-x-1.5 text-[#8b949e] truncate text-[11px]">
          <span className="text-[#6e7681]">EXECUTIVE ASSISTENT</span>
          <span className="text-[#484f58]">/</span>
          <span className="text-[#e6edf3] font-semibold truncate">{currentChatTitle || 'Mockup De Orquestrador...'}</span>
        </div>
      </div>

      {/* Right actions: Wizard (Pixel Art), + (new chat), ⋮ (settings), ◫ (split view) */}
      <div className="flex items-center space-x-1.5 text-[#8b949e]">
        <button
          onClick={onOpenWizard}
          title="Abrir Assistente de Configuração / Tema com Pixel Art"
          className="px-2 py-0.5 rounded bg-[#161b22] hover:bg-[#21262d] text-[#ea580c] hover:text-[#fb923c] border border-[#ea580c]/30 flex items-center space-x-1 text-[11px] font-bold transition-all"
        >
          <span>👾</span>
          <span className="hidden sm:inline">Setup Claude</span>
        </button>

        <button
          onClick={onNewChat}
          title="Nova sessão de chat"
          className="p-1 rounded hover:text-[#34d399] hover:bg-[#161b22] transition-colors text-sm font-bold"
        >
          +
        </button>

        <button
          onClick={onOpenSettings}
          title="Configurações e Painéis"
          className="p-1 rounded hover:text-[#e6edf3] hover:bg-[#161b22] transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
        </button>

        <button
          onClick={onToggleSplitPanel}
          title={splitPanelOpen ? "Fechar painel lateral" : "Abrir painel lateral de gestão"}
          className={`p-1 rounded transition-colors ${
            splitPanelOpen ? 'text-[#38bdf8] bg-[#161b22]' : 'hover:text-[#e6edf3] hover:bg-[#161b22]'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="1.75" />
            <path d="M15 3v18" strokeWidth="1.75" />
          </svg>
        </button>
      </div>
    </div>
  );
}
