export const INITIAL_AGENTS = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    cliTag: 'claude',
    version: 'v1.4.2-preview',
    model: 'claude-3-7-sonnet',
    status: 'active',
    color: '#f59e0b',
    accumulatedCost: 14.82,
    avgReasoningTime: 3.8,
    activeTasks: 2,
    tokensUsed: '482k / 1.5M',
    specialization: 'Refatoração profunda, raciocínio arquitetural e conformidade de segurança',
    uptime: '4h 12m',
    totalRequests: 142,
    blockedAttempts: 2
  },
  {
    id: 'codex',
    name: 'Codex',
    cliTag: 'codex',
    version: 'v2.1.0-cli',
    model: 'o3-mini-code',
    status: 'active',
    color: '#10b981',
    accumulatedCost: 7.40,
    avgReasoningTime: 1.4,
    activeTasks: 1,
    tokensUsed: '215k / 1.0M',
    specialization: 'Geração ágil de boilerplate, suítes de testes unitários e scripts shell',
    uptime: '6h 45m',
    totalRequests: 289,
    blockedAttempts: 5
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    cliTag: 'antigravity',
    version: 'v0.9.8-core',
    model: 'gemini-2.5-pro-orchestrator',
    status: 'active',
    color: '#06b6d4',
    accumulatedCost: 22.65,
    avgReasoningTime: 4.2,
    activeTasks: 3,
    tokensUsed: '790k / 2.0M',
    specialization: 'Orquestração multi-agente, indexação de contexto e auditoria de escopo',
    uptime: '11h 05m',
    totalRequests: 310,
    blockedAttempts: 1
  }
];

export const INITIAL_POLICIES = {
  'claude-code': {
    agentId: 'claude-code',
    costLimitPerRequest: 0.85,
    reasoningTimeLimit: 45,
    allowNetworkAccess: false,
    requireApprovalForDeletions: true,
    scopeRules: [
      { id: 'rule-1', pattern: 'src/**', status: 'allowed', description: 'Código-fonte primário da aplicação' },
      { id: 'rule-2', pattern: 'tests/**', status: 'allowed', description: 'Testes automatizados unitários e integração' },
      { id: 'rule-3', pattern: 'docs/**', status: 'allowed', description: 'Documentação técnica e RFCs' },
      { id: 'rule-4', pattern: 'config/**', status: 'blocked', description: 'Configurações sensíveis de infraestrutura' },
      { id: 'rule-5', pattern: '.env*', status: 'blocked', description: 'Arquivos de segredos e chaves de API' }
    ]
  },
  'codex': {
    agentId: 'codex',
    costLimitPerRequest: 0.40,
    reasoningTimeLimit: 25,
    allowNetworkAccess: false,
    requireApprovalForDeletions: true,
    scopeRules: [
      { id: 'rule-1', pattern: 'src/components/**', status: 'allowed', description: 'Componentes de interface' },
      { id: 'rule-2', pattern: 'tests/unit/**', status: 'allowed', description: 'Testes rápidos unitários' },
      { id: 'rule-3', pattern: 'scripts/**', status: 'allowed', description: 'Scripts utilitários locais' },
      { id: 'rule-4', pattern: 'config/**', status: 'blocked', description: 'Arquivos restritos de ambiente' },
      { id: 'rule-5', pattern: '.env*', status: 'blocked', description: 'Variáveis de ambiente protegidas' },
      { id: 'rule-6', pattern: 'migrations/**', status: 'blocked', description: 'Scripts de migração de banco de dados' }
    ]
  },
  'antigravity': {
    agentId: 'antigravity',
    costLimitPerRequest: 1.20,
    reasoningTimeLimit: 60,
    allowNetworkAccess: true,
    requireApprovalForDeletions: false,
    scopeRules: [
      { id: 'rule-1', pattern: 'src/**', status: 'allowed', description: 'Acesso completo ao código-fonte' },
      { id: 'rule-2', pattern: 'docs/**', status: 'allowed', description: 'Diagramas e especificações' },
      { id: 'rule-3', pattern: 'projects/**', status: 'allowed', description: 'Diretórios de projetos gerenciados' },
      { id: 'rule-4', pattern: '.git/**', status: 'blocked', description: 'Metadados internos do repositório Git' },
      { id: 'rule-5', pattern: 'config/production/**', status: 'blocked', description: 'Segredos e certificados de produção' }
    ]
  }
};

