"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");
const mock = require("./mock-scriptable");

const source = fs.readFileSync(path.join(__dirname, "..", "Namaz-Ivanovo.js"), "utf8");

function moscowTimestamp(year, month, day, hours, minutes) {
  return Date.UTC(year, month - 1, day, hours, minutes) - 3 * 60 * 60 * 1000;
}

function loadAt(nowMs) {
  class FakeDate extends Date {
    static now() { return nowMs; }
  }

  const sandbox = {
    console,
    config: {
      runsInWidget: true,
      widgetFamily: "medium",
    },
    Script: {
      widget: null,
      setWidget(widget) { this.widget = widget; },
      complete() {},
    },
    Date: FakeDate,
    ListWidget: mock.ListWidget,
    Color: mock.Color,
    Font: mock.Font,
    Size: mock.Size,
    Point: mock.Point,
    LinearGradient: mock.LinearGradient,
  };

  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: "Namaz-Ivanovo.js" });
  return sandbox;
}

function localTime(ms) {
  return new Date(ms).toISOString();
}

const cases = [
  {
    name: "before Fajr",
    now: moscowTimestamp(2026, 12, 10, 5, 0),
    next: "Фаджр",
    nextTime: "6:48",
    tomorrow: false,
    active: -1,
    countdown: "1 ч 48 мин",
  },
  {
    name: "during Fajr",
    now: moscowTimestamp(2026, 12, 10, 7, 0),
    next: "Зухр",
    nextTime: "12:30",
    tomorrow: false,
    active: 0,
    countdown: "5 ч 30 мин",
  },
  {
    name: "after sunrise before Dhuhr",
    now: moscowTimestamp(2026, 12, 10, 8, 50),
    next: "Зухр",
    nextTime: "12:30",
    tomorrow: false,
    active: -1,
    countdown: "3 ч 40 мин",
  },
  {
    name: "before Isha",
    now: moscowTimestamp(2026, 12, 10, 17, 5),
    next: "Иша",
    nextTime: "17:06",
    tomorrow: false,
    active: 3,
    countdown: "1 мин",
  },
  {
    name: "after Isha / tomorrow Fajr",
    now: moscowTimestamp(2026, 12, 10, 17, 31),
    next: "Фаджр",
    nextTime: "6:48",
    tomorrow: true,
    active: 4,
    countdown: "13 ч 17 мин",
  },
  {
    name: "late night / tomorrow Fajr",
    now: moscowTimestamp(2026, 12, 10, 23, 59),
    next: "Фаджр",
    nextTime: "6:48",
    tomorrow: true,
    active: 4,
    countdown: "6 ч 49 мин",
  },
  {
    name: "after midnight",
    now: moscowTimestamp(2026, 12, 11, 0, 30),
    next: "Фаджр",
    nextTime: "6:48",
    tomorrow: false,
    active: -1,
    countdown: "6 ч 18 мин",
  },
];

console.log("Testing prayer selection and countdowns...");
for (const testCase of cases) {
  const sandbox = loadAt(testCase.now);
  const model = sandbox.buildModel(testCase.now);
  assert.strictEqual(model.state, "ok", `${testCase.name}: state`);
  assert(model.next, `${testCase.name}: next exists`);
  assert.strictEqual(model.next.label, testCase.next, `${testCase.name}: next name`);
  assert.strictEqual(model.next.time, testCase.nextTime, `${testCase.name}: next time`);
  assert.strictEqual(model.next.isTomorrow, testCase.tomorrow, `${testCase.name}: tomorrow`);
  assert.strictEqual(model.activeIndex, testCase.active, `${testCase.name}: active`);
  assert.strictEqual(model.countdown, testCase.countdown, `${testCase.name}: countdown`);
  console.log(`  ok  ${testCase.name}: ${model.next.label} ${model.next.time} (${model.countdown})`);
}

console.log("\nTesting schedule boundaries...");
{
  // Last minute of December; January has not been added yet.
  const now = moscowTimestamp(2026, 12, 31, 23, 59);
  const sandbox = loadAt(now);
  const model = sandbox.buildModel(now);
  assert.strictEqual(model.state, "ok");
  assert.strictEqual(model.next, null, "Dec 31 should report missing tomorrow data");
  const widget = sandbox.Script.widget;
  assert(widget, "widget should still build");
  console.log("  ok  Dec 31 after Isha builds without throwing and reports no next-day data");

  // Simulate January being present by injecting a valid month into the same VM.
  const january = {
    city: "Иваново",
    title: "Январь 2027",
    days: Array.from({ length: 31 }, (_, index) => ({
      day: index + 1,
      fajr: "7:00",
      sunrise: "8:50",
      dhuhr: "12:30",
      asr: "13:40",
      maghrib: "15:30",
      isha: "16:45",
    })),
  };
  sandbox.SCHEDULE = vm.runInContext("SCHEDULE", sandbox);
  sandbox.SCHEDULE["2027-01"] = january;
  vm.runInContext('delete MONTH_CACHE["2027-01"]', sandbox);
  const rollover = sandbox.buildModel(now);
  assert(rollover.next, "Jan 1 Fajr should be found");
  assert.strictEqual(rollover.next.time, "7:00");
  assert.strictEqual(rollover.next.isTomorrow, true);
  console.log(`  ok  year rollover uses 2027-01: ${rollover.next.label} ${rollover.next.time}`);
}

