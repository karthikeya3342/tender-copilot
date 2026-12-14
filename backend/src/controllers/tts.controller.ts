import type { Request, Response, NextFunction } from "express";
import { ttsQuerySchema } from "@tender-copilot/shared";
import { TtsService } from "../services/tts.service.js";

export class TtsController {
  constructor(private readonly service = new TtsService()) {}

  synthesize = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { text, lang } =
        (res.locals.validatedQuery as ReturnType<typeof ttsQuerySchema.parse>) ??
        ttsQuerySchema.parse(req.query);
      const audio = await this.service.synthesizeSpeech(text, lang);
      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.status(200).send(audio);
    } catch (err) {
      next(err);
    }
  };
}
