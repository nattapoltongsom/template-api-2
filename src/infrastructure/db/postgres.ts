import { Pool, PoolClient } from 'pg';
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

  public async withTransaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this._pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  public async ping(): Promise<boolean> {
    try {
      await this.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }

  public async close(): Promise<void> {
    await this._pool.end();
  }
}
