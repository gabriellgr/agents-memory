import React, { useState } from 'react';

export default function DiffViewer({ file }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const rawDiff = file.diff.map(line => line.text).join('\n');
    navigator.clipboard?.writeText(rawDiff);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border border-[#242c38] rounded bg-[#0a0d12] overflow-hidden my-2 font-mono text-xs shadow-md">
      <div className="bg-[#161b22] px-3 py-2 border-b border-[#242c38] flex items-center justify-between">
        <div className="flex items-center space-x-2 truncate">
          <span className="text-[#38bdf8] font-semibold">diff --git</span>
          <span className="text-[#8b949e]">a/{file.path}</span>
          <span className="text-[#8b949e]">b/{file.path}</span>
        </div>

        <div className="flex items-center space-x-3 text-[11px] flex-shrink-0">
          <div className="flex items-center space-x-1.5 font-bold">
            <span className="text-[#34d399]">+{file.additions}</span>
            <span className="text-[#f87171]">-{file.deletions}</span>
          </div>
          <button
            onClick={handleCopy}
            className="px-2 py-0.5 rounded bg-[#21262d] hover:bg-[#30363d] text-[#8b949e] hover:text-[#e6edf3] transition-colors"
          >
            {copied ? 'COPIADO!' : 'COPIAR DIFF'}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto p-2 divide-y divide-transparent">
        {file.diff.map((line, index) => {
          let lineClasses = 'px-3 py-0.5 leading-relaxed ';
          let marker = ' ';

          if (line.type === 'add') {
            lineClasses += 'diff-added font-medium';
            marker = '+';
          } else if (line.type === 'del') {
            lineClasses += 'diff-removed font-medium';
            marker = '-';
          } else if (line.type === 'header') {
            lineClasses += 'text-[#06b6d4] bg-[#06b6d4]/5 font-semibold italic';
            marker = '@';
          } else {
            lineClasses += 'diff-context';
            marker = ' ';
          }

          return (
            <div key={index} className={`flex items-start ${lineClasses}`}>
              <span className="w-6 text-right mr-3 text-[#6e7681] select-none text-[10px] font-mono opacity-60">
                {index + 1}
              </span>
              <span className="select-none font-bold mr-2 text-[#8b949e] w-2 inline-block">
                {marker}
              </span>
              <pre className="font-mono text-xs whitespace-pre-wrap break-all flex-1 m-0 p-0">
                {line.text.startsWith('+') || line.text.startsWith('-') ? line.text.substring(1) : line.text}
              </pre>
            </div>
          );
        })}
      </div>
    </div>
  );
}
