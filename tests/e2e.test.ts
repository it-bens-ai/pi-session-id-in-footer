import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import type { AddressInfo } from "node:net";

const STUB_MODEL_ID = "stub-model";
const STUB_REPLY = "stub reply";

interface RpcRecord {
  method?: string;
  statusKey?: string;
  statusText?: string;
  type: string;
}

interface StubModelServer {
  baseUrl: string;
  close: () => Promise<void>;
  requestCount: () => number;
}

interface RpcRun {
  exitCode: number | undefined;
  records: RpcRecord[];
  stderr: string;
}

function resolvePiCli(): string {
  const packageDirectory = fileURLToPath(new URL("../node_modules/@earendil-works/pi-coding-agent", import.meta.url));
  const manifest = JSON.parse(readFileSync(join(packageDirectory, "package.json"), "utf8")) as {
    bin: { pi: string };
  };
  return join(packageDirectory, manifest.bin.pi);
}

function completionChunk(delta: Record<string, string>, finishReason?: string): string {
  return `data: ${JSON.stringify({
    choices: [{ delta, finish_reason: finishReason, index: 0 }],
    created: 0,
    id: "stub-completion",
    model: STUB_MODEL_ID,
    object: "chat.completion.chunk",
  })}\n\n`;
}

async function startStubModelServer(): Promise<StubModelServer> {
  let requests = 0;
  const server = createServer((request, response) => {
    request.resume();
    request.on("end", () => {
      requests += 1;
      response.writeHead(200, { "content-type": "text/event-stream" });
      response.write(completionChunk({ content: "", role: "assistant" }));
      response.write(completionChunk({ content: STUB_REPLY }));
      response.write(completionChunk({}, "stop"));
      response.end("data: [DONE]\n\n");
    });
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${String(port)}/v1`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      }),
    requestCount: () => requests,
  };
}

async function runRpcSession(root: string, modelBaseUrl: string): Promise<RpcRun> {
  const agentDirectory = join(root, "agent");
  mkdirSync(agentDirectory, { recursive: true });
  writeFileSync(
    join(agentDirectory, "models.json"),
    JSON.stringify({
      providers: {
        stub: {
          api: "openai-completions",
          apiKey: "stub-key",
          baseUrl: modelBaseUrl,
          models: [{ contextWindow: 128_000, id: STUB_MODEL_ID, maxTokens: 4096, name: "Stub Model" }],
        },
      },
    }),
  );
  const env = { ...process.env };
  delete env.PI_SESSION_ID_FOOTER_FORMAT;
  env.PI_CODING_AGENT_DIR = agentDirectory;
  const child = spawn(
    process.execPath,
    [
      resolvePiCli(),
      "--mode",
      "rpc",
      "--offline",
      "--session-dir",
      join(root, "sessions"),
      "-e",
      fileURLToPath(new URL("../index.ts", import.meta.url)),
      "--provider",
      "stub",
      "--model",
      `stub/${STUB_MODEL_ID}`,
    ],
    { cwd: root, env, stdio: ["pipe", "pipe", "pipe"] },
  );
  const records: RpcRecord[] = [];
  let pending = "";
  let stderr = "";
  const exited = new Promise<number | undefined>((resolve, reject) => {
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`pi did not settle within 30 seconds\n${stderr}`));
    }, 30_000);
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (data: string) => {
      pending += data;
      const lines = pending.split("\n");
      pending = lines.pop() ?? "";
      for (const line of lines) {
        if (line.trim() === "") {
          continue;
        }
        const record = JSON.parse(line) as RpcRecord;
        records.push(record);
        if (record.type === "agent_settled") {
          child.stdin.end();
        }
      }
    });
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (data: string) => {
      stderr += data;
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve(code ?? undefined);
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });
  child.stdin.write(`${JSON.stringify({ id: "e2e", message: "hi", type: "prompt" })}\n`);
  const exitCode = await exited;
  return { exitCode, records, stderr };
}

function readSessionId(root: string): string {
  const sessionsDirectory = join(root, "sessions");
  const sessionFile = readdirSync(sessionsDirectory).find((name) => name.endsWith(".jsonl"));
  assert.ok(sessionFile, `no session file in ${sessionsDirectory}`);
  const header = readFileSync(join(sessionsDirectory, sessionFile), "utf8").split("\n", 1)[0] ?? "";
  const parsed = JSON.parse(header) as { id?: string };
  assert.ok(parsed.id, `session file ${sessionFile} has no id`);
  return parsed.id;
}

test("writes the sid status with the session ID in a real Pi session", { timeout: 30_000 }, async () => {
  const root = mkdtempSync(join(tmpdir(), "pi-session-id-e2e-"));
  const modelServer = await startStubModelServer();
  try {
    const { exitCode, records, stderr } = await runRpcSession(root, modelServer.baseUrl);

    assert.equal(exitCode, 0, stderr);
    assert.equal(modelServer.requestCount(), 1, stderr);
    const sessionId = readSessionId(root);
    const statuses = records.filter(
      (record) => record.type === "extension_ui_request" && record.method === "setStatus" && record.statusKey === "sid",
    );
    assert.deepEqual(
      statuses.map((record) => record.statusText),
      ["sid unsaved", `sid ${sessionId.slice(0, 18)}`],
    );
  } finally {
    await modelServer.close();
    rmSync(root, { force: true, recursive: true });
  }
});
