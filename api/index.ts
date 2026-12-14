import type { IncomingMessage, ServerResponse } from "http";

const appPromise = import("../backend/dist/app.js").then((mod) => mod.default);

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const app = await appPromise;
  return app(req, res);
}
