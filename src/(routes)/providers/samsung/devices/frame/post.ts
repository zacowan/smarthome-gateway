import { Context, Handler } from "hono";
import { z } from "zod";
import {
  env,
  SAMSUNG_SMART_THINGS_ENDPOINT,
} from "../../../../../constants.js";

const bodySchema = z
  .object({
    context: z.string({ error: "context is required" }),
    action: z.string({ error: "action is required" }),
  })
  .catchall(z.unknown());

const deviceCommandsEndpoint = [
  SAMSUNG_SMART_THINGS_ENDPOINT,
  "v1",
  "devices",
  env.FRAME_DEVICE_ID,
  "commands",
].join("/");

const powerActionSchema = z.enum(["on", "off"]);

const handlePowerContext = async (c: Context, action: string) => {
  const parsedAction = powerActionSchema.safeParse(action);
  if (!parsedAction.success) {
    return c.json(
      {
        error: "Invalid action",
        details: parsedAction.error.issues.join(", "),
      },
      400
    );
  }

  const response = await fetch(deviceCommandsEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.SAMSUNG_SMART_THINGS_API_KEY}`,
    },
    body: JSON.stringify({
      commands: [
        {
          component: "main",
          capability: "switch",
          command: parsedAction.data,
        },
      ],
    }),
  });

  if (!response.ok) {
    return c.json({ error: "Failed to execute command" }, 500);
  }

  return c.json({ message: "Command executed successfully" });
};

const artModeActionSchema = z.enum(["on"]);

const handleArtModeContext = async (c: Context, action: string) => {
  const parsedAction = artModeActionSchema.safeParse(action);
  if (!parsedAction.success) {
    return c.json(
      {
        error: "Invalid action",
        details: parsedAction.error.issues.join(", "),
      },
      400
    );
  }

  const response = await fetch(deviceCommandsEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.SAMSUNG_SMART_THINGS_API_KEY}`,
    },
    body: JSON.stringify({
      commands: [
        {
          component: "main",
          capability: "artMode",
          command: parsedAction.data,
        },
      ],
    }),
  });

  if (!response.ok) {
    return c.json({ error: "Failed to execute command" }, 500);
  }

  return c.json({ message: "Command executed successfully" });
};

export const post: Handler = async (c) => {
  let json: unknown;
  try {
    json = await c.req.json();
  } catch {
    return c.json(
      {
        error: "Invalid JSON body",
        details: [
          {
            path: "$",
            message: "Request body must be valid JSON",
            code: "invalid_json",
          },
        ],
      },
      400
    );
  }

  const parsedBody = bodySchema.safeParse(json);
  if (!parsedBody.success) {
    return c.json(
      {
        error: "Request body validation failed",
        details: parsedBody.error.issues.join(", "),
      },
      400
    );
  }

  switch (parsedBody.data.context) {
    case "POWER":
      return handlePowerContext(c, parsedBody.data.action);
    case "ART_MODE":
      return handleArtModeContext(c, parsedBody.data.action);
    default:
      return c.json(
        { error: "Invalid context", details: [parsedBody.data.context] },
        400
      );
  }
};