console.log("\nTesting missing month...");
{
  const now = moscowTimestamp(2027, 2, 3, 12, 0);
  const sandbox = loadAt(now);
  const model = sandbox.buildModel(now);
  assert.strictEqual(model.state, "missing");
  assert(sandbox.Script.widget, "missing-month widget should build");
  console.log("  ok  missing month renders a fallback without throwing");
}

console.log("\nTesting source rows...");
{
  const sandbox = loadAt(moscowTimestamp(2026, 12, 10, 17, 31));
  const December = vm.runInContext('SCHEDULE["2026-12"]', sandbox);
  assert.strictEqual(December.days.length, 31, "31 days");
  const expected = [
    ["6:37", "8:28", "12:30", "13:52", "15:42", "17:12"],
    ["6:39", "8:29", "12:30", "13:51", "15:41", "17:11"],
    ["6:40", "8:31", "12:30", "13:50", "15:40", "17:10"],
    ["6:41", "8:33", "12:30", "13:50", "15:39", "17:09"],
    ["6:43", "8:34", "12:30", "13:49", "15:38", "17:08"],
    ["6:44", "8:36", "12:30", "13:48", "15:38", "17:08"],
    ["6:45", "8:37", "12:30", "13:48", "15:37", "17:07"],
    ["6:46", "8:39", "12:30", "13:48", "15:36", "17:06"],
    ["6:47", "8:40", "12:30", "13:47", "15:36", "17:06"],
    ["6:48", "8:42", "12:30", "13:47", "15:36", "17:06"],
    ["6:48", "8:43", "12:30", "13:47", "15:35", "17:05"],
    ["6:48", "8:44", "12:30", "13:46", "15:35", "17:05"],
    ["6:51", "8:45", "12:30", "13:46", "15:35", "17:05"],
    ["6:52", "8:46", "12:30", "13:46", "15:35", "17:05"],
    ["6:53", "8:47", "12:30", "13:46", "15:35", "17:05"],
    ["6:54", "8:48", "12:30", "13:47", "15:35", "17:05"],
    ["6:54", "8:49", "12:30", "13:47", "15:35", "17:05"],
    ["6:55", "8:50", "12:30", "13:47", "15:35", "17:05"],
    ["6:56", "8:51", "12:30", "13:47", "15:35", "17:05"],
    ["6:56", "8:51", "12:30", "13:47", "15:35", "17:05"],
    ["6:57", "8:52", "12:30", "13:48", "15:36", "17:06"],
    ["6:57", "8:53", "12:30", "13:49", "15:36", "17:06"],
    ["6:58", "8:53", "12:30", "13:49", "15:37", "17:07"],
    ["6:58", "8:53", "12:30", "13:50", "15:38", "17:08"],
    ["6:58", "8:54", "12:30", "13:51", "15:38", "17:08"],
    ["6:59", "8:54", "12:30", "13:51", "15:39", "17:09"],
    ["6:59", "8:54", "12:30", "13:52", "15:40", "17:10"],
    ["6:59", "8:54", "12:30", "13:53", "15:41", "17:11"],
    ["6:59", "8:54", "12:30", "13:54", "15:42", "17:12"],
    ["6:59", "8:54", "12:30", "13:55", "15:43", "17:13"],
    ["6:59", "8:54", "12:30", "13:56", "15:44", "17:14"],
  ];
  for (let index = 0; index < expected.length; index += 1) {
    const entry = December.days[index];
    assert.strictEqual(entry.day, index + 1, `day ${index + 1}`);
    const actual = [entry.fajr, entry.sunrise, entry.dhuhr, entry.asr, entry.maghrib, entry.isha];
    assert.deepStrictEqual(actual, expected[index], `times for day ${index + 1}`);
  }
  console.log("  ok  all 31 days x 6 times match the verified transcription");
}

console.log("\nTesting layout fit (approximate glyph metrics)...");
for (const family of ["small", "medium", "large"]) {
  const now = moscowTimestamp(2026, 12, 10, 17, 31);
  const sandbox = loadAt(now);
  sandbox.config.widgetFamily = family;
  // Rebuild via the public buildModel/buildWidget functions.
  const model = sandbox.buildModel(now);
  const widget = sandbox.buildWidget(model, family);
  const report = mock.inspect(widget, family);
  const root = report.nodes[0];
  const rootOverflow = Math.max(0, root.height - report.dimensions.height);
  const rowOverflows = report.nodes.filter((node) => node.overflowX > 0.5);
  const colOverflows = report.nodes.filter((node) => node.overflowY > 0.5 && node.type !== "widget");
  console.log(`  ${family}: required ${root.height.toFixed(1)} / ${report.dimensions.height}, width ${root.width.toFixed(1)} / ${report.dimensions.width}`);
  if (rootOverflow > 0.5) console.log(`    VERTICAL OVERFLOW: ${rootOverflow.toFixed(1)}`);
  for (const node of rowOverflows.slice(0, 8)) {
    console.log(`    X overflow ${node.overflowX.toFixed(1)} at ${node.path}: ${node.text || node.type}`);
  }
  for (const node of colOverflows.slice(0, 8)) {
    console.log(`    Y overflow ${node.overflowY.toFixed(1)} at ${node.path}: ${node.text || node.type}`);
  }
}

console.log("\nDone.");
