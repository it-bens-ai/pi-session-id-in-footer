# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.1] - 2026-12-21

### Changed

- Updated the pinned `@earendil-works/pi-coding-agent` development dependency to `1.11.0`.

## [1.0.0] - 2026-12-21

### Added

- Pi extension that shows the session ID in the footer under the `sid` key: the first 18 characters once the session file exists, `sid unsaved` before that (including a new session until its file is written on the first message), and the full ID with `PI_SESSION_ID_FOOTER_FORMAT=full`.
- An unrecognized `PI_SESSION_ID_FOOTER_FORMAT` value throws `unsupported PI_SESSION_ID_FOOTER_FORMAT value "<value>"; expected "full" or unset` in every mode, including when `ctx.hasUI` is false.
