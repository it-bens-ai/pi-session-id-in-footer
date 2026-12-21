## Named-value assignments

- `project.stacks` = `typescript`
- `code.footgun_additions` =
  - pi packages: import only as types (`import type`) — the package has no runtime dependencies and ships `index.ts` through Node's type stripping; eslint `@typescript-eslint/no-restricted-imports` rejects value imports from `@earendil-works/*` in `index.ts`
  - non-erasable TypeScript syntax (`enum`, parameter properties, `namespace`) — `erasableSyntaxOnly` and Node's type stripping reject it
  - extensionless relative imports — `allowImportingTsExtensions` and Node ESM require `.ts` (for example `../index.ts`)
- `code.export_conventions` = the package's only public surface is the default export of `index.ts`, declared in `package.json` `pi.extensions`. Keep helpers module-local.
- `code.dead_code_check` = `npm run lint` (eslint `@typescript-eslint/no-unused-vars`; reports unused locals, imports and private members, not unused exports)
- `docs.surfaces` =
  | Surface | Owns | Shape | Single-owner |
  |---|---|---|---|
  | `README.md` | user-facing behavior, requirements, install and license | prose with fixed `##` sections: `Behavior`, `Requirements`, `Install`, `License` | enforced |
  | `CONTRIBUTING.md` | development workflow commands and commit rules | prose with fixed `##` sections: `Development` | enforced |
  | `CHANGELOG.md` | release history | Keep a Changelog headings: `[Unreleased]` plus dated version sections with `Added`/`Changed`/`Fixed` | exempt: a release record restates shipped changes by design |
  | `AGENTS.md` | pointer-only map from agents into README.md and CONTRIBUTING.md | pointer skeleton: `# pi-session-id-in-footer: agent notes`, `## Before editing` bullets ending `(<file> §<heading>)`, `## Navigation` flat file map | enforced |
- `domain.terms` = `sid` (the footer status key), `session file` (the file at the path from `getSessionFile()`), `session ID`
