# AltoFlow MCP Server (`altoflow-mcp`)

[![siegdev/altoflow-mcp MCP server](https://glama.ai/mcp/servers/siegdev/altoflow-mcp/badges/score.svg)](https://glama.ai/mcp/servers/siegdev/altoflow-mcp)

Official [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server and `stdio` bridge for **[AltoFlow](https://altoflow.app)** — automatic focus-time protection on Google Calendar, Slack & Zoom Do Not Disturb sync, private multi-account Calendar Sync, public booking links, and two-way task scheduling (Todoist, Linear, Notion).

- **Website:** [https://altoflow.app](https://altoflow.app)
- **Developer Docs & REST API:** [https://altoflow.app/developers](https://altoflow.app/developers)
- **Glama MCP Listing:** [https://glama.ai/mcp/servers/siegdev/altoflow-mcp](https://glama.ai/mcp/servers/siegdev/altoflow-mcp) (browse all 17 tools, check quality score, or test online with [MCP Inspector](https://glama.ai/mcp/inspector))
- **OpenAPI 3.1 Spec:** [`openapi.json`](./openapi.json) (`https://altoflow.app/api/v1/openapi.json`)
- **Remote Streamable HTTP Endpoint:** `https://altoflow.app/api/mcp`

---

## Get an API Key

1. Sign in to [AltoFlow](https://altoflow.app) (includes a 7-day no-card Pro trial + permanent Free plan).
2. Open **[Settings → Developers](https://altoflow.app/app/settings/developers)** and create an API key (`af_live_...`).
   - Choose **`read`** scope if you only want your AI assistant to inspect your calendar, focus summary, tasks, habits, and booking links.
   - Choose **`read + write`** scope to let your assistant create, schedule, place, complete, or update tasks and habits on your Google Calendar.

---

## Quickstart

### Option A — Remote Streamable HTTP (Recommended, Zero Install)

For MCP clients that natively support Streamable HTTP (`Claude Code`, `Cursor`, `OpenCode`, `VS Code / GitHub Copilot`, `Windsurf`):

#### Claude Code CLI
```bash
claude mcp add --transport http altoflow https://altoflow.app/api/mcp \
  --header "Authorization: Bearer af_live_YOUR_KEY_HERE"
```

#### Cursor / VS Code (`mcp.json`)
```json
{
  "mcpServers": {
    "altoflow": {
      "type": "http",
      "url": "https://altoflow.app/api/mcp",
      "headers": {
        "Authorization": "Bearer af_live_YOUR_KEY_HERE"
      }
    }
  }
}
```

#### OpenCode (`opencode.json`)
```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "altoflow": {
      "type": "remote",
      "url": "https://altoflow.app/api/mcp",
      "oauth": false,
      "headers": {
        "Authorization": "Bearer {env:ALTOFLOW_API_KEY}"
      }
    }
  }
}
```

---

### Option B — Local `stdio` Bridge (`Claude Desktop` & `stdio`-only clients)

This repository ships a zero-dependency Node.js `stdio` ↔ HTTP bridge (`dist/cli.js`) so any `stdio`-only MCP client can connect immediately via `npx` without installing native packages:

#### Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "altoflow": {
      "command": "npx",
      "args": ["-y", "github:siegdev/altoflow-mcp"],
      "env": {
        "ALTOFLOW_API_KEY": "af_live_YOUR_KEY_HERE"
      }
    }
  }
}
```

---

## Available MCP Tools (17)

### Read Tools (`read` scope)

| Tool | Description |
|---|---|
| `get_account` | Returns the user's home IANA time zone, current local time, plan tier, weekly focus goal, and working hours. Assistants call this first to resolve relative dates. |
| `get_agenda` | Lists events across connected Google Calendars for a date range (default: today, max 62 days), categorized into `focus`, `meeting`, `habit`, `task`, `personal`, `outOfOffice`, or `other`, with video join links when available. **Privacy:** titles, categories, and times only — never event descriptions, locations, or guest emails. |
| `get_time_summary` | Aggregates total minutes per category (`focus`, `meeting`, `habit`, `task`, `personal`) over a date range alongside the weekly focus goal. |
| `list_tasks` | Lists tasks (`open`, `backlog`, `scheduled`, `done`, or `all`) with worked/remaining minutes, next scheduled calendar block, `atRisk` deadline warnings, and external source links (`todoist`, `linear`, `notion`). |
| `list_habits` | Lists recurring habits (e.g., Lunch, Gym, Reading) with their time windows, active/paused state, and Slack status emoji. |
| `list_booking_links` | Lists public scheduling links (Calendly-style) and their shareable URLs. |

### Write Tools (`write` scope — automatically omitted for read-only keys)

| Tool | Description |
|---|---|
| `create_task` | Creates a task and (by default) automatically schedules 30–120 min work chunks onto free Google Calendar slots before the due date, outranking flexible focus blocks without ever overlapping meetings or habits. |
| `update_task` | Updates title, duration, priority, due date, description, tags, or `splittable` flag, automatically re-planning calendar chunks when placement parameters change. |
| `schedule_task` | Moves a `backlog` task onto the calendar before its deadline. |
| `place_task` | Pins a manual task block at an exact ISO `start`–`end` window (`[AltoFlow-Manual]`), which the automatic scheduler preserves. |
| `add_task_time` | Adds 15–480 extra minutes to an in-progress task and schedules the additional blocks. |
| `complete_task` | Marks a task done, removes its upcoming calendar blocks (keeping past blocks as worked-time history), and syncs completion two-way to **Todoist**, **Linear**, or **Notion**. |
| `reopen_task` | Moves a task back to the backlog (and reopens it in Todoist/Linear/Notion if previously completed), clearing future blocks. |
| `delete_task` | Deletes a task and its upcoming blocks (or unlinks imported Todoist/Linear/Notion tasks cleanly). |
| `create_habit` | Creates a recurring habit inside a daily time window (e.g., `12:00`–`14:00` Mon–Fri) and places it on Google Calendar. |
| `update_habit` | Updates a habit's window/duration/days/emoji, or pauses (`active: false`) / resumes (`active: true`) it. |
| `delete_habit` | Deletes a habit and removes its upcoming automatic blocks. |

---

## Example Prompts

- *"Check my AltoFlow agenda for today and tell me how much focus time vs meetings I have this week."*
- *"Create a high-priority 90-minute task 'Review Q1 architecture RFC' due Friday and schedule it on my calendar."*
- *"Move my 'Write release notes' task to tomorrow 14:00–15:00."*
- *"Mark 'Fix Stripe webhook retry' as completed."*
- *"Pause my morning gym habit for this week."*
- *"Give me my 30-minute intro booking link so I can send it to a client."*

---

## Privacy & Security

- **Hashed API keys:** Keys (`af_live_<32 chars>`) are stored only as SHA-256 hashes and can be scoped to `read` or `read + write` and revoked instantly in Settings.
- **Sanitized calendar output:** `get_agenda` and `/api/v1/events` only expose event titles, timestamps, categories, and video-call URLs — **never** private descriptions, street addresses, or attendee email lists.
- **Calendar Sync loop protection:** Private `"Busy"` copies mirrored across linked Google accounts are automatically filtered out of all MCP and scheduling reads.

---

## Local Development (`stdio` bridge)

```bash
git clone https://github.com/siegdev/altoflow-mcp.git
cd altoflow-mcp
npm install
npm run build
npm test
```

## License

[MIT](./LICENSE) © [AltoFlow](https://altoflow.app)
