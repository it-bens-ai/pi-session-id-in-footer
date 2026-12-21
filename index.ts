import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const STATUS_KEY = "sid";
const SHORT_ID_LENGTH = 18;
const FORMAT_ENV = "PI_SESSION_ID_FOOTER_FORMAT";
const FULL_FORMAT = "full";

function statusText(ctx: ExtensionContext): string {
  const format = process.env[FORMAT_ENV];
  if (format !== undefined && format !== FULL_FORMAT) {
    throw new Error(`unsupported ${FORMAT_ENV} value "${format}"; expected "${FULL_FORMAT}" or unset`);
  }
  if (!ctx.sessionManager.getSessionFile()) {
    return "sid unsaved";
  }
  const id = ctx.sessionManager.getSessionId();
  const shown = format === FULL_FORMAT ? id : id.slice(0, SHORT_ID_LENGTH);
  return `sid ${shown}`;
}

function refresh(ctx: ExtensionContext): void {
  if (!ctx.hasUI) {
    return;
  }
  ctx.ui.setStatus(STATUS_KEY, statusText(ctx));
}

export default function sessionIdInFooter(pi: ExtensionAPI): void {
  pi.on("session_start", (_event, ctx) => {
    refresh(ctx);
  });
  // A new session gets its file, and therefore its id, on the first message.
  pi.on("turn_end", (_event, ctx) => {
    refresh(ctx);
  });
}
