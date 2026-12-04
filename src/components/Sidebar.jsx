import React from 'react';

export default function Sidebar({
  chatSessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onOpenManagementPanel,
  activeManagementPanel,
  agents,
  blockedCount
}) {
  const managementTabs = [
    { id: 'dashboard', label: 'Dashboard Agentes', icon: '📊', hint: 'Custos & Raciocínio' },
    { id: 'policies', label: 'Políticas & Limites', icon: '🛡️', hint: 'Escopo, Custo & Tempo' },
    { id: 'logs', label: 'Logs & Diffs Git', icon: '📜', hint: 'Auditoria & Bloqueios', badge: blockedCount > 0 ? `${blockedCount}` : null },
    { id: 'memory', label: 'Memória do Cluster', icon: '🧠', hint: 'Grafo Compartilhado' }
  ];

  return (
    <aside className="w-64 flex-shrink-0 bg-[#090c10] border-r border-[#242c38] flex flex-col justify-between font-mono text-xs select-none">
      {/* Top action: + Novo Chat */}
      <div className="p-3 border-b border-[#242c38]">
        <button
          onClick={onNewChat}
          className="w-full py-2 px-3 rounded-lg bg-[#161b22] hover:bg-[#21262d] text-[#e6edf3] font-bold text-xs flex items-center justify-between border border-[#30363d] transition-all shadow-sm"
        >
          <span className="flex items-center space-x-2">
            <span className="text-[#34d399] text-base leading-none">+</span>
            <span>Novo Chat</span>
          </span>
          <span className="text-[10px] text-[#6e7681]">Ctrl+N</span>
        </button>
      </div>

      {/* Middle: Scrollable Chat History + Management Panels */}
      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {/* Section 1: Histórico de Chats */}
        <div>
          <div className="px-2 py-1 text-[10px] text-[#6e7681] uppercase tracking-wider font-semibold flex items-center justify-between">
            <span>// HISTÓRICO DE CHATS</span>
            <span className="text-[9px] text-[#8b949e]">{chatSessions.length}</span>
          </div>

          <div className="space-y-1 mt-1">
            {chatSessions.map((session) => {
              const isActive = activeSessionId === session.id;
              const agentObj = agents.find(a => a.id === session.agentId);

              return (
                <button
                  key={session.id}
                  onClick={() => onSelectSession(session.id)}
                  className={`w-full text-left p-2 rounded-md transition-all flex flex-col space-y-1 group ${
                    isActive
                      ? 'bg-[#161b22] text-[#e6edf3] border border-[#38bdf8]/40 shadow-sm'
                      : 'text-[#8b949e] hover:bg-[#10151f] hover:text-[#e6edf3]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs truncate max-w-[170px] text-[#e6edf3]">
                      {session.title}
                    </span>
                    <span
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: agentObj?.color || '#38bdf8' }}
                    ></span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-[#6e7681]">
                    <span>{session.preview || 'Sessão iniciada'}</span>
                    <span>{session.timestamp}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Painéis de Gestão & Configuração */}
        <div>
          <div className="px-2 py-1 text-[10px] text-[#6e7681] uppercase tracking-wider font-semibold">
            // PAINÉIS DE GESTÃO
          </div>

          <div className="space-y-1 mt-1">
            {managementTabs.map((tab) => {
              const isCurrentOpen = activeManagementPanel === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => onOpenManagementPanel(isCurrentOpen ? null : tab.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-md transition-all flex items-center justify-between ${
                    isCurrentOpen
                      ? 'bg-[#1f2937] text-[#34d399] border-l-2 border-[#10b981] font-semibold'
                      : 'text-[#8b949e] hover:bg-[#10151f] hover:text-[#e6edf3]'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <span>{tab.icon}</span>
                    <div className="truncate">
                      <div className="text-xs truncate">{tab.label}</div>
                      <div className="text-[9px] text-[#6e7681] truncate">{tab.hint}</div>
                    </div>
                  </div>

                  {tab.badge && (
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#ef4444]/20 border border-[#ef4444]/50 text-[#f87171] animate-pulse">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Status Pill */}
      <div className="p-3 border-t border-[#242c38] bg-[#090c10] text-[11px] space-y-2">
        <div className="flex items-center justify-between text-[#8b949e]">
          <span className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping"></span>
            <span className="text-[#34d399] font-bold">3 AGENTES ONLINE</span>
          </span>
          <span className="text-[10px] text-[#6e7681]">[LOCAL_MESH]</span>
        </div>

        <div className="text-[9px] text-[#6e7681] leading-tight">
          Orquestrador Acadêmico MVP • Estética CLI
        </div>
      </div>
    </aside>
  );
}
