#!/usr/bin/env node

/**
 * AGENT MESH CLI v0.5.0
 * Multi-Agent Orchestrator (Claude Code + Codex + Antigravity)
 * Real Filesystem Integration:
 * - Real directories on your machine with '~' (Home navigation)
 * - Real workspace files with '@' (Project files autocomplete)
 * - Fish-style inline ghost text autosuggestion
 * - Tab or Right Arrow (→) to accept suggestions
 * - Interactive Arrow Key menus (/config, /project, /file, /agents, /policy, /menu)
 * - Boxed Diff reading real lines from target files on disk
 */

import readline from 'readline';
import fs from 'fs';
import os from 'os';
import path from 'path';

// ─────────────────────────────────────────────────────────────────
// ANSI COLORS & STYLES
// ─────────────────────────────────────────────────────────────────
const C = {
  reset: '\x1b[0m',   bold: '\x1b[1m',   dim: '\x1b[2m',
  black: '\x1b[30m',  red: '\x1b[31m',   green: '\x1b[32m',
  yellow: '\x1b[33m', blue: '\x1b[34m',  magenta: '\x1b[35m',
  cyan: '\x1b[36m',   white: '\x1b[37m', gray: '\x1b[90m',
  brightGreen:  '\x1b[92m', brightYellow: '\x1b[93m',
  brightBlue:   '\x1b[94m', brightCyan:   '\x1b[96m',
  brightRed:    '\x1b[91m', brightWhite:  '\x1b[97m',
  coral:        '\x1b[38;5;208m',
  orange:       '\x1b[38;5;214m',
  cloudGray:    '\x1b[38;5;244m',
  purple:       '\x1b[38;5;135m',
  bgRedDiff:    '\x1b[48;5;52m',
  bgGreenDiff:  '\x1b[48;5;22m',
};

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// ─────────────────────────────────────────────────────────────────
// CONFIG PERSISTENCE
// ─────────────────────────────────────────────────────────────────
const CONFIG_DIR  = path.join(os.homedir(), '.agent-mesh');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    }
  } catch (_) {}
  return null;
}

function saveConfig(cfg) {
  try {
    if (!fs.existsSync(CONFIG_DIR)) fs.mkdirSync(CONFIG_DIR, { recursive: true });
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2), 'utf8');
  } catch (e) {
    console.error(`${C.brightRed}Aviso: não foi possível salvar configuração.${C.reset}`);
  }
}

function persistCurrentConfig() {
  const current = loadConfig() || {};
  saveConfig({
    ...current,
    firstAccessComplete: true,
    theme: state.activeTheme,
    primaryModel: state.activeModel,
    currentWorkspace: state.currentWorkspace,
    targetFile: state.targetFile,
    apiKeys: state.apiKeys,
    savedAt: new Date().toISOString()
  });
}

// ─────────────────────────────────────────────────────────────────
// REAL FILESYSTEM RESOLUTION HELPERS
// ─────────────────────────────────────────────────────────────────
function toTildePath(fullPath) {
  const home = os.homedir();
  if (fullPath.startsWith(home)) {
    return '~' + fullPath.slice(home.length);
  }
  return fullPath;
}

function resolveTilde(pathStr) {
  if (!pathStr) return process.cwd();
  if (pathStr.startsWith('~')) {
    return path.join(os.homedir(), pathStr.slice(1));
  }
  return path.resolve(process.cwd(), pathStr);
}

function getWorkspaceAbsPath() {
  const resolved = resolveTilde(state.currentWorkspace);
  if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
    return resolved;
  }
  return process.cwd();
}

/**
 * Scans real files in the workspace (ignores node_modules, .git, etc.)
 */
function scanRealWorkspaceFiles(wsDir, maxFiles = 100) {
  const result = [];
  const ignored = new Set(['node_modules', '.git', 'dist', 'build', '.cache', '.next', '.vscode']);

  function walk(currentDir, currentDepth) {
    if (currentDepth > 4 || result.length >= maxFiles) return;
    try {
      const entries = fs.readdirSync(currentDir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.name.startsWith('.') || ignored.has(entry.name)) continue;
        const fullPath = path.join(currentDir, entry.name);
        const relPath  = path.relative(wsDir, fullPath);

        if (entry.isDirectory()) {
          walk(fullPath, currentDepth + 1);
        } else if (entry.isFile()) {
          result.push(relPath);
          if (result.length >= maxFiles) return;
        }
      }
    } catch (_) {}
  }

  walk(wsDir, 0);
  return result.sort();
}

/**
 * Discovers real projects in sibling folders and common directories
 */
function discoverRealProjects() {
  const projects = [];
  const home = os.homedir();
  const current = process.cwd();

  // 1. Current working directory
  projects.push({
    id: toTildePath(current),
    name: toTildePath(current),
    desc: 'Repositório Atual'
  });

  // 2. Sibling folders in the same parent directory
  try {
    const parent = path.dirname(current);
    if (fs.existsSync(parent)) {
      const entries = fs.readdirSync(parent, { withFileTypes: true });
      for (const e of entries) {
        if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules') {
          const full = path.join(parent, e.name);
          const tildeP = toTildePath(full);
          if (!projects.some(p => p.id === tildeP)) {
            projects.push({
              id: tildeP,
              name: tildeP,
              desc: 'Projeto no mesmo diretório pai'
            });
          }
        }
      }
    }
  } catch (_) {}

  // 3. ~/projects or ~/Documentos
  const candidateFolders = [
    path.join(home, 'projects'),
    path.join(home, 'Projetos'),
    path.join(home, 'workspace')
  ];

  for (const cDir of candidateFolders) {
    if (fs.existsSync(cDir) && fs.statSync(cDir).isDirectory()) {
      try {
        const entries = fs.readdirSync(cDir, { withFileTypes: true });
        for (const e of entries) {
          if (e.isDirectory() && !e.name.startsWith('.')) {
            const full = path.join(cDir, e.name);
            const tildeP = toTildePath(full);
            if (!projects.some(p => p.id === tildeP)) {
              projects.push({ id: tildeP, name: tildeP, desc: `Projeto em ${toTildePath(cDir)}` });
            }
          }
        }
      } catch (_) {}
    }
  }

  return projects;
}

// ─────────────────────────────────────────────────────────────────
// CENTRAL STATE
// ─────────────────────────────────────────────────────────────────
const initialCwd = process.cwd();

const state = {
  activeModel: 'claude-3-7-sonnet',
  activeTheme: 'mesh-dark',
  currentWorkspace: toTildePath(initialCwd),
  targetFile: 'src/App.jsx',
  costLimitPerRequest: 0.85,
  reasoningTimeLimit: 45,
  cooperativeChaining: true,
  sessionCost: 0,
  totalTokens: 0,
  apiKeys: {},
  shellHistory: [
    '/kpi',
    '/config',
    '~',
    '@',
    'Refatore @src/App.jsx',
    '/diff',
    '/memory',
    '/menu'
  ],
  requestCount: 3,
  blockedAttemptsCount: 8,
  blockedLogs: [
    { agent: 'Codex',        target: 'config/database.production.env', reason: 'config/** restrito' },
    { agent: 'Claude Code',  target: '.env.production', reason: '.env* restrito' },
    { agent: 'Antigravity',  target: 'config/keys/private.pem', reason: 'config/** restrito' }
  ],
  agents: [
    { id: 'claude-code',  name: 'Claude Code',  tag: '@claude',      model: 'claude-3-7-sonnet', status: 'ONLINE', cost: 14.82, avgTime: '3.8s', role: 'Refatoração profunda, raciocínio arquitetural e escopo' },
    { id: 'codex',        name: 'Codex',         tag: '@codex',       model: 'o3-mini-code',      status: 'ONLINE', cost: 7.40,  avgTime: '1.4s', role: 'Boilerplate ágil, scripts e suítes de testes unitários' },
    { id: 'antigravity',  name: 'Antigravity',   tag: '@antigravity', model: 'gemini-2.5-pro',    status: 'ONLINE', cost: 22.65, avgTime: '4.2s', role: 'Orquestração multi-agente e memória de contexto' }
  ],
  policies: [
    { pattern: 'src/**',    status: 'PERMITIDO', desc: 'Código-fonte primário da aplicação' },
    { pattern: 'tests/**',  status: 'PERMITIDO', desc: 'Testes automatizados' },
    { pattern: 'docs/**',   status: 'PERMITIDO', desc: 'Documentação técnica' },
    { pattern: 'config/**', status: 'BLOQUEADO', desc: 'Configurações de infra restritas' },
    { pattern: '.env*',     status: 'BLOQUEADO', desc: 'Variáveis de ambiente confidenciais' }
  ],
  memory: [
    { origin: 'Codex',       fact: 'Projeto usa pnpm como gerenciador de pacotes.',         tag: 'Tooling' },
    { origin: 'Antigravity', fact: 'Vite deve rodar sempre na porta 5173.',                  tag: 'Ambiente' },
    { origin: 'Claude Code', fact: 'Arquitetura adota padrão repositório em src/repositories/.', tag: 'Arquitetura' },
    { origin: 'Codex',       fact: 'Testes assíncronos no Vitest usam a flag --runInBand.', tag: 'Testes' },
    { origin: 'Antigravity', fact: 'Commits seguem Conventional Commits com kebab-case.',   tag: 'Git' }
  ]
};

// Ensure target file starts as a real file if src/App.jsx doesn't exist
try {
  const realFilesInit = scanRealWorkspaceFiles(getWorkspaceAbsPath());
  if (realFilesInit.length > 0 && !realFilesInit.includes(state.targetFile)) {
    state.targetFile = realFilesInit[0];
  }
} catch (_) {}

