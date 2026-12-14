import app from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./lib/logger.js";
app.listen(env.PORT, () => {
    logger.info("backend_started", {
        port: env.PORT,
        nodeEnv: env.NODE_ENV,
    });
});
//# sourceMappingURL=server.js.map