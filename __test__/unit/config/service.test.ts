import { ConfigService } from '../../../src/config/service';

describe('ConfigService', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('loads local defaults when ENVIRONMENT is unset or local', () => {
    delete process.env.ENVIRONMENT;

    const config = new ConfigService();

    expect(config.getDbPostgresConfig().host).toBeDefined();
    expect(config.getDbPostgresConfig().port).toBe(5432);
    expect(config.getMockoonConfig().baseUrl).toBeDefined();
  });

  it('throws fail-fast error in non-local environment when required env vars are missing', () => {
    process.env.ENVIRONMENT = 'production';
    delete process.env.POSTGRES_HOST;
    delete process.env.POSTGRES_DATABASE;
    delete process.env.POSTGRES_USER;
    delete process.env.POSTGRES_PASSWORD;
    delete process.env.MOCKOON_BASEURL;

    expect(() => new ConfigService()).toThrow(
      'Missing required environment variables for "production": POSTGRES_HOST, POSTGRES_DATABASE, POSTGRES_USER, POSTGRES_PASSWORD, MOCKOON_BASEURL',
    );
  });

  it('initializes in non-local environment when all required env vars are provided', () => {
    process.env.ENVIRONMENT = 'production';
    process.env.POSTGRES_HOST = 'db.internal';
    process.env.POSTGRES_PORT = '5433';
    process.env.POSTGRES_DATABASE = 'prod_db';
    process.env.POSTGRES_USER = 'prod_user';
    process.env.POSTGRES_PASSWORD = 'prod_secret_value';
    process.env.MOCKOON_BASEURL = 'https://api.internal.example.com';

    const config = new ConfigService();

    expect(config.getDbPostgresConfig()).toEqual({
      host: 'db.internal',
      port: 5433,
      database: 'prod_db',
      user: 'prod_user',
      password: 'prod_secret_value',
    });
    expect(config.getMockoonConfig()).toEqual({
      baseUrl: 'https://api.internal.example.com',
    });
  });
});