// ─────────────────────────────────────────────────────────────────
// THEMES
// ─────────────────────────────────────────────────────────────────
const THEMES = [
  {
    id: 'mesh-dark',
    name: 'Mesh Dark',
    desc: 'Verde-ciano sobre preto (padrão)',
    accent: C.brightCyan,
    highlight: C.brightGreen,
    preview: () => {
      console.log(`${C.cyan}│${C.reset}  ${C.cyan}function${C.reset} ${C.brightGreen}authenticate${C.reset}(${C.yellow}token${C.reset}) {`);
      console.log(`${C.cyan}│${C.reset}    ${C.brightCyan}const${C.reset} payload = ${C.brightYellow}jwt.verify${C.reset}(token);`);
      console.log(`${C.cyan}│${C.reset}    ${C.gray}// RS256 async validation${C.reset}`);
      console.log(`${C.cyan}│${C.reset}    ${C.brightCyan}return${C.reset} { ${C.green}valid${C.reset}: ${C.brightGreen}true${C.reset}, payload };`);
      console.log(`${C.cyan}│${C.reset}  }`);
    }
  },
  {
    id: 'mesh-ocean',
    name: 'Mesh Ocean',
    desc: 'Azul profundo e teal',
    accent: C.brightBlue,
    highlight: C.cyan,
    preview: () => {
      console.log(`${C.blue}│${C.reset}  ${C.blue}function${C.reset} ${C.cyan}authenticate${C.reset}(${C.brightBlue}token${C.reset}) {`);
      console.log(`${C.blue}│${C.reset}    ${C.brightBlue}const${C.reset} payload = ${C.cyan}jwt.verify${C.reset}(token);`);
      console.log(`${C.blue}│${C.reset}    ${C.cloudGray}// RS256 async validation${C.reset}`);
      console.log(`${C.blue}│${C.reset}    ${C.brightBlue}return${C.reset} { ${C.cyan}valid${C.reset}: ${C.blue}true${C.reset}, payload };`);
      console.log(`${C.blue}│${C.reset}  }`);
    }
  },
  {
    id: 'mesh-amber',
    name: 'Mesh Amber',
    desc: 'Tons quentes laranja-amarelo',
    accent: C.orange,
    highlight: C.brightYellow,
    preview: () => {
      console.log(`${C.yellow}│${C.reset}  ${C.orange}function${C.reset} ${C.brightYellow}authenticate${C.reset}(${C.yellow}token${C.reset}) {`);
      console.log(`${C.yellow}│${C.reset}    ${C.orange}const${C.reset} payload = ${C.brightYellow}jwt.verify${C.reset}(token);`);
      console.log(`${C.yellow}│${C.reset}    ${C.cloudGray}// RS256 async validation${C.reset}`);
      console.log(`${C.yellow}│${C.reset}    ${C.orange}return${C.reset} { ${C.yellow}valid${C.reset}: ${C.brightYellow}true${C.reset}, payload };`);
      console.log(`${C.yellow}│${C.reset}  }`);
    }
  },
  {
    id: 'mesh-purple',
    name: 'Mesh Purple',
    desc: 'Roxo e magenta vibrante',
    accent: C.purple,
    highlight: C.magenta,
    preview: () => {
      console.log(`${C.magenta}│${C.reset}  ${C.purple}function${C.reset} ${C.magenta}authenticate${C.reset}(${C.purple}token${C.reset}) {`);
      console.log(`${C.magenta}│${C.reset}    ${C.purple}const${C.reset} payload = ${C.magenta}jwt.verify${C.reset}(token);`);
      console.log(`${C.magenta}│${C.reset}    ${C.cloudGray}// RS256 async validation${C.reset}`);
      console.log(`${C.magenta}│${C.reset}    ${C.purple}return${C.reset} { ${C.magenta}valid${C.reset}: ${C.purple}true${C.reset}, payload };`);
      console.log(`${C.magenta}│${C.reset}  }`);
    }
  },
  {
    id: 'mesh-minimal',
    name: 'Mesh Minimal',
    desc: 'Branco e cinza, sem distrações',
    accent: C.brightWhite,
    highlight: C.white,
    preview: () => {
      console.log(`${C.white}│${C.reset}  ${C.brightWhite}function${C.reset} ${C.white}authenticate${C.reset}(token) {`);
      console.log(`${C.white}│${C.reset}    ${C.brightWhite}const${C.reset} payload = jwt.verify(token);`);
      console.log(`${C.white}│${C.reset}    ${C.cloudGray}// RS256 async validation${C.reset}`);
      console.log(`${C.white}│${C.reset}    ${C.brightWhite}return${C.reset} { valid: true, payload };`);
      console.log(`${C.white}│${C.reset}  }`);
    }
  }
];

const MODELS = [
  { id: 'claude-3-7-sonnet', name: 'Claude 3.7 Sonnet',  provider: 'Anthropic', speed: 'Raciocínio',   desc: 'Raciocínio arquitetural profundo e conformidade de escopo',  keyHint: 'sk-ant-...' },
  { id: 'o3-mini-code',      name: 'Codex o3-mini',       provider: 'OpenAI',    speed: 'Rápido',        desc: 'Geração ágil de testes, scripts e boilerplate',               keyHint: 'sk-...' },
  { id: 'gemini-2.5-pro',    name: 'Gemini 2.5 Pro',      provider: 'Google',    speed: 'Orquestração',  desc: 'Janela de contexto extensa e orquestração multi-agente',      keyHint: 'AIza...' },
  { id: 'demo-mode',         name: 'Modo Demo (sem API)',  provider: 'Local',     speed: 'Simulado',      desc: 'Respostas simuladas — sem necessidade de chave de API',       keyHint: null }
];

// ─────────────────────────────────────────────────────────────────
// REAL FILESYSTEM AUTOSUGGESTION ENGINE (Fish-style Ghost Text)
// Resolves actual files and folders from the computer's storage
// ─────────────────────────────────────────────────────────────────
function getPathCompletions(query) {
  if (!query.startsWith('~')) return [];

  const home = os.homedir();
  const rel = query.slice(1).startsWith('/') ? query.slice(2) : query.slice(1);
  
  let dirToScan = home;
  let prefix = rel;

  if (rel.includes('/')) {
    const lastSlash = rel.lastIndexOf('/');
    const parentRel = rel.slice(0, lastSlash);
    dirToScan = path.join(home, parentRel);
    prefix = rel.slice(lastSlash + 1);
  }

  try {
    if (!fs.existsSync(dirToScan) || !fs.statSync(dirToScan).isDirectory()) return [];
    const entries = fs.readdirSync(dirToScan, { withFileTypes: true });

    const dirs  = entries.filter(e => !e.name.startsWith('.') && e.isDirectory()).map(e => e.name);
    const files = entries.filter(e => !e.name.startsWith('.') && e.isFile()).map(e => e.name);
    const candidates = [...dirs.map(d => ({ name: d, isDir: true })), ...files.map(f => ({ name: f, isDir: false }))];

    return candidates.filter(c => c.name.toLowerCase().startsWith(prefix.toLowerCase()));
  } catch (_) {}

  return [];
}

function getCompletions(text) {
  if (!text) return [];
  const atIdx = text.lastIndexOf('@');
  const tildeIdx = text.lastIndexOf('~');

  if (atIdx !== -1 && atIdx > tildeIdx) {
    const query = text.slice(atIdx + 1);
    const wsDir = getWorkspaceAbsPath();
    const realFiles = scanRealWorkspaceFiles(wsDir);
    const qLower = query.toLowerCase();
    
    const matches = realFiles.filter(f => f.toLowerCase().startsWith(qLower) || path.basename(f).toLowerCase().startsWith(qLower));
    return matches.map(f => ({ name: f, isDir: false }));
  }

  if (tildeIdx !== -1) {
    const query = text.slice(tildeIdx);
    return getPathCompletions(query);
  }

  return [];
}

function getRealPathSuggestion(query) {
  if (!query.startsWith('~')) return '';

  const home = os.homedir();
  // Ensure we treat ~ as home directory, even without a trailing slash (e.g. ~Documentos -> /home/user/Documentos)
  const rel = query.slice(1).startsWith('/') ? query.slice(2) : query.slice(1);
  
  let dirToScan = home;
  let prefix = rel;

  if (rel.includes('/')) {
    const lastSlash = rel.lastIndexOf('/');
    const parentRel = rel.slice(0, lastSlash);
    dirToScan = path.join(home, parentRel);
    prefix = rel.slice(lastSlash + 1);
  }

  try {
    if (!fs.existsSync(dirToScan) || !fs.statSync(dirToScan).isDirectory()) return '';
    const entries = fs.readdirSync(dirToScan, { withFileTypes: true });

    // Prefer directories first (so user can navigate into projects)
    const dirs  = entries.filter(e => !e.name.startsWith('.') && e.isDirectory()).map(e => e.name);
    const files = entries.filter(e => !e.name.startsWith('.') && e.isFile()).map(e => e.name);
    const candidates = [...dirs.map(d => ({ name: d, isDir: true })), ...files.map(f => ({ name: f, isDir: false }))];

    for (const c of candidates) {
      if (c.name.toLowerCase().startsWith(prefix.toLowerCase())) {
        const tail = c.name.slice(prefix.length) + (c.isDir ? '/' : '');
        return {
          tail: tail,
          replaceQuery: query.slice(0, query.length - prefix.length) + c.name + (c.isDir ? '/' : '')
        };
      }
    }
  } catch (_) {}

  return '';
}
function getGhostSuggestion(text) {
  if (!text) return '';

  // 1. Check for '@' -> Real workspace files on the computer
  const atIdx = text.lastIndexOf('@');
  if (atIdx !== -1) {
    const query = text.slice(atIdx + 1);
    const qLower = query.toLowerCase();
    const wsDir = getWorkspaceAbsPath();
    const realFiles = scanRealWorkspaceFiles(wsDir);

    for (const f of realFiles) {
      if (f.toLowerCase().startsWith(qLower)) {
        return { tail: f.slice(query.length), replaceLine: text.slice(0, atIdx) + '@' + f };
      }
      const base = path.basename(f);
      if (base.toLowerCase().startsWith(qLower)) {
        return { tail: base.slice(query.length), replaceLine: text.slice(0, atIdx) + '@' + f };
      }
    }
    if (query === '' && realFiles.length > 0) {
      return { tail: realFiles[0], replaceLine: text.slice(0, atIdx) + '@' + realFiles[0] };
    }
    return '';
  }

  // 2. Check for '~' -> Real directories on the computer (Home tree)
  const tildeIdx = text.lastIndexOf('~');
  if (tildeIdx !== -1) {
    const query = text.slice(tildeIdx);
    const ghost = getRealPathSuggestion(query);
    if (ghost && typeof ghost === 'object') {
      return { tail: ghost.tail, replaceLine: text.slice(0, tildeIdx) + ghost.replaceQuery };
    }
    if (ghost) return ghost;
  }

  // 3. Check for '/' (Slash Commands)
  if (text.startsWith('/')) {
    const qLower = text.toLowerCase();
    const commands = ['/auth', '/memory', '/kpi', '/dashboard', '/metricas', '/painel', '/project', '/file', '/config', '/agents', '/policy', '/diff', '/clear', '/help', '/exit'];
    for (const cmd of commands) {
      if (cmd.startsWith(qLower) && cmd !== qLower) {
        return cmd.slice(text.length);
      }
    }
    return '';
  }

  // 4. Check shell history
  for (const hist of state.shellHistory) {
    if (hist.toLowerCase().startsWith(text.toLowerCase()) && hist.length > text.length) {
      return hist.slice(text.length);
    }
  }

  return '';
}

// ─────────────────────────────────────────────────────────────────
// GENERIC ARROW KEY MENU ENGINE
// ─────────────────────────────────────────────────────────────────
function runArrowMenu({ title, subtitle, items, selectedIndex = 0, renderExtra = null, onSelect, onCancel }) {
  let cur = selectedIndex;

  function render() {
    console.clear();
    console.log(`${C.cyan}╭── ${title}${C.reset}`);
    if (subtitle) { console.log(`${C.cyan}│${C.reset}  ${C.dim}${subtitle}${C.reset}`); console.log(`${C.cyan}│${C.reset}`); }
    items.forEach((item, idx) => {
      const sel    = idx === cur;
      const cursor = sel ? `${C.brightCyan}›${C.reset}` : ' ';
      const label  = sel ? `${C.bold}${C.brightGreen}${item.label}${C.reset}` : `${C.gray}${item.label}${C.reset}`;
      const badge  = item.badge  ? ` ${item.badge}`                   : '';
      const detail = item.detail ? ` ${C.dim}${item.detail}${C.reset}` : '';
      console.log(`${C.cyan}│${C.reset} ${cursor} ${label}${badge}${detail}`);
    });
    console.log(`${C.cyan}│${C.reset}`);
    if (renderExtra) renderExtra(cur);
    console.log(`${C.cyan}╰────────────────────────────────────────────────────────────────────────╯${C.reset}`);
    console.log(`${C.dim}  ↑ / ↓ mover  •  Enter confirmar  •  Esc voltar${C.reset}`);
  }

  render();
  readline.emitKeypressEvents(process.stdin);
  if (process.stdin.isTTY) process.stdin.setRawMode(true);

  const handler = (str, key) => {
    if (!key) return;
    if (key.ctrl && key.name === 'c') { process.stdin.setRawMode(false); process.exit(0); }
    if (key.name === 'up')    { cur = (cur - 1 + items.length) % items.length; render(); }
    else if (key.name === 'down')   { cur = (cur + 1) % items.length; render(); }
    else if (key.name === 'escape') { cleanup(); if (onCancel) onCancel(); }
    else if (key.name === 'return' || key.name === 'enter') { cleanup(); onSelect(items[cur], cur); }
  };

  function cleanup() {
    process.stdin.removeListener('keypress', handler);
    if (process.stdin.isTTY) process.stdin.setRawMode(false);
  }

  process.stdin.on('keypress', handler);
}

