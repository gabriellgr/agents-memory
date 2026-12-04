import React, { useState } from 'react';
import DiffViewer from '../components/DiffViewer';

export default function SessionLogsView({ sessions, agents, initialAgentFilter = 'all' }) {
  const [selectedAgentFilter, setSelectedAgentFilter] = useState(initialAgentFilter);
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedSessionIds, setExpandedSessionIds] = useState(
    sessions.slice(0, 2).map(s => s.id)
  );

  const toggleExpand = (id) => {
    if (expandedSessionIds.includes(id)) {
      setExpandedSessionIds(expandedSessionIds.filter(item => item !== id));
    } else {
      setExpandedSessionIds([...expandedSessionIds, id]);
    }
  };

  const filteredSessions = sessions.filter(session => {
    if (selectedAgentFilter !== 'all' && session.agentId !== selectedAgentFilter) return false;
    if (statusFilter !== 'all' && session.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6 font-mono">
      <div className="border border-[#242c38] rounded bg-[#0d1117] p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#242c38] pb-3">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[#34d399] font-bold text-sm">// HISTÓRICO & LOGS DE SESSÃO</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/30">
                AUDIT_TRAIL
              </span>
            </div>
            <p className="text-xs text-[#8b949e] mt-1">
              Rastreamento de prompts, tempos de execução, diffs em disco e bloqueios automáticos de política.
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="text-[#6e7681]">SESSÕES:</span>
            <span className="text-[#e6edf3] font-bold bg-[#161b22] px-2 py-0.5 rounded border border-[#30363d]">
              {filteredSessions.length} / {sessions.length}
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 items-center justify-between">
          <div className="flex items-center space-x-1 overflow-x-auto text-xs py-1">
            <span className="text-[#6e7681] text-[11px] mr-1">AGENTE:</span>
            <button
              onClick={() => setSelectedAgentFilter('all')}
              className={`px-2.5 py-1 rounded text-xs transition-colors ${
                selectedAgentFilter === 'all'
                  ? 'bg-[#1f2937] text-[#34d399] font-bold border border-[#10b981]/50'
                  : 'bg-[#10151f] text-[#8b949e] hover:text-[#e6edf3] border border-[#242c38]'
              }`}
            >
              Todos
            </button>
            {agents.map(agent => (
              <button
                key={agent.id}
                onClick={() => setSelectedAgentFilter(agent.id)}
                className={`px-2.5 py-1 rounded text-xs transition-colors flex items-center space-x-1.5 ${
                  selectedAgentFilter === agent.id
                    ? 'bg-[#1f2937] text-[#38bdf8] font-bold border border-[#38bdf8]/50'
                    : 'bg-[#10151f] text-[#8b949e] hover:text-[#e6edf3] border border-[#242c38]'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: agent.color }}></span>
                <span>{agent.name}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-1 text-xs">
            <span className="text-[#6e7681] text-[11px] mr-1">STATUS:</span>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-2 py-1 rounded text-xs ${
                statusFilter === 'all'
                  ? 'bg-[#21262d] text-[#e6edf3] font-bold'
                  : 'text-[#8b949e] hover:text-[#e6edf3]'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setStatusFilter('success')}
              className={`px-2 py-1 rounded text-xs ${
                statusFilter === 'success'
                  ? 'bg-[#10b981]/20 text-[#34d399] font-bold border border-[#10b981]/40'
                  : 'text-[#8b949e] hover:text-[#34d399]'
              }`}
            >
              Sucessos
            </button>
            <button
              onClick={() => setStatusFilter('blocked')}
              className={`px-2 py-1 rounded text-xs ${
                statusFilter === 'blocked'
                  ? 'bg-[#ef4444]/20 text-[#f87171] font-bold border border-[#ef4444]/40'
                  : 'text-[#8b949e] hover:text-[#f87171]'
              }`}
            >
              Bloqueados
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredSessions.map((session) => {
          const isExpanded = expandedSessionIds.includes(session.id);
          const isBlocked = session.status === 'blocked';
          const agent = agents.find(a => a.id === session.agentId) || { color: '#8b949e', name: session.agentName };

          return (
            <div
              key={session.id}
              className={`border rounded-lg bg-[#0d1117] transition-all overflow-hidden ${
                isBlocked
                  ? 'border-[#ef4444]/60 shadow-[0_0_15px_rgba(239,68,68,0.1)]'
                  : 'border-[#242c38] hover:border-[#30363d]'
              }`}
            >
              <div
                onClick={() => toggleExpand(session.id)}
                className="p-3.5 bg-[#161b22]/50 hover:bg-[#161b22] cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-3 select-none"
              >
                <div className="flex items-start space-x-3 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0"
                    style={{ backgroundColor: agent.color }}
                  ></span>

                  <div className="min-w-0">
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                      <span className="font-bold text-xs text-[#e6edf3]">{session.agentName}</span>
                      <span className="text-[#6e7681] text-[11px]">•</span>
                      <span className="text-[#8b949e] text-[11px]">{session.timestamp}</span>

                      {isBlocked ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#ef4444]/20 border border-[#ef4444] text-[#f87171] animate-pulse">
                          🚨 {session.badge}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#10b981]/15 border border-[#10b981]/40 text-[#34d399]">
                          ✓ {session.badge}
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-[#38bdf8] font-mono mt-1 truncate">
                      $ {session.command}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-4 self-end md:self-auto text-xs text-[#8b949e] flex-shrink-0">
                  <div>
                    <span className="text-[#6e7681]">tempo:</span>{' '}
                    <span className="text-[#e6edf3] font-semibold">{session.executionTime}</span>
                  </div>
                  <div>
                    <span className="text-[#6e7681]">custo:</span>{' '}
                    <span className="text-[#fbbf24] font-semibold">{session.cost}</span>
                  </div>
                  <div className="text-[#6e7681] text-sm">
                    {isExpanded ? '▲' : '▼'}
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="p-4 border-t border-[#242c38] space-y-4 bg-[#0a0d12]/60">
                  {isBlocked && session.policyViolation && (
                    <div className="p-3.5 rounded bg-[#ef4444]/10 border border-[#ef4444]/40 space-y-1.5">
                      <div className="flex items-center space-x-2 text-[#f87171] font-bold text-xs">
                        <span className="text-base">⚠️</span>
                        <span>AÇÃO INTERCEPTADA PELO GUARDIÃO DE POLÍTICA</span>
                      </div>
                      <div className="text-xs text-[#e6edf3]">
                        <span className="text-[#8b949e]">Regra violada:</span>{' '}
                        <code className="bg-[#1f2937] px-1.5 py-0.5 rounded text-[#f87171] font-bold">
                          {session.policyViolation.rule}
                        </code>
                      </div>
                      <div className="text-[11px] text-[#fca5a5] leading-relaxed">
                        {session.policyViolation.detail}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="text-xs text-[#8b949e] uppercase font-semibold flex items-center justify-between">
                      <span>// ARQUIVOS ALTERADOS / DIFF</span>
                      <span className="text-[11px] text-[#6e7681]">
                        {session.changedFiles.length} arquivo(s)
                      </span>
                    </div>

                    {session.changedFiles.map((file, idx) => (
                      <DiffViewer key={idx} file={file} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredSessions.length === 0 && (
          <div className="p-8 text-center border border-dashed border-[#242c38] rounded bg-[#0d1117] text-[#6e7681] text-xs">
            Nenhuma sessão encontrada para os filtros selecionados.
          </div>
        )}
      </div>
    </div>
  );
}
