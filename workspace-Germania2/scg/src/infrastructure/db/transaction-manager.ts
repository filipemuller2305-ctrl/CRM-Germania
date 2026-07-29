import type {
  TransactionManager,
  TransactionRepositories,
} from "@/application/ports";
import { db, type Database } from "./index";
import { createRepositories } from "./repositories";

export class DrizzleTransactionManager implements TransactionManager {
  constructor(private readonly database: Database = db) {}

  async run<T>(
    work: (repositories: TransactionRepositories) => Promise<T>
  ): Promise<T> {
    return this.database.transaction(async (tx) => {
      const database = tx as unknown as Database;
      return work(createRepositories(database));
    });
  }
}