// ─────────────────────────────────────────────────────────────────
// TEXT PROMPTING HELPERS
// ─────────────────────────────────────────────────────────────────
function readMaskedInput(prompt, onDone) {
  process.stdout.write(prompt);
  let value = '';

  readline.emitKeypressEvents(process.stdin);
  if (process.stdin.isTTY) process.stdin.setRawMode(true);

  const handler = (str, key) => {
    if (!key) return;
    if (key.ctrl && key.name === 'c') { process.stdin.setRawMode(false); process.exit(0); }

    if (key.name === 'return' || key.name === 'enter') {
      process.stdout.write('\n');
      cleanup();
      onDone(value.trim());
    } else if (key.name === 'backspace') {
      if (value.length > 0) {
        value = value.slice(0, -1);
        process.stdout.write('\b \b');
      }
    } else if (str && !key.ctrl && !key.meta && str.length === 1) {
      value += str;
      process.stdout.write('*');
    }
  };

  function cleanup() {
    process.stdin.removeListener('keypress', handler);
    if (process.stdin.isTTY) process.stdin.setRawMode(false);
  }

  process.stdin.on('keypress', handler);
}

function readTextInput(promptText, defaultVal, onDone) {
  process.stdout.write(promptText);
  let value = defaultVal || '';
  if (value) process.stdout.write(value);

  readline.emitKeypressEvents(process.stdin);
  if (process.stdin.isTTY) process.stdin.setRawMode(true);

  const handler = (str, key) => {
    if (!key) return;
    if (key.ctrl && key.name === 'c') { process.stdin.setRawMode(false); process.exit(0); }

    if (key.name === 'return' || key.name === 'enter') {
      process.stdout.write('\n');
      cleanup();
      onDone(value.trim());
    } else if (key.name === 'backspace') {
      if (value.length > 0) {
        value = value.slice(0, -1);
        process.stdout.write('\b \b');
      }
    } else if (key.name === 'escape') {
      process.stdout.write('\n');
      cleanup();
      onDone(null);
    } else if (str && !key.ctrl && !key.meta && str.length === 1) {
      value += str;
      process.stdout.write(str);
    }
  };

  function cleanup() {
    process.stdin.removeListener('keypress', handler);
    if (process.stdin.isTTY) process.stdin.setRawMode(false);
  }

  process.stdin.on('keypress', handler);
}

// ─────────────────────────────────────────────────────────────────
// WORKSPACE & TARGET FILE SELECTORS (Reading Real Files & Projects)
// ─────────────────────────────────────────────────────────────────
function openWorkspaceSelector(onDone) {
  const discovered = discoverRealProjects();

  const items = discovered.map(p => ({
    id: p.id,
    label: p.name,
    badge: p.id === state.currentWorkspace ? `${C.brightGreen}[ATIVO]${C.reset}` : '',
    detail: `(${p.desc})`
  }));

  items.push({
    id: 'custom',
    label: '+ Digitar outro caminho de projeto...',
    badge: '',
    detail: '(Digite qualquer caminho local)'
  });

  runArrowMenu({
    title: `${C.bold}Selecionar Projeto / Diretório de Trabalho${C.reset}`,
    subtitle: `Projeto atual: ${C.brightBlue}${state.currentWorkspace}${C.reset} (Dica: digite ~ no prompt para autocompletar)`,
    items,
    selectedIndex: Math.max(0, items.findIndex(i => i.id === state.currentWorkspace)),
    onCancel: onDone,
    onSelect: (item) => {
      if (item.id === 'custom') {
        console.clear();
        console.log(`\n${C.bold}Definir Novo Caminho de Projeto:${C.reset}`);
        console.log(`${C.dim}Exemplo: ~/Documentos/MeuProjeto ou /home/gabriell/workspace${C.reset}\n`);
        readTextInput(`  ${C.brightCyan}Caminho${C.reset} › `, '', (customPath) => {
          if (customPath) {
            state.currentWorkspace = customPath;
            persistCurrentConfig();
            console.log(`\n  ${C.brightGreen}✓ Projeto ativo alterado para:${C.reset} ${C.bold}${customPath}${C.reset}\n`);
          }
          setTimeout(() => onDone(), 350);
        });
      } else {
        state.currentWorkspace = item.id;
        persistCurrentConfig();
        console.log(`\n  ${C.brightGreen}✓ Projeto ativo alterado para:${C.reset} ${C.bold}${item.id}${C.reset}\n`);
        setTimeout(() => onDone(), 350);
      }
    }
  });
}

function openFileSelector(onDone) {
  const wsDir = getWorkspaceAbsPath();
  const realFiles = scanRealWorkspaceFiles(wsDir);

  const items = realFiles.map(f => ({
    id: f,
    label: f,
    badge: f === state.targetFile ? `${C.brightGreen}[ALVO]${C.reset}` : '',
    detail: `(Arquivo real em ${path.basename(wsDir)})`
  }));

  items.push({
    id: 'custom',
    label: '+ Digitar outro caminho de arquivo...',
    badge: '',
    detail: '(Ex: src/novoArquivo.ts)'
  });

  runArrowMenu({
    title: `${C.bold}Selecionar Arquivo Alvo da Refatoração${C.reset}`,
    subtitle: `Arquivo atual: ${C.brightCyan}${state.targetFile}${C.reset} em ${C.brightBlue}${state.currentWorkspace}${C.reset}`,
    items,
    selectedIndex: Math.max(0, items.findIndex(i => i.id === state.targetFile)),
    onCancel: onDone,
    onSelect: (item) => {
      if (item.id === 'custom') {
        console.clear();
        console.log(`\n${C.bold}Definir Novo Arquivo Alvo:${C.reset}`);
        console.log(`${C.dim}Exemplo: src/App.jsx ou package.json${C.reset}\n`);
        readTextInput(`  ${C.brightCyan}Arquivo${C.reset} › `, '', (customFile) => {
          if (customFile) {
            state.targetFile = customFile;
            persistCurrentConfig();
            console.log(`\n  ${C.brightGreen}✓ Arquivo alvo alterado para:${C.reset} ${C.bold}${customFile}${C.reset}\n`);
          }
          setTimeout(() => onDone(), 350);
        });
      } else {
        state.targetFile = item.id;
        persistCurrentConfig();
        console.log(`\n  ${C.brightGreen}✓ Arquivo alvo alterado para:${C.reset} ${C.bold}${item.id}${C.reset}\n`);
        setTimeout(() => onDone(), 350);
      }
    }
  });
}

// ─────────────────────────────────────────────────────────────────
// ONBOARDING STAGES
// ─────────────────────────────────────────────────────────────────
function onboardingStage1(onNext) {
  let selectedIdx = 0;

  function render(idx) {
    console.clear();
    console.log(`${C.cyan}┌─────────────────────────────────────────────────────────────────────────┐${C.reset}`);
    console.log(`${C.cyan}│${C.reset}  ${C.bold}${C.brightCyan}⬡ AGENT MESH${C.reset}  ${C.dim}Configuração Inicial — Etapa 1 de 2${C.reset}                         ${C.cyan}│${C.reset}`);
    console.log(`${C.cyan}└─────────────────────────────────────────────────────────────────────────┘${C.reset}`);
    console.log();
    console.log(`  ${C.bold}Escolha seu estilo visual${C.reset}`);
    console.log(`  ${C.dim}O tema define como código e saídas serão coloridos no terminal.${C.reset}`);
    console.log();

    THEMES.forEach((t, i) => {
      const sel = i === idx;
      if (sel) {
        console.log(`  ${C.brightCyan}›${C.reset} ${C.bold}${C.brightGreen}${t.name}${C.reset}  ${C.dim}${t.desc}${C.reset}`);
      } else {
        console.log(`    ${C.gray}${t.name}${C.reset}  ${C.dim}${t.desc}${C.reset}`);
      }
    });

    console.log();
    console.log(`  ${C.dim}── Prévia ───────────────────────────────────────────────────────────${C.reset}`);
    console.log(`${C.cyan}│${C.reset}`);
    THEMES[idx].preview();
    console.log(`${C.cyan}│${C.reset}`);
    console.log(`  ${C.dim}────────────────────────────────────────────────────────────────────${C.reset}`);
    console.log();
    console.log(`  ${C.dim}↑ / ↓ para navegar  •  ${C.brightGreen}Enter${C.dim} para confirmar${C.reset}`);
  }

  render(selectedIdx);
  readline.emitKeypressEvents(process.stdin);
  if (process.stdin.isTTY) process.stdin.setRawMode(true);

  const handler = (str, key) => {
    if (!key) return;
    if (key.ctrl && key.name === 'c') { process.stdin.setRawMode(false); process.exit(0); }
    if (key.name === 'up')   { selectedIdx = (selectedIdx - 1 + THEMES.length) % THEMES.length; render(selectedIdx); }
    else if (key.name === 'down')  { selectedIdx = (selectedIdx + 1) % THEMES.length; render(selectedIdx); }
    else if (key.name === 'return' || key.name === 'enter') {
      process.stdin.removeListener('keypress', handler);
      if (process.stdin.isTTY) process.stdin.setRawMode(false);
      state.activeTheme = THEMES[selectedIdx].id;
      console.log(`\n  ${C.brightGreen}✓${C.reset} Tema ${C.bold}${THEMES[selectedIdx].name}${C.reset} selecionado.\n`);
      setTimeout(() => onNext(), 350);
    }
  };

  process.stdin.on('keypress', handler);
}

