"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarPlus, History, MessageCircle, NotebookPen } from "lucide-react";
import { type FormEvent, useState } from "react";
import { ActivityFormModal } from "@/components/activity-form-modal";
import { Modal } from "@/components/modal";
import type { ActivityRecord, LeadStatus } from "@/data/scg-data";
import { useScgStore } from "@/data/scg-store";

const stages: LeadStatus[] = ["Novo", "Contatado", "Em conversa", "Qualificado"];
const activityTypes: ActivityRecord["type"][] = ["Ligação", "WhatsApp", "E-mail", "Reunião", "Videochamada"];

export function LeadDetail({ leadId }: { leadId: string }) {
  const router = useRouter();
  const { ready, leads, opportunities, addLeadNote, moveLead, convertLead } = useScgStore();
  const lead = leads.find((item) => item.id === leadId);
  const convertedOpportunity = opportunities.find((item) => item.sourceLeadId === leadId);
  const [draft, setDraft] = useState("");
  const [activityOpen, setActivityOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);
  const [owner, setOwner] = useState(lead?.owner ?? "Mariana");
  const [value, setValue] = useState("0");
  const [activityTitle, setActivityTitle] = useState("Realizar diagnóstico");
  const [activityType, setActivityType] = useState<ActivityRecord["type"]>("Ligação");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("09:00");
  const [objective, setObjective] = useState("Entender prioridades e informações necessárias para a cotação.");
  const [error, setError] = useState("");

  if (!ready) {
    return <div className="scg-page scg-empty">Carregando Lead...</div>;
  }
  if (!lead) {
    return <div className="scg-page scg-not-found"><h1>Lead não encontrado</h1><Link href="/leads" className="scg-button">Voltar à Central de Leads</Link></div>;
  }

  function addNote(event: FormEvent) {
    event.preventDefault();
    addLeadNote(leadId, draft);
    setDraft("");
  }

  function submitConversion(event: FormEvent) {
    event.preventDefault();
    try {
      const result = convertLead({
        leadId,
        owner,
        value: Number(value),
        firstActivity: {
          title: activityTitle,
          type: activityType,
          date,
          time,
          objective,
          alert: "30 minutos antes",
        },
      });
      router.push(`/pipeline/${result.opportunityId}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível converter o Lead.");
    }
  }

  return (
    <div className="scg-page">
      <header className="scg-page-header">
        <div className="scg-actions">
          <Link href="/leads" className="scg-button scg-button-ghost"><ArrowLeft size={14} /> Voltar</Link>
          <div>
            <h1 className="scg-page-title">{lead.personName}</h1>
            <p className="scg-page-description">{lead.id} · {lead.product} · {lead.status}</p>
          </div>
        </div>
        <div className="scg-actions">
          <button type="button" className="scg-button"><MessageCircle size={14} /> WhatsApp</button>
          <button type="button" className="scg-button" onClick={() => setActivityOpen(true)}><CalendarPlus size={14} /> Nova atividade</button>
          {lead.status !== "Convertido" ? (
            <button type="button" className="scg-button scg-button-primary" onClick={() => setConvertOpen(true)}>Converter em oportunidade</button>
          ) : convertedOpportunity ? (
            <Link href={`/pipeline/${convertedOpportunity.id}`} className="scg-button scg-button-primary">Abrir {convertedOpportunity.id}</Link>
          ) : null}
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
              {lead.notes.map((note, index) => (
                <div key={`${note}-${index}`} className="scg-timeline-row">
                  <span className="scg-timeline-icon"><NotebookPen size={14} /></span>
                  <span className="scg-timeline-copy"><strong>{note}</strong><span>{index === 0 ? "Registro mais recente" : "Histórico do atendimento"} · {lead.owner}</span></span>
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
                <button type="submit" className="scg-button scg-button-primary"><NotebookPen size={14} /> Salvar anotação</button>
              </div>
            </form>
          </section>
        </div>

        <aside className="scg-stack">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Etapa atual</h2><p>Movimente o Lead sem sair deste ambiente.</p></div></div>
            {stages.includes(lead.status) ? (
              <select className="scg-select" value={lead.status} onChange={(event) => moveLead(lead.id, event.target.value as LeadStatus)}>
                {stages.map((stage) => <option key={stage}>{stage}</option>)}
              </select>
            ) : <span className="scg-pill">{lead.status}</span>}
          </section>
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Pessoa relacionada</h2><p>Conhecimento permanente fica na Pessoa.</p></div></div>
            <Link href={`/pessoas/${lead.personId}`} className="scg-button">Abrir perfil de {lead.personName}</Link>
          </section>
        </aside>
      </div>

      <ActivityFormModal open={activityOpen} onClose={() => setActivityOpen(false)} defaultPersonId={lead.personId} defaultLeadId={lead.id} />
      <Modal open={convertOpen} onClose={() => setConvertOpen(false)} title="Converter em oportunidade" description="A conversão encerra o Lead, cria a Oportunidade e agenda a primeira Atividade em uma única operação.">
        <form className="scg-stack" onSubmit={submitConversion}>
          <div className="scg-form-grid">
            <label className="scg-label">Responsável<input className="scg-input" required value={owner} onChange={(event) => setOwner(event.target.value)} /></label>
            <label className="scg-label">Valor estimado<input className="scg-input" type="number" min="0" required value={value} onChange={(event) => setValue(event.target.value)} /></label>
            <label className="scg-label">Primeira atividade<input className="scg-input" required value={activityTitle} onChange={(event) => setActivityTitle(event.target.value)} /></label>
            <label className="scg-label">Tipo<select className="scg-select" value={activityType} onChange={(event) => setActivityType(event.target.value as ActivityRecord["type"])}>{activityTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="scg-label">Data<input className="scg-input" type="date" required value={date} onChange={(event) => setDate(event.target.value)} /></label>
            <label className="scg-label">Horário<input className="scg-input" type="time" required value={time} onChange={(event) => setTime(event.target.value)} /></label>
          </div>
          <label className="scg-label">Objetivo<textarea className="scg-textarea" required value={objective} onChange={(event) => setObjective(event.target.value)} /></label>
          {error ? <p className="scg-error">{error}</p> : null}
          <div className="scg-form-actions">
            <button type="button" className="scg-button" onClick={() => setConvertOpen(false)}>Cancelar</button>
            <button type="submit" className="scg-button scg-button-primary">Converter e agendar</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
