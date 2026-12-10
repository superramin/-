(() => {
  "use strict";

  const DATA_URL = "./data/schedule.json";
  const CACHE_KEY = "namaz-ivanovo-schedule-v1";
  const MOSCOW_OFFSET_MINUTES = 3 * 60;
  const AUTO_REFRESH_MS = 15 * 60 * 1000;

  const PRAYERS = [
    { key: "fajr", name: "Фаджр" },
    { key: "dhuhr", name: "Зухр" },
    { key: "asr", name: "Аср" },
    { key: "maghrib", name: "Магриб" },
    { key: "isha", name: "Иша" },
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

  const els = {
    dateLine: document.getElementById("dateLine"),
    monthBadge: document.getElementById("monthBadge"),
    nextLabel: document.getElementById("nextLabel"),
    statusPill: document.getElementById("statusPill"),
    nextName: document.getElementById("nextName"),
    nextMeta: document.getElementById("nextMeta"),
    nextTime: document.getElementById("nextTime"),
    countdown: document.getElementById("countdown"),
    progressFill: document.getElementById("progressFill"),
    phaseLabel: document.getElementById("phaseLabel"),
    sunriseLabel: document.getElementById("sunriseLabel"),
    sectionMeta: document.getElementById("sectionMeta"),
    prayerGrid: document.getElementById("prayerGrid"),
    upcomingSection: document.getElementById("upcomingSection"),
    upcomingGrid: document.getElementById("upcomingGrid"),
    calendarSection: document.getElementById("calendarSection"),
    calendarMonth: document.getElementById("calendarMonth"),
    prevMonth: document.getElementById("prevMonth"),
    nextMonth: document.getElementById("nextMonth"),
    calendarGrid: document.getElementById("calendarGrid"),
    dayDialog: document.getElementById("dayDialog"),
    dayClose: document.getElementById("dayClose"),
    dayTitle: document.getElementById("dayTitle"),
    daySubtitle: document.getElementById("daySubtitle"),
    dayBadge: document.getElementById("dayBadge"),
    dayList: document.getElementById("dayList"),
    daySunrise: document.getElementById("daySunrise"),
    dayPrev: document.getElementById("dayPrev"),
    dayToday: document.getElementById("dayToday"),
    dayNext: document.getElementById("dayNext"),
    dayDone: document.getElementById("dayDone"),
    noteTitle: document.getElementById("noteTitle"),
    noteText: document.getElementById("noteText"),
    sourceLabel: document.getElementById("sourceLabel"),
    updatedLabel: document.getElementById("updatedLabel"),
    shareButton: document.getElementById("shareButton"),
    installButton: document.getElementById("installButton"),
    refreshButton: document.getElementById("refreshButton"),
    installDialog: document.getElementById("installDialog"),
    installClose: document.getElementById("installClose"),
    installDone: document.getElementById("installDone"),
    installIntro: document.getElementById("installIntro"),
    installSteps: document.getElementById("installSteps"),
    toast: document.getElementById("toast"),
  };

  const state = {
    schedule: null,
    source: "none",
    error: null,
    model: null,
    lastFetchAt: 0,
    lastGridSignature: "",
    lastUpcomingSignature: "",
    lastCalendarSignature: "",
    calendarMonthKey: null,
    selectedDayKey: null,
    updatedCache: null,
    deferredPrompt: null,
    toastTimer: null,
  };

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

  function moscowParts(timestamp) {
    const shifted = new Date(timestamp + MOSCOW_OFFSET_MINUTES * 60000);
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
      time.minutes
    ) - MOSCOW_OFFSET_MINUTES * 60000;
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

  function shortDate(parts) {
    return `${parts.day} ${MONTHS_SHORT[parts.month - 1]} · ${WEEKDAYS_SHORT[parts.weekday]}`;
  }

  function monthBadge(parts) {
    return `${MONTHS_UPPER[parts.month - 1]} ${parts.year}`;
  }

  function dateKey(parts) {
    return `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}`;
  }

  function sameDay(a, b) {
    return a.year === b.year && a.month === b.month && a.day === b.day;
  }

  function parseMonthKey(key) {
    const match = /^(\d{4})-(\d{2})$/.exec(String(key || ""));
    if (!match) return null;
    return { year: Number(match[1]), month: Number(match[2]) };
  }

  function monthTitleFromKey(key) {
    const parts = parseMonthKey(key);
    if (!parts) return "—";
    return `${MONTHS_UPPER[parts.month - 1]} ${parts.year}`;
  }

  function formatDuration(milliseconds) {
    const totalMinutes = Math.max(0, Math.ceil(milliseconds / 60000));
    if (totalMinutes < 1) return "меньше минуты";
    const days = Math.floor(totalMinutes / 1440);
    const hours = Math.floor((totalMinutes % 1440) / 60);
    const minutes = totalMinutes % 60;
    if (days > 0) return hours > 0 ? `${days} д ${hours} ч` : `${days} д`;
    if (hours > 0) return minutes > 0 ? `${hours} ч ${minutes} мин` : `${hours} ч`;
    return `${minutes} мин`;
  }

  function validateSchedule(data) {
    if (!data || typeof data !== "object" || !data.months) {
      throw new Error("В файле нет блока months.");
    }
    const keys = Object.keys(data.months);
    if (!keys.length) throw new Error("В расписании нет ни одного месяца.");

    for (const key of keys) {
      const match = /^(\d{4})-(\d{2})$/.exec(key);
      if (!match) throw new Error(`Неверный ключ месяца: ${key}.`);
      const year = Number(match[1]);
      const month = Number(match[2]);
      if (month < 1 || month > 12) throw new Error(`Неверный месяц: ${key}.`);
      const monthData = data.months[key];
      const days = monthData && monthData.days;
      if (!Array.isArray(days)) throw new Error(`В ${key} нет массива days.`);
      if (days.length !== monthLength(year, month)) {
        throw new Error(`В ${key} должно быть ${monthLength(year, month)} дней.`);
      }

      for (let index = 0; index < days.length; index += 1) {
        const day = days[index];
        if (!day || day.day !== index + 1) {
          throw new Error(`В ${key} нарушен порядок дней.`);
        }
        const minutes = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"].map((field) => {
          const parsed = parseTime(day[field]);
          if (!parsed) throw new Error(`В ${key}, день ${day.day}: неверное время.`);
          return parsed.hours * 60 + parsed.minutes;
        });
        for (let i = 1; i < minutes.length; i += 1) {
          if (minutes[i] <= minutes[i - 1]) {
            throw new Error(`В ${key}, день ${day.day}: времена идут не по порядку.`);
          }
        }
      }
    }
    return data;
  }

  function dayFor(schedule, parts) {
    const month = schedule.months[monthKey(parts)];
    if (!month) return null;
    return month.days.find((item) => item.day === parts.day) || null;
  }

  function buildModel(schedule, now) {
    const parts = moscowParts(now);
    const day = dayFor(schedule, parts);

    if (!day) {
      return {
        error: "Нет расписания на этот месяц",
        parts,
        dateLine: longDate(parts),
        monthBadge: monthBadge(parts),
      };
    }

    const timeline = PRAYERS.map((prayer, index) => {
      const time = day[prayer.key];
      return {
        key: prayer.key,
        name: prayer.name,
        index,
        time,
        display: displayTime(time),
        timestamp: dateTimestamp(parts, time),
      };
    });

    const sunriseTimestamp = dateTimestamp(parts, day.sunrise);
    let activeIndex = -1;

    if (now >= timeline[0].timestamp && now < sunriseTimestamp) {
      activeIndex = 0;
    }
    if (activeIndex === -1) {
      for (let index = 1; index < timeline.length; index += 1) {
        const current = timeline[index];
        const next = timeline[index + 1];
        if (now >= current.timestamp && (!next || now < next.timestamp)) {
          activeIndex = index;
          break;
        }
      }
    }

    let next = null;
    let nextIndex = -1;

    const sameDayNext = timeline.find((item) => item.timestamp > now);
    if (sameDayNext) {
      next = {
        name: sameDayNext.name,
        time: sameDayNext.display,
        timestamp: sameDayNext.timestamp,
        index: sameDayNext.index,
        isTomorrow: false,
      };
      nextIndex = sameDayNext.index;
    } else {
      const tomorrowParts = shiftDate(parts, 1);
      const tomorrowDay = dayFor(schedule, tomorrowParts);
      if (tomorrowDay) {
        const tomorrowFajr = dateTimestamp(tomorrowParts, tomorrowDay.fajr);
        if (tomorrowFajr !== null) {
          next = {
            name: "Фаджр",
            time: displayTime(tomorrowDay.fajr),
            timestamp: tomorrowFajr,
            index: 0,
            isTomorrow: true,
            parts: tomorrowParts,
          };
        }
      }
    }

    const slots = timeline.map((item) => {
      let slotState = "upcoming";
      if (item.index === activeIndex) slotState = "active";
      else if (item.index === nextIndex) slotState = "next";
      else if (item.timestamp <= now) slotState = "past";
      return { ...item, state: slotState };
    });

    let progress = 0;
    if (next) {
      let previousTimestamp;
      if (next.isTomorrow) {
        previousTimestamp = timeline[timeline.length - 1].timestamp;
      } else if (next.index === 0) {
        previousTimestamp = Date.UTC(parts.year, parts.month - 1, parts.day, 0, 0)
          - MOSCOW_OFFSET_MINUTES * 60000;
      } else {
        previousTimestamp = timeline[next.index - 1].timestamp;
      }
      const total = Math.max(1, next.timestamp - previousTimestamp);
      progress = Math.min(1, Math.max(0, (now - previousTimestamp) / total));
    }

    const nextMeta = next
      ? (next.isTomorrow
        ? `завтра · ${next.parts.day} ${MONTHS_GENITIVE[next.parts.month - 1]}`
        : "сегодня")
      : "расписание на завтра не добавлено";

    return {
      error: null,
      parts,
      dateLine: longDate(parts),
      shortDate: shortDate(parts),
      monthBadge: monthBadge(parts),
      timeline,
      slots,
      activeIndex,
      activeName: activeIndex >= 0 ? timeline[activeIndex].name : null,
      next,
      nextIndex,
      nextMeta,
      countdown: next ? `через ${formatDuration(next.timestamp - now)}` : "нет данных",
      progress,
      sunrise: displayTime(day.sunrise),
      city: schedule.city || "Иваново",
    };
  }

  function setText(element, value) {
    if (element && element.textContent !== value) element.textContent = value;
  }

  function renderGrid(model) {
    if (!model || model.error) {
      els.prayerGrid.replaceChildren();
      state.lastGridSignature = "";
      return;
    }

    const signature = [
      model.dateLine,
      model.activeIndex,
      model.nextIndex,
      model.next ? model.next.isTomorrow : "none",
      model.slots.map((slot) => slot.display).join(","),
    ].join("|");
    if (signature === state.lastGridSignature) return;
    state.lastGridSignature = signature;

    const fragment = document.createDocumentFragment();
    for (const slot of model.slots) {
      const cell = document.createElement("div");
      cell.className = "prayer";
      if (slot.state === "active") cell.classList.add("is-active");
      if (slot.state === "next") cell.classList.add("is-next");
      if (slot.state === "past") cell.classList.add("is-past");
      cell.setAttribute("aria-label", `${slot.name}, ${slot.display}`);
      if (slot.state === "active") cell.setAttribute("aria-current", "time");

      const name = document.createElement("span");
      name.className = "prayer-name";
      name.textContent = slot.name;

      const time = document.createElement("span");
      time.className = "prayer-time";
      time.textContent = slot.display;

      cell.append(name, time);
      fragment.append(cell);
    }
    els.prayerGrid.replaceChildren(fragment);
  }

  function upcomingDays(schedule, parts, count) {
    const days = [];
    for (let offset = 1; offset <= count; offset += 1) {
      const dateParts = shiftDate(parts, offset);
      const day = dayFor(schedule, dateParts);
      if (!day) break;
      days.push({
        dateParts,
        dateKey: dateKey(dateParts),
        fajr: displayTime(day.fajr),
        maghrib: displayTime(day.maghrib),
      });
    }
    return days;
  }

  function renderUpcoming(schedule, model) {
    if (!schedule || !model || model.error) {
      els.upcomingSection.hidden = true;
      els.upcomingGrid.replaceChildren();
      state.lastUpcomingSignature = "";
      return;
    }

    const days = upcomingDays(schedule, model.parts, 3);
    if (!days.length) {
      els.upcomingSection.hidden = true;
      els.upcomingGrid.replaceChildren();
      state.lastUpcomingSignature = "";
      return;
    }

    const signature = days.map((item) => `${item.dateKey}|${item.fajr}|${item.maghrib}`).join(",");
    if (signature === state.lastUpcomingSignature) return;
    state.lastUpcomingSignature = signature;
    els.upcomingSection.hidden = false;

    const fragment = document.createDocumentFragment();
    for (const item of days) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "day-card";
      card.setAttribute(
        "aria-label",
        `Открыть расписание на ${item.dateParts.day} ${MONTHS_GENITIVE[item.dateParts.month - 1]}`
      );
      card.addEventListener("click", () => openDay(item.dateParts));

      const head = document.createElement("div");
      head.className = "day-head";
      const date = document.createElement("span");
      date.className = "day-date";
      date.textContent = `${item.dateParts.day} ${MONTHS_SHORT[item.dateParts.month - 1]}`;
      const week = document.createElement("span");
      week.className = "day-week";
      week.textContent = WEEKDAYS_SHORT[item.dateParts.weekday];
      const chevron = document.createElement("span");
      chevron.className = "day-chevron";
      chevron.setAttribute("aria-hidden", "true");
      chevron.textContent = "›";
      const meta = document.createElement("span");
      meta.className = "day-head-meta";
      meta.append(week, chevron);
      head.append(date, meta);

      const times = document.createElement("div");
      times.className = "day-times";

      const fajr = document.createElement("div");
      const fajrLabel = document.createElement("span");
      fajrLabel.className = "day-time-label";
      fajrLabel.textContent = "Фаджр";
      const fajrTime = document.createElement("span");
      fajrTime.className = "day-time-value";
      fajrTime.textContent = item.fajr;
      fajr.append(fajrLabel, fajrTime);

      const maghrib = document.createElement("div");
      const maghribLabel = document.createElement("span");
      maghribLabel.className = "day-time-label";
      maghribLabel.textContent = "Магриб";
      const maghribTime = document.createElement("span");
      maghribTime.className = "day-time-value is-maghrib";
      maghribTime.textContent = item.maghrib;
      maghrib.append(maghribLabel, maghribTime);

      times.append(fajr, maghrib);
      card.append(head, times);
      fragment.append(card);
    }
    els.upcomingGrid.replaceChildren(fragment);
  }

  function calendarKeys(schedule) {
    return Object.keys(schedule.months).sort();
  }

  function partsFromKey(key, day) {
    const parsed = parseMonthKey(key);
    if (!parsed) return null;
    const weekday = new Date(Date.UTC(parsed.year, parsed.month - 1, day)).getUTCDay();
    return { year: parsed.year, month: parsed.month, day, weekday };
  }

  function resolveCalendarMonth(schedule) {
    const keys = calendarKeys(schedule);
    if (!keys.length) return null;
    if (state.calendarMonthKey && schedule.months[state.calendarMonthKey]) {
      return state.calendarMonthKey;
    }
    const todayKey = monthKey(moscowParts(Date.now()));
    if (schedule.months[todayKey]) return todayKey;
    return keys[0];
  }

  function renderCalendar(schedule, model) {
    if (!schedule) {
      els.calendarSection.hidden = true;
      els.calendarGrid.replaceChildren();
      state.lastCalendarSignature = "";
      return;
    }

    const keys = calendarKeys(schedule);
    const key = resolveCalendarMonth(schedule);
    if (!key) {
      els.calendarSection.hidden = true;
      els.calendarGrid.replaceChildren();
      state.lastCalendarSignature = "";
      return;
    }

    state.calendarMonthKey = key;
    const parsed = parseMonthKey(key);
    const todayParts = moscowParts(Date.now());
    const monthData = schedule.months[key];
    const signature = [
      key,
      dateKey(todayParts),
      state.selectedDayKey || "",
      monthData.days.map((day) => day.fajr + day.maghrib).join(","),
    ].join("|");
    if (signature === state.lastCalendarSignature) return;
    state.lastCalendarSignature = signature;
    els.calendarSection.hidden = false;
    setText(els.calendarMonth, monthTitleFromKey(key));

    const index = keys.indexOf(key);
    els.prevMonth.disabled = index <= 0;
    els.nextMonth.disabled = index < 0 || index >= keys.length - 1;

    const fragment = document.createDocumentFragment();
    const firstWeekday = new Date(Date.UTC(parsed.year, parsed.month - 1, 1)).getUTCDay();
    const offset = (firstWeekday + 6) % 7;

    for (let blank = 0; blank < offset; blank += 1) {
      const empty = document.createElement("span");
      empty.className = "calendar-day is-empty";
      fragment.append(empty);
    }

    const total = monthLength(parsed.year, parsed.month);
    for (let day = 1; day <= total; day += 1) {
      const parts = partsFromKey(key, day);
      const exists = monthData.days.some((item) => item.day === day);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "calendar-day";
      button.textContent = String(day);
      button.setAttribute(
        "aria-label",
        `${day} ${MONTHS_GENITIVE[parsed.month - 1]}${exists ? "" : ", нет расписания"}`
      );

      if (exists) {
        button.classList.add("has-data");
        if (parts.weekday === 5) button.classList.add("is-friday");
        if (sameDay(parts, todayParts)) button.classList.add("is-today");
        if (dateKey(parts) === state.selectedDayKey) button.classList.add("is-selected");
        button.addEventListener("click", () => openDay(parts));
      } else {
        button.disabled = true;
      }
      fragment.append(button);
    }

    els.calendarGrid.replaceChildren(fragment);
  }

  function setDayBadge(text, variant) {
    if (!text) {
      els.dayBadge.hidden = true;
      return;
    }
    els.dayBadge.hidden = false;
    els.dayBadge.className = `status-pill${variant ? ` ${variant}` : ""}`;
    setText(els.dayBadge, text);
  }

  function renderDayDialog(parts, day) {
    const todayParts = moscowParts(Date.now());
    const tomorrowParts = shiftDate(todayParts, 1);
    const isToday = sameDay(parts, todayParts);
    const isTomorrow = sameDay(parts, tomorrowParts);
    const todayModel = isToday ? buildModel(state.schedule, Date.now()) : null;

    setText(els.dayTitle, `${parts.day} ${MONTHS_GENITIVE[parts.month - 1]}`);
    setText(els.daySubtitle, `${WEEKDAYS_FULL[parts.weekday]} · ${parts.year}`);

    if (isToday) {
      setDayBadge("СЕГОДНЯ", null);
    } else if (isTomorrow) {
      setDayBadge("ЗАВТРА", "is-next");
    } else {
      setDayBadge(null, null);
    }

    const fragment = document.createDocumentFragment();
    for (let index = 0; index < PRAYERS.length; index += 1) {
      const prayer = PRAYERS[index];
      const row = document.createElement("div");
      row.className = "day-row";
      if (todayModel && index === todayModel.activeIndex) {
        row.classList.add("is-active");
      } else if (todayModel && index === todayModel.nextIndex) {
        row.classList.add("is-next");
      }

      const name = document.createElement("span");
      name.className = "day-row-name";
      name.textContent = prayer.name;

      const right = document.createElement("span");
      if (todayModel && index === todayModel.activeIndex) {
        const stateLabel = document.createElement("span");
        stateLabel.className = "day-row-state";
        stateLabel.textContent = "СЕЙЧАС";
        right.append(stateLabel);
      } else if (todayModel && index === todayModel.nextIndex) {
        const stateLabel = document.createElement("span");
        stateLabel.className = "day-row-state";
        stateLabel.textContent = "ДАЛЕЕ";
        right.append(stateLabel);
      }

      const time = document.createElement("strong");
      time.className = "day-row-time";
      time.textContent = displayTime(day[prayer.key]);
      right.append(time);
      row.append(name, right);
      fragment.append(row);
    }
    els.dayList.replaceChildren(fragment);
    setText(els.daySunrise, displayTime(day.sunrise));

    const previous = shiftDate(parts, -1);
    const next = shiftDate(parts, 1);
    els.dayPrev.disabled = !dayFor(state.schedule, previous);
    els.dayNext.disabled = !dayFor(state.schedule, next);
    els.dayToday.disabled = isToday;
  }

  function openDay(parts) {
    if (!state.schedule) {
      showToast("Расписание ещё не загружено");
      return;
    }
    const day = dayFor(state.schedule, parts);
    if (!day) {
      showToast("На эту дату расписания пока нет");
      return;
    }

    state.selectedDayKey = dateKey(parts);
    const selectedMonth = `${parts.year}-${pad2(parts.month)}`;
    if (state.schedule.months[selectedMonth]) state.calendarMonthKey = selectedMonth;
    state.lastCalendarSignature = "";
    renderCalendar(state.schedule, state.model);
    renderDayDialog(parts, day);

    if (!els.dayDialog.open) {
      if (typeof els.dayDialog.showModal === "function") els.dayDialog.showModal();
      else els.dayDialog.setAttribute("open", "");
    }
  }

  function closeDay() {
    if (els.dayDialog.open) els.dayDialog.close();
    else els.dayDialog.removeAttribute("open");
  }

  function moveDay(offset) {
    if (!state.selectedDayKey) return;
    const parsed = state.selectedDayKey.split("-").map(Number);
    const parts = partsFromKey(`${parsed[0]}-${pad2(parsed[1])}`, parsed[2]);
    if (!parts) return;
    openDay(shiftDate(parts, offset));
  }

  function moveMonth(offset) {
    if (!state.schedule) return;
    const keys = calendarKeys(state.schedule);
    const current = state.calendarMonthKey;
    const index = keys.indexOf(current);
    const target = keys[index + offset];
    if (!target) return;
    state.calendarMonthKey = target;
    state.lastCalendarSignature = "";
    renderCalendar(state.schedule, state.model);
  }

  function render() {
    const schedule = state.schedule;
    const now = Date.now();
    const model = schedule ? buildModel(schedule, now) : null;
    state.model = model;

    if (!model) {
      const parts = moscowParts(now);
      setText(els.dateLine, longDate(parts));
      setText(els.monthBadge, monthBadge(parts));
      setText(els.nextLabel, "СЛЕДУЮЩИЙ НАМАЗ");
      setText(els.statusPill, "НЕТ ДАННЫХ");
      els.statusPill.className = "status-pill is-error";
      setText(els.nextName, "Нет данных");
      setText(els.nextMeta, state.error || "Не удалось загрузить расписание");
      setText(els.nextTime, "—:—");
      setText(els.countdown, "—");
      setText(els.phaseLabel, "—");
      setText(els.sunriseLabel, "Восход —");
      setText(els.sectionMeta, "—");
      setText(els.noteTitle, "Расписание не загрузилось");
      setText(els.noteText, state.error || "Проверьте подключение и нажмите «Обновить».");
      setText(els.updatedLabel, "нет данных");
      els.progressFill.style.width = "0%";
      renderUpcoming(null, null);
      renderCalendar(null, null);
      renderGrid(null);
      return;
    }

    setText(els.dateLine, model.dateLine);
    setText(els.monthBadge, model.monthBadge);
    setText(els.nextLabel, model.next && model.next.isTomorrow
      ? "СЛЕДУЮЩИЙ НАМАЗ · ЗАВТРА"
      : "СЛЕДУЮЩИЙ НАМАЗ");

    if (model.error) {
      setText(els.statusPill, "НЕТ ДАННЫХ");
      els.statusPill.className = "status-pill is-error";
      setText(els.nextName, "Нет данных");
      setText(els.nextMeta, model.error);
      setText(els.nextTime, "—:—");
      setText(els.countdown, "—");
      setText(els.phaseLabel, "—");
      setText(els.sunriseLabel, "Восход —");
      setText(els.sectionMeta, "—");
      setText(els.noteTitle, "Нет расписания на этот месяц");
      setText(els.noteText, "Пришлите фотографию нового месяца — файл расписания будет обновлён.");
      setText(els.updatedLabel, schedule.updatedAt ? `обновлено ${formatUpdated(schedule.updatedAt)}` : "нет данных");
      els.progressFill.style.width = "0%";
      renderUpcoming(schedule, model);
      renderCalendar(schedule, model);
      renderGrid(model);
      return;
    }

    if (model.activeName) {
      setText(els.statusPill, `СЕЙЧАС · ${model.activeName.toUpperCase()}`);
      els.statusPill.className = "status-pill";
    } else if (model.next) {
      setText(els.statusPill, model.next.isTomorrow ? "ЗАВТРА" : `ДАЛЕЕ · ${model.next.name.toUpperCase()}`);
      els.statusPill.className = "status-pill is-next";
    } else {
      setText(els.statusPill, "НЕТ ДАННЫХ");
      els.statusPill.className = "status-pill is-error";
    }

    setText(els.nextName, model.next ? model.next.name : "Нет данных");
    setText(els.nextMeta, model.nextMeta);
    setText(els.nextTime, model.next ? model.next.time : "—:—");
    setText(els.countdown, model.countdown);
    setText(els.phaseLabel, model.activeName
      ? `Идёт ${model.activeName}`
      : (model.next ? `До ${model.next.name}` : "Нет данных"));
    setText(els.sunriseLabel, `Восход ${model.sunrise}`);
    setText(els.sectionMeta, `ВОСХОД ${model.sunrise}`);
    els.progressFill.style.width = `${(model.progress * 100).toFixed(1)}%`;

    const updated = schedule.updatedAt
      ? `обновлено ${formatUpdated(schedule.updatedAt)}`
      : (schedule.months[monthKey(model.parts)]?.title || "");
    setText(els.updatedLabel, updated);

    if (state.error) {
      setText(els.noteTitle, "Показаны сохранённые данные");
      setText(els.noteText, "Сервер сейчас недоступен. При следующем подключении расписание обновится автоматически.");
    } else {
      setText(els.noteTitle, "Расписание обновляется автоматически");
      setText(els.noteText, "Данные загружаются из общего файла. Добавьте страницу на экран «Домой», чтобы открывать её как приложение.");
    }

    renderUpcoming(schedule, model);
    renderCalendar(schedule, model);
    renderGrid(model);
  }

  function formatUpdated(value) {
    if (state.updatedCache && state.updatedCache.value === value) {
      return state.updatedCache.text;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const text = new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Europe/Moscow",
    }).format(date);
    state.updatedCache = { value, text };
    return text;
  }

  function showToast(message) {
    setText(els.toast, message);
    els.toast.classList.add("is-visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => els.toast.classList.remove("is-visible"), 2800);
  }

  async function fetchSchedule(options = {}) {
    const { showFeedback = false } = options;
    if (showFeedback) {
      els.refreshButton.disabled = true;
      setText(els.refreshButton, "Обновляю…");
    }

    try {
      const response = await fetch(`${DATA_URL}?v=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`Сервер вернул ${response.status}`);
      const data = validateSchedule(await response.json());
      state.schedule = data;
      state.source = "remote";
      state.error = null;
      state.lastFetchAt = Date.now();
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      } catch (_) {
        // localStorage may be disabled; the app still works online.
      }
      render();
      if (showFeedback) showToast("Расписание обновлено");
    } catch (error) {
      state.error = error instanceof Error ? error.message : "Не удалось загрузить расписание";
      if (!state.schedule) {
        const cached = readCache();
        if (cached) {
          state.schedule = cached;
          state.source = "cache";
        }
      }
      render();
      if (showFeedback) showToast("Не удалось обновить. Показаны сохранённые данные.");
    } finally {
      els.refreshButton.disabled = false;
      setText(els.refreshButton, "↻  Обновить");
    }
  }

  function readCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      return validateSchedule(JSON.parse(raw));
    } catch (_) {
      return null;
    }
  }

  function tick() {
    if (!state.schedule) return;
    render();
  }

  async function shareApp() {
    const shareData = {
      title: "Намазы · Иваново",
      text: "Расписание намазов на сегодня и обратный отсчёт до следующего намаза.",
      url: window.location.href.split("?")[0],
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareData.url);
      showToast("Ссылка скопирована");
    } catch (_) {
      window.prompt("Скопируйте ссылку:", shareData.url);
    }
  }

  function isStandalone() {
    return window.matchMedia("(display-mode: standalone)").matches
      || window.navigator.standalone === true;
  }

  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent)
      || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function openInstall() {
    if (isStandalone()) {
      showToast("Приложение уже на экране «Домой»");
      return;
    }

    if (state.deferredPrompt) {
      state.deferredPrompt.prompt();
      state.deferredPrompt.userChoice.finally(() => {
        state.deferredPrompt = null;
      });
      return;
    }

    if (isIOS()) {
      setText(els.installIntro, "Safari позволяет добавить эту страницу на экран «Домой» — без App Store и установки.");
      setText(els.installSteps, "");
      const steps = [
        ["Откройте страницу в ", "Safari", "."],
        ["Нажмите кнопку ", "«Поделиться»", " внизу экрана."],
        ["Выберите ", "«На экран „Домой“»", " и нажмите «Добавить»."],
      ];
      for (const [prefix, strongText, suffix] of steps) {
        const item = document.createElement("li");
        item.append(document.createTextNode(prefix));
        const strong = document.createElement("strong");
        strong.textContent = strongText;
        item.append(strong, document.createTextNode(suffix));
        els.installSteps.append(item);
      }
    } else {
      setText(els.installIntro, "В Chrome или Edge откройте меню браузера и выберите «Установить приложение».");
      setText(els.installSteps, "");
      const steps = [
        ["Откройте меню браузера ", "⋮", "."],
        ["Выберите ", "«Установить приложение»", " или «Добавить на главный экран»."],
      ];
      for (const [prefix, strongText, suffix] of steps) {
        const item = document.createElement("li");
        item.append(document.createTextNode(prefix));
        const strong = document.createElement("strong");
        strong.textContent = strongText;
        item.append(strong, document.createTextNode(suffix));
        els.installSteps.append(item);
      }
    }

    if (typeof els.installDialog.showModal === "function") {
      els.installDialog.showModal();
    }
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") return;

    navigator.serviceWorker.register("./sw.js").then((registration) => {
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) {
            showToast("Доступна новая версия. Перезапустите приложение.");
          }
        });
      });
    }).catch(() => {
      // Offline install is optional; the app still works online.
    });
  }

  function bindEvents() {
    els.shareButton.addEventListener("click", shareApp);
    els.installButton.addEventListener("click", openInstall);
    els.refreshButton.addEventListener("click", () => fetchSchedule({ showFeedback: true }));
    els.installClose.addEventListener("click", () => els.installDialog.close());
    els.installDone.addEventListener("click", () => els.installDialog.close());
    els.installDialog.addEventListener("click", (event) => {
      if (event.target === els.installDialog) els.installDialog.close();
    });

    els.prevMonth.addEventListener("click", () => moveMonth(-1));
    els.nextMonth.addEventListener("click", () => moveMonth(1));
    els.dayClose.addEventListener("click", closeDay);
    els.dayDone.addEventListener("click", closeDay);
    els.dayPrev.addEventListener("click", () => moveDay(-1));
    els.dayNext.addEventListener("click", () => moveDay(1));
    els.dayToday.addEventListener("click", () => openDay(moscowParts(Date.now())));
    els.dayDialog.addEventListener("click", (event) => {
      if (event.target === els.dayDialog) closeDay();
    });
    els.dayDialog.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveDay(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        moveDay(1);
      }
    });

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      state.deferredPrompt = event;
    });

    window.addEventListener("appinstalled", () => {
      state.deferredPrompt = null;
      showToast("Приложение добавлено на экран «Домой»");
    });

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - state.lastFetchAt > 5 * 60 * 1000) fetchSchedule();
    });

    window.addEventListener("online", () => {
      if (!state.schedule || state.error) fetchSchedule();
    });
  }

  async function init() {
    bindEvents();
    registerServiceWorker();
    setText(els.sourceLabel, "Europe/Moscow · без расчётов");

    if (isStandalone()) {
      els.installButton.hidden = true;
      const actions = els.installButton.parentElement;
      if (actions) actions.classList.add("is-installed");
    }

    const cached = readCache();
    if (cached) {
      state.schedule = cached;
      state.source = "cache";
      render();
    } else {
      const parts = moscowParts(Date.now());
      setText(els.dateLine, longDate(parts));
      setText(els.monthBadge, monthBadge(parts));
    }

    await fetchSchedule();
    setInterval(tick, 1000);
    setInterval(() => {
      if (document.visibilityState === "visible") fetchSchedule();
    }, AUTO_REFRESH_MS);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