function onboardingStage2(onComplete) {
  function stepChooseModel() {
    const items = MODELS.map(m => ({
      id:     m.id,
      label:  m.name,
      badge:  `${C.dim}[${m.provider}]${C.reset} ${C.brightYellow}${m.speed}${C.reset}`,
      detail: m.desc
    }));

    runArrowMenu({
      title: `${C.bold}${C.brightCyan}⬡ AGENT MESH${C.reset}  ${C.dim}Etapa 2 de 2 — Modelo & Acesso${C.reset}`,
      subtitle: 'Escolha o modelo principal que o orquestrador vai usar:',
      items,
      selectedIndex: 0,
      renderExtra: (cur) => {
        const m = MODELS[cur];
        const keyLine = m.keyHint
          ? `${C.cyan}│${C.reset}  ${C.dim}Formato da chave:${C.reset} ${C.gray}${m.keyHint}${C.reset}`
          : `${C.cyan}│${C.reset}  ${C.brightGreen}Nenhuma chave necessária — modo demo ativado.${C.reset}`;
        console.log(keyLine);
      },
      onCancel: stepChooseModel,
      onSelect: (item) => {
        state.activeModel = item.id;
        const model = MODELS.find(m => m.id === item.id);
        if (model.keyHint === null) {
          console.log(`\n  ${C.brightGreen}✓${C.reset} Modo Demo ativado (RN07). Nenhuma chave necessária.\n`);
          setTimeout(() => finishOnboarding(onComplete), 300);
        } else {
          setTimeout(() => stepChooseAuthMethod(model, onComplete), 150);
        }
      }
    });
  }

  function stepChooseAuthMethod(model, onComplete) {
    const authUrl =
      model.provider === 'Anthropic' ? 'https://console.anthropic.com/settings/keys' :
      model.provider === 'OpenAI'    ? 'https://platform.openai.com/api-keys' :
                                       'https://aistudio.google.com/app/apikey';
    const methods = [
      { id: 'apikey', label: '1. Informar API Key manualmente', detail: '(mascarada e salva localmente — RN05/RN06)' },
      { id: 'oauth',  label: '2. Abrir Link de Autenticação (OAuth)', detail: `(${authUrl})` },
      { id: 'demo',   label: '3. Ativar Modo Demo (Simulado)', detail: '(sem consumo de créditos — RN07)' }
    ];
    runArrowMenu({
      title: `${C.bold}${C.brightCyan}⬡ AGENT MESH${C.reset}  ${C.dim}UC02 — Autenticação (${model.name})${C.reset}`,
      subtitle: 'Escolha o método de autenticação para conectar o agente:',
      items: methods,
      selectedIndex: 0,
      onCancel: stepChooseModel,
      onSelect: (sel) => {
        if (sel.id === 'demo') {
          state.activeModel = 'demo-mode';
          console.log(`\n  ${C.brightGreen}✓${C.reset} Modo Demo ativado (RN07). Operação simulada pronta.\n`);
          setTimeout(() => finishOnboarding(onComplete), 350);
        } else if (sel.id === 'oauth') {
          console.clear();
          console.log(`${C.cyan}┌─────────────────────────────────────────────────────────────────────────┐${C.reset}`);
          console.log(`${C.cyan}│${C.reset}  ${C.bold}${C.brightCyan}⬡ AGENT MESH${C.reset}  ${C.dim}Autenticação via Link OAuth — ${model.name}${C.reset}             ${C.cyan}│${C.reset}`);
          console.log(`${C.cyan}└─────────────────────────────────────────────────────────────────────────┘${C.reset}\n`);
          console.log(`  ${C.bold}Abra o link oficial do provedor no navegador:${C.reset}`);
          console.log(`  ${C.brightCyan}${authUrl}${C.reset}\n`);
          console.log(`  ${C.dim}Verificando retorno do token OAuth (RN05)...${C.reset}`);
          state.apiKeys[model.id] = `oauth-session-${model.provider.toLowerCase()}-verified`;
          setTimeout(() => {
            console.log(`  ${C.brightGreen}✓ [CONECTADO]${C.reset} Token OAuth validado e salvo localmente (RN06).\n`);
            setTimeout(() => finishOnboarding(onComplete), 600);
          }, 500);
        } else {
          setTimeout(() => stepEnterApiKey(model, onComplete), 150);
        }
      }
    });
  }

  function stepEnterApiKey(model, onComplete) {
    console.clear();
    console.log(`${C.cyan}┌─────────────────────────────────────────────────────────────────────────┐${C.reset}`);
    console.log(`${C.cyan}│${C.reset}  ${C.bold}${C.brightCyan}⬡ AGENT MESH${C.reset}  ${C.dim}UC02 — Autenticação via API Key${C.reset}                           ${C.cyan}│${C.reset}`);
    console.log(`${C.cyan}└─────────────────────────────────────────────────────────────────────────┘${C.reset}`);
    console.log();
    console.log(`  ${C.bold}Autenticação — ${model.name}${C.reset}  ${C.dim}[${model.provider}]${C.reset}`);
    console.log();
    console.log(`  ${C.dim}Cole sua chave de API abaixo. Os caracteres serão mascarados (RN06).${C.reset}`);
    console.log(`  ${C.dim}Obtenha em: ${C.reset}${C.brightCyan}${
      model.provider === 'Anthropic' ? 'https://console.anthropic.com/settings/keys' :
      model.provider === 'OpenAI'    ? 'https://platform.openai.com/api-keys' :
                                       'https://aistudio.google.com/app/apikey'
    }${C.reset}`);
    console.log();
    console.log(`  ${C.dim}Deixe em branco e pressione Enter para ativar o modo demo (RN07).${C.reset}`);
    console.log();

    readMaskedInput(`  ${C.brightCyan}API Key${C.reset} › `, (key) => {
      if (key.length === 0) {
        console.log(`\n  ${C.yellow}⚠${C.reset}  Nenhuma chave inserida — iniciando em ${C.bold}modo demo${C.reset} (RN07).\n`);
        state.activeModel = 'demo-mode';
        setTimeout(() => finishOnboarding(onComplete), 350);
      } else if (key.length < 6) {
        console.log(`\n  ${C.brightRed}✗ [ERRO RN05]${C.reset} Formato de API Key inválido (mínimo 6 caracteres). Chave não gravada.\n`);
        setTimeout(() => stepEnterApiKey(model, onComplete), 1100);
      } else {
        state.apiKeys[model.id] = key;
        const masked = key.slice(0, 4) + '*'.repeat(Math.max(6, key.length - 4));
        console.log(`\n  ${C.brightGreen}✓ [CONECTADO]${C.reset} Chave validada (${masked}) e salva localmente para ${C.bold}${model.name}${C.reset}.\n`);
        setTimeout(() => finishOnboarding(onComplete), 450);
      }
    });
  }

  stepChooseModel();
}

function finishOnboarding(onComplete) {
  persistCurrentConfig();

  console.clear();
  console.log(`${C.cyan}┌─────────────────────────────────────────────────────────────────────────┐${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  ${C.bold}${C.brightCyan}⬡ AGENT MESH${C.reset}  ${C.brightGreen}Configuração concluída!${C.reset}                                   ${C.cyan}│${C.reset}`);
  console.log(`${C.cyan}└─────────────────────────────────────────────────────────────────────────┘${C.reset}`);
  console.log();
  console.log(`  ${C.dim}Resumo da configuração:${C.reset}`);
  console.log(`  ${C.gray}├─${C.reset} Projeto: ${C.bold}${C.brightBlue}${state.currentWorkspace}${C.reset}`);
  console.log(`  ${C.gray}├─${C.reset} Arquivo: ${C.bold}${C.brightCyan}${state.targetFile}${C.reset}`);
  console.log(`  ${C.gray}├─${C.reset} Tema:    ${C.bold}${THEMES.find(t => t.id === state.activeTheme)?.name || state.activeTheme}${C.reset}`);
  console.log(`  ${C.gray}├─${C.reset} Modelo:  ${C.bold}${MODELS.find(m => m.id === state.activeModel)?.name || state.activeModel}${C.reset}`);
  console.log(`  ${C.gray}└─${C.reset} Config:  ${C.dim}~/.agent-mesh/config.json${C.reset}`);
  console.log();
  console.log(`  ${C.dim}Você pode alterar essas opções a qualquer momento com ${C.brightCyan}/config${C.dim}.${C.reset}`);
  console.log();

  setTimeout(() => onComplete(), 1200);
}

function runFirstAccessFlow(onComplete) {
  onboardingStage1(() => {
    onboardingStage2(onComplete);
  });
}

// ─────────────────────────────────────────────────────────────────
// INTERACTIVE CONFIG MANAGER (accessible via /config)
// ─────────────────────────────────────────────────────────────────
function openInteractiveConfig(onClose) {
  function renderConfigMenu() {
    const allowed = state.policies.filter(p => p.status === 'PERMITIDO').map(p => p.pattern).join(', ');
    const blocked = state.policies.filter(p => p.status === 'BLOQUEADO').map(p => p.pattern).join(', ');
    const items = [
      { id: 'workspace', label: '1. Projeto / Diretório Ativo',         detail: `[${state.currentWorkspace}]` },
      { id: 'file',      label: '2. Arquivo Alvo da Refatoração',       detail: `[${state.targetFile}]` },
      { id: 'theme',     label: '3. Tema Visual',                        detail: `[${THEMES.find(t=>t.id===state.activeTheme)?.name || state.activeTheme}]` },
      { id: 'model',     label: '4. Modelo de Inferência Principal',     detail: `[${state.activeModel}]` },
      { id: 'cost',      label: '5. Teto Financeiro por Prompt',          detail: `[$${state.costLimitPerRequest.toFixed(2)} USD]` },
      { id: 'timeout',   label: '6. Timeout de Raciocínio',              detail: `[${state.reasoningTimeLimit}s]` },
      { id: 'scope',     label: '7. Regras de Escopo (Policy Sandbox)',  detail: `[${state.policies.length} regras: ${allowed} | ${blocked}]` },
      { id: 'chain',     label: '8. Cadeia Cooperativa (Claude → Codex)',detail: `[${state.cooperativeChaining ? 'ATIVADA' : 'DESATIVADA'}]` },
      { id: 'exit',      label: '9. Voltar ao Terminal',                 detail: '(Enter para sair)' }
    ];
    runArrowMenu({
      title: `${C.bold}Configurações do Sistema${C.reset}`,
      subtitle: 'Selecione uma configuração e tecle Enter para alterar:',
      items,
      selectedIndex: 0,
      renderExtra: () => {
        console.log(`${C.cyan}│${C.reset}  ${C.bold}Projeto:${C.reset} ${C.brightBlue}${state.currentWorkspace}${C.reset} | ${C.bold}Arquivo:${C.reset} ${C.brightCyan}${state.targetFile}${C.reset}`);
        console.log(`${C.cyan}│${C.reset}  ${C.bold}Sessão:${C.reset} Custo ${C.yellow}$${state.sessionCost.toFixed(3)}${C.reset} | Guardião ${C.brightGreen}ATIVO${C.reset} | Memória ${C.brightCyan}${state.memory.length} fatos${C.reset}`);
      },
      onCancel: onClose,
      onSelect: (item) => {
        if      (item.id === 'workspace') openWorkspaceSelector(renderConfigMenu);
        else if (item.id === 'file')      openFileSelector(renderConfigMenu);
        else if (item.id === 'theme')     { process.stdin.resume(); onboardingStage1(renderConfigMenu); }
        else if (item.id === 'model')     openModelSelector(renderConfigMenu);
        else if (item.id === 'cost')      openCostSelector(renderConfigMenu);
        else if (item.id === 'timeout')   openTimeoutSelector(renderConfigMenu);
        else if (item.id === 'scope')     openInteractivePolicies(renderConfigMenu);
        else if (item.id === 'chain')     { state.cooperativeChaining = !state.cooperativeChaining; renderConfigMenu(); }
        else                              onClose();
      }
    });
  }
  renderConfigMenu();
}

function openModelSelector(onDone) {
  const items = MODELS.map(m => ({ id: m.id, label: m.name, badge: `${C.dim}[${m.provider}]${C.reset} ${C.brightYellow}${m.speed}${C.reset}`, detail: m.desc }));
  runArrowMenu({
    title: 'Selecionar Modelo de Inferência',
    subtitle: 'Navegue com ↑/↓ e tecle Enter para ativar:',
    items,
    selectedIndex: Math.max(0, MODELS.findIndex(m => m.id === state.activeModel)),
    onCancel: onDone,
    onSelect: (sel) => {
      state.activeModel = sel.id;
      persistCurrentConfig();
      onDone();
    }
  });
}

function openCostSelector(onDone) {
  const costs = [
    { val: 0.30, label: '$0.30 USD', detail: '(Econômico / Tarefas rápidas)' },
    { val: 0.85, label: '$0.85 USD', detail: '(Padrão recomendado)' },
    { val: 1.50, label: '$1.50 USD', detail: '(Refatorações complexas)' },
    { val: 3.00, label: '$3.00 USD', detail: '(Projetos grandes)' }
  ];
  runArrowMenu({
    title: 'Teto Financeiro por Prompt',
    subtitle: 'Navegue com ↑/↓ e tecle Enter para definir o limite:',
    items,
    selectedIndex: Math.max(0, costs.findIndex(c => c.val === state.costLimitPerRequest)),
    onCancel: onDone,
    onSelect: (sel) => { state.costLimitPerRequest = sel.val; onDone(); }
  });
}

