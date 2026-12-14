import { paginationQuerySchema } from "@tender-copilot/shared";
import { UnauthorizedError } from "../errors/AppError.js";
import { TenderService } from "../services/tender.service.js";
export class TenderController {
    service;
    constructor(service = new TenderService()) {
        this.service = service;
    }
    list = async (req, res, next) => {
        try {
            if (!req.supabase)
                throw new UnauthorizedError();
            const query = res.locals.validatedQuery ??
                paginationQuerySchema.parse(req.query);
            const result = await this.service.listActiveTenders(req.supabase, query);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    };
}
//# sourceMappingURL=tender.controller.js.map