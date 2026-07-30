"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import {
  activities as demoActivities,
  leads as demoLeads,
  opportunities as demoOpportunities,
  people as demoPeople,
  type ActivityRecord,
  type LeadRecord,
  type LeadStatus,
  type OpportunityRecord,
  type OpportunityStage,
  type PersonRecord,
} from "@/data/scg-data";
import { scgReducer, type ScgState } from "@/data/scg-store-core";

const STORAGE_KEY = "scg-germania-presentation-v1";

type CreateLeadInput = {
  personId?: string;
  name?: string;
  email?: string;
  phone?: string;
  product: string;
  source: string;
  channel: string;
  campaign: string;
  owner: string;
};

type FirstActivityInput = {
  title: string;
  type: ActivityRecord["type"];
  date: string;
  time: string;
  objective: string;
  alert?: string;
};

type CreateOpportunityInput = {
  personId: string;
  product: string;
  owner: string;
  value: number;
  creationSource: string;
  stage?: OpportunityStage;
  firstActivity: FirstActivityInput;
};

type ConvertLeadInput = {
  leadId: string;
  owner: string;
  value: number;
  firstActivity: FirstActivityInput;
};

type CreateActivityInput = FirstActivityInput & {
  personId: string;
  leadId?: string;
  opportunityId?: string;
  owner: string;
};

type CompleteActivityInput = {
  activityId: string;
  nextActivity?: FirstActivityInput;
};

type ScgStoreValue = ScgState & {
  ready: boolean;
  createLead(input: CreateLeadInput): string;
  moveLead(id: string, status: LeadStatus): void;
  addLeadNote(id: string, note: string): void;
  convertLead(input: ConvertLeadInput): { opportunityId: string; activityId: string };
  createOpportunity(input: CreateOpportunityInput): { opportunityId: string; activityId: string };
  moveOpportunity(id: string, stage: OpportunityStage): void;
  addOpportunityNote(id: string, note: string): void;
  createActivity(input: CreateActivityInput): string;
  completeActivity(input: CompleteActivityInput): { nextActivityId?: string };
  rescheduleActivity(id: string, date: string, time: string, alert: string): void;
  addPersonProfileItem(id: string, category: string, value: string): void;
  resetPresentation(): void;
};

const ScgStoreContext = createContext<ScgStoreValue | null>(null);

function cloneInitialState(): ScgState {
  return JSON.parse(
    JSON.stringify({
      version: 1,
      people: demoPeople,
      leads: demoLeads,
      opportunities: demoOpportunities,
      activities: demoActivities,
    }),
  ) as ScgState;
}

function isScgState(value: unknown): value is ScgState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<ScgState>;
  return (
    candidate.version === 1 &&
    Array.isArray(candidate.people) &&
    Array.isArray(candidate.leads) &&
    Array.isArray(candidate.opportunities) &&
    Array.isArray(candidate.activities)
  );
}

function nextId(prefix: string, records: Array<{ id: string }>): string {
  const greatest = records.reduce((current, item) => {
    const numeric = Number(item.id.replace(/\D/g, ""));
    return Number.isFinite(numeric) ? Math.max(current, numeric) : current;
  }, 0);
  return `${prefix}-${String(greatest + 1).padStart(3, "0")}`;
}

function personIdFromName(name: string, people: PersonRecord[]): string {
  const base =
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "pessoa";
  let id = base;
  let suffix = 2;
  while (people.some((person) => person.id === id)) {
    id = `${base}-${suffix++}`;
  }
  return id;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function dateLabel(value: string): string {
  const today = new Date();
  const selected = new Date(`${value}T12:00:00`);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (selected.toDateString() === today.toDateString()) return "Hoje";
  if (selected.toDateString() === tomorrow.toDateString()) return "Amanhã";
  return selected.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

function formattedNow(): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());
}

