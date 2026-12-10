"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const root = path.resolve(__dirname, "..");
const schedule = JSON.parse(fs.readFileSync(path.join(root, "web", "data", "schedule.json"), "utf8"));
const appSource = fs.readFileSync(path.join(root, "web", "app.js"), "utf8");

class ClassList {
  constructor(element) {
    this.element = element;
    this.set = new Set();
  }
  add(...values) {
    values.forEach((value) => {
      this.set.add(value);
      this.element._classes.add(value);
    });
  }
  remove(...values) {
    values.forEach((value) => {
      this.set.delete(value);
      this.element._classes.delete(value);
    });
  }
  contains(value) {
    return this.set.has(value);
  }
}

class Element {
  constructor(tag = "div", id = "") {
    this.tagName = tag.toUpperCase();
    this.id = id;
    this.children = [];
    this._textContent = "";
    this.style = {};
    this.attributes = {};
    this._classes = new Set();
    this.classList = new ClassList(this);
    this.listeners = {};
    this.disabled = false;
    this.open = false;
    this.hidden = false;
  }
  get className() {
    return [...this._classes].join(" ");
  }
  set className(value) {
    this._classes = new Set(String(value).split(/\s+/).filter(Boolean));
    this.classList.set = new Set(this._classes);
  }
  get textContent() {
    return this._textContent;
  }
  set textContent(value) {
    this._textContent = String(value);
    this.children = [];
  }
  append(...nodes) {
    for (const node of nodes) {
      if (node == null) continue;
      if (typeof node === "string") {
        const text = new Element("#text");
        text.textContent = node;
        this.children.push(text);
      } else {
        this.children.push(node);
      }
    }
  }
  appendChild(node) {
    this.append(node);
  }
  replaceChildren(...nodes) {
    this.children = [];
    const flat = [];
    for (const node of nodes) {
      if (node && node.isFragment) flat.push(...node.children);
      else if (node != null) flat.push(node);
    }
    this.children = flat;
  }
  setAttribute(name, value) {
    this.attributes[name] = String(value);
    if (name === "open") this.open = true;
  }
  removeAttribute(name) {
    delete this.attributes[name];
    if (name === "open") this.open = false;
  }
  addEventListener(name, callback) {
    this.listeners[name] = callback;
  }
  showModal() {
    this.open = true;
  }
  close() {
    this.open = false;
  }
}

class DocumentFragment extends Element {
  constructor() {
    super("#fragment");
    this.isFragment = true;
  }
}

const ids = [
  "dateLine", "monthBadge", "nextLabel", "statusPill", "nextName", "nextMeta",
  "nextTime", "countdown", "progressFill", "phaseLabel", "sunriseLabel",
  "sectionMeta", "prayerGrid", "upcomingSection", "upcomingGrid", "noteTitle", "noteText", "sourceLabel",
  "updatedLabel", "shareButton", "installButton", "refreshButton",
  "calendarSection", "calendarMonth", "prevMonth", "nextMonth", "calendarGrid",
  "dayDialog", "dayClose", "dayTitle", "daySubtitle", "dayBadge", "dayList",
  "daySunrise", "dayPrev", "dayToday", "dayNext", "dayDone",
  "installDialog", "installClose", "installDone", "installIntro",
  "installSteps", "toast",
];

function buildDom() {
  const elements = {};
  for (const id of ids) elements[id] = new Element("div", id);
  const document = {
    readyState: "complete",
    visibilityState: "visible",
    getElementById(id) {
      return elements[id] || null;
    },
    createElement(tag) {
      return new Element(tag);
    },
    createTextNode(text) {
      const node = new Element("#text");
      node.textContent = text;
      return node;
    },
    createDocumentFragment() {
      return new DocumentFragment();
    },
    addEventListener() {},
  };
  return { document, elements };
}

function moscowTimestamp(year, month, day, hours, minutes) {
  return Date.UTC(year, month - 1, day, hours - 3, minutes);
}

