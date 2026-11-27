import { logger } from "../config/logger.js"

export const exitOnFatalError = (reason, err) =>{
logger.error(reason, {errorMessage: err?.message, code: err?.code, stack: err?.stack}
);
// eslint-disable-next-line n/no-process-exit -- fatal: fail fast so Railway marks the process as failed
process.exit(1)
}