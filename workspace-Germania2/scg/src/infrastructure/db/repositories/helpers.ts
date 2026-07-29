import type { PaginationParams } from "@/application/ports";

export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 100;

export class RepositoryWriteError extends Error {
  constructor(operation: string, entity: string) {
    super(
      `A operacao "${operation}" nao retornou uma linha para a entidade "${entity}".`
    );
    this.name = "RepositoryWriteError";
  }
}

export function normalizePagination(
  pagination?: PaginationParams,
  defaultLimit = DEFAULT_PAGE_LIMIT
): { limit: number; cursor: number | null } {
  const requestedLimit = pagination?.limit ?? defaultLimit;
  const numericLimit = Number.isFinite(requestedLimit)
    ? Math.trunc(requestedLimit)
    : defaultLimit;
  const limit = Math.min(
    MAX_PAGE_LIMIT,
    Math.max(1, numericLimit)
  );

  const requestedCursor = pagination?.cursor;
  const cursor =
    requestedCursor != null &&
    Number.isInteger(requestedCursor) &&
    requestedCursor > 0
      ? requestedCursor
      : null;

  return { limit, cursor };
}

export function requireReturnedRow<T>(
  row: T | undefined,
  operation: string,
  entity: string
): T {
  if (!row) {
    throw new RepositoryWriteError(operation, entity);
  }

  return row;
}

export function requireReturnedRows<T>(
  rows: T[],
  expectedCount: number,
  operation: string,
  entity: string
): T[] {
  if (rows.length !== expectedCount) {
    throw new RepositoryWriteError(operation, entity);
  }

  return rows;
}
