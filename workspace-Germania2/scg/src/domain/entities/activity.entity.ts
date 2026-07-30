import { ActivityStatus, ActivityType } from "../types";

export interface ActivityProps {
  id: number;
  personId: number;
  leadId: number | null;
  opportunityId: number | null;
  ownerId: number | null;
  type: ActivityType;
  description: string | null;
  objective: string | null;
  status: ActivityStatus;
  scheduledDate: Date | null;
  scheduledTime: string | null;
  createdAt: Date;
  completedAt: Date | null;
  cancelledAt: Date | null;
}

interface ActivityContextInput {
  personId: number;
  leadId?: number | null;
  opportunityId?: number | null;
  ownerId?: number | null;
  type: ActivityType;
  description?: string | null;
  objective?: string | null;
}

export interface RecordActivityInput extends ActivityContextInput {
  completedAt?: Date;
}

export interface ScheduleActivityInput extends ActivityContextInput {
  description: string;
  scheduledDate: Date | string;
  scheduledTime?: string | null;
}

export class Activity {
  private constructor(private props: ActivityProps) {}

  static record(input: RecordActivityInput): Activity {
    Activity.validateContext(input);
    const completedAt = input.completedAt ?? new Date();
    Activity.validateDate(completedAt, "Data de conclusao");

    return new Activity({
      ...Activity.baseProps(input),
      status: ActivityStatus.CONCLUIDA,
      scheduledDate: null,
      scheduledTime: null,
      completedAt,
      cancelledAt: null,
    });
  }

  static schedule(input: ScheduleActivityInput): Activity {
    Activity.validateContext(input);
    if (!input.description || input.description.trim().length < 3) {
      throw new ActivityValidationError(
        "Atividade agendada exige descricao com pelo menos 3 caracteres"
      );
    }

    const scheduledDate = Activity.parseDate(input.scheduledDate);
    Activity.validateDate(scheduledDate, "Data da atividade");
    Activity.validateTime(input.scheduledTime);

    return new Activity({
      ...Activity.baseProps(input),
      description: input.description.trim(),
      status: ActivityStatus.AGENDADA,
      scheduledDate,
      scheduledTime: input.scheduledTime ?? null,
      completedAt: null,
      cancelledAt: null,
    });
  }

  static reconstitute(props: ActivityProps): Activity {
    return new Activity(props);
  }

  complete(completedAt: Date = new Date()): void {
    if (!this.isScheduled) {
      throw new ActivityValidationError(
        "Apenas atividades agendadas podem ser concluidas"
      );
    }
    Activity.validateDate(completedAt, "Data de conclusao");
    this.props.status = ActivityStatus.CONCLUIDA;
    this.props.completedAt = completedAt;
    this.props.cancelledAt = null;
  }

  cancel(cancelledAt: Date = new Date()): void {
    if (!this.isScheduled) {
      throw new ActivityValidationError(
        "Apenas atividades agendadas podem ser canceladas"
      );
    }
    Activity.validateDate(cancelledAt, "Data de cancelamento");
    this.props.status = ActivityStatus.CANCELADA;
    this.props.cancelledAt = cancelledAt;
    this.props.completedAt = null;
  }

  reschedule(
    scheduledDate: Date | string,
    scheduledTime?: string | null
  ): void {
    if (!this.isScheduled) {
      throw new ActivityValidationError(
        "Apenas atividades agendadas podem ser reagendadas"
      );
    }
    const parsedDate = Activity.parseDate(scheduledDate);
    Activity.validateDate(parsedDate, "Nova data da atividade");
    Activity.validateTime(scheduledTime);
    this.props.scheduledDate = parsedDate;
    if (scheduledTime !== undefined) {
      this.props.scheduledTime = scheduledTime;
    }
  }

