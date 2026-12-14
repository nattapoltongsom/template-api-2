const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const env = process.env.ENVIRONMENT ?? 'local';
const localCandidate = path.resolve(__dirname, `${env}.env`);
const envFilePath = fs.existsSync(localCandidate)
  ? localCandidate
  : path.resolve(process.cwd(), 'src/config', `${env}.env`);

if (fs.existsSync(envFilePath)) {
  dotenv.config({ path: envFilePath, encoding: 'utf-8', quiet: true });
}

module.exports = {
  defaultEnv: 'local',
  local: {
    driver: 'pg',
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT || 5432),
    database: process.env.POSTGRES_DATABASE,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
  },
};
