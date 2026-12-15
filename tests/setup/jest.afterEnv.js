import { pool } from "../../src/db/pool.js";
import { loginLimiterStore } from "../../src/middleware/api/login-rate-limit.middleware.js";
import  { cleanDB }  from "./cleanDB.js";

beforeEach(async() => {
  await cleanDB();
  await loginLimiterStore.resetAll()
})

afterAll(async() => {
  await pool.end();
});