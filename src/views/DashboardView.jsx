import React from 'react';

export default function DashboardView({ agents, onToggleAgentStatus, onSelectAgentPolicy, onNavigateToLogs }) {
  const totalCost = agents.reduce((acc, a) => acc + a.accumulatedCost, 0).toFixed(2);
  const avgLatency = (agents.reduce((acc, a) => acc + a.avgReasoningTime, 0) / agents.length).toFixed(1);
  const activeCount = agents.filter(a => a.status === 'active').length;
  const totalRequests = agents.reduce((acc, a) => acc + (a.totalRequests || 0), 0);

  return (
    <div className="space-y-6 font-mono">
      <div className="border border-[#242c38] rounded bg-[#0d1117] p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#242c38] pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[#34d399] font-bold text-sm">// CLUSTER DASHBOARD</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#10b981]/15 text-[#34d399] border border-[#10b981]/30">
                ACTIVE_MESH_v0.1
              </span>
            </div>
            <p className="text-xs text-[#8b949e] mt-1">
              Visão consolidada dos agentes de engenharia integrados ao ciclo de desenvolvimento.
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="text-[#6e7681]">MODO:</span>
            <span className="text-[#e6edf3] font-semibold bg-[#161b22] px-2 py-1 rounded border border-[#30363d]">
              LOCAL_ORCHESTRATOR
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <div className="bg-[#161b22]/70 p-3 rounded border border-[#30363d]/50">
            <div className="text-[10px] text-[#8b949e] uppercase">Agentes Online</div>
            <div className="text-lg font-bold text-[#34d399] flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse"></span>
              {activeCount} / {agents.length}
            </div>
            <div className="text-[10px] text-[#6e7681] mt-0.5">Pool balanceado</div>
          </div>

          <div className="bg-[#161b22]/70 p-3 rounded border border-[#30363d]/50">
            <div className="text-[10px] text-[#8b949e] uppercase">Custo Total Cluster</div>
            <div className="text-lg font-bold text-[#fbbf24] mt-1">
              ${totalCost}
            </div>
            <div className="text-[10px] text-[#6e7681] mt-0.5">Total acumulado hoje</div>
          </div>

          <div className="bg-[#161b22]/70 p-3 rounded border border-[#30363d]/50">
            <div className="text-[10px] text-[#8b949e] uppercase">Tempo Médio Raciocínio</div>
            <div className="text-lg font-bold text-[#38bdf8] mt-1">
              {avgLatency}s
            </div>
            <div className="text-[10px] text-[#6e7681] mt-0.5">Média ponderada do cluster</div>
          </div>

          <div className="bg-[#161b22]/70 p-3 rounded border border-[#30363d]/50">
            <div className="text-[10px] text-[#8b949e] uppercase">Total Requisições</div>
            <div className="text-lg font-bold text-[#c084fc] mt-1">
              {totalRequests}
            </div>
            <div className="text-[10px] text-[#6e7681] mt-0.5">Sessões processadas</div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs text-[#8b949e] uppercase tracking-wider font-semibold">
            // AGENTES DISPONÍVEIS ({agents.length})
          </div>
          <div className="text-[11px] text-[#6e7681]">
            Clique no status para alternar Ativo / Inativo
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {agents.map((agent) => {
            const isActive = agent.status === 'active';

            return (
              <div
                key={agent.id}
                className={`border rounded-lg bg-[#0d1117] flex flex-col justify-between transition-all duration-200 overflow-hidden ${
                  isActive
                    ? 'border-[#242c38] hover:border-[#38bdf8]/60 shadow-lg'
                    : 'border-[#21262d] opacity-75'
                }`}
              >
                <div className="p-4 border-b border-[#242c38] bg-[#161b22]/40">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: isActive ? agent.color : '#6e7681' }}
                        ></span>
                        <h3 className="font-bold text-sm text-[#e6edf3]">{agent.name}</h3>
                      </div>
                      <div className="text-[11px] text-[#8b949e] mt-1">
                        tag: <span className="text-[#38bdf8]">@{agent.cliTag}</span> • {agent.version}
                      </div>
                    </div>

                    <button
                      onClick={() => onToggleAgentStatus(agent.id)}
                      className={`text-[10px] font-bold px-2 py-1 rounded border transition-all ${
                        isActive
                          ? 'bg-[#10b981]/15 border-[#10b981]/50 text-[#34d399] hover:bg-[#10b981]/25'
                          : 'bg-[#ef4444]/15 border-[#ef4444]/50 text-[#f87171] hover:bg-[#ef4444]/25'
                      }`}
                      title="Clique para alternar estado"
                    >
                      {isActive ? '● ATIVO' : '○ INATIVO'}
                    </button>
                  </div>

                  <div className="mt-2.5 text-[10px] text-[#8b949e] bg-[#0d1117] p-2 rounded border border-[#21262d]">
                    <span className="text-[#6e7681]">MODELO:</span>{' '}
                    <span className="text-[#e6edf3] font-semibold">{agent.model}</span>
                  </div>
                </div>

                <div className="p-4 space-y-3.5 flex-1">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[#10151f] p-2.5 rounded border border-[#242c38]">
                      <span className="text-[10px] text-[#8b949e] uppercase block">Custo Acumulado</span>
                      <span className="text-base font-bold text-[#fbbf24] mt-0.5 block">
                        ${agent.accumulatedCost.toFixed(2)}
                      </span>
                      <span className="text-[9px] text-[#6e7681]">limite configurável</span>
                    </div>

                    <div className="bg-[#10151f] p-2.5 rounded border border-[#242c38]">
                      <span className="text-[10px] text-[#8b949e] uppercase block">Tempo Médio</span>
                      <span className="text-base font-bold text-[#38bdf8] mt-0.5 block">
                        {agent.avgReasoningTime}s
                      </span>
                      <span className="text-[9px] text-[#6e7681]">latência de raciocínio</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[11px] text-[#8b949e]">
                    <div className="flex justify-between py-1 border-b border-[#21262d]/60">
                      <span>Tarefas ativas:</span>
                      <span className="text-[#e6edf3] font-semibold">{agent.activeTasks} execução</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#21262d]/60">
                      <span>Consumo de Tokens:</span>
                      <span className="text-[#34d399] font-mono">{agent.tokensUsed}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#21262d]/60">
                      <span>Bloqueios de Escopo:</span>
                      <span className={`font-semibold ${agent.blockedAttempts > 0 ? 'text-[#f87171]' : 'text-[#8b949e]'}`}>
                        {agent.blockedAttempts} interceptados
                      </span>
                    </div>
                  </div>

                  <div className="text-[10px] text-[#8b949e] italic leading-tight pt-1">
                    "{agent.specialization}"
                  </div>
                </div>

                <div className="p-3 bg-[#161b22]/60 border-t border-[#242c38] flex items-center justify-between text-xs">
                  <button
                    onClick={() => onSelectAgentPolicy(agent.id)}
                    className="text-[#38bdf8] hover:text-[#7dd3fc] text-[11px] font-semibold flex items-center gap-1 hover:underline"
                  >
                    <span>Configurar Política</span>
                    <span>→</span>
                  </button>
                  <button
                    onClick={() => onNavigateToLogs(agent.id)}
                    className="text-[#8b949e] hover:text-[#e6edf3] text-[11px] hover:underline"
                  >
                    Ver Logs ({agent.totalRequests})
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border border-[#242c38] rounded bg-[#0d1117] p-4 text-xs space-y-2">
        <div className="text-[#34d399] font-bold text-[11px]">
          &gt; INFO_ARQUITETURA: Orquestrador de Agentes de IA
        </div>
        <p className="text-[#8b949e] text-[11px] leading-relaxed">
          Cada agente opera em sandbox lógico com guardião de políticas (Policy Engine).
          As ações de escrita em disco geram diffs inspecionáveis em tempo real.
          Fatos descobertos durante as execuções são propagados para a memória compartilhada
          para evitar retrabalho entre modelos.
        </p>
      </div>
    </div>
  );
}
