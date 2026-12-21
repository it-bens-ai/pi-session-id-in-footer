import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import extension from "../index.ts";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const SESSION_ID = "0192a8c4-7e3b-7d21-9c4f-2b6e8a1d5c30";
const SHORT_ID = SESSION_ID.slice(0, 18);

type Handler = (event: unknown, ctx: ExtensionContext) => unknown;
type HandlerName = "session_start" | "turn_end";

interface FakePi {
  handlers: Map<string, Handler>;
}

interface StatusCall {
  key: string;
  text: string | undefined;
}

interface FakeContext {
  calls: StatusCall[];
  ctx: ExtensionContext;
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

function makeSessionFile(t: TestContext, options: { exists?: boolean } = {}): string {
  const directory = mkdtempSync(join(tmpdir(), "pi-session-id-footer-"));
  t.after(() => {
    rmSync(directory, { force: true, recursive: true });
  });
  const file = join(directory, `${SESSION_ID}.jsonl`);
  if (options.exists !== false) {
    writeFileSync(file, "");
  }
  return file;
}

function makeContext(options: { hasUI?: boolean; sessionFile?: string; sessionId?: string } = {}): FakeContext {
  const calls: StatusCall[] = [];
  const ctx = {
    hasUI: options.hasUI ?? true,
    sessionManager: {
      getSessionFile: () => options.sessionFile,
      getSessionId: () => options.sessionId ?? SESSION_ID,
    },
    ui: {
      setStatus: (key: string, text: string | undefined) => {
        calls.push({ key, text });
      },
    },
  };
  return { calls, ctx: ctx as unknown as ExtensionContext };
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

test("shows the first 18 characters of the session ID under the sid key", (t) => {
  const fake = makeContext({ sessionFile: makeSessionFile(t) });
  handlerOf("session_start")({}, fake.ctx);
  assert.deepEqual(fake.calls, [{ key: "sid", text: `sid ${SHORT_ID}` }]);
});

test("shows sid unsaved without a session file", () => {
  const fake = makeContext({ sessionFile: undefined });
  handlerOf("session_start")({}, fake.ctx);
  assert.deepEqual(fake.calls, [{ key: "sid", text: "sid unsaved" }]);
});

test("shows sid unsaved while the session file does not exist yet", (t) => {
  const fake = makeContext({ sessionFile: makeSessionFile(t, { exists: false }) });
  handlerOf("session_start")({}, fake.ctx);
  assert.deepEqual(fake.calls, [{ key: "sid", text: "sid unsaved" }]);
});

test("shows the full session ID with PI_SESSION_ID_FOOTER_FORMAT=full", (t) => {
  withFooterFormat("full", () => {
    const fake = makeContext({ sessionFile: makeSessionFile(t) });
    handlerOf("session_start")({}, fake.ctx);
    assert.deepEqual(fake.calls, [{ key: "sid", text: `sid ${SESSION_ID}` }]);
  });
});

test("refuses an unknown PI_SESSION_ID_FOOTER_FORMAT value", () => {
  withFooterFormat("unknown", () => {
    const fake = makeContext();
    assert.throws(() => handlerOf("session_start")({}, fake.ctx), {
      message: 'unsupported PI_SESSION_ID_FOOTER_FORMAT value "unknown"; expected "full" or unset',
      name: "Error",
    });
    assert.deepEqual(fake.calls, []);
  });
});

test("refuses an unknown PI_SESSION_ID_FOOTER_FORMAT value when hasUI is false", () => {
  withFooterFormat("unknown", () => {
    const fake = makeContext({ hasUI: false });
    assert.throws(() => handlerOf("session_start")({}, fake.ctx), {
      message: 'unsupported PI_SESSION_ID_FOOTER_FORMAT value "unknown"; expected "full" or unset',
      name: "Error",
    });
    assert.deepEqual(fake.calls, []);
  });
});

test("sets no status when hasUI is false", (t) => {
  const fake = makeContext({ hasUI: false, sessionFile: makeSessionFile(t) });
  handlerOf("session_start")({}, fake.ctx);
  assert.deepEqual(fake.calls, []);
});

test("turn_end refreshes the status after the session file appears", (t) => {
  const sessionFile = makeSessionFile(t, { exists: false });
  const fake = makeContext({ sessionFile });
  const sessionStart = handlerOf("session_start");
  const turnEnd = handlerOf("turn_end");
  sessionStart({}, fake.ctx);
  assert.deepEqual(fake.calls, [{ key: "sid", text: "sid unsaved" }]);
  writeFileSync(sessionFile, "");
  turnEnd({}, fake.ctx);
  assert.deepEqual(fake.calls, [
    { key: "sid", text: "sid unsaved" },
    { key: "sid", text: `sid ${SHORT_ID}` },
  ]);
});
