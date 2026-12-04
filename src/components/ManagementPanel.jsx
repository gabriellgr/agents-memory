import React from 'react';
import DashboardView from '../views/DashboardView';
import PoliciesView from '../views/PoliciesView';
import SessionLogsView from '../views/SessionLogsView';
import SharedMemoryView from '../views/SharedMemoryView';

export default function ManagementPanel({
  activePanel,
  onClose,
  agents,
  onToggleAgentStatus,
  policies,
  onSavePolicy,
  selectedAgentId,
  setSelectedAgentId,
  sessions,
  memoryFacts,
  onAddMemoryFact
}) {
  if (!activePanel) return null;

  return (
    <div className="w-full md:w-[480px] lg:w-[540px] flex-shrink-0 border-l border-[#242c38] bg-[#0d1117] flex flex-col h-full font-mono text-xs z-30 shadow-2xl animate-fade-in">
      {/* Drawer Header */}
      <div className="h-10 px-4 border-b border-[#242c38] bg-[#161b22] flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-[#38bdf8] font-bold uppercase">
            // PAINEL: {activePanel}
          </span>
          <span className="text-[10px] text-[#6e7681]">[SPLIT_VIEW]</span>
        </div>

        <button
          onClick={onClose}
          className="text-[#8b949e] hover:text-[#ef4444] p-1 rounded hover:bg-[#21262d] transition-colors"
          title="Fechar painel de gestão"
        >
          ✕
        </button>
      </div>

      {/* Drawer Body with scroll */}
      <div className="flex-1 overflow-y-auto p-4">
        {activePanel === 'dashboard' && (
          <DashboardView
            agents={agents}
            onToggleAgentStatus={onToggleAgentStatus}
            onSelectAgentPolicy={(id) => setSelectedAgentId(id)}
            onNavigateToLogs={() => {}}
          />
        )}

        {activePanel === 'policies' && (
          <PoliciesView
            agents={agents}
            selectedAgentId={selectedAgentId}
            setSelectedAgentId={setSelectedAgentId}
            policies={policies}
            onSavePolicy={onSavePolicy}
          />
        )}

        {activePanel === 'logs' && (
          <SessionLogsView
            sessions={sessions}
            agents={agents}
            initialAgentFilter="all"
          />
        )}

        {activePanel === 'memory' && (
          <SharedMemoryView
            memoryFacts={memoryFacts}
            agents={agents}
            onAddMemoryFact={onAddMemoryFact}
          />
        )}
      </div>
    </div>
  );
}