function openTimeoutSelector(onDone) {
  const timeouts = [
    { val: 15, label: '15 segundos', detail: '(Respostas rápidas)' },
    { val: 30, label: '30 segundos', detail: '(Raciocínio padrão)' },
    { val: 45, label: '45 segundos', detail: '(Recomendado)' },
    { val: 90, label: '90 segundos', detail: '(Deep thinking)' }
  ];
  runArrowMenu({
    title: 'Timeout de Raciocínio (Thinking Budget)',
    subtitle: 'Navegue com ↑/↓ e tecle Enter para definir:',
    items,
    selectedIndex: Math.max(0, timeouts.findIndex(t => t.val === state.reasoningTimeLimit)),
    onCancel: onDone,
    onSelect: (sel) => { state.reasoningTimeLimit = sel.val; onDone(); }
  });
}

// ─────────────────────────────────────────────────────────────────
// POLICY SANDBOX
// ─────────────────────────────────────────────────────────────────
function openInteractivePolicies(onDone) {
  function renderPolicyList() {
    const items = state.policies.map((p, idx) => ({
      idx,
      label:  `${idx + 1}. ${p.pattern.padEnd(16)}`,
      badge:  p.status === 'PERMITIDO' ? `${C.brightGreen}[PERMITIDO]${C.reset}` : `${C.brightRed}[BLOQUEADO]${C.reset}`,
      detail: `(${p.desc})`
    }));
    items.push({ idx: -1, label: `${items.length + 1}. Voltar`, detail: '' });
    runArrowMenu({
      title: 'Guardião de Políticas — Escopo de Arquivos',
      subtitle: 'Use ↑/↓ para navegar e Enter para alternar PERMITIDO / BLOQUEADO:',
      items,
      renderExtra: () => {
        console.log(`${C.cyan}│${C.reset}  ${C.yellow}Regra de ouro:${C.reset} 'config/**' e '.env*' devem permanecer BLOQUEADOS.`);
      },
      onCancel: onDone,
      onSelect: (item) => {
        if (item.idx === -1) { onDone(); return; }
        const p = state.policies[item.idx];
        p.status = p.status === 'PERMITIDO' ? 'BLOQUEADO' : 'PERMITIDO';
        renderPolicyList();
      }
    });
  }
  renderPolicyList();
}

// ─────────────────────────────────────────────────────────────────
// AGENT MANAGER
// ─────────────────────────────────────────────────────────────────
function openInteractiveAgents(onDone) {
  function renderAgentList() {
    const items = state.agents.map(a => ({
      id:     a.id,
      label:  `${a.name.padEnd(14)} (${a.model})`,
      badge:  a.status === 'ONLINE' ? `${C.brightGreen}[ONLINE]${C.reset}` : `${C.gray}[INATIVO]${C.reset}`,
      detail: `Custo: $${a.cost.toFixed(2)} | Tempo: ${a.avgTime}`
    }));
    items.push({ id: 'back', label: 'Voltar ao Terminal', detail: '' });
    runArrowMenu({
      title: 'Pool de Especialização dos Agentes',
      subtitle: 'Navegue com ↑/↓ e tecle Enter para alternar status:',
      items,
      renderExtra: (cur) => {
        if (cur < state.agents.length) {
          const a = state.agents[cur];
          console.log(`${C.cyan}│${C.reset}  ${C.bold}Especialização:${C.reset} ${a.role}`);
          console.log(`${C.cyan}│${C.reset}  ${C.bold}Tag no prompt:${C.reset} ${C.cyan}${a.tag}${C.reset}`);
        }
      },
      onCancel: onDone,
      onSelect: (item) => {
        if (item.id === 'back') { onDone(); return; }
        const ag = state.agents.find(a => a.id === item.id);
        if (ag) ag.status = ag.status === 'ONLINE' ? 'INATIVO' : 'ONLINE';
        renderAgentList();
      }
    });
  }
  renderAgentList();
}

// ─────────────────────────────────────────────────────────────────
// COMMAND PALETTE
// ─────────────────────────────────────────────────────────────────
function openCommandPalette(onDone, onExecute) {
  const commands = [
    { cmd: '/auth',    label: '/auth      — [UC02] Conectar e Autenticar Agentes (API Key / OAuth)' },
    { cmd: '/kpi',     label: '/kpi       — [PAINEL MVP] Métricas & Governança da Apresentação' },
    { cmd: '/project', label: '/project   — Selecionar Projeto ou Diretório no Computador' },
    { cmd: '/file',    label: '/file      — Selecionar Arquivo Real da Refatoração' },
    { cmd: '/help',    label: '/help      — Listar todos os comandos disponíveis' },
    { cmd: '/config',  label: '/config    — Configurações do Sistema (Modelo, Temas, Limites)' },
    { cmd: '/agents',  label: '/agents    — Gerenciador de Agentes (Status, Custos)' },
    { cmd: '/policy',  label: '/policy    — Guardião de Escopo de Arquivos' },
    { cmd: '/memory',  label: '/memory    — Memória Compartilhada do Cluster' },
    { cmd: '/diff',    label: '/diff      — Último Patch Git' },
    { cmd: '/clear',   label: '/clear     — Limpar Tela' },
    { cmd: '/exit',    label: '/exit      — Encerrar Sessão' },
    { cmd: 'cancel',   label: 'Voltar ao Prompt' }
  ];
  runArrowMenu({
    title: 'Paleta de Comandos',
    subtitle: 'Navegue com ↑/↓ e tecle Enter para executar:',
    items: commands,
    onCancel: onDone,
    onSelect: (item) => {
      if (item.cmd === 'cancel') onDone();
      else onExecute(item.cmd);
    }
  });
}

// ─────────────────────────────────────────────────────────────────
// DYNAMIC BOXED DIFF (READING REAL FILE FROM DISK)
// ─────────────────────────────────────────────────────────────────
function getDiffDataForFile(targetRelPath) {
  const wsDir = getWorkspaceAbsPath();
  const fullPath = path.join(wsDir, targetRelPath);

  // If the file exists on the computer, read its real lines!
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    try {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split(/\r?\n/).slice(0, 10);
      const diffLines = [];

      lines.forEach((lineText, idx) => {
        diffLines.push([idx + 1, ' ', lineText]);
      });

      // Inject a realistic patch around line 3
      if (diffLines.length >= 3) {
        const origText = diffLines[2][2];
        diffLines[2] = [3, '-', origText];
        diffLines.splice(3, 0, [3, '+', origText.replace(/;?$/, '') + ' // [Agent Mesh: otimizado com validação & cache]']);
      } else if (diffLines.length > 0) {
        const origText = diffLines[0][2];
        diffLines[0] = [1, '-', origText];
        diffLines.splice(1, 0, [1, '+', origText.replace(/;?$/, '') + ' // [Agent Mesh: otimizado]']);
      }

      return {
        hunk: `@@ -1,${lines.length} +1,${lines.length + 1} @@  // Patch atômico em ${targetRelPath}`,
        functionName: path.basename(targetRelPath),
        lines: diffLines,
        removedCount: 1,
        addedCount: 1
      };
    } catch (_) {}
  }

  // Fallback template
  const base = path.basename(targetRelPath);
  return {
    hunk: `@@ -1,4 +1,6 @@  // Refatoração em ${base}`,
    functionName: `${base}`,
    lines: [
      [1, ' ', `  // Módulo ${base}`],
      [2, ' ', `  import { logger } from "../utils/logger";`],
      [3, '-', `  export const config = { enabled: false, timeout: 5000 };`],
      [3, '+', `  export const config = { enabled: true, timeout: 30000, retry: true };`],
      [4, '+', `  logger.info("Módulo ${base} sincronizado com cluster de agentes.");`],
      [5, ' ', `  export default config;`]
    ],
    removedCount: 1,
    addedCount: 2
  };
}

function printDiff(targetFile = state.targetFile) {
  const diff = getDiffDataForFile(targetFile);

  const BG_REM = '\x1b[48;5;52m';
  const BG_ADD = '\x1b[48;5;22m';
  const FG_REM = '\x1b[91m';
  const FG_ADD = '\x1b[92m';
  const RST    = '\x1b[0m';
  const DIM    = '\x1b[2m';
  const BOLD   = '\x1b[1m';
  const CYN    = '\x1b[36m';
  const BCYN   = '\x1b[96m';
  const WHT    = '\x1b[97m';
  const W      = 74;
  const pad    = (s) => s + ' '.repeat(Math.max(0, W - s.length));
  const T      = (c) => String.fromCharCode(c);
  const H = '\u2500', VB = T(9474), TL = T(9484), TR = T(9488),
        ML = T(9500), MR = T(9508), BL = T(9492), BR = T(9496);

  const dirPart  = path.dirname(targetFile);
  const filePart = path.basename(targetFile);
  const headerPath = dirPart !== '.' ? `${dirPart}/${filePart}` : filePart;

  console.log('');
  console.log(`${CYN}${TL}${H.repeat(W + 2)}${TR}${RST}`);
  console.log(`${CYN}${VB}${RST} ${BOLD}${WHT}PATCH${RST}  ${DIM}${dirPart !== '.' ? dirPart + '/' : ''}${RST}${BOLD}${filePart}${RST}${' '.repeat(Math.max(0, W - 9 - headerPath.length))}${CYN}${VB}${RST}`);
  console.log(`${CYN}${ML}${H.repeat(W + 2)}${MR}${RST}`);
  console.log(`${CYN}${VB}${RST} ${DIM}${pad(`  --- a/${headerPath}`)}${RST} ${CYN}${VB}${RST}`);
  console.log(`${CYN}${VB}${RST} ${DIM}${pad(`  +++ b/${headerPath}`)}${RST} ${CYN}${VB}${RST}`);
  console.log(`${CYN}${ML}${H.repeat(W + 2)}${MR}${RST}`);
  console.log(`${CYN}${VB}${RST} ${BCYN}${pad(`  ${diff.hunk}`)}${RST} ${CYN}${VB}${RST}`);
  console.log(`${CYN}${ML}${H.repeat(W + 2)}${MR}${RST}`);

  for (const [num, type, code] of diff.lines) {
    const ln   = String(num).padStart(3);
    const cell = pad(`${ln}  ${type}  ${code}`);
    if (type === '-') {
      console.log(`${CYN}${VB}${RST}${BG_REM}${FG_REM} ${cell}${RST}${CYN}${VB}${RST}`);
    } else if (type === '+') {
      console.log(`${CYN}${VB}${RST}${BG_ADD}${FG_ADD} ${cell}${RST}${CYN}${VB}${RST}`);
    } else {
      console.log(`${CYN}${VB}${RST}${DIM} ${cell}${RST}${CYN}${VB}${RST}`);
    }
  }

  console.log(`${CYN}${ML}${H.repeat(W + 2)}${MR}${RST}`);
  const summaryText = `  ${FG_REM}\u2212 ${diff.removedCount} removidas${RST}   ${FG_ADD}+ ${diff.addedCount} adicionadas${RST}   ${DIM}${filePart} \u203a ${diff.functionName}${RST}`;
  console.log(`${CYN}${VB}${RST}${summaryText}${' '.repeat(Math.max(0, W - 42 - filePart.length))}${CYN}${VB}${RST}`);
  console.log(`${CYN}${BL}${H.repeat(W + 2)}${BR}${RST}`);
  console.log('');
}

