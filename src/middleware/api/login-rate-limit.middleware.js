import { rateLimit, MemoryStore, ipKeyGenerator } from "express-rate-limit";

export const loginLimiterStore = new MemoryStore()

export const loginKeyGenerator = (req) =>{
  const ip = ipKeyGenerator(req.ip);
  const email =req.body?.email 

  if (typeof email === "string"){
    const lowerCaseEmail =email.trim().toLowerCase()
    return `${ip}:${lowerCaseEmail}`
  } else {
    return ip
}
}

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
	limit: 10, 
	standardHeaders: 'draft-8', 
	legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: loginKeyGenerator,
  store: loginLimiterStore,
  message: {
    message: "Too many login attempts, please try again later"
  }
})