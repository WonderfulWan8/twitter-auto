import { env } from "../core/env.js";
import type { AppSettings, Schedule } from "../types/index.js";

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
};

function buildPrompt(settings: AppSettings, schedule: Schedule) {
  return [
    "你是一个资深 X(Twitter) 运营助手。",
    `请生成一条用于发在 X 的帖子，语言=${settings.defaultLanguage}。`,
    `账号受众：${settings.targetAudience}`,
    `帖子主题：${schedule.topic}`,
    `补充要求：${schedule.promptHint}`,
    `写作风格：${settings.defaultPostStyle}`,
    `需要规避内容：${settings.avoidTopics}`,
    "不要使用任何 @mention（包括 @用户名）。",
    `最大长度：${schedule.maxLength} 字符。`,
    schedule.includeHashtags ? "允许最多 2 个高相关 hashtags。" : "不要带 hashtags。",
    "只输出最终帖子正文，不要解释。"
  ].join("\n");
}

export async function generateTweet(settings: AppSettings, schedule: Schedule, model: string) {
  const prompt = buildPrompt(settings, schedule);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GOOGLE_API_KEY}`;

  const resp = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ]
    })
  });

  if (!resp.ok) {
    const body = await resp.text();
    throw new Error(`Gemini API error: ${resp.status} ${body}`);
  }

  const data = (await resp.json()) as GeminiResponse;
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

  if (!text) {
    throw new Error("Gemini returned empty content");
  }

  return text.slice(0, schedule.maxLength);
}
