import { z } from "zod";
import { Activity } from "@/domain/entities/activity.entity";
import {
  ActivityRegisteredEvent,
  ActivityScheduledEvent,
  type DomainEvent,
} from "@/domain/events";
import { ActivityType } from "@/domain/types";
import { eventBus } from "@/infrastructure/events/event-bus";
import type { TransactionManager } from "../ports";

export const registerActivitySchema = z
  .object({
    personId: z.number().int().positive(),
    leadId: z.number().int().positive().optional().nullable(),
    opportunityId: z.number().int().positive().optional().nullable(),
    type: z.nativeEnum(ActivityType),
    description: z.string().max(5000).optional().nullable(),
    scheduleNextActivity: z
      .object({
        enabled: z.boolean().default(false),
        type: z.nativeEnum(ActivityType).optional().default(ActivityType.TAREFA),
        description: z.string().min(3).optional(),
        scheduledDate: z.string().optional(),
        scheduledTime: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
        objective: z.string().optional().nullable(),
      })
      .optional()
      .default({ enabled: false, type: ActivityType.TAREFA }),
  })
  .superRefine((data, context) => {
    if (data.leadId && data.opportunityId) {
      context.addIssue({
        code: "custom",
        path: ["leadId"],
        message: "Informe Lead ou Oportunidade, nunca ambos",
      });
    }
    if (
      data.scheduleNextActivity.enabled &&
      (!data.opportunityId ||
        !data.scheduleNextActivity.description ||
        !data.scheduleNextActivity.scheduledDate)
    ) {
      context.addIssue({
        code: "custom",
        path: ["scheduleNextActivity"],
        message: "Nova atividade exige Oportunidade, descricao e data",
      });
    }
  });

export type RegisterActivityInput = z.infer<typeof registerActivitySchema>;

export interface RegisterActivityResult {
  success: boolean;
  activityId?: number;
  nextActivityId?: number;
  error?: string;
  errorCode?: "VALIDATION" | "NOT_FOUND" | "INTERNAL";
}

export class RegisterActivityUseCase {
  constructor(private readonly transaction: TransactionManager) {}

  async execute(
    input: RegisterActivityInput,
    actorId: number | null
  ): Promise<RegisterActivityResult> {
    const parsed = registerActivitySchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((issue) => issue.message).join("; "),
        errorCode: "VALIDATION",
      };
    }

    try {
      const data = parsed.data;
      const saved = await this.transaction.run(async (repositories) => {
        if (data.leadId) {
          const lead = await repositories.lead.findById(data.leadId);
          if (!lead) throw new ActivityUseCaseError("NOT_FOUND", "Lead nao encontrado");
          if (lead.personId !== data.personId) {
            throw new ActivityUseCaseError(
              "VALIDATION",
              "O Lead nao pertence a Pessoa informada"
            );
          }
        }

        if (data.opportunityId) {
          const opportunity = await repositories.opportunity.findById(
            data.opportunityId
          );
          if (!opportunity) {
            throw new ActivityUseCaseError(
              "NOT_FOUND",
              "Oportunidade nao encontrada"
            );
          }
          if (opportunity.personId !== data.personId || !opportunity.isOpen) {
            throw new ActivityUseCaseError(
              "VALIDATION",
              "A Oportunidade precisa pertencer a Pessoa e estar aberta"
            );
          }
        }

        const activity = await repositories.activity.create(
          Activity.record({
            personId: data.personId,
            leadId: data.leadId,
            opportunityId: data.opportunityId,
            ownerId: actorId,
            type: data.type,
            description: data.description,
          })
        );
        await repositories.timeline.add({
          personId: data.personId,
          leadId: data.leadId,
          opportunityId: data.opportunityId,
          actorId,
          type: "activity_registered",
          title: "Atividade registrada",
          description: data.description,
        });

        let nextActivity: Activity | null = null;
        if (data.scheduleNextActivity.enabled && data.opportunityId) {
          nextActivity = await repositories.activity.create(
            Activity.schedule({
              personId: data.personId,
              opportunityId: data.opportunityId,
              ownerId: actorId,
              type: data.scheduleNextActivity.type,
              description: data.scheduleNextActivity.description!,
              scheduledDate: data.scheduleNextActivity.scheduledDate!,
              scheduledTime: data.scheduleNextActivity.scheduledTime,
              objective: data.scheduleNextActivity.objective,
            })
          );
          await repositories.timeline.add({
            personId: data.personId,
            opportunityId: data.opportunityId,
            actorId,
            type: "activity_scheduled",
            title: "Nova atividade agendada",
            description: nextActivity.description,
            metadata: { generatedFromActivity: activity.id },
          });
        }

        return { activity, nextActivity };
      });

      const events: DomainEvent[] = [
        new ActivityRegisteredEvent(
          saved.activity.id,
          data.personId,
          data.opportunityId ?? null,
          data.type,
          data.description ?? null,
          actorId
        ),
      ];
      if (saved.nextActivity) {
        events.push(
          new ActivityScheduledEvent(
            saved.nextActivity.id,
            saved.nextActivity.opportunityId,
            data.personId,
            saved.nextActivity.scheduledDate!,
            saved.nextActivity.description!,
            actorId
          )
        );
      }
      await eventBus.emitAll(events);

      return {
        success: true,
        activityId: saved.activity.id,
        nextActivityId: saved.nextActivity?.id,
      };
    } catch (error) {
      if (error instanceof ActivityUseCaseError) {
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
        error: "Erro interno ao registrar atividade",
        errorCode: "INTERNAL",
      };
    }
  }
}

class ActivityUseCaseError extends Error {
  constructor(
    readonly code: "VALIDATION" | "NOT_FOUND",
    message: string
  ) {
    super(message);
  }
}