export function ScgStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(scgReducer, undefined, cloneInitialState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (isScgState(parsed)) dispatch({ type: "reset", state: parsed });
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setReady(true);
    }
  }, []);

  useLayoutEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  const value = useMemo<ScgStoreValue>(() => {
    function createLead(input: CreateLeadInput): string {
      let person = input.personId
        ? state.people.find((item) => item.id === input.personId)
        : undefined;
      let createdPerson: PersonRecord | undefined;

      if (!person) {
        const name = input.name?.trim();
        if (!name) throw new Error("Informe o nome da Pessoa.");
        const id = personIdFromName(name, state.people);
        createdPerson = {
          id,
          initials: initials(name),
          name,
          email: input.email?.trim() || "E-mail não informado",
          phone: input.phone?.trim() || "Telefone não informado",
          type: "Pessoa física",
          owner: input.owner,
          since: "Novo relacionamento",
          preferredContact: input.channel,
          important: "Novo relacionamento em qualificação.",
          products: [],
          profile: [],
        };
        person = createdPerson;
      }

      const id = nextId("LG", state.leads);
      const lead: LeadRecord = {
        id,
        personId: person.id,
        personName: person.name,
        product: input.product,
        status: "Novo",
        source: input.source,
        channel: input.channel,
        campaign: input.campaign.trim() || "Sem campanha",
        owner: input.owner,
        createdAt: "Agora",
        lastContact: "sem contato",
        notes: [],
      };
      dispatch({ type: "lead/create", lead, person: createdPerson });
      return id;
    }

    function createActivityRecord(
      id: string,
      input: CreateActivityInput,
    ): ActivityRecord {
      const person = state.people.find((item) => item.id === input.personId);
      if (!person) throw new Error("Pessoa não encontrada.");
      if (input.leadId && input.opportunityId) {
        throw new Error("A Atividade não pode pertencer simultaneamente a Lead e Oportunidade.");
      }
      return {
        id,
        personId: input.personId,
        personName: person.name,
        opportunityId: input.opportunityId,
        leadId: input.leadId,
        title: input.title.trim(),
        type: input.type,
        status: "Agendada",
        owner: input.owner,
        date: input.date,
        dateLabel: dateLabel(input.date),
        time: input.time,
        alert: input.alert ?? "30 minutos antes",
        objective: input.objective.trim(),
      };
    }

    return {
      ...state,
      ready,
      createLead,
      moveLead(id, status) {
        dispatch({ type: "lead/move", id, status });
      },
      addLeadNote(id, note) {
        const value = note.trim();
        if (value) dispatch({ type: "lead/note", id, note: value });
      },
      convertLead(input) {
        const lead = state.leads.find((item) => item.id === input.leadId);
        if (!lead || ["Convertido", "Descartado", "Arquivado"].includes(lead.status)) {
          throw new Error("Este Lead não pode ser convertido.");
        }
        const opportunityId = nextId("OP", state.opportunities);
        const activityId = nextId("AT", state.activities);
        const opportunity: OpportunityRecord = {
          id: opportunityId,
          personId: lead.personId,
          personName: lead.personName,
          product: lead.product,
          stage: "Diagnóstico",
          owner: input.owner,
          value: input.value,
          createdAt: formattedNow(),
          sourceLeadId: lead.id,
          creationSource: "Lead convertido",
          activityId,
          notes: [...lead.notes],
        };
        const activity = createActivityRecord(activityId, {
          ...input.firstActivity,
          personId: lead.personId,
          opportunityId,
          owner: input.owner,
        });
        dispatch({ type: "lead/convert", leadId: lead.id, opportunity, activity });
        return { opportunityId, activityId };
      },
      createOpportunity(input) {
        const person = state.people.find((item) => item.id === input.personId);
        if (!person) throw new Error("Pessoa não encontrada.");
        const opportunityId = nextId("OP", state.opportunities);
        const activityId = nextId("AT", state.activities);
        const opportunity: OpportunityRecord = {
          id: opportunityId,
          personId: person.id,
          personName: person.name,
          product: input.product,
          stage: input.stage ?? "Diagnóstico",
          owner: input.owner,
          value: input.value,
          createdAt: formattedNow(),
          creationSource: input.creationSource,
          activityId,
          notes: [],
        };
        const activity = createActivityRecord(activityId, {
          ...input.firstActivity,
          personId: person.id,
          opportunityId,
          owner: input.owner,
        });
        dispatch({ type: "opportunity/create", opportunity, activity });
        return { opportunityId, activityId };
      },
      moveOpportunity(id, stage) {
        dispatch({ type: "opportunity/move", id, stage });
      },
      addOpportunityNote(id, note) {
        const value = note.trim();
        if (value) dispatch({ type: "opportunity/note", id, note: value });
      },
      createActivity(input) {
        const id = nextId("AT", state.activities);
        dispatch({
          type: "activity/create",
          activity: createActivityRecord(id, input),
        });
        return id;
      },
      completeActivity(input) {
        const current = state.activities.find(
          (activity) => activity.id === input.activityId,
        );
        if (!current || current.status !== "Agendada") {
          throw new Error("Apenas Atividades agendadas podem ser concluídas.");
        }
        if (current.opportunityId && !input.nextActivity) {
          throw new Error("A Oportunidade aberta exige uma nova Atividade agendada.");
        }
        const nextActivity = input.nextActivity
          ? createActivityRecord(nextId("AT", state.activities), {
              ...input.nextActivity,
              personId: current.personId,
              opportunityId: current.opportunityId,
              leadId: current.leadId,
              owner: current.owner,
            })
          : undefined;
        dispatch({
          type: "activity/complete",
          id: input.activityId,
          nextActivity,
        });
        return { nextActivityId: nextActivity?.id };
      },
      rescheduleActivity(id, date, time, alert) {
        const current = state.activities.find((activity) => activity.id === id);
        if (!current || current.status !== "Agendada") {
          throw new Error("Apenas Atividades agendadas podem ser reagendadas.");
        }
        dispatch({
          type: "activity/reschedule",
          id,
          date,
          dateLabel: dateLabel(date),
          time,
          alert,
        });
      },
      addPersonProfileItem(id, category, profileValue) {
        const normalized = profileValue.trim();
        if (normalized) {
          dispatch({
            type: "person/profile-add",
            id,
            category,
            value: normalized,
          });
        }
      },
      resetPresentation() {
        dispatch({ type: "reset", state: cloneInitialState() });
      },
    };
  }, [ready, state]);

  return <ScgStoreContext.Provider value={value}>{children}</ScgStoreContext.Provider>;
}

export function useScgStore(): ScgStoreValue {
  const context = useContext(ScgStoreContext);
  if (!context) throw new Error("useScgStore deve ser usado dentro de ScgStoreProvider.");
  return context;
}
