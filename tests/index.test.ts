import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import extension from "../index.ts";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const SESSION_ID = "0192a8c4-7e3b-7d21-9c4f-2b6e8a1d5c30";
const SHORT_ID = SESSION_ID.slice(0, 18);
const SESSION_FILE = `/tmp/${SESSION_ID}.jsonl`;

type Handler = (event: unknown, ctx: ExtensionContext) => unknown;
type HandlerName = "session_start" | "turn_end";

interface FakePi {
  handlers: Map<string, Handler>;
}

interface StatusCall {
  key: string;
  text: string | undefined;
}

interface FakeSession {
  file: string | undefined;
  id: string;
}

interface FakeContext {
  calls: StatusCall[];
  ctx: ExtensionContext;
  session: FakeSession;
}

interface PackageManifest {
  dependencies?: Record<string, string>;
  keywords?: string[];
  peerDependencies?: Record<string, string>;
  pi?: { extensions?: string[] };
}

function noop(): void {
  // The fake pi has nothing to unsubscribe.
}

function registerOnFakePi(extensionFactory: (pi: ExtensionAPI) => void): FakePi {
  const handlers = new Map<string, Handler>();
  const pi = {
    on: (name: string, handler: Handler) => {
      handlers.set(name, handler);
      return noop;
    },
  };
  extensionFactory(pi as unknown as ExtensionAPI);
  return { handlers };
}

function handlerOf(name: HandlerName): Handler {
  const found = registerOnFakePi(extension).handlers.get(name);
  if (found === undefined) {
    throw new Error(`the extension registered no ${name} handler`);
  }
  return found;
}

function makeContext(options: { hasUI?: boolean; sessionFile?: string; sessionId?: string } = {}): FakeContext {
  const calls: StatusCall[] = [];
  const session: FakeSession = {
    file: options.sessionFile,
    id: options.sessionId ?? SESSION_ID,
  };
  const ctx = {
    hasUI: options.hasUI ?? true,
    sessionManager: {
      getSessionFile: () => session.file,
      getSessionId: () => session.id,
    },
    ui: {
      setStatus: (key: string, text: string | undefined) => {
        calls.push({ key, text });
      },
    },
  };
  return { calls, ctx: ctx as unknown as ExtensionContext, session };
}

function withFooterFormat(value: string | undefined, run: () => void): void {
  const previous = process.env.PI_SESSION_ID_FOOTER_FORMAT;
  if (value === undefined) {
    delete process.env.PI_SESSION_ID_FOOTER_FORMAT;
  } else {
    process.env.PI_SESSION_ID_FOOTER_FORMAT = value;
  }
  try {
    run();
  } finally {
    if (previous === undefined) {
      delete process.env.PI_SESSION_ID_FOOTER_FORMAT;
    } else {
      process.env.PI_SESSION_ID_FOOTER_FORMAT = previous;
    }
  }
}

test("registers session_start and turn_end handlers", () => {
  const { handlers } = registerOnFakePi(extension);
  assert.ok(handlers.has("session_start"));
  assert.ok(handlers.has("turn_end"));
});

test("shows the first 18 characters of the session ID under the sid key", () => {
  const fake = makeContext({ sessionFile: SESSION_FILE });
  handlerOf("session_start")({}, fake.ctx);
  assert.deepEqual(fake.calls, [{ key: "sid", text: `sid ${SHORT_ID}` }]);
});

test("shows sid unsaved without a session file", () => {
  const fake = makeContext({ sessionFile: undefined });
  handlerOf("session_start")({}, fake.ctx);
  assert.deepEqual(fake.calls, [{ key: "sid", text: "sid unsaved" }]);
});

test("shows the full session ID with PI_SESSION_ID_FOOTER_FORMAT=full", () => {
  withFooterFormat("full", () => {
    const fake = makeContext({ sessionFile: SESSION_FILE });
    handlerOf("session_start")({}, fake.ctx);
    assert.deepEqual(fake.calls, [{ key: "sid", text: `sid ${SESSION_ID}` }]);
  });
});

test("keeps the short session ID for an unknown format", () => {
  withFooterFormat("unknown", () => {
    const fake = makeContext({ sessionFile: SESSION_FILE });
    handlerOf("session_start")({}, fake.ctx);
    assert.deepEqual(fake.calls, [{ key: "sid", text: `sid ${SHORT_ID}` }]);
  });
});

test("sets no status when hasUI is false", () => {
  const fake = makeContext({ hasUI: false, sessionFile: SESSION_FILE });
  handlerOf("session_start")({}, fake.ctx);
  assert.deepEqual(fake.calls, []);
});

test("turn_end refreshes the status after the session file appears", () => {
  const fake = makeContext({ sessionFile: undefined });
  const sessionStart = handlerOf("session_start");
  const turnEnd = handlerOf("turn_end");
  sessionStart({}, fake.ctx);
  assert.deepEqual(fake.calls, [{ key: "sid", text: "sid unsaved" }]);
  fake.session.file = SESSION_FILE;
  turnEnd({}, fake.ctx);
  assert.deepEqual(fake.calls, [
    { key: "sid", text: "sid unsaved" },
    { key: "sid", text: `sid ${SHORT_ID}` },
  ]);
});

test("package.json declares the pi package manifest", () => {
  const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as PackageManifest;
  assert.ok(manifest.keywords?.includes("pi-package"));
  assert.deepEqual(manifest.pi?.extensions, ["./index.ts"]);
  assert.deepEqual(manifest.dependencies ?? {}, {});
  assert.equal(manifest.peerDependencies?.["@earendil-works/pi-coding-agent"], "*");
});
