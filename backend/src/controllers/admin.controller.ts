import type { Request, Response, NextFunction } from "express";
import { TenderService } from "../services/tender.service.js";

export class AdminController {
  constructor(private readonly tenderService = new TenderService()) {}

  getDashboard = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.tenderService.getAdminDashboardData();
      res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  };

  publishTender = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tender = await this.tenderService.publishTender(req.body);
      res.status(201).json({ success: true, tender });
    } catch (err) {
      next(err);
    }
  };
}
