# pi-session-id-in-footer: agent notes

## Before editing

- Run `npm run typecheck`, `npm run lint`, and `npm test` before asking for review (README.md §Development)
- Do not commit until asked; commit messages use Conventional Commits (README.md §Development)
- Stage explicit paths only and keep `.pi/settings.json` packages unfiltered (README.md §Development)
- Import pi packages as types only; the package has no runtime dependencies (README.md §Requirements)
- Keep `.ts` import extensions and erasable TypeScript syntax only (README.md §Requirements)
- Refuse unrecognized `PI_SESSION_ID_FOOTER_FORMAT` values instead of falling back (README.md §Behavior)
- Keep the `sid` status key and the `sid unsaved` text stable (README.md §Behavior)

## Navigation

- `index.ts`: extension entry registering `session_start` and `turn_end` and writing the `sid` status
- `tests/index.test.ts`: node:test suite driving the extension with fake pi and context objects
- `eslint.config.mjs`: lint config, including the type-only import rule for `index.ts`
- `.agents/extensions/software-writer/`: project extension files for the software-writer skills
- `.github/workflows/ci.yml`: CI running typecheck, lint, tests, and the tarball check
