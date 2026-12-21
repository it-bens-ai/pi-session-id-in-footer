## Named-value assignments

- `docs.surfaces` =
  | Surface | Owns | Shape | Single-owner |
  |---|---|---|---|
  | `README.md` | user-facing behavior, requirements, install and license | prose with fixed `##` sections: `Behavior`, `Requirements`, `Install`, `License` | enforced |
  | `CONTRIBUTING.md` | development workflow commands and commit rules | prose with fixed `##` sections: `Development` | enforced |
  | `CHANGELOG.md` | release history | Keep a Changelog headings: `[Unreleased]` plus dated version sections with `Added`/`Changed`/`Fixed` | exempt: a release record restates shipped changes by design |
  | `AGENTS.md` | pointer-only map from agents into README.md and CONTRIBUTING.md | pointer skeleton: `# pi-session-id-in-footer: agent notes`, `## Before editing` bullets ending `(<file> §<heading>)`, `## Navigation` flat file map | enforced |
- `docs.pointer_file` = `AGENTS.md`
- `docs.changelog` = `CHANGELOG.md`
- `docs.jargon_home` = `README.md`
