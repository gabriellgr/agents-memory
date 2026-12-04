import React from 'react';

export default function TopTabBar({ activeAgentTab, setActiveAgentTab, onToggleFullscreen }) {
  const tabs = [
    { id: 'codex', label: 'CODEX' },
    { id: 'chat', label: 'CHAT' },
    { id: 'antigravity', label: 'ANTIGRAVITY' },
    { id: 'claude-code', label: 'CLAUDE CODE' }
  ];

  return (
    <div className="h-10 border-b border-[#242c38] bg-[#090c10] px-3 flex items-center justify-between text-xs font-mono select-none flex-shrink-0">
      {/* Top Tabs */}
      <div className="flex items-center space-x-6 h-full">
        {tabs.map((tab) => {
          const isActive = activeAgentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveAgentTab(tab.id)}
              className={`h-full flex items-center px-1 text-xs tracking-wider font-semibold transition-all relative ${
                isActive
                  ? 'text-[#e6edf3]'
                  : 'text-[#6e7681] hover:text-[#8b949e]'
              }`}
            >
              <span>{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#38bdf8] rounded-t-full shadow-[0_0_8px_rgba(56,189,248,0.6)]"></span>
              )}
            </button>
          );
        })}
      </div>

      {/* Top Window Controls */}
      <div className="flex items-center space-x-3 text-[#6e7681]">
        <button
          onClick={onToggleFullscreen}
          title="Alternar tela cheia"
          className="hover:text-[#e6edf3] p-1 rounded transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5h-4m4 0v-4m0 4l-5-5" />
          </svg>
        </button>

        <button
          title="Fechar painel"
          className="hover:text-[#ef4444] p-1 rounded transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
