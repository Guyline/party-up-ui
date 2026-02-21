import Redis from 'ioredis'

export class Client {
  static _client: Redis;

  static new() {
    const port = parseInt(process.env.REDIS_PORT || '') || 6739;
    const host = process.env.REDIS_HOST || 'localhost';

    this._client ||= new Redis(
      port,
      host,
      {
        username: process.env.REDIS_USERNAME,
        password: process.env.REDIS_PASSWORD
      }
    );

    return this._client;
  }
}