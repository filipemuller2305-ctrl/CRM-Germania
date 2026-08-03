import type {
  ActivityRecord,
  LeadRecord,
  LeadStatus,
  OpportunityRecord,
  OpportunityStage,
  PersonRecord,
} from "@/data/scg-data";

export type ScgState = {
  version: 1;
  people: PersonRecord[];
  leads: LeadRecord[];
  opportunities: OpportunityRecord[];
  activities: ActivityRecord[];
};

export type ScgAction =
  | { type: "lead/create"; lead: LeadRecord; person?: PersonRecord }
  | { type: "lead/move"; id: string; status: LeadStatus }
  | { type: "lead/note"; id: string; note: string }
  | {
      type: "lead/convert";
      leadId: string;
      opportunity: OpportunityRecord;
      activity: ActivityRecord;
    }
  | { type: "opportunity/create"; opportunity: OpportunityRecord; activity: ActivityRecord }
  | { type: "opportunity/move"; id: string; stage: OpportunityStage }
  | { type: "opportunity/note"; id: string; note: string }
  | { type: "activity/create"; activity: ActivityRecord }
  | {
      type: "activity/complete";
      id: string;
      nextActivity?: ActivityRecord;
    }
  | {
      type: "activity/reschedule";
      id: string;
      date: string;
      dateLabel: string;
      time: string;
      alert: string;
    }
  | {
      type: "person/profile-add";
      id: string;
      category: string;
      value: string;
    }
  | { type: "reset"; state: ScgState };

export function scgReducer(state: ScgState, action: ScgAction): ScgState {
  switch (action.type) {
    case "lead/create":
      return {
        ...state,
        people: action.person ? [...state.people, action.person] : state.people,
        leads: [...state.leads, action.lead],
      };
    case "lead/move":
      return {
        ...state,
        leads: state.leads.map((lead) =>
          lead.id === action.id ? { ...lead, status: action.status } : lead,
        ),
      };
    case "lead/note":
      return {
        ...state,
        leads: state.leads.map((lead) =>
          lead.id === action.id
            ? { ...lead, notes: [action.note, ...lead.notes] }
            : lead,
        ),
      };
    case "lead/convert":
      return {
        ...state,
        leads: state.leads.map((lead) =>
          lead.id === action.leadId
            ? { ...lead, status: "Convertido" }
            : lead,
        ),
        opportunities: [...state.opportunities, action.opportunity],
        activities: [...state.activities, action.activity],
      };
    case "opportunity/create":
      return {
        ...state,
        opportunities: [...state.opportunities, action.opportunity],
        activities: [...state.activities, action.activity],
      };
    case "opportunity/move":
      return {
        ...state,
        opportunities: state.opportunities.map((opportunity) =>
          opportunity.id === action.id
            ? { ...opportunity, stage: action.stage }
            : opportunity,
        ),
      };
    case "opportunity/note":
      return {
        ...state,
        opportunities: state.opportunities.map((opportunity) =>
          opportunity.id === action.id
            ? { ...opportunity, notes: [action.note, ...opportunity.notes] }
            : opportunity,
        ),
      };
    case "activity/create":
      return {
        ...state,
        activities: [...state.activities, action.activity],
        opportunities: action.activity.opportunityId
          ? state.opportunities.map((opportunity) =>
              opportunity.id === action.activity.opportunityId
                ? { ...opportunity, activityId: action.activity.id }
                : opportunity,
            )
          : state.opportunities,
      };
    case "activity/complete":
      return {
        ...state,
        activities: [
          ...state.activities.map((activity) =>
            activity.id === action.id
              ? { ...activity, status: "Concluída" as const, alert: "Sem alerta" }
              : activity,
          ),
          ...(action.nextActivity ? [action.nextActivity] : []),
        ],
        opportunities: action.nextActivity?.opportunityId
          ? state.opportunities.map((opportunity) =>
              opportunity.id === action.nextActivity!.opportunityId
                ? { ...opportunity, activityId: action.nextActivity!.id }
                : opportunity,
            )
          : state.opportunities,
      };
    case "activity/reschedule":
      return {
        ...state,
        activities: state.activities.map((activity) =>
          activity.id === action.id
            ? {
                ...activity,
                status: "Agendada",
                date: action.date,
                dateLabel: action.dateLabel,
                time: action.time,
                alert: action.alert,
              }
            : activity,
        ),
      };
    case "person/profile-add":
      return {
        ...state,
        people: state.people.map((person) =>
          person.id === action.id
            ? {
                ...person,
                profile: [
                  ...person.profile,
                  { category: action.category, value: action.value },
                ],
              }
            : person,
        ),
      };
    case "reset":
      return action.state;
    default:
      return state;
  }
}
