# Implementation artifacts

Outputs from **implementation** workflows (BMad + this repo’s conventions). **Planning** specs live in `../planning-artifacts/`.

Typical contents:

| Kind | Source | Notes |
|------|--------|--------|
| Sprint tracking | `bmad-sprint-planning` | `sprint-status.yaml` — epic/story state machine |
| Story packs | `bmad-create-story` (`[CS]`) | e.g. `1-1-initialize-full-stack-project-structure.md` — status tracked in `sprint-status.yaml` |
| Story context files | `bmad-create-story` | Per-story implementation packs |
| **AI integration log** | Human + agent discipline | See `ai-integration-log.md` |

Do **not** store secrets, tokens, or production credentials here (or in the AI log).
