import type { ActivityRepository } from "@/application/ports";
import { ActivityOverdueEvent } from "@/domain/events";
import { eventBus } from "@/infrastructure/events/event-bus";

export interface OverdueDetectorResult {
  overdueCount: number;
  notifiedCount: number;
}

export class OverdueDetectorCron {
  constructor(private readonly activityRepo: ActivityRepository) {}

  /**
   * Atividades continuam agendadas quando atrasam. O atraso e derivado da data,
   * e este processo apenas emite alertas para dashboard e automacoes.
   */
  async execute(): Promise<OverdueDetectorResult> {
    const overdueActivities = await this.activityRepo.findOverdue();
    let notifiedCount = 0;

    for (const activity of overdueActivities) {
      try {
        await eventBus.emit(
          new ActivityOverdueEvent(
            activity.id,
            activity.opportunityId,
            activity.personId,
            activity.ownerId,
            activity.scheduledDate!
          )
        );
        notifiedCount++;
      } catch (error) {
        console.error(
          `[OverdueDetector] Erro ao notificar atividade ${activity.id}:`,
          error instanceof Error ? error.message : error
        );
      }
    }

    return {
      overdueCount: overdueActivities.length,
      notifiedCount,
    };
  }
}
