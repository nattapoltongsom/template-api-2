import { Pool } from 'pg';
import { DatabaseConfig } from '../../config/service';

export class PostgresPool {
  private _pool: Pool;

  constructor(dbConfig: DatabaseConfig, overrideDb?: string) {
    const { host, port = 5432, user, password, database } = dbConfig;

    this._pool = new Pool({
      host,
      database: overrideDb ?? database,
      user,
      password,
      port,
    });
  }

  public getClient(): Pool {
    return this._pool;
  }

  public async query(command: string, value?: any[]) {
    const client = await this._pool.connect();
    try {
      const result = await client.query(command, value);
      return result?.rows;
    } finally {
      client.release();
    }
  }
}
