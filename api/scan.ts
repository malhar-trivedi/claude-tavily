import { app } from "../server/src/server.js";

const handle = (req: Request) => app.fetch(req);
export const GET = handle;
export const POST = handle;
