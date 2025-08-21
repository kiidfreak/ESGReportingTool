import { createClient, RedisClientType } from 'redis';
import env from './env.js';

let redisClient: RedisClientType | null = null;

// Create Redis client
export const createRedisClient = (): RedisClientType => {
  const client = createClient({
    socket: {
      host: env.REDIS.HOST,
      port: env.REDIS.PORT,
    },
    password: env.REDIS.PASSWORD,
    database: env.REDIS.DB,
  });

  // Error handling
  client.on('error', (err) => {
    console.error('Redis Client Error:', err);
  });

  client.on('connect', () => {
    console.log('✅ Redis connected successfully');
  });

  client.on('ready', () => {
    console.log('✅ Redis client ready');
  });

  client.on('end', () => {
    console.log('Redis client disconnected');
  });

  return client;
};

// Get Redis client instance
export const getRedisClient = async (): Promise<RedisClientType> => {
  if (!redisClient) {
    redisClient = createRedisClient();
    await redisClient.connect();
  }
  return redisClient;
};

// Close Redis connection
export const closeRedisConnection = async (): Promise<void> => {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
};

// Graceful shutdown
process.on('beforeExit', async () => {
  await closeRedisConnection();
});

process.on('SIGINT', async () => {
  await closeRedisConnection();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await closeRedisConnection();
  process.exit(0);
});

// Redis utility functions
export class RedisService {
  private client: RedisClientType;

  constructor(client: RedisClientType) {
    this.client = client;
  }

  // Set key with expiration
  async set(key: string, value: string, expireSeconds?: number): Promise<void> {
    if (expireSeconds) {
      await this.client.setEx(key, expireSeconds, value);
    } else {
      await this.client.set(key, value);
    }
  }

  // Get value by key
  async get(key: string): Promise<string | null> {
    return await this.client.get(key);
  }

  // Delete key
  async del(key: string): Promise<number> {
    return await this.client.del(key);
  }

  // Check if key exists
  async exists(key: string): Promise<number> {
    return await this.client.exists(key);
  }

  // Set hash field
  async hSet(key: string, field: string, value: string): Promise<number> {
    return await this.client.hSet(key, field, value);
  }

  // Get hash field
  async hGet(key: string, field: string): Promise<string | null> {
    return await this.client.hGet(key, field);
  }

  // Get all hash fields
  async hGetAll(key: string): Promise<Record<string, string>> {
    return await this.client.hGetAll(key);
  }

  // Delete hash field
  async hDel(key: string, field: string): Promise<number> {
    return await this.client.hDel(key, field);
  }

  // Set key with expiration (in milliseconds)
  async setEx(key: string, seconds: number, value: string): Promise<void> {
    await this.client.setEx(key, seconds, value);
  }

  // Increment counter
  async incr(key: string): Promise<number> {
    return await this.client.incr(key);
  }

  // Decrement counter
  async decr(key: string): Promise<number> {
    return await this.client.decr(key);
  }

  // Add to set
  async sAdd(key: string, member: string): Promise<number> {
    return await this.client.sAdd(key, member);
  }

  // Remove from set
  async sRem(key: string, member: string): Promise<number> {
    return await this.client.sRem(key, member);
  }

  // Check if member exists in set
  async sIsMember(key: string, member: string): Promise<number> {
    return await this.client.sIsMember(key, member);
  }

  // Get all set members
  async sMembers(key: string): Promise<string[]> {
    return await this.client.sMembers(key);
  }

  // Publish to channel
  async publish(channel: string, message: string): Promise<number> {
    return await this.client.publish(channel, message);
  }

  // Subscribe to channel
  async subscribe(channel: string, callback: (message: string) => void): Promise<void> {
    await this.client.subscribe(channel, callback);
  }

  // Unsubscribe from channel
  async unsubscribe(channel: string): Promise<void> {
    await this.client.unsubscribe(channel);
  }

  // Flush database
  async flushDb(): Promise<void> {
    await this.client.flushDb();
  }

  // Get database size
  async dbSize(): Promise<number> {
    return await this.client.dbSize();
  }

  // Ping Redis server
  async ping(): Promise<string> {
    return await this.client.ping();
  }

  // Get server info
  async info(): Promise<string> {
    return await this.client.info();
  }
}

// Export Redis service instance
export const getRedisService = async (): Promise<RedisService> => {
  const client = await getRedisClient();
  return new RedisService(client);
};

export default getRedisService;
