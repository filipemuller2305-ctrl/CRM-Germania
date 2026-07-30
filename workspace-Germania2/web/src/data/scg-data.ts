/**
 * Porta de leitura da interface.
 *
 * A versão de apresentação usa dados demonstrativos. A troca por uma API real
 * deve acontecer neste limite, preservando as páginas e os componentes.
 */
export {
  activities,
  dashboardRecords,
  leads,
  opportunities,
  people,
} from "@/lib/demo-data";

export type {
  ActivityRecord,
  ActivityStatus,
  LeadRecord,
  LeadStatus,
  OpportunityRecord,
  OpportunityStage,
  PersonRecord,
} from "@/lib/demo-data";

export const dataMode = process.env.NEXT_PUBLIC_DATA_MODE ?? "demo";
