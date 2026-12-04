import React, { useState } from 'react';

export default function PoliciesView({
  agents,
  selectedAgentId,
  setSelectedAgentId,
  policies,
  onSavePolicy
}) {
  const currentAgent = agents.find(a => a.id === selectedAgentId) || agents[0];
  const currentPolicy = policies[selectedAgentId] || {
    costLimitPerRequest: 0.50,
    reasoningTimeLimit: 30,
    allowNetworkAccess: false,
    requireApprovalForDeletions: true,
    scopeRules: []
  };

  const [costLimit, setCostLimit] = useState(currentPolicy.costLimitPerRequest);
  const [reasoningLimit, setReasoningLimit] = useState(currentPolicy.reasoningTimeLimit);
  const [rules, setRules] = useState([...currentPolicy.scopeRules]);
  const [newPattern, setNewPattern] = useState('');
  const [newStatus, setNewStatus] = useState('allowed');
  const [newDescription, setNewDescription] = useState('');
  const [requireApproval, setRequireApproval] = useState(currentPolicy.requireApprovalForDeletions ?? true);
  const [allowNetwork, setAllowNetwork] = useState(currentPolicy.allowNetworkAccess ?? false);

  const handleSelectAgent = (id) => {
    setSelectedAgentId(id);
    const pol = policies[id];
    if (pol) {
      setCostLimit(pol.costLimitPerRequest);
      setReasoningLimit(pol.reasoningTimeLimit);
      setRules([...pol.scopeRules]);
      setRequireApproval(pol.requireApprovalForDeletions ?? true);
      setAllowNetwork(pol.allowNetworkAccess ?? false);
    }
  };

  const handleAddRule = (e) => {
    e.preventDefault();
    if (!newPattern.trim()) return;

    const newRule = {
      id: `rule-${Date.now()}`,
      pattern: newPattern.trim(),
      status: newStatus,
      description: newDescription.trim() || (newStatus === 'allowed' ? 'Permissão explícita' : 'Bloqueio estrito')
    };

    setRules([...rules, newRule]);
    setNewPattern('');
    setNewDescription('');
  };

  const handleRemoveRule = (id) => {
    setRules(rules.filter(r => r.id !== id));
  };

  const handleToggleRuleStatus = (id) => {
    setRules(rules.map(r => {
      if (r.id === id) {
        return {
          ...r,
          status: r.status === 'allowed' ? 'blocked' : 'allowed'
        };
      }
      return r;
    }));
  };

  const handleSave = () => {
    const updated = {
      agentId: selectedAgentId,
      costLimitPerRequest: parseFloat(costLimit),
      reasoningTimeLimit: parseInt(reasoningLimit, 10),
      allowNetworkAccess: allowNetwork,
      requireApprovalForDeletions: requireApproval,
      scopeRules: rules
    };

    onSavePolicy(selectedAgentId, updated);
  };

  return (
    <div className="space-y-6 font-mono">
      <div className="border border-[#242c38] rounded bg-[#0d1117] p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#242c38] pb-3">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[#34d399] font-bold text-sm">// POLÍTICAS DE SEGURANÇA & ESCOPO</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#f59e0b]/15 text-[#fbbf24] border border-[#f59e0b]/30">
                GUARDIÃO_ATIVO
              </span>
            </div>
            <p className="text-xs text-[#8b949e] mt-1">
              Defina tetos de custo, limites de latência e controle de acesso a arquivos por agente.
            </p>
          </div>

          <div className="text-xs text-[#6e7681]">
            ESTADO: <span className="text-[#34d399] font-bold">LOCAL_STATE</span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {agents.map((agent) => {
            const isSelected = agent.id === selectedAgentId;
            return (
              <button
                key={agent.id}
                onClick={() => handleSelectAgent(agent.id)}
                className={`px-3 py-2 rounded text-xs flex items-center space-x-2 border transition-all ${
                  isSelected
                    ? 'bg-[#161b22] border-[#38bdf8] text-[#38bdf8] shadow-md'
                    : 'bg-[#10151f] border-[#242c38] text-[#8b949e] hover:border-[#30363d] hover:text-[#e6edf3]'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: agent.color }}
                ></span>
                <span className="font-bold">{agent.name}</span>
                <span className="text-[10px] text-[#6e7681]">({agent.cliTag})</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="border border-[#242c38] rounded bg-[#0d1117] p-4 space-y-4">
            <div className="text-xs text-[#38bdf8] font-bold pb-2 border-b border-[#242c38] flex items-center justify-between">
              <span>// LIMITES DE RECURSOS</span>
              <span className="text-[10px] text-[#8b949e]">por requisição</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[#e6edf3] flex justify-between">
                <span>Limite de Custo ($ / req):</span>
                <span className="font-bold text-[#fbbf24]">${parseFloat(costLimit).toFixed(2)}</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-[#6e7681] text-xs">$</span>
                <input
                  type="number"
                  step="0.05"
                  min="0.05"
                  max="10.00"
                  value={costLimit}
                  onChange={(e) => setCostLimit(e.target.value)}
                  className="w-full bg-[#10151f] border border-[#242c38] rounded px-3 py-1.5 pl-6 text-xs text-[#e6edf3] focus:border-[#38bdf8] focus:outline-none"
                />
              </div>
              <p className="text-[10px] text-[#6e7681]">
                Requisições que ultrapassarem este teto serão interrompidas imediatamente.
              </p>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#21262d]">
              <label className="text-xs text-[#e6edf3] flex justify-between">
                <span>Tempo Máximo de Raciocínio:</span>
                <span className="font-bold text-[#34d399]">{reasoningLimit} segundos</span>
              </label>

              <input
                type="range"
                min="5"
                max="120"
                step="5"
                value={reasoningLimit}
                onChange={(e) => setReasoningLimit(e.target.value)}
                className="w-full accent-[#10b981] bg-[#242c38] h-1.5 rounded cursor-pointer"
              />

              <div className="flex justify-between text-[10px] text-[#6e7681]">
                <span>5s (Rápido)</span>
                <span>60s</span>
                <span>120s (Profundo)</span>
              </div>
              <p className="text-[10px] text-[#6e7681]">
                Controle do ciclo de reflexão e inferência do modelo antes de gerar resposta.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#21262d] text-xs">
              <label className="flex items-center space-x-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requireApproval}
                  onChange={(e) => setRequireApproval(e.target.checked)}
                  className="accent-[#10b981] rounded bg-[#10151f] border-[#242c38]"
                />
                <span className="text-[#8b949e]">Exigir aprovação para deletar arquivos</span>
              </label>

              <label className="flex items-center space-x-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowNetwork}
                  onChange={(e) => setAllowNetwork(e.target.checked)}
                  className="accent-[#10b981] rounded bg-[#10151f] border-[#242c38]"
                />
                <span className="text-[#8b949e]">Permitir chamadas de rede externa</span>
              </label>
            </div>

            <div className="pt-3 border-t border-[#242c38]">
              <button
                onClick={handleSave}
                className="w-full py-2 px-4 rounded bg-[#10b981] hover:bg-[#059669] text-[#0a0d12] font-bold text-xs transition-all shadow-md flex items-center justify-center space-x-2"
              >
                <span>SALVAR POLÍTICA [{currentAgent.name}]</span>
                <span>💾</span>
              </button>
              <div className="text-[10px] text-center text-[#6e7681] mt-1.5">
                Atualiza o estado em memória (mock)
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="border border-[#242c38] rounded bg-[#0d1117] p-4 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#242c38]">
              <div>
                <span className="text-xs text-[#38bdf8] font-bold">// REGRAS DE ESCOPO DE ARQUIVOS</span>
                <p className="text-[11px] text-[#8b949e] mt-0.5">
                  Padrões globais (glob) que definem caminhos permitidos e bloqueados para {currentAgent.name}.
                </p>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#161b22] text-[#e6edf3] border border-[#30363d]">
                {rules.length} REGRAS
              </span>
            </div>

            <div className="space-y-2">
              {rules.map((rule) => {
                const isAllowed = rule.status === 'allowed';
                return (
                  <div
                    key={rule.id}
                    className="p-2.5 rounded bg-[#10151f] border border-[#242c38] flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:border-[#30363d] transition-colors"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <button
                        onClick={() => handleToggleRuleStatus(rule.id)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all flex-shrink-0 ${
                          isAllowed
                            ? 'bg-[#10b981]/15 text-[#34d399] border border-[#10b981]/40 hover:bg-[#10b981]/30'
                            : 'bg-[#ef4444]/15 text-[#f87171] border border-[#ef4444]/40 hover:bg-[#ef4444]/30'
                        }`}
                        title="Clique para alternar Permitido / Bloqueado"
                      >
                        {isAllowed ? '[PERMITIDO]' : '[BLOQUEADO]'}
                      </button>

                      <span className="text-xs font-bold text-[#e6edf3] font-mono truncate">
                        {rule.pattern}
                      </span>

                      <span className="text-[11px] text-[#8b949e] hidden md:inline truncate">
                        — {rule.description}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 self-end sm:self-auto">
                      <button
                        onClick={() => handleToggleRuleStatus(rule.id)}
                        className="text-[10px] text-[#38bdf8] hover:underline px-1.5"
                      >
                        Inverter
                      </button>
                      <button
                        onClick={() => handleRemoveRule(rule.id)}
                        className="text-[10px] text-[#ef4444] hover:text-[#f87171] px-1.5 py-0.5 rounded hover:bg-[#ef4444]/10"
                        title="Remover regra"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                );
              })}

              {rules.length === 0 && (
                <div className="p-4 text-center text-[#6e7681] text-xs border border-dashed border-[#242c38] rounded">
                  Nenhuma regra de escopo definida. O agente terá acesso irrestrito.
                </div>
              )}
            </div>

            <form onSubmit={handleAddRule} className="pt-3 border-t border-[#242c38] space-y-3">
              <div className="text-[11px] text-[#34d399] font-bold">
                + ADICIONAR NOVA REGRA DE ESCOPO:
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    placeholder="Ex: src/** ou config/**"
                    value={newPattern}
                    onChange={(e) => setNewPattern(e.target.value)}
                    className="w-full bg-[#10151f] border border-[#242c38] rounded px-2.5 py-1.5 text-xs text-[#e6edf3] placeholder-[#6e7681] focus:border-[#34d399] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full bg-[#10151f] border border-[#242c38] rounded px-2.5 py-1.5 text-xs text-[#e6edf3] focus:border-[#34d399] focus:outline-none"
                  >
                    <option value="allowed">Permitido</option>
                    <option value="blocked">Bloqueado</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <input
                    type="text"
                    placeholder="Descrição opcional"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="w-full bg-[#10151f] border border-[#242c38] rounded px-2.5 py-1.5 text-xs text-[#e6edf3] placeholder-[#6e7681] focus:border-[#34d399] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full bg-[#21262d] hover:bg-[#30363d] text-[#e6edf3] text-xs font-bold py-1.5 px-2 rounded border border-[#30363d] transition-colors"
                  >
                    + Adicionar
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
