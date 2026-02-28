export type AppSettings = {
  timezone: string;
  defaultPostStyle: string;
  defaultLanguage: string;
  targetAudience: string;
  avoidTopics: string;
  enabled: boolean;
};

export type Schedule = {
  id: string;
  name: string;
  dailyTime: string;
  topic: string;
  promptHint: string;
  active: boolean;
  maxLength: number;
  includeHashtags: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PostLog = {
  id: string;
  scheduleId: string;
  dateKey: string;
  status: "posted" | "failed";
  content: string;
  tweetId?: string;
  error?: string;
  createdAt: string;
};