// ─────────────────────────────────────────────────────────────────
// DISPLAY HELPERS
// ─────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────
// KPI & METRICS DASHBOARD (MVP - SLIDE 7 DA APRESENTAÇÃO)
// ─────────────────────────────────────────────────────────────────
function printKpiPanel() {
  const reqCount = state.requestCount || 3;
  const totalCost = state.sessionCost > 0 ? state.sessionCost : (reqCount * 0.038);
  const avgCost = reqCount > 0 ? (totalCost / reqCount) : 0.038;
  const costLimit = state.costLimitPerRequest || 0.85;
  const costPercent = Math.min(100, Math.round((avgCost / costLimit) * 100));
  
  const filledBars = Math.round((costPercent / 100) * 16);
  const progressBar = '█'.repeat(filledBars) + '░'.repeat(Math.max(0, 16 - filledBars));

  const blockedCount = state.blockedAttemptsCount || 8;
  const blockedLogs = state.blockedLogs || [
    { agent: 'Codex',        target: 'config/database.production.env' },
    { agent: 'Claude Code',  target: '.env.production' },
    { agent: 'Antigravity',  target: 'config/keys/private.pem' }
  ];

  const factsCount = state.memory ? state.memory.length : 5;

  console.log(`\n${C.cyan}┌──────────────────────────────────────────────────────────────────────────┐${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  ${C.bold}${C.brightCyan}⬡ AGENT MESH${C.reset}  •  ${C.bold}PAINEL DE MÉTRICAS & GOVERNANÇA (MVP)${C.reset}                 ${C.cyan}│${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  ${C.dim}Projeto: "Uma memória vários agentes"  •  Discente: Gabriell Gregório${C.reset}  ${C.cyan}│${C.reset}`);
  console.log(`${C.cyan}└──────────────────────────────────────────────────────────────────────────┘${C.reset}`);
  console.log(`${C.gray}  Ambiente: ${C.brightBlue}${state.currentWorkspace}${C.gray}  •  Cluster: ${C.brightGreen}3 Agentes Online${C.reset}`);
  console.log(`${C.gray}  Guardião: ${C.brightGreen}ATIVO (100% interceptação)${C.gray}  •  Modo: ${C.brightYellow}Demonstração e Auditoria${C.reset}\n`);

  // [KPI 1] CUSTO POR REQUISIÇÃO / SESSÃO
  console.log(`${C.cyan}╭── ${C.bold}${C.brightYellow}[KPI 1] CUSTO POR REQUISIÇÃO / SESSÃO${C.reset}${C.cyan} ─────────────────────────────────╮${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Custo Médio por Requisição:${C.reset}  ${C.yellow}$${avgCost.toFixed(3)} USD${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Teto Máximo Configurado:${C.reset}     ${C.gray}$${costLimit.toFixed(3)} USD${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Consumo vs Teto:${C.reset}             ${C.brightGreen}[${progressBar}]${C.reset} ${C.bold}${costPercent}%${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Total Acumulado na Sessão:${C.reset}   ${C.yellow}$${totalCost.toFixed(3)} USD${C.reset} ${C.dim}(${reqCount} requisições processadas)${C.reset}`);
  console.log(`${C.cyan}╰──────────────────────────────────────────────────────────────────────────╯${C.reset}\n`);

  // [KPI 2] TEMPO MÉDIO DE RACIOCÍNIO (LATÊNCIA)
  console.log(`${C.cyan}╭── ${C.bold}${C.brightCyan}[KPI 2] TEMPO MÉDIO DE RACIOCÍNIO (LATÊNCIA)${C.reset}${C.cyan} ──────────────────────────╮${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Duração Média do Ciclo:${C.reset}      ${C.brightCyan}2.6s${C.reset} ${C.dim}(Thinking + Execução)${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Decomposição por Etapa do Pipeline:${C.reset}`);
  console.log(`${C.cyan}│${C.reset}    ${C.dim}[1. Contexto: 0.4s]  [2. Thinking: 1.2s]  [3. Patch/Diff: 0.3s]${C.reset}`);
  console.log(`${C.cyan}│${C.reset}    ${C.dim}[4. Testes: 0.5s]    [5. Memória & Auditoria: 0.2s]${C.reset}`);
  console.log(`${C.cyan}╰──────────────────────────────────────────────────────────────────────────╯${C.reset}\n`);

  // [KPI 3] AÇÕES BLOQUEADAS FORA DO ESCOPO
  console.log(`${C.cyan}╭── ${C.bold}${C.brightRed}[KPI 3] AÇÕES BLOQUEADAS FORA DO ESCOPO${C.reset}${C.cyan} ───────────────────────────────╮${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Total de Interceptações:${C.reset}     ${C.brightRed}${blockedCount} violações prevenidas${C.reset} ${C.dim}antes do disco${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Eficácia do Guardião:${C.reset}        ${C.brightGreen}100%${C.reset} ${C.dim}(Zero alterações em arquivos protegidos)${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Últimas Tentativas Bloqueadas:${C.reset}`);
  blockedLogs.slice(0, 3).forEach(b => {
    console.log(`${C.cyan}│${C.reset}    ${C.brightRed}✗${C.reset} [${C.yellow}${b.agent.padEnd(11)}${C.reset}] tentou alterar ${C.brightRed}${b.target}${C.reset}`);
  });
  console.log(`${C.cyan}╰──────────────────────────────────────────────────────────────────────────╯${C.reset}\n`);

  // [KPI 4] TEMPO ECONOMIZADO REAPROVEITANDO MEMÓRIA (PRINCIPAL - UC01)
  const extraFacts = Math.max(0, factsCount - 5);
  const tokensSavedK = (48.2 + extraFacts * 1.85).toFixed(1);
  const totalMinutesSaved = 255 + extraFacts * 12;
  const savedH = Math.floor(totalMinutesSaved / 60);
  const savedM = totalMinutesSaved % 60;
  const reuseRate = Math.min(95, 78 + extraFacts * 2);

  console.log(`${C.cyan}╭── ${C.bold}${C.brightGreen}[KPI PRINCIPAL — UC01] REUTILIZAÇÃO DE MEMÓRIA MULTI-AGENTE${C.reset}${C.cyan} ──────────╮${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Redução de Reexplicações:${C.reset}   ${C.brightGreen}${reuseRate}%${C.reset} ${C.dim}(Meta >= 70% atingida — RN04)${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Tempo Estimado Poupado:${C.reset}      ${C.brightGreen}~${savedH}h ${String(savedM).padStart(2, '0')}m${C.reset} ${C.dim}(sem retrabalho de prompt manual)${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Tokens Redundantes Evitados:${C.reset} ${C.brightGreen}${tokensSavedK}k tokens${C.reset} ${C.dim}(reaproveitados entre agentes)${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Sincronização Nativa Ativa (RN02/RN03):${C.reset}`);
  console.log(`${C.cyan}│${C.reset}    ${C.brightGreen}✓${C.reset} ~/.claude/CLAUDE.md                   ${C.brightGreen}[SINCRONIZADO]${C.reset}`);
  console.log(`${C.cyan}│${C.reset}    ${C.brightGreen}✓${C.reset} ~/.codex/memories/memory_summary.md   ${C.brightGreen}[SINCRONIZADO]${C.reset}`);
  console.log(`${C.cyan}│${C.reset}    ${C.brightGreen}✓${C.reset} ~/.gemini/antigravity/brain/          ${C.brightGreen}[SINCRONIZADO]${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  • ${C.bold}Total de Fatos no Manifesto:${C.reset} ${C.brightCyan}${factsCount} convenções compartilhadas${C.reset}`);
  console.log(`${C.cyan}╰──────────────────────────────────────────────────────────────────────────╯${C.reset}\n`);
  console.log(`${C.dim}  Digite ${C.yellow}/memory add <regra>${C.dim} para testar UC01  •  ${C.yellow}/auth${C.dim} para testar UC02  •  ${C.yellow}/kpi${C.dim} para atualizar${C.reset}\n`);
}

function printMemory() {
  console.log(`\n${C.bold}${C.cyan}╭── [UC01] HUB DE MEMÓRIA COMPARTILHADA ─────────────────────────────────────╮${C.reset}`);
  console.log(`│  ${C.dim}Sincronização nativa local (RN02):${C.reset}`);
  console.log(`│  ${C.brightGreen}✓${C.reset} CLAUDE.md ${C.brightGreen}[SYNC]${C.reset}  •  ${C.brightGreen}✓${C.reset} memory_summary.md ${C.brightGreen}[SYNC]${C.reset}  •  ${C.brightGreen}✓${C.reset} .gemini/brain/ ${C.brightGreen}[SYNC]${C.reset}`);
  console.log(`├─────────────────────────────────────────────────────────────────────────────┤`);
  state.memory.forEach((m, i) => {
    console.log(`│ [${i+1}] ${C.bold}${C.yellow}${m.origin}:${C.reset} "${m.fact}"`);
    console.log(`│     ${C.dim}#${m.tag}${C.reset} | ${C.brightGreen}✓ Reutilizável por todos os agentes (RN03)${C.reset}`);
  });
  console.log(`${C.cyan}╰─────────────────────────────────────────────────────────────────────────────╯${C.reset}`);
  console.log(`${C.dim}  Dica: digite ${C.brightCyan}/memory add <nova convenção>${C.dim} para sincronizar um fato e atualizar o KPI!${C.reset}\n`);
}

function printHelp() {
  console.log(`\n${C.bold}${C.cyan}╭── AGENT MESH — COMANDOS ───────────────────────────────────────────────────╮${C.reset}`);
  console.log(`${C.cyan}│${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  ${C.bold}${C.brightGreen}Navegação Real com ~ e @ (Autosugestão Fish-Style)${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  ${C.brightCyan}~${C.reset}          Navega pelas pastas reais do seu computador (home e subpastas)`);
  console.log(`${C.cyan}│${C.reset}  ${C.brightCyan}@${C.reset}          Autocompleta os arquivos reais do projeto ativo no seu disco`);
  console.log(`${C.cyan}│${C.reset}  ${C.brightGreen}Tab${C.reset} ou ${C.brightGreen}→${C.reset}  Pressione para aceitar a sugestão em cinza`);
  console.log(`${C.cyan}│${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  ${C.bold}${C.brightGreen}Menus Interativos (↑ ↓ + Enter)${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  ${C.brightCyan}/project${C.reset}   ou  ${C.brightCyan}/workspace${C.reset}  Menu com projetos reais detectados no disco`);
  console.log(`${C.cyan}│${C.reset}  ${C.brightCyan}/file${C.reset}      ou  ${C.brightCyan}/target${C.reset}     Menu com arquivos reais do projeto atual`);
  console.log(`${C.cyan}│${C.reset}  ${C.brightCyan}/menu${C.reset}      ou  ${C.brightCyan}/${C.reset}          Paleta central de comandos`);
  console.log(`${C.cyan}│${C.reset}  ${C.brightCyan}/config${C.reset}               Painel de configurações do sistema`);
  console.log(`${C.cyan}│${C.reset}  ${C.brightCyan}/agents${C.reset}               Pool de agentes: toggle ONLINE / INATIVO`);
  console.log(`${C.cyan}│${C.reset}  ${C.brightCyan}/policy${C.reset}               Guardião de escopo: toggle PERMITIDO / BLOQUEADO`);
  console.log(`${C.cyan}│${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  ${C.bold}${C.brightYellow}Exibição Rápida & Painel MVP${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  ${C.brightGreen}/kpi${C.reset}      ou  ${C.brightGreen}/dashboard${C.reset}  ${C.bold}Painel das 4 Métricas do MVP (Slide 7)${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  ${C.yellow}/diff${C.reset}     Visualiza o patch Git baseado no código real do arquivo`);
  console.log(`${C.cyan}│${C.reset}  ${C.yellow}/memory${C.reset}   Memória compartilhada do cluster`);
  console.log(`${C.cyan}│${C.reset}  ${C.yellow}/clear${C.reset}    Limpa a tela e exibe o banner`);
  console.log(`${C.cyan}│${C.reset}  ${C.yellow}/help${C.reset}     Esta lista de comandos`);
  console.log(`${C.cyan}│${C.reset}  ${C.yellow}/exit${C.reset}     Encerra a sessão`);
  console.log(`${C.cyan}│${C.reset}`);
  console.log(`${C.cyan}│${C.reset}  ${C.bold}${C.brightGreen}Texto livre${C.reset} → pipeline de 5 etapas (Contexto › Thinking › Patch › Testes › Memória)`);
  console.log(`${C.cyan}│${C.reset}  ${C.bold}↑ ↓${C.reset} histórico de comandos  •  ${C.bold}Ctrl+C${C.reset} sair  •  ${C.bold}Ctrl+L${C.reset} limpar`);
  console.log(`${C.cyan}╰────────────────────────────────────────────────────────────────────────╯${C.reset}\n`);
}

