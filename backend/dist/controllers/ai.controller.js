import { AiService } from "../services/ai.service.js";
export class AiController {
    service;
    constructor(service = new AiService()) {
        this.service = service;
    }
    analyzePdf = async (req, res, next) => {
        try {
            const { fileBase64, mimeType } = req.body;
            const result = await this.service.analyzeTenderPdf(fileBase64, mimeType);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    };
    compliance = async (req, res, next) => {
        try {
            const { fileBase64, mimeType, mandatoryDocs } = req.body;
            const result = await this.service.checkDocumentCompliance(fileBase64, mimeType, mandatoryDocs);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    };
    detailedSummary = async (req, res, next) => {
        try {
            const { tender, msme, lang } = req.body;
            const result = await this.service.generateDetailedSummary(tender, msme, lang);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    };
    chat = async (req, res, next) => {
        try {
            const { messages, tender, msme, lang } = req.body;
            const result = await this.service.sendTenderChatMessage(messages, tender, msme, lang);
            res.status(200).json(result);
        }
        catch (err) {
            next(err);
        }
    };
    translate = async (req, res, next) => {
        try {
            const { text } = req.body;
            const translated = await this.service.translateToKannada(text);
            res.status(200).json({ translated });
        }
        catch (err) {
            next(err);
        }
    };
}
//# sourceMappingURL=ai.controller.js.map