import { TenderService } from "../services/tender.service.js";
export class AdminController {
    tenderService;
    constructor(tenderService = new TenderService()) {
        this.tenderService = tenderService;
    }
    getDashboard = async (_req, res, next) => {
        try {
            const data = await this.tenderService.getAdminDashboardData();
            res.status(200).json(data);
        }
        catch (err) {
            next(err);
        }
    };
    publishTender = async (req, res, next) => {
        try {
            const tender = await this.tenderService.publishTender(req.body);
            res.status(201).json({ success: true, tender });
        }
        catch (err) {
            next(err);
        }
    };
}
//# sourceMappingURL=admin.controller.js.map