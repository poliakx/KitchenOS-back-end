import { rateLimit, MemoryStore } from "express-rate-limit";

export const loginLimiterStore = new MemoryStore()

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
	limit: 10, 
	standardHeaders: 'draft-8', 
	legacyHeaders: false,
  skipSuccessfulRequests: true,
  store: loginLimiterStore,
  message: {
    message: "Too many login attempts, please try again later"
  }
})