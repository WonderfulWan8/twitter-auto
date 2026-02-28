import { TwitterApi } from "twitter-api-v2";
import { env } from "../core/env.js";

const client = new TwitterApi({
  appKey: env.X_APP_KEY,
  appSecret: env.X_APP_SECRET,
  accessToken: env.X_ACCESS_TOKEN,
  accessSecret: env.X_ACCESS_SECRET
});

export async function publishTweet(text: string) {
  try {
    const result = await client.v2.tweet(text);
    return result.data.id;
  } catch (error) {
    if (error && typeof error === "object") {
      const e = error as {
        code?: number;
        data?: unknown;
        message?: string;
      };
      const details = e.data ? JSON.stringify(e.data) : e.message || "unknown";
      throw new Error(`X API error ${e.code ?? "unknown"}: ${details}`);
    }

    throw error;
  }
}
