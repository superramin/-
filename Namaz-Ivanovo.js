// Variables used by Scriptable.
// icon-color: blue; icon-glyph: moon;
// @ts-check
//
// ─────────────────────────────────────────────────────────────────────────────
//  НАМАЗЫ · ИВАНОВО
//  Scriptable widget · December 2026
//
//  Данные перенесены с фотографии расписания без расчётов и округлений.
//  Часовой пояс: Europe/Moscow (UTC+3, без перехода на летнее время).
//
//  ЧТО МЕНЯТЬ ПРИ ОБНОВЛЕНИИ РАСПИСАНИЯ:
//  только блок SCHEDULE ниже. Ключ месяца — "ГГГГ-ММ". Дизайн и логика
//  находятся дальше и при обычном обновлении не требуют правок.
// ─────────────────────────────────────────────────────────────────────────────

const CONFIG = {
  city: "Иваново",
  timezone: "Europe/Moscow",
  utcOffsetMinutes: 3 * 60,
  // Для проверки в приложении: "small", "medium", "large" или null.
  // В виджете размер всегда берётся из config.widgetFamily.
  previewFamily: null,
};

// ─── РАСПИСАНИЕ ──────────────────────────────────────────────────────────────
// Источник: фото «РАСПИСАНИЕ НАМАЗОВ», декабрь 2026, г. Иваново
// (photo_2026-12-10_17-21-47.jpg).
// Порядок времён: фаджр, восход (шурук), зухр, аср, магриб, иша.
// Шурук отображается как восход и никогда не считается намазом.

const SCHEDULE = {
  "2026-12": {
    city: "Иваново",
    title: "Декабрь 2026",
    days: [
      { day: 1,  fajr: "6:37",  sunrise: "8:28",  dhuhr: "12:30", asr: "13:52", maghrib: "15:42", isha: "17:12" },
      { day: 2,  fajr: "6:39",  sunrise: "8:29",  dhuhr: "12:30", asr: "13:51", maghrib: "15:41", isha: "17:11" },
      { day: 3,  fajr: "6:40",  sunrise: "8:31",  dhuhr: "12:30", asr: "13:50", maghrib: "15:40", isha: "17:10" },
      { day: 4,  fajr: "6:41",  sunrise: "8:33",  dhuhr: "12:30", asr: "13:50", maghrib: "15:39", isha: "17:09" },
      { day: 5,  fajr: "6:43",  sunrise: "8:34",  dhuhr: "12:30", asr: "13:49", maghrib: "15:38", isha: "17:08" },
      { day: 6,  fajr: "6:44",  sunrise: "8:36",  dhuhr: "12:30", asr: "13:48", maghrib: "15:38", isha: "17:08" },
      { day: 7,  fajr: "6:45",  sunrise: "8:37",  dhuhr: "12:30", asr: "13:48", maghrib: "15:37", isha: "17:07" },
      { day: 8,  fajr: "6:46",  sunrise: "8:39",  dhuhr: "12:30", asr: "13:48", maghrib: "15:36", isha: "17:06" },
      { day: 9,  fajr: "6:47",  sunrise: "8:40",  dhuhr: "12:30", asr: "13:47", maghrib: "15:36", isha: "17:06" },
      { day: 10, fajr: "6:48",  sunrise: "8:42",  dhuhr: "12:30", asr: "13:47", maghrib: "15:36", isha: "17:06" },
      { day: 11, fajr: "6:48",  sunrise: "8:43",  dhuhr: "12:30", asr: "13:47", maghrib: "15:35", isha: "17:05" },
      { day: 12, fajr: "6:48",  sunrise: "8:44",  dhuhr: "12:30", asr: "13:46", maghrib: "15:35", isha: "17:05" },
      { day: 13, fajr: "6:51",  sunrise: "8:45",  dhuhr: "12:30", asr: "13:46", maghrib: "15:35", isha: "17:05" },
      { day: 14, fajr: "6:52",  sunrise: "8:46",  dhuhr: "12:30", asr: "13:46", maghrib: "15:35", isha: "17:05" },
      { day: 15, fajr: "6:53",  sunrise: "8:47",  dhuhr: "12:30", asr: "13:46", maghrib: "15:35", isha: "17:05" },
      { day: 16, fajr: "6:54",  sunrise: "8:48",  dhuhr: "12:30", asr: "13:47", maghrib: "15:35", isha: "17:05" },
      { day: 17, fajr: "6:54",  sunrise: "8:49",  dhuhr: "12:30", asr: "13:47", maghrib: "15:35", isha: "17:05" },
      { day: 18, fajr: "6:55",  sunrise: "8:50",  dhuhr: "12:30", asr: "13:47", maghrib: "15:35", isha: "17:05" },
      { day: 19, fajr: "6:56",  sunrise: "8:51",  dhuhr: "12:30", asr: "13:47", maghrib: "15:35", isha: "17:05" },
      { day: 20, fajr: "6:56",  sunrise: "8:51",  dhuhr: "12:30", asr: "13:47", maghrib: "15:35", isha: "17:05" },
      { day: 21, fajr: "6:57",  sunrise: "8:52",  dhuhr: "12:30", asr: "13:48", maghrib: "15:36", isha: "17:06" },
      { day: 22, fajr: "6:57",  sunrise: "8:53",  dhuhr: "12:30", asr: "13:49", maghrib: "15:36", isha: "17:06" },
      { day: 23, fajr: "6:58",  sunrise: "8:53",  dhuhr: "12:30", asr: "13:49", maghrib: "15:37", isha: "17:07" },
      { day: 24, fajr: "6:58",  sunrise: "8:53",  dhuhr: "12:30", asr: "13:50", maghrib: "15:38", isha: "17:08" },
      { day: 25, fajr: "6:58",  sunrise: "8:54",  dhuhr: "12:30", asr: "13:51", maghrib: "15:38", isha: "17:08" },
      { day: 26, fajr: "6:59",  sunrise: "8:54",  dhuhr: "12:30", asr: "13:51", maghrib: "15:39", isha: "17:09" },
      { day: 27, fajr: "6:59",  sunrise: "8:54",  dhuhr: "12:30", asr: "13:52", maghrib: "15:40", isha: "17:10" },
      { day: 28, fajr: "6:59",  sunrise: "8:54",  dhuhr: "12:30", asr: "13:53", maghrib: "15:41", isha: "17:11" },
      { day: 29, fajr: "6:59",  sunrise: "8:54",  dhuhr: "12:30", asr: "13:54", maghrib: "15:42", isha: "17:12" },
      { day: 30, fajr: "6:59",  sunrise: "8:54",  dhuhr: "12:30", asr: "13:55", maghrib: "15:43", isha: "17:13" },
      { day: 31, fajr: "6:59",  sunrise: "8:54",  dhuhr: "12:30", asr: "13:56", maghrib: "15:44", isha: "17:14" },
    ],
  },
};

