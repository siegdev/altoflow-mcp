/**
 * Static tool catalog used ONLY when an unauthenticated MCP inspector (e.g., Glama or Smithery
 * container introspection) sends `tools/list` without `ALTOFLOW_API_KEY`. When `ALTOFLOW_API_KEY`
 * is present, all requests are forwarded directly to `https://altoflow.app/api/mcp`.
 */
export const OFFLINE_TOOLS = [
    {
        name: "get_account",
        title: "Account and preferences",
        description: "The user's time zone, current local time, plan, weekly focus goal and working hours. Call first to interpret dates.",
        inputSchema: { type: "object", properties: {} },
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    {
        name: "get_agenda",
        title: "Calendar agenda",
        description: "Events on the user's connected calendars in a range (default: today). Categorized into focus, meeting, habit, task, personal, outOfOffice or other. Titles and times only.",
        inputSchema: {
            type: "object",
            properties: {
                from: { type: "string", description: "Start: YYYY-MM-DD (local midnight) or ISO date-time. Default: start of today." },
                to: { type: "string", description: "End: YYYY-MM-DD (that whole day included) or ISO date-time. Max 62 days." },
                category: { type: "string", enum: ["focus", "meeting", "habit", "task", "personal", "outOfOffice", "other"], description: "Filter to only this category." },
            },
        },
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    {
        name: "get_time_summary",
        title: "Time summary",
        description: "Minutes per category (focus, meeting, habit, task, personal) in a range, with the weekly focus goal.",
        inputSchema: {
            type: "object",
            properties: {
                from: { type: "string", description: "Start: YYYY-MM-DD or ISO date-time." },
                to: { type: "string", description: "End: YYYY-MM-DD or ISO date-time. Max 62 days." },
            },
        },
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    {
        name: "list_tasks",
        title: "List tasks",
        description: "The user's tasks with progress (worked/remaining minutes), next block, and whether they're at risk of missing the due date.",
        inputSchema: {
            type: "object",
            properties: {
                status: { type: "string", enum: ["open", "backlog", "scheduled", "done", "all"], description: "open (default) = backlog + scheduled." },
            },
        },
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    {
        name: "list_habits",
        title: "List habits",
        description: "Recurring habits AltoFlow places on the calendar (gym, lunch, reading), active or paused.",
        inputSchema: { type: "object", properties: {} },
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    {
        name: "list_booking_links",
        title: "List booking links",
        description: "The user's public scheduling links (Calendly-style) with their shareable URLs.",
        inputSchema: { type: "object", properties: {} },
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    {
        name: "create_task",
        title: "Create task",
        description: "Adds a task and (with schedule=true, default) books free calendar slots for it before its due date.",
        inputSchema: {
            type: "object",
            required: ["title"],
            properties: {
                title: { type: "string", description: "Task title (1–200 chars)." },
                durationMinutes: { type: "integer", minimum: 5, maximum: 1440, description: "Total minutes needed. Default 60." },
                priority: { type: "string", enum: ["high", "medium", "low"], description: "Default medium." },
                dueDate: { type: ["string", "null"], description: "Deadline (YYYY-MM-DD) or null." },
                description: { type: ["string", "null"], description: "Optional notes (up to 2000 chars)." },
                tags: { type: "array", items: { type: "string" }, description: "Up to 10 tags." },
                splittable: { type: "boolean", description: "false = one uninterrupted block; true = 30–120 min chunks." },
                schedule: { type: "boolean", description: "false = backlog only; true (default) = book calendar slots." },
            },
        },
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    {
        name: "update_task",
        title: "Update task",
        description: "Changes a task's fields and re-plans calendar chunks when duration, due date or splitting change.",
        inputSchema: {
            type: "object",
            required: ["taskId"],
            properties: {
                taskId: { type: "string", description: "Task id from list_tasks." },
                title: { type: "string", description: "Updated title." },
                durationMinutes: { type: "integer", minimum: 5, maximum: 1440, description: "Total minutes needed." },
                priority: { type: "string", enum: ["high", "medium", "low"], description: "Task priority." },
                dueDate: { type: ["string", "null"], description: "Deadline (YYYY-MM-DD) or null." },
                description: { type: ["string", "null"], description: "Optional notes." },
                tags: { type: "array", items: { type: "string" }, description: "Task tags." },
                splittable: { type: "boolean", description: "Whether the task can split across chunks." },
            },
        },
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    {
        name: "schedule_task",
        title: "Schedule task",
        description: "Puts a backlog task on the calendar before its due date.",
        inputSchema: {
            type: "object",
            required: ["taskId"],
            properties: { taskId: { type: "string", description: "Task id from list_tasks." } },
        },
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    {
        name: "place_task",
        title: "Place task at a time",
        description: "Books one manual block for a task at an exact ISO start–end time.",
        inputSchema: {
            type: "object",
            required: ["taskId", "start", "end"],
            properties: {
                taskId: { type: "string", description: "Task id from list_tasks." },
                start: { type: "string", description: "ISO date-time with offset, e.g. 2026-12-14T15:00:00-03:00." },
                end: { type: "string", description: "ISO date-time with offset." },
            },
        },
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    {
        name: "add_task_time",
        title: "Add time to task",
        description: "Adds extra minutes (15–480) to an open task and schedules them on the calendar.",
        inputSchema: {
            type: "object",
            required: ["taskId", "minutes"],
            properties: {
                taskId: { type: "string", description: "Task id from list_tasks." },
                minutes: { type: "integer", minimum: 15, maximum: 480, description: "Extra minutes to add." },
            },
        },
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    {
        name: "complete_task",
        title: "Complete task",
        description: "Marks a task done, removes upcoming blocks, and syncs completion two-way to Todoist, Linear, or Notion.",
        inputSchema: {
            type: "object",
            required: ["taskId"],
            properties: { taskId: { type: "string", description: "Task id from list_tasks." } },
        },
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
    {
        name: "reopen_task",
        title: "Move task to backlog",
        description: "Moves a task back to the backlog (reopening it in Todoist/Linear/Notion if done) and clears upcoming blocks.",
        inputSchema: {
            type: "object",
            required: ["taskId"],
            properties: { taskId: { type: "string", description: "Task id from list_tasks." } },
        },
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
    {
        name: "delete_task",
        title: "Delete task",
        description: "Deletes a task and its upcoming calendar blocks. Confirm with the user first.",
        inputSchema: {
            type: "object",
            required: ["taskId"],
            properties: { taskId: { type: "string", description: "Task id from list_tasks." } },
        },
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    },
    {
        name: "create_habit",
        title: "Create habit",
        description: "Adds a recurring habit inside a daily time window across chosen days of week.",
        inputSchema: {
            type: "object",
            required: ["title", "durationMinutes", "startTimeWindow", "endTimeWindow"],
            properties: {
                title: { type: "string", description: "Habit title (1–120 chars)." },
                durationMinutes: { type: "integer", minimum: 5, maximum: 480, description: "Duration in minutes." },
                startTimeWindow: { type: "string", description: "Earliest start, HH:mm local time." },
                endTimeWindow: { type: "string", description: "Latest end, HH:mm local time." },
                daysOfWeek: { type: "array", items: { type: "integer", minimum: 0, maximum: 6 }, description: "0 = Sunday … 6 = Saturday." },
                protected: { type: "boolean", description: "true = focus blocks never override this habit." },
                emoji: { type: ["string", "null"], description: "Optional Slack status emoji code, e.g. :hamburger:." },
            },
        },
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    {
        name: "update_habit",
        title: "Update habit",
        description: "Updates a habit's fields or pauses (active=false) / resumes (active=true) it.",
        inputSchema: {
            type: "object",
            required: ["habitId"],
            properties: {
                habitId: { type: "string", description: "Habit id from list_habits." },
                title: { type: "string", description: "Updated title." },
                durationMinutes: { type: "integer", minimum: 5, maximum: 480, description: "Duration in minutes." },
                startTimeWindow: { type: "string", description: "Earliest start, HH:mm." },
                endTimeWindow: { type: "string", description: "Latest end, HH:mm." },
                daysOfWeek: { type: "array", items: { type: "integer", minimum: 0, maximum: 6 }, description: "Days of week." },
                protected: { type: "boolean", description: "Whether protected from focus override." },
                emoji: { type: ["string", "null"], description: "Slack emoji code." },
                active: { type: "boolean", description: "false to pause, true to resume." },
            },
        },
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    {
        name: "delete_habit",
        title: "Delete habit",
        description: "Deletes a habit and removes its upcoming blocks. Confirm with the user first.",
        inputSchema: {
            type: "object",
            required: ["habitId"],
            properties: { habitId: { type: "string", description: "Habit id from list_habits." } },
        },
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
];
