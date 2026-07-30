import assert from "node:assert/strict";
import test from "node:test";
import { drizzle } from "drizzle-orm/pg-proxy";
import { Person } from "../src/domain/entities/person.entity";
import type { Database } from "../src/infrastructure/db";
import * as schema from "../src/infrastructure/db/schema";
import { DrizzleActivityRepository } from "../src/infrastructure/db/repositories/activity.repository";
import { DrizzleCrossSellRepository } from "../src/infrastructure/db/repositories/cross-sell.repository";
import {
  MAX_PAGE_LIMIT,
  RepositoryWriteError,
  normalizePagination,
} from "../src/infrastructure/db/repositories/helpers";
import { DrizzlePersonRepository } from "../src/infrastructure/db/repositories/person.repository";
import { DrizzleTimelineRepository } from "../src/infrastructure/db/repositories/timeline.repository";
import { DrizzleTransactionManager } from "../src/infrastructure/db/transaction-manager";

interface CapturedQuery {
  sql: string;
  params: unknown[];
  method: "all" | "execute";
}

function createDatabase(
  queries: CapturedQuery[],
  rows: unknown[][] = []
): Database {
  return drizzle(
    async (sql, params, method) => {
      queries.push({ sql, params, method });
      return { rows };
    },
    { schema }
  ) as unknown as Database;
}

test("normaliza limite e cursor da paginacao", () => {
  assert.deepEqual(normalizePagination({ limit: 0, cursor: -1 }), {
    limit: 1,
    cursor: null,
  });
  assert.deepEqual(normalizePagination({ limit: 999, cursor: 42 }), {
    limit: MAX_PAGE_LIMIT,
    cursor: 42,
  });
  assert.deepEqual(normalizePagination({ limit: Number.NaN }), {
    limit: 20,
    cursor: null,
  });
});

test("consulta Pessoa por documento normalizado", async () => {
  const queries: CapturedQuery[] = [];
  const repository = new DrizzlePersonRepository(createDatabase(queries));

  const result = await repository.findByDocument("123.456.789-01");

  assert.equal(result, null);
  assert.equal(queries.length, 1);
  assert.ok(queries[0].params.includes("12345678901"));
});

test("pagina Pessoa pelo id e calcula total sem aplicar o cursor", async () => {
  const queries: CapturedQuery[] = [];
  const repository = new DrizzlePersonRepository(createDatabase(queries));

  await repository.list({
    search: "Maria",
    pagination: { limit: 2, cursor: 10 },
  });

  assert.equal(queries.length, 2);
  assert.match(queries[0].sql, /order by "people"\."id" desc/i);
  assert.ok(queries[0].params.includes(10));
  assert.equal(queries[1].params.includes(10), false);
});

test("falha explicitamente quando INSERT nao retorna uma Pessoa", async () => {
  const repository = new DrizzlePersonRepository(createDatabase([]));

  await assert.rejects(
    () => repository.create(Person.create({ name: "Maria Germania" })),
    RepositoryWriteError
  );
});

test("Timeline consulta leadId e usa cursor compativel com a ordenacao", async () => {
  const queries: CapturedQuery[] = [];
  const repository = new DrizzleTimelineRepository(createDatabase(queries));

  await repository.findByPersonId(7, { limit: 5, cursor: 30 });

  assert.equal(queries.length, 2);
  assert.match(queries[0].sql, /"lead_id"/i);
  assert.match(queries[0].sql, /order by "timeline_events"\."id" desc/i);
  assert.ok(queries[0].params.includes(7));
  assert.ok(queries[0].params.includes(30));
});

test("Cross Sell usa a conexao injetada", async () => {
  const queries: CapturedQuery[] = [];
  const repository = new DrizzleCrossSellRepository(createDatabase(queries));

  const result = await repository.findSuggested();

  assert.deepEqual(result, []);
  assert.equal(queries.length, 1);
  assert.match(queries[0].sql, /from "cross_sell_suggestions"/i);
});

test("Activity consulta atrasos sem criar status expirado", async () => {
  const queries: CapturedQuery[] = [];
  const repository = new DrizzleActivityRepository(createDatabase(queries));

  const result = await repository.findOverdue(
    new Date("2026-08-15T12:00:00-03:00")
  );

  assert.deepEqual(result, []);
  assert.equal(queries.length, 1);
  assert.match(queries[0].sql, /from "activities"/i);
  assert.ok(queries[0].params.includes("agendada"));
  assert.ok(queries[0].params.includes("2026-08-15"));
});

test("TransactionManager entrega repositorios ligados a mesma transacao", async () => {
  const queries: CapturedQuery[] = [];
  const transactionalDatabase = createDatabase(queries);
  const database = {
    transaction: async <T>(
      work: (tx: Database) => Promise<T>
    ): Promise<T> => work(transactionalDatabase),
  } as unknown as Database;
  const manager = new DrizzleTransactionManager(database);

  await manager.run((repositories) =>
    repositories.person.findByDocument("123.456.789-01")
  );

  assert.equal(queries.length, 1);
  assert.ok(queries[0].params.includes("12345678901"));
});
