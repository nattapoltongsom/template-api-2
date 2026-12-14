import dotenv from 'dotenv';
import fs from 'fs';
import _ from 'lodash';
import path from 'path';

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

export interface MockoonConfig {
  baseUrl: string;
}

interface Config {
  dbPostgres: DatabaseConfig;
  mockoon: MockoonConfig;
}

enum EnvironmentVariable {
  POSTGRES_HOST = 'POSTGRES_HOST',
  POSTGRES_PORT = 'POSTGRES_PORT',
  POSTGRES_DATABASE = 'POSTGRES_DATABASE',
  POSTGRES_USER = 'POSTGRES_USER',
  POSTGRES_PASSWORD = 'POSTGRES_PASSWORD',
  MOCKOON_BASEURL = 'MOCKOON_BASEURL',
}

export const resolveEnvFilePath = (env: string, baseDir = __dirname): string => {
  const localCandidate = path.resolve(baseDir, `${env}.env`);
  if (fs.existsSync(localCandidate)) {
    return localCandidate;
  }

  return path.resolve(process.cwd(), 'src/config', `${env}.env`);
};

export class ConfigService {
  private _configuration: Config;

  constructor() {
    this._preload();
    this._configuration = {
      dbPostgres: {
        host: this._getEnv(EnvironmentVariable.POSTGRES_HOST) || 'localhost',
        port: _.toNumber(this._getEnv(EnvironmentVariable.POSTGRES_PORT) || 5432) || 5432,
        database: this._getEnv(EnvironmentVariable.POSTGRES_DATABASE) || 'template_local',
        user: this._getEnv(EnvironmentVariable.POSTGRES_USER) || 'template_user',
        password: this._getEnv(EnvironmentVariable.POSTGRES_PASSWORD) || 'password',
      },
      mockoon: {
        baseUrl: this._getEnv(EnvironmentVariable.MOCKOON_BASEURL) || 'http://localhost:3001',
      },
    };
  }

  public getDbPostgresConfig(): DatabaseConfig {
    return this._configuration.dbPostgres;
  }

  public getMockoonConfig(): MockoonConfig {
    return this._configuration.mockoon;
  }

  private _preload() {
    const env = process.env.ENVIRONMENT ?? 'local';

    const isInterestedEnv = ['local', 'integration-test'].some((interestedEnv) => interestedEnv === env);
    if (isInterestedEnv) {
      const envFilePath = resolveEnvFilePath(env);
      if (fs.existsSync(envFilePath)) {
        dotenv.config({ path: envFilePath, encoding: 'utf-8', quiet: true });
      }
    }
  }

  private _getEnv(variable: EnvironmentVariable): string | undefined {
    return process.env[variable];
  }
}
