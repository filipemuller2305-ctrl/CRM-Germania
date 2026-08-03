"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  CheckCheck,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Search,
  Send,
  UserRoundPlus,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";

type Conversation = {
  id: string;
  initials: string;
  name: string;
  phone: string;
  preview: string;
  time: string;
  unread: number;
  personId?: string;
  leadId?: string;
  opportunityId?: string;
  messages: Array<{ id: number; author: "client" | "team"; text: string; time: string }>;
};

const initialConversations: Conversation[] = [
  {
    id: "conv-ana",
    initials: "AP",
    name: "Ana Paula Silva",
    phone: "(11) 94555-2211",
    preview: "Pode me explicar a diferença da franquia?",
    time: "09:42",
    unread: 2,
    personId: "ana",
    leadId: "LG-121",
    messages: [
      { id: 1, author: "team", text: "Bom dia, Ana! Recebi seu pedido de cotação e já estou verificando as melhores opções.", time: "09:21" },
      { id: 2, author: "client", text: "Obrigada. Preciso que a cobertura considere condutores mais jovens.", time: "09:26" },
      { id: 3, author: "team", text: "Perfeito, vou considerar esse ponto para não termos nenhuma surpresa na contratação.", time: "09:31" },
      { id: 4, author: "client", text: "Pode me explicar a diferença da franquia?", time: "09:42" },
    ],
  },
  {
    id: "conv-vitta",
    initials: "CV",
    name: "Clínica Vitta",
    phone: "(11) 3344-5566",
    preview: "Envio a relação dos equipamentos ainda hoje.",
    time: "09:18",
    unread: 0,
    personId: "vitta",
    leadId: "LG-118",
    opportunityId: "OP-101",
    messages: [
      { id: 1, author: "team", text: "Patrícia, para a nossa reunião ajudaria ter a relação dos equipamentos de maior valor.", time: "08:54" },
      { id: 2, author: "client", text: "Envio a relação dos equipamentos ainda hoje.", time: "09:18" },
    ],
  },
  {
    id: "conv-rafael",
    initials: "RC",
    name: "Rafael Costa",
    phone: "(11) 96644-3300",
    preview: "Vi o anúncio de vocês no Google.",
    time: "Ontem",
    unread: 0,
    messages: [
      { id: 1, author: "client", text: "Olá! Vi o anúncio de vocês no Google. Gostaria de cotar o seguro do meu carro.", time: "16:12" },
    ],
  },
];

export default function ConversationsPage() {
  const [conversations, setConversations] = useState(initialConversations);
  const [selectedId, setSelectedId] = useState(initialConversations[0].id);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState("");

  const active = conversations.find((conversation) => conversation.id === selectedId)!;
  const filtered = useMemo(
    () => conversations.filter((conversation) => conversation.name.toLowerCase().includes(query.toLowerCase())),
    [conversations, query],
  );

  function submitMessage(event: FormEvent) {
    event.preventDefault();
    const value = message.trim();
    if (!value) return;
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === selectedId
          ? {
              ...conversation,
              preview: value,
              time: "agora",
              messages: [...conversation.messages, { id: Date.now(), author: "team", text: value, time: "agora" }],
            }
          : conversation,
      ),
    );
    setMessage("");
  }

  function register(kind: "lead" | "opportunity") {
    setFeedback(
      kind === "lead"
        ? "Lead preparado a partir desta conversa."
        : "Oportunidade preparada a partir desta conversa.",
    );
  }

  return (
    <div className="scg-page">
      <PageHeader
        title="Conversas"
        description="Atendimento centralizado por WhatsApp, preparado para criar Pessoas, Leads e Oportunidades."
        actions={<span className="scg-pill scg-pill-amber">Integração em validação</span>}
      />

      <div className="scg-conversations scg-card">
        <aside className="scg-conversation-list">
          <div className="scg-conversation-list-header">
            <strong>WhatsApp</strong>
            <span className="scg-pill">{conversations.length} conversas</span>
          </div>
          <label className="scg-search-box">
            <Search size={15} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar conversa"
              aria-label="Buscar conversa"
            />
          </label>
          <div className="scg-conversation-items">
            {filtered.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => {
                  setSelectedId(conversation.id);
                  setFeedback("");
                }}
                className={`scg-conversation-item${conversation.id === selectedId ? " is-active" : ""}`}
              >
                <span className="scg-avatar">{conversation.initials}</span>
                <span className="scg-conversation-copy">
                  <span className="scg-conversation-name">
                    <strong>{conversation.name}</strong>
                    <small>{conversation.time}</small>
                  </span>
                  <span>{conversation.preview}</span>
                </span>
                {conversation.unread ? <b className="scg-unread">{conversation.unread}</b> : null}
              </button>
            ))}
          </div>
        </aside>

        <section className="scg-chat">
          <header className="scg-chat-header">
            <div className="scg-person-inline">
              <span className="scg-avatar">{active.initials}</span>
              <span>
                <strong>{active.name}</strong>
                <small>{active.phone} · WhatsApp</small>
              </span>
            </div>
            <button className="scg-button scg-button-ghost" type="button" aria-label="Mais opções">
              <MoreHorizontal size={18} />
            </button>
          </header>

          <div className="scg-messages">
            <div className="scg-chat-day">Hoje</div>
            {active.messages.map((item) => (
              <div key={item.id} className={`scg-message${item.author === "team" ? " is-team" : ""}`}>
                <p>{item.text}</p>
                <small>
                  {item.time} {item.author === "team" ? <CheckCheck size={13} /> : null}
                </small>
              </div>
            ))}
          </div>

          <form className="scg-compose" onSubmit={submitMessage}>
            <button type="button" className="scg-button scg-button-ghost" aria-label="Anexar arquivo">
              <Paperclip size={17} />
            </button>
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Escreva uma mensagem..."
              aria-label="Mensagem"
            />
            <button type="submit" className="scg-button scg-button-primary" aria-label="Enviar mensagem">
              <Send size={16} />
            </button>
          </form>
        </section>

        <aside className="scg-conversation-context">
          <div className="scg-context-person">
            <span className="scg-avatar scg-avatar-large">{active.initials}</span>
            <strong>{active.name}</strong>
            <span>{active.phone}</span>
          </div>
          <div className="scg-context-block">
            <span className="scg-context-label">Vínculos no SCG</span>
            <div className="scg-chip-list">
              {active.personId ? <span className="scg-pill">Pessoa vinculada</span> : <span className="scg-pill scg-pill-amber">Sem cadastro</span>}
              {active.leadId ? <span className="scg-pill scg-pill-blue">{active.leadId}</span> : null}
              {active.opportunityId ? <span className="scg-pill scg-pill-blue">{active.opportunityId}</span> : null}
            </div>
          </div>
          <div className="scg-context-block">
            <span className="scg-context-label">Ações assistidas</span>
            <button className="scg-button" type="button" onClick={() => register("lead")}>
              <UserRoundPlus size={15} /> Criar Lead
            </button>
            <button className="scg-button" type="button" onClick={() => register("opportunity")}>
              <MessageCircle size={15} /> Criar Oportunidade
            </button>
            {feedback ? <p className="scg-inline-feedback">{feedback}</p> : null}
          </div>
          <p className="scg-context-note">
            Esta versão valida o fluxo e o visual. A conexão real com o WhatsApp será habilitada após a definição do provedor.
          </p>
        </aside>
      </div>
    </div>
  );
}
