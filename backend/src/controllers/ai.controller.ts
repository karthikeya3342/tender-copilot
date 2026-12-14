import type { Request, Response, NextFunction } from "express";
import { AiService } from "../services/ai.service.js";

export class AiController {
  constructor(private readonly service = new AiService()) {}

  analyzePdf = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { fileBase64, mimeType } = req.body;
      const result = await this.service.analyzeTenderPdf(fileBase64, mimeType);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  compliance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { fileBase64, mimeType, mandatoryDocs } = req.body;
      const result = await this.service.checkDocumentCompliance(
        fileBase64,
        mimeType,
        mandatoryDocs
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  detailedSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { tender, msme, lang } = req.body;
      const result = await this.service.generateDetailedSummary(tender, msme, lang);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  chat = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { messages, tender, msme, lang } = req.body;
      const result = await this.service.sendTenderChatMessage(messages, tender, msme, lang);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  translate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { text } = req.body;
      const translated = await this.service.translateToKannada(text);
      res.status(200).json({ translated });
    } catch (err) {
      next(err);
    }
  };
}
