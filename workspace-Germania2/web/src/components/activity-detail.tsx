"use client";

import Link from "next/link";
import { ArrowLeft, Bell, CalendarDays, CheckCircle2, Clock3, NotebookPen, UserRound } from "lucide-react";
import { FormEvent, useState } from "react";
import type { ActivityRecord, ActivityStatus } from "@/data/scg-data";

export function ActivityDetail({ activity }: { activity: ActivityRecord }) {
  const [status, setStatus] = useState<ActivityStatus>(activity.status);
  const [notes, setNotes] = useState<string[]>([]);
  const [draft, setDraft] = useState("");

  function addNote(event: FormEvent) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    setNotes((current) => [value, ...current]);
    setDraft("");
  }

  return (
    <div className="scg-page">
      <header className="scg-page-header">
        <div className="scg-actions">
          <Link href="/agenda" className="scg-button scg-button-ghost"><ArrowLeft size={14} /> Voltar</Link>
          <div>
            <h1 className="scg-page-title">{activity.title}</h1>
            <p className="scg-page-description">{activity.id} · {activity.type} · {status}</p>
          </div>
        </div>
        <div className="scg-actions">
          {status === "Agendada" ? (
            <>
              <button type="button" className="scg-button">Reagendar</button>
              <button type="button" className="scg-button scg-button-primary" onClick={() => setStatus("Concluída")}>
                <CheckCircle2 size={14} /> Concluir atividade
              </button>
            </>
          ) : null}
        </div>
      </header>

      <div className="scg-detail-grid">
        <div className="scg-stack">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading">
              <div><h2>Detalhes da atividade</h2><p>Uma mesma entidade representa planejamento e execução.</p></div>
              <CalendarDays size={18} className="scg-muted" />
            </div>
            <div className="scg-fact-grid">
              <div className="scg-fact"><span>Data</span><strong>{activity.dateLabel}, {activity.date}</strong></div>
              <div className="scg-fact"><span>Horário</span><strong>{activity.time}</strong></div>
              <div className="scg-fact"><span>Responsável</span><strong>{activity.owner}</strong></div>
              <div className="scg-fact"><span>Tipo</span><strong>{activity.type}</strong></div>
              <div className="scg-fact"><span>Alerta</span><strong>{activity.alert}</strong></div>
              <div className="scg-fact"><span>Status</span><strong>{status}</strong></div>
            </div>
            <div className="scg-highlight">
              <strong>Objetivo</strong>
              <p>{activity.objective}</p>
            </div>
          </section>

          <section className="scg-card scg-card-section">
            <div className="scg-section-heading">
              <div><h2>Anotações da atividade</h2><p>Registre o resultado desta ação; o conteúdo comercial permanece no processo relacionado.</p></div>
              <NotebookPen size={17} className="scg-muted" />
            </div>
            {notes.length ? (
              <div className="scg-timeline">
                {notes.map((note, index) => (
                  <div key={`${note}-${index}`} className="scg-timeline-row">
                    <span className="scg-timeline-icon"><NotebookPen size={14} /></span>
                    <span className="scg-timeline-copy"><strong>{note}</strong><span>Agora · {activity.owner}</span></span>
                  </div>
                ))}
              </div>
            ) : null}
            <form onSubmit={addNote} style={{ marginTop: notes.length ? 18 : 0 }}>
              <label className="scg-label">Adicionar observação da execução
                <textarea className="scg-textarea" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ex.: cliente pediu retorno após analisar a proposta." />
              </label>
              <div className="scg-actions" style={{ justifyContent: "flex-end", marginTop: 10 }}>
                <button type="submit" className="scg-button scg-button-primary">Salvar observação</button>
              </div>
            </form>
          </section>
        </div>

        <aside className="scg-stack">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Alerta</h2><p>Visível no Meu Dia e na Agenda.</p></div><Bell size={17} className="scg-muted" /></div>
            <span className={activity.alert === "Atrasada" ? "scg-pill scg-pill-rose" : "scg-pill"}>{activity.alert}</span>
            <p className="scg-context-note">Pop-ups serão adicionados em uma versão futura, sem criar outra entidade além de Atividade.</p>
          </section>
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Relacionamentos</h2><p>A atividade pode pertencer a Lead ou Oportunidade.</p></div><UserRound size={17} className="scg-muted" /></div>
            <div className="scg-stack" style={{ gap: 8 }}>
              <Link href={`/pessoas/${activity.personId}`} className="scg-button">Abrir {activity.personName}</Link>
              {activity.leadId ? <Link href={`/leads/${activity.leadId}`} className="scg-button">Abrir {activity.leadId}</Link> : null}
              {activity.opportunityId ? <Link href={`/pipeline/${activity.opportunityId}`} className="scg-button">Abrir {activity.opportunityId}</Link> : null}
            </div>
          </section>
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Regra do domínio</h2><p>Sem conflito com Próximo Passo.</p></div><Clock3 size={17} className="scg-muted" /></div>
            <p className="scg-context-note">Agendada é a ação futura. Quando concluída, a mesma atividade passa a compor o histórico.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
