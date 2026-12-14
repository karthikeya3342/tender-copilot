export class HealthController {
    getHealth(_req, res) {
        res.status(200).json({
            status: "ok",
            service: "tender-copilot-api",
            timestamp: new Date().toISOString(),
        });
    }
}
//# sourceMappingURL=health.controller.js.map