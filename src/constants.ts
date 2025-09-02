import { z } from "zod";

const envSchema = z.object({
  SAMSUNG_SMART_THINGS_API_KEY: z.string(),
  FRAME_DEVICE_ID: z.string(),
});

export const env = envSchema.parse(process.env);

export const SAMSUNG_SMART_THINGS_ENDPOINT = "https://api.smartthings.com";