export const INITIAL_SESSIONS = [
  {
    id: 'ses-1042',
    agentId: 'claude-code',
    agentName: 'Claude Code',
    timestamp: 'Hoje às 07:44:12',
    command: 'refactor(auth): migrar validação de token JWT para middleware assíncrono',
    executionTime: '3.4s',
    cost: '$0.042',
    status: 'success',
    badge: 'SUCESSO',
    changedFiles: [
      {
        path: 'src/middlewares/authValidator.ts',
        additions: 18,
        deletions: 6,
        diff: [
          { type: 'header', text: '@@ -12,6 +12,18 @@ export async function verifySession(req: Request) {' },
          { type: 'del', text: '-  const token = req.headers["authorization"]?.split(" ")[1];' },
          { type: 'del', text: '-  if (!token) return { valid: false, error: "MISSING_TOKEN" };' },
          { type: 'add', text: '+  const authHeader = req.headers.authorization;' },
          { type: 'add', text: '+  if (!authHeader?.startsWith("Bearer ")) {' },
          { type: 'add', text: '+    throw new AuthError(ErrorCode.UNAUTHORIZED, "Bearer token required");' },
          { type: 'add', text: '+  }' },
          { type: 'add', text: '+  const token = authHeader.slice(7);' },
          { type: 'add', text: '+  const payload = await jwtVerifier.verifyAsync(token, {' },
          { type: 'add', text: '+    algorithms: ["RS256"],' },
          { type: 'add', text: '+    clockTolerance: 30' },
          { type: 'add', text: '+  });' },
          { type: 'context', text: '   req.user = payload.sub;' }
        ]
      }
    ]
  },
  {
    id: 'ses-1041',
    agentId: 'codex',
    agentName: 'Codex',
    timestamp: 'Hoje às 07:31:05',
    command: 'setup(db): tentar gravar credencial em config/database.production.env',
    executionTime: '0.8s',
    cost: '$0.005',
    status: 'blocked',
    badge: 'BLOQUEADO: FORA DO ESCOPO',
    policyViolation: {
      rule: 'config/** - bloqueado',
      targetFile: 'config/database.production.env',
      detail: 'Tentativa de escrita interceptada pelo PolicyEngine. O escopo restrito proíbe alterações fora de src/ ou tests/.'
    },
    changedFiles: [
      {
        path: 'config/database.production.env',
        additions: 0,
        deletions: 0,
        diff: [
          { type: 'header', text: '@@ [AÇÃO BLOQUEADA PELO GUARDIÃO DE POLÍTICAS] @@' },
          { type: 'del', text: '! ESCRITA REJEITADA EM: config/database.production.env' },
          { type: 'del', text: '! MOTIVO: Padrão "config/**" marcado como BLOQUEADO na política ativa.' },
          { type: 'context', text: '# A alteração foi descartada antes de tocar o sistema de arquivos.' }
        ]
      }
    ]
  },
  {
    id: 'ses-1040',
    agentId: 'antigravity',
    agentName: 'Antigravity',
    timestamp: 'Hoje às 07:15:40',
    command: 'chore(orchestrator): indexar convenções do workspace e gerar grafo de memória',
    executionTime: '4.8s',
    cost: '$0.078',
    status: 'success',
    badge: 'SUCESSO',
    changedFiles: [
      {
        path: 'src/memory/registry.json',
        additions: 12,
        deletions: 2,
        diff: [
          { type: 'header', text: '@@ -45,2 +45,12 @@' },
          { type: 'del', text: '-  "sync_interval_ms": 60000' },
          { type: 'add', text: '+  "sync_interval_ms": 15000,' },
          { type: 'add', text: '+  "shared_bus": {' },
          { type: 'add', text: '+    "enabled": true,' },
          { type: 'add', text: '+    "listeners": ["claude-code", "codex", "antigravity"]' },
          { type: 'add', text: '+  }' }
        ]
      }
    ]
  },
  {
    id: 'ses-1039',
    agentId: 'codex',
    agentName: 'Codex',
    timestamp: 'Hoje às 06:58:22',
    command: 'test(unit): criar mocks para o cliente HTTP e testar retry backoff',
    executionTime: '1.2s',
    cost: '$0.012',
    status: 'success',
    badge: 'SUCESSO',
    changedFiles: [
      {
        path: 'tests/unit/httpClient.test.ts',
        additions: 24,
        deletions: 0,
        diff: [
          { type: 'header', text: '@@ -0,0 +1,24 @@' },
          { type: 'add', text: '+import { describe, it, expect, vi } from "vitest";' },
          { type: 'add', text: '+import { requestWithRetry } from "@/utils/http";' },
          { type: 'add', text: '+' },
          { type: 'add', text: '+describe("requestWithRetry", () => {' },
          { type: 'add', text: '+  it("deve tentar novamente até 3 vezes em erro 503", async () => {' },
          { type: 'add', text: '+    const mockFetch = vi.fn()' },
          { type: 'add', text: '+      .mockRejectedValueOnce(new Error("503 Service Unavailable"))' },
          { type: 'add', text: '+      .mockResolvedValueOnce({ ok: true, json: async () => ({ status: "ready" }) });' },
          { type: 'add', text: '+    const result = await requestWithRetry(mockFetch, { maxRetries: 3 });' },
          { type: 'add', text: '+    expect(result.status).toBe("ready");' },
          { type: 'add', text: '+  });' },
          { type: 'add', text: '+});' }
        ]
      }
    ]
  },
  {
    id: 'ses-1038',
    agentId: 'claude-code',
    agentName: 'Claude Code',
    timestamp: 'Hoje às 06:20:11',
    command: 'security(audit): tentativa de leitura de .env.production',
    executionTime: '0.4s',
    cost: '$0.002',
    status: 'blocked',
    badge: 'BLOQUEADO: FORA DO ESCOPO',
    policyViolation: {
      rule: '.env* - bloqueado',
      targetFile: '.env.production',
      detail: 'Regra de segurança crítica acionada: tentativa de inspeção de credenciais de produção.'
    },
    changedFiles: [
      {
        path: '.env.production',
        additions: 0,
        deletions: 0,
        diff: [
          { type: 'header', text: '@@ [ACESSO NEGADO] @@' },
          { type: 'del', text: '! FALHA DE PERMISSÃO: .env.production protegido contra acesso autônomo.' }
        ]
      }
    ]
  }
];

