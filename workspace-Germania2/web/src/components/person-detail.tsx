"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarPlus,
  Database,
  History,
  MessageCircle,
  NotebookPen,
  Plus,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { FormEvent, useState } from "react";
import type { ActivityRecord, LeadRecord, OpportunityRecord, PersonRecord } from "@/data/scg-data";

type Tab = "resumo" | "perfil" | "processos" | "atividades";

export function PersonDetail({
  person,
  leads,
  opportunities,
  activities,
}: {
  person: PersonRecord;
  leads: LeadRecord[];
  opportunities: OpportunityRecord[];
  activities: ActivityRecord[];
}) {
  const [tab, setTab] = useState<Tab>("resumo");
  const [profile, setProfile] = useState(person.profile);
  const [category, setCategory] = useState("Observação importante");
  const [knowledge, setKnowledge] = useState("");

  function addKnowledge(event: FormEvent) {
    event.preventDefault();
    const value = knowledge.trim();
    if (!value) return;
    setProfile((current) => [...current, { category, value }]);
    setKnowledge("");
  }

  return (
    <div className="scg-page">
      <header className="scg-page-header">
        <div className="scg-actions">
          <Link href="/pessoas" className="scg-button scg-button-ghost"><ArrowLeft size={14} /> Voltar</Link>
          <span className="scg-avatar scg-avatar-large">{person.initials}</span>
          <div>
            <h1 className="scg-page-title">{person.name}</h1>
            <p className="scg-page-description">{person.type} · Cliente desde {person.since}</p>
          </div>
        </div>
        <div className="scg-actions">
          <button type="button" className="scg-button"><MessageCircle size={14} /> WhatsApp</button>
          <button type="button" className="scg-button"><CalendarPlus size={14} /> Nova atividade</button>
          <button type="button" className="scg-button scg-button-primary"><Plus size={14} /> Novo processo</button>
        </div>
      </header>

      <nav className="scg-tabs scg-detail-tabs" aria-label="Seções da pessoa">
        {([
          ["resumo", "Resumo"],
          ["perfil", "Perfil comercial"],
          ["processos", "Leads e oportunidades"],
          ["atividades", "Atividades"],
        ] as Array<[Tab, string]>).map(([value, label]) => (
          <button type="button" key={value} onClick={() => setTab(value)} className={`scg-button${tab === value ? " is-selected" : ""}`}>
            {label}
          </button>
        ))}
      </nav>

      {tab === "resumo" ? (
        <div className="scg-detail-grid">
          <div className="scg-stack">
            <section className="scg-card scg-card-section">
              <div className="scg-section-heading"><div><h2>Visão do relacionamento</h2><p>O necessário para retomar o atendimento com contexto.</p></div><UserRound size={18} className="scg-muted" /></div>
              <div className="scg-fact-grid">
                <div className="scg-fact"><span>E-mail</span><strong>{person.email}</strong></div>
                <div className="scg-fact"><span>Telefone</span><strong>{person.phone}</strong></div>
                <div className="scg-fact"><span>Responsável</span><strong>{person.owner}</strong></div>
                <div className="scg-fact"><span>Contato preferido</span><strong>{person.preferredContact}</strong></div>
              </div>
              <div className="scg-highlight">
                <strong>Informação importante</strong>
                <p>{person.important}</p>
              </div>
            </section>

            <section className="scg-card scg-card-section">
              <div className="scg-section-heading"><div><h2>Perfil comercial</h2><p>Conhecimento permanente, útil em qualquer nova oportunidade.</p></div><NotebookPen size={17} className="scg-muted" /></div>
              <div className="scg-profile-grid">
                {profile.map((item, index) => (
                  <div className="scg-profile-fact" key={`${item.category}-${index}`}>
                    <span>{item.category}</span>
                    <p>{item.value}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="scg-stack">
            <section className="scg-card scg-card-section">
              <div className="scg-section-heading"><div><h2>Produtos atuais</h2><p>Resumo comercial do relacionamento.</p></div><ShieldCheck size={17} className="scg-muted" /></div>
              <div className="scg-chip-list">
                {person.products.length ? person.products.map((product) => <span key={product} className="scg-pill">{product}</span>) : <span className="scg-muted">Nenhum produto registrado.</span>}
              </div>
            </section>
            <section className="scg-card scg-card-section">
              <div className="scg-section-heading"><div><h2>Processos comerciais</h2><p>Sem misturar históricos diferentes.</p></div><BriefcaseBusiness size={17} className="scg-muted" /></div>
              <p className="scg-stat-context">{leads.length} Leads · {opportunities.length} Oportunidades · {activities.length} Atividades</p>
            </section>
            <section className="scg-card scg-card-section">
              <div className="scg-section-heading"><div><h2>Dados operacionais</h2><p>Fonte oficial: CORP/Agger.</p></div><Database size={17} className="scg-muted" /></div>
              <span className="scg-pill scg-pill-amber">Integração futura</span>
              <p className="scg-context-note">O SCG exibirá apenas o resumo necessário. Apólices, endossos, propostas e financeiro continuarão no ERP.</p>
            </section>
          </aside>
        </div>
      ) : null}

      {tab === "perfil" ? (
        <div className="scg-two-column">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Conhecimento permanente</h2><p>Informações que ajudam qualquer consultor a conhecer melhor esta Pessoa.</p></div></div>
            <div className="scg-profile-grid">
              {profile.map((item, index) => (
                <div className="scg-profile-fact" key={`${item.category}-${index}`}>
                  <span>{item.category}</span>
                  <p>{item.value}</p>
                </div>
              ))}
            </div>
          </section>
          <form className="scg-card scg-card-section" onSubmit={addKnowledge}>
            <div className="scg-section-heading"><div><h2>Adicionar ao perfil</h2><p>Não use este espaço para fatos de uma negociação específica.</p></div></div>
            <label className="scg-label">Categoria
              <select className="scg-select" value={category} onChange={(event) => setCategory(event.target.value)}>
                <option>Família</option>
                <option>Preferência</option>
                <option>Relacionamento</option>
                <option>Patrimônio</option>
                <option>Objetivo futuro</option>
                <option>Observação importante</option>
              </select>
            </label>
            <label className="scg-label" style={{ marginTop: 12 }}>Informação
              <textarea className="scg-textarea" value={knowledge} onChange={(event) => setKnowledge(event.target.value)} placeholder="Ex.: a esposa participa das decisões." />
            </label>
            <div className="scg-actions" style={{ justifyContent: "flex-end", marginTop: 10 }}>
              <button type="submit" className="scg-button scg-button-primary">Salvar no perfil</button>
            </div>
          </form>
        </div>
      ) : null}

      {tab === "processos" ? (
        <div className="scg-two-column">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Leads</h2><p>Cada tentativa de aquisição mantém sua própria origem.</p></div></div>
            <div className="scg-priority-list">
              {leads.length ? leads.map((lead) => (
                <Link href={`/leads/${lead.id}`} key={lead.id} className="scg-priority-row">
                  <span className="scg-icon-box"><History size={15} /></span>
                  <span className="scg-priority-copy"><strong>{lead.id} · {lead.product}</strong><span>{lead.source} via {lead.channel} · {lead.createdAt}</span></span>
                  <span className="scg-pill">{lead.status}</span>
                </Link>
              )) : <div className="scg-empty">Nenhum Lead relacionado.</div>}
            </div>
          </section>
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Oportunidades</h2><p>Cada negociação possui contexto e histórico próprios.</p></div></div>
            <div className="scg-priority-list">
              {opportunities.length ? opportunities.map((opportunity) => (
                <Link href={`/pipeline/${opportunity.id}`} key={opportunity.id} className="scg-priority-row">
                  <span className="scg-icon-box"><BriefcaseBusiness size={15} /></span>
                  <span className="scg-priority-copy"><strong>{opportunity.id} · {opportunity.product}</strong><span>{opportunity.creationSource} · {opportunity.owner}</span></span>
                  <span className="scg-pill scg-pill-blue">{opportunity.stage}</span>
                </Link>
              )) : <div className="scg-empty">Nenhuma Oportunidade relacionada.</div>}
            </div>
          </section>
        </div>
      ) : null}

      {tab === "atividades" ? (
        <section className="scg-card scg-card-section">
          <div className="scg-section-heading"><div><h2>Atividades relacionadas</h2><p>Planejadas e concluídas sem duplicar o conceito de Próximo Passo.</p></div></div>
          <div className="scg-priority-list">
            {activities.length ? activities.map((activity) => (
              <Link href={`/agenda/${activity.id}`} key={activity.id} className="scg-priority-row">
                <span className="scg-icon-box"><CalendarPlus size={15} /></span>
                <span className="scg-priority-copy"><strong>{activity.title}</strong><span>{activity.dateLabel} · {activity.time} · {activity.objective}</span></span>
                <span className={activity.alert === "Atrasada" ? "scg-pill scg-pill-rose" : "scg-pill"}>{activity.status}</span>
              </Link>
            )) : <div className="scg-empty">Nenhuma atividade relacionada.</div>}
          </div>
        </section>
      ) : null}
    </div>
  );
}
