## Named-value assignments

- `project.stacks` = `typescript`
- `tests.frameworks` = `node:test` with `node:assert/strict`, run by `npm test` (`node --test "tests/*.test.ts"`); no third-party test dependency
- `tests.fixture_sources` =
  | Helper | Kind | Where | What it builds |
  |---|---|---|---|
  | `registerOnFakePi` | fake-pi factory | `tests/index.test.ts` | captured event-handler map from a minimal `ExtensionAPI` with `on` |
  | `makeContext` | fake-context factory | `tests/index.test.ts` | `ExtensionContext` stub recording `ui.setStatus` calls, with a session file path and ID |
  | `makeSessionFile` | temp session-file helper | `tests/index.test.ts` | a temp-directory session-file path, written unless `exists` is false, removed in `t.after` |
  | `handlerOf` | handler lookup | `tests/index.test.ts` | the handler registered for `session_start` or `turn_end` |
  | `withFooterFormat` | env scope helper | `tests/index.test.ts` | runs a callback with `PI_SESSION_ID_FOOTER_FORMAT` set and restores the previous value |
- `tests.parallelism` = `node --test` runs test files in parallel processes and tests within one file sequentially. Tests in a file share `process.env` and must scope and restore any change, as `withFooterFormat` does.
