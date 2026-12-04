# Arquitetura e Especificação Técnica: Agent Orchestrator (MVP)

> **Projeto**: Gerenciador / Orquestrador de Agentes de IA para Desenvolvedores  
> **Contexto**: MVP Acadêmico de Engenharia de Software  
> **Pilha**: React 18, Vite, TailwindCSS, Estética de Terminal CLI (Claude Code inspired)

---

## 1. Visão Arquitetural Consolidada

```mermaid
graph TD
    User([Desenvolvedor / Usuário]) -->|Interação Visual| UI[Terminal Frontend React + Tailwind]
    
    subgraph Frontend [Agent Orchestrator UI - Port 5173]
        Nav[Sidebar Navigation [1-5]]
        Header[Terminal Header & Cluster KPIs]
        
        Screen1[1. Dashboard de Agentes]
        Screen2[2. Configuração de Políticas]
        Screen3[3. Logs de Sessão & Diffs]
        Screen4[4. Memória Compartilhada]
        Screen5[5. Chat Interativo com Agentes]
    end

    Nav --> Screen1
    Nav --> Screen2
    Nav --> Screen3
    Nav --> Screen4
    Nav --> Screen5

    subgraph State [Estado Reativo Local]
        AgentPool[Pool de Agentes: Claude Code, Codex, Antigravity]
        PolicyEngine[Regras de Escopo & Tetos de Custo/Tempo]
        SessionStore[Histórico de Diffs & Auditoria de Bloqueios]
        SharedMemory[Grafo de Fatos & Convenções Sincronizadas]
        ChatEngine[Barramento de Conversação & Simulação de Raciocínio]
    end

    Screen1 <--> AgentPool
    Screen2 <--> PolicyEngine
    Screen3 <--> SessionStore
    Screen4 <--> SharedMemory
    Screen5 <--> ChatEngine
```

---

## 2. Fluxo de Conversação e Interceptação no Chat

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Desenvolvedor
    participant Chat as Console de Chat (ChatView)
    participant Policy as Policy Engine (Guardião)
    participant Agent as Agente Selecionado (Claude/Codex/AGY)
    participant Memory as Shared Brain Bus

    Dev->>Chat: Envia prompt / instrução
    Chat->>Agent: Inicia ciclo de raciocínio (Thinking Process)
    Agent->>Policy: Simula inspeção de arquivos e escopo
    alt Escopo Permitido (ex: src/** ou testes)
        Policy-->>Agent: [ALLOWED]
        Agent-->>Chat: Renderiza pensamento colapsável + Tool Calls + Bloco de Código
    else Escopo Proibido (ex: config/** ou .env*)
        Policy-->>Agent: [BLOCKED: FORA DO ESCOPO]
        Agent-->>Chat: Emite alerta de bloqueio e recusa alteração protegida
    end
```

---

## 3. Matriz de Telas e Componentes

| Tela | Componente | Responsabilidade |
| :--- | :--- | :--- |
| **1. Dashboard** | `DashboardView.jsx` | Métricas consolidadas do cluster, cards dos 3 agentes (Claude Code, Codex, Antigravity), status ativo/inativo, custo acumulado e tempo médio de raciocínio. |
| **2. Políticas** | `PoliciesView.jsx` | Seletor de agente, teto monetário por requisição, slider de tempo de raciocínio, gerenciador de regras glob (`src/**`, `config/**`) e botão salvar. |
| **3. Logs & Diffs** | `SessionLogsView.jsx` | Histórico cronológico, visualizador de Git Diff (`+` verde / `-` vermelho) e alertas destacados de bloqueio de escopo (`[BLOQUEADO: FORA DO ESCOPO]`). |
| **4. Memória** | `SharedMemoryView.jsx` | Grafo de conhecimento compartilhado indicando agente de origem de cada fato e disponibilidade cruzada para todos os modelos. |
| **5. Chat Interativo** | `ChatView.jsx` | Chat com os agentes em estética terminal: seletor de canal (Mesh, Claude, Codex, Antigravity), raciocínio colapsável, tool calls e pills de sugestão. |