// ─── КОНСТАНТЫ ОФОРМЛЕНИЯ ────────────────────────────────────────────────────

const C = {
  bgTop: new Color("#0D2033"),
  bgMid: new Color("#07121D"),
  bgBottom: new Color("#04070C"),
  card: new Color("#0C1B2A"),
  gold: new Color("#D5B36B"),
  goldBright: new Color("#F0D9A4"),
  goldSoft: new Color("#CBB27F"),
  goldLine: new Color("#D5B36B", 0.25),
  goldFill: new Color("#D5B36B", 0.14),
  text: new Color("#F5F2EA"),
  muted: new Color("#96A7B6"),
  faint: new Color("#637687"),
  transparent: new Color("#000000", 0),
};

const PRAYERS = [
  { key: "fajr", label: "Фаджр" },
  { key: "dhuhr", label: "Зухр" },
  { key: "asr", label: "Аср" },
  { key: "maghrib", label: "Магриб" },
  { key: "isha", label: "Иша" },
];

const MONTHS_GENITIVE = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];
const MONTHS_SHORT = [
  "янв", "фев", "мар", "апр", "май", "июн",
  "июл", "авг", "сен", "окт", "ноя", "дек",
];
const MONTHS_UPPER = [
  "ЯНВ", "ФЕВ", "МАР", "АПР", "МАЙ", "ИЮН",
  "ИЮЛ", "АВГ", "СЕН", "ОКТ", "НОЯ", "ДЕК",
];
const WEEKDAYS_FULL = [
  "воскресенье", "понедельник", "вторник", "среда",
  "четверг", "пятница", "суббота",
];
const WEEKDAYS_SHORT = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];

// ─── ВРЕМЯ И ДАТЫ ────────────────────────────────────────────────────────────

function pad2(value) {
  return String(value).padStart(2, "0");
}

