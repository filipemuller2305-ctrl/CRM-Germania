// ═══════════════════════════════════════════════════════════════════════════
// Repository: Person (Drizzle + PostgreSQL)
// ═══════════════════════════════════════════════════════════════════════════

import { eq, and, or, ilike, desc, lt, sql } from "drizzle-orm";
import { db, type Database } from "../index";
import { people } from "../schema";
import { personToDomain, personToDb } from "../mappers";
import { Person } from "@/domain/entities/person.entity";
import type { PersonRepository, PaginatedResult, PaginationParams } from "@/application/ports";
import { normalizePagination, requireReturnedRow } from "./helpers";

export class DrizzlePersonRepository implements PersonRepository {
  constructor(private readonly database: Database = db) {}

  async findById(id: number): Promise<Person | null> {
    const rows = await this.database
      .select()
      .from(people)
      .where(eq(people.id, id))
      .limit(1);

    return rows[0] ? personToDomain(rows[0]) : null;
  }

  async findByDocument(document: string): Promise<Person | null> {
    const normalizedDocument = document.replace(/\D/g, "");
    const rows = await this.database
      .select()
      .from(people)
      .where(eq(people.document, normalizedDocument))
      .limit(1);

    return rows[0] ? personToDomain(rows[0]) : null;
  }

  async findByEmail(email: string): Promise<Person | null> {
    const rows = await this.database
      .select()
      .from(people)
      .where(eq(people.email, email.toLowerCase()))
      .limit(1);

    return rows[0] ? personToDomain(rows[0]) : null;
  }

  async findByErpCustomerId(erpId: string): Promise<Person | null> {
    const rows = await this.database
      .select()
      .from(people)
      .where(eq(people.erpCustomerId, erpId))
      .limit(1);

    return rows[0] ? personToDomain(rows[0]) : null;
  }

  async list(params: {
    status?: string;
    relationshipOwnerId?: number;
    search?: string;
    pagination?: PaginationParams;
  }): Promise<PaginatedResult<Person>> {
    const { limit, cursor } = normalizePagination(params.pagination);

    // Constrói condições WHERE
    const filterConditions = [];

    if (params.status) {
      filterConditions.push(eq(people.status, params.status as any));
    }

    if (params.relationshipOwnerId) {
      filterConditions.push(
        eq(people.relationshipOwnerId, params.relationshipOwnerId)
      );
    }

    if (params.search && params.search.trim().length > 0) {
      const term = `%${params.search.trim()}%`;
      filterConditions.push(
        or(
          ilike(people.name, term),
          ilike(people.email, term),
          ilike(people.document, term),
          ilike(people.phone, term)
        )!
      );
    }

    // Paginação por cursor (id < cursor para ordem DESC)
    const pageConditions = [...filterConditions];
    if (cursor !== null) {
      pageConditions.push(lt(people.id, cursor));
    }

    const whereClause =
      pageConditions.length > 0 ? and(...pageConditions) : undefined;

    // Busca dados + 1 extra para saber se tem mais
    const rows = await this.database
      .select()
      .from(people)
      .where(whereClause)
      .orderBy(desc(people.id))
      .limit(limit + 1);

    const hasMore = rows.length > limit;
    const data = rows.slice(0, limit).map(personToDomain);
    const lastItem = data[data.length - 1];

    // Total count (para exibição)
    const [countResult] = await this.database
      .select({ count: sql<number>`count(*)::int` })
      .from(people)
      .where(
        filterConditions.length > 0
          ? and(...filterConditions)
          : undefined
      );

    return {
      data,
      total: countResult?.count ?? 0,
      cursor: hasMore && lastItem ? lastItem.id : null,
      hasMore,
    };
  }

  async create(person: Person): Promise<Person> {
    const data = personToDb(person);

    const [row] = await this.database
      .insert(people)
      .values({
        name: data.name!,
        type: data.type as any,
        phone: data.phone,
        whatsapp: data.whatsapp,
        email: data.email,
        document: data.document,
        status: data.status as any,
        relationshipOwnerId: data.relationshipOwnerId,
        notes: data.notes,
        erpCustomerId: data.erpCustomerId,
      })
      .returning();

    return personToDomain(requireReturnedRow(row, "create", "Person"));
  }

  async update(person: Person): Promise<Person> {
    const data = personToDb(person);

    const [row] = await this.database
      .update(people)
      .set({
        name: data.name,
        type: data.type as any,
        phone: data.phone,
        whatsapp: data.whatsapp,
        email: data.email,
        document: data.document,
        status: data.status as any,
        relationshipOwnerId: data.relationshipOwnerId,
        notes: data.notes,
        erpCustomerId: data.erpCustomerId,
        updatedAt: new Date(),
      })
      .where(eq(people.id, person.id))
      .returning();

    return personToDomain(requireReturnedRow(row, "update", "Person"));
  }
}
