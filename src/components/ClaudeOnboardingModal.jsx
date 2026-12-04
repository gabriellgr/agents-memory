import React, { useState, useEffect } from 'react';

export default function ClaudeOnboardingModal({ isOpen, onClose, onSelectTheme }) {
  const [selectedIndex, setSelectedIndex] = useState(1);

  const options = [
    { id: 'auto', label: 'Auto (match terminal)' },
    { id: 'dark', label: 'Dark mode' },
    { id: 'light', label: 'Light mode' },
    { id: 'dark-cb', label: 'Dark mode (colorblind-friendly)' },
    { id: 'light-cb', label: 'Light mode (colorblind-friendly)' },
    { id: 'ansi-dark', label: 'Dark mode (ANSI colors only)' },
    { id: 'ansi-light', label: 'Light mode (ANSI colors only)' }
  ];

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + options.length) % options.length);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % options.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onSelectTheme(options[selectedIndex]);
        onClose();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, options, onSelectTheme, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-mono select-none animate-fade-in">
      <div className="w-full max-w-2xl bg-[#0d131a] border border-[#243040] rounded-xl shadow-2xl p-6 text-xs space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between text-[#8b949e] border-b border-[#242c38] pb-2 text-[11px]">
          <div>
            <span className="text-[#34d399] font-bold">gabriell@archlinux</span>
            <span className="text-[#6e7681]"> ~&gt; </span>
            <span className="text-[#e6edf3]">claude</span>
          </div>
          <button onClick={onClose} className="hover:text-[#ef4444] text-sm">✕</button>
        </div>

        <div className="text-[#ea580c] font-bold text-sm">
          Welcome to Claude Code <span className="text-[#8b949e] text-xs font-normal">v2.1.252</span>
        </div>

        <div className="text-[#30363d] tracking-widest text-[10px]">
          ........................................................................
        </div>

        {/* Pixel Art matching user screenshot */}
        <div className="py-2 text-[11px] leading-tight select-none">
          <div className="text-[#38bdf8] pl-8">*</div>
          <div className="flex items-center space-x-12 pl-14">
            <span className="text-[#8b949e]">█████</span>
            <span className="text-[#38bdf8]">*</span>
            <span className="text-[#e6edf3] font-bold">██████</span>
          </div>
          <div className="flex items-center space-x-20 pl-10">
            <span className="text-[#8b949e]">██████████</span>
            <span className="text-[#e6edf3]">████    ██</span>
          </div>
          <div className="flex items-center space-x-6 pl-4">
            <span className="text-[#38bdf8]">*</span>
            <span className="text-[#8b949e]">██████████</span>
            <span className="text-[#e6edf3] pl-12">██</span>
          </div>
          <div className="text-[#e6edf3] pl-48">████    ██</div>
          <div className="flex items-center space-x-14 pl-32">
            <span className="text-[#38bdf8]">*</span>
            <span className="text-[#e6edf3]">██████</span>
          </div>
          <div className="text-[#8b949e] pl-28">█████</div>
          <div className="flex items-center space-x-16 pl-28">
            <span className="text-[#8b949e]">████████</span>
            <span className="text-[#38bdf8]">*</span>
          </div>
          <div className="flex items-center space-x-8 pl-10">
            <span className="text-[#ea580c] font-bold">▄█████▄</span>
            <span className="text-[#8b949e]">████████</span>
          </div>
          <div className="flex items-center space-x-24 pl-10">
            <span className="text-[#ea580c]">███ █ ██</span>
            <span className="text-[#38bdf8]">*</span>
          </div>
          <div className="text-[#ea580c] pl-10">███████</div>
          <div className="text-[#ea580c] pl-10">█ █ █ █</div>
        </div>

        <div className="text-[#30363d] tracking-widest text-[10px]">
          ........................................................................
        </div>

        <div className="text-[#e6edf3] font-medium pt-1">
          Let's get started.
        </div>

        <div>
          <div className="text-[#38bdf8] font-semibold">
            Choose the text style that looks best with your terminal
          </div>
          <div className="text-[11px] text-[#6e7681]">
            To change this later, run /theme or /config
          </div>
        </div>

        {/* Interactive options list navigable with Arrow keys */}
        <div className="space-y-1 py-1">
          {options.map((opt, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <div
                key={opt.id}
                onClick={() => {
                  setSelectedIndex(idx);
                  onSelectTheme(opt);
                }}
                className={`flex items-center space-x-2 px-2 py-1 rounded cursor-pointer transition-colors ${
                  isSelected
                    ? 'text-[#34d399] font-bold bg-[#16202c]'
                    : 'text-[#8b949e] hover:text-[#e6edf3]'
                }`}
              >
                <span className="w-4 text-[#38bdf8] font-bold">{isSelected ? '>' : ' '}</span>
                <span>{idx + 1}. {opt.label}</span>
                {isSelected && <span className="text-[#34d399] font-bold">✓</span>}
              </div>
            );
          })}
        </div>

        {/* Live diff code preview box matching screenshot */}
        <div className="rounded-lg border border-[#242c38] bg-[#090c10] p-3 text-[11px] font-mono">
          <div className="text-[#8b949e]"><span className="text-[#6e7681] mr-3">1</span> <span className="text-[#38bdf8]">function</span> <span className="text-[#fbbf24]">greet</span>() &#123;</div>
          <div className="bg-[#ef4444]/20 text-[#f87171] px-1 py-0.5 rounded border-l-2 border-[#ef4444]"><span className="text-[#6e7681] mr-3">2 -</span>   console.log("Hello, World!");</div>
          <div className="bg-[#10b981]/20 text-[#34d399] px-1 py-0.5 rounded border-l-2 border-[#10b981]"><span className="text-[#6e7681] mr-3">2 +</span>   console.log("Hello, Claude!");</div>
          <div className="text-[#8b949e]"><span className="text-[#6e7681] mr-3">3</span> &#125;</div>
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between text-[11px] text-[#6e7681] pt-2 border-t border-[#242c38]">
          <span>Syntax theme: Monokai Extended (Use as setinhas <kbd className="text-[#38bdf8]">↑</kbd> e <kbd className="text-[#38bdf8]">↓</kbd>, <kbd className="text-[#34d399]">Enter</kbd> para confirmar)</span>
          <button
            onClick={() => {
              onSelectTheme(options[selectedIndex]);
              onClose();
            }}
            className="px-3 py-1 rounded bg-[#38bdf8] hover:bg-[#0284c7] text-[#090c10] font-bold text-xs transition-colors"
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}