function parseTime(value) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || ""));
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return { hours, minutes };
}

function displayTime(value) {
  const parsed = parseTime(value);
  if (!parsed) return "—:—";
  return `${pad2(parsed.hours)}:${pad2(parsed.minutes)}`;
}

function minutesOfDay(value) {
  const parsed = parseTime(value);
  return parsed ? parsed.hours * 60 + parsed.minutes : null;
}

function moscowParts(timestamp) {
  const shifted = new Date(timestamp + CONFIG.utcOffsetMinutes * 60000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    weekday: shifted.getUTCDay(),
    hours: shifted.getUTCHours(),
    minutes: shifted.getUTCMinutes(),
  };
}

function dateTimestamp(parts, timeValue) {
  const time = parseTime(timeValue);
  if (!time) return null;
  return Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    time.hours,
    time.minutes,
    0,
    0
  ) - CONFIG.utcOffsetMinutes * 60000;
}

function shiftDate(parts, amount) {
  const shifted = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + amount));
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    weekday: shifted.getUTCDay(),
  };
}

function monthKey(parts) {
  return `${parts.year}-${pad2(parts.month)}`;
}

function monthLength(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function longDate(parts) {
  return `${parts.day} ${MONTHS_GENITIVE[parts.month - 1]}, ${WEEKDAYS_FULL[parts.weekday]}`;
}

function compactDate(parts) {
  return `${parts.day} ${MONTHS_SHORT[parts.month - 1]} · ${WEEKDAYS_SHORT[parts.weekday]}`;
}

function monthBadge(parts) {
  return `${MONTHS_UPPER[parts.month - 1]} ${parts.year}`;
}

// ─── ДАННЫЕ ──────────────────────────────────────────────────────────────────

const MONTH_CACHE = {};
const VALID_FIELDS = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];

function validateMonth(parts, month) {
  if (!month || !Array.isArray(month.days)) return false;
  const expectedLength = monthLength(parts.year, parts.month);
  if (month.days.length !== expectedLength) return false;

  for (let index = 0; index < month.days.length; index += 1) {
    const entry = month.days[index];
    if (!entry || entry.day !== index + 1) return false;

    const min = {};
    for (const field of VALID_FIELDS) {
      const value = minutesOfDay(entry[field]);
      if (value === null) return false;
      min[field] = value;
    }
    if (!(min.fajr < min.sunrise && min.sunrise < min.dhuhr)) return false;
    if (!(min.dhuhr < min.asr && min.asr < min.maghrib && min.maghrib < min.isha)) return false;
  }
  return true;
}

function getMonth(parts) {
  const key = monthKey(parts);
  if (Object.prototype.hasOwnProperty.call(MONTH_CACHE, key)) {
    return MONTH_CACHE[key];
  }
  const month = SCHEDULE[key];
  const valid = validateMonth(parts, month);
  MONTH_CACHE[key] = valid ? month : null;
  return MONTH_CACHE[key];
}

function getDay(parts) {
  const month = getMonth(parts);
  if (!month) return null;
  const entry = month.days.find((item) => item.day === parts.day);
  if (!entry) return null;
  return {
    ...entry,
    city: month.city || CONFIG.city,
    title: month.title || `${MONTHS_GENITIVE[parts.month - 1]} ${parts.year}`,
  };
}

// ─── ЛОГИКА СЛЕДУЮЩЕГО НАМАЗА ────────────────────────────────────────────────

function buildTimeline(parts, day) {
  return PRAYERS.map((prayer) => ({
    key: prayer.key,
    label: prayer.label,
    time: day[prayer.key],
    timestamp: dateTimestamp(parts, day[prayer.key]),
  }));
}

function findActiveIndex(timeline, sunriseTimestamp, now) {
  if (now >= timeline[0].timestamp && now < sunriseTimestamp) return 0;

  for (let index = 1; index < timeline.length; index += 1) {
    const current = timeline[index];
    const next = timeline[index + 1];
    if (now >= current.timestamp && (!next || now < next.timestamp)) {
      return index;
    }
  }
  return -1;
}