async function boot(fakeNow, scheduleData = schedule) {
  const { document, elements } = buildDom();
  const intervals = [];
  const windowListeners = {};
  class FakeDate extends Date {
    static now() {
      return fakeNow;
    }
  }
  const localStorageData = new Map();

  const sandbox = {
    console,
    document,
    Date: FakeDate,
    Intl,
    JSON,
    Math,
    String,
    Number,
    Object,
    Array,
    Promise,
    URL,
    setTimeout: (fn, ms) => setTimeout(fn, ms),
    clearTimeout,
    setInterval: (fn) => {
      intervals.push(fn);
      return intervals.length;
    },
    fetch: async () => ({
      ok: true,
      status: 200,
      json: async () => scheduleData,
    }),
    localStorage: {
      getItem: (key) => localStorageData.get(key) ?? null,
      setItem: (key, value) => localStorageData.set(key, String(value)),
    },
    navigator: {
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15",
      platform: "iPhone",
      maxTouchPoints: 5,
      standalone: false,
      share: undefined,
      clipboard: { writeText: async () => {} },
    },
    location: {
      protocol: "http:",
      hostname: "127.0.0.1",
      href: "http://127.0.0.1:8765/",
    },
    matchMedia: () => ({ matches: false }),
    addEventListener: (name, callback) => {
      windowListeners[name] = callback;
    },
    prompt: () => {},
    alert: () => {},
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  vm.createContext(sandbox);
  vm.runInContext(appSource, sandbox, { filename: "app.js" });
  await new Promise((resolve) => setTimeout(resolve, 20));
  return { sandbox, elements, intervals, windowListeners };
}

function text(elements, id) {
  return elements[id].textContent;
}

(async () => {
  console.log("Testing PWA rendering...");

  {
    const { elements, intervals } = await boot(moscowTimestamp(2026, 12, 10, 17, 31));
    assert.strictEqual(text(elements, "nextName"), "Фаджр");
    assert.strictEqual(text(elements, "nextTime"), "06:48");
    assert.strictEqual(text(elements, "nextMeta"), "завтра · 11 декабря");
    assert(text(elements, "countdown").startsWith("через 13 ч"), text(elements, "countdown"));
    assert.strictEqual(text(elements, "statusPill"), "СЕЙЧАС · ИША");
    assert.strictEqual(elements.prayerGrid.children.length, 5, "five prayer cells");
    assert(elements.prayerGrid.children[4].className.includes("is-active"), "Isha is active");
    assert.strictEqual(elements.upcomingGrid.children.length, 3, "three upcoming days");
    assert.strictEqual(elements.upcomingGrid.children[0].children[0].children[0].textContent, "11 дек");
    assert.strictEqual(elements.calendarGrid.children.length, 32, "calendar offset + 31 days");
    assert.strictEqual(elements.calendarSection.hidden, false, "calendar is visible");
    assert.strictEqual(elements.prevMonth.disabled, true, "no previous month in data");
    assert.strictEqual(elements.nextMonth.disabled, true, "no next month in data");
    elements.installButton.listeners.click();
    assert.strictEqual(elements.installDialog.open, true, "iOS install sheet opens");
    assert(elements.installSteps.children.length >= 3, "install steps are present");
    elements.installDone.listeners.click();
    elements.upcomingGrid.children[0].listeners.click();
    assert.strictEqual(elements.dayDialog.open, true, "day sheet opens");
    assert.strictEqual(text(elements, "dayTitle"), "11 декабря");
    assert.strictEqual(text(elements, "dayBadge"), "ЗАВТРА");
    assert.strictEqual(elements.dayList.children.length, 5, "five prayers in day sheet");
    elements.dayNext.listeners.click();
    assert.strictEqual(text(elements, "dayTitle"), "12 декабря");
    elements.dayClose.listeners.click();
    assert.strictEqual(elements.dayDialog.open, false, "day sheet closes");
    const calendarDay = elements.calendarGrid.children.find((node) => node.textContent === "20");
    assert(calendarDay, "calendar day 20 exists");
    calendarDay.listeners.click();
    assert.strictEqual(text(elements, "dayTitle"), "20 декабря");
    assert.strictEqual(elements.dayDialog.open, true, "calendar opens day sheet");
    elements.dayClose.listeners.click();
    console.log("  ok  after Isha → tomorrow Fajr, Isha active");
    console.log("  ok  upcoming three days rendered");
    console.log("  ok  calendar and interactive day sheet work");
    console.log("  ok  iOS install sheet opens");
    assert(intervals.length >= 2, "clock and auto-refresh intervals");
  }

  {
    const { elements } = await boot(moscowTimestamp(2026, 12, 10, 12, 0));
    assert.strictEqual(text(elements, "nextName"), "Зухр");
    assert.strictEqual(text(elements, "nextTime"), "12:30");
    assert(text(elements, "countdown").startsWith("через 30 мин"), text(elements, "countdown"));
    assert(elements.prayerGrid.children[1].className.includes("is-next"), "Dhuhr is next");
    assert(elements.prayerGrid.children[0].className.includes("is-past"), "Fajr is past");
    console.log("  ok  noon → Dhuhr next, Fajr past");
  }

  {
    const { elements } = await boot(moscowTimestamp(2026, 12, 10, 23, 59));
    assert.strictEqual(text(elements, "nextName"), "Фаджр");
    assert.strictEqual(text(elements, "nextTime"), "06:48");
    assert(text(elements, "nextLabel").includes("ЗАВТРА"), "tomorrow label");
    assert(elements.prayerGrid.children[4].className.includes("is-active"), "Isha still active");
    console.log("  ok  23:59 → Fajr tomorrow, Isha active");
  }

  {
    const { elements } = await boot(moscowTimestamp(2026, 12, 11, 0, 30));
    assert.strictEqual(text(elements, "nextName"), "Фаджр");
    assert.strictEqual(text(elements, "nextTime"), "06:48");
    assert.strictEqual(text(elements, "statusPill").startsWith("ДАЛЕЕ"), true);
    assert(elements.prayerGrid.children[0].className.includes("is-next"), "Fajr is next");
    console.log("  ok  after midnight → today's Fajr next");
  }

  {
    const { elements } = await boot(moscowTimestamp(2027, 2, 3, 12, 0));
    assert.strictEqual(text(elements, "nextName"), "Нет данных");
    assert.strictEqual(elements.prayerGrid.children.length, 0, "no prayer cells for missing month");
    assert.strictEqual(elements.upcomingSection.hidden, true, "upcoming section hidden");
    console.log("  ok  missing month → graceful empty state");
  }

  {
    const updated = JSON.parse(JSON.stringify(schedule));
    updated.months["2026-12"].days[10].fajr = "6:49";
    const { elements } = await boot(moscowTimestamp(2026, 12, 10, 17, 31), updated);
    assert.strictEqual(text(elements, "nextTime"), "06:49");
    console.log("  ok  schedule JSON update changes tomorrow's Fajr");
  }

  console.log("PWA tests passed.");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