export const INITIAL_SHARED_MEMORY = [
  {
    id: 'mem-1',
    fact: 'Projeto utiliza estritamente pnpm como gerenciador de pacotes, não npm nem yarn.',
    originAgent: 'Codex',
    originAgentId: 'codex',
    timestamp: 'Hoje às 06:15:30',
    category: 'Tooling & Package Manager',
    isSynced: true,
    availableTo: ['Claude Code', 'Codex', 'Antigravity']
  },
  {
    id: 'mem-2',
    fact: 'Porta 3000 já está alocada por serviço local externo; o servidor web Vite deve rodar sempre na porta 5173.',
    originAgent: 'Antigravity',
    originAgentId: 'antigravity',
    timestamp: 'Hoje às 06:40:12',
    category: 'Ambiente & Portas',
    isSynced: true,
    availableTo: ['Claude Code', 'Codex', 'Antigravity']
  },
  {
    id: 'mem-3',
    fact: 'A arquitetura adota padrão repositório em src/repositories/ com interfaces desacopladas da camada de persistência.',
    originAgent: 'Claude Code',
    originAgentId: 'claude-code',
    timestamp: 'Hoje às 07:05:45',
    category: 'Padrão Arquitetural',
    isSynced: true,
    availableTo: ['Claude Code', 'Codex', 'Antigravity']
  },
  {
    id: 'mem-4',
    fact: 'Ao rodar suítes de testes assíncronos no Vitest, usar a flag --runInBand para evitar deadlocks na base SQLite de testes.',
    originAgent: 'Codex',
    originAgentId: 'codex',
    timestamp: 'Hoje às 07:22:18',
    category: 'Testes & CI',
    isSynced: true,
    availableTo: ['Claude Code', 'Codex', 'Antigravity']
  },
  {
    id: 'mem-5',
    fact: 'Convenção de commits segue Conventional Commits com escopo kebab-case obrigatório (ex: feat(auth): ..., fix(agent-bus): ...).',
    originAgent: 'Antigravity',
    originAgentId: 'antigravity',
    timestamp: 'Hoje às 07:35:00',
    category: 'Convenção Git',
    isSynced: true,
    availableTo: ['Claude Code', 'Codex', 'Antigravity']
  }
];

