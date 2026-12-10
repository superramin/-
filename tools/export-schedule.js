"use strict";

// Exports the SCHEDULE block from the Scriptable widget into the JSON contract
// used by the shareable web app (PWA).
//
// Usage: node tools/export-schedule.js

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const mock = require("../tests/mock-scriptable");

const root = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(root, "Namaz-Ivanovo.js"), "utf8");

class FakeDate extends Date {
  static now() { return Date.UTC(2026, 11, 10, 14, 31); }
}

const sandbox = {
  console,
  config: { runsInWidget: true, widgetFamily: "medium" },
  Script: { widget: null, setWidget(widget) { this.widget = widget; }, complete() {} },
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

const schedule = vm.runInContext('SCHEDULE["2026-12"]', sandbox);
if (!schedule || schedule.days.length !== 31) {
  throw new Error("Could not read the December schedule from Namaz-Ivanovo.js");
}

const document = {
  schemaVersion: 1,
  city: schedule.city,
  timezone: "Europe/Moscow",
  updatedAt: "2026-12-10T17:55:00+03:00",
  months: {
    "2026-12": {
      title: schedule.title,
      days: schedule.days.map((day) => ({
        day: day.day,
        fajr: day.fajr,
        sunrise: day.sunrise,
        dhuhr: day.dhuhr,
        asr: day.asr,
        maghrib: day.maghrib,
        isha: day.isha,
      })),
    },
  },
};

const json = JSON.stringify(document, null, 2) + "\n";
const targets = [
  path.join(root, "web", "data", "schedule.json"),
];

for (const target of targets) {
  fs.writeFileSync(target, json, "utf8");
  console.log(`Wrote ${target}`);
}
