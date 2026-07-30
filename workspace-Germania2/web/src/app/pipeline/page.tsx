"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useMemo, useState } from "react";
import { Modal } from "@/components/modal";
import { PageHeader } from "@/components/page-header";
import type { ActivityRecord, OpportunityStage } from "@/data/scg-data";
import { useScgStore } from "@/data/scg-store";

const stages: OpportunityStage[] = ["Diagnóstico", "Cotação", "Proposta enviada", "Negociação"];
const activityTypes: ActivityRecord["type"][] = ["Ligação", "WhatsApp", "E-mail", "Reunião", "Videochamada"];

function currency(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
}

export default function PipelinePage() {
  const router = useRouter();
  const { people, opportunities, activities, createOpportunity, moveOpportunity } = useScgStore();
  const [dragId, setDragId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [personId, setPersonId] = useState(people[0]?.id ?? "");
  const [product, setProduct] = useState("Seguro Auto");
  const [owner, setOwner] = useState("Mariana");
  const [value, setValue] = useState("0");
  const [creationSource, setCreationSource] = useState("Demanda espontânea");
  const [activityTitle, setActivityTitle] = useState("Realizar diagnóstico");
  const [activityType, setActivityType] = useState<ActivityRecord["type"]>("Ligação");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("09:00");
  const [objective, setObjective] = useState("Entender prioridades e informações necessárias para a cotação.");
  const [error, setError] = useState("");
  const columns = useMemo(
    () => stages.map((stage) => ({ stage, items: opportunities.filter((item) => item.stage === stage) })),
    [opportunities],
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const result = createOpportunity({
        personId,
        product,
        owner,
        value: Number(value),
        creationSource,
        firstActivity: {
          title: activityTitle,
          type: activityType,
          date,
          time,
          objective,
          alert: "30 minutos antes",
        },
      });
      setModalOpen(false);
      router.push(`/pipeline/${result.opportunityId}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível criar a Oportunidade.");
    }
  }

  return (
    <div className="scg-page">
      <PageHeader
        title="Pipeline"
        description="Oportunidades em andamento, organizadas por etapa comercial."
        actions={
          <button type="button" className="scg-button scg-button-primary" onClick={() => setModalOpen(true)}>
            <Plus size={14} /> Nova oportunidade
          </button>
        }
      />

      <div className="scg-kanban">
        {columns.map(({ stage, items }) => (
          <section
            key={stage}
            className="scg-kanban-column"
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => {
              if (dragId) moveOpportunity(dragId, stage);
              setDragId(null);
            }}
          >
            <div className="scg-kanban-heading">
              <h2>{stage}</h2>
              <span className="scg-pill">{items.length}</span>
            </div>
            <div className="scg-kanban-list">
              {items.map((opportunity) => {
                const activity = activities.find((item) => item.id === opportunity.activityId && item.status === "Agendada");
                return (
                  <button
                    type="button"
                    key={opportunity.id}
                    draggable
                    onDragStart={() => setDragId(opportunity.id)}
                    onClick={() => router.push(`/pipeline/${opportunity.id}`)}
                    className="scg-card scg-kanban-card"
                    style={{ width: "100%", textAlign: "left", cursor: "grab" }}
                  >
                    <div className="scg-card-top">
                      <strong>{opportunity.personName}</strong>
                      <span className="scg-muted" style={{ fontSize: 10 }}>{opportunity.id}</span>
                    </div>
                    <div className="scg-card-detail">
                      <span>{opportunity.product}</span>
                      <span>{opportunity.creationSource}</span>
                    </div>
                    <div className="scg-card-bottom">
                      <strong style={{ fontSize: 12 }}>{currency(opportunity.value)}</strong>
                      <span className="scg-muted" style={{ fontSize: 11 }}>{opportunity.owner}</span>
                    </div>
                    {activity ? <span className="scg-pill scg-pill-blue">{activity.dateLabel}, {activity.time}</span> : <span className="scg-pill scg-pill-amber">Sem atividade futura</span>}
                  </button>
                );
              })}
              {items.length === 0 ? <div className="scg-empty">Arraste uma oportunidade para esta etapa.</div> : null}
            </div>
          </section>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nova oportunidade" description="Toda Oportunidade direta nasce com uma primeira Atividade agendada.">
        <form className="scg-stack" onSubmit={submit}>
          <div className="scg-form-grid">
            <label className="scg-label">Pessoa<select className="scg-select" required value={personId} onChange={(event) => setPersonId(event.target.value)}>{people.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select></label>
            <label className="scg-label">Produto<input className="scg-input" required value={product} onChange={(event) => setProduct(event.target.value)} /></label>
            <label className="scg-label">Responsável<input className="scg-input" required value={owner} onChange={(event) => setOwner(event.target.value)} /></label>
            <label className="scg-label">Valor estimado<input className="scg-input" type="number" min="0" required value={value} onChange={(event) => setValue(event.target.value)} /></label>
            <label className="scg-label">Origem da criação<select className="scg-select" value={creationSource} onChange={(event) => setCreationSource(event.target.value)}><option>Demanda espontânea</option><option>Renovação</option><option>Cross Selling</option><option>Indicação interna</option><option>Prospecção ativa</option><option>Criação manual</option></select></label>
          </div>
          <div className="scg-highlight"><strong>Primeira Atividade</strong><p>Ela será o planejamento inicial desta Oportunidade.</p></div>
          <div className="scg-form-grid">
            <label className="scg-label">Título<input className="scg-input" required value={activityTitle} onChange={(event) => setActivityTitle(event.target.value)} /></label>
            <label className="scg-label">Tipo<select className="scg-select" value={activityType} onChange={(event) => setActivityType(event.target.value as ActivityRecord["type"])}>{activityTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="scg-label">Data<input className="scg-input" type="date" required value={date} onChange={(event) => setDate(event.target.value)} /></label>
            <label className="scg-label">Horário<input className="scg-input" type="time" required value={time} onChange={(event) => setTime(event.target.value)} /></label>
          </div>
          <label className="scg-label">Objetivo<textarea className="scg-textarea" required value={objective} onChange={(event) => setObjective(event.target.value)} /></label>
          {error ? <p className="scg-error">{error}</p> : null}
          <div className="scg-form-actions">
            <button type="button" className="scg-button" onClick={() => setModalOpen(false)}>Cancelar</button>
            <button type="submit" className="scg-button scg-button-primary"><Plus size={14} /> Criar oportunidade</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
