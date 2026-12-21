## Named-value assignments

- `docs.surfaces` =
  | Surface | Owns | Shape | Single-owner |
  |---|---|---|---|
  | `README.md` | user-facing behavior, requirements, install and development workflow rules | prose with fixed `##` sections: `Behavior`, `Requirements`, `Install`, `Development`, `License` | enforced |
  | `CHANGELOG.md` | release history | Keep a Changelog headings: `[Unreleased]` plus dated version sections with `Added`/`Changed`/`Fixed` | exempt: a release record restates shipped changes by design |
  | `AGENTS.md` | pointer-only map from agents into README.md | pointer skeleton: `# pi-session-id-in-footer: agent notes`, `## Before editing` bullets ending `(README.md §<heading>)`, `## Navigation` flat file map | enforced |
- `docs.pointer_file` = `AGENTS.md`
- `docs.changelog` = `CHANGELOG.md`
- `docs.jargon_home` = `README.md`