function formatDuration(milliseconds) {
  const totalMinutes = Math.max(0, Math.ceil(milliseconds / 60000));
  if (totalMinutes < 1) return "меньше минуты";

  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return hours > 0 ? `${days} д ${hours} ч` : `${days} д`;
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours} ч ${minutes} мин` : `${hours} ч`;
  }
  return `${minutes} мин`;
}

function buildModel(now) {
  const todayParts = moscowParts(now);
  const today = getDay(todayParts);

  if (!today) {
    return {
      state: "missing",
      now,
      parts: todayParts,
      sunrise: null,
    };
  }

  const timeline = buildTimeline(todayParts, today);
  const sunriseTimestamp = dateTimestamp(todayParts, today.sunrise);
  const activeIndex = findActiveIndex(timeline, sunriseTimestamp, now);

  let next = null;
  const remainingToday = timeline.find((item) => item.timestamp > now);
  if (remainingToday) {
    next = {
      key: remainingToday.key,
      label: remainingToday.label,
      time: remainingToday.time,
      timestamp: remainingToday.timestamp,
      isTomorrow: false,
    };
  } else {
    const tomorrowParts = shiftDate(todayParts, 1);
    const tomorrow = getDay(tomorrowParts);
    if (tomorrow) {
      const tomorrowFajr = dateTimestamp(tomorrowParts, tomorrow.fajr);
      if (tomorrowFajr !== null) {
        next = {
          key: "fajr",
          label: "Фаджр",
          time: tomorrow.fajr,
          timestamp: tomorrowFajr,
          isTomorrow: true,
        };
      }
    }
  }

  const nextIndex = next && !next.isTomorrow
    ? timeline.findIndex((item) => item.key === next.key)
    : -1;

  return {
    state: "ok",
    now,
    parts: todayParts,
    today,
    timeline,
    sunriseTimestamp,
    activeIndex,
    nextIndex,
    next,
    countdown: next ? formatDuration(next.timestamp - now) : null,
  };
}

// ─── МЕЛКИЕ UI-ПОМОЩНИКИ ─────────────────────────────────────────────────────

function addText(parent, value, options) {
  const settings = options || {};
  const text = parent.addText(value === null || value === undefined ? "" : String(value));
  text.font = settings.font || Font.systemFont(10);
  text.textColor = settings.color || C.text;
  text.textOpacity = settings.opacity === undefined ? 1 : settings.opacity;
  text.lineLimit = settings.lineLimit === undefined ? 1 : settings.lineLimit;
  if (settings.minScale !== undefined) text.minimumScaleFactor = settings.minScale;

  if (settings.align === "center") text.centerAlignText();
  else if (settings.align === "right") text.rightAlignText();
  else text.leftAlignText();

  return text;
}

function addRule(parent, width, color) {
  const rule = parent.addStack();
  rule.size = new Size(width, 1);
  rule.backgroundColor = color || C.goldLine;
  return rule;
}

function makeCard(parent, radius, padding) {
  const card = parent.addStack();
  card.layoutVertically();
  card.backgroundColor = C.card;
  card.cornerRadius = radius;
  card.borderWidth = 1;
  card.borderColor = C.goldLine;
  card.setPadding(padding, padding + 3, padding, padding + 3);
  return card;
}

// ─── ОБЩИЕ БЛОКИ ─────────────────────────────────────────────────────────────

function addHeader(widget, model, family) {
  const small = family === "small";
  const large = family === "large";
  const parts = model.parts;

  const header = widget.addStack();
  header.layoutHorizontally();
  header.centerAlignContent();

  const left = header.addStack();
  left.layoutVertically();
  left.spacing = 1;

  addText(left, "✦  " + CONFIG.city.toUpperCase(), {
    font: Font.semiboldSystemFont(small ? 8.6 : large ? 11 : 9.5),
    color: C.gold,
    minScale: 0.75,
  });

  addText(left, small ? compactDate(parts) : longDate(parts), {
    font: Font.systemFont(small ? 7.2 : large ? 9.5 : 8.8),
    color: C.muted,
    minScale: 0.72,
  });

  header.addSpacer();

  const right = header.addStack();
  right.layoutVertically();
  right.spacing = 1;

  addText(right, monthBadge(parts), {
    font: Font.semiboldSystemFont(small ? 6.6 : large ? 8.4 : 7.2),
    color: C.faint,
    align: "right",
    minScale: 0.8,
  });

  if (!small) {
    addText(right, "МСК", {
      font: Font.systemFont(large ? 7.6 : 6.8),
      color: C.faint,
      align: "right",
    });
  }

  return header;
}

function addHero(widget, model, family) {
  const small = family === "small";
  const large = family === "large";
  const card = makeCard(widget, small ? 10 : 12, small ? 4 : large ? 9 : 4);

  const label = model.next
    ? (model.next.isTomorrow ? "СЛЕДУЮЩИЙ  ·  ЗАВТРА" : "СЛЕДУЮЩИЙ НАМАЗ")
    : "СЛЕДУЮЩИЙ НАМАЗ";

  addText(card, label, {
    font: Font.semiboldSystemFont(small ? 5.3 : large ? 7.6 : 6.3),
    color: C.gold,
    opacity: 0.96,
    minScale: 0.72,
  });

  const row = card.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();

  const left = row.addStack();
  left.layoutVertically();
  left.spacing = 0;

  const nextName = model.next
    ? model.next.label
    : (small ? "—" : "Нет данных");

  addText(left, nextName, {
    font: Font.semiboldSystemFont(small ? 15.5 : large ? 25 : 18),
    color: C.text,
    minScale: 0.67,
  });

  row.addSpacer(6);

  const right = row.addStack();
  right.layoutVertically();
  right.spacing = 0;

  addText(right, model.next ? displayTime(model.next.time) : "—", {
    font: Font.boldSystemFont(small ? 22 : large ? 38 : 24),
    color: C.goldBright,
    align: "right",
    minScale: 0.6,
  });

  const countdownText = model.next
    ? `через ${model.countdown}`
    : (small ? "нет данных" : "нет данных на завтра");

  addText(right, countdownText, {
    font: Font.systemFont(small ? 6.9 : large ? 9.2 : 7.6),
    color: C.muted,
    align: "right",
    minScale: 0.68,
  });

  return card;
}

function addSectionLabel(widget, model, family) {
  const large = family === "large";
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();

  addRule(row, large ? 18 : 12, C.goldLine);
  row.addSpacer(5);

  addText(row, large ? "РАСПИСАНИЕ НА СЕГОДНЯ" : "СЕГОДНЯ", {
    font: Font.semiboldSystemFont(large ? 7 : 6.1),
    color: C.faint,
    minScale: 0.8,
  });

  row.addSpacer();

  if (large) {
    addText(row, "5 НАМАЗОВ", {
      font: Font.systemFont(7),
      color: C.faint,
      align: "right",
      minScale: 0.76,
    });
  } else if (model.today) {
    addText(row, `ВОСХОД  ${displayTime(model.today.sunrise)}`, {
      font: Font.systemFont(7),
      color: C.goldSoft,
      align: "right",
      minScale: 0.72,
    });
  }

  return row;
}

function prayerState(model, index) {
  const entry = model.timeline[index];
  const isActive = index === model.activeIndex;
  const isNext = index === model.nextIndex && !isActive;
  const isPast = model.now >= entry.timestamp && !isActive;
  return { isActive, isNext, isPast };
}

function addPrayerCell(parent, model, index, family) {
  const small = family === "small";
  const state = prayerState(model, index);
  const entry = model.timeline[index];

  const cell = parent.addStack();
  cell.layoutVertically();
  cell.spacing = 1;
  cell.size = new Size(small ? 42 : 50, 0);
  cell.setPadding(small ? 2 : 3, small ? 2 : 4, small ? 2 : 3, small ? 2 : 4);
  cell.cornerRadius = small ? 6 : 7;
  cell.borderWidth = 1;
  cell.borderColor = C.transparent;

  if (state.isActive) {
    cell.backgroundColor = C.goldFill;
    cell.borderColor = new Color("#D5B36B", 0.55);
  } else if (state.isNext) {
    cell.borderColor = new Color("#D5B36B", 0.42);
  }

  const labelColor = state.isActive
    ? C.goldBright
    : (state.isPast ? C.faint : C.muted);
  const timeColor = state.isActive
    ? C.goldBright
    : (state.isPast ? C.faint : C.text);

  addText(cell, entry.label, {
    font: Font.mediumSystemFont(small ? 7.3 : 7.8),
    color: labelColor,
    align: "center",
    minScale: 0.62,
  });

  addText(cell, displayTime(entry.time), {
    font: Font.boldSystemFont(small ? 11.2 : 12.2),
    color: timeColor,
    align: "center",
    minScale: 0.65,
  });

  return cell;
}

function addSunriseCell(parent, model, family) {
  const small = family === "small";
  const past = model.now >= model.sunriseTimestamp;
  const cell = parent.addStack();
  cell.layoutVertically();
  cell.spacing = 1;
  cell.size = new Size(small ? 42 : 50, 0);
  cell.setPadding(small ? 2 : 3, small ? 2 : 4, small ? 2 : 3, small ? 2 : 4);
  cell.cornerRadius = small ? 6 : 7;

  addText(cell, "Восход", {
    font: Font.mediumSystemFont(small ? 7.3 : 7.8),
    color: past ? C.faint : C.goldSoft,
    align: "center",
    minScale: 0.62,
  });

  addText(cell, displayTime(model.today.sunrise), {
    font: Font.systemFont(small ? 10.9 : 11.9),
    color: past ? C.faint : C.goldSoft,
    align: "center",
    minScale: 0.65,
  });

  return cell;
}

function addMediumGrid(widget, model) {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  row.spacing = 8;
  row.addSpacer();

  for (let index = 0; index < model.timeline.length; index += 1) {
    addPrayerCell(row, model, index, "medium");
  }
  row.addSpacer();
  return row;
}

function addSmallGrid(widget, model) {
  const grid = widget.addStack();
  grid.layoutVertically();
  grid.spacing = 2;

  const firstRow = grid.addStack();
  firstRow.layoutHorizontally();
  firstRow.centerAlignContent();
  firstRow.spacing = 2.5;
  firstRow.addSpacer();
  addPrayerCell(firstRow, model, 0, "small");
  addSunriseCell(firstRow, model, "small");
  addPrayerCell(firstRow, model, 1, "small");
  firstRow.addSpacer();

  const secondRow = grid.addStack();
  secondRow.layoutHorizontally();
  secondRow.centerAlignContent();
  secondRow.spacing = 2.5;
  secondRow.addSpacer();
  addPrayerCell(secondRow, model, 2, "small");
  addPrayerCell(secondRow, model, 3, "small");
  addPrayerCell(secondRow, model, 4, "small");
  secondRow.addSpacer();

  return grid;
}

function addLargeList(widget, model) {
  const list = widget.addStack();
  list.layoutVertically();
  list.spacing = 2;

  for (let index = 0; index < model.timeline.length; index += 1) {
    const entry = model.timeline[index];
    const state = prayerState(model, index);

    const row = list.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();
    row.setPadding(6, 8, 6, 8);
    row.cornerRadius = 8;
    row.borderWidth = 1;
    row.borderColor = C.transparent;

    if (state.isActive) {
      row.backgroundColor = C.goldFill;
      row.borderColor = new Color("#D5B36B", 0.42);
    } else if (state.isNext) {
      row.borderColor = new Color("#D5B36B", 0.32);
    }

    const accent = row.addStack();
    accent.size = new Size(2, 15);
    accent.backgroundColor = state.isActive
      ? C.gold
      : (state.isNext ? new Color("#D5B36B", 0.5) : C.transparent);

    row.addSpacer(8);

    addText(row, entry.label, {
      font: Font.mediumSystemFont(11),
      color: state.isActive ? C.goldBright : (state.isPast ? C.faint : C.text),
      minScale: 0.7,
    });

    row.addSpacer();

    if (state.isActive) {
      addText(row, "СЕЙЧАС", {
        font: Font.semiboldSystemFont(5.8),
        color: C.gold,
        align: "right",
      });
      row.addSpacer(7);
    } else if (state.isNext) {
      addText(row, "ДАЛЕЕ", {
        font: Font.semiboldSystemFont(5.8),
        color: C.goldSoft,
        align: "right",
      });
      row.addSpacer(7);
    }

    addText(row, displayTime(entry.time), {
      font: Font.boldSystemFont(13),
      color: state.isActive ? C.goldBright : (state.isPast ? C.faint : C.text),
      align: "right",
      minScale: 0.7,
    });
  }
  return list;
}

function addLargeFooter(widget, model) {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();

  addText(row, "Восход", {
    font: Font.systemFont(8),
    color: C.faint,
  });
  row.addSpacer(5);
  addText(row, displayTime(model.today.sunrise), {
    font: Font.mediumSystemFont(9),
    color: C.goldSoft,
  });
  row.addSpacer();
  addText(row, "ИВАНОВО · МСК", {
    font: Font.semiboldSystemFont(6.2),
    color: C.faint,
    align: "right",
    minScale: 0.8,
  });
  return row;
}

// ─── ЭКРАНЫ ОШИБКИ ───────────────────────────────────────────────────────────

function addMissingScreen(widget, model, family) {
  const small = family === "small";
  const parts = model.parts;

  widget.addSpacer(small ? 4 : 8);

  const card = makeCard(widget, small ? 10 : 12, small ? 6 : 9);

  addText(card, "НЕТ РАСПИСАНИЯ", {
    font: Font.semiboldSystemFont(small ? 5.8 : 6.5),
    color: C.gold,
  });

  card.addSpacer(2);

  addText(card, `${parts.day} ${MONTHS_GENITIVE[parts.month - 1]} ${parts.year}`, {
    font: Font.semiboldSystemFont(small ? 15 : 18),
    color: C.text,
    lineLimit: 0,
  });

  card.addSpacer(4);

  addText(card, "На этот месяц данных пока нет. Пришлите фотографию расписания — скрипт будет обновлён без изменения дизайна.", {
    font: Font.systemFont(small ? 7.2 : 8.4),
    color: C.muted,
    lineLimit: 0,
  });

  widget.addSpacer();
}

function buildWidget(model, family) {
  const widget = new ListWidget();
  widget.backgroundColor = C.bgBottom;

  const gradient = new LinearGradient();
  gradient.colors = [C.bgTop, C.bgMid, C.bgBottom];
  gradient.locations = [0, 0.58, 1];
  gradient.startPoint = new Point(0, 0);
  gradient.endPoint = new Point(1, 1);
  widget.backgroundGradient = gradient;

  if (family === "small") widget.setPadding(9, 9, 8, 9);
  else if (family === "large") widget.setPadding(14, 15, 12, 15);
  else widget.setPadding(10, 14, 9, 14);

  addHeader(widget, model, family);

  if (model.state === "missing") {
    addMissingScreen(widget, model, family);
    return widget;
  }

  if (family === "small") {
    widget.addSpacer(3);
    addHero(widget, model, family);
    widget.addSpacer(4);
    addSmallGrid(widget, model);
    widget.addSpacer();
    return widget;
  }

  if (family === "large") {
    widget.addSpacer(7);
    addHero(widget, model, family);
    widget.addSpacer(8);
    addSectionLabel(widget, model, family);
    widget.addSpacer(4);
    addLargeList(widget, model);
    widget.addSpacer();
    addLargeFooter(widget, model);
    return widget;
  }

  widget.addSpacer(4);
  addHero(widget, model, family);
  widget.addSpacer(5);
  addSectionLabel(widget, model, family);
  widget.addSpacer(2);
  addMediumGrid(widget, model);
  widget.addSpacer();
  return widget;
}

function chooseFamily() {
  const raw = config.widgetFamily;
  if (raw === "small") return "small";
  if (raw === "large" || raw === "extraLarge") return "large";
  if (raw === "medium") return "medium";

  if (CONFIG.previewFamily === "small" || CONFIG.previewFamily === "medium" || CONFIG.previewFamily === "large") {
    return CONFIG.previewFamily;
  }
  return "medium";
}

function setRefresh(widget, model) {
  const now = Date.now();
  let target = now + 10 * 60 * 1000;

  if (model.next) {
    target = Math.min(target, model.next.timestamp + 30 * 1000);
  }
  if (target <= now + 60 * 1000) {
    target = now + 60 * 1000;
  }
  widget.refreshAfterDate = new Date(target);
}

async function run() {
  const now = Date.now();
  const model = buildModel(now);
  const family = chooseFamily();
  const widget = buildWidget(model, family);

  setRefresh(widget, model);
  Script.setWidget(widget);

  if (!config.runsInWidget) {
    if (family === "small") await widget.presentSmall();
    else if (family === "large") await widget.presentLarge();
    else await widget.presentMedium();
  }

  Script.complete();
}

run().catch(async (error) => {
  console.log("Namaz widget error: " + String(error));
  const widget = new ListWidget();
  widget.backgroundColor = new Color("#04070C");

  const title = widget.addText("Намазы · Иваново");
  title.font = Font.boldSystemFont(14);
  title.textColor = new Color("#F5F2EA");

  widget.addSpacer(6);

  const message = widget.addText("Не удалось построить виджет.\n" + String(error));
  message.font = Font.systemFont(9);
  message.textColor = new Color("#D5B36B");
  message.lineLimit = 0;

  Script.setWidget(widget);
  if (!config.runsInWidget) await widget.presentMedium();
  Script.complete();
});
