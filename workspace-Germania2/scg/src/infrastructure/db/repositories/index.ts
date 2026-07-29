// ═══════════════════════════════════════════════════════════════════════════
// Repository Factory (Dependency Injection)
// Centraliza a criação de repositórios e fornece acesso facilitado.
// ═══════════════════════════════════════════════════════════════════════════

import { DrizzlePersonRepository } from "./person.repository";
import { DrizzleLeadRepository } from "./lead.repository";
import { DrizzleOpportunityRepository } from "./opportunity.repository";
import { DrizzleNextStepRepository } from "./next-step.repository";
import { DrizzleActivityRepository } from "./activity.repository";
import { DrizzlePersonProductRepository } from "./person-product.repository";
import { DrizzleCustomerSuccessRepository } from "./customer-success.repository";
import { DrizzleTimelineRepository } from "./timeline.repository";
import { DrizzleCrossSellRepository } from "./cross-sell.repository";
import { DrizzlePipelineRepository } from "./pipeline.repository";
import { DrizzleUserRepository } from "./user.repository";
import { DrizzleScheduledCommercialReturnRepository } from "./scheduled-commercial-return.repository";
import { db, type Database } from "../index";
import type {
  PersonRepository,
  LeadRepository,
  OpportunityRepository,
  NextStepRepository,
  ActivityRepository,
  PersonProductRepository,
  CustomerSuccessRepository,
  TimelineRepository,
  CrossSellRepository,
  PipelineRepository,
  UserRepository,
  ScheduledCommercialReturnRepository,
} from "@/application/ports";

// ─── REPOSITORIES INTERFACE ──────────────────────────────────────────────────

export interface Repositories {
  person: PersonRepository;
  lead: LeadRepository;
  opportunity: OpportunityRepository;
  nextStep: NextStepRepository;
  activity: ActivityRepository;
  personProduct: PersonProductRepository;
  customerSuccess: CustomerSuccessRepository;
  timeline: TimelineRepository;
  crossSell: CrossSellRepository;
  pipeline: PipelineRepository;
  user: UserRepository;
  scheduledCommercialReturn: ScheduledCommercialReturnRepository;
}

// ─── SINGLETON INSTANCES ─────────────────────────────────────────────────────
// Repositórios são stateless — uma instância por processo é suficiente.

let _instance: Repositories | null = null;

export function createRepositories(database: Database = db): Repositories {
  return {
    person: new DrizzlePersonRepository(database),
    lead: new DrizzleLeadRepository(database),
    opportunity: new DrizzleOpportunityRepository(database),
    nextStep: new DrizzleNextStepRepository(database),
    activity: new DrizzleActivityRepository(database),
    personProduct: new DrizzlePersonProductRepository(database),
    customerSuccess: new DrizzleCustomerSuccessRepository(database),
    timeline: new DrizzleTimelineRepository(database),
    crossSell: new DrizzleCrossSellRepository(database),
    pipeline: new DrizzlePipelineRepository(database),
    user: new DrizzleUserRepository(database),
    scheduledCommercialReturn:
      new DrizzleScheduledCommercialReturnRepository(database),
  };
}

/**
 * Retorna a instância singleton de todos os repositórios.
 * Uso: `const repos = getRepositories();`
 */
export function getRepositories(): Repositories {
  if (!_instance) {
    _instance = createRepositories();
  }
  return _instance;
}

// ─── INDIVIDUAL EXPORTS ──────────────────────────────────────────────────────

export {
  DrizzlePersonRepository,
  DrizzleLeadRepository,
  DrizzleOpportunityRepository,
  DrizzleNextStepRepository,
  DrizzleActivityRepository,
  DrizzlePersonProductRepository,
  DrizzleCustomerSuccessRepository,
  DrizzleTimelineRepository,
  DrizzleCrossSellRepository,
  DrizzlePipelineRepository,
  DrizzleUserRepository,
  DrizzleScheduledCommercialReturnRepository,
};
