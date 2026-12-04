import React, { useState } from 'react';

export default function SharedMemoryView({ memoryFacts, agents, onAddMemoryFact }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOriginAgent, setSelectedOriginAgent] = useState('all');
  const [newFact, setNewFact] = useState('');
  const [originAgent, setOriginAgent] = useState('Codex');
  const [category, setCategory] = useState('Convenção de Projeto');

  const handleAddFact = (e) => {
    e.preventDefault();
    if (!newFact.trim()) return;

    const agentObj = agents.find(a => a.name === originAgent) || agents[0];

    const factItem = {
      id: `mem-${Date.now()}`,
      fact: newFact.trim(),
      originAgent: agentObj.name,
      originAgentId: agentObj.id,
      timestamp: 'Agora mesmo',
      category: category,
      isSynced: true,
      availableTo: agents.map(a => a.name)
    };

    onAddMemoryFact(factItem);
    setNewFact('');
  };

  const filteredFacts = memoryFacts.filter(fact => {
    if (selectedOriginAgent !== 'all' && fact.originAgent !== selectedOriginAgent) return false;
    if (searchTerm && !fact.fact.toLowerCase().includes(searchTerm.toLowerCase()) && !fact.category.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 font-mono">
      <div className="border border-[#242c38] rounded bg-[#0d1117] p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#242c38] pb-3">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[#34d399] font-bold text-sm">// MEMÓRIA COMPARTILHADA (SHARED BRAIN BUS)</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#c084fc]/15 text-[#c084fc] border border-[#c084fc]/30">
                P2P_KNOWLEDGE_GRAPH
              </span>
            </div>
            <p className="text-xs text-[#8b949e] mt-1">
              Fatos, convenções e regras de ambiente descobertos por um agente são sincronizados para todo o cluster.
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="text-[#6e7681]">FATOS NO GRAFO:</span>
            <span className="text-[#e6edf3] font-bold bg-[#161b22] px-2 py-0.5 rounded border border-[#30363d]">
              {memoryFacts.length} SINCRONIZADOS
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 items-center justify-between">
          <div className="w-full sm:w-72">
            <input
              type="text"
              placeholder="Filtrar fatos ou categorias..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#10151f] border border-[#242c38] rounded px-3 py-1.5 text-xs text-[#e6edf3] placeholder-[#6e7681] focus:border-[#38bdf8] focus:outline-none"
            />
          </div>

          <div className="flex items-center space-x-1 text-xs">
            <span className="text-[#6e7681] text-[11px] mr-1">ORIGEM:</span>
            <button
              onClick={() => setSelectedOriginAgent('all')}
              className={`px-2 py-1 rounded text-xs ${
                selectedOriginAgent === 'all'
                  ? 'bg-[#21262d] text-[#e6edf3] font-bold'
                  : 'text-[#8b949e] hover:text-[#e6edf3]'
              }`}
            >
              Todos
            </button>
            {agents.map(agent => (
              <button
                key={agent.id}
                onClick={() => setSelectedOriginAgent(agent.name)}
                className={`px-2 py-1 rounded text-xs flex items-center space-x-1.5 ${
                  selectedOriginAgent === agent.name
                    ? 'bg-[#1f2937] text-[#34d399] font-bold border border-[#10b981]/50'
                    : 'text-[#8b949e] hover:text-[#e6edf3]'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: agent.color }}></span>
                <span>{agent.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <div className="text-xs text-[#8b949e] uppercase font-semibold flex items-center justify-between">
            <span>// FATOS EM MEMÓRIA ATIVA ({filteredFacts.length})</span>
            <span className="text-[#34d399] text-[11px] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-ping"></span>
              BARRAMENTO EM TEMPO REAL
            </span>
          </div>

          <div className="space-y-3">
            {filteredFacts.map((item) => {
              const originAgentObj = agents.find(a => a.name === item.originAgent) || { color: '#38bdf8' };

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-lg bg-[#0d1117] border border-[#242c38] hover:border-[#30363d] transition-all space-y-3 shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#21262d] pb-2.5">
                    <div className="flex items-center space-x-2">
                      <span className="text-[11px] text-[#6e7681]">Descoberto por:</span>
                      <span
                        className="px-2 py-0.5 rounded text-[11px] font-bold text-[#e6edf3] flex items-center space-x-1.5 bg-[#161b22] border"
                        style={{ borderColor: `${originAgentObj.color}60` }}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: originAgentObj.color }}
                        ></span>
                        <span>{item.originAgent}</span>
                      </span>
                      <span className="text-[10px] text-[#6e7681]">{item.timestamp}</span>
                    </div>

                    <div className="flex items-center space-x-1.5 px-2 py-0.5 rounded bg-[#10b981]/10 border border-[#10b981]/40 text-[#34d399] text-[10px] font-bold">
                      <span>⚡</span>
                      <span>DISPONÍVEL P/ TODOS OS AGENTES</span>
                    </div>
                  </div>

                  <div className="text-xs text-[#e6edf3] font-medium leading-relaxed pl-2 border-l-2 border-[#38bdf8]">
                    "{item.fact}"
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                    <div className="flex items-center space-x-1.5 text-[#6e7681]">
                      <span>Disponibilizado para:</span>
                      <div className="flex items-center space-x-1">
                        {item.availableTo.map((target, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 rounded bg-[#161b22] text-[#8b949e] border border-[#21262d] text-[10px]"
                          >
                            {target}
                          </span>
                        ))}
                      </div>
                    </div>

                    <span className="text-[10px] text-[#38bdf8] bg-[#38bdf8]/10 px-2 py-0.5 rounded">
                      #{item.category}
                    </span>
                  </div>
                </div>
              );
            })}

            {filteredFacts.length === 0 && (
              <div className="p-8 text-center border border-dashed border-[#242c38] rounded bg-[#0d1117] text-[#6e7681] text-xs">
                Nenhum fato encontrado com os filtros atuais.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="border border-[#242c38] rounded bg-[#0d1117] p-4 space-y-4">
            <div className="border-b border-[#242c38] pb-2">
              <span className="text-xs text-[#34d399] font-bold">// INJETAR NOVO FATO DE MEMÓRIA</span>
              <p className="text-[11px] text-[#8b949e] mt-0.5">
                Simule a descoberta de uma convenção por um agente para propagação imediata.
              </p>
            </div>

            <form onSubmit={handleAddFact} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-[#8b949e] text-[11px]">Agente Originador:</label>
                <select
                  value={originAgent}
                  onChange={(e) => setOriginAgent(e.target.value)}
                  className="w-full bg-[#10151f] border border-[#242c38] rounded px-2.5 py-1.5 text-[#e6edf3] focus:border-[#34d399] focus:outline-none"
                >
                  {agents.map(a => (
                    <option key={a.id} value={a.name}>{a.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[#8b949e] text-[11px]">Categoria:</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#10151f] border border-[#242c38] rounded px-2.5 py-1.5 text-[#e6edf3] focus:border-[#34d399] focus:outline-none"
                >
                  <option value="Tooling & Packages">Tooling & Packages</option>
                  <option value="Convenção de Projeto">Convenção de Projeto</option>
                  <option value="Arquitetura & Design">Arquitetura & Design</option>
                  <option value="Infraestrutura & Portas">Infraestrutura & Portas</option>
                  <option value="Testes & Qualidade">Testes & Qualidade</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[#8b949e] text-[11px]">Fato / Descoberta:</label>
                <textarea
                  rows={4}
                  placeholder="Ex: Claude Code descobriu que a API requer header 'X-Tenant-ID' em todas as rotas privadas."
                  value={newFact}
                  onChange={(e) => setNewFact(e.target.value)}
                  className="w-full bg-[#10151f] border border-[#242c38] rounded p-2.5 text-[#e6edf3] placeholder-[#6e7681] text-xs focus:border-[#34d399] focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 px-3 rounded bg-[#10b981] hover:bg-[#059669] text-[#0a0d12] font-bold text-xs transition-colors flex items-center justify-center space-x-2"
              >
                <span>+ PROPAGAR PARA CLUSTER</span>
                <span>📡</span>
              </button>

              <div className="p-2.5 rounded bg-[#161b22] border border-[#242c38] text-[10px] text-[#8b949e] space-y-1">
                <div className="text-[#38bdf8] font-bold">PROTOCOLO DE SINCRONIZAÇÃO:</div>
                <p>
                  Quando inserido, este fato fica indexado no pool comum de conhecimento e será consultado antes de qualquer nova tarefa.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
