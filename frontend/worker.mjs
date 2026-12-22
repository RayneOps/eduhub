// Keep OpenNext in charge of all HTTP requests. Cron runs separately from user traffic.
import app from "./.open-next/worker.js";
export * from "./.open-next/worker.js";
import {dispatch} from "./dispatch.mjs";
export default {
  fetch: app.fetch,
  async scheduled(_event, env) {
    await dispatch(env);
  }
};
