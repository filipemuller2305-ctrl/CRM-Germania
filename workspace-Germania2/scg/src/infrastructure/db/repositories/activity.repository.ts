import { and, desc, eq, lt, sql } from "drizzle-orm";
import type {
  ActivityRepository,
  PaginatedResult,
  PaginationParams,
} from "@/application/ports";
import { Activity } from "@/domain/entities/activity.entity";
import { ActivityStatus } from "@/domain/types";
import { db, type Database } from "../index";
import { activityToDb, activityToDomain } from "../mappers";
import { activities } from "../schema";
import { normalizePagination, requireReturnedRow } from "./helpers";

function dateOnly(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export class DrizzleActivityRepository implements ActivityRepository {
  constructor(private readonly database: Database = db) {}

  async findById(id: number): Promise<Activity | null> {
    const rows = await this.database
      .select()
      .from(activities)
      .where(eq(activities.id, id))
      .limit(1);
    return rows[0] ? activityToDomain(rows[0]) : null;
  }

  async findByPersonId(
    personId: number,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<Activity>> {
    const { limit, cursor } = normalizePagination(pagination);
    const conditions = [eq(activities.personId, personId)];
    if (cursor !== null) conditions.push(lt(activities.id, cursor));

    const rows = await this.database
      .select()
      .from(activities)
      .where(and(...conditions))
      .orderBy(desc(activities.id))
      .limit(limit + 1);

    const hasMore = rows.length > limit;
    const data = rows.slice(0, limit).map(activityToDomain);
    const lastItem = data[data.length - 1];
    const [countResult] = await this.database
      .select({ count: sql<number>`count(*)::int` })
      .from(activities)
      .where(eq(activities.personId, personId));

    return {
      data,
      total: countResult?.count ?? 0,
      cursor: hasMore && lastItem ? lastItem.id : null,
      hasMore,
    };
  }

  async findScheduledByOpportunity(opportunityId: number): Promise<Activity[]> {
    const rows = await this.database
      .select()
      .from(activities)
      .where(
        and(
          eq(activities.opportunityId, opportunityId),
          eq(activities.status, ActivityStatus.AGENDADA)
        )
      )
      .orderBy(activities.scheduledDate, activities.scheduledTime);
    return rows.map(activityToDomain);
  }

  async findScheduledByOwner(ownerId: number): Promise<Activity[]> {
    const rows = await this.database
      .select()
      .from(activities)
      .where(
        and(
          eq(activities.ownerId, ownerId),
          eq(activities.status, ActivityStatus.AGENDADA)
        )
      )
      .orderBy(activities.scheduledDate, activities.scheduledTime);
    return rows.map(activityToDomain);
  }

  async findOverdue(referenceDate = new Date()): Promise<Activity[]> {
    const rows = await this.database
      .select()
      .from(activities)
      .where(
        and(
          eq(activities.status, ActivityStatus.AGENDADA),
          lt(activities.scheduledDate, dateOnly(referenceDate))
        )
      )
      .orderBy(activities.scheduledDate, activities.scheduledTime);
    return rows.map(activityToDomain);
  }

  async findDueToday(
    ownerId?: number,
    referenceDate = new Date()
  ): Promise<Activity[]> {
    const conditions = [
      eq(activities.status, ActivityStatus.AGENDADA),
      eq(activities.scheduledDate, dateOnly(referenceDate)),
    ];
    if (ownerId !== undefined) conditions.push(eq(activities.ownerId, ownerId));

    const rows = await this.database
      .select()
      .from(activities)
      .where(and(...conditions))
      .orderBy(activities.scheduledTime, activities.id);
    return rows.map(activityToDomain);
  }

  async create(activity: Activity): Promise<Activity> {
    const data = activityToDb(activity);
    const [row] = await this.database
      .insert(activities)
      .values({
        personId: data.personId!,
        leadId: data.leadId,
        opportunityId: data.opportunityId,
        ownerId: data.ownerId,
        type: data.type!,
        description: data.description,
        objective: data.objective,
        status: data.status!,
        scheduledDate: data.scheduledDate,
        scheduledTime: data.scheduledTime,
        completedAt: data.completedAt,
        cancelledAt: data.cancelledAt,
      })
      .returning();
    return activityToDomain(requireReturnedRow(row, "create", "Activity"));
  }

  async update(activity: Activity): Promise<Activity> {
    const data = activityToDb(activity);
    const [row] = await this.database
      .update(activities)
      .set({
        ownerId: data.ownerId,
        type: data.type,
        description: data.description,
        objective: data.objective,
        status: data.status,
        scheduledDate: data.scheduledDate,
        scheduledTime: data.scheduledTime,
        completedAt: data.completedAt,
        cancelledAt: data.cancelledAt,
      })
      .where(eq(activities.id, activity.id))
      .returning();
    return activityToDomain(requireReturnedRow(row, "update", "Activity"));
  }
}
