"use client";

import Link from "next/link";
import { ArrowLeft, CalendarPlus, CircleDollarSign, History, NotebookPen } from "lucide-react";
import { useState } from "react";
import { activities, type OpportunityRecord } from "@/data/scg-data";

function currency(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
}

export function OpportunityDetail({ opportunity }: { opportunity: OpportunityRecord }) {
  const [notes, setNotes] = useState(opportunity.notes);
  const [draft, setDraft] = useState("");
  const activity = activities.find((item) => item.id === opportunity.activityId);

  function addNote(event: React.FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setNotes((current) => [text, ...current]);
    setDraft("");
  }

  return (
    <div className="scg-page">
      <header className="scg-page-header">
        <div className="scg-actions">
          <Link href="/pipeline" className="scg-button scg-button-ghost"><ArrowLeft size={14} />Voltar</Link>
          <div>
            <h1 className="scg-page-title">{opportunity.personName}</h1>
            <p className="scg-page-description">{opportunity.id} · {opportunity.product} · {opportunity.stage}</p>
          </div>
        </div>
        <div className="scg-actions">
          <button className="scg-button"><CalendarPlus size={14} />Nova atividade</button>
          <button className="scg-button scg-button-primary">Atualizar etapa</button>
        </div>
      </header>

      <div className="scg-detail-grid">
        <div className="scg-stack">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Negociação</h2><p>Contexto exclusivo desta oportunidade.</p></div><CircleDollarSign size={18} className="scg-muted" /></div>
            <div className="scg-fact-grid">
              <div className="scg-fact"><span>Produto</span><strong>{opportunity.product}</strong></div>
              <div className="scg-fact"><span>Valor estimado</span><strong>{currency(opportunity.value)}</strong></div>
              <div className="scg-fact"><span>Etapa atual</span><strong>{opportunity.stage}</strong></div>
              <div className="scg-fact"><span>Responsável</span><strong>{opportunity.owner}</strong></div>
              <div className="scg-fact"><span>Criação</span><strong>{opportunity.createdAt}</strong></div>
              <div className="scg-fact"><span>Origem da oportunidade</span><strong>{opportunity.creationSource}</strong></div>
            </div>
            {opportunity.sourceLeadId ? <div className="scg-highlight"><strong>Rastreabilidade</strong><p>Originada pelo Lead {opportunity.sourceLeadId}. O histórico de aquisição permanece preservado.</p></div> : null}
          </section>

          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Histórico da oportunidade</h2><p>Tudo que foi tratado nesta negociação fica aqui.</p></div><History size={17} className="scg-muted" /></div>
            <div className="scg-timeline">
              {notes.map((note, index) => (
                <div key={`${note}-${index}`} className="scg-timeline-row">
                  <span className="scg-timeline-icon"><NotebookPen size={14} /></span>
                  <span className="scg-timeline-copy"><strong>{note}</strong><span>{index === 0 ? "Agora" : "Histórico comercial"} · {opportunity.owner}</span></span>
                </div>
              ))}
            </div>
            <form onSubmit={addNote} style={{ marginTop: 18 }}>
              <label className="scg-label">Adicionar anotação ao histórico
                <textarea className="scg-textarea" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Registre uma informação desta negociação." />
              </label>
              <div className="scg-actions" style={{ justifyContent: "flex-end", marginTop: 10 }}>
                <button type="submit" className="scg-button scg-button-primary"><NotebookPen size={14} />Salvar anotação</button>
              </div>
            </form>
          </section>
        </div>

        <aside className="scg-stack">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Atividade futura</h2><p>Planejamento e histórico usam a mesma entidade.</p></div></div>
            {activity ? (
              <Link href={`/agenda/${activity.id}`} className="scg-priority-row">
                <span className="scg-priority-copy"><strong>{activity.title}</strong><span>{activity.dateLabel}, {activity.time} · {activity.owner}</span></span>
              </Link>
            ) : <div className="scg-empty">Nenhuma atividade agendada.</div>}
          </section>
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Pessoa relacionada</h2><p>O perfil permanente não é duplicado aqui.</p></div></div>
            <Link href={`/pessoas/${opportunity.personId}`} className="scg-button">Abrir perfil de {opportunity.personName}</Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
