import "server-only";
import mysql from "mysql2/promise";

/* MySQL connection pool for the FreeHostia Metro database.

   SERVER ONLY. The `server-only` import above turns any accidental import from
   a client component into a build error rather than a leaked password.

   Why a pool: each serverless invocation that runs cold opens its own pool.
   A small pool per instance avoids exhausting FreeHostia's connection limit.
*/

declare global {
  var __metroPool: mysql.Pool | undefined;
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. Add it to .env.local (and to Vercel environment variables before deploying).`,
    );
  }
  return value;
}

function createPool(): mysql.Pool {
  return mysql.createPool({
    host: required("MYSQL_HOST"),
    port: Number(process.env.MYSQL_PORT ?? 3306),
    database: required("MYSQL_DATABASE"),
    user: required("MYSQL_USER"),
    password: required("MYSQL_PASSWORD"),

    waitForConnections: true,
    connectionLimit: Number(process.env.MYSQL_POOL_SIZE ?? 2),
    maxIdle: 1,
    idleTimeout: 30_000,
    enableKeepAlive: true,
    connectTimeout: 15_000,
  });
}

export function getPool(): mysql.Pool {
  if (!global.__metroPool) {
    global.__metroPool = createPool();
  }
  return global.__metroPool;
}

export async function query<T>(sql: string, values?: unknown[]): Promise<T[]> {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    const result: any = await (conn as any).query(sql, (values || []) as any);
    return result[0];
  } finally {
    conn.release();
  }
}

export async function execute(sql: string, values?: unknown[]): Promise<{ affectedRows: number }> {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    const result: any = await conn.execute(sql, (values || []) as any);
    return { affectedRows: result[0].affectedRows ?? 0 };
  } finally {
    conn.release();
  }
}
