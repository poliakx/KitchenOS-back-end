import  pg  from "pg"
import { env } from "../config/env.js"
import { logger } from "../config/logger.js";

pg.types.setTypeParser(pg.types.builtins.NUMERIC, (val) => Number(val))

export const pool = new pg.Pool(
  env.DATABASE_URL
  ? {connectionString: env.DATABASE_URL}
  : {
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
});

pool.on("error", (err) => {
  const errDetails ={
    code: err.code,
    errorMessage: err.message,
    stack: err.stack
  }
  logger.error("Pool connection error", errDetails)
})

