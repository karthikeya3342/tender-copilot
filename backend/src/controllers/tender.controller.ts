import type { Request, Response, NextFunction } from "express";
import { paginationQuerySchema } from "@tender-copilot/shared";
import { UnauthorizedError } from "../errors/AppError.js";
import { TenderService } from "../services/tender.service.js";

export class TenderController {
  constructor(private readonly service = new TenderService()) {}

  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.supabase) throw new UnauthorizedError();
      const query =
        (res.locals.validatedQuery as ReturnType<typeof paginationQuerySchema.parse>) ??
        paginationQuerySchema.parse(req.query);
      const result = await this.service.listActiveTenders(req.supabase, query);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };
}
