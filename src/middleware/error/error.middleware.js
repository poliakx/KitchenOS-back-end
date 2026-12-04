import { logger } from "../../config/logger.js";
import { ValidationError } from "../../errors/classes/http/http.errors.js";

const CONSTRAINT_MESSAGES = {
  stock_movements_product_id_fkey:
    "This product can't be deleted because it's used in stock movements",
  recipe_ingredients_product_id_fkey:
    "This product can't be deleted because it's used in a recipe",
  categories_organization_name_unique:
    "A category with this name already exists"
};
 // 23001 (ON DELETE RESTRICT) and 23503 (ON DELETE NO ACTION) mean the same thing here:
// the row can't be deleted because other rows still reference it.
const PG_ERRORS = {
  "23001": {
    status: 409,
    message:  "This record can't be deleted because other records depend on it",
    logMessage: "Delete blocked by foreign key constraint",
    },
  "23503": {
    status: 409,
    message:  "This record can't be deleted because other records depend on it",
    logMessage: "Delete blocked by foreign key constraint",
  },
  "23505": {
    status: 409,
    message: "This record already exists",
    logMessage: "Duplicate value blocked by unique constraint"
  }
    
}

const sanitizeBody = (body) => {
  if (!body || typeof body !== "object") return body;

  const sanitized = { ...body };

  if ("password" in sanitized) sanitized.password = "[REDACTED]";
  if ("passwordHash" in sanitized) sanitized.passwordHash = "[REDACTED]";
  if ("refreshToken" in sanitized) sanitized.refreshToken = "[REDACTED]";

  return sanitized;
};

export const errorMiddleware = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const requestId = req.requestId;

  const requestContext = {
    requestId,
    path: req.originalUrl,
    method: req.method,
    params: req.params,
    query: req.query,
    body: sanitizeBody(req.body),
  };

  if(err.type === "entity.parse.failed") {
    logger.warn("Broken JSON data",{
      status: 400,
      ...requestContext
    })

    return res.status(400).json({
      requestId,
      status:"error",
      message: "Malformed JSON in request body"
     })
    }

  if (err instanceof ValidationError) {
    const issues = Array.isArray(err.details?.issues)?err.details.issues:[]
   
    
    const logIssues = issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
        code: issue.code,
      }))
    

    const clientError = issues.map((issue) =>({
      field: issue.path.join("."),
      message: issue.message
    }))

    logger.warn("Validation failed", {
      ...requestContext,
      status: 400,
      logIssues,
    });

    return res.status(400).json({
      status: "error",
      message: "Validation error",
      requestId,
      errors: clientError
    });
  }

  const pgError = PG_ERRORS[err.code]

  if(pgError){
    logger.warn(pgError.logMessage, {
      ...requestContext,
      status: pgError.status,
      constraint: err.constraint
    });
    return res.status(pgError.status).json({
      status: "error",
      requestId,
      message: CONSTRAINT_MESSAGES[err.constraint] ?? pgError.message
    })
  } 

  const status = err.statusCode || err.status || 500;

  const errorContext = {
    ...requestContext,
    status,
    name: err.name,
    message: err.message,
    details: err.details,
    stack: status >= 500 ? err.stack : undefined,
  };


  if (status >= 500) {
    logger.error("Request failed", errorContext);

    return res.status(status).json({
      status: "error",
      message: "Internal server error",
      requestId,
    });
  }


  logger.warn("Request failed", errorContext);

  return res.status(status).json({
    status: "error",
    message: err.message,
    requestId,
    ...(process.env.NODE_ENV === "development" && err.details
      ? { details: err.details }
      : {}),
  });
};