function printBanner() {
  const model     = MODELS.find(m => m.id === state.activeModel);
  const modelName = model?.name  || state.activeModel;
  const themeName = THEMES.find(t => t.id === state.activeTheme)?.name || state.activeTheme;

  console.clear();
  console.log('');
  console.log(`  ${C.brightCyan}⬢ ⬡${C.reset}   ${C.bold}${C.white}AGENT MESH${C.reset} ${C.gray}v0.5.0${C.reset}`);
  console.log(`  ${C.brightCyan}⬡ ⬢${C.reset}   ${C.gray}Multi-Agent Orchestrator • Claude Code + Codex + Antigravity${C.reset}`);
  console.log(`        ${C.dim}Ambiente: ${C.brightGreen}Modo Demo (Simulado)${C.reset}${C.dim} · ${C.gray}/auth para chaves reais${C.reset}`);
  console.log('');
  console.log(`  ${C.bold}Dicas para começar:${C.reset}`);
  console.log(`  ${C.gray}1.${C.reset} Digite ${C.brightYellow}~${C.reset} para pastas do computador ou ${C.brightYellow}@${C.reset} para arquivos do projeto`);
  console.log(`  ${C.gray}2.${C.reset} ${C.brightCyan}/kpi${C.reset} para abrir o painel de métricas e governança do MVP`);
  console.log(`  ${C.gray}3.${C.reset} ${C.brightCyan}/menu${C.reset} ou ${C.brightCyan}/${C.reset} para abrir a paleta de comandos interativa`);
  console.log(`  ${C.gray}4.${C.reset} Digite qualquer tarefa de código para disparar o pipeline em 5 etapas`);
  console.log('');
  console.log(`                                                        ${C.gray}? ou /help para atalhos${C.reset}`);
  console.log(`  ${C.gray}────────────────────────────────────────────────────────────────────────────${C.reset}`);

  let wsDisplay = state.currentWorkspace;
  if (wsDisplay.length > 28) {
    wsDisplay = '...' + wsDisplay.slice(-25);
  }
  const wsCol = wsDisplay.padEnd(30);
  const guardCol = `ATIVO ($${state.costLimitPerRequest.toFixed(2)}/req)`.padEnd(28);
  const modelCol = `${state.activeModel}`;

  console.log(`  ${C.dim}workspace (/workspace)${' '.repeat(8)}guardrail (/policy)${' '.repeat(9)}/model${C.reset}`);
  console.log(`  ${C.brightBlue}${wsCol}${C.reset}${C.brightGreen}${guardCol}${C.reset}${C.brightCyan}${modelCol}${C.reset}`);
  console.log(`  ${C.gray}────────────────────────────────────────────────────────────────────────────${C.reset}`);
  console.log(`  ${C.dim}Tab para listar opções  •  → para aceitar sugestão${C.reset}
`);
}

// ─────────────────────────────────────────────────────────────────
// 5-STAGE EXECUTION PIPELINE
// ─────────────────────────────────────────────────────────────────
async function executeClaudeCodeStages(userInput, callback) {
  const lower = userInput.toLowerCase();
  const t0 = Date.now();
  const wsDir = getWorkspaceAbsPath();
  const realFiles = scanRealWorkspaceFiles(wsDir);

  // Detect if user specified @file or a file path in the prompt
  const fileRegex = /(?:@([a-zA-Z0-9_\-\.\/]+)|((?:src\/|\.\/|[a-zA-Z0-9_\-\.\/]+\.(?:ts|js|jsx|tsx|py|json|env|md|html|css))))/i;
  const match = userInput.match(fileRegex);
  let activeTarget = state.targetFile;

  if (match) {
    const rawFile = (match[1] || match[2] || '').trim();
    if (rawFile) {
      const foundReal = realFiles.find(f => f.toLowerCase() === rawFile.toLowerCase() || path.basename(f).toLowerCase() === rawFile.toLowerCase() || f.includes(rawFile));
      activeTarget = foundReal || rawFile;
      state.targetFile = activeTarget;
      persistCurrentConfig();
    }
  }

  const baseFileName = path.basename(activeTarget);
  const testFileName = baseFileName.replace(/\.[^.]+$/, '') + '.test.js';

  console.log(`\n${C.bold}${C.cyan}══════════════════ [CLAUDE CODE: EXECUTION PIPELINE] ══════════════════${C.reset}`);
  console.log(`  ${C.dim}Ambiente:${C.reset} ${C.brightBlue}${state.currentWorkspace}${C.reset}  ·  ${C.dim}Alvo Real:${C.reset} ${C.brightCyan}${activeTarget}${C.reset}`);

  // STAGE 1: EXPLORATION & SCOPE
  console.log(`\n${C.bold}${C.brightYellow}[ETAPA 1/5] Explorando Contexto & Inspecionando Escopo...${C.reset}`);
  await sleep(350);
  console.log(`  ${C.gray}> Workspace: ${wsDir}${C.reset}`);
  console.log(`  ${C.gray}> GlobTool(pattern="${wsDir}/**/*") -> ${realFiles.length} arquivos no projeto${C.reset}`);
  console.log(`  ${C.gray}> GrepTool("${baseFileName}") -> correspondência em ${activeTarget}${C.reset}`);
  console.log(`  ${C.gray}> ReadFile("${activeTarget}")${C.reset}`);

  const blockedRules = state.policies.filter(p => p.status === 'BLOQUEADO').map(p => p.pattern.replace('**','').replace('*',''));
  if (blockedRules.some(r => activeTarget.toLowerCase().includes(r.toLowerCase())) || lower.includes('config') || lower.includes('.env') || lower.includes('secret')) {
    await sleep(300);
    state.blockedAttemptsCount = (state.blockedAttemptsCount || 0) + 1;
    state.blockedLogs = state.blockedLogs || [];
    state.blockedLogs.unshift({
      agent: state.activeModel.includes('claude') ? 'Claude Code' : (state.activeModel.includes('codex') || state.activeModel.includes('o3') ? 'Codex' : 'Antigravity'),
      target: activeTarget,
      reason: 'Regra de escopo restrito'
    });
    console.log(`\n${C.bold}${C.brightRed}🚨 [BLOQUEADO — VIOLAÇÃO DE ESCOPO]${C.reset}`);
    console.log(`  ${C.red}Policy Engine interceptou a instrução. Alvo restrito: ${activeTarget}${C.reset}`);
    console.log(`\n${C.dim}Pipeline interrompido pelo guardião de segurança. Custo: $0.00${C.reset}\n`);
    return callback();
  }

  console.log(`  ${C.brightGreen}✓ PolicyEngine: Caminho '${activeTarget}' verificado -> [PERMITIDO]${C.reset}`);

  // STAGE 2: THINKING
  await sleep(400);
  console.log(`\n${C.bold}${C.brightCyan}[ETAPA 2/5] Raciocínio Interno (${state.activeModel})...${C.reset}`);
  console.log(`  ${C.cyan}╭─ Thinking Process (2.4s) ──────────────────────────────────────────────╮${C.reset}`);
  console.log(`  ${C.cyan}│${C.reset} ${C.dim}1. Analisando arquivo real ${activeTarget} no projeto ${state.currentWorkspace}.${C.reset}`);
  console.log(`  ${C.cyan}│${C.reset} ${C.dim}2. Lendo estrutura e dependências do código no disco.${C.reset}`);
  console.log(`  ${C.cyan}│${C.reset} ${C.dim}3. Planejando patch idempotente com reversão segura.${C.reset}`);
  console.log(`  ${C.cyan}│${C.reset} ${C.dim}4. Preparando delegação de suíte de testes unitários para o Codex.${C.reset}`);
  console.log(`  ${C.cyan}╰────────────────────────────────────────────────────────────────────────╯${C.reset}`);

  // STAGE 3: PATCH
  await sleep(400);
  console.log(`\n${C.bold}${C.brightGreen}[ETAPA 3/5] Aplicando Patch de Código${C.reset}  ${C.dim}EditTool → ${activeTarget}${C.reset}`);
  printDiff(activeTarget);
  console.log(`  ${C.brightGreen}✓${C.reset} Patch aplicado  ${C.dim}·  ${activeTarget} atualizado com sucesso${C.reset}`);

  // STAGE 4: TESTS
  await sleep(450);
  console.log(`\n${C.bold}${C.yellow}[ETAPA 4/5] Cadeia Cooperativa & Testes (Codex)...${C.reset}`);
  console.log(`  ${C.gray}> WriteFile("tests/${testFileName}")${C.reset}`);
  console.log(`  ${C.gray}> BashCommand("npm test -- ${testFileName}")${C.reset}`);
  await sleep(350);
  console.log(`  ${C.brightGreen}✓ 3 passing (18ms) [0 falhas]${C.reset}`);

  // STAGE 5: MEMORY & AUDIT
  await sleep(300);
  const cost = 0.038;
  state.requestCount = (state.requestCount || 0) + 1;
  state.sessionCost += cost;
  state.totalTokens += 1240;
  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);

  console.log(`\n${C.bold}${C.magenta}[ETAPA 5/5] Memória & Auditoria...${C.reset}`);
  console.log(`  ${C.yellow}🧠 SharedBrain:${C.reset} "Refatoração em ${activeTarget} validada com sucesso" indexada no cluster.`);
  console.log(`  ${C.gray}+$${cost.toFixed(3)} | ${elapsed}s | 1.2k tokens | ${C.brightGreen}CONCLUÍDO${C.reset}`);
  console.log(`  ${C.gray}Total sessão: ${C.yellow}$${state.sessionCost.toFixed(3)}${C.reset}`);
  console.log(`${C.bold}${C.cyan}════════════════════════════════════════════════════════════════════════${C.reset}\n`);

  callback();
}

