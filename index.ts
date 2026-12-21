import { existsSync } from "node:fs";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const STATUS_KEY = "sid";
const SHORT_ID_LENGTH = 18;
const FORMAT_ENV = "PI_SESSION_ID_FOOTER_FORMAT";
const FULL_FORMAT = "full";

function formatFromEnvironment(): string | undefined {
  const format = process.env[FORMAT_ENV];
  if (format !== undefined && format !== FULL_FORMAT) {
    throw new Error(`unsupported ${FORMAT_ENV} value "${format}"; expected "${FULL_FORMAT}" or unset`);
  }
  return format;
}

function statusText(ctx: ExtensionContext, format: string | undefined): string {
  const sessionFile = ctx.sessionManager.getSessionFile();
  if (sessionFile === undefined || !existsSync(sessionFile)) {
    return "sid unsaved";
  }
  const id = ctx.sessionManager.getSessionId();
  const shown = format === FULL_FORMAT ? id : id.slice(0, SHORT_ID_LENGTH);
  return `sid ${shown}`;
}

function refresh(ctx: ExtensionContext): void {
  const format = formatFromEnvironment();
  if (ctx.hasUI) {
    ctx.ui.setStatus(STATUS_KEY, statusText(ctx, format));
  }
}
export default function sessionIdInFooter(pi: ExtensionAPI): void {
  pi.on("session_start", (_event, ctx) => {
    refresh(ctx);
  });
  // A new session's file is written on the first message, so refresh once it exists.
  pi.on("turn_end", (_event, ctx) => {
    refresh(ctx);
  });
}
