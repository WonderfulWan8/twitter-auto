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
  dailyTime: string; // HH:mm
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
  dateKey: string; // YYYY-MM-DD under timezone
  status: "posted" | "failed";
  content: string;
  tweetId?: string;
  error?: string;
  createdAt: string;
};

export type AppDb = {
  settings: AppSettings;
  schedules: Schedule[];
  logs: PostLog[];
};