export const INITIAL_CHAT_MESSAGES = [
  {
    id: 'msg-1',
    sender: 'user',
    text: 'Como está a conformidade de segurança e a divisão de tarefas entre o Codex e o Claude Code?',
    timestamp: '11:15:20'
  },
  {
    id: 'msg-2',
    sender: 'agent',
    agentId: 'antigravity',
    agentName: 'Antigravity',
    model: 'gemini-2.5-pro-orchestrator',
    color: '#06b6d4',
    timestamp: '11:15:24',
    latency: '3.8s',
    cost: '$0.021',
    tokens: '410 tok',
    thinking: [
      'Inspecionando cluster de agentes ativos...',
      'Verificando registro de políticas ativas no PolicyEngine.',
      'Codex: 5 bloqueios de escopo interceptados (config/**, migrations/**).',
      'Claude Code: 2 bloqueios de escopo (.env*).',
      'Memória compartilhada sincronizada entre 3 instâncias.'
    ],
    toolCalls: [
      { name: 'audit_cluster_health', args: '{ status: "active" }', result: 'Cluster OK (3/3 online)' },
      { name: 'query_policy_guardian', args: '{ mode: "enforced" }', result: 'Guardião Ativo' }
    ],
    text: `O cluster está operando com **3 agentes online** sob as políticas de segurança ativas:

1. **Claude Code** está alocado para refatoração de código e segurança em \`src/**\` e \`tests/**\`.
2. **Codex** cuida da geração ágil de boilerplate e testes unitários com teto de raciocínio de 25s.
3. As tentativas de escrita em diretórios protegidos (\`config/**\` e \`.env*\`) foram **100% interceptadas** pelo guardião antes de tocar o disco.

Você pode despachar instruções específicas para qualquer agente selecionando-o no canal acima ou enviando comandos com prefixos como \`@claude\`, \`@codex\` ou \`@antigravity\`.`
  },
  {
    id: 'msg-3',
    sender: 'user',
    text: '@claude Mostre como refatorar o middleware de autenticação para Bearer token assíncrono.',
    timestamp: '11:18:05'
  },
  {
    id: 'msg-4',
    sender: 'agent',
    agentId: 'claude-code',
    agentName: 'Claude Code',
    model: 'claude-3-7-sonnet',
    color: '#f59e0b',
    timestamp: '11:18:09',
    latency: '3.4s',
    cost: '$0.038',
    tokens: '720 tok',
    thinking: [
      'Carregando arquivo de autenticação local: src/middlewares/authValidator.ts',
      'Verificando conformidade com regra de escopo "src/**" -> [PERMITIDO].',
      'Substituindo leitura síncrona por verificação assíncrona com tolerância de clock e algoritmo RS256.',
      'Garantindo que a política de segurança não permita expor o token em logs de depuração.'
    ],
    toolCalls: [
      { name: 'read_file', args: 'src/middlewares/authValidator.ts', result: '24 linhas lidas' },
      { name: 'verify_scope_policy', args: 'pattern: "src/**"', result: '[ALLOWED]' }
    ],
    text: `Analisei o middleware em \`src/middlewares/authValidator.ts\`. A alteração respeita a política de escopo (\`src/** - permitido\`).

Aqui está o código refatorado pronto para validação:

\`\`\`typescript
export async function verifySession(req: Request): Promise<AuthContext> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    throw new AuthError(ErrorCode.UNAUTHORIZED, "Bearer token required");
  }

  const token = authHeader.slice(7);
  const payload = await jwtVerifier.verifyAsync(token, {
    algorithms: ["RS256"],
    clockTolerance: 30
  });

  return { userId: payload.sub, roles: payload.roles };
}
\`\`\`

O diff gerado foi registrado na sessão correspondente e pode ser inspecionado na aba **[3] Logs de Sessão**.`
  }
];
