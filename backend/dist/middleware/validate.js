import { ValidationError } from "../errors/AppError.js";
export function validateBody(schema) {
    return (req, _res, next) => {
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
            const msg = parsed.error.issues
                .map((i) => `${i.path.join(".") || "body"}: ${i.message}`)
                .join("; ");
            next(new ValidationError(msg));
            return;
        }
        req.body = parsed.data;
        next();
    };
}
export function validateQuery(schema) {
    return (req, res, next) => {
        const parsed = schema.safeParse(req.query);
        if (!parsed.success) {
            const msg = parsed.error.issues
                .map((i) => `${i.path.join(".") || "query"}: ${i.message}`)
                .join("; ");
            next(new ValidationError(msg));
            return;
        }
        res.locals.validatedQuery = parsed.data;
        next();
    };
}
//# sourceMappingURL=validate.js.map