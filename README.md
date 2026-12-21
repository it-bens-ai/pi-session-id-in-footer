# pi-session-id-in-footer

Pi extension that shows the session ID in the footer.

## Behavior

The extension writes the status key `sid` on `session_start` and on `turn_end`.

- While the session has no file, the footer shows `sid unsaved`.
- Once the session has a file, the footer shows `sid` followed by the first 18 characters of the session ID, for example `sid 0192a8c4-7e3b-7d21`.
- With `PI_SESSION_ID_FOOTER_FORMAT=full`, the footer shows the full session ID instead.
- With any other value of `PI_SESSION_ID_FOOTER_FORMAT`, the extension throws `unsupported PI_SESSION_ID_FOOTER_FORMAT value "<value>"; expected "full" or unset` and sets no status.

When `ctx.hasUI` is false, for example in print or JSON mode, the extension sets no status.

## Requirements

- Node.js >=22.19.0
- Tested with Pi 1.10.0
- No runtime dependencies; `index.ts` imports pi packages only as types
- Node runs `index.ts` and the tests by type stripping: relative imports keep the `.ts` extension and non-erasable TypeScript syntax (`enum`, parameter properties, `namespace`) is unavailable

## Install

```bash
pi install npm:@it-bens-ai/pi-session-id-in-footer
```

To install from the Git repository instead:

```bash
pi install git:github.com/it-bens-ai/pi-session-id-in-footer
```

## Development

```bash
npm install
npm run typecheck
npm run lint
npm test
```

Run `npm run typecheck`, `npm run lint`, and `npm test` before asking for review. Do not commit until asked; commit messages use Conventional Commits. Stage explicit paths only and never stage `.pi/npm/`, `node_modules/`, `.bats/`, or other ignored files. Keep the packages in `.pi/settings.json` unfiltered.

## License

[MIT](./LICENSE).
