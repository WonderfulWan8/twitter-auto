import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

dayjs.extend(utc);
dayjs.extend(timezone);

export function nowInTimezone(tz: string) {
  return dayjs().tz(tz);
}

export function dateKey(tz: string) {
  return nowInTimezone(tz).format("YYYY-MM-DD");
}

export function timeKey(tz: string) {
  return nowInTimezone(tz).format("HH:mm");
}
