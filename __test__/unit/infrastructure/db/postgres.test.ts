import { PostgresPool } from '../../../../src/infrastructure/db/postgres';

describe('PostgresPool', () => {
  const dbConfig = {
    host: 'localhost',
    port: 5432,
    database: 'template_local',
    user: 'template_user',
    password: 'password',
  };

  it('withTransaction should BEGIN, execute callback, COMMIT, and release client', async () => {
    const pool = new PostgresPool(dbConfig);
    const clientQuery = jest.fn().mockResolvedValue({ rows: [{ id: 1 }] });
    const release = jest.fn();

    (jest.spyOn(pool.getClient(), 'connect') as jest.Mock).mockResolvedValue({
      query: clientQuery,
      release,
    });

    const result = await pool.withTransaction(async (client) => {
      const res = await client.query('INSERT INTO users(name) VALUES($1) RETURNING id', ['Jane']);
      return res.rows[0].id;
    });

    expect(result).toBe(1);
    expect(clientQuery).toHaveBeenNthCalledWith(1, 'BEGIN');
    expect(clientQuery).toHaveBeenNthCalledWith(2, 'INSERT INTO users(name) VALUES($1) RETURNING id', ['Jane']);
    expect(clientQuery).toHaveBeenNthCalledWith(3, 'COMMIT');
    expect(release).toHaveBeenCalledTimes(1);
    await pool.close();
  });

  it('withTransaction should ROLLBACK, rethrow error, and release client on failure', async () => {
    const pool = new PostgresPool(dbConfig);
    const clientQuery = jest.fn().mockResolvedValue({ rows: [] });
    const release = jest.fn();

    (jest.spyOn(pool.getClient(), 'connect') as jest.Mock).mockResolvedValue({
      query: clientQuery,
      release,
    });

    await expect(
      pool.withTransaction(async () => {
        throw new Error('tx step failed');
      }),
    ).rejects.toThrow('tx step failed');

    expect(clientQuery).toHaveBeenNthCalledWith(1, 'BEGIN');
    expect(clientQuery).toHaveBeenNthCalledWith(2, 'ROLLBACK');
    expect(release).toHaveBeenCalledTimes(1);
    await pool.close();
  });

  it('ping should return true when SELECT 1 succeeds and false when connection fails', async () => {
    const pool = new PostgresPool(dbConfig);
    const release = jest.fn();
    const connectSpy = jest.spyOn(pool.getClient(), 'connect') as jest.Mock;

    connectSpy.mockResolvedValueOnce({
      query: jest.fn().mockResolvedValue({ rows: [{ '?column?': 1 }] }),
      release,
    });
    expect(await pool.ping()).toBe(true);

    connectSpy.mockRejectedValueOnce(new Error('ECONNREFUSED'));
    expect(await pool.ping()).toBe(false);

    await pool.close();
  });
});
