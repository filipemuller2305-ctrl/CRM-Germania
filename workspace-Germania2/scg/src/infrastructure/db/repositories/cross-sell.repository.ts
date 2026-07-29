// ═══════════════════════════════════════════════════════════════════════════
// Repository: CrossSell (Drizzle + PostgreSQL)
// ═══════════════════════════════════════════════════════════════════════════

import { eq, and, desc } from "drizzle-orm";
import { db, type Database } from "../index";
import { crossSellSuggestions } from "../schema";
import type {
  CreateCrossSellSuggestionData,
  CrossSellRepository,
  CrossSellSuggestionData,
} from "@/application/ports";
import { requireReturnedRow } from "./helpers";

export class DrizzleCrossSellRepository implements CrossSellRepository {
  constructor(private readonly database: Database = db) {}

  async findByPersonId(personId: number): Promise<CrossSellSuggestionData[]> {
    const rows = await this.database
      .select()
      .from(crossSellSuggestions)
      .where(eq(crossSellSuggestions.personId, personId))
      .orderBy(desc(crossSellSuggestions.createdAt));

    return rows.map((r) => ({
      id: r.id,
      personId: r.personId,
      productTypeId: r.productTypeId,
      reason: r.reason ?? "",
      status: r.status,
      opportunityId: r.opportunityId,
    }));
  }

  async findSuggested(): Promise<CrossSellSuggestionData[]> {
    const rows = await this.database
      .select()
      .from(crossSellSuggestions)
      .where(eq(crossSellSuggestions.status, "sugerida"))
      .orderBy(desc(crossSellSuggestions.createdAt));

    return rows.map((r) => ({
      id: r.id,
      personId: r.personId,
      productTypeId: r.productTypeId,
      reason: r.reason ?? "",
      status: r.status,
      opportunityId: r.opportunityId,
    }));
  }

  /**
   * Retorna os productTypeIds já sugeridos (status != descartada) para uma pessoa.
   * Usado para evitar sugestões duplicadas.
   */
  async findSuggestedProductTypeIds(personId: number): Promise<number[]> {
    const rows = await this.database
      .select({ productTypeId: crossSellSuggestions.productTypeId })
      .from(crossSellSuggestions)
      .where(
        and(
          eq(crossSellSuggestions.personId, personId),
          eq(crossSellSuggestions.status, "sugerida")
        )
      );

    return rows.map((r) => r.productTypeId);
  }

  async create(data: CreateCrossSellSuggestionData): Promise<{ id: number }> {
    const [row] = await this.database
      .insert(crossSellSuggestions)
      .values({
        personId: data.personId,
        productTypeId: data.productTypeId,
        reason: data.reason,
        status: data.status as any,
        opportunityId: data.opportunityId ?? null,
      })
      .returning({ id: crossSellSuggestions.id });

    return {
      id: requireReturnedRow(row, "create", "CrossSellSuggestion").id,
    };
  }

  async updateStatus(
    id: number,
    status: string,
    opportunityId?: number
  ): Promise<void> {
    const [row] = await this.database
      .update(crossSellSuggestions)
      .set({
        status: status as any,
        opportunityId: opportunityId ?? null,
        updatedAt: new Date(),
      })
      .where(eq(crossSellSuggestions.id, id))
      .returning({ id: crossSellSuggestions.id });

    requireReturnedRow(row, "updateStatus", "CrossSellSuggestion");
  }
}
