import { Injectable } from '@nestjs/common';
import {
  AuthenticationStorage,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { RedisService } from '../redis/redis.service.js';
import { RedisClientType } from 'redis';

const SESSION_PREFIX = 'auth:session:';
const USER_SESSIONS_PREFIX = 'auth:user-sessions:';

const CREATE_SESSION_SCRIPT = `
  redis.call('SET', KEYS[1], ARGV[1], 'PXAT', ARGV[2]);
  redis.call('ZADD', KEYS[2], ARGV[2], ARGV[3]);
  return 1;
`;

const TOUCH_SESSION_SCRIPT = `
  local raw = redis.call('GET', KEYS[1]);

  if not raw then
    return 0;
  end;

  local session = cjson.decode(raw);
  local lastActiveAt = session.lastActiveAt;

  if not lastActiveAt or lastActiveAt < ARGV[1] then
    session.lastActiveAt = ARGV[1];

    redis.call(
      'SET',
      KEYS[1],
      cjson.encode(session),
      'KEEPTTL'
    );
  end;

  return 1;
`;

const DELETE_SESSION_SCRIPT = `
  local raw = redis.call('GET', KEYS[1]);

  if not raw then
    return 0;
  end;

  local session = cjson.decode(raw);

  redis.call('DEL', KEYS[1]);

  redis.call(
    'ZREM',
    ARGV[1] .. session.userId,
    session.id
  );

  return 1;
`;

const DELETE_USER_SESSIONS_SCRIPT = `
  local ids = redis.call('ZRANGE', KEYS[1], 0, -1);

  for _, id in ipairs(ids) do
    redis.call('DEL', ARGV[1] .. id);
  end;

  redis.call('DEL', KEYS[1]);

  return #ids;
`;

@Injectable()
export class RedisSessionStore implements SessionStore {
  public constructor(
    private readonly redisService: RedisService,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({
      sessions: this,
    });
  }

  private get client(): RedisClientType {
    return this.redisService.client;
  }

  private sessionKey(id: string): string {
    return `${SESSION_PREFIX}${id}`;
  }

  private userSessionsKey(userId: string): string {
    return `${USER_SESSIONS_PREFIX}${userId}`;
  }

  public async getSession(id: string): Promise<SessionRecord | undefined> {
    const raw = await this.client.get(this.sessionKey(id));

    if (!raw) {
      return undefined;
    }

    return this.deserialize(raw);
  }

  public async createSession(record: SessionRecord): Promise<void> {
    const expiresAt = record.expiresAt.getTime();

    await this.client.eval(CREATE_SESSION_SCRIPT, {
      keys: [this.sessionKey(record.id), this.userSessionsKey(record.userId)],
      arguments: [JSON.stringify(record), String(expiresAt), record.id],
    });
  }

  public async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.client.eval(TOUCH_SESSION_SCRIPT, {
      keys: [this.sessionKey(id)],
      arguments: [lastActiveAt.toISOString()],
    });
  }

  public async deleteSession(id: string): Promise<boolean> {
    const result = await this.client.eval(DELETE_SESSION_SCRIPT, {
      keys: [this.sessionKey(id)],
      arguments: [USER_SESSIONS_PREFIX],
    });

    return Number(result) === 1;
  }

  public async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const indexKey = this.userSessionsKey(userId);
    await this.client.zRemRangeByScore(indexKey, '-inf', Date.now());
    const ids = await this.client.zRangeByScore(indexKey, Date.now(), '+inf');

    if (!ids.length) {
      return [];
    }

    const keys = ids.map((id) => this.sessionKey(id));
    const records = await this.client.mGet(keys);
    const sessions: SessionRecord[] = [];

    for (const [index, raw] of records.entries()) {
      if (!raw) {
        await this.client.zRem(indexKey, ids[index]);
        continue;
      }

      sessions.push(this.deserialize(raw));
    }

    return sessions;
  }

  public async deleteUserSessions(userId: string): Promise<void> {
    await this.client.eval(DELETE_USER_SESSIONS_SCRIPT, {
      keys: [this.userSessionsKey(userId)],
      arguments: [SESSION_PREFIX],
    });
  }

  private deserialize(raw: string): SessionRecord {
    const session = JSON.parse(raw) as SessionRecord;

    return {
      ...session,
      createdAt: new Date(session.createdAt),
      expiresAt: new Date(session.expiresAt),
      lastActiveAt: new Date(session.lastActiveAt),
    };
  }
}
