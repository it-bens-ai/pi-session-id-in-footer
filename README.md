# Session ID in Footer

![Pi footer with the sid status showing the first 18 characters of the session ID](./.github/assets/footer.png)

Pi extension that shows the session ID in the footer.

## Behavior

The extension writes the status key `sid` on `session_start` and on `turn_end`.

- While the session file does not exist yet, the footer shows `sid unsaved`.
- Once the session file exists, the footer shows `sid` followed by the first 18 characters of the session ID, for example `sid 0192a8c4-7e3b-7d21`.
- With `PI_SESSION_ID_FOOTER_FORMAT=full`, the footer shows the full session ID instead.
- With any other value of `PI_SESSION_ID_FOOTER_FORMAT`, the extension throws `unsupported PI_SESSION_ID_FOOTER_FORMAT value "<value>"; expected "full" or unset` and sets no status.

When `ctx.hasUI` is false, for example in print or JSON mode, the extension sets no status.

## Requirements

- Node.js >=22.19.0
- Tested with Pi 1.10.0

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

Do not commit until asked. Commit messages use Conventional Commits. Stage explicit paths only.

## License

[MIT](./LICENSE).
