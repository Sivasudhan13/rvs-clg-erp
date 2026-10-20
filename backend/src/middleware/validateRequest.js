import ApiError from '../utils/ApiError.js';

/**
 * Request validation middleware factory using Zod schemas.
 * @param {import('zod').ZodObject} schema - Zod schema with optional body/params/query keys
 * @returns {Function} Express middleware
 */
const validateRequest = (schema) => (req, _res, next) => {
  const toValidate = {};
  if (schema.shape?.body !== undefined) toValidate.body = req.body;
  if (schema.shape?.params !== undefined) toValidate.params = req.params;
  if (schema.shape?.query !== undefined) toValidate.query = req.query;

  // If schema has no nested structure, treat entire schema as body validator
  const isFlat = !schema.shape?.body && !schema.shape?.params && !schema.shape?.query;
  const dataToValidate = isFlat ? req.body : toValidate;

  const result = schema.safeParse(dataToValidate);

  if (!result.success) {
    const formatted = result.error.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return next(ApiError.badRequest('Validation failed', formatted));
  }

  // Replace request data with parsed (coerced) values
  if (isFlat) {
    req.body = result.data;
  } else {
    if (result.data.body !== undefined) req.body = result.data.body;
    if (result.data.params !== undefined) req.params = result.data.params;
    if (result.data.query !== undefined) req.query = result.data.query;
  }

  next();
};

export default validateRequest;
