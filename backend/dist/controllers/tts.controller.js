import { ttsQuerySchema } from "@tender-copilot/shared";
import { TtsService } from "../services/tts.service.js";
export class TtsController {
    service;
    constructor(service = new TtsService()) {
        this.service = service;
    }
    synthesize = async (req, res, next) => {
        try {
            const { text, lang } = res.locals.validatedQuery ??
                ttsQuerySchema.parse(req.query);
            const audio = await this.service.synthesizeSpeech(text, lang);
            res.setHeader("Content-Type", "audio/mpeg");
            res.setHeader("Cache-Control", "public, max-age=3600");
            res.status(200).send(audio);
        }
        catch (err) {
            next(err);
        }
    };
}
//# sourceMappingURL=tts.controller.js.map