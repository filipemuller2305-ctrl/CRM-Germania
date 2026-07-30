"use client";

import Link from "next/link";
import { ArrowLeft, CalendarPlus, History, MessageCircle, NotebookPen } from "lucide-react";
import { useState } from "react";
import type { LeadRecord } from "@/data/scg-data";

export function LeadDetail({ lead }: { lead: LeadRecord }) {
  const [notes, setNotes] = useState(lead.notes);
  const [draft, setDraft] = useState("");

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
          <Link href="/leads" className="scg-button scg-button-ghost"><ArrowLeft size={14} />Voltar</Link>
          <div>
            <h1 className="scg-page-title">{lead.personName}</h1>
            <p className="scg-page-description">{lead.id} · {lead.product} · {lead.status}</p>
          </div>
        </div>
        <div className="scg-actions">
          <button className="scg-button"><MessageCircle size={14} />WhatsApp</button>
          <button className="scg-button"><CalendarPlus size={14} />Nova atividade</button>
          <button className="scg-button scg-button-primary">Converter em oportunidade</button>
        </div>
      </header>

      <div className="scg-detail-grid">
        <div className="scg-stack">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Aquisição e qualificação</h2><p>Dados próprios deste processo de Lead.</p></div></div>
            <div className="scg-fact-grid">
              <div className="scg-fact"><span>Origem</span><strong>{lead.source}</strong></div>
              <div className="scg-fact"><span>Canal</span><strong>{lead.channel}</strong></div>
              <div className="scg-fact"><span>Campanha</span><strong>{lead.campaign}</strong></div>
              <div className="scg-fact"><span>Responsável</span><strong>{lead.owner}</strong></div>
              <div className="scg-fact"><span>Entrada</span><strong>{lead.createdAt}</strong></div>
              <div className="scg-fact"><span>Último contato</span><strong>{lead.lastContact}</strong></div>
            </div>
          </section>

          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Histórico do Lead</h2><p>O que foi tratado neste processo permanece aqui.</p></div><History size={17} className="scg-muted" /></div>
            <div className="scg-timeline">
              {notes.map((note, index) => (
                <div key={`${note}-${index}`} className="scg-timeline-row">
                  <span className="scg-timeline-icon"><NotebookPen size={14} /></span>
                  <span className="scg-timeline-copy"><strong>{note}</strong><span>{index === 0 ? "Agora" : "Histórico do atendimento"} · {lead.owner}</span></span>
                </div>
              ))}
              <div className="scg-timeline-row">
                <span className="scg-timeline-icon"><MessageCircle size={14} /></span>
                <span className="scg-timeline-copy"><strong>Lead recebido por {lead.channel}</strong><span>{lead.createdAt} · Origem {lead.source}</span></span>
              </div>
            </div>
            <form onSubmit={addNote} style={{ marginTop: 18 }}>
              <label className="scg-label">Adicionar anotação ao histórico
                <textarea className="scg-textarea" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ex.: cliente gostaria de cotação para menores condutores." />
              </label>
              <div className="scg-actions" style={{ justifyContent: "flex-end", marginTop: 10 }}>
                <button type="submit" className="scg-button scg-button-primary"><NotebookPen size={14} />Salvar anotação</button>
              </div>
            </form>
          </section>
        </div>

        <aside className="scg-stack">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Estado atual</h2><p>Qualificação em andamento.</p></div></div>
            <span className="scg-pill">{lead.status}</span>
          </section>
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Pessoa relacionada</h2><p>Conhecimento permanente fica na Pessoa.</p></div></div>
            <Link href={`/pessoas/${lead.personId}`} className="scg-button">Abrir perfil de {lead.personName}</Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
