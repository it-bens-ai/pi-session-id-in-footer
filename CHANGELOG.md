# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- An unrecognized `PI_SESSION_ID_FOOTER_FORMAT` value now throws an error naming the value instead of silently showing the short session ID, also when `ctx.hasUI` is false.
- A new session shows `sid unsaved` until its session file is written on the first message.

## [0.1.0] - 2026-12-21

### Added

- Pi extension that shows the session ID in the footer under the `sid` key: the first 18 characters while the session has a file, `sid unsaved` before, and the full ID with `PI_SESSION_ID_FOOTER_FORMAT=full`.
