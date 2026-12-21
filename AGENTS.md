# pi-session-id-in-footer: agent notes

## Before editing

- Do not commit until asked. Commit messages use Conventional Commits (CONTRIBUTING.md §Development)
- Stage explicit paths only (CONTRIBUTING.md §Development)
- Refuse unrecognized `PI_SESSION_ID_FOOTER_FORMAT` values instead of falling back (README.md §Behavior)
- Keep the `sid` status key and the `sid unsaved` text stable (README.md §Behavior)

## Navigation

- `index.ts`: extension entry registering `session_start` and `turn_end` and writing the `sid` status
- `tests/index.test.ts`: node:test suite driving the extension with fake pi and context objects
- `tests/e2e.test.ts`: node:test suite running the extension in a real `pi --mode rpc` session against a local stub model
- `eslint.config.mjs`: lint config, including the type-only import rule for `index.ts`
- `.agents/extensions/software-writer/`: project extension files for the software-writer skills
- `.github/workflows/ci.yml`: CI running typecheck, lint, tests, and the tarball check
