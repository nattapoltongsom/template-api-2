import correlator from 'express-correlation-id';
import { DateTime } from 'luxon';

interface LogSchema {
  correlationId?: string;
  '@timestamp': string;
  message: string;
  'log.level': 'info' | 'error' | 'warn';
  'label.env': string;
}

enum LogLevel {
  info = 'info',
  error = 'error',
  warn = 'warn',
}
export interface LogRequestMessageSchema {
  header?: any;
  path: any;
  method?: any;
  query?: any;
  body?: any;
}

export interface LogResponseMessageSchema {
  status: any;
  response: any;
}

export interface LogErrorMessageSchema {
  errorCode: string;
  description: any;
  location: string;
}

export interface LogSensitiveDataSchema {
  em?: string;
  mb?: string;
  [key: string]: any;
}

export class LoggerHelper {
  private formatLog(level: 'info' | 'error' | 'warn', message: string, _trace?: string): LogSchema {
    return {
      correlationId: correlator.getId(),
      '@timestamp': DateTime.now().toISO(),
      message,
      'log.level': level,
      'label.env': process.env.ENVIRONMENT ?? 'dev',
    };
  }

  request(messageSchema: LogRequestMessageSchema): void {
    const message = `request path: ${messageSchema.path} | method: ${messageSchema.method} | query: ${JSON.stringify(messageSchema.query)} | body : ${JSON.stringify(messageSchema.body)} | header : ${JSON.stringify(messageSchema.header)}`;
    const log = this.formatLog(LogLevel.info, message);
    console.info(JSON.stringify(log));
  }

  payload(message: string): void {
    const log = this.formatLog(LogLevel.info, `payload : ${message}`);
    console.info(JSON.stringify(log));
  }

  info(message: string): void {
    const log = this.formatLog(LogLevel.info, `${message}`);
    console.info(JSON.stringify(log));
  }

  error(messageSchema: LogErrorMessageSchema): void {
    const message = `errorCode: ${messageSchema.errorCode} | description: ${messageSchema.description} | location: ${messageSchema.location}`;
    const log = this.formatLog(LogLevel.error, message);
    console.error(JSON.stringify(log));
  }

  warn(messageSchema: LogErrorMessageSchema): void {
    const message = `errorCode: ${messageSchema.errorCode} | description: ${messageSchema.description} | location: ${messageSchema.location}`;
    const log = this.formatLog(LogLevel.warn, message);
    console.warn(JSON.stringify(log));
  }

  response(messageSchema: LogResponseMessageSchema): void {
    const message = `response http status: ${messageSchema.status} | response body: ${JSON.stringify(messageSchema.response)}`;
    if (messageSchema.status >= 500) {
      const log = this.formatLog(LogLevel.error, message);
      console.error(JSON.stringify(log));
    } else if (messageSchema.status >= 400) {
      const log = this.formatLog(LogLevel.warn, message);
      console.warn(JSON.stringify(log));
    } else {
      const log = this.formatLog(LogLevel.info, message);
      console.info(JSON.stringify(log));
    }
  }

  private static _instance: LoggerHelper;

  static getInstance(): LoggerHelper {
    if (!LoggerHelper._instance) {
      LoggerHelper._instance = new LoggerHelper();
    }
    return LoggerHelper._instance;
  }
}

export const logger = LoggerHelper.getInstance();
