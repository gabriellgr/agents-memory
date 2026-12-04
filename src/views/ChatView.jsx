import React, { useState, useRef, useEffect } from 'react';

export default function ChatView({
  chatMessages,
  onSendMessage,
  agents,
  isThinking,
  currentModel,
  setCurrentModel,
  currentLimits,
  onOpenPolicyConfig,
  onReviewDiff
}) {
  const [inputText, setInputText] = useState('');
  const [showModelMenu, setShowModelMenu] = useState(false);
  const [showToolsMenu, setShowToolsMenu] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isThinking]);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!inputText.trim() || isThinking) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const modelOptions = [
    { id: 'claude-3-7-sonnet', name: 'Claude 3.7 Sonnet', agent: 'Claude Code', color: '#f59e0b' },
    { id: 'o3-mini-code', name: 'Codex o3-mini', agent: 'Codex', color: '#10b981' },
    { id: 'gemini-2.5-pro', name: 'Gemini 3.7 Flash High', agent: 'Antigravity', color: '#06b6d4' }
  ];

  const currentOption = modelOptions.find(m => m.id === currentModel) || modelOptions[2];

  return (
    <div className="flex flex-col h-full font-mono text-xs bg-[#0b0f15] select-text relative">
      {/* Messages Feed Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {chatMessages.map((msg) => {
          const isUser = msg.sender === 'user';

          if (isUser) {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-2xl bg-[#161b22] border border-[#30363d] rounded-2xl rounded-tr-sm px-4 py-3 text-[#e6edf3] text-xs shadow-md">
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  <div className="text-[10px] text-[#6e7681] text-right mt-1.5">{msg.timestamp}</div>
                </div>
              </div>
            );
          }

          // Assistant message matching the uploaded image design
          return (
            <div key={msg.id} className="space-y-3 max-w-3xl">
              {/* Step Card: Proceeded with Implementation Plan (Matching screenshot!) */}
              {msg.planCard && (
                <div className="p-3 rounded-xl border border-[#242c38] bg-[#10151f] space-y-1.5 shadow-sm">
                  <div className="flex items-center space-x-2 text-[#34d399] font-medium text-xs">
                    <svg className="w-4 h-4 text-[#34d399]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Proceeded with</span>
                  </div>
                  <div className="flex items-center space-x-2 text-[#8b949e] text-xs pl-6">
                    <span>📄</span>
                    <span className="font-semibold text-[#e6edf3]">{msg.planCard.title || 'Implementation Plan'}</span>
                  </div>
                </div>
              )}

              {/* Heading / Title if present */}
              {msg.heading && (
                <h3 className="text-sm font-bold text-[#e6edf3] tracking-wide pt-1">
                  {msg.heading}
                </h3>
              )}

              {/* Body Text */}
              {msg.text && (
                <p className="text-xs text-[#c9d1d9] leading-relaxed whitespace-pre-wrap">
                  {msg.text}
                </p>
              )}

              {/* Code block matching the screenshot (with bash, @, copy button) */}
              {msg.codeBlock && (
                <div className="border border-[#242c38] rounded-xl bg-[#090c10] overflow-hidden shadow-md my-2">
                  <div className="bg-[#161b22] px-3.5 py-1.5 border-b border-[#242c38] flex items-center justify-between text-[11px] text-[#8b949e]">
                    <span className="font-semibold text-[#e6edf3]">{msg.codeBlock.language || 'bash'}</span>
                    <div className="flex items-center space-x-2.5">
                      <button title="Mencionar" className="hover:text-[#e6edf3] transition-colors">@</button>
                      <button
                        onClick={() => navigator.clipboard?.writeText(msg.codeBlock.code)}
                        title="Copiar código"
                        className="hover:text-[#e6edf3] transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <pre className="p-3.5 text-xs text-[#fbbf24] font-mono whitespace-pre overflow-x-auto leading-relaxed">
                    {msg.codeBlock.code}
                  </pre>
                </div>
              )}

              {/* Secondary text */}
              {msg.subtext && (
                <p className="text-xs text-[#c9d1d9] leading-relaxed whitespace-pre-wrap">
                  {msg.subtext}
                </p>
              )}

              {/* Walkthrough Card (Matching screenshot!) */}
              {msg.walkthroughCard && (
                <div className="p-3.5 rounded-xl border border-[#242c38] bg-[#10151f] space-y-2 shadow-sm">
                  <div className="flex items-center space-x-2 text-[#e6edf3] font-semibold text-xs">
                    <span>📖</span>
                    <span>{msg.walkthroughCard.title || 'Walkthrough'}</span>
                  </div>
                  <p className="text-[11px] text-[#8b949e] leading-relaxed">
                    {msg.walkthroughCard.description}
                  </p>
                </div>
              )}

              {/* File Diff Chip with Review button (Matching screenshot!) */}
              {msg.diffChip && (
                <div className="p-2.5 rounded-xl border border-[#242c38] bg-[#10151f] flex items-center justify-between shadow-sm">
                  <div className="flex items-center space-x-2 text-xs font-mono">
                    <span className="text-[#8b949e]">{msg.diffChip.filesText || '1 file changed'}</span>
                    <span className="text-[#34d399] font-bold">+{msg.diffChip.additions || 37}</span>
                    <span className="text-[#f87171] font-bold">-{msg.diffChip.deletions || 22}</span>
                    <span className="text-[#6e7681]">&gt;</span>
                  </div>

                  <button
                    onClick={onReviewDiff}
                    className="px-3 py-1 rounded-lg bg-[#21262d] hover:bg-[#30363d] text-[#e6edf3] text-xs font-semibold flex items-center space-x-1.5 transition-colors border border-[#30363d]"
                  >
                    <span>📄</span>
                    <span>Review</span>
                  </button>
                </div>
              )}

              {/* Message Footer: Timestamp + Copy, Thumbs up, Thumbs down (Matching screenshot!) */}
              <div className="flex items-center justify-between pt-1 text-[#6e7681] text-[11px]">
                <span>{msg.timestamp || '11:21'}</span>
                <div className="flex items-center space-x-3">
                  <button title="Copiar resposta" className="hover:text-[#e6edf3] transition-colors">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                  <button title="Gostei" className="hover:text-[#34d399] transition-colors">👍</button>
                  <button title="Não gostei" className="hover:text-[#ef4444] transition-colors">👎</button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Thinking indicator */}
        {isThinking && (
          <div className="flex items-center space-x-2 text-xs text-[#38bdf8] p-3 rounded-xl bg-[#10151f] border border-[#242c38] w-fit animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#38bdf8] animate-ping"></span>
            <span>Raciocinando com {currentOption.name}...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Container (Matching screenshot exactly!) */}
      <div className="p-3 md:p-4 bg-[#090c10] border-t border-[#242c38]">
        <div className="max-w-3xl mx-auto space-y-2">
          {/* Main Input Box */}
          <div className="rounded-2xl border border-[#242c38] bg-[#10151f] focus-within:border-[#38bdf8] transition-all p-3 space-y-3 shadow-xl">
            {/* Textarea */}
            <textarea
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Certo, vamos pensar agora no formato tudo em uma tela."
              className="w-full bg-transparent text-[#e6edf3] text-xs placeholder-[#6e7681] focus:outline-none resize-none"
            />

            {/* Bottom Actions Bar inside Input (Matching the icons in the screenshot!) */}
            <div className="flex items-center justify-between pt-1 border-t border-[#1e2530]">
              {/* Left tools & model picker */}
              <div className="flex items-center space-x-2">
                {/* Plus (+) tool icon */}
                <div className="relative">
                  <button
                    onClick={() => setShowToolsMenu(!showToolsMenu)}
                    title="Ações e Ferramentas"
                    className="w-6 h-6 rounded-full hover:bg-[#1f2937] text-[#8b949e] hover:text-[#e6edf3] flex items-center justify-center text-sm font-bold transition-colors"
                  >
                    +
                  </button>

                  {showToolsMenu && (
                    <div className="absolute bottom-8 left-0 w-52 rounded-xl bg-[#161b22] border border-[#30363d] p-1.5 shadow-2xl z-50 text-xs space-y-1">
                      <button
                        onClick={() => { onOpenPolicyConfig(); setShowToolsMenu(false); }}
                        className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[#21262d] text-[#e6edf3] flex items-center space-x-2"
                      >
                        <span>⚙️</span>
                        <span>Configurar Limites</span>
                      </button>
                      <button
                        onClick={() => { setInputText('Grave credenciais em config/production.env'); setShowToolsMenu(false); }}
                        className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[#21262d] text-[#f87171] flex items-center space-x-2"
                      >
                        <span>🚨</span>
                        <span>Testar Bloqueio de Escopo</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Model Selector Dropdown Pill (Gemini 3.7 Flash High ⌃ from screenshot) */}
                <div className="relative">
                  <button
                    onClick={() => setShowModelMenu(!showModelMenu)}
                    className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-[#161b22] hover:bg-[#1f2937] text-[#c9d1d9] text-[11px] font-medium border border-[#30363d] transition-colors"
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: currentOption.color }}></span>
                    <span>{currentOption.name}</span>
                    <span className="text-[#6e7681] text-[10px]">⌃</span>
                  </button>

                  {showModelMenu && (
                    <div className="absolute bottom-8 left-0 w-60 rounded-xl bg-[#161b22] border border-[#30363d] p-1.5 shadow-2xl z-50 text-xs space-y-1">
                      <div className="px-2 py-1 text-[10px] text-[#6e7681] uppercase font-bold">
                        // SELECIONAR MODELO / AGENTE
                      </div>
                      {modelOptions.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => { setCurrentModel(opt.id); setShowModelMenu(false); }}
                          className={`w-full text-left px-2.5 py-1.5 rounded flex items-center justify-between ${
                            currentModel === opt.id ? 'bg-[#1f2937] text-[#38bdf8] font-bold' : 'text-[#e6edf3] hover:bg-[#21262d]'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: opt.color }}></span>
                            <span>{opt.name}</span>
                          </div>
                          <span className="text-[10px] text-[#6e7681]">{opt.agent}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Resource Limits Chip */}
                <button
                  onClick={onOpenPolicyConfig}
                  title="Clique para ajustar limites na política"
                  className="hidden sm:flex items-center space-x-1 px-2 py-0.5 rounded bg-[#161b22] text-[#8b949e] hover:text-[#fbbf24] text-[10px] border border-[#242c38]"
                >
                  <span>⚡</span>
                  <span>{currentLimits?.cost ? `$${currentLimits.cost}` : '$0.85'} • {currentLimits?.time ? `${currentLimits.time}s` : '45s'}</span>
                </button>
              </div>

              {/* Round Blue Send Button with Arrow ➔ (Exact match to screenshot!) */}
              <button
                onClick={handleSend}
                disabled={!inputText.trim() || isThinking}
                className="w-8 h-8 rounded-full bg-[#3b82f6] hover:bg-[#2563eb] disabled:bg-[#21262d] disabled:text-[#6e7681] text-white flex items-center justify-center transition-all shadow-md flex-shrink-0"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>
          </div>

          {/* Bottom-most footer icons matching screenshot (team, status/lightning, bell) */}
          <div className="flex items-center justify-end space-x-4 px-2 text-[#6e7681] text-xs">
            <button title="Equipe / Multi-agente" className="hover:text-[#e6edf3] transition-colors">
              👥
            </button>
            <button title="Cluster Conectado" className="px-1.5 py-0.5 rounded bg-[#f59e0b]/20 text-[#fbbf24] border border-[#f59e0b]/40 text-[10px] flex items-center space-x-1">
              <span>⚡</span>
              <span>Conectado</span>
            </button>
            <button title="Notificações" className="hover:text-[#e6edf3] transition-colors">
              🔔
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
