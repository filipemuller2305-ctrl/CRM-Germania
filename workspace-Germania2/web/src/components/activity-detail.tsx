"use client";

import Link from "next/link";
import { ArrowLeft, Bell, CalendarDays, CheckCircle2, Clock3, NotebookPen, UserRound } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Modal } from "@/components/modal";
import type { ActivityRecord } from "@/data/scg-data";
import { useScgStore } from "@/data/scg-store";

const activityTypes: ActivityRecord["type"][] = ["Ligação", "WhatsApp", "E-mail", "Reunião", "Videochamada"];

export function ActivityDetail({ activityId }: { activityId: string }) {
  const {
    activities,
    ready,
    addLeadNote,
    addOpportunityNote,
    completeActivity,
    rescheduleActivity,
  } = useScgStore();
  const activity = activities.find((item) => item.id === activityId);
  const [note, setNote] = useState("");
  const [reopen, setReopen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [date, setDate] = useState(activity?.date ?? new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState(activity?.time ?? "09:00");
  const [alert, setAlert] = useState(activity?.alert ?? "30 minutos antes");
  const [nextTitle, setNextTitle] = useState("Retornar atendimento");
  const [nextType, setNextType] = useState<ActivityRecord["type"]>("Ligação");
  const [nextDate, setNextDate] = useState(new Date().toISOString().slice(0, 10));
  const [nextTime, setNextTime] = useState("09:00");
  const [nextObjective, setNextObjective] = useState("Dar continuidade ao atendimento.");
  const [error, setError] = useState("");

  if (!ready) {
    return <div className="scg-page scg-empty">Carregando Atividade...</div>;
  }
  if (!activity) {
    return <div className="scg-page scg-not-found"><h1>Atividade não encontrada</h1><Link href="/agenda" className="scg-button">Voltar à Agenda</Link></div>;
  }

  function saveNote(event: FormEvent) {
    event.preventDefault();
    if (activity?.opportunityId) addOpportunityNote(activity.opportunityId, note);
    if (activity?.leadId) addLeadNote(activity.leadId, note);
    setNote("");
  }

  function reschedule(event: FormEvent) {
    event.preventDefault();
    try {
      const form = new FormData(event.currentTarget as HTMLFormElement);
      rescheduleActivity(
        activityId,
        String(form.get("date")),
        String(form.get("time")),
        String(form.get("alert")),
      );
      setReopen(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível reagendar.");
    }
  }

  function complete(event: FormEvent) {
    event.preventDefault();
    try {
      const current = activities.find((item) => item.id === activityId);
      if (!current) throw new Error("Atividade não encontrada.");
      if (note.trim()) {
        if (current.opportunityId) addOpportunityNote(current.opportunityId, note);
        if (current.leadId) addLeadNote(current.leadId, note);
      }
      completeActivity({
        activityId,
        nextActivity: current.opportunityId
          ? {
              title: nextTitle,
              type: nextType,
              date: nextDate,
              time: nextTime,
              objective: nextObjective,
              alert: "30 minutos antes",
            }
          : undefined,
      });
      setNote("");
      setCompleteOpen(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível concluir.");
    }
  }

  return (
    <div className="scg-page">
      <header className="scg-page-header">
        <div className="scg-actions">
          <Link href="/agenda" className="scg-button scg-button-ghost"><ArrowLeft size={14} /> Voltar</Link>
          <div>
            <h1 className="scg-page-title">{activity.title}</h1>
            <p className="scg-page-description">{activity.id} · {activity.type} · {activity.status}</p>
          </div>
        </div>
        {activity.status === "Agendada" ? (
          <div className="scg-actions">
            <button type="button" className="scg-button" onClick={() => setReopen(true)}>Reagendar</button>
            <button type="button" className="scg-button scg-button-primary" onClick={() => setCompleteOpen(true)}>
              <CheckCircle2 size={14} /> Concluir atividade
            </button>
          </div>
        ) : null}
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
              <div className="scg-fact"><span>Status</span><strong>{activity.status}</strong></div>
            </div>
            <div className="scg-highlight"><strong>Objetivo</strong><p>{activity.objective}</p></div>
          </section>

          {activity.leadId || activity.opportunityId ? (
            <section className="scg-card scg-card-section">
              <div className="scg-section-heading">
                <div><h2>Anotação no histórico</h2><p>O resultado fica no processo comercial relacionado, não em um histórico paralelo da Atividade.</p></div>
                <NotebookPen size={17} className="scg-muted" />
              </div>
              <form onSubmit={saveNote}>
                <label className="scg-label">Informação do atendimento
                  <textarea className="scg-textarea" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Ex.: cliente pediu retorno após analisar a proposta." />
                </label>
                <div className="scg-form-actions"><button type="submit" className="scg-button scg-button-primary">Salvar no histórico</button></div>
              </form>
            </section>
          ) : null}
        </div>

        <aside className="scg-stack">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Alerta</h2><p>Visível no Meu Dia e na Agenda.</p></div><Bell size={17} className="scg-muted" /></div>
            <span className={activity.alert === "Atrasada" ? "scg-pill scg-pill-rose" : "scg-pill"}>{activity.alert}</span>
            <p className="scg-context-note">Pop-ups serão adicionados em uma versão futura.</p>
          </section>
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Relacionamentos</h2><p>A Atividade pode pertencer a Lead ou Oportunidade.</p></div><UserRound size={17} className="scg-muted" /></div>
            <div className="scg-stack" style={{ gap: 8 }}>
              <Link href={`/pessoas/${activity.personId}`} className="scg-button">Abrir {activity.personName}</Link>
              {activity.leadId ? <Link href={`/leads/${activity.leadId}`} className="scg-button">Abrir {activity.leadId}</Link> : null}
              {activity.opportunityId ? <Link href={`/pipeline/${activity.opportunityId}`} className="scg-button">Abrir {activity.opportunityId}</Link> : null}
            </div>
          </section>
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading"><div><h2>Regra do domínio</h2><p>Sem conflito com Próximo Passo.</p></div><Clock3 size={17} className="scg-muted" /></div>
            <p className="scg-context-note">Agendada é a ação futura. Ao concluir, a própria Atividade passa a compor o histórico. Em Oportunidades abertas, a conclusão exige uma nova Atividade.</p>
          </section>
        </aside>
      </div>

      <Modal open={reopen} onClose={() => setReopen(false)} title="Reagendar atividade" description="Altere a agenda da mesma Atividade, preservando sua identidade.">
        <form className="scg-stack" onSubmit={reschedule}>
          <div className="scg-form-grid">
            <label className="scg-label">Data<input className="scg-input" name="date" type="date" required value={date} onChange={(event) => setDate(event.target.value)} /></label>
            <label className="scg-label">Horário<input className="scg-input" name="time" type="time" required value={time} onChange={(event) => setTime(event.target.value)} /></label>
            <label className="scg-label">Alerta<select className="scg-select" name="alert" value={alert} onChange={(event) => setAlert(event.target.value)}><option>15 minutos antes</option><option>30 minutos antes</option><option>1 hora antes</option><option>Sem alerta</option></select></label>
          </div>
          {error ? <p className="scg-error">{error}</p> : null}
          <div className="scg-form-actions"><button type="button" className="scg-button" onClick={() => setReopen(false)}>Cancelar</button><button type="submit" className="scg-button scg-button-primary">Salvar reagendamento</button></div>
        </form>
      </Modal>

      <Modal open={completeOpen} onClose={() => setCompleteOpen(false)} title="Concluir atividade" description={activity.opportunityId ? "Registre o resultado e agende a próxima ação da Oportunidade." : "Confirme a conclusão desta Atividade."}>
        <form className="scg-stack" onSubmit={complete}>
          {(activity.leadId || activity.opportunityId) ? <label className="scg-label">Anotação do resultado<textarea className="scg-textarea" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Opcional: salvar no histórico do processo." /></label> : null}
          {activity.opportunityId ? (
            <>
              <div className="scg-highlight"><strong>Próxima Atividade obrigatória</strong><p>A Oportunidade continuará com uma ação futura definida.</p></div>
              <div className="scg-form-grid">
                <label className="scg-label">Título<input className="scg-input" required value={nextTitle} onChange={(event) => setNextTitle(event.target.value)} /></label>
                <label className="scg-label">Tipo<select className="scg-select" value={nextType} onChange={(event) => setNextType(event.target.value as ActivityRecord["type"])}>{activityTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label className="scg-label">Data<input className="scg-input" type="date" required value={nextDate} onChange={(event) => setNextDate(event.target.value)} /></label>
                <label className="scg-label">Horário<input className="scg-input" type="time" required value={nextTime} onChange={(event) => setNextTime(event.target.value)} /></label>
              </div>
              <label className="scg-label">Objetivo<textarea className="scg-textarea" required value={nextObjective} onChange={(event) => setNextObjective(event.target.value)} /></label>
            </>
          ) : null}
          {error ? <p className="scg-error">{error}</p> : null}
          <div className="scg-form-actions"><button type="button" className="scg-button" onClick={() => setCompleteOpen(false)}>Cancelar</button><button type="submit" className="scg-button scg-button-primary"><CheckCircle2 size={14} /> Concluir</button></div>
        </form>
      </Modal>
    </div>
  );
}
