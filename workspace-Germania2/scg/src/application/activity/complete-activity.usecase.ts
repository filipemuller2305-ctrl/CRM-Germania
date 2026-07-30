import { z } from "zod";
import { Activity } from "@/domain/entities/activity.entity";
import {
  ActivityCompletedEvent,
  ActivityScheduledEvent,
  type DomainEvent,
} from "@/domain/events";
import { ActivityType } from "@/domain/types";
import { eventBus } from "@/infrastructure/events/event-bus";
import type { TransactionManager } from "../ports";

export const completeActivitySchema = z.object({
  activityId: z.number().int().positive(),
  scheduleNextActivity: z
    .object({
      enabled: z.boolean().default(true),
      type: z.nativeEnum(ActivityType).optional().default(ActivityType.TAREFA),
      description: z.string().min(3).optional(),
      scheduledDate: z.string().optional(),
      scheduledTime: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
      objective: z.string().optional().nullable(),
    })
    .optional()
    .default({ enabled: true, type: ActivityType.TAREFA }),
});

export type CompleteActivityInput = z.infer<typeof completeActivitySchema>;

export interface CompleteActivityResult {
  success: boolean;
  nextActivityId?: number;
  error?: string;
  errorCode?:
    | "VALIDATION"
    | "NOT_FOUND"
    | "REQUIRES_NEW_ACTIVITY"
    | "INTERNAL";
}

export class CompleteActivityUseCase {
  constructor(private readonly transaction: TransactionManager) {}

  async execute(
    input: CompleteActivityInput,
    actorId: number | null
  ): Promise<CompleteActivityResult> {
    const parsed = completeActivitySchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((issue) => issue.message).join("; "),
        errorCode: "VALIDATION",
      };
    }

    try {
      const result = await this.transaction.run(async (repositories) => {
        const current = await repositories.activity.findById(
          parsed.data.activityId
        );
        if (!current) {
          throw new CompleteActivityError(
            "NOT_FOUND",
            "Atividade nao encontrada"
          );
        }
        if (!current.isScheduled) {
          throw new CompleteActivityError(
            "VALIDATION",
            "Apenas atividades agendadas podem ser concluidas"
          );
        }

        const opportunity = current.opportunityId
          ? await repositories.opportunity.findById(current.opportunityId)
          : null;
        if (current.opportunityId && !opportunity) {
          throw new CompleteActivityError(
            "NOT_FOUND",
            "Oportunidade vinculada nao encontrada"
          );
        }

        const next = parsed.data.scheduleNextActivity;
        if (
          opportunity?.isOpen &&
          (!next.enabled || !next.description || !next.scheduledDate)
        ) {
          throw new CompleteActivityError(
            "REQUIRES_NEW_ACTIVITY",
            "INV-02: a Oportunidade continua aberta e exige uma nova Atividade agendada"
          );
        }

        current.complete();
        await repositories.activity.update(current);
        await repositories.timeline.add({
          personId: current.personId,
          opportunityId: current.opportunityId,
          leadId: current.leadId,
          actorId,
          type: "activity_completed",
          title: "Atividade concluida",
          description: current.description,
        });

        let nextActivity: Activity | null = null;
        if (
          opportunity?.isOpen &&
          next.enabled &&
          next.description &&
          next.scheduledDate
        ) {
          nextActivity = await repositories.activity.create(
            Activity.schedule({
              personId: current.personId,
              opportunityId: opportunity.id,
              ownerId: current.ownerId ?? actorId,
              type: next.type,
              description: next.description,
              scheduledDate: next.scheduledDate,
              scheduledTime: next.scheduledTime,
              objective: next.objective,
            })
          );
          await repositories.timeline.add({
            personId: current.personId,
            opportunityId: opportunity.id,
            actorId,
            type: "activity_scheduled",
            title: "Nova atividade agendada",
            description: nextActivity.description,
            metadata: { previousActivityId: current.id },
          });
        }
        return { current, nextActivity };
      });

      const events: DomainEvent[] = [
        new ActivityCompletedEvent(
          result.current.id,
          result.current.opportunityId,
          result.current.personId,
          actorId
        ),
      ];
      if (result.nextActivity) {
        events.push(
          new ActivityScheduledEvent(
            result.nextActivity.id,
            result.nextActivity.opportunityId,
            result.nextActivity.personId,
            result.nextActivity.scheduledDate!,
            result.nextActivity.description!,
            actorId
          )
        );
      }
      await eventBus.emitAll(events);

      return {
        success: true,
        nextActivityId: result.nextActivity?.id,
      };
    } catch (error) {
      if (error instanceof CompleteActivityError) {
        return {
          success: false,
          error: error.message,
          errorCode: error.code,
        };
      }
      if (error instanceof Error && error.name === "ActivityValidationError") {
        return {
          success: false,
          error: error.message,
          errorCode: "VALIDATION",
        };
      }
      return {
        success: false,
        error: "Erro interno ao concluir atividade",
        errorCode: "INTERNAL",
      };
    }
  }
}

class CompleteActivityError extends Error {
  constructor(
    readonly code:
      | "VALIDATION"
      | "NOT_FOUND"
      | "REQUIRES_NEW_ACTIVITY",
    message: string
  ) {
    super(message);
  }
}
