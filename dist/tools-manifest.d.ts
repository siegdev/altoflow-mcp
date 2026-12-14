/**
 * Static tool catalog used ONLY when an unauthenticated MCP inspector (e.g., Glama or Smithery
 * container introspection) sends `tools/list` without `ALTOFLOW_API_KEY`. When `ALTOFLOW_API_KEY`
 * is present, all requests are forwarded directly to `https://altoflow.app/api/mcp`.
 */
export declare const OFFLINE_TOOLS: readonly [{
    readonly name: "get_account";
    readonly title: "Account and preferences";
    readonly description: "The user's time zone, current local time, plan, weekly focus goal and working hours. Call first to interpret dates.";
    readonly inputSchema: {
        readonly type: "object";
        readonly properties: {};
    };
    readonly annotations: {
        readonly readOnlyHint: true;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "get_agenda";
    readonly title: "Calendar agenda";
    readonly description: "Events on the user's connected calendars in a range (default: today). Categorized into focus, meeting, habit, task, personal, outOfOffice or other. Titles and times only.";
    readonly inputSchema: {
        readonly type: "object";
        readonly properties: {
            readonly from: {
                readonly type: "string";
                readonly description: "Start: YYYY-MM-DD (local midnight) or ISO date-time. Default: start of today.";
            };
            readonly to: {
                readonly type: "string";
                readonly description: "End: YYYY-MM-DD (that whole day included) or ISO date-time. Max 62 days.";
            };
            readonly category: {
                readonly type: "string";
                readonly enum: readonly ["focus", "meeting", "habit", "task", "personal", "outOfOffice", "other"];
                readonly description: "Filter to only this category.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: true;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "get_time_summary";
    readonly title: "Time summary";
    readonly description: "Minutes per category (focus, meeting, habit, task, personal) in a range, with the weekly focus goal.";
    readonly inputSchema: {
        readonly type: "object";
        readonly properties: {
            readonly from: {
                readonly type: "string";
                readonly description: "Start: YYYY-MM-DD or ISO date-time.";
            };
            readonly to: {
                readonly type: "string";
                readonly description: "End: YYYY-MM-DD or ISO date-time. Max 62 days.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: true;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "list_tasks";
    readonly title: "List tasks";
    readonly description: "The user's tasks with progress (worked/remaining minutes), next block, and whether they're at risk of missing the due date.";
    readonly inputSchema: {
        readonly type: "object";
        readonly properties: {
            readonly status: {
                readonly type: "string";
                readonly enum: readonly ["open", "backlog", "scheduled", "done", "all"];
                readonly description: "open (default) = backlog + scheduled.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: true;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "list_habits";
    readonly title: "List habits";
    readonly description: "Recurring habits AltoFlow places on the calendar (gym, lunch, reading), active or paused.";
    readonly inputSchema: {
        readonly type: "object";
        readonly properties: {};
    };
    readonly annotations: {
        readonly readOnlyHint: true;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "list_booking_links";
    readonly title: "List booking links";
    readonly description: "The user's public scheduling links (Calendly-style) with their shareable URLs.";
    readonly inputSchema: {
        readonly type: "object";
        readonly properties: {};
    };
    readonly annotations: {
        readonly readOnlyHint: true;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "create_task";
    readonly title: "Create task";
    readonly description: "Adds a task and (with schedule=true, default) books free calendar slots for it before its due date.";
    readonly inputSchema: {
        readonly type: "object";
        readonly required: readonly ["title"];
        readonly properties: {
            readonly title: {
                readonly type: "string";
                readonly description: "Task title (1–200 chars).";
            };
            readonly durationMinutes: {
                readonly type: "integer";
                readonly minimum: 5;
                readonly maximum: 1440;
                readonly description: "Total minutes needed. Default 60.";
            };
            readonly priority: {
                readonly type: "string";
                readonly enum: readonly ["high", "medium", "low"];
                readonly description: "Default medium.";
            };
            readonly dueDate: {
                readonly type: readonly ["string", "null"];
                readonly description: "Deadline (YYYY-MM-DD) or null.";
            };
            readonly description: {
                readonly type: readonly ["string", "null"];
                readonly description: "Optional notes (up to 2000 chars).";
            };
            readonly tags: {
                readonly type: "array";
                readonly items: {
                    readonly type: "string";
                };
                readonly description: "Up to 10 tags.";
            };
            readonly splittable: {
                readonly type: "boolean";
                readonly description: "false = one uninterrupted block; true = 30–120 min chunks.";
            };
            readonly schedule: {
                readonly type: "boolean";
                readonly description: "false = backlog only; true (default) = book calendar slots.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: false;
        readonly destructiveHint: false;
        readonly idempotentHint: false;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "update_task";
    readonly title: "Update task";
    readonly description: "Changes a task's fields and re-plans calendar chunks when duration, due date or splitting change.";
    readonly inputSchema: {
        readonly type: "object";
        readonly required: readonly ["taskId"];
        readonly properties: {
            readonly taskId: {
                readonly type: "string";
                readonly description: "Task id from list_tasks.";
            };
            readonly title: {
                readonly type: "string";
                readonly description: "Updated title.";
            };
            readonly durationMinutes: {
                readonly type: "integer";
                readonly minimum: 5;
                readonly maximum: 1440;
                readonly description: "Total minutes needed.";
            };
            readonly priority: {
                readonly type: "string";
                readonly enum: readonly ["high", "medium", "low"];
                readonly description: "Task priority.";
            };
            readonly dueDate: {
                readonly type: readonly ["string", "null"];
                readonly description: "Deadline (YYYY-MM-DD) or null.";
            };
            readonly description: {
                readonly type: readonly ["string", "null"];
                readonly description: "Optional notes.";
            };
            readonly tags: {
                readonly type: "array";
                readonly items: {
                    readonly type: "string";
                };
                readonly description: "Task tags.";
            };
            readonly splittable: {
                readonly type: "boolean";
                readonly description: "Whether the task can split across chunks.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: false;
        readonly destructiveHint: false;
        readonly idempotentHint: true;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "schedule_task";
    readonly title: "Schedule task";
    readonly description: "Puts a backlog task on the calendar before its due date.";
    readonly inputSchema: {
        readonly type: "object";
        readonly required: readonly ["taskId"];
        readonly properties: {
            readonly taskId: {
                readonly type: "string";
                readonly description: "Task id from list_tasks.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: false;
        readonly destructiveHint: false;
        readonly idempotentHint: true;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "place_task";
    readonly title: "Place task at a time";
    readonly description: "Books one manual block for a task at an exact ISO start–end time.";
    readonly inputSchema: {
        readonly type: "object";
        readonly required: readonly ["taskId", "start", "end"];
        readonly properties: {
            readonly taskId: {
                readonly type: "string";
                readonly description: "Task id from list_tasks.";
            };
            readonly start: {
                readonly type: "string";
                readonly description: "ISO date-time with offset, e.g. 2026-12-14T15:00:00-03:00.";
            };
            readonly end: {
                readonly type: "string";
                readonly description: "ISO date-time with offset.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: false;
        readonly destructiveHint: false;
        readonly idempotentHint: false;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "add_task_time";
    readonly title: "Add time to task";
    readonly description: "Adds extra minutes (15–480) to an open task and schedules them on the calendar.";
    readonly inputSchema: {
        readonly type: "object";
        readonly required: readonly ["taskId", "minutes"];
        readonly properties: {
            readonly taskId: {
                readonly type: "string";
                readonly description: "Task id from list_tasks.";
            };
            readonly minutes: {
                readonly type: "integer";
                readonly minimum: 15;
                readonly maximum: 480;
                readonly description: "Extra minutes to add.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: false;
        readonly destructiveHint: false;
        readonly idempotentHint: false;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "complete_task";
    readonly title: "Complete task";
    readonly description: "Marks a task done, removes upcoming blocks, and syncs completion two-way to Todoist, Linear, or Notion.";
    readonly inputSchema: {
        readonly type: "object";
        readonly required: readonly ["taskId"];
        readonly properties: {
            readonly taskId: {
                readonly type: "string";
                readonly description: "Task id from list_tasks.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: false;
        readonly destructiveHint: false;
        readonly idempotentHint: true;
        readonly openWorldHint: true;
    };
}, {
    readonly name: "reopen_task";
    readonly title: "Move task to backlog";
    readonly description: "Moves a task back to the backlog (reopening it in Todoist/Linear/Notion if done) and clears upcoming blocks.";
    readonly inputSchema: {
        readonly type: "object";
        readonly required: readonly ["taskId"];
        readonly properties: {
            readonly taskId: {
                readonly type: "string";
                readonly description: "Task id from list_tasks.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: false;
        readonly destructiveHint: false;
        readonly idempotentHint: true;
        readonly openWorldHint: true;
    };
}, {
    readonly name: "delete_task";
    readonly title: "Delete task";
    readonly description: "Deletes a task and its upcoming calendar blocks. Confirm with the user first.";
    readonly inputSchema: {
        readonly type: "object";
        readonly required: readonly ["taskId"];
        readonly properties: {
            readonly taskId: {
                readonly type: "string";
                readonly description: "Task id from list_tasks.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: false;
        readonly destructiveHint: true;
        readonly idempotentHint: true;
        readonly openWorldHint: true;
    };
}, {
    readonly name: "create_habit";
    readonly title: "Create habit";
    readonly description: "Adds a recurring habit inside a daily time window across chosen days of week.";
    readonly inputSchema: {
        readonly type: "object";
        readonly required: readonly ["title", "durationMinutes", "startTimeWindow", "endTimeWindow"];
        readonly properties: {
            readonly title: {
                readonly type: "string";
                readonly description: "Habit title (1–120 chars).";
            };
            readonly durationMinutes: {
                readonly type: "integer";
                readonly minimum: 5;
                readonly maximum: 480;
                readonly description: "Duration in minutes.";
            };
            readonly startTimeWindow: {
                readonly type: "string";
                readonly description: "Earliest start, HH:mm local time.";
            };
            readonly endTimeWindow: {
                readonly type: "string";
                readonly description: "Latest end, HH:mm local time.";
            };
            readonly daysOfWeek: {
                readonly type: "array";
                readonly items: {
                    readonly type: "integer";
                    readonly minimum: 0;
                    readonly maximum: 6;
                };
                readonly description: "0 = Sunday … 6 = Saturday.";
            };
            readonly protected: {
                readonly type: "boolean";
                readonly description: "true = focus blocks never override this habit.";
            };
            readonly emoji: {
                readonly type: readonly ["string", "null"];
                readonly description: "Optional Slack status emoji code, e.g. :hamburger:.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: false;
        readonly destructiveHint: false;
        readonly idempotentHint: false;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "update_habit";
    readonly title: "Update habit";
    readonly description: "Updates a habit's fields or pauses (active=false) / resumes (active=true) it.";
    readonly inputSchema: {
        readonly type: "object";
        readonly required: readonly ["habitId"];
        readonly properties: {
            readonly habitId: {
                readonly type: "string";
                readonly description: "Habit id from list_habits.";
            };
            readonly title: {
                readonly type: "string";
                readonly description: "Updated title.";
            };
            readonly durationMinutes: {
                readonly type: "integer";
                readonly minimum: 5;
                readonly maximum: 480;
                readonly description: "Duration in minutes.";
            };
            readonly startTimeWindow: {
                readonly type: "string";
                readonly description: "Earliest start, HH:mm.";
            };
            readonly endTimeWindow: {
                readonly type: "string";
                readonly description: "Latest end, HH:mm.";
            };
            readonly daysOfWeek: {
                readonly type: "array";
                readonly items: {
                    readonly type: "integer";
                    readonly minimum: 0;
                    readonly maximum: 6;
                };
                readonly description: "Days of week.";
            };
            readonly protected: {
                readonly type: "boolean";
                readonly description: "Whether protected from focus override.";
            };
            readonly emoji: {
                readonly type: readonly ["string", "null"];
                readonly description: "Slack emoji code.";
            };
            readonly active: {
                readonly type: "boolean";
                readonly description: "false to pause, true to resume.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: false;
        readonly destructiveHint: false;
        readonly idempotentHint: true;
        readonly openWorldHint: false;
    };
}, {
    readonly name: "delete_habit";
    readonly title: "Delete habit";
    readonly description: "Deletes a habit and removes its upcoming blocks. Confirm with the user first.";
    readonly inputSchema: {
        readonly type: "object";
        readonly required: readonly ["habitId"];
        readonly properties: {
            readonly habitId: {
                readonly type: "string";
                readonly description: "Habit id from list_habits.";
            };
        };
    };
    readonly annotations: {
        readonly readOnlyHint: false;
        readonly destructiveHint: true;
        readonly idempotentHint: true;
        readonly openWorldHint: false;
    };
}];
