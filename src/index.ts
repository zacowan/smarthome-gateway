import { Hono } from "hono";
import { post } from "./(routes)/providers/samsung/devices/frame/post.js";

const app = new Hono();

const welcomeStrings = [
  "Hello Hono!",
  "To learn more about Hono on Vercel, visit https://vercel.com/docs/frameworks/hono",
];

app.get("/", (c) => {
  return c.text(welcomeStrings.join("\n\n"));
});

app.post("/providers/samsung/devices/frame", post);

export default app;
