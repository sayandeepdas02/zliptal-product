import mongoose, { type Model, type Schema } from 'mongoose';
import { currentConnection } from './scope';

/**
 * `model()` for the schema files. It registers the schema with Mongoose exactly as before (once,
 * in memory), but returns a proxy instead of the compiled model. Each use of the proxy resolves
 * to the model bound to the connection of the request in progress (see ./scope), because on
 * Cloudflare Workers a connection cannot outlive the request that opened it. Outside a request
 * (scripts, tests, Node servers) it resolves to the shared default connection, so every call site
 * (`UserModel.find(...)`, `new UserModel(...)`, `.populate(...)`) is unchanged.
 */
export const models: Record<string, never> = {};

export function model<T>(name: string, schema: Schema<T>): Model<T> {
  if (!mongoose.models[name]) mongoose.model(name, schema);

  const resolve = (): Model<T> => {
    const conn = currentConnection();
    // Compiled on first use per connection (a few ms), then reused for the rest of the request.
    if (conn) return (conn.models[name] ?? conn.model(name, schema)) as Model<T>;
    return mongoose.models[name] as Model<T>;
  };

  return new Proxy(function () {} as unknown as Model<T>, {
    get(_target, prop) {
      const m = resolve() as unknown as Record<string | symbol, unknown>;
      const value = m[prop];
      return typeof value === 'function' ? (value as (...a: unknown[]) => unknown).bind(m) : value;
    },
    set(_target, prop, value) {
      (resolve() as unknown as Record<string | symbol, unknown>)[prop] = value;
      return true;
    },
    has(_target, prop) {
      return prop in (resolve() as object);
    },
    construct(_target, args) {
      const M = resolve() as unknown as new (...a: unknown[]) => object;
      return new M(...args);
    },
  });
}