  get id(): number { return this.props.id; }
  get personId(): number { return this.props.personId; }
  get leadId(): number | null { return this.props.leadId; }
  get opportunityId(): number | null { return this.props.opportunityId; }
  get ownerId(): number | null { return this.props.ownerId; }
  get type(): ActivityType { return this.props.type; }
  get description(): string | null { return this.props.description; }
  get objective(): string | null { return this.props.objective; }
  get status(): ActivityStatus { return this.props.status; }
  get scheduledDate(): Date | null { return this.props.scheduledDate; }
  get scheduledTime(): string | null { return this.props.scheduledTime; }
  get createdAt(): Date { return this.props.createdAt; }
  get completedAt(): Date | null { return this.props.completedAt; }
  get cancelledAt(): Date | null { return this.props.cancelledAt; }
  get isLinkedToLead(): boolean { return this.props.leadId !== null; }
  get isLinkedToOpportunity(): boolean {
    return this.props.opportunityId !== null;
  }
  get isScheduled(): boolean {
    return this.props.status === ActivityStatus.AGENDADA;
  }
  get isCompleted(): boolean {
    return this.props.status === ActivityStatus.CONCLUIDA;
  }
  get isCancelled(): boolean {
    return this.props.status === ActivityStatus.CANCELADA;
  }
  get isOverdue(): boolean {
    if (!this.isScheduled || !this.props.scheduledDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.props.scheduledDate < today;
  }
  get isDueToday(): boolean {
    if (!this.isScheduled || !this.props.scheduledDate) return false;
    const today = new Date();
    return (
      this.props.scheduledDate.getDate() === today.getDate() &&
      this.props.scheduledDate.getMonth() === today.getMonth() &&
      this.props.scheduledDate.getFullYear() === today.getFullYear()
    );
  }

  toPersistence() {
    return {
      id: this.props.id || undefined,
      personId: this.props.personId,
      leadId: this.props.leadId,
      opportunityId: this.props.opportunityId,
      ownerId: this.props.ownerId,
      type: this.props.type,
      description: this.props.description,
      objective: this.props.objective,
      status: this.props.status,
      scheduledDate: Activity.toDateString(this.props.scheduledDate),
      scheduledTime: this.props.scheduledTime,
      createdAt: this.props.createdAt,
      completedAt: this.props.completedAt,
      cancelledAt: this.props.cancelledAt,
    };
  }

  private static baseProps(input: ActivityContextInput) {
    return {
      id: 0,
      personId: input.personId,
      leadId: input.leadId ?? null,
      opportunityId: input.opportunityId ?? null,
      ownerId: input.ownerId ?? null,
      type: input.type,
      description: input.description?.trim() || null,
      objective: input.objective?.trim() || null,
      createdAt: new Date(),
    };
  }

  private static validateContext(input: ActivityContextInput): void {
    Activity.validateId(input.personId, "Pessoa");
    if (input.leadId && input.opportunityId) {
      throw new ActivityValidationError(
        "Atividade nao pode pertencer simultaneamente a Lead e Oportunidade"
      );
    }
    for (const [value, label] of [
      [input.leadId, "Lead"],
      [input.opportunityId, "Oportunidade"],
      [input.ownerId, "Responsavel"],
    ] as const) {
      if (value !== null && value !== undefined) {
        Activity.validateId(value, label);
      }
    }
    if (!Object.values(ActivityType).includes(input.type)) {
      throw new ActivityValidationError(
        `Tipo de atividade invalido: ${input.type}`
      );
    }
  }

  private static validateId(value: number, field: string): void {
    if (!Number.isInteger(value) || value <= 0) {
      throw new ActivityValidationError(`${field} deve ser um ID valido`);
    }
  }

  private static parseDate(value: Date | string): Date {
    return typeof value === "string"
      ? new Date(`${value}T00:00:00`)
      : new Date(value);
  }

  private static validateDate(value: Date, field: string): void {
    if (Number.isNaN(value.getTime())) {
      throw new ActivityValidationError(`${field} invalida`);
    }
  }

  private static validateTime(value?: string | null): void {
    if (value && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
      throw new ActivityValidationError("Hora deve estar no formato HH:MM");
    }
  }

  private static toDateString(value: Date | null): string | null {
    return value ? value.toISOString().slice(0, 10) : null;
  }
}

export class ActivityValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ActivityValidationError";
  }
}
