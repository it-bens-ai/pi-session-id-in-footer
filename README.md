# Session ID in Footer

![Pi footer with the sid status showing the first 18 characters of the session ID](./.github/assets/footer.png)

Pi extension that shows the session ID in the footer.

## Behavior

Once Pi has written the session file, the footer shows the first 18 characters of the session ID:

```text
sid 0192a8c4-7e3b-7d21
```

Before that, the footer shows `sid unsaved`.

To show the full session ID instead, start Pi with `PI_SESSION_ID_FOOTER_FORMAT=full`:

```bash
PI_SESSION_ID_FOOTER_FORMAT=full pi
```

Any other value of `PI_SESSION_ID_FOOTER_FORMAT` throws `unsupported PI_SESSION_ID_FOOTER_FORMAT value "<value>"; expected "full" or unset` in every mode. Print and JSON mode have no UI, so the extension sets no status there.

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

## License

[MIT](./LICENSE).
