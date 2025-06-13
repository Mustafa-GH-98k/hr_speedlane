import Redis from 'ioredis';

const redis = new Redis({
  host: process.env.REDIS_HOST || 'redis',
  port: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379,
});

export enum RedisResource {
  LoginAttempt = 'login-attempt',
  UserManager = 'user-manager',
  Todo = 'todo',
  TodoList = 'todo-list',
}

type ResourceParams = {
  [RedisResource.LoginAttempt]: { email: string };
  [RedisResource.UserManager]: { userId: string };
  [RedisResource.Todo]: { id: string };
  [RedisResource.TodoList]: { id: string };
};

export const generateCacheKey = <T extends RedisResource>(
  resource: T,
  params: ResourceParams[T],
): string => {
  const sortedParams = Object.entries(params || {})
    .sort(([keyA], [keyB]) => (keyA > keyB ? 1 : -1))
    .map(([key, value]) => `${key}:${value}`)
    .join(':');

  return sortedParams ? `${resource}:${sortedParams}` : resource;
};

export default redis;
