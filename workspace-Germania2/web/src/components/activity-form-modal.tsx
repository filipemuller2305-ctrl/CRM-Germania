"use client";

import { CalendarPlus } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { Modal } from "@/components/modal";
import type { ActivityRecord } from "@/data/scg-data";
import { useScgStore } from "@/data/scg-store";

const activityTypes: ActivityRecord["type"][] = [
  "Ligação",
  "WhatsApp",
  "E-mail",
  "Reunião",
  "Videochamada",
];

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function ActivityFormModal({
  open,
  onClose,
  defaultPersonId,
  defaultLeadId,
  defaultOpportunityId,
  onCreated,
}: {
  open: boolean;
  onClose(): void;
  defaultPersonId?: string;
  defaultLeadId?: string;
  defaultOpportunityId?: string;
  onCreated?(id: string): void;
}) {
  const { people, leads, opportunities, createActivity } = useScgStore();
  const defaultContext = defaultOpportunityId
    ? `opportunity:${defaultOpportunityId}`
    : defaultLeadId
      ? `lead:${defaultLeadId}`
      : "person";
  const [personId, setPersonId] = useState(defaultPersonId ?? people[0]?.id ?? "");
  const [context, setContext] = useState(defaultContext);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ActivityRecord["type"]>("Ligação");
  const [owner, setOwner] = useState("Mariana");
  const [date, setDate] = useState(today());
  const [time, setTime] = useState("09:00");
  const [alert, setAlert] = useState("30 minutos antes");
  const [objective, setObjective] = useState("");
  const [error, setError] = useState("");

  const contextOptions = useMemo(
    () => [
      ...leads
        .filter((lead) => lead.personId === personId && lead.status !== "Convertido")
        .map((lead) => ({ value: `lead:${lead.id}`, label: `${lead.id} · Lead de ${lead.product}` })),
      ...opportunities
        .filter((opportunity) => opportunity.personId === personId)
        .map((opportunity) => ({
          value: `opportunity:${opportunity.id}`,
          label: `${opportunity.id} · ${opportunity.product}`,
        })),
    ],
    [leads, opportunities, personId],
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const [kind, relatedId] = context.split(":");
      const id = createActivity({
        personId,
        leadId: kind === "lead" ? relatedId : undefined,
        opportunityId: kind === "opportunity" ? relatedId : undefined,
        title,
        type,
        owner,
        date,
        time,
        alert,
        objective,
      });
      onCreated?.(id);
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível criar a Atividade.");
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nova atividade"
      description="Agende a próxima ação sem criar um conceito separado de Próximo Passo."
    >
      <form onSubmit={submit} className="scg-stack">
        <div className="scg-form-grid">
          <label className="scg-label">
            Pessoa
            <select
              className="scg-select"
              value={personId}
              disabled={Boolean(defaultPersonId)}
              onChange={(event) => {
                setPersonId(event.target.value);
                setContext("person");
              }}
            >
              {people.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
            </select>
          </label>
          <label className="scg-label">
            Relacionar a
            <select
              className="scg-select"
              value={context}
              disabled={Boolean(defaultLeadId || defaultOpportunityId)}
              onChange={(event) => setContext(event.target.value)}
            >
              <option value="person">Somente à Pessoa</option>
              {contextOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <label className="scg-label">
            Título
            <input className="scg-input" required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ex.: retornar cotação" />
          </label>
          <label className="scg-label">
            Tipo
            <select className="scg-select" value={type} onChange={(event) => setType(event.target.value as ActivityRecord["type"])}>
              {activityTypes.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="scg-label">
            Data
            <input className="scg-input" type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label className="scg-label">
            Horário
            <input className="scg-input" type="time" required value={time} onChange={(event) => setTime(event.target.value)} />
          </label>
          <label className="scg-label">
            Responsável
            <input className="scg-input" required value={owner} onChange={(event) => setOwner(event.target.value)} />
          </label>
          <label className="scg-label">
            Alerta
            <select className="scg-select" value={alert} onChange={(event) => setAlert(event.target.value)}>
              <option>15 minutos antes</option>
              <option>30 minutos antes</option>
              <option>1 hora antes</option>
              <option>Sem alerta</option>
            </select>
          </label>
        </div>
        <label className="scg-label">
          Objetivo
          <textarea className="scg-textarea" required value={objective} onChange={(event) => setObjective(event.target.value)} placeholder="O que deve ser resolvido nesta ação?" />
        </label>
        {error ? <p className="scg-error">{error}</p> : null}
        <div className="scg-form-actions">
          <button type="button" className="scg-button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="scg-button scg-button-primary"><CalendarPlus size={14} /> Criar atividade</button>
        </div>
      </form>
    </Modal>
  );
}