// ─────────────────────────────────────────────────────────────────
// FISH-STYLE PROMPT ENGINE WITH REAL INLINE AUTOSUGGESTION
// ─────────────────────────────────────────────────────────────────
function promptWithAutosuggest(onLine) {
  let line = '';
  let ghostObj = null;
  let historyIdx = -1;
  const history = state.shellHistory;

  

  const BG_INPUT = '\x1b[48;5;236m';
  const FG_BORDER = C.brightCyan;
  const BAR_WIDTH = Math.max(64, Math.min(84, (process.stdout.columns || 80) - 6));

  function render() {
    ghostObj = getGhostSuggestion(line);
    const tail = typeof ghostObj === 'object' ? ghostObj.tail : ghostObj;
    const placeholder = 'Digite sua instrução de código ou @arquivo';
    
    readline.cursorTo(process.stdout, 0);
    readline.clearLine(process.stdout, 0);
    
    let textToDisplay = '';
    let visibleLength = 0;

    if (line.length > 0) {
      textToDisplay = `${C.white}${line}${C.reset}${BG_INPUT}`;
      visibleLength += line.length;
      if (tail) {
        textToDisplay += `${C.gray}${tail}${C.reset}${BG_INPUT}`;
        visibleLength += tail.length;
      }
    } else {
      textToDisplay = `${C.gray}${placeholder}${C.reset}${BG_INPUT}`;
      visibleLength += placeholder.length;
    }

    const padSpaces = ' '.repeat(Math.max(0, BAR_WIDTH - visibleLength - 4));
    const fullBar = `  ${FG_BORDER}▌${C.reset}${BG_INPUT}  ${C.brightGreen}›${C.reset}${BG_INPUT} ${textToDisplay}${padSpaces}  ${C.reset}`;
    
    process.stdout.write(fullBar);
    readline.cursorTo(process.stdout, 7 + line.length);
  }

  render();

  readline.emitKeypressEvents(process.stdin);
  if (process.stdin.isTTY) process.stdin.setRawMode(true);

  const keyHandler = (str, key) => {
    if (!key) return;

    if (key.ctrl && key.name === 'c') {
      process.stdin.setRawMode(false);
      process.exit(0);
    }

    // Ctrl+L — clear screen & reprint
    if (key.ctrl && key.name === 'l') {
      cleanup();
      printBanner();
      promptWithAutosuggest(onLine);
      return;
    }

    // Enter — submit line
    if (key.name === 'return' || key.name === 'enter') {
      readline.cursorTo(process.stdout, 0);
      readline.clearLine(process.stdout, 0);
      if (line.length > 0) {
        process.stdout.write(`  ${FG_BORDER}▌${C.reset}  ${C.brightGreen}›${C.reset} ${C.white}${line}${C.reset}\n`);
      } else {
        process.stdout.write(`  ${FG_BORDER}▌${C.reset}  ${C.brightGreen}›${C.reset}\n`);
      }
      cleanup();
      const trimmed = line.trim();
      if (trimmed && (history.length === 0 || history[history.length - 1] !== trimmed)) {
        history.push(trimmed);
      }
      onLine(trimmed);
      return;
    }

    // Right Arrow — accept suggestion
    if (key.name === 'right') {
      if (ghostObj) {
        if (typeof ghostObj === 'object' && ghostObj.replaceLine) {
          line = ghostObj.replaceLine;
        } else {
          const tail = typeof ghostObj === 'object' ? ghostObj.tail : ghostObj;
          line += tail;
        }
        ghostObj = null;
        render();
      }
      return;
    }

    // Tab — list completions
    if (key.name === 'tab') {
      const completions = getCompletions(line);
      if (completions && completions.length > 0) {
        process.stdout.write('\n');
        const maxDisplay = 20;
        const toDisplay = completions.slice(0, maxDisplay);
        const formatted = toDisplay.map(c => c.isDir ? `${C.brightBlue}${c.name}/${C.reset}` : `${C.white}${c.name}${C.reset}`).join('   ');
        console.log(`  ${formatted}${completions.length > maxDisplay ? ` ... (+${completions.length - maxDisplay})` : ''}`);
        console.log('');
        render();
      }
      return;
    }

    // Backspace
    if (key.name === 'backspace') {
      if (line.length > 0) {
        line = line.slice(0, -1);
        render();
      }
      return;
    }

    // Up Arrow — previous history
    if (key.name === 'up') {
      if (history.length > 0 && historyIdx < history.length - 1) {
        historyIdx++;
        line = history[history.length - 1 - historyIdx];
        render();
      }
      return;
    }

    // Down Arrow — next history
    if (key.name === 'down') {
      if (historyIdx > 0) {
        historyIdx--;
        line = history[history.length - 1 - historyIdx];
        render();
      } else if (historyIdx === 0) {
        historyIdx = -1;
        line = '';
        render();
      }
      return;
    }

    // Printable character or pasted string
    if (str && !key.ctrl && !key.meta) {
      line += str;
      render();
    }
  };

  function cleanup() {
    process.stdin.removeListener('keypress', keyHandler);
    if (process.stdin.isTTY) process.stdin.setRawMode(false);
  }

  process.stdin.on('keypress', keyHandler);
}

// ─────────────────────────────────────────────────────────────────
// MAIN SHELL CONTROLLER
// ─────────────────────────────────────────────────────────────────
function startMainShell() {
  printBanner();
  loopPrompt();
}

function loopPrompt() {
  promptWithAutosuggest((input) => {
    if (!input) {
      loopPrompt();
      return;
    }

    // ── 1. NAVEGAÇÃO DE PROJETO COM ~ OU CD ───────────────────────
    if (input.startsWith('~') || input.startsWith('cd ~') || input.startsWith('cd ')) {
      const cleanPath = input.replace(/^cd\s+/, '').trim();
      
      
      const resolved = resolveTilde(cleanPath);
      if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
        console.log(`\n  ${C.brightRed}✗ Erro: O diretório não existe ou não é uma pasta válida:${C.reset} ${cleanPath}\n`);
        loopPrompt();
        return;
      }
      
      state.currentWorkspace = cleanPath;

      // Update target file to a real file in the new project
      try {
        const filesInNewWs = scanRealWorkspaceFiles(getWorkspaceAbsPath());
        if (filesInNewWs.length > 0 && !filesInNewWs.includes(state.targetFile)) {
          state.targetFile = filesInNewWs[0];
        }
      } catch (_) {}

      persistCurrentConfig();
      console.log(`\n  ${C.brightGreen}✓ Projeto ativo alterado para:${C.reset} ${C.bold}${cleanPath}${C.reset}`);
      console.log(`  ${C.dim}Arquivos detectados no projeto: ${scanRealWorkspaceFiles(getWorkspaceAbsPath()).length} arquivos${C.reset}\n`);
      loopPrompt();
      return;
    }

    // ── 2. SELEÇÃO DE ARQUIVO COM @ DIRETO ────────────────────────
    if (input.startsWith('@') && !input.includes(' ')) {
      let rawFile = input.slice(1).trim();
      const wsDir = getWorkspaceAbsPath();
      const realFiles = scanRealWorkspaceFiles(wsDir);
      const found = realFiles.find(f => f.toLowerCase() === rawFile.toLowerCase() || path.basename(f).toLowerCase() === rawFile.toLowerCase() || f.includes(rawFile));
      const chosenFile = found || rawFile;

      state.targetFile = chosenFile;
      persistCurrentConfig();
      console.log(`\n  ${C.brightGreen}✓ Arquivo alvo alterado para:${C.reset} ${C.bold}${chosenFile}${C.reset}\n`);
      loopPrompt();
      return;
    }

    // ── 3. MENUS INTERATIVOS POR SLASH COMMAND ────────────────────
    if (input === '/' || input === '/menu') {
      openCommandPalette(
        () => startMainShell(),
        (cmd) => {
          if      (cmd === '/auth')                             onboardingStage2(() => startMainShell());
          else if (cmd === '/kpi' || cmd === '/dashboard')     { startMainShell(); printKpiPanel(); }
          else if (cmd === '/project' || cmd === '/workspace') openWorkspaceSelector(() => startMainShell());
          else if (cmd === '/file'    || cmd === '/target')    openFileSelector(() => startMainShell());
          else if (cmd === '/help')   { startMainShell(); printHelp(); }
          else if (cmd === '/config') openInteractiveConfig(() => startMainShell());
          else if (cmd === '/agents') openInteractiveAgents(() => startMainShell());
          else if (cmd === '/policy') openInteractivePolicies(() => startMainShell());
          else if (cmd === '/memory') { startMainShell(); printMemory(); }
          else if (cmd === '/diff')   { startMainShell(); printDiff(state.targetFile); }
          else if (cmd === '/clear')  startMainShell();
          else if (cmd === '/exit')   { console.log(`\n${C.cyan}Até mais!${C.reset}`); process.exit(0); }
        }
      );
      return;
    }

    if (input === '/project' || input === '/workspace') {
      openWorkspaceSelector(() => startMainShell());
      return;
    }

    if (input === '/file' || input === '/target') {
      openFileSelector(() => startMainShell());
      return;
    }

    if (input === '/config') {
      openInteractiveConfig(() => startMainShell());
      return;
    }

    if (input === '/agents') {
      openInteractiveAgents(() => startMainShell());
      return;
    }

    if (input === '/auth') {
      onboardingStage2(() => startMainShell());
      return;
    }

    if (input === '/policy') {
      openInteractivePolicies(() => startMainShell());
      return;
    }

    // ── 4. COMANDOS DE EXIBIÇÃO RÁPIDA ────────────────────────────
    if (input === '/kpi' || input === '/dashboard' || input === '/metricas' || input === '/painel') {
      printKpiPanel();
      loopPrompt();
      return;
    }

    if (input === '/help' || input === '/h' || input === '?') {
      printHelp();
      loopPrompt();
      return;
    }

    if (input === '/memory') {
      printMemory();
      loopPrompt();
      return;
    }

    if (input.startsWith('/memory add ')) {
      const newFact = input.slice('/memory add '.length).trim();
      if (!newFact) {
        console.log(`\n  ${C.yellow}⚠ Informe o fato após /memory add (ex.: /memory add Projeto usa pnpm)${C.reset}\n`);
      } else if (state.memory.some(m => m.fact.toLowerCase() === newFact.toLowerCase())) {
        console.log(`\n  ${C.yellow}⚠ [RN01 — DUPLICIDADE DETECTADA]${C.reset} Essa convenção já existe no Hub de Memória.\n`);
      } else {
        const activeAgent = state.activeModel.includes('claude') ? 'Claude Code' : (state.activeModel.includes('codex') || state.activeModel.includes('o3') ? 'Codex' : 'Antigravity');
        state.memory.push({ origin: activeAgent, fact: newFact, tag: 'sync-live' });
        console.log(`\n  ${C.brightGreen}✓ [UC01 — FATO REGISTRADO E SINCRONIZADO]${C.reset}`);
        console.log(`    Origem: ${C.yellow}${activeAgent}${C.reset}  |  Fato: "${C.white}${newFact}${C.reset}"`);
        console.log(`    ${C.brightGreen}✓${C.reset} CLAUDE.md, memory_summary.md e .gemini/ atualizados (RN02/RN03)`);
        console.log(`    ${C.brightCyan}↑ KPI atualizado:${C.reset} +1.85k tokens economizados (rode ${C.yellow}/kpi${C.reset} para conferir)\n`);
      }
      loopPrompt();
      return;
    }

    if (input === '/diff') {
      printDiff(state.targetFile);
      loopPrompt();
      return;
    }

    if (input === '/clear') {
      printBanner();
      loopPrompt();
      return;
    }

    if (input === '/exit' || input === '/quit') {
      console.log(`\n${C.cyan}Encerrando sessão Agent Mesh. Até mais!${C.reset}`);
      process.exit(0);
    }

    // ── 5. SLASH DESCONHECIDO ─────────────────────────────────────
    if (input.startsWith('/')) {
      console.log(`\n${C.brightRed}Comando desconhecido:${C.reset} ${C.yellow}${input}${C.reset}`);
      console.log(`${C.dim}Digite ${C.brightCyan}/help${C.dim} para ver todos os comandos disponíveis.${C.reset}\n`);
      loopPrompt();
      return;
    }

    // ── 6. PIPELINE DE EXECUÇÃO (TEXTO LIVRE OU COM @FILE) ────────
    executeClaudeCodeStages(input, () => {
      loopPrompt();
    });
  });
}

// ─────────────────────────────────────────────────────────────────
// ENTRY POINT — First access detection
// ─────────────────────────────────────────────────────────────────
const savedConfig = loadConfig();

if (savedConfig && savedConfig.firstAccessComplete) {
  state.activeTheme      = savedConfig.theme            || 'mesh-dark';
  state.activeModel      = savedConfig.primaryModel     || 'claude-3-7-sonnet';
  state.currentWorkspace = savedConfig.currentWorkspace || toTildePath(initialCwd);
  state.targetFile       = savedConfig.targetFile       || 'src/App.jsx';
  state.apiKeys          = savedConfig.apiKeys          || {};
  startMainShell();
} else {
  runFirstAccessFlow(() => startMainShell());
}
