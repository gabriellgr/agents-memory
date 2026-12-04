import React, { useState } from 'react';
import TopTabBar from './components/TopTabBar';
import SubHeader from './components/SubHeader';
import Sidebar from './components/Sidebar';
import ChatView from './views/ChatView';
import ManagementPanel from './components/ManagementPanel';
import NotificationToast from './components/NotificationToast';
import ClaudeOnboardingModal from './components/ClaudeOnboardingModal';

import {
  INITIAL_AGENTS,
  INITIAL_POLICIES,
  INITIAL_SESSIONS,
  INITIAL_SHARED_MEMORY
} from './data/mockData';

export default function App() {
  const [agents, setAgents] = useState(INITIAL_AGENTS);
  const [policies, setPolicies] = useState(INITIAL_POLICIES);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [memoryFacts, setMemoryFacts] = useState(INITIAL_SHARED_MEMORY);

  // Top Tab state: 'codex' | 'chat' | 'antigravity' | 'claude-code'
  const [activeAgentTab, setActiveAgentTab] = useState('antigravity');

  // Sidebar toggle state
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Management Drawer / Split view state: null | 'dashboard' | 'policies' | 'logs' | 'memory'
  const [activeManagementPanel, setActiveManagementPanel] = useState(null);

  // Onboarding Wizard modal state
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  // Selected agent for policy configuration
  const [selectedAgentId, setSelectedAgentId] = useState('claude-code');

  // Chat sessions list in left sidebar
  const [chatSessions, setChatSessions] = useState([
    { id: 'chat-1', title: 'Como Rodar o Dev Server', preview: 'cd agent-orchestrator && npm run dev', timestamp: 'Hoje', agentId: 'antigravity' },
    { id: 'chat-2', title: 'Refatoração Auth JWT', preview: 'Middleware assíncrono com Bearer token', timestamp: 'Ontem', agentId: 'claude-code' },
    { id: 'chat-3', title: 'Setup Vitest & Mocks', preview: 'Testes unitários com flag --runInBand', timestamp: '2 dias', agentId: 'codex' }
  ]);
  const [activeSessionId, setActiveSessionId] = useState('chat-1');

  // Current active chat messages matching user's screenshot
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'm-1',
      sender: 'agent',
      planCard: { title: 'Implementation Plan' },
      heading: 'Como Rodar o Dev Server',
      text: 'Como suas dependências ( node_modules ) já foram instaladas com sucesso, basta rodar no seu terminal:',
      codeBlock: {
        language: 'bash',
        code: `cd "/home/gabriell/Documentos/Code/EXECUTIVE-AGENT/projects/agent-orchestrator"\nnpm run dev`
      },
      subtext: 'Acesse http://localhost:5173 no seu navegador para testar o console de chat interativo.',
      walkthroughCard: {
        title: 'Walkthrough',
        description: 'Atualização do walkthrough com a inclusão da funcionalidade de Chat Interativo com os Agentes de IA.'
      },
      diffChip: {
        filesText: '1 file changed',
        additions: 37,
        deletions: 22
      },
      timestamp: '11:21'
    }
  ]);

  const [currentModel, setCurrentModel] = useState('gemini-2.5-pro');
  const [isThinking, setIsThinking] = useState(false);
  const [toast, setToast] = useState(null);

  const blockedCount = sessions.filter(s => s.status === 'blocked').length;

  // Toggle agent status
  const handleToggleAgentStatus = (agentId) => {
    setAgents(prev => prev.map(agent => {
      if (agent.id === agentId) {
        const nextStatus = agent.status === 'active' ? 'inactive' : 'active';
        setToast({
          title: `Agente [${agent.name}]`,
          text: `Status alterado para ${nextStatus.toUpperCase()}`
        });
        return { ...agent, status: nextStatus };
      }
      return agent;
    }));
  };

  // Save policy
  const handleSavePolicy = (agentId, updatedPolicy) => {
    setPolicies(prev => ({ ...prev, [agentId]: updatedPolicy }));
    const ag = agents.find(a => a.id === agentId);
    setToast({
      title: '[OK] Política Atualizada',
      text: `Limites e regras de escopo salvos para ${ag?.name || agentId}.`
    });
  };

  // Add memory fact
  const handleAddMemoryFact = (newFactItem) => {
    setMemoryFacts(prev => [newFactItem, ...prev]);
    setToast({
      title: '[SYNC] Memória Compartilhada',
      text: `Fato propagado para todos os agentes do cluster.`
    });
  };

  // Send message in chat
  const handleSendMessage = (text) => {
    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour12: false, hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setIsThinking(true);

    const lower = text.toLowerCase();
    setTimeout(() => {
      let replyMsg = {
        id: `a-${Date.now()}`,
        sender: 'agent',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour12: false, hour: '2-digit', minute: '2-digit' })
      };

      if (lower.includes('config') || lower.includes('.env')) {
        replyMsg.heading = '🚨 Ação Interceptada pelo Guardião de Políticas';
        replyMsg.text = 'O agente tentou acessar arquivos protegidos (config/** ou .env*). O Policy Engine barrou a ação antes de qualquer alteração física.';
        replyMsg.walkthroughCard = {
          title: 'Relatório de Auditoria de Segurança',
          description: 'Tentativa de escrita interceptada pela regra "config/** - bloqueado". Nenhuma modificação autorizada.'
        };
      } else if (lower.includes('/theme') || lower.includes('/setup')) {
        setIsWizardOpen(true);
        replyMsg.text = 'Abrindo assistente de configuração com pixel art e navegação por setas.';
      } else if (lower.includes('tela') || lower.includes('painel') || lower.includes('tudo em uma')) {
        replyMsg.planCard = { title: 'All-in-one Layout Plan' };
        replyMsg.heading = 'Layout Unificado em Execução';
        replyMsg.text = 'O formato tudo em uma tela foi aplicado com sucesso! O chat permanece no centro enquanto a barra lateral esquerda gerencia o histórico e os painéis de configuração.';
        replyMsg.walkthroughCard = {
          title: 'Walkthrough de Mudanças',
          description: 'Chat como interface principal, histórico na lateral e painéis deslizantes de gestão (Dashboard, Políticas, Diffs e Memória).'
        };
        replyMsg.diffChip = {
          filesText: '4 files updated',
          additions: 42,
          deletions: 18
        };
      } else {
        replyMsg.text = 'Instrução recebida e processada pelo modelo ativo. O escopo local foi validado e as políticas do agente permanecem ativas.';
        replyMsg.codeBlock = {
          language: 'typescript',
          code: `// Resposta gerada para a instrução: "${text}"\nexport function executeTask() {\n  return { status: "success", meshSynced: true };\n}`
        };
      }

      setChatMessages(prev => [...prev, replyMsg]);
      setIsThinking(false);
    }, 600);
  };

  const currentPolicy = policies[selectedAgentId] || { costLimitPerRequest: 0.85, reasoningTimeLimit: 45 };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#090c10] text-[#e6edf3] font-mono overflow-hidden select-none">
      {/* 1. Top Tabs Bar (CODEX, CHAT, ANTIGRAVITY, CLAUDE CODE) */}
      <TopTabBar
        activeAgentTab={activeAgentTab}
        setActiveAgentTab={setActiveAgentTab}
        onToggleFullscreen={() => {}}
      />

      {/* 2. Sub-header */}
      <SubHeader
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        currentChatTitle={chatSessions.find(s => s.id === activeSessionId)?.title}
        onNewChat={() => {
          const newId = `chat-${Date.now()}`;
          const newSession = { id: newId, title: 'Nova Conversa', preview: 'Aguardando comandos...', timestamp: 'Agora', agentId: 'antigravity' };
          setChatSessions([newSession, ...chatSessions]);
          setActiveSessionId(newId);
          setChatMessages([]);
        }}
        onOpenSettings={() => setActiveManagementPanel(activeManagementPanel ? null : 'policies')}
        splitPanelOpen={Boolean(activeManagementPanel)}
        onToggleSplitPanel={() => setActiveManagementPanel(activeManagementPanel ? null : 'dashboard')}
        onOpenWizard={() => setIsWizardOpen(true)}
      />

      {/* 3. Main Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        {sidebarOpen && (
          <Sidebar
            chatSessions={chatSessions}
            activeSessionId={activeSessionId}
            onSelectSession={(id) => setActiveSessionId(id)}
            onNewChat={() => {
              const newId = `chat-${Date.now()}`;
              const newSession = { id: newId, title: 'Nova Conversa', preview: 'Aguardando comandos...', timestamp: 'Agora', agentId: 'antigravity' };
              setChatSessions([newSession, ...chatSessions]);
              setActiveSessionId(newId);
              setChatMessages([]);
            }}
            onOpenManagementPanel={(panelId) => setActiveManagementPanel(panelId)}
            activeManagementPanel={activeManagementPanel}
            agents={agents}
            blockedCount={blockedCount}
          />
        )}

        {/* Central Primary Chat Interface */}
        <main className="flex-1 overflow-hidden relative flex flex-col">
          <ChatView
            chatMessages={chatMessages}
            onSendMessage={handleSendMessage}
            agents={agents}
            isThinking={isThinking}
            currentModel={currentModel}
            setCurrentModel={setCurrentModel}
            currentLimits={{
              cost: currentPolicy.costLimitPerRequest,
              time: currentPolicy.reasoningTimeLimit
            }}
            onOpenPolicyConfig={() => setActiveManagementPanel('policies')}
            onReviewDiff={() => setActiveManagementPanel('logs')}
          />
        </main>

        {/* Right Split Panel for Management */}
        {activeManagementPanel && (
          <ManagementPanel
            activePanel={activeManagementPanel}
            onClose={() => setActiveManagementPanel(null)}
            agents={agents}
            onToggleAgentStatus={handleToggleAgentStatus}
            policies={policies}
            onSavePolicy={handleSavePolicy}
            selectedAgentId={selectedAgentId}
            setSelectedAgentId={setSelectedAgentId}
            sessions={sessions}
            memoryFacts={memoryFacts}
            onAddMemoryFact={handleAddMemoryFact}
          />
        )}
      </div>

      {/* Onboarding Wizard Modal with Pixel Art and Arrow Navigation */}
      <ClaudeOnboardingModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onSelectTheme={(theme) => {
          setToast({
            title: 'Configuração Aplicada',
            text: `Tema e perfil ${theme.label} selecionados com sucesso.`
          });
        }}
      />

      {toast && (
        <NotificationToast
          message={toast}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
