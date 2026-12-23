const SK_DAYS = "tt_days";
const SK_MEASURES = "tt_measures";
const SK_ANALYSES = "tt_analyses";
const SK_ANALYSIS_FIELDS = "tt_analysis_fields";
const SK_WEIGHTS = "tt_weights";
const SK_SCHEDULE = "tt_schedule";
const SK_NUTRITION = "tt_nutrition";
const SK_HABITS = "tt_habits";
const SK_DAY_FIELDS = "tt_day_fields";
const SK_UNITS = "tt_units";
const SK_PREFS = "tt_prefs";
const DAY_FIELD_TYPES = [{
  id: "yesno",
  label: "Да / Нет",
  hint: "отёчность, головная боль"
}, {
  id: "number",
  label: "Число",
  hint: "часы сна, шаги, вес"
}, {
  id: "scale",
  label: "Шкала 1–5",
  hint: "настроение, энергия"
}, {
  id: "choice",
  label: "Выбор из вариантов",
  hint: "как быстрые углеводы"
}];
let dayFieldSeq = 0;
function newDayFieldId() {
  dayFieldSeq += 1;
  return "df_" + Date.now() + "_" + dayFieldSeq;
}
function defaultDayFields() {
  return [{
    id: "mood",
    label: "Настроение",
    type: "scale",
    icon: "😊",
    archivedAt: null,
    options: [],
    core: true
  }, {
    id: "sleepQuality",
    label: "Качество сна",
    type: "scale",
    icon: "💤",
    archivedAt: null,
    options: [],
    core: true
  }, {
    id: "sleepHours",
    label: "Часы сна",
    type: "number",
    icon: "🕐",
    archivedAt: null,
    options: [],
    unit: "ч",
    core: true
  }];
}
const HABIT_ICONS = ["🚫", "😴", "💪", "🏃", "📵", "🧘", "📚", "💊", "🥗", "💧", "🎯", "🔹", "🔒", "⚡", "🌿"];
function defaultHabits() {
  return [];
}
const FAST_CARBS = [];
const MOOD = [{
  v: 1,
  l: "💀",
  label: "Разбит"
}, {
  v: 2,
  l: "😞",
  label: "Плохо"
}, {
  v: 3,
  l: "😐",
  label: "Нейтрально"
}, {
  v: 4,
  l: "😊",
  label: "Хорошо"
}, {
  v: 5,
  l: "🔥",
  label: "Огонь"
}];
const ERECTION = [];
const SLEEP_QUALITY = [];
const CRAVING = [];
const ANALYSIS_FIELDS = [];
const MEASURE_FIELDS = [{
  key: "neck",
  label: "Шея",
  unit: "см"
}, {
  key: "shoulders",
  label: "Плечи",
  unit: "см"
}, {
  key: "chest",
  label: "Грудь",
  unit: "см"
}, {
  key: "bicep",
  label: "Бицепс",
  unit: "см"
}, {
  key: "waist",
  label: "Талия",
  unit: "см"
}, {
  key: "hip",
  label: "Бедро",
  unit: "см"
}, {
  key: "calf",
  label: "Икра",
  unit: "см"
}];
const PERIODS = [{
  id: "30",
  label: "30 дней"
}, {
  id: "90",
  label: "3 месяца"
}, {
  id: "all",
  label: "Всё время"
}];
const SK_SUPPLEMENTS = "tt_supplements";
const DEFAULT_UNITS = ["мг", "г", "мкг", "МЕ"];
// единицы дозировки редактируются в Настройках; текущая единица добавки всегда остаётся в списке
function getDoseUnits(current) {
  const u = load(SK_UNITS, null);
  const list = Array.isArray(u) && u.length ? u : DEFAULT_UNITS;
  return current && !list.includes(current) ? [...list, current] : list;
}
const SUPPLEMENT_ICONS = ["🅱️", "🔵", "⚪", "💊", "🟢", "🟡", "🟣", "🟠"];
function toKey(date) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
function todayKey() {
  return toKey(new Date());
}
function offsetKey(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return toKey(d);
}
function parseKey(k) {
  const [y, m, d] = k.split("-");
  return new Date(+y, +m - 1, +d);
}
function load(key, def) {
  try {
    const r = localStorage.getItem(key);
    return r ? JSON.parse(r) : def;
  } catch {
    return def;
  }
}
function save(key, d) {
  try {
    localStorage.setItem(key, JSON.stringify(d));
  } catch {}
}
function getDaysRange(periodId, allData) {
  if (periodId === "all") {
    const keys = Object.keys(allData).sort();
    if (!keys.length) return [];
    const start = parseKey(keys[0]);
    const end = new Date();
    const days = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) days.push(toKey(new Date(d)));
    return days;
  }
  const n = parseInt(periodId);
  return Array.from({
    length: n
  }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return toKey(d);
  });
}
function getMonthKey(k) {
  return k.slice(0, 7);
}
function getMonthLabel(mk) {
  const [y, m] = mk.split("-");
  return new Date(+y, +m - 1, 1).toLocaleDateString("ru-RU", {
    month: "long",
    year: "numeric"
  });
}

// Объединённый список «привычек» для подсчёта и отображения: статичные + все добавки из реестра
function getEffectiveHabits(supplements, habits) {
  const activeHabits = (habits || []).filter(h => !h.archivedAt).map(h => ({
    id: h.id,
    label: h.label,
    icon: h.icon,
    isSupplement: false,
    supplement: null
  }));
  const suppHabits = (supplements || []).map(s => ({
    id: s.id,
    label: s.label,
    icon: s.icon,
    isSupplement: true,
    supplement: s
  }));
  return [...suppHabits, ...activeHabits];
}
function isHabitLocked(habit, dayKey) {
  if (habit.isSupplement) {
    return !isSupplementActiveOn(habit.supplement, dayKey);
  }
  return false;
}

// «Как обычно»: добавки считаются принятыми, если явно не отмечен пропуск (только с даты включения)
function getPrefs() {
  return {
    assumeTaken: true,
    defaultsFrom: null,
    ...load(SK_PREFS, {})
  };
}
function isAssumedTaken(habit, dayKey) {
  if (!habit.isSupplement) return false;
  const p = getPrefs();
  return !!(p.assumeTaken && p.defaultsFrom && dayKey >= p.defaultsFrom);
}
function isHabitDone(habit, day, dayKey) {
  const v = day?.habits?.[habit.id];
  if (v === true) return true;
  if (v === false) return false;
  return !!(habit.isSupplement && day?.closedAsUsual);
}
function getMaxScore(dayKey, supplements, habits) {
  const eh = getEffectiveHabits(supplements, habits);
  return eh.filter(h => !isHabitLocked(h, dayKey)).length;
}
function getDayScore(day, dayKey, supplements, habits) {
  if (!day) return 0;
  const k = dayKey || "0000-00-00";
  const eh = getEffectiveHabits(supplements, habits);
  return eh.filter(h => !isHabitLocked(h, k) && isHabitDone(h, day, k)).length;
}
function scoreColor(score, max) {
  const r = score / max;
  if (r === 0) return "#1c1c24";
  if (r < 0.35) return "#7f1d1d";
  if (r < 0.6) return "#92400e";
  if (r < 0.8) return "#166534";
  return "#15803d";
}
function getWeekStart() {
  const d = new Date();
  const diff = d.getDay() === 0 ? -6 : 1 - d.getDay();
  d.setDate(d.getDate() + diff);
  return toKey(d);
}

// --- Добавки: версии и периоды активности ---

function getActiveVersion(supplement, dayKey) {
  if (!supplement?.versions?.length) return null;
  const k = dayKey || todayKey();
  return supplement.versions.find(v => v.from <= k && (v.until == null || k <= v.until)) || null;
}
function isSupplementActiveOn(supplement, dayKey) {
  return !!getActiveVersion(supplement, dayKey);
}
function getCurrentVersion(supplement) {
  if (!supplement?.versions?.length) return null;
  // открытая версия (until==null) — приоритет; иначе самая последняя по дате from
  const open = supplement.versions.find(v => v.until == null);
  if (open) return open;
  return [...supplement.versions].sort((a, b) => b.from.localeCompare(a.from))[0] || null;
}
function supplementStatus(supplement) {
  if (supplement?.archived) return "archived";
  const cv = getCurrentVersion(supplement);
  if (!cv) return "archived";
  if (cv.until == null) {
    return cv.from > todayKey() ? "scheduled" : "active";
  }
  return "paused";
}
function formatDose(v) {
  if (!v) return "";
  if (v.mode === "composite") {
    return formatIngredientsShort(v.ingredients);
  }
  if (v.amount == null || v.amount === "") return "";
  return `${v.amount} ${v.unit || "мг"}`;
}
function formatIngredient(ing) {
  if (!ing || ing.amount == null || ing.amount === "") return ing?.name || "";
  return `${ing.name} ${ing.amount} ${ing.unit || "мг"}`;
}
function formatIngredientsShort(ingredients, limit) {
  const list = ingredients || [];
  if (!list.length) return "";
  const n = limit || 2;
  const shown = list.slice(0, n).map(formatIngredient).join(" · ");
  const rest = list.length - n;
  return rest > 0 ? `${shown} · +${rest}` : shown;
}
function supplementSubtitle(supplement, dayKey) {
  const v = getActiveVersion(supplement, dayKey);
  if (!v) return "";
  if (v.mode === "composite") {
    return [v.brand, formatIngredientsShort(v.ingredients)].filter(Boolean).join(" · ");
  }
  return [v.brand, v.form, formatDose(v)].filter(Boolean).join(" · ");
}
function defaultSupplements() {
  return [];
}
const DAILY_SCHEDULE = [];
let scheduleSeq = 0;
function newRowId() {
  scheduleSeq += 1;
  return "row_" + Date.now() + "_" + scheduleSeq;
}
function newSectionId() {
  scheduleSeq += 1;
  return "sec_" + Date.now() + "_" + scheduleSeq;
}
function defaultSchedule() {
  return DAILY_SCHEDULE.map(group => ({
    id: newSectionId(),
    title: group.title,
    rows: group.items.map(([time, text]) => ({
      id: newRowId(),
      time,
      text
    }))
  }));
}
const SK_SCHEDULE_HISTORY = "tt_schedule_history";
const S = {
  app: {
    minHeight: "100dvh",
    background: "#0d0d12",
    color: "#e2ddd6",
    maxWidth: 430,
    margin: "0 auto",
    paddingBottom: 80
  },
  nav: {
    position: "fixed",
    bottom: 0,
    left: "50%",
    transform: "translateX(-50%)",
    width: "100%",
    maxWidth: 430,
    background: "#0d0d12",
    borderTop: "1px solid #1e1e28",
    display: "flex",
    zIndex: 100,
    paddingBottom: "env(safe-area-inset-bottom)"
  },
  navBtn: a => ({
    flex: 1,
    padding: "10px 4px",
    background: "none",
    border: "none",
    color: a ? "#4ade80" : "#4b5563",
    fontSize: 10,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 3,
    cursor: "pointer"
  }),
  card: {
    background: "#13131a",
    border: "1px solid #1e1e28",
    borderRadius: 12,
    padding: "14px 16px",
    marginBottom: 10
  },
  lbl: {
    fontSize: 10,
    color: "#4b5563",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    marginBottom: 10,
    display: "block"
  },
  title: {
    fontFamily: "'Bebas Neue',sans-serif",
    fontSize: 28,
    color: "#4ade80",
    marginBottom: 14,
    letterSpacing: "0.05em"
  },
  input: {
    width: "100%",
    background: "#0d0d12",
    border: "1px solid #1e1e28",
    borderRadius: 8,
    color: "#e2ddd6",
    fontSize: 13,
    padding: "10px 12px",
    outline: "none",
    colorScheme: "dark"
  },
  saveBtn: {
    width: "100%",
    background: "#052e16",
    border: "1px solid #166534",
    borderRadius: 8,
    color: "#4ade80",
    fontSize: 14,
    padding: 12,
    cursor: "pointer"
  }
};
const arrowBtn = {
  padding: "0 6px",
  height: 32,
  borderRadius: 6,
  background: "#1e1e28",
  border: "1px solid #374151",
  color: "#9ca3af",
  fontSize: 13,
  cursor: "pointer"
};
function PeriodSelector({
  value,
  onChange
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      background: "#13131a",
      borderRadius: 8,
      padding: 3,
      marginBottom: 14
    }
  }, PERIODS.map(p => /*#__PURE__*/React.createElement("button", {
    key: p.id,
    onClick: () => onChange(p.id),
    style: {
      flex: 1,
      padding: "7px 4px",
      background: value === p.id ? "#1e1e28" : "none",
      border: "none",
      borderRadius: 6,
      color: value === p.id ? "#4ade80" : "#4b5563",
      fontSize: 12,
      cursor: "pointer",
      transition: "all 0.15s"
    }
  }, p.label)));
}
function DayFieldInput({
  field,
  value,
  onChange
}) {
  const SCALE_COLORS = ["", "#f87171", "#fb923c", "#eab308", "#84cc16", "#4ade80"];
  if (field.type === "yesno") {
    const opts = [{
      v: true,
      label: "Да",
      color: "#f87171",
      bg: "#1a0000",
      border: "#991b1b"
    }, {
      v: false,
      label: "Нет",
      color: "#4ade80",
      bg: "#052e16",
      border: "#166534"
    }];
    return /*#__PURE__*/React.createElement("div", {
      style: S.card
    }, /*#__PURE__*/React.createElement("span", {
      style: S.lbl
    }, field.icon, " ", field.label), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 6
      }
    }, opts.map(o => /*#__PURE__*/React.createElement("button", {
      key: String(o.v),
      onClick: () => onChange(value === o.v ? null : o.v),
      style: {
        flex: 1,
        padding: "10px 4px",
        borderRadius: 8,
        cursor: "pointer",
        fontSize: 13,
        transition: "all 0.12s",
        background: value === o.v ? o.bg : "#0d0d12",
        border: `1px solid ${value === o.v ? o.border : "#1e1e28"}`,
        color: value === o.v ? o.color : "#4b5563"
      }
    }, o.label))));
  }
  if (field.type === "number") {
    return /*#__PURE__*/React.createElement("div", {
      style: S.card
    }, /*#__PURE__*/React.createElement("span", {
      style: S.lbl
    }, field.icon, " ", field.label), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("input", {
      type: "number",
      step: "0.1",
      value: value ?? "",
      onChange: e => onChange(e.target.value === '' ? null : parseFloat(e.target.value)),
      style: {
        ...S.input,
        flex: 1,
        fontSize: 20,
        textAlign: "center",
        fontFamily: "'Bebas Neue',sans-serif"
      },
      placeholder: "—"
    }), field.unit && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 13,
        color: "#4b5563",
        flexShrink: 0
      }
    }, field.unit)));
  }
  if (field.type === "scale") {
    return /*#__PURE__*/React.createElement("div", {
      style: S.card
    }, /*#__PURE__*/React.createElement("span", {
      style: S.lbl
    }, field.icon, " ", field.label), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 6
      }
    }, [1, 2, 3, 4, 5].map(n => /*#__PURE__*/React.createElement("button", {
      key: n,
      onClick: () => onChange(value === n ? null : n),
      style: {
        flex: 1,
        padding: "10px 4px",
        borderRadius: 8,
        cursor: "pointer",
        fontFamily: "'Bebas Neue',sans-serif",
        fontSize: 22,
        transition: "all 0.12s",
        background: value === n ? "#1a1a1a" : "#0d0d12",
        border: `1px solid ${value === n ? SCALE_COLORS[n] : "#1e1e28"}`,
        color: value === n ? SCALE_COLORS[n] : "#374151"
      }
    }, n))));
  }
  if (field.type === "choice") {
    const opts = field.options || [];
    return /*#__PURE__*/React.createElement("div", {
      style: S.card
    }, /*#__PURE__*/React.createElement("span", {
      style: S.lbl
    }, field.icon, " ", field.label), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 6,
        flexWrap: "wrap"
      }
    }, opts.map(o => {
      const sel = value === o.id;
      return /*#__PURE__*/React.createElement("button", {
        key: o.id,
        onClick: () => onChange(sel ? null : o.id),
        style: {
          flex: "1 1 auto",
          padding: "10px 6px",
          borderRadius: 8,
          cursor: "pointer",
          fontSize: 12,
          transition: "all 0.12s",
          background: sel ? "#1a1a1a" : "#0d0d12",
          border: `1px solid ${sel ? o.color : "#1e1e28"}`,
          color: sel ? o.color : "#4b5563"
        }
      }, o.label);
    })));
  }
  return null;
}
function TodayTab({
  data,
  setData,
  supplements,
  habits,
  dayFields
}) {
  const [dayOffset, setDayOffset] = React.useState(0);
  const key = offsetKey(dayOffset);
  const day = data[key] || {};
  function set(patch) {
    const now = new Date().toISOString();
    const u = {
      ...data,
      [key]: {
        ...day,
        ...patch,
        savedAt: now,
        firstAt: day.firstAt || now
      }
    };
    setData(u);
    save(SK_DAYS, u);
  }
  const effHabits = getEffectiveHabits(supplements, habits);
  function toggleHabit(id) {
    const h = effHabits.find(x => x.id === id);
    const cur = h ? isHabitDone(h, day, key) : !!day.habits?.[id];
    set({
      habits: {
        ...day.habits,
        [id]: !cur
      }
    });
  }
  const prefs = getPrefs();
  const dayIsSaved = !!data[key];
  // пропущенные дни за последние 2 дня (без записи вообще)
  const hasHistory = Object.keys(data).length > 0;
  const missedKeys = hasHistory ? [-2, -1].map(offsetKey).filter(k => !data[k]) : [];
  function closeMissed() {
    const now = new Date().toISOString();
    const u = {
      ...data
    };
    missedKeys.forEach(k => {
      const hb = {};
      effHabits.forEach(h => {
        if (h.isSupplement && !isHabitLocked(h, k)) hb[h.id] = true;
      });
      u[k] = {
        habits: hb,
        closedAsUsual: true,
        savedAt: now,
        firstAt: now
      };
    });
    setData(u);
    save(SK_DAYS, u);
  }
  const pendingSupps = effHabits.filter(h => h.isSupplement && !isHabitLocked(h, key) && !isHabitDone(h, day, key));
  function closeAsUsual() {
    const hb = {
      ...(day.habits || {})
    };
    pendingSupps.forEach(h => {
      hb[h.id] = true;
    });
    set({
      closedAsUsual: true,
      habits: hb
    });
  }
  const [showMore, setShowMore] = React.useState(false);
  const [survey, setSurvey] = React.useState(false);
  const viewedDate = parseKey(key);
  const dayTitle = ["СЕГОДНЯ", "ВЧЕРА", "ПОЗАВЧЕРА"][-dayOffset];
  const weekStart = getWeekStart();
  const curMonth = todayKey().slice(0, 7);
  const maxScore = getMaxScore(key, supplements, habits);
  const score = getDayScore(day, key, supplements, habits);
  const pct = maxScore > 0 ? Math.round(score / maxScore * 100) : 0;
  if (survey) return /*#__PURE__*/React.createElement(SurveyMode, {
    day: day,
    set: set,
    dayFields: dayFields,
    supplements: supplements,
    habits: habits,
    dayKey: key,
    onClose: () => setSurvey(false)
  });
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "12px 14px 0"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "#6b7280"
    }
  }, viewedDate.toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "center",
      display: maxScore > 0 ? "block" : "none"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "'Bebas Neue',sans-serif",
      fontSize: 28,
      color: pct >= 80 ? "#4ade80" : pct >= 50 ? "#eab308" : "#f87171"
    }
  }, pct, "%"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#4b5563"
    }
  }, score, "/", maxScore))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      background: "#13131a",
      borderRadius: 8,
      padding: 3,
      marginBottom: 14
    }
  }, [{
    label: "Позавчера",
    offset: -2
  }, {
    label: "Вчера",
    offset: -1
  }, {
    label: "Сегодня",
    offset: 0
  }].map(opt => /*#__PURE__*/React.createElement("button", {
    key: opt.offset,
    onClick: () => setDayOffset(opt.offset),
    style: {
      flex: 1,
      padding: "8px 4px",
      background: dayOffset === opt.offset ? "#1e1e28" : "none",
      border: "none",
      borderRadius: 6,
      color: dayOffset === opt.offset ? "#4ade80" : "#4b5563",
      fontSize: 13,
      cursor: "pointer"
    }
  }, opt.label, !data[offsetKey(opt.offset)] && /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#eab308"
    }
  }, " •")))), pendingSupps.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      ...S.card,
      border: "1px solid #166534",
      background: "#052e16"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "#e2ddd6",
      marginBottom: 4
    }
  }, ["Сегодня ещё не отмечено", "Вчера не отмечено", "Позавчера не отмечено"][-dayOffset]), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#6b7280",
      marginBottom: 10
    }
  }, "Отметит все добавки как принятые только за этот день. Поля сна и настроения останутся пустыми. Любую галочку можно снять."), /*#__PURE__*/React.createElement("button", {
    onClick: closeAsUsual,
    style: {
      ...S.saveBtn,
      marginBottom: 0
    }
  }, "✓ Заполнить все")), /*#__PURE__*/React.createElement("button", {
    onClick: () => setSurvey(true),
    style: {
      ...S.saveBtn,
      marginBottom: 10
    }
  }, "▶ Пройти опрос по шагам"), /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Привычки"), getEffectiveHabits(supplements, habits).filter(h => {
    if (!h.isSupplement) return true;
    const locked = isHabitLocked(h, key);
    if (!locked) return true;
    // показываем заблокированную добавку только если у неё есть версия, которая начнётся позже
    return h.supplement?.versions?.some(v => v.from > key);
  }).map(h => {
    const done = isHabitDone(h, day, key);
    const skipped = h.isSupplement && day.habits?.[h.id] === false;
    const locked = isHabitLocked(h, key);
    const subtitle = h.isSupplement && !locked ? supplementSubtitle(h.supplement, key) : "";
    const nextVersion = h.isSupplement && locked ? h.supplement?.versions?.find(v => v.from > key && (v.until == null || key <= v.until)) : null;
    return /*#__PURE__*/React.createElement("button", {
      key: h.id,
      disabled: locked,
      onClick: () => !locked && toggleHabit(h.id),
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        background: locked ? "#0d0d12" : done ? "#052e16" : "#0d0d12",
        border: `1px solid ${locked ? "#1e1e28" : done ? "#166534" : "#1e1e28"}`,
        borderRadius: 8,
        padding: "11px 12px",
        marginBottom: 6,
        color: locked ? "#374151" : done ? "#4ade80" : skipped ? "#f87171" : "#6b7280",
        fontSize: 14,
        cursor: locked ? "default" : "pointer",
        transition: "all 0.12s",
        textAlign: "left",
        opacity: locked ? 0.55 : 1
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 18,
        lineHeight: 1
      }
    }, h.icon), /*#__PURE__*/React.createElement("span", {
      style: {
        flex: 1
      }
    }, /*#__PURE__*/React.createElement("div", null, h.label, locked && nextVersion && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 10,
        color: "#374151",
        marginLeft: 6
      }
    }, "с ", parseKey(nextVersion.from).toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long"
    }))), subtitle && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 10,
        color: done ? "#4ade80aa" : "#4b5563",
        marginTop: 1
      }
    }, subtitle)), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 18
      }
    }, locked ? "🔒" : done ? "✓" : skipped ? "✕" : "○"));
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10
    }
  })), (dayFields || []).filter(f => !f.archivedAt && f.core).map(field => /*#__PURE__*/React.createElement(DayFieldInput, {
    key: field.id,
    field: field,
    value: day[field.id],
    onChange: v => set({
      [field.id]: v
    })
  })), (dayFields || []).filter(f => !f.archivedAt && !f.core).length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowMore(m => !m),
    style: {
      width: "100%",
      padding: "10px 0",
      marginBottom: 10,
      borderRadius: 8,
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      color: "#6b7280",
      fontSize: 12,
      cursor: "pointer"
    }
  }, showMore ? "▲ Скрыть дополнительные поля" : "▼ Дополнительные поля (" + (dayFields || []).filter(f => !f.archivedAt && !f.core).length + ")"), showMore && (dayFields || []).filter(f => !f.archivedAt && !f.core).map(field => /*#__PURE__*/React.createElement(DayFieldInput, {
    key: field.id,
    field: field,
    value: day[field.id],
    onChange: v => set({
      [field.id]: v
    })
  }))), /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Заметки дня"), /*#__PURE__*/React.createElement("textarea", {
    value: day.notes || "",
    onChange: e => set({
      notes: e.target.value
    }),
    placeholder: "Как прошло, что заметил...",
    style: {
      ...S.input,
      resize: "none",
      minHeight: 80
    }
  })));
}
function CalendarTab({
  data,
  supplements,
  habits,
  dayFields
}) {
  const today = todayKey();
  const now = new Date();
  const [viewYear, setViewYear] = React.useState(now.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(now.getMonth());
  const [selected, setSelected] = React.useState(null);
  const firstDay = new Date(viewYear, viewMonth, 1);
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const startDow = (firstDay.getDay() + 6) % 7;
  const monthName = firstDay.toLocaleDateString("ru-RU", {
    month: "long",
    year: "numeric"
  });
  const monthKey = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
  function prev() {
    if (viewMonth === 0) {
      setViewYear(y => y - 1);
      setViewMonth(11);
    } else setViewMonth(m => m - 1);
    setSelected(null);
  }
  function next() {
    if (viewMonth === 11) {
      setViewYear(y => y + 1);
      setViewMonth(0);
    } else setViewMonth(m => m + 1);
    setSelected(null);
  }
  const selectedDay = selected ? data[selected] : null;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "16px 14px 0"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: prev,
    style: {
      background: "none",
      border: "none",
      color: "#4b5563",
      fontSize: 22,
      cursor: "pointer",
      padding: "4px 8px"
    }
  }, "‹"), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      textTransform: "capitalize"
    }
  }, monthName)), /*#__PURE__*/React.createElement("button", {
    onClick: next,
    style: {
      background: "none",
      border: "none",
      color: "#4b5563",
      fontSize: 22,
      cursor: "pointer",
      padding: "4px 8px"
    }
  }, "›")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(7,1fr)",
      gap: 3,
      marginBottom: 3
    }
  }, ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map(d => /*#__PURE__*/React.createElement("div", {
    key: d,
    style: {
      textAlign: "center",
      fontSize: 10,
      color: "#374151",
      padding: "4px 0"
    }
  }, d))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(7,1fr)",
      gap: 3,
      marginBottom: 12
    }
  }, Array.from({
    length: startDow
  }).map((_, i) => /*#__PURE__*/React.createElement("div", {
    key: "e" + i
  })), Array.from({
    length: daysInMonth
  }).map((_, i) => {
    const d = i + 1;
    const k = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const day = data[k];
    const score = getDayScore(day, k, supplements, habits);
    const dayMax = getMaxScore(k, supplements, habits);
    const isToday = k === today;
    const isSel = k === selected;
    return /*#__PURE__*/React.createElement("button", {
      key: k,
      onClick: () => setSelected(isSel ? null : k),
      style: {
        aspectRatio: "1",
        background: day ? scoreColor(score, dayMax) : "#13131a",
        border: `1px solid ${isSel ? "#4ade80" : isToday ? "#4b5563" : "transparent"}`,
        borderRadius: 6,
        color: day ? "#e2ddd6" : "#374151",
        fontSize: 11,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative"
      }
    }, d);
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      marginBottom: 14,
      flexWrap: "wrap"
    }
  }, [["#1c1c24", "Пусто"], ["#7f1d1d", "Плохо"], ["#92400e", "Средне"], ["#166534", "Хорошо"], ["#15803d", "Отлично"]].map(([c, l]) => /*#__PURE__*/React.createElement("div", {
    key: l,
    style: {
      display: "flex",
      alignItems: "center",
      gap: 4
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 10,
      height: 10,
      borderRadius: 2,
      background: c
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10,
      color: "#4b5563"
    }
  }, l)))), selected && /*#__PURE__*/React.createElement("div", {
    style: {
      ...S.card,
      border: "1px solid #1e4620"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#4ade80",
      fontSize: 14,
      fontWeight: 600
    }
  }, parseKey(selected).toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long"
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: "#4b5563"
    }
  }, getDayScore(selectedDay, selected, supplements, habits), "/", getMaxScore(selected, supplements, habits))), selectedDay ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 5,
      marginBottom: 10
    }
  }, getEffectiveHabits(supplements, habits).filter(h => !isHabitLocked(h, selected)).map(h => {
    const done = isHabitDone(h, selectedDay, selected);
    const subtitle = h.isSupplement ? supplementSubtitle(h.supplement, selected) : "";
    return /*#__PURE__*/React.createElement("span", {
      key: h.id,
      style: {
        padding: "4px 8px",
        borderRadius: 6,
        fontSize: 11,
        background: done ? "#052e16" : "#1a1a1a",
        color: done ? "#4ade80" : "#4b5563",
        border: `1px solid ${done ? "#166534" : "#1e1e28"}`
      }
    }, h.icon, " ", h.label, subtitle && done ? ` (${subtitle})` : "");
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6,
      flexWrap: "wrap",
      marginBottom: 10
    }
  }, (dayFields || []).filter(f => selectedDay[f.id] != null && selectedDay[f.id] !== "").map(f => {
    const v = selectedDay[f.id];
    let txt = String(v),
      color = "#e2ddd6";
    if (f.type === "yesno") txt = v ? "Да" : "Нет";else if (f.type === "choice") {
      const o = (f.options || []).find(x => x.id === v);
      if (!o) return null;
      txt = o.label;
      color = o.color;
    } else if (f.unit) txt = v + " " + f.unit;
    return /*#__PURE__*/React.createElement("div", {
      key: f.id,
      style: {
        background: "#0d0d12",
        borderRadius: 8,
        padding: "7px 10px",
        textAlign: "center"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 14,
        color
      }
    }, txt), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 9,
        color: "#4b5563"
      }
    }, f.icon, " ", f.label.toLowerCase()));
  })), selectedDay.notes && /*#__PURE__*/React.createElement("div", {
    style: {
      background: "#0d0d12",
      borderRadius: 8,
      padding: "10px 12px",
      fontSize: 12,
      color: "#9ca3af",
      fontStyle: "italic"
    }
  }, "\"", selectedDay.notes, "\"")) : /*#__PURE__*/React.createElement("div", {
    style: {
      color: "#4b5563",
      fontSize: 13,
      textAlign: "center",
      padding: "10px 0"
    }
  }, "Нет данных за этот день")));
}
function StatsTab({
  data,
  supplements,
  habits
}) {
  const [period, setPeriod] = React.useState("30");
  const days = React.useMemo(() => getDaysRange(period, data), [period, data]);
  const filled = days.filter(k => data[k]);
  const totalDays = filled.length;
  const streak = React.useMemo(() => {
    let s = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = toKey(d);
      const day = data[k];
      if (day && getDayScore(day, k, supplements, habits) >= Math.floor(getMaxScore(k, supplements, habits) * 0.7)) s++;else break;
    }
    return s;
  }, [data, supplements]);
  const moodDays = days.filter(k => data[k]?.mood != null);
  const avgMood = moodDays.length ? (moodDays.reduce((s, k) => s + data[k].mood, 0) / moodDays.length).toFixed(1) : null;
  const goodSleepCount = days.filter(k => data[k]?.sleepQuality >= 4).length;
  const sleepHDays = days.filter(k => typeof data[k]?.sleepHours === "number");
  const avgSleepH = sleepHDays.length ? (sleepHDays.reduce((a, k) => a + data[k].sleepHours, 0) / sleepHDays.length).toFixed(1) : null;
  const habitStats = getEffectiveHabits(supplements, habits).map(h => {
    const eligibleDays = days.filter(k => !isHabitLocked(h, k));
    const count = eligibleDays.filter(k => isHabitDone(h, data[k], k)).length;
    return {
      ...h,
      pct: eligibleDays.length ? Math.round(count / eligibleDays.length * 100) : 0
    };
  });
  const heatDays = React.useMemo(() => Array.from({
    length: 90
  }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (89 - i));
    return toKey(d);
  }), []);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "16px 14px 0"
    }
  }, /*#__PURE__*/React.createElement(PeriodSelector, {
    value: period,
    onChange: setPeriod
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      marginBottom: 14
    }
  }, totalDays, " дней с данными за выбранный период"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8,
      marginBottom: 10
    }
  }, [{
    label: "Стрик",
    value: streak + "🔥",
    sub: "70%+ привычек"
  }, {
    label: "Дней с записью",
    value: totalDays,
    sub: "за период"
  }].map(s => /*#__PURE__*/React.createElement("div", {
    key: s.label,
    style: {
      ...S.card,
      marginBottom: 0,
      textAlign: "center",
      padding: "12px 8px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      marginBottom: 4
    }
  }, s.label), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "'Bebas Neue',sans-serif",
      fontSize: 22,
      color: "#e2ddd6",
      lineHeight: 1
    }
  }, s.value), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 9,
      color: "#374151",
      marginTop: 2
    }
  }, s.sub)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr",
      gap: 8,
      marginBottom: 10
    }
  }, [{
    label: "Настроение",
    value: avgMood ? MOOD.find(m => m.v === Math.round(+avgMood))?.l + " " + avgMood : "—",
    sub: "средн."
  }, {
    label: "Сон, ч",
    value: avgSleepH ?? "—",
    sub: "в среднем"
  }, {
    label: "Хороший сон",
    value: goodSleepCount,
    sub: "дней (4–5)"
  }].map(s => /*#__PURE__*/React.createElement("div", {
    key: s.label,
    style: {
      ...S.card,
      marginBottom: 0,
      textAlign: "center",
      padding: "12px 8px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      marginBottom: 4
    }
  }, s.label), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "'Bebas Neue',sans-serif",
      fontSize: 20,
      color: "#e2ddd6",
      lineHeight: 1
    }
  }, s.value), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 9,
      color: "#374151",
      marginTop: 2
    }
  }, s.sub)))), /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Привычки — выполнение"), habitStats.map(h => /*#__PURE__*/React.createElement("div", {
    key: h.id,
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "#9ca3af"
    }
  }, h.icon, " ", h.label), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: h.pct >= 70 ? "#4ade80" : h.pct >= 40 ? "#eab308" : "#f87171"
    }
  }, h.pct, "%")), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 4,
      background: "#1e1e28",
      borderRadius: 3
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: "100%",
      width: `${h.pct}%`,
      background: h.pct >= 70 ? "#4ade80" : h.pct >= 40 ? "#eab308" : "#f87171",
      borderRadius: 3,
      transition: "width 0.4s"
    }
  }))))), /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Настроение"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 2,
      alignItems: "flex-end",
      height: 60
    }
  }, days.slice(-60).map(k => {
    const mood = data[k]?.mood;
    const colors = ["", "#7f1d1d", "#b45309", "#854d0e", "#166534", "#15803d"];
    return /*#__PURE__*/React.createElement("div", {
      key: k,
      style: {
        flex: 1
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        width: "100%",
        borderRadius: "2px 2px 0 0",
        height: mood ? `${mood * 12}px` : 2,
        background: mood ? colors[mood] : "#1e1e28",
        transition: "height 0.3s"
      }
    }));
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      marginTop: 4,
      fontSize: 9,
      color: "#374151"
    }
  }, /*#__PURE__*/React.createElement("span", null, days.length ? parseKey(days[Math.max(0, days.length - 60)]).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short"
  }) : ""), /*#__PURE__*/React.createElement("span", null, "сегодня"))), /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Активность — 90 дней"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(15,1fr)",
      gap: 3
    }
  }, heatDays.map(k => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      aspectRatio: "1",
      borderRadius: 3,
      background: scoreColor(getDayScore(data[k], k, supplements, habits), getMaxScore(k, supplements, habits)),
      border: k === todayKey() ? "1px solid #4ade80" : "none",
      position: "relative"
    }
  })))));
}
function ScheduleTab() {
  const [sections, setSections] = React.useState(() => load(SK_SCHEDULE, defaultSchedule()));
  const [editMode, setEditMode] = React.useState(false);
  const [showHistory, setShowHistory] = React.useState(false);
  const [history, setHistory] = React.useState(() => load(SK_SCHEDULE_HISTORY, []));

  // snapshot текущего графика сохраняется при выходе из редактирования
  function persistEdit(next) {
    // сохраняем текущее состояние в историю перед заменой
    const snapshot = {
      savedAt: new Date().toISOString(),
      sections
    };
    const newHistory = [snapshot, ...history].slice(0, 30); // не больше 30 снимков
    setHistory(newHistory);
    save(SK_SCHEDULE_HISTORY, newHistory);
    setSections(next);
    save(SK_SCHEDULE, next);
  }
  function persist(next) {
    setSections(next);
    save(SK_SCHEDULE, next);
  }
  function finishEdit() {
    persistEdit(sections); // фиксируем историю при выходе
    setEditMode(false);
  }
  function restoreSnapshot(snap) {
    persistEdit(snap.sections);
    setShowHistory(false);
  }

  // --- разделы ---
  function addSection() {
    persist([...sections, {
      id: newSectionId(),
      title: "Новый раздел",
      rows: []
    }]);
  }
  function updateSectionTitle(id, title) {
    persist(sections.map(s => s.id === id ? {
      ...s,
      title
    } : s));
  }
  function deleteSection(id) {
    persist(sections.filter(s => s.id !== id));
  }
  function moveSection(id, dir) {
    const idx = sections.findIndex(s => s.id === id);
    const next = idx + dir;
    if (next < 0 || next >= sections.length) return;
    const arr = [...sections];
    [arr[idx], arr[next]] = [arr[next], arr[idx]];
    persist(arr);
  }

  // --- строки ---
  function addRow(sectionId) {
    persist(sections.map(s => s.id !== sectionId ? s : {
      ...s,
      rows: [...s.rows, {
        id: newRowId(),
        time: "",
        text: ""
      }]
    }));
  }
  function updateRow(sectionId, rowId, patch) {
    persist(sections.map(s => s.id !== sectionId ? s : {
      ...s,
      rows: s.rows.map(r => r.id === rowId ? {
        ...r,
        ...patch
      } : r)
    }));
  }
  function deleteRow(sectionId, rowId) {
    persist(sections.map(s => s.id !== sectionId ? s : {
      ...s,
      rows: s.rows.filter(r => r.id !== rowId)
    }));
  }
  function moveRow(sectionId, rowId, dir) {
    persist(sections.map(s => {
      if (s.id !== sectionId) return s;
      const idx = s.rows.findIndex(r => r.id === rowId);
      const next = idx + dir;
      if (next < 0 || next >= s.rows.length) return s;
      const rows = [...s.rows];
      [rows[idx], rows[next]] = [rows[next], rows[idx]];
      return {
        ...s,
        rows
      };
    }));
  }
  function formatSavedAt(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }) + " " + d.toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit"
    });
  }
  if (showHistory) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "16px 14px 0"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        marginBottom: 14
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: () => setShowHistory(false),
      style: {
        ...arrowBtn,
        fontSize: 16
      }
    }, "←"), /*#__PURE__*/React.createElement("div", {
      style: S.title
    }, "ИСТОРИЯ ГРАФИКОВ")), history.length === 0 && /*#__PURE__*/React.createElement("div", {
      style: {
        ...S.card,
        color: "#4b5563",
        textAlign: "center",
        fontSize: 13
      }
    }, "История пуста — она появится после первого редактирования графика."), history.map((snap, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      style: S.card
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8
      }
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        color: "#9ca3af"
      }
    }, formatSavedAt(snap.savedAt)), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 10,
        color: "#4b5563",
        marginTop: 2
      }
    }, snap.sections?.length || 0, " разд. · ", snap.sections?.reduce((sum, s) => sum + (s.rows?.length || 0), 0) || 0, " строк")), /*#__PURE__*/React.createElement("button", {
      onClick: () => restoreSnapshot(snap),
      style: {
        padding: "7px 12px",
        borderRadius: 8,
        fontSize: 12,
        cursor: "pointer",
        background: "#052e16",
        border: "1px solid #166534",
        color: "#4ade80"
      }
    }, "Восстановить")), snap.sections?.map((sec, si) => /*#__PURE__*/React.createElement("div", {
      key: si,
      style: {
        marginBottom: 6
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: "#6b7280",
        fontWeight: 600,
        marginBottom: 3
      }
    }, sec.title), sec.rows?.map((row, ri) => /*#__PURE__*/React.createElement("div", {
      key: ri,
      style: {
        display: "grid",
        gridTemplateColumns: "80px 1fr",
        gap: 6,
        marginBottom: 2
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 10,
        color: "#4ade80"
      }
    }, row.time), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 10,
        color: "#4b5563",
        lineHeight: 1.3
      }
    }, row.text))))))));
  }
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "16px 14px 0"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "flex-end",
      alignItems: "center",
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8
    }
  }, !editMode && /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowHistory(true),
    style: {
      padding: "8px 12px",
      borderRadius: 8,
      fontSize: 12,
      cursor: "pointer",
      background: "#1e1e28",
      border: "1px solid #374151",
      color: "#9ca3af"
    }
  }, "🕐"), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      if (editMode) finishEdit();else setEditMode(true);
    },
    style: {
      padding: "8px 16px",
      borderRadius: 8,
      fontSize: 12,
      cursor: "pointer",
      background: editMode ? "#052e16" : "#1e1e28",
      border: `1px solid ${editMode ? "#166534" : "#374151"}`,
      color: editMode ? "#4ade80" : "#9ca3af"
    }
  }, editMode ? "✓ Готово" : "✏️ Редактировать"))), sections.length === 0 && !editMode && /*#__PURE__*/React.createElement("div", {
    style: {
      ...S.card,
      color: "#4b5563",
      textAlign: "center",
      fontSize: 13
    }
  }, "График пуст. Нажмите «Редактировать», чтобы добавить разделы."), sections.map((section, si) => /*#__PURE__*/React.createElement("div", {
    key: section.id,
    style: S.card
  }, editMode ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6,
      alignItems: "center",
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: section.title,
    onChange: e => updateSectionTitle(section.id, e.target.value),
    style: {
      ...S.input,
      flex: 1,
      fontWeight: 600,
      fontSize: 14,
      color: "#e2ddd6"
    }
  }), /*#__PURE__*/React.createElement("button", {
    onClick: () => moveSection(section.id, -1),
    disabled: si === 0,
    style: {
      ...arrowBtn,
      opacity: si === 0 ? 0.3 : 1
    }
  }, "▲"), /*#__PURE__*/React.createElement("button", {
    onClick: () => moveSection(section.id, 1),
    disabled: si === sections.length - 1,
    style: {
      ...arrowBtn,
      opacity: si === sections.length - 1 ? 0.3 : 1
    }
  }, "▼"), /*#__PURE__*/React.createElement("button", {
    onClick: () => deleteSection(section.id),
    style: {
      ...arrowBtn,
      color: "#f87171",
      border: "1px solid #991b1b",
      background: "#1a0000"
    }
  }, "✕")) : /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      color: "#e2ddd6",
      fontWeight: 600,
      marginBottom: 8
    }
  }, section.title), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: 5
    }
  }, section.rows.map((row, ri) => editMode ? /*#__PURE__*/React.createElement("div", {
    key: row.id,
    style: {
      display: "grid",
      gridTemplateColumns: "90px 1fr 28px 28px 28px",
      gap: 5,
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: row.time,
    onChange: e => updateRow(section.id, row.id, {
      time: e.target.value
    }),
    style: {
      ...S.input,
      padding: "7px 8px",
      fontSize: 12,
      color: "#4ade80"
    },
    placeholder: "9:00"
  }), /*#__PURE__*/React.createElement("input", {
    value: row.text,
    onChange: e => updateRow(section.id, row.id, {
      text: e.target.value
    }),
    style: {
      ...S.input,
      padding: "7px 8px",
      fontSize: 12
    },
    placeholder: "Описание"
  }), /*#__PURE__*/React.createElement("button", {
    onClick: () => moveRow(section.id, row.id, -1),
    disabled: ri === 0,
    style: {
      ...arrowBtn,
      fontSize: 11,
      opacity: ri === 0 ? 0.3 : 1
    }
  }, "▲"), /*#__PURE__*/React.createElement("button", {
    onClick: () => moveRow(section.id, row.id, 1),
    disabled: ri === section.rows.length - 1,
    style: {
      ...arrowBtn,
      fontSize: 11,
      opacity: ri === section.rows.length - 1 ? 0.3 : 1
    }
  }, "▼"), /*#__PURE__*/React.createElement("button", {
    onClick: () => deleteRow(section.id, row.id),
    style: {
      ...arrowBtn,
      color: "#f87171",
      border: "1px solid #991b1b",
      background: "#1a0000",
      fontSize: 11
    }
  }, "✕")) : /*#__PURE__*/React.createElement("div", {
    key: row.id,
    style: {
      display: "grid",
      gridTemplateColumns: "86px 1fr",
      gap: 8,
      alignItems: "start",
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      borderRadius: 8,
      padding: "8px 10px"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: "#4ade80",
      fontWeight: 600
    }
  }, row.time), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: "#9ca3af",
      lineHeight: 1.35
    }
  }, row.text)))), editMode && /*#__PURE__*/React.createElement("button", {
    onClick: () => addRow(section.id),
    style: {
      marginTop: 8,
      width: "100%",
      padding: "7px 4px",
      borderRadius: 8,
      background: "#0d0d12",
      border: "1px dashed #1e1e28",
      color: "#6b7280",
      fontSize: 12,
      cursor: "pointer"
    }
  }, "+ Добавить строку"))), editMode && /*#__PURE__*/React.createElement("button", {
    onClick: addSection,
    style: {
      ...S.saveBtn,
      marginBottom: 14
    }
  }, "+ Добавить раздел"));
}
function downloadFile(name, content, type) {
  const blob = new Blob([content], {
    type
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
function normalizeBackup(raw) {
  const source = raw?.data || raw;
  return {
    days: source?.days && typeof source.days === "object" ? source.days : {},
    weights: Array.isArray(source?.weights) ? source.weights : [],
    measures: Array.isArray(source?.measures) ? source.measures : [],
    analyses: Array.isArray(source?.analyses) ? source.analyses : []
  };
}
function DataTab({
  daysData,
  setDaysData
}) {
  const todayStr = todayKey();
  const [tab, setTab] = React.useState(0);
  const [measures, setMeasures] = React.useState(() => load(SK_MEASURES, []));
  const [analyses, setAnalyses] = React.useState(() => load(SK_ANALYSES, []));
  const [weights, setWeights] = React.useState(() => load(SK_WEIGHTS, []));
  const emptyM = {
    date: todayStr,
    ...Object.fromEntries(MEASURE_FIELDS.map(f => [f.key, ""]))
  };
  const emptyA = {
    date: todayStr,
    ...Object.fromEntries(ANALYSIS_FIELDS.map(f => [f.key, ""]))
  };
  const [mForm, setMForm] = React.useState(emptyM);
  const [aForm, setAForm] = React.useState(emptyA);
  const [wForm, setWForm] = React.useState({
    date: todayStr,
    value: ""
  });
  function saveMeasure() {
    const n = [...measures, {
      ...mForm
    }];
    setMeasures(n);
    save(SK_MEASURES, n);
    setMForm(emptyM);
  }
  function saveAnalysis() {
    const n = [...analyses, {
      ...aForm
    }];
    setAnalyses(n);
    save(SK_ANALYSES, n);
  }
  function saveWeight() {
    if (!wForm.value) return;
    const n = [...weights, {
      ...wForm
    }];
    setWeights(n);
    save(SK_WEIGHTS, n);
    setWForm({
      date: todayStr,
      value: ""
    });
  }
  const lastA = analyses.slice(-1)[0];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "12px 14px 0"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      background: "#13131a",
      borderRadius: 8,
      padding: 3,
      marginBottom: 14
    }
  }, ["Вес", "Замеры", "Анализы"].map((t, i) => /*#__PURE__*/React.createElement("button", {
    key: t,
    onClick: () => setTab(i),
    style: {
      flex: 1,
      padding: "8px 4px",
      background: tab === i ? "#1e1e28" : "none",
      border: "none",
      borderRadius: 6,
      color: tab === i ? "#e2ddd6" : "#4b5563",
      fontSize: 13,
      cursor: "pointer"
    }
  }, t))), tab === 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Вес (раз в неделю)"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      display: "block",
      marginBottom: 4
    }
  }, "Дата"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: wForm.date,
    onChange: e => setWForm(f => ({
      ...f,
      date: e.target.value
    })),
    style: S.input
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      display: "block",
      marginBottom: 4
    }
  }, "Вес (кг)"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    step: "0.1",
    placeholder: "87.5",
    value: wForm.value,
    onChange: e => setWForm(f => ({
      ...f,
      value: e.target.value
    })),
    style: S.input
  })), /*#__PURE__*/React.createElement("button", {
    onClick: saveWeight,
    style: S.saveBtn
  }, "Сохранить")), weights.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "История"), weights.slice().reverse().map((w, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "8px 0",
      borderBottom: "1px solid #1e1e28"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#4b5563",
      fontSize: 12
    }
  }, w.date), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#e2ddd6",
      fontWeight: 600
    }
  }, w.value, " кг"))))), tab === 1 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Замеры тела (раз в месяц)"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      display: "block",
      marginBottom: 4
    }
  }, "Дата"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: mForm.date,
    onChange: e => setMForm(f => ({
      ...f,
      date: e.target.value
    })),
    style: S.input
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8,
      marginBottom: 12
    }
  }, MEASURE_FIELDS.map(f => /*#__PURE__*/React.createElement("div", {
    key: f.key
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, f.label, " (", f.unit, ")"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    step: "0.1",
    value: mForm[f.key],
    onChange: e => setMForm(fm => ({
      ...fm,
      [f.key]: e.target.value
    })),
    style: S.input
  })))), /*#__PURE__*/React.createElement("button", {
    onClick: saveMeasure,
    style: S.saveBtn
  }, "Сохранить замеры")), measures.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "История"), measures.slice().reverse().map((m, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      padding: "10px 0",
      borderBottom: "1px solid #1e1e28"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      color: "#4ade80",
      fontSize: 12,
      marginBottom: 6
    }
  }, m.date), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 5
    }
  }, MEASURE_FIELDS.filter(f => m[f.key]).map(f => /*#__PURE__*/React.createElement("span", {
    key: f.key,
    style: {
      background: "#1e1e28",
      borderRadius: 6,
      padding: "3px 8px",
      fontSize: 11,
      color: "#9ca3af"
    }
  }, f.label, ": ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#e2ddd6"
    }
  }, m[f.key])))))))), tab === 2 && /*#__PURE__*/React.createElement(AnalysesTab, null));
}
function emptyVersionForm(prevVersion) {
  return {
    mode: prevVersion?.mode || "simple",
    brand: prevVersion?.brand || "",
    form: prevVersion?.form || "",
    amount: prevVersion?.amount ?? "",
    unit: prevVersion?.unit || "мг",
    ingredients: prevVersion?.ingredients?.length ? prevVersion.ingredients.map(i => ({
      ...i
    })) : [],
    from: todayKey()
  };
}
let ingredientSeq = 0;
function newIngredientId() {
  ingredientSeq += 1;
  return "ing_" + Date.now() + "_" + ingredientSeq;
}
function ModeToggle({
  mode,
  onChange
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      background: "#0d0d12",
      borderRadius: 8,
      padding: 3,
      marginBottom: 10,
      border: "1px solid #1e1e28"
    }
  }, [{
    v: "simple",
    label: "Простая доза"
  }, {
    v: "composite",
    label: "Состав (комплекс)"
  }].map(opt => /*#__PURE__*/React.createElement("button", {
    key: opt.v,
    onClick: () => onChange(opt.v),
    style: {
      flex: 1,
      padding: "8px 4px",
      background: mode === opt.v ? "#1e1e28" : "none",
      border: "none",
      borderRadius: 6,
      color: mode === opt.v ? "#4ade80" : "#4b5563",
      fontSize: 12,
      cursor: "pointer"
    }
  }, opt.label)));
}
function IngredientsEditor({
  ingredients,
  onChange
}) {
  function update(id, patch) {
    onChange(ingredients.map(i => i.id === id ? {
      ...i,
      ...patch
    } : i));
  }
  function remove(id) {
    onChange(ingredients.filter(i => i.id !== id));
  }
  function add() {
    onChange([...ingredients, {
      id: newIngredientId(),
      name: "",
      amount: "",
      unit: "мг"
    }]);
  }
  return /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      display: "block",
      marginBottom: 6
    }
  }, "Состав"), ingredients.map(ing => /*#__PURE__*/React.createElement("div", {
    key: ing.id,
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 70px 60px 28px",
      gap: 6,
      marginBottom: 6,
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: ing.name,
    onChange: e => update(ing.id, {
      name: e.target.value
    }),
    style: {
      ...S.input,
      padding: "8px 10px",
      fontSize: 12
    },
    placeholder: "B12 (метилкобаламин)"
  }), /*#__PURE__*/React.createElement("input", {
    type: "number",
    step: "0.01",
    value: ing.amount,
    onChange: e => update(ing.id, {
      amount: e.target.value
    }),
    style: {
      ...S.input,
      padding: "8px 8px",
      fontSize: 12
    },
    placeholder: "500"
  }), /*#__PURE__*/React.createElement("select", {
    value: ing.unit,
    onChange: e => update(ing.id, {
      unit: e.target.value
    }),
    style: {
      ...S.input,
      padding: "8px 4px",
      fontSize: 12
    }
  }, getDoseUnits(ing.unit).map(u => /*#__PURE__*/React.createElement("option", {
    key: u,
    value: u
  }, u))), /*#__PURE__*/React.createElement("button", {
    onClick: () => remove(ing.id),
    style: {
      background: "#1a0000",
      border: "1px solid #991b1b",
      borderRadius: 6,
      color: "#f87171",
      fontSize: 14,
      cursor: "pointer",
      height: 34
    }
  }, "x"))), /*#__PURE__*/React.createElement("button", {
    onClick: add,
    style: {
      width: "100%",
      padding: "8px 4px",
      borderRadius: 8,
      background: "#0d0d12",
      border: "1px dashed #1e1e28",
      color: "#6b7280",
      fontSize: 12,
      cursor: "pointer"
    }
  }, "+ Добавить компонент"));
}
function buildVersionFromForm(form) {
  const base = {
    from: form.from,
    until: null,
    mode: form.mode,
    brand: form.brand
  };
  if (form.mode === "composite") {
    return {
      ...base,
      form: "",
      amount: "",
      unit: "мг",
      ingredients: form.ingredients.filter(i => i.name.trim()).map(i => ({
        ...i,
        amount: i.amount === "" ? "" : parseFloat(i.amount)
      }))
    };
  }
  return {
    ...base,
    form: form.form,
    amount: form.amount === "" ? "" : parseFloat(form.amount),
    unit: form.unit,
    ingredients: []
  };
}
function SupplementCard({
  supplement,
  onUpdate,
  onArchive,
  onUnarchive
}) {
  const [expanded, setExpanded] = React.useState(false);
  const [editing, setEditing] = React.useState(false); // режим "изменить параметры" / "новая версия"
  const status = supplementStatus(supplement);
  const cv = getCurrentVersion(supplement);
  const [form, setForm] = React.useState(() => emptyVersionForm(cv));
  React.useEffect(() => {
    if (editing) setForm(emptyVersionForm(cv));
  }, [editing]);
  const statusLabel = {
    active: "Активна",
    paused: "На паузе",
    scheduled: "Запланирована",
    archived: "Архив"
  }[status];
  const statusColor = {
    active: "#4ade80",
    paused: "#eab308",
    scheduled: "#818cf8",
    archived: "#4b5563"
  }[status];
  function applyNewVersion() {
    if (!form.from) return;
    // Закрываем открытую версию днём раньше новой даты (если новая версия её не опережает)
    // Отбрасываем версии, которые целиком начинаются на новую дату или позже — их вытесняет новая
    const kept = supplement.versions.filter(v => v.from < form.from).map(v => v.until == null ? {
      ...v,
      until: dayBefore(form.from)
    } : v);
    const versions = [...kept, buildVersionFromForm(form)];
    onUpdate({
      ...supplement,
      versions
    });
    setEditing(false);
  }
  function pause() {
    // закрываем вчерашним днём — сегодня добавка уже не активна
    const yesterday = dayBefore(todayKey());
    const versions = supplement.versions.map(v => v.until == null ? {
      ...v,
      until: yesterday
    } : v);
    onUpdate({
      ...supplement,
      versions
    });
  }
  function resume() {
    // открываем с сегодняшнего дня
    const todayK = todayKey();
    const versions = [...supplement.versions, {
      from: todayK,
      until: null,
      mode: cv?.mode || "simple",
      brand: cv?.brand || "",
      form: cv?.form || "",
      amount: cv?.amount ?? "",
      unit: cv?.unit || "мг",
      ingredients: cv?.ingredients?.map(i => ({
        ...i
      })) || []
    }];
    onUpdate({
      ...supplement,
      versions
    });
  }
  const sortedVersions = [...supplement.versions].sort((a, b) => b.from.localeCompare(a.from));
  return /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      cursor: "pointer"
    },
    onClick: () => setExpanded(e => !e)
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 22
    }
  }, supplement.icon), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      color: "#e2ddd6",
      fontWeight: 600
    }
  }, supplement.label), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#6b7280",
      marginTop: 1
    }
  }, cv ? cv.mode === "composite" ? [cv.brand, formatIngredientsShort(cv.ingredients)].filter(Boolean).join(" · ") : [cv.brand, cv.form, formatDose(cv)].filter(Boolean).join(" · ") : "—")), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10,
      color: statusColor,
      border: `1px solid ${statusColor}`,
      borderRadius: 6,
      padding: "3px 8px"
    }
  }, statusLabel), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      color: "#4b5563",
      marginLeft: 4
    }
  }, expanded ? "▴" : "▾")), expanded && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 14
    }
  }, !editing ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      flexWrap: "wrap",
      marginBottom: 14
    }
  }, status !== "archived" && /*#__PURE__*/React.createElement("button", {
    onClick: () => setEditing(true),
    style: {
      ...S.saveBtn,
      flex: "1 1 auto",
      padding: "9px 12px",
      fontSize: 12
    }
  }, "Изменить параметры"), (status === "active" || status === "scheduled") && /*#__PURE__*/React.createElement("button", {
    onClick: pause,
    style: {
      flex: "1 1 auto",
      padding: "9px 12px",
      borderRadius: 8,
      background: "#1a1200",
      border: "1px solid #854d0e",
      color: "#eab308",
      fontSize: 12,
      cursor: "pointer"
    }
  }, "⏸ Приостановить"), status === "paused" && /*#__PURE__*/React.createElement("button", {
    onClick: resume,
    style: {
      flex: "1 1 auto",
      padding: "9px 12px",
      borderRadius: 8,
      background: "#052e16",
      border: "1px solid #166534",
      color: "#4ade80",
      fontSize: 12,
      cursor: "pointer"
    }
  }, "▶ Возобновить"), status !== "archived" && /*#__PURE__*/React.createElement("button", {
    onClick: () => onArchive(supplement.id),
    style: {
      flex: "1 1 auto",
      padding: "9px 12px",
      borderRadius: 8,
      background: "#1a0000",
      border: "1px solid #991b1b",
      color: "#f87171",
      fontSize: 12,
      cursor: "pointer"
    }
  }, "🗄 Архивировать"), status === "archived" && /*#__PURE__*/React.createElement("button", {
    onClick: () => onUnarchive(supplement.id),
    style: {
      flex: "1 1 auto",
      padding: "9px 12px",
      borderRadius: 8,
      background: "#052e16",
      border: "1px solid #166534",
      color: "#4ade80",
      fontSize: 12,
      cursor: "pointer"
    }
  }, "↩ Разархивировать")) : /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement(ModeToggle, {
    mode: form.mode,
    onChange: m => setForm(f => ({
      ...f,
      mode: m
    }))
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Бренд"), /*#__PURE__*/React.createElement("input", {
    value: form.brand,
    onChange: e => setForm(f => ({
      ...f,
      brand: e.target.value
    })),
    style: S.input
  })), form.mode === "composite" ? /*#__PURE__*/React.createElement(IngredientsEditor, {
    ingredients: form.ingredients,
    onChange: ings => setForm(f => ({
      ...f,
      ingredients: ings
    }))
  }) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Форма"), /*#__PURE__*/React.createElement("input", {
    value: form.form,
    onChange: e => setForm(f => ({
      ...f,
      form: e.target.value
    })),
    style: S.input,
    placeholder: "бисглицинат"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr",
      gap: 8,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      gridColumn: "span 2"
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Доза"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    step: "0.1",
    value: form.amount,
    onChange: e => setForm(f => ({
      ...f,
      amount: e.target.value
    })),
    style: S.input
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Ед."), /*#__PURE__*/React.createElement("select", {
    value: form.unit,
    onChange: e => setForm(f => ({
      ...f,
      unit: e.target.value
    })),
    style: {
      ...S.input,
      padding: "10px 6px"
    }
  }, getDoseUnits(form.unit).map(u => /*#__PURE__*/React.createElement("option", {
    key: u,
    value: u
  }, u)))))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Действует с"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: form.from,
    onChange: e => setForm(f => ({
      ...f,
      from: e.target.value
    })),
    style: S.input
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: applyNewVersion,
    style: {
      ...S.saveBtn,
      flex: 1
    }
  }, "Сохранить новую версию"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setEditing(false),
    style: {
      flex: 1,
      padding: 12,
      borderRadius: 8,
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      color: "#9ca3af",
      fontSize: 14,
      cursor: "pointer"
    }
  }, "Отмена")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#374151",
      marginTop: 8
    }
  }, "Старая версия закроется днём раньше новой даты, история останется.")), /*#__PURE__*/React.createElement("span", {
    style: {
      ...S.lbl,
      marginBottom: 6
    }
  }, "История версий"), sortedVersions.map((v, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      padding: "8px 0",
      borderBottom: i < sortedVersions.length - 1 ? "1px solid #1e1e28" : "none"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "#9ca3af"
    }
  }, v.mode === "composite" ? [v.brand, formatIngredientsShort(v.ingredients, 3)].filter(Boolean).join(" · ") || "—" : [v.brand, v.form, formatDose(v)].filter(Boolean).join(" · ") || "—"), v.mode === "composite" && v.ingredients?.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 4
    }
  }, v.ingredients.map((ing, j) => /*#__PURE__*/React.createElement("div", {
    key: j,
    style: {
      fontSize: 10,
      color: "#4b5563"
    }
  }, formatIngredient(ing)))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#374151",
      marginTop: 2
    }
  }, parseKey(v.from).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }), " → ", v.until ? parseKey(v.until).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }) : "по сей день")))));
}
function dayBefore(dateKey) {
  const d = parseKey(dateKey);
  d.setDate(d.getDate() - 1);
  return toKey(d);
}
function NewSupplementForm({
  onCreate,
  onCancel
}) {
  const [label, setLabel] = React.useState("");
  const [icon, setIcon] = React.useState(SUPPLEMENT_ICONS[0]);
  const [mode, setMode] = React.useState("simple");
  const [brand, setBrand] = React.useState("");
  const [form, setForm] = React.useState("");
  const [amount, setAmount] = React.useState("");
  const [unit, setUnit] = React.useState("мг");
  const [ingredients, setIngredients] = React.useState([]);
  const [from, setFrom] = React.useState(todayKey());
  function submit() {
    if (!label.trim()) return;
    const versionForm = {
      mode,
      brand,
      form,
      amount,
      unit,
      ingredients,
      from
    };
    onCreate({
      id: "supp_" + Date.now(),
      label: label.trim(),
      icon,
      versions: [buildVersionFromForm(versionForm)]
    });
  }
  return /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Новая добавка"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      display: "block",
      marginBottom: 4
    }
  }, "Название"), /*#__PURE__*/React.createElement("input", {
    value: label,
    onChange: e => setLabel(e.target.value),
    style: S.input,
    placeholder: "Омега-3"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      display: "block",
      marginBottom: 4
    }
  }, "Иконка"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6,
      flexWrap: "wrap"
    }
  }, SUPPLEMENT_ICONS.map(ic => /*#__PURE__*/React.createElement("button", {
    key: ic,
    onClick: () => setIcon(ic),
    style: {
      fontSize: 18,
      padding: "6px 10px",
      borderRadius: 8,
      cursor: "pointer",
      background: icon === ic ? "#1e1e28" : "#0d0d12",
      border: `1px solid ${icon === ic ? "#4ade80" : "#1e1e28"}`
    }
  }, ic)))), /*#__PURE__*/React.createElement(ModeToggle, {
    mode: mode,
    onChange: setMode
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Бренд"), /*#__PURE__*/React.createElement("input", {
    value: brand,
    onChange: e => setBrand(e.target.value),
    style: S.input
  })), mode === "composite" ? /*#__PURE__*/React.createElement(IngredientsEditor, {
    ingredients: ingredients,
    onChange: setIngredients
  }) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Форма"), /*#__PURE__*/React.createElement("input", {
    value: form,
    onChange: e => setForm(e.target.value),
    style: S.input,
    placeholder: "бисглицинат"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr",
      gap: 8,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      gridColumn: "span 2"
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Доза"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    step: "0.1",
    value: amount,
    onChange: e => setAmount(e.target.value),
    style: S.input
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Ед."), /*#__PURE__*/React.createElement("select", {
    value: unit,
    onChange: e => setUnit(e.target.value),
    style: {
      ...S.input,
      padding: "10px 6px"
    }
  }, getDoseUnits(unit).map(u => /*#__PURE__*/React.createElement("option", {
    key: u,
    value: u
  }, u)))))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      display: "block",
      marginBottom: 4
    }
  }, "Начать с"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: from,
    onChange: e => setFrom(e.target.value),
    style: S.input
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: submit,
    style: {
      ...S.saveBtn,
      flex: 1
    }
  }, "Добавить"), /*#__PURE__*/React.createElement("button", {
    onClick: onCancel,
    style: {
      flex: 1,
      padding: 12,
      borderRadius: 8,
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      color: "#9ca3af",
      fontSize: 14,
      cursor: "pointer"
    }
  }, "Отмена")));
}
function SupplementsTab({
  supplements,
  setSupplements
}) {
  const [showNew, setShowNew] = React.useState(false);
  function persist(next) {
    setSupplements(next);
    save(SK_SUPPLEMENTS, next);
  }
  function updateOne(updated) {
    persist(supplements.map(s => s.id === updated.id ? updated : s));
  }
  function archiveOne(id) {
    const yesterday = dayBefore(todayKey());
    persist(supplements.map(s => {
      if (s.id !== id) return s;
      const versions = s.versions.map(v => v.until == null ? {
        ...v,
        until: yesterday
      } : v);
      return {
        ...s,
        archived: true,
        versions
      };
    }));
  }
  function unarchiveOne(id) {
    // сбрасываем флаг и открываем новую версию с сегодня
    const todayK = todayKey();
    persist(supplements.map(s => {
      if (s.id !== id) return s;
      const cv = getCurrentVersion(s);
      const newVersion = {
        from: todayK,
        until: null,
        mode: cv?.mode || "simple",
        brand: cv?.brand || "",
        form: cv?.form || "",
        amount: cv?.amount ?? "",
        unit: cv?.unit || "мг",
        ingredients: cv?.ingredients?.map(i => ({
          ...i
        })) || []
      };
      return {
        ...s,
        archived: false,
        versions: [...s.versions, newVersion]
      };
    }));
  }
  function createOne(supp) {
    persist([...supplements, supp]);
    setShowNew(false);
  }
  const active = supplements.filter(s => supplementStatus(s) !== "archived");
  const archivedOnly = supplements.filter(s => supplementStatus(s) === "archived");
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "16px 14px 0"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 14
    }
  }, "Бренд, форма и доза сохраняются по датам — прошлая история не меняется, даже если вы поменяете препарат сейчас."), active.map(s => /*#__PURE__*/React.createElement(SupplementCard, {
    key: s.id,
    supplement: s,
    onUpdate: updateOne,
    onArchive: archiveOne,
    onUnarchive: unarchiveOne
  })), showNew ? /*#__PURE__*/React.createElement(NewSupplementForm, {
    onCreate: createOne,
    onCancel: () => setShowNew(false)
  }) : /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowNew(true),
    style: {
      ...S.saveBtn,
      marginBottom: 14
    }
  }, "+ Добавить добавку"), archivedOnly.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    style: {
      ...S.lbl,
      marginTop: 6
    }
  }, "Архивные"), archivedOnly.map(s => /*#__PURE__*/React.createElement(SupplementCard, {
    key: s.id,
    supplement: s,
    onUpdate: updateOne,
    onArchive: archiveOne,
    onUnarchive: unarchiveOne
  }))));
}
let mealSeq = 0;
function newMealId() {
  mealSeq += 1;
  return "meal_" + Date.now() + "_" + mealSeq;
}
const MACRO_FIELDS = [{
  id: "kcal",
  label: "Калории",
  unit: "ккал",
  color: "#f59e0b"
}, {
  id: "protein",
  label: "Белки",
  unit: "г",
  color: "#4ade80"
}, {
  id: "fat",
  label: "Жиры",
  unit: "г",
  color: "#f87171"
}, {
  id: "carbs",
  label: "Углеводы",
  unit: "г",
  color: "#818cf8"
}, {
  id: "fiber",
  label: "Клетчатка",
  unit: "г",
  color: "#34d399"
}];
const EMPTY_MEAL_FORM = {
  name: "",
  kcal: "",
  protein: "",
  fat: "",
  carbs: "",
  fiber: ""
};
function NutritionTab() {
  const [dayOffset, setDayOffset] = React.useState(0);
  const key = offsetKey(dayOffset);
  const [data, setData] = React.useState(() => load(SK_NUTRITION, {}));
  const [editing, setEditing] = React.useState(null);
  const [form, setForm] = React.useState(EMPTY_MEAL_FORM);
  const dayData = data[key] || {
    meals: []
  };
  const meals = dayData.meals || [];

  // редактирование разрешено для сегодня, вчера и позавчера
  const canEdit = dayOffset >= -2;
  function persist(next) {
    setData(next);
    save(SK_NUTRITION, next);
  }
  function setDayMeals(nextMeals) {
    persist({
      ...data,
      [key]: {
        ...dayData,
        meals: nextMeals
      }
    });
  }
  function openNew() {
    setForm(EMPTY_MEAL_FORM);
    setEditing("new");
  }
  function openEdit(meal) {
    setForm({
      name: meal.name,
      kcal: meal.kcal ?? '',
      protein: meal.protein ?? '',
      fat: meal.fat ?? '',
      carbs: meal.carbs ?? '',
      fiber: meal.fiber ?? ''
    });
    setEditing(meal.id);
  }
  function saveForm() {
    if (!form.name.trim()) return;
    const entry = {
      id: editing === "new" ? newMealId() : editing,
      name: form.name.trim(),
      kcal: form.kcal === '' ? null : parseFloat(form.kcal),
      protein: form.protein === '' ? null : parseFloat(form.protein),
      fat: form.fat === '' ? null : parseFloat(form.fat),
      carbs: form.carbs === '' ? null : parseFloat(form.carbs),
      fiber: form.fiber === '' ? null : parseFloat(form.fiber)
    };
    if (editing === "new") {
      setDayMeals([...meals, entry]);
    } else {
      setDayMeals(meals.map(m => m.id === editing ? entry : m));
    }
    setEditing(null);
  }
  function deleteMeal(id) {
    setDayMeals(meals.filter(m => m.id !== id));
  }
  const fmt = v => {
    if (v == null || v === 0) return "0";
    return v % 1 === 0 ? String(v) : v.toFixed(1);
  };
  const totals = MACRO_FIELDS.reduce((acc, f) => {
    acc[f.id] = meals.reduce((s, m) => s + (m[f.id] ?? 0), 0);
    return acc;
  }, {});
  const viewedDate = parseKey(key);
  const dateLabel = dayOffset === 0 ? "Сегодня" : dayOffset === -1 ? "Вчера" : dayOffset === -2 ? "Позавчера" : viewedDate.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long"
  });

  // найдём самый ранний день с данными для ограничения навигации
  const earliestKey = Object.keys(data).sort()[0];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "16px 14px 0"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      setDayOffset(o => o - 1);
      setEditing(null);
    },
    disabled: earliestKey && key <= earliestKey,
    style: {
      ...arrowBtn,
      fontSize: 16,
      opacity: earliestKey && key <= earliestKey ? 0.3 : 1
    }
  }, "←"), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "#9ca3af"
    }
  }, dateLabel), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#374151"
    }
  }, viewedDate.toLocaleDateString("ru-RU", {
    weekday: "long"
  }))), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      setDayOffset(o => Math.min(0, o + 1));
      setEditing(null);
    },
    disabled: dayOffset === 0,
    style: {
      ...arrowBtn,
      fontSize: 16,
      opacity: dayOffset === 0 ? 0.3 : 1
    }
  }, "→")), !canEdit && /*#__PURE__*/React.createElement("div", {
    style: {
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      borderRadius: 8,
      padding: "8px 12px",
      marginBottom: 10,
      fontSize: 11,
      color: "#4b5563",
      textAlign: "center"
    }
  }, "Редактирование доступно только за последние 3 дня"), meals.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      marginBottom: 6,
      fontWeight: 600,
      letterSpacing: "0.05em"
    }
  }, "ИТОГО ЗА ДЕНЬ"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr",
      gap: 6,
      marginBottom: 12
    }
  }, MACRO_FIELDS.map(f => /*#__PURE__*/React.createElement("div", {
    key: f.id,
    style: {
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      borderRadius: 8,
      padding: "8px 6px",
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      fontWeight: 700,
      color: f.color
    }
  }, fmt(totals[f.id])), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 9,
      color: "#4b5563",
      marginTop: 1
    }
  }, f.unit), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 9,
      color: "#374151"
    }
  }, f.label))))), meals.length === 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      ...S.card,
      color: "#4b5563",
      textAlign: "center",
      fontSize: 13
    }
  }, "Нет данных за этот день"), meals.map(meal => /*#__PURE__*/React.createElement("div", {
    key: meal.id,
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      color: "#e2ddd6",
      fontWeight: 600,
      flex: 1
    }
  }, meal.name), canEdit && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6,
      marginLeft: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => openEdit(meal),
    style: {
      ...arrowBtn,
      fontSize: 12
    }
  }, "✏️"), /*#__PURE__*/React.createElement("button", {
    onClick: () => deleteMeal(meal.id),
    style: {
      ...arrowBtn,
      color: "#f87171",
      border: "1px solid #991b1b",
      background: "#1a0000",
      fontSize: 12
    }
  }, "✕"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6,
      flexWrap: "wrap",
      marginTop: 8
    }
  }, MACRO_FIELDS.map(f => meal[f.id] != null && /*#__PURE__*/React.createElement("span", {
    key: f.id,
    style: {
      fontSize: 11,
      color: f.color,
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      borderRadius: 6,
      padding: "3px 8px"
    }
  }, fmt(meal[f.id]), " ", f.unit, " ", f.label.toLowerCase()))))), editing && canEdit && /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, editing === "new" ? "Новый приём пищи" : "Редактировать"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Название"), /*#__PURE__*/React.createElement("input", {
    value: form.name,
    onChange: e => setForm(f => ({
      ...f,
      name: e.target.value
    })),
    style: S.input,
    placeholder: "Завтрак / Обед / Ужин..."
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8,
      marginBottom: 12
    }
  }, MACRO_FIELDS.map(f => /*#__PURE__*/React.createElement("div", {
    key: f.id
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: f.color,
      display: "block",
      marginBottom: 3
    }
  }, f.label, ", ", f.unit), /*#__PURE__*/React.createElement("input", {
    type: "number",
    step: "0.1",
    value: form[f.id],
    onChange: e => setForm(fm => ({
      ...fm,
      [f.id]: e.target.value
    })),
    style: S.input,
    placeholder: "0"
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: saveForm,
    style: {
      ...S.saveBtn,
      flex: 1
    }
  }, "Сохранить"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setEditing(null),
    style: {
      flex: 1,
      padding: 12,
      borderRadius: 8,
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      color: "#9ca3af",
      fontSize: 14,
      cursor: "pointer"
    }
  }, "Отмена"))), !editing && canEdit && /*#__PURE__*/React.createElement("button", {
    onClick: openNew,
    style: {
      ...S.saveBtn,
      marginBottom: 14
    }
  }, "+ Добавить приём пищи"));
}

// ─── НАСТРОЙКИ ────────────────────────────────────────────────────────────────

let habitIdSeq = 0;
function newHabitId() {
  habitIdSeq += 1;
  return "habit_" + Date.now() + "_" + habitIdSeq;
}
const FIELD_COLORS = ["#4ade80", "#f87171", "#eab308", "#818cf8", "#34d399", "#f59e0b", "#9ca3af"];
function FieldForm({
  form,
  setForm,
  onSave,
  onCancel,
  saveLabel
}) {
  const [optLabel, setOptLabel] = React.useState("");
  const [optColor, setOptColor] = React.useState("#4ade80");
  function addOption() {
    if (!optLabel.trim()) return;
    const opt = {
      id: "opt_" + Date.now(),
      label: optLabel.trim(),
      color: optColor
    };
    setForm(f => ({
      ...f,
      options: [...(f.options || []), opt]
    }));
    setOptLabel("");
  }
  function removeOption(id) {
    setForm(f => ({
      ...f,
      options: f.options.filter(o => o.id !== id)
    }));
  }
  return /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Название поля"), /*#__PURE__*/React.createElement("input", {
    value: form.label,
    onChange: e => setForm(f => ({
      ...f,
      label: e.target.value
    })),
    style: S.input,
    placeholder: "Отёчность"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 4
    }
  }, "Тип"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 6
    }
  }, DAY_FIELD_TYPES.map(t => /*#__PURE__*/React.createElement("button", {
    key: t.id,
    onClick: () => setForm(f => ({
      ...f,
      type: t.id,
      options: t.id === f.type ? f.options : []
    })),
    style: {
      padding: "8px 6px",
      borderRadius: 8,
      cursor: "pointer",
      textAlign: "left",
      background: form.type === t.id ? "#1e1e28" : "#0d0d12",
      border: `1px solid ${form.type === t.id ? "#4ade80" : "#1e1e28"}`,
      color: form.type === t.id ? "#4ade80" : "#6b7280"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 600
    }
  }, t.label), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#374151",
      marginTop: 2
    }
  }, t.hint))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "80px 1fr",
      gap: 8,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Иконка"), /*#__PURE__*/React.createElement("input", {
    value: form.icon,
    onChange: e => setForm(f => ({
      ...f,
      icon: e.target.value
    })),
    style: {
      ...S.input,
      textAlign: "center",
      fontSize: 18
    }
  })), form.type === "number" && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Единица (ч, раз, кг...)"), /*#__PURE__*/React.createElement("input", {
    value: form.unit || "",
    onChange: e => setForm(f => ({
      ...f,
      unit: e.target.value
    })),
    style: S.input,
    placeholder: "ч"
  }))), /*#__PURE__*/React.createElement("label", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      fontSize: 12,
      color: "#9ca3af",
      marginBottom: 10,
      cursor: "pointer"
    }
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: !!form.core,
    onChange: e => setForm(f => ({
      ...f,
      core: e.target.checked
    }))
  }), "Основное поле (всегда на виду, остальные свёрнуты)"), form.type === "choice" && /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 6
    }
  }, "Варианты выбора"), (form.options || []).map(o => /*#__PURE__*/React.createElement("div", {
    key: o.id,
    style: {
      display: "flex",
      alignItems: "center",
      gap: 6,
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 10,
      height: 10,
      borderRadius: "50%",
      background: o.color,
      flexShrink: 0,
      display: "inline-block"
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontSize: 12,
      color: "#9ca3af"
    }
  }, o.label), /*#__PURE__*/React.createElement("button", {
    onClick: () => removeOption(o.id),
    style: {
      ...arrowBtn,
      fontSize: 11,
      color: "#f87171",
      border: "1px solid #991b1b",
      background: "#1a0000"
    }
  }, "✕"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6,
      marginTop: 6,
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: optLabel,
    onChange: e => setOptLabel(e.target.value),
    style: {
      ...S.input,
      flex: 1,
      padding: "7px 8px",
      fontSize: 12
    },
    placeholder: "Вариант"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 4
    }
  }, FIELD_COLORS.map(c => /*#__PURE__*/React.createElement("button", {
    key: c,
    onClick: () => setOptColor(c),
    style: {
      width: 18,
      height: 18,
      borderRadius: "50%",
      background: c,
      border: `2px solid ${optColor === c ? "#fff" : "transparent"}`,
      cursor: "pointer",
      padding: 0,
      flexShrink: 0
    }
  }))), /*#__PURE__*/React.createElement("button", {
    onClick: addOption,
    style: {
      ...arrowBtn,
      fontSize: 13
    }
  }, "+"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      marginTop: 4
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onSave,
    style: {
      ...S.saveBtn,
      flex: 1,
      padding: "9px 0",
      fontSize: 12
    }
  }, saveLabel), /*#__PURE__*/React.createElement("button", {
    onClick: onCancel,
    style: {
      flex: 1,
      padding: "9px 0",
      borderRadius: 8,
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      color: "#9ca3af",
      fontSize: 12,
      cursor: "pointer"
    }
  }, "Отмена")));
}
function DayFieldsSettings({
  dayFields,
  setDayFields
}) {
  const [showNew, setShowNew] = React.useState(false);
  const [newForm, setNewForm] = React.useState({
    label: "",
    type: "yesno",
    icon: "📊",
    unit: "",
    options: []
  });
  const [editId, setEditId] = React.useState(null);
  const [editForm, setEditForm] = React.useState(null);
  function persist(next) {
    setDayFields(next);
    save(SK_DAY_FIELDS, next);
  }
  function addField() {
    if (!newForm.label.trim()) return;
    persist([...dayFields, {
      id: newDayFieldId(),
      ...newForm,
      label: newForm.label.trim(),
      archivedAt: null
    }]);
    setNewForm({
      label: "",
      type: "yesno",
      icon: "📊",
      unit: "",
      options: []
    });
    setShowNew(false);
  }
  function archiveField(id) {
    persist(dayFields.map(f => f.id === id ? {
      ...f,
      archivedAt: todayKey()
    } : f));
  }
  function restoreField(id) {
    persist(dayFields.map(f => f.id === id ? {
      ...f,
      archivedAt: null
    } : f));
  }
  function startEdit(f) {
    setEditId(f.id);
    setEditForm({
      ...f,
      options: [...(f.options || [])]
    });
  }
  function saveEdit() {
    persist(dayFields.map(f => f.id === editId ? {
      ...f,
      ...editForm
    } : f));
    setEditId(null);
    setEditForm(null);
  }
  const active = dayFields.filter(f => !f.archivedAt);
  const archived = dayFields.filter(f => f.archivedAt);
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 10
    }
  }, "Поля для ввода данных каждый день: самочувствие, сон, симптомы и т.д."), active.map(f => /*#__PURE__*/React.createElement("div", {
    key: f.id,
    style: {
      marginBottom: 8
    }
  }, editId === f.id && editForm ? /*#__PURE__*/React.createElement(FieldForm, {
    form: editForm,
    setForm: setEditForm,
    onSave: saveEdit,
    onCancel: () => setEditId(null),
    saveLabel: "Сохранить"
  }) : /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 20
    }
  }, f.icon), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "#e2ddd6"
    }
  }, f.label), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#4b5563"
    }
  }, DAY_FIELD_TYPES.find(t => t.id === f.type)?.label, f.unit ? " · " + f.unit : "")), /*#__PURE__*/React.createElement("button", {
    onClick: () => startEdit(f),
    style: {
      ...arrowBtn,
      fontSize: 12
    }
  }, "✏️"), /*#__PURE__*/React.createElement("button", {
    onClick: () => archiveField(f.id),
    style: {
      ...arrowBtn,
      color: "#f87171",
      border: "1px solid #991b1b",
      background: "#1a0000",
      fontSize: 11
    }
  }, "Архив"))))), showNew ? /*#__PURE__*/React.createElement(FieldForm, {
    form: newForm,
    setForm: setNewForm,
    onSave: addField,
    onCancel: () => setShowNew(false),
    saveLabel: "Добавить поле"
  }) : /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowNew(true),
    style: {
      ...S.saveBtn,
      marginBottom: 10
    }
  }, "+ Добавить поле"), archived.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      marginTop: 6,
      marginBottom: 8,
      fontWeight: 600,
      letterSpacing: "0.05em"
    }
  }, "АРХИВ ПОЛЕЙ"), archived.map(f => /*#__PURE__*/React.createElement("div", {
    key: f.id,
    style: {
      ...S.card,
      marginBottom: 8,
      opacity: 0.6
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 20
    }
  }, f.icon), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontSize: 13,
      color: "#6b7280"
    }
  }, f.label), /*#__PURE__*/React.createElement("button", {
    onClick: () => restoreField(f.id),
    style: {
      ...arrowBtn,
      color: "#4ade80",
      border: "1px solid #166534",
      background: "#052e16",
      fontSize: 11
    }
  }, "↩"))))));
}
function HabitsSettings({
  habits,
  setHabits
}) {
  const [showNew, setShowNew] = React.useState(false);
  const [newLabel, setNewLabel] = React.useState("");
  const [newIcon, setNewIcon] = React.useState(HABIT_ICONS[0]);
  const [editId, setEditId] = React.useState(null);
  const [editLabel, setEditLabel] = React.useState("");
  const [editIcon, setEditIcon] = React.useState("");
  function persist(next) {
    setHabits(next);
    save(SK_HABITS, next);
  }
  function addHabit() {
    if (!newLabel.trim()) return;
    persist([...habits, {
      id: newHabitId(),
      label: newLabel.trim(),
      icon: newIcon,
      archivedAt: null
    }]);
    setNewLabel("");
    setNewIcon(HABIT_ICONS[0]);
    setShowNew(false);
  }
  function startEdit(h) {
    setEditId(h.id);
    setEditLabel(h.label);
    setEditIcon(h.icon);
  }
  function saveEdit(id) {
    persist(habits.map(h => h.id === id ? {
      ...h,
      label: editLabel,
      icon: editIcon
    } : h));
    setEditId(null);
  }
  function archiveHabit(id) {
    persist(habits.map(h => h.id === id ? {
      ...h,
      archivedAt: todayKey()
    } : h));
  }
  function restoreHabit(id) {
    persist(habits.map(h => h.id === id ? {
      ...h,
      archivedAt: null
    } : h));
  }
  const active = habits.filter(h => !h.archivedAt);
  const archived = habits.filter(h => h.archivedAt);
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 10
    }
  }, "Привычки-чекбоксы в дневном списке. Добавки управляются отдельно ниже."), active.map(h => /*#__PURE__*/React.createElement("div", {
    key: h.id,
    style: {
      ...S.card,
      marginBottom: 8
    }
  }, editId === h.id ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6,
      flexWrap: "wrap",
      marginBottom: 8
    }
  }, HABIT_ICONS.map(ic => /*#__PURE__*/React.createElement("button", {
    key: ic,
    onClick: () => setEditIcon(ic),
    style: {
      fontSize: 16,
      padding: "4px 8px",
      borderRadius: 6,
      cursor: "pointer",
      background: editIcon === ic ? "#1e1e28" : "#0d0d12",
      border: `1px solid ${editIcon === ic ? "#4ade80" : "#1e1e28"}`
    }
  }, ic))), /*#__PURE__*/React.createElement("input", {
    value: editLabel,
    onChange: e => setEditLabel(e.target.value),
    style: {
      ...S.input,
      marginBottom: 8
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => saveEdit(h.id),
    style: {
      ...S.saveBtn,
      flex: 1,
      padding: "9px 0",
      fontSize: 12
    }
  }, "Сохранить"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setEditId(null),
    style: {
      flex: 1,
      padding: "9px 0",
      borderRadius: 8,
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      color: "#9ca3af",
      fontSize: 12,
      cursor: "pointer"
    }
  }, "Отмена"))) : /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 20
    }
  }, h.icon), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontSize: 13,
      color: "#e2ddd6"
    }
  }, h.label), /*#__PURE__*/React.createElement("button", {
    onClick: () => startEdit(h),
    style: {
      ...arrowBtn,
      fontSize: 12
    }
  }, "✏️"), /*#__PURE__*/React.createElement("button", {
    onClick: () => archiveHabit(h.id),
    style: {
      ...arrowBtn,
      color: "#f87171",
      border: "1px solid #991b1b",
      background: "#1a0000",
      fontSize: 11
    }
  }, "Архив")))), showNew ? /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6,
      flexWrap: "wrap",
      marginBottom: 8
    }
  }, HABIT_ICONS.map(ic => /*#__PURE__*/React.createElement("button", {
    key: ic,
    onClick: () => setNewIcon(ic),
    style: {
      fontSize: 16,
      padding: "4px 8px",
      borderRadius: 6,
      cursor: "pointer",
      background: newIcon === ic ? "#1e1e28" : "#0d0d12",
      border: `1px solid ${newIcon === ic ? "#4ade80" : "#1e1e28"}`
    }
  }, ic))), /*#__PURE__*/React.createElement("input", {
    value: newLabel,
    onChange: e => setNewLabel(e.target.value),
    style: {
      ...S.input,
      marginBottom: 8
    },
    placeholder: "Название привычки"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: addHabit,
    style: {
      ...S.saveBtn,
      flex: 1,
      padding: "9px 0",
      fontSize: 12
    }
  }, "Добавить"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowNew(false),
    style: {
      flex: 1,
      padding: "9px 0",
      borderRadius: 8,
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      color: "#9ca3af",
      fontSize: 12,
      cursor: "pointer"
    }
  }, "Отмена"))) : /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowNew(true),
    style: {
      ...S.saveBtn,
      marginBottom: 10
    }
  }, "+ Добавить привычку"), archived.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      marginTop: 6,
      marginBottom: 8,
      fontWeight: 600,
      letterSpacing: "0.05em"
    }
  }, "АРХИВ ПРИВЫЧЕК"), archived.map(h => /*#__PURE__*/React.createElement("div", {
    key: h.id,
    style: {
      ...S.card,
      marginBottom: 8,
      opacity: 0.6
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 20
    }
  }, h.icon), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontSize: 13,
      color: "#6b7280"
    }
  }, h.label), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10,
      color: "#374151",
      marginRight: 4
    }
  }, "с ", h.archivedAt), /*#__PURE__*/React.createElement("button", {
    onClick: () => restoreHabit(h.id),
    style: {
      ...arrowBtn,
      color: "#4ade80",
      border: "1px solid #166534",
      background: "#052e16",
      fontSize: 11
    }
  }, "↩"))))));
}
function ExportImportSettings({
  allData,
  setAllData
}) {
  const [importError, setImportError] = React.useState("");
  const [imported, setImported] = React.useState(false);
  function exportAll() {
    const bundle = {
      version: 1,
      exportedAt: new Date().toISOString(),
      days: load(SK_DAYS, {}),
      supplements: load(SK_SUPPLEMENTS, []),
      habits: load(SK_HABITS, []),
      schedule: load(SK_SCHEDULE, []),
      scheduleHistory: load(SK_SCHEDULE_HISTORY, []),
      analyses: load(SK_ANALYSES, []),
      analysisFields: load(SK_ANALYSIS_FIELDS, []),
      measures: load(SK_MEASURES, []),
      weights: load(SK_WEIGHTS, []),
      nutrition: load(SK_NUTRITION, {}),
      dayFields: load(SK_DAY_FIELDS, []),
      units: load(SK_UNITS, DEFAULT_UNITS),
      prefs: load(SK_PREFS, {}),
      onboarded: load(SK_ONBOARDED, false)
    };
    const json = JSON.stringify(bundle, null, 2);
    const blob = new Blob([json], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const date = new Date().toISOString().slice(0, 10);
    a.download = `tracker-backup-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
  function importAll(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const bundle = JSON.parse(ev.target.result);
        if (!bundle.version || !bundle.days) throw new Error("Неверный формат файла");
        if (bundle.days) save(SK_DAYS, bundle.days);
        if (bundle.supplements) save(SK_SUPPLEMENTS, bundle.supplements);
        if (bundle.habits) save(SK_HABITS, bundle.habits);
        if (bundle.schedule) save(SK_SCHEDULE, bundle.schedule);
        if (bundle.scheduleHistory) save(SK_SCHEDULE_HISTORY, bundle.scheduleHistory);
        if (bundle.analyses) save(SK_ANALYSES, bundle.analyses);
        if (bundle.analysisFields) save(SK_ANALYSIS_FIELDS, bundle.analysisFields);
        if (bundle.measures) save(SK_MEASURES, bundle.measures);
        if (bundle.weights) save(SK_WEIGHTS, bundle.weights);
        if (bundle.nutrition) save(SK_NUTRITION, bundle.nutrition);
        if (bundle.dayFields) save(SK_DAY_FIELDS, bundle.dayFields);
        if (bundle.units) save(SK_UNITS, bundle.units);
        if (bundle.prefs) save(SK_PREFS, bundle.prefs);
        if (bundle.onboarded) save(SK_ONBOARDED, true);
        setImportError("");
        setImported(true);
        setTimeout(() => window.location.reload(), 800);
      } catch (err) {
        setImportError("Ошибка: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "#e2ddd6",
      fontWeight: 600,
      marginBottom: 4
    }
  }, "Экспорт данных"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 10
    }
  }, "Скачает JSON со всеми данными трекера. Сохраните в iCloud Drive как резервную копию."), /*#__PURE__*/React.createElement("button", {
    onClick: exportAll,
    style: {
      ...S.saveBtn
    }
  }, "⬇ Скачать резервную копию")), /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "#e2ddd6",
      fontWeight: 600,
      marginBottom: 4
    }
  }, "Импорт данных"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 10
    }
  }, "Загрузите ранее скачанный JSON. Все текущие данные будут заменены."), /*#__PURE__*/React.createElement("label", {
    style: {
      ...S.saveBtn,
      display: "block",
      textAlign: "center",
      cursor: "pointer"
    }
  }, "⬆ Загрузить резервную копию", /*#__PURE__*/React.createElement("input", {
    type: "file",
    accept: ".json",
    onChange: importAll,
    style: {
      display: "none"
    }
  })), importError && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#f87171",
      marginTop: 8
    }
  }, importError), imported && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4ade80",
      marginTop: 8
    }
  }, "Импорт успешен, перезагрузка...")), /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "#e2ddd6",
      fontWeight: 600,
      marginBottom: 4
    }
  }, "Установить на телефон"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#6b7280",
      lineHeight: 1.6
    }
  }, "iPhone: откройте ссылку в Safari → «Поделиться» (□↑) → «На экран \"Домой\"».", "\n", "Android: откройте в Chrome → меню ⋮ → «Установить приложение» или «Добавить на главный экран».", "\n\n", "Записи хранятся только на этом телефоне. Приложение, установленное на экран, и вкладка браузера хранят данные раздельно, поэтому пользуйтесь чем-то одним.")));
}
function SettingsTab({
  supplements,
  setSupplements,
  habits,
  setHabits,
  dayFields,
  setDayFields,
  allData,
  setAllData
}) {
  const [section, setSection] = React.useState("fields");
  const sections = [{
    id: "fields",
    label: "Поля дня"
  }, {
    id: "habits",
    label: "Привычки"
  }, {
    id: "supps",
    label: "Добавки"
  }, {
    id: "misc",
    label: "Единицы"
  }, {
    id: "remind",
    label: "Напоминание"
  }, {
    id: "help",
    label: "Помощь"
  }, {
    id: "export",
    label: "Данные"
  }];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "10px 14px 0"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      background: "#0d0d12",
      borderRadius: 10,
      padding: 3,
      marginBottom: 14,
      border: "1px solid #1e1e28",
      overflowX: "auto"
    }
  }, sections.map(s => /*#__PURE__*/React.createElement("button", {
    key: s.id,
    onClick: () => setSection(s.id),
    style: {
      flex: "0 0 auto",
      padding: "9px 10px",
      background: section === s.id ? "#1e1e28" : "none",
      border: "none",
      borderRadius: 8,
      color: section === s.id ? "#4ade80" : "#4b5563",
      fontSize: 12,
      cursor: "pointer",
      fontWeight: section === s.id ? 600 : 400,
      whiteSpace: "nowrap"
    }
  }, s.label))), section === "fields" && /*#__PURE__*/React.createElement(DayFieldsSettings, {
    dayFields: dayFields,
    setDayFields: setDayFields
  }), section === "habits" && /*#__PURE__*/React.createElement(HabitsSettings, {
    habits: habits,
    setHabits: setHabits
  }), section === "supps" && /*#__PURE__*/React.createElement(SupplementsTab, {
    supplements: supplements,
    setSupplements: setSupplements
  }), section === "remind" && /*#__PURE__*/React.createElement(ReminderSettings, null), section === "help" && /*#__PURE__*/React.createElement(HelpSettings, {
    allData: allData
  }), section === "misc" && /*#__PURE__*/React.createElement(MiscSettings, null), section === "export" && /*#__PURE__*/React.createElement(ExportImportSettings, {
    allData: allData,
    setAllData: setAllData
  }));
}
const NAV = [{
  id: 0,
  icon: "◉",
  label: "Сегодня"
}, {
  id: 1,
  icon: "☰",
  label: "График"
}, {
  id: 2,
  icon: "▦",
  label: "Календарь"
}, {
  id: 3,
  icon: "↗",
  label: "Статистика"
}, {
  id: 6,
  icon: "🍽",
  label: "Питание"
}, {
  id: 4,
  icon: "≡",
  label: "Данные"
}];
function initOnce() {
  if (load("tt_init_v1", false)) return;
  if (!load(SK_SUPPLEMENTS, null)) save(SK_SUPPLEMENTS, []);
  if (!load(SK_HABITS, null)) save(SK_HABITS, []);
  if (!load(SK_SCHEDULE, null)) save(SK_SCHEDULE, []);
  if (!load(SK_DAY_FIELDS, null)) save(SK_DAY_FIELDS, defaultDayFields());
  save("tt_init_v1", true);
}
initOnce();
(function () {
  if (load("tt_init_v2", false)) return;
  const hs = load(SK_HABITS, null);
  if (Array.isArray(hs)) save(SK_HABITS, hs.map(h => h && h.icon === "✅" ? {
    ...h,
    icon: "🔹"
  } : h));
  save("tt_init_v2", true);
})();

// ═══ TESTER: версия, напоминание (.ics), отчёт, опрос, первичная настройка ═══
const APP_VERSION = "1.5";
const SK_ONBOARDED = "tt_onboarded";
const FIELD_PRESETS = [{
  id: "mood",
  label: "Настроение",
  type: "scale",
  icon: "😊",
  on: true
}, {
  id: "sleepQuality",
  label: "Качество сна",
  type: "scale",
  icon: "💤",
  on: true
}, {
  id: "sleepHours",
  label: "Часы сна",
  type: "number",
  icon: "🕐",
  unit: "ч",
  on: true
}, {
  id: "energy",
  label: "Энергия",
  type: "scale",
  icon: "⚡",
  on: false
}, {
  id: "stress",
  label: "Стресс",
  type: "scale",
  icon: "🌀",
  on: false
}, {
  id: "wakeups",
  label: "Ночные пробуждения",
  type: "number",
  icon: "🌙",
  unit: "раз",
  on: false
}];
const INTAKE_SLOTS = ["Утром", "Днём", "Вечером", "Перед сном"];
const HABIT_PRESETS = ["Тренировка", "Без алкоголя", "Прогулка", "Без экрана перед сном", "Растяжка"];
const HABIT_PRESET_ICONS = {
  "Тренировка": "🏋️",
  "Прогулка": "🚶",
  "Растяжка": "🧘"
};
function pad2(n) {
  return String(n).padStart(2, "0");
}
function buildReminderIcs(hour, minute, title) {
  const now = new Date();
  const start = new Date();
  start.setHours(hour, minute, 0, 0);
  if (start <= now) start.setDate(start.getDate() + 1);
  const f = d => d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + "T" + pad2(d.getHours()) + pad2(d.getMinutes()) + "00";
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tracker//RU//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT", "UID:tracker-reminder-" + Date.now() + "@tracker", "DTSTAMP:" + stamp, "DTSTART:" + f(start), "DURATION:PT10M", "RRULE:FREQ=DAILY", "SUMMARY:" + title, "DESCRIPTION:Откройте трекер: это займёт около 20 секунд", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + title, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"];
  return lines.join("\r\n");
}
function downloadIcs(hour, minute, title) {
  const ics = buildReminderIcs(hour, minute, title);
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);
  if (isAndroid) {
    const st = new Date();
    st.setHours(hour, minute, 0, 0);
    if (st <= new Date()) st.setDate(st.getDate() + 1);
    const en = new Date(st.getTime() + 10 * 60000);
    const f = d => d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + "T" + pad2(d.getHours()) + pad2(d.getMinutes()) + "00";
    window.open("https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(title) + "&dates=" + f(st) + "/" + f(en) + "&recur=" + encodeURIComponent("RRULE:FREQ=DAILY") + "&details=" + encodeURIComponent("Откройте трекер: это займёт около 20 секунд"), "_blank");
    return;
  }
  if (isIos) {
    window.location.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
  } else {
    downloadFile("tracker-reminder.ics", ics, "text/calendar");
  }
}
function ReminderBlock({
  hour,
  setHour,
  minute,
  setMinute,
  title,
  setTitle,
  onDownload
}) {
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, "Текст напоминания"), /*#__PURE__*/React.createElement("input", {
    value: title,
    onChange: e => setTitle(e.target.value),
    style: S.input
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: "#6b7280"
    }
  }, "Время:"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    max: "23",
    value: hour,
    onChange: e => setHour(Math.min(23, Math.max(0, parseInt(e.target.value) || 0))),
    style: {
      ...S.input,
      width: 64,
      textAlign: "center",
      fontSize: 18
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#4b5563",
      fontSize: 20
    }
  }, ":"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    max: "59",
    value: pad2(minute),
    onChange: e => setMinute(Math.min(59, Math.max(0, parseInt(e.target.value) || 0))),
    style: {
      ...S.input,
      width: 64,
      textAlign: "center",
      fontSize: 18
    }
  })), /*#__PURE__*/React.createElement("button", {
    onClick: onDownload,
    style: S.saveBtn
  }, "🔔 Добавить ежедневное напоминание в календарь"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      marginTop: 8,
      lineHeight: 1.5
    }
  }, "Откроется календарь с готовым событием: повтор каждый день. Нажмите «Сохранить» (на Android откроется Google Календарь, на iPhone «Добавить»). Если календарь не открылся, поставьте будильник с подписью «Заполнить трекер» в приложении «Часы». Напоминание живёт в календаре телефона и приходит, даже когда трекер закрыт."));
}
function ReminderSettings() {
  const [hour, setHour] = React.useState(22);
  const [minute, setMinute] = React.useState(0);
  const [title, setTitle] = React.useState("Заполнить трекер");
  return /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "#e2ddd6",
      fontWeight: 600,
      marginBottom: 4
    }
  }, "Ежедневное напоминание"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 10
    }
  }, "Чтобы не забывать заполнять трекер, самое надёжное: напоминание в системном календаре."), /*#__PURE__*/React.createElement(ReminderBlock, {
    hour: hour,
    setHour: setHour,
    minute: minute,
    setMinute: setMinute,
    title: title,
    setTitle: setTitle,
    onDownload: () => downloadIcs(hour, minute, title || "Заполнить трекер")
  }));
}
function buildReport(allData, dayFields, supplements, habits) {
  const keys = Object.keys(allData || {}).sort();
  const L = [];
  const ua = navigator.userAgent || "";
  const platform = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : "другое";
  const standalone = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches || navigator.standalone ? "да" : "нет";
  L.push("Отчёт трекера (без значений и заметок)");
  L.push("Версия: " + APP_VERSION + " · платформа: " + platform + " · установлено на экран: " + standalone);
  L.push("Сформирован: " + new Date().toISOString().slice(0, 10));
  L.push("");
  L.push("Дней с записью: " + keys.length);
  if (keys.length) {
    L.push("Первая запись: " + keys[0] + " · последняя: " + keys[keys.length - 1]);
    const gaps = [];
    for (let i = 1; i < keys.length; i++) {
      const a = parseKey(keys[i - 1]),
        b = parseKey(keys[i]);
      const d = Math.round((b - a) / 86400000);
      if (d > 3) gaps.push(keys[i - 1] + " → " + keys[i] + " (" + d + " дн.)");
    }
    L.push("Паузы больше 3 дней: " + (gaps.length ? gaps.join("; ") : "нет"));
    const slots = {
      "ночь 0–5": 0,
      "утро 6–11": 0,
      "день 12–17": 0,
      "вечер 18–23": 0
    };
    let timed = 0;
    keys.forEach(k => {
      const t = allData[k]?.firstAt;
      if (!t) return;
      const h = new Date(t).getHours();
      timed++;
      if (h < 6) slots["ночь 0–5"]++;else if (h < 12) slots["утро 6–11"]++;else if (h < 18) slots["день 12–17"]++;else slots["вечер 18–23"]++;
    });
    L.push("Время первой записи за день (" + timed + " дн. с отметкой): " + Object.entries(slots).map(([k, v]) => k + ": " + v).join(", "));
    const closed = keys.filter(k => allData[k]?.closedAsUsual).length;
    L.push("Дней закрыто кнопкой «как обычно»: " + closed);
    L.push("");
    L.push("Заполнение полей:");
    (dayFields || []).forEach(f => {
      const n = keys.filter(k => allData[k]?.[f.id] != null && allData[k]?.[f.id] !== "").length;
      L.push(" • " + f.label + (f.archivedAt ? " (архив)" : "") + (f.core ? " [основное]" : "") + ": " + n + " из " + keys.length);
    });
    const notes = keys.filter(k => allData[k]?.notes).length;
    L.push(" • Заметки: " + notes + " из " + keys.length);
  }
  L.push("");
  L.push("Добавок в реестре: " + (supplements || []).length + " · привычек: " + (habits || []).filter(h => !h.archivedAt).length + " · полей дня: " + (dayFields || []).filter(f => !f.archivedAt).length);
  return L.join("\n");
}
function HelpSettings({
  allData
}) {
  const [text, setText] = React.useState("");
  const [msg, setMsg] = React.useState("");
  const [dayFields] = React.useState(() => load(SK_DAY_FIELDS, []));
  const [supps] = React.useState(() => load(SK_SUPPLEMENTS, []));
  const [habs] = React.useState(() => load(SK_HABITS, []));
  function make() {
    setText(buildReport(allData, dayFields, supps, habs));
    setMsg("");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMsg("✓ Скопировано");
    } catch {
      setMsg("Выделите текст и скопируйте вручную");
    }
  }
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({
          text
        });
      } else {
        await copy();
      }
    } catch {}
  }
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "#e2ddd6",
      fontWeight: 600,
      marginBottom: 4
    }
  }, "Отчёт для разработчика"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 10,
      lineHeight: 1.5
    }
  }, "Короткая сводка: сколько дней вы заполняли, в какое время суток и какие поля. Значений (сон, настроение и т. п.) и заметок в ней нет. Вы видите текст целиком до отправки и сами решаете, пересылать ли его."), /*#__PURE__*/React.createElement("button", {
    onClick: make,
    style: S.saveBtn
  }, "Сформировать отчёт"), text && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("textarea", {
    readOnly: true,
    value: text,
    style: {
      ...S.input,
      minHeight: 220,
      marginTop: 10,
      fontSize: 11,
      lineHeight: 1.5,
      resize: "none"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: copy,
    style: {
      ...S.saveBtn,
      flex: 1,
      padding: "9px 0",
      fontSize: 12
    }
  }, "Копировать"), /*#__PURE__*/React.createElement("button", {
    onClick: share,
    style: {
      ...S.saveBtn,
      flex: 1,
      padding: "9px 0",
      fontSize: 12
    }
  }, "Отправить…")), msg && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4ade80",
      marginTop: 6
    }
  }, msg))), /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "#e2ddd6",
      fontWeight: 600,
      marginBottom: 4
    }
  }, "О приложении"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#6b7280",
      lineHeight: 1.6
    }
  }, "Версия ", APP_VERSION, ". Все записи хранятся только на этом телефоне, в браузере. Если очистить данные браузера или удалить приложение, записи пропадут, поэтому периодически делайте резервную копию (вкладка «Данные»).")));
}
function SurveyMode({
  day,
  set,
  dayFields,
  supplements,
  habits,
  dayKey,
  onClose
}) {
  const core = (dayFields || []).filter(f => !f.archivedAt && f.core);
  const fields = core.length ? core : (dayFields || []).filter(f => !f.archivedAt);
  const supps = getEffectiveHabits(supplements, habits).filter(h => h.isSupplement && !isHabitLocked(h, dayKey));
  const steps = [...fields.map(f => ({
    kind: "field",
    field: f
  })), ...(supps.length ? [{
    kind: "supps"
  }] : []), {
    kind: "done"
  }];
  const [i, setI] = React.useState(0);
  const step = steps[i];
  const total = steps.length - 1;
  function commitSupps() {
    if (!supps.length) return;
    const hb = {
      ...(day.habits || {})
    };
    supps.forEach(h => {
      if (hb[h.id] === undefined) hb[h.id] = true;
    });
    set({
      habits: hb
    });
  }
  function next() {
    if (step.kind === "supps") commitSupps();
    setI(x => Math.min(steps.length - 1, x + 1));
  }
  function back() {
    setI(x => Math.max(0, x - 1));
  }
  function finish() {
    set({
      closedAsUsual: day.closedAsUsual || false,
      surveyAt: new Date().toISOString()
    });
    onClose();
  }
  const navBtn = {
    flex: 1,
    padding: "12px 0",
    borderRadius: 8,
    fontSize: 14,
    cursor: "pointer"
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "16px 14px 0"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: "#4b5563"
    }
  }, step.kind === "done" ? "Готово" : "Вопрос " + (i + 1) + " из " + total), /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    style: {
      background: "none",
      border: "none",
      color: "#6b7280",
      fontSize: 12,
      cursor: "pointer"
    }
  }, "✕ Выйти")), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 3,
      background: "#1e1e28",
      borderRadius: 2,
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: "100%",
      width: (step.kind === "done" ? 100 : Math.round(i / total * 100)) + "%",
      background: "#4ade80",
      borderRadius: 2,
      transition: "width 0.2s"
    }
  })), step.kind === "field" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(DayFieldInput, {
    field: step.field,
    value: day[step.field.id],
    onChange: v => set({
      [step.field.id]: v
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      marginTop: 6
    }
  }, i > 0 && /*#__PURE__*/React.createElement("button", {
    onClick: back,
    style: {
      ...navBtn,
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      color: "#9ca3af"
    }
  }, "← Назад"), /*#__PURE__*/React.createElement("button", {
    onClick: next,
    style: {
      ...navBtn,
      background: "#052e16",
      border: "1px solid #166534",
      color: "#4ade80"
    }
  }, "Далее →")), /*#__PURE__*/React.createElement("button", {
    onClick: next,
    style: {
      width: "100%",
      marginTop: 10,
      background: "none",
      border: "none",
      color: "#4b5563",
      fontSize: 12,
      cursor: "pointer"
    }
  }, "Пропустить вопрос")), step.kind === "supps" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Добавки"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "#9ca3af",
      marginBottom: 10
    }
  }, "Всё принято по плану? Нажмите только на ту, которую пропустили."), supps.map(h => {
    const done = day.habits?.[h.id] !== false;
    return /*#__PURE__*/React.createElement("button", {
      key: h.id,
      onClick: () => set({
        habits: {
          ...day.habits,
          [h.id]: !done
        }
      }),
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        marginBottom: 6,
        padding: "11px 12px",
        borderRadius: 8,
        cursor: "pointer",
        textAlign: "left",
        fontSize: 14,
        background: done ? "#052e16" : "#1a0000",
        border: `1px solid ${done ? "#166534" : "#991b1b"}`,
        color: done ? "#4ade80" : "#f87171"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 18
      }
    }, h.icon), /*#__PURE__*/React.createElement("span", {
      style: {
        flex: 1
      }
    }, h.label), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 18
      }
    }, done ? "✓" : "✕"));
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: back,
    style: {
      ...navBtn,
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      color: "#9ca3af"
    }
  }, "← Назад"), /*#__PURE__*/React.createElement("button", {
    onClick: next,
    style: {
      ...navBtn,
      background: "#052e16",
      border: "1px solid #166534",
      color: "#4ade80"
    }
  }, "Далее →"))), step.kind === "done" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      ...S.card,
      textAlign: "center",
      padding: "26px 16px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 34,
      marginBottom: 8
    }
  }, "✓"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      color: "#e2ddd6",
      marginBottom: 4
    }
  }, "День записан"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563"
    }
  }, "Заметку и остальные поля можно дополнить на экране дня.")), /*#__PURE__*/React.createElement("button", {
    onClick: finish,
    style: S.saveBtn
  }, "Закрыть опрос")));
}
function Onboarding({
  onFinish
}) {
  const [step, setStep] = React.useState(0);
  const [chosen, setChosen] = React.useState(() => FIELD_PRESETS.filter(f => f.on).map(f => f.id));
  const [supps, setSupps] = React.useState([]);
  const [sName, setSName] = React.useState("");
  const [sAmount, setSAmount] = React.useState("");
  const [sUnit, setSUnit] = React.useState("мг");
  const [sQty, setSQty] = React.useState(1);
  const [sWhen, setSWhen] = React.useState([]);
  const [sMeal, setSMeal] = React.useState("");
  const [sMore, setSMore] = React.useState(false);
  const [sOpen, setSOpen] = React.useState(false);
  const [hOpen, setHOpen] = React.useState(false);
  const [habs, setHabs] = React.useState([]);
  const [hName, setHName] = React.useState("");
  const [hour, setHour] = React.useState(22);
  const [minute, setMinute] = React.useState(0);
  const [title, setTitle] = React.useState("Заполнить трекер");
  const last = 5;
  const units = getDoseUnits(sUnit);
  function toggleField(id) {
    setChosen(c => c.includes(id) ? c.filter(x => x !== id) : [...c, id]);
  }
  function addSupp() {
    if (!sName.trim()) return;
    setSupps(a => [...a, {
      name: sName.trim(),
      amount: sAmount,
      unit: sUnit,
      qty: sQty,
      when: sWhen,
      meal: sMeal
    }]);
    setSName("");
    setSAmount("");
    setSQty(1);
    setSWhen([]);
    setSMeal("");
    setSMore(false);
    setSOpen(false);
  }
  function toggleWhen(w) {
    setSWhen(a => a.includes(w) ? a.filter(x => x !== w) : [...a, w]);
  }
  function addHabit(name) {
    const n = (name || hName).trim();
    if (!n || habs.includes(n)) return;
    setHabs(a => [...a, n]);
    setHName("");
    setHOpen(false);
  }
  function finish() {
    const today = todayKey();
    const fields = FIELD_PRESETS.filter(f => chosen.includes(f.id)).map(f => ({
      id: f.id,
      label: f.label,
      type: f.type,
      icon: f.icon,
      archivedAt: null,
      options: [],
      core: true,
      ...(f.unit ? {
        unit: f.unit
      } : {})
    }));
    const suppList = supps.map((s, i) => ({
      id: "supp_" + Date.now() + "_" + i,
      label: s.name,
      icon: "💊",
      versions: [{
        from: today,
        until: null,
        mode: "simple",
        brand: "",
        form: "",
        amount: s.amount === "" ? "" : parseFloat(s.amount),
        unit: s.unit,
        ingredients: [],
        perIntake: s.qty,
        when: s.when
      }]
    }));
    const habitList = habs.map((n, i) => ({
      id: "habit_" + Date.now() + "_" + i,
      label: n,
      icon: HABIT_PRESET_ICONS[n] || "🔹",
      archivedAt: null
    }));
    const suppText = (x, per) => x.name + (x.amount !== "" ? " " + x.amount + " " + x.unit : "") + (per ? " × " + per : "") + (x.meal ? " · " + x.meal : "");
    const sched = INTAKE_SLOTS.map(slot => ({
      id: newSectionId(),
      title: slot,
      rows: supps.filter(x => x.when.includes(slot)).map(x => ({
        id: newRowId(),
        time: "",
        text: suppText(x, x.when.length > 1 && x.qty % x.when.length === 0 ? x.qty / x.when.length : x.when.length > 1 ? x.qty + " в день" : x.qty)
      }))
    })).filter(sec => sec.rows.length);
    const noTime = supps.filter(x => !x.when.length);
    if (noTime.length) sched.push({
      id: newSectionId(),
      title: "Добавки",
      rows: noTime.map(x => ({
        id: newRowId(),
        time: "",
        text: suppText(x, x.qty + " в день")
      }))
    });
    if (sched.length) save(SK_SCHEDULE, sched);
    save(SK_DAY_FIELDS, fields);
    save(SK_SUPPLEMENTS, suppList);
    save(SK_HABITS, habitList);
    save(SK_PREFS, {
      assumeTaken: true,
      defaultsFrom: today
    });
    save(SK_ONBOARDED, true);
    onFinish({
      fields,
      suppList,
      habitList
    });
  }
  const btnNext = {
    flex: 1,
    padding: "13px 0",
    borderRadius: 8,
    background: "#052e16",
    border: "1px solid #166534",
    color: "#4ade80",
    fontSize: 14,
    cursor: "pointer"
  };
  const bigAdd = {
    width: "100%",
    padding: "14px 0",
    borderRadius: 10,
    background: "#0d0d12",
    border: "1px dashed #166534",
    color: "#4ade80",
    fontSize: 14,
    cursor: "pointer"
  };
  const fl = {
    fontSize: 10,
    color: "#6b7280",
    display: "block",
    marginBottom: 4
  };
  const btnBack = {
    flex: 1,
    padding: "13px 0",
    borderRadius: 8,
    background: "#0d0d12",
    border: "1px solid #1e1e28",
    color: "#9ca3af",
    fontSize: 14,
    cursor: "pointer"
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      ...S.app,
      paddingBottom: 30
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "22px 14px 0"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...S.title,
      marginBottom: 0
    }
  }, "НАСТРОЙКА"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      alignSelf: "center"
    }
  }, step === 0 ? "" : "Шаг " + step + " из " + last)), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 3,
      background: "#1e1e28",
      borderRadius: 2,
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: "100%",
      width: Math.round(step / last * 100) + "%",
      background: "#4ade80",
      borderRadius: 2,
      transition: "width 0.2s"
    }
  })), step === 0 && /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 16,
      color: "#e2ddd6",
      fontWeight: 600,
      marginBottom: 8
    }
  }, "Добро пожаловать"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "#9ca3af",
      lineHeight: 1.6,
      marginBottom: 10
    }
  }, "Это личный трекер самочувствия: сон, настроение, добавки и привычки. Настройка займёт около минуты, всё можно поменять позже в ⚙️ Настройках."), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "#6b7280",
      lineHeight: 1.6
    }
  }, "Ваши записи хранятся только на этом телефоне и никуда не отправляются. Периодически делайте резервную копию во вкладке «Данные».")), step === 1 && /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Что записывать каждый день"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 10
    }
  }, "Лучше начать с малого: 2–3 пункта, которые вы реально заполните за 20 секунд."), FIELD_PRESETS.map(f => {
    const on = chosen.includes(f.id);
    return /*#__PURE__*/React.createElement("button", {
      key: f.id,
      onClick: () => toggleField(f.id),
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        marginBottom: 6,
        padding: "11px 12px",
        borderRadius: 8,
        cursor: "pointer",
        textAlign: "left",
        fontSize: 14,
        background: on ? "#052e16" : "#0d0d12",
        border: `1px solid ${on ? "#166534" : "#1e1e28"}`,
        color: on ? "#4ade80" : "#6b7280"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 18
      }
    }, f.icon), /*#__PURE__*/React.createElement("span", {
      style: {
        flex: 1
      }
    }, f.label), /*#__PURE__*/React.createElement("span", null, on ? "✓" : "○"));
  })), step === 2 && /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Добавки"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 10
    }
  }, "Что принимаете регулярно? Отмечать каждый день не придётся: трекер считает, что вы принимаете по плану, а вы нажимаете только на пропуски. Можно пропустить этот шаг."), supps.map((s, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      marginBottom: 6,
      padding: "9px 12px",
      borderRadius: 8,
      background: "#0d0d12",
      border: "1px solid #1e1e28"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontSize: 13,
      color: "#e2ddd6"
    }
  }, "💊 ", s.name, s.amount !== "" ? " · " + s.amount + " " + s.unit : "", " × " + s.qty + " в день", s.when.length ? " · " + s.when.join(", ").toLowerCase() : "", s.meal ? " · " + s.meal : ""), /*#__PURE__*/React.createElement("button", {
    onClick: () => setSupps(a => a.filter((_, j) => j !== i)),
    style: {
      ...arrowBtn,
      color: "#f87171",
      border: "1px solid #991b1b",
      background: "#1a0000",
      fontSize: 11
    }
  }, "✕"))), !sOpen ? /*#__PURE__*/React.createElement("button", {
    onClick: () => setSOpen(true),
    style: bigAdd
  }, "＋ Добавить препарат или добавку") : /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 12,
      borderRadius: 10,
      background: "#0d0d12",
      border: "1px solid #166534"
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: fl
  }, "Название"), /*#__PURE__*/React.createElement("input", {
    value: sName,
    onChange: e => setSName(e.target.value),
    placeholder: "Например: Магний",
    style: {
      ...S.input,
      marginBottom: 10
    }
  }), /*#__PURE__*/React.createElement("label", {
    style: fl
  }, "Сколько капсул или таблеток в день"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setSQty(q => Math.max(1, q - 1)),
    style: {
      ...arrowBtn,
      height: 38,
      width: 44,
      fontSize: 18
    }
  }, "−"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 18,
      color: "#e2ddd6",
      minWidth: 24,
      textAlign: "center"
    }
  }, sQty), /*#__PURE__*/React.createElement("button", {
    onClick: () => setSQty(q => Math.min(20, q + 1)),
    style: {
      ...arrowBtn,
      height: 38,
      width: 44,
      fontSize: 18
    }
  }, "+")), /*#__PURE__*/React.createElement("button", {
    onClick: () => setSMore(m => !m),
    style: {
      width: "100%",
      textAlign: "left",
      padding: "10px 0",
      background: "none",
      border: "none",
      borderTop: "1px solid #1e1e28",
      color: "#9ca3af",
      fontSize: 13,
      cursor: "pointer",
      marginBottom: sMore ? 8 : 12
    }
  }, sMore ? "▾" : "▸", " Подробнее (необязательно)"), sMore && /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 10
    }
  }, "Можно заполнить позже: Настройки → Добавки и вкладка «График»."), /*#__PURE__*/React.createElement("label", {
    style: fl
  }, "Доза в одной капсуле или таблетке"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 90px",
      gap: 8,
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("input", {
    type: "number",
    step: "0.1",
    value: sAmount,
    onChange: e => setSAmount(e.target.value),
    placeholder: "Доза",
    style: S.input
  }), /*#__PURE__*/React.createElement("select", {
    value: sUnit,
    onChange: e => setSUnit(e.target.value),
    style: {
      ...S.input,
      padding: "10px 6px"
    }
  }, units.map(u => /*#__PURE__*/React.createElement("option", {
    key: u,
    value: u
  }, u)))), /*#__PURE__*/React.createElement("label", {
    style: fl
  }, "Когда принимаете (можно несколько)"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 6,
      marginBottom: 10
    }
  }, INTAKE_SLOTS.map(w => {
    const on = sWhen.includes(w);
    return /*#__PURE__*/React.createElement("button", {
      key: w,
      onClick: () => toggleWhen(w),
      style: {
        padding: "8px 12px",
        borderRadius: 8,
        fontSize: 13,
        cursor: "pointer",
        background: on ? "#052e16" : "#13131a",
        border: `1px solid ${on ? "#166534" : "#1e1e28"}`,
        color: on ? "#4ade80" : "#9ca3af"
      }
    }, w);
  })), /*#__PURE__*/React.createElement("label", {
    style: fl
  }, "Относительно еды"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 6
    }
  }, ["натощак", "до еды", "во время еды", "после еды"].map(m => {
    const on = sMeal === m;
    return /*#__PURE__*/React.createElement("button", {
      key: m,
      onClick: () => setSMeal(on ? "" : m),
      style: {
        padding: "8px 12px",
        borderRadius: 8,
        fontSize: 13,
        cursor: "pointer",
        background: on ? "#052e16" : "#13131a",
        border: `1px solid ${on ? "#166534" : "#1e1e28"}`,
        color: on ? "#4ade80" : "#9ca3af"
      }
    }, m);
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setSOpen(false),
    style: {
      ...btnBack,
      padding: "11px 0"
    }
  }, "Отмена"), /*#__PURE__*/React.createElement("button", {
    onClick: addSupp,
    disabled: !sName.trim(),
    style: {
      ...btnNext,
      padding: "11px 0",
      opacity: sName.trim() ? 1 : 0.4
    }
  }, "Добавить")))), step === 3 && /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Привычки"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 10
    }
  }, "Что хотите отмечать галочкой? Выберите из примеров или впишите своё. Можно пропустить."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 6,
      marginBottom: 10
    }
  }, HABIT_PRESETS.map(h => /*#__PURE__*/React.createElement("button", {
    key: h,
    onClick: () => addHabit(h),
    disabled: habs.includes(h),
    style: {
      padding: "7px 10px",
      borderRadius: 8,
      fontSize: 12,
      cursor: "pointer",
      background: "#0d0d12",
      border: "1px solid #1e1e28",
      color: habs.includes(h) ? "#374151" : "#9ca3af"
    }
  }, "+ ", h))), habs.map((h, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      marginBottom: 6,
      padding: "9px 12px",
      borderRadius: 8,
      background: "#052e16",
      border: "1px solid #166534"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontSize: 13,
      color: "#4ade80"
    }
  }, "✅ ", h), /*#__PURE__*/React.createElement("button", {
    onClick: () => setHabs(a => a.filter((_, j) => j !== i)),
    style: {
      ...arrowBtn,
      color: "#f87171",
      border: "1px solid #991b1b",
      background: "#1a0000",
      fontSize: 11
    }
  }, "✕"))), !hOpen ? /*#__PURE__*/React.createElement("button", {
    onClick: () => setHOpen(true),
    style: bigAdd
  }, "＋ Добавить свою привычку") : /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 12,
      borderRadius: 10,
      background: "#0d0d12",
      border: "1px solid #166534"
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: hName,
    onChange: e => setHName(e.target.value),
    placeholder: "Например: Без сахара",
    style: {
      ...S.input,
      marginBottom: 10
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setHOpen(false),
    style: {
      ...btnBack,
      padding: "11px 0"
    }
  }, "Отмена"), /*#__PURE__*/React.createElement("button", {
    onClick: () => addHabit(),
    disabled: !hName.trim(),
    style: {
      ...btnNext,
      padding: "11px 0",
      opacity: hName.trim() ? 1 : 0.4
    }
  }, "Добавить")))), step === 4 && /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Напоминание"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 10
    }
  }, "Главная причина, почему бросают трекеры: забывают. Поставьте ежедневное напоминание, это 10 секунд. Можно пропустить и сделать позже в Настройках."), /*#__PURE__*/React.createElement(ReminderBlock, {
    hour: hour,
    setHour: setHour,
    minute: minute,
    setMinute: setMinute,
    title: title,
    setTitle: setTitle,
    onDownload: () => downloadIcs(hour, minute, title || "Заполнить трекер")
  })), step === 5 && /*#__PURE__*/React.createElement("div", {
    style: {
      ...S.card,
      textAlign: "center",
      padding: "26px 16px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 34,
      marginBottom: 8
    }
  }, "✓"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      color: "#e2ddd6",
      marginBottom: 6
    }
  }, "Всё готово"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "#6b7280",
      lineHeight: 1.6
    }
  }, "Выбрано полей: ", chosen.length, " · добавок: ", supps.length, " · привычек: ", habs.length, ".", /*#__PURE__*/React.createElement("br", null), "Каждый вечер: нажмите «Заполнить все» или пройдите опрос по шагам на экране «Сегодня».")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      marginTop: 6
    }
  }, step > 0 && /*#__PURE__*/React.createElement("button", {
    onClick: () => setStep(s => s - 1),
    style: btnBack
  }, "← Назад"), step < last ? /*#__PURE__*/React.createElement("button", {
    onClick: () => setStep(s => s + 1),
    style: btnNext
  }, step === 0 ? "Начать →" : step === 2 && supps.length === 0 || step === 3 && habs.length === 0 || step === 4 ? "Пропустить / далее →" : "Далее →") : /*#__PURE__*/React.createElement("button", {
    onClick: finish,
    style: btnNext
  }, "Открыть трекер"))));
}

// ═══ КАТАЛОГИ: единицы дозировки и показатели анализов ═══
const UNIT_GROUPS = [{
  title: "Масса",
  units: ["мг", "г", "мкг", "кг"]
}, {
  title: "Объём",
  units: ["мл", "л"]
}, {
  title: "Активность",
  units: ["МЕ", "КОЕ", "млрд КОЕ", "ЕД"]
}, {
  title: "Форма",
  units: ["капс.", "табл.", "капли", "порция", "мерная ложка", "пакетик", "пастилка", "ампула"]
}, {
  title: "Прочее",
  units: ["%"]
}];
const LAB_UNITS = ["нмоль/л", "пмоль/л", "мкмоль/л", "ммоль/л", "ммоль/моль", "мМЕ/л", "мМЕ/мл", "мкМЕ/мл", "МЕ/л", "Ед/л", "мкЕд/мл", "нг/мл", "нг/дл", "пг/мл", "мкг/л", "мкг/дл", "мг/дл", "мг/л", "г/л", "г/дл", "%", "×10⁹/л", "×10¹²/л", "мм/ч", "фл", "пг"];
const ANALYSIS_CATALOG = [{
  group: "Витамины и минералы",
  items: [["Витамин D (25-OH)", ["нг/мл", "нмоль/л"]], ["Витамин B12", ["пг/мл", "пмоль/л"]], ["Фолиевая кислота", ["нг/мл", "нмоль/л"]], ["Ферритин", ["нг/мл", "мкг/л", "пмоль/л"]], ["Железо", ["мкмоль/л", "мкг/дл"]], ["Магний", ["ммоль/л", "мг/дл"]], ["Цинк", ["мкмоль/л", "мкг/дл"]], ["Кальций общий", ["ммоль/л", "мг/дл"]], ["Калий", ["ммоль/л"]], ["Натрий", ["ммоль/л"]]]
}, {
  group: "Гормоны",
  items: [["Тестостерон общий", ["нмоль/л", "нг/дл", "нг/мл"]], ["Тестостерон свободный", ["пмоль/л", "пг/мл", "нг/дл"]], ["Пролактин", ["мМЕ/л", "нг/мл"]], ["ГСПГ", ["нмоль/л"]], ["Эстрадиол", ["пмоль/л", "пг/мл"]], ["ЛГ", ["МЕ/л", "мМЕ/мл"]], ["ФСГ", ["МЕ/л", "мМЕ/мл"]], ["Кортизол", ["нмоль/л", "мкг/дл"]], ["ТТГ", ["мкМЕ/мл", "мМЕ/л"]], ["Т4 свободный", ["пмоль/л", "нг/дл"]], ["Т3 свободный", ["пмоль/л", "пг/мл"]], ["Инсулин", ["мкЕд/мл", "пмоль/л"]], ["ДГЭА-S", ["мкмоль/л", "мкг/дл"]], ["ИФР-1", ["нг/мл"]]]
}, {
  group: "Сахар и липиды",
  items: [["Глюкоза", ["ммоль/л", "мг/дл"]], ["HbA1c", ["%", "ммоль/моль"]], ["Холестерин общий", ["ммоль/л", "мг/дл"]], ["ЛПНП", ["ммоль/л", "мг/дл"]], ["ЛПВП", ["ммоль/л", "мг/дл"]], ["Триглицериды", ["ммоль/л", "мг/дл"]]]
}, {
  group: "Печень и почки",
  items: [["АЛТ", ["Ед/л"]], ["АСТ", ["Ед/л"]], ["ГГТ", ["Ед/л"]], ["Билирубин общий", ["мкмоль/л", "мг/дл"]], ["Креатинин", ["мкмоль/л", "мг/дл"]], ["Мочевина", ["ммоль/л", "мг/дл"]], ["Мочевая кислота", ["мкмоль/л", "мг/дл"]]]
}, {
  group: "Кровь и воспаление",
  items: [["СРБ", ["мг/л", "мг/дл"]], ["Гомоцистеин", ["мкмоль/л"]], ["Гемоглобин", ["г/л", "г/дл"]], ["Эритроциты", ["×10¹²/л"]], ["Лейкоциты", ["×10⁹/л"]], ["Тромбоциты", ["×10⁹/л"]], ["СОЭ", ["мм/ч"]]]
}];
function MiscSettings() {
  const catalogUnits = UNIT_GROUPS.flatMap(g => g.units);
  const [units, setUnits] = React.useState(() => {
    const u = load(SK_UNITS, null);
    return Array.isArray(u) && u.length ? u : DEFAULT_UNITS;
  });
  const [newUnit, setNewUnit] = React.useState("");
  function persist(next) {
    setUnits(next);
    save(SK_UNITS, next);
  }
  function toggle(u) {
    if (units.includes(u)) {
      if (units.length <= 1) return;
      persist(units.filter(x => x !== u));
    } else persist([...units, u]);
  }
  function addCustom() {
    const u = newUnit.trim();
    if (!u || units.includes(u)) return;
    persist([...units, u]);
    setNewUnit("");
  }
  const custom = units.filter(u => !catalogUnits.includes(u));
  const chip = (u, on, onClick) => /*#__PURE__*/React.createElement("button", {
    key: u,
    onClick: onClick,
    style: {
      padding: "7px 11px",
      borderRadius: 8,
      fontSize: 13,
      cursor: "pointer",
      background: on ? "#052e16" : "#0d0d12",
      border: `1px solid ${on ? "#166534" : "#1e1e28"}`,
      color: on ? "#4ade80" : "#6b7280"
    }
  }, on ? "✓ " : "", u);
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "#e2ddd6",
      fontWeight: 600,
      marginBottom: 4
    }
  }, "Единицы дозировки"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      marginBottom: 12
    }
  }, "Отметьте единицы, которые хотите видеть в списках у добавок. Единица, уже используемая в добавке, остаётся у неё в любом случае."), UNIT_GROUPS.map(g => /*#__PURE__*/React.createElement("div", {
    key: g.title,
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, g.title), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 6
    }
  }, g.units.map(u => chip(u, units.includes(u), () => toggle(u)))))), custom.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Свои"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 6
    }
  }, custom.map(u => chip(u, true, () => toggle(u))))), /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Своя единица"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: newUnit,
    onChange: e => setNewUnit(e.target.value),
    placeholder: "Если нужной нет в списке",
    style: {
      ...S.input,
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("button", {
    onClick: addCustom,
    disabled: !newUnit.trim(),
    style: {
      ...arrowBtn,
      fontSize: 13,
      padding: "0 14px",
      opacity: newUnit.trim() ? 1 : 0.4
    }
  }, "Добавить")), /*#__PURE__*/React.createElement("button", {
    onClick: () => persist(DEFAULT_UNITS),
    style: {
      marginTop: 10,
      background: "none",
      border: "none",
      color: "#6b7280",
      fontSize: 11,
      cursor: "pointer",
      padding: 0
    }
  }, "Сбросить выбор")));
}
function AnalysesTab() {
  const todayStr = todayKey();
  const [fields, setFields] = React.useState(() => load(SK_ANALYSIS_FIELDS, []));
  const [analyses, setAnalyses] = React.useState(() => load(SK_ANALYSES, []));
  const [form, setForm] = React.useState({
    date: todayStr
  });
  const [adding, setAdding] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [custom, setCustom] = React.useState({
    label: "",
    unit: "",
    target: ""
  });
  const [showCustom, setShowCustom] = React.useState(false);
  const [msg, setMsg] = React.useState("");
  function persistFields(n) {
    setFields(n);
    save(SK_ANALYSIS_FIELDS, n);
  }
  function persistAnalyses(n) {
    setAnalyses(n);
    save(SK_ANALYSES, n);
  }
  function addFromCatalog(label, units) {
    if (fields.some(f => f.label === label)) return;
    persistFields([...fields, {
      key: "a_" + Date.now(),
      label,
      unit: units[0],
      target: "",
      baseline: null,
      higher: null
    }]);
    setAdding(false);
    setQ("");
  }
  function addCustom() {
    const label = custom.label.trim();
    if (!label) return;
    persistFields([...fields, {
      key: "a_" + Date.now(),
      label,
      unit: custom.unit.trim(),
      target: custom.target.trim(),
      baseline: null,
      higher: null
    }]);
    setCustom({
      label: "",
      unit: "",
      target: ""
    });
    setShowCustom(false);
    setAdding(false);
  }
  function removeField(key) {
    persistFields(fields.filter(f => f.key !== key));
  }
  function unitOptions(f) {
    const cat = ANALYSIS_CATALOG.flatMap(g => g.items).find(it => it[0] === f.label);
    const own = cat ? cat[1] : [];
    const rest = LAB_UNITS.filter(u => !own.includes(u));
    if (f.unit && !own.includes(f.unit) && !rest.includes(f.unit)) rest.unshift(f.unit);
    return {
      own,
      rest
    };
  }
  function changeUnit(f, newU) {
    if (newU === f.unit) return;
    // старые записи без своей единицы запоминают прежнюю
    const upd = analyses.map(a => a[f.key] !== undefined && a[f.key] !== "" && !(a.units && a.units[f.key]) ? {
      ...a,
      units: {
        ...(a.units || {}),
        [f.key]: f.unit
      }
    } : a);
    persistAnalyses(upd);
    persistFields(fields.map(x => x.key === f.key ? {
      ...x,
      unit: newU
    } : x));
  }
  function updateTarget(f, v) {
    persistFields(fields.map(x => x.key === f.key ? {
      ...x,
      target: v
    } : x));
  }
  function saveRecord() {
    const rec = {
      date: form.date,
      units: {}
    };
    let n = 0;
    fields.forEach(f => {
      const v = form[f.key];
      if (v !== undefined && v !== "") {
        rec[f.key] = v;
        rec.units[f.key] = f.unit;
        n++;
      }
    });
    if (!n) {
      setMsg("Введите хотя бы одно значение");
      return;
    }
    persistAnalyses([...analyses, rec]);
    setForm({
      date: todayStr
    });
    setMsg("✓ Сохранено");
  }
  function lastFor(f) {
    for (let i = analyses.length - 1; i >= 0; i--) {
      const a = analyses[i];
      if (a[f.key] !== undefined && a[f.key] !== "") return a;
    }
    return null;
  }
  const ql = q.trim().toLowerCase();
  const filtered = ANALYSIS_CATALOG.map(g => ({
    group: g.group,
    items: g.items.filter(it => !ql || it[0].toLowerCase().includes(ql))
  })).filter(g => g.items.length);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Мои показатели"), fields.length === 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "#6b7280",
      marginBottom: 10
    }
  }, "Выберите показатели, которые хотите отслеживать, из списка или добавьте свой."), fields.map(f => {
    const {
      own,
      rest
    } = unitOptions(f);
    const last = lastFor(f);
    return /*#__PURE__*/React.createElement("div", {
      key: f.key,
      style: {
        marginBottom: 8,
        padding: "10px 12px",
        borderRadius: 8,
        background: "#0d0d12",
        border: "1px solid #1e1e28"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        marginBottom: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        flex: 1,
        fontSize: 14,
        color: "#e2ddd6"
      }
    }, f.label), last && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: "#9ca3af"
      }
    }, last[f.key], " ", last.units && last.units[f.key] || f.unit), /*#__PURE__*/React.createElement("button", {
      onClick: () => removeField(f.key),
      style: {
        ...arrowBtn,
        color: "#f87171",
        border: "1px solid #991b1b",
        background: "#1a0000",
        fontSize: 11
      }
    }, "✕")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
      style: {
        fontSize: 10,
        color: "#4b5563",
        display: "block",
        marginBottom: 3
      }
    }, "Единица"), /*#__PURE__*/React.createElement("select", {
      value: f.unit,
      onChange: e => changeUnit(f, e.target.value),
      style: {
        ...S.input,
        padding: "9px 6px"
      }
    }, own.length > 0 && /*#__PURE__*/React.createElement("optgroup", {
      label: "Для этого показателя"
    }, own.map(u => /*#__PURE__*/React.createElement("option", {
      key: u,
      value: u
    }, u))), /*#__PURE__*/React.createElement("optgroup", {
      label: own.length ? "Другие единицы" : "Единицы"
    }, rest.map(u => /*#__PURE__*/React.createElement("option", {
      key: u,
      value: u
    }, u))))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
      style: {
        fontSize: 10,
        color: "#4b5563",
        display: "block",
        marginBottom: 3
      }
    }, "Цель (необяз.)"), /*#__PURE__*/React.createElement("input", {
      value: f.target || "",
      onChange: e => updateTarget(f, e.target.value),
      placeholder: "Например: 30–50",
      style: S.input
    }))));
  }), !adding ? /*#__PURE__*/React.createElement("button", {
    onClick: () => setAdding(true),
    style: {
      width: "100%",
      padding: "13px 0",
      borderRadius: 10,
      background: "#0d0d12",
      border: "1px dashed #166534",
      color: "#4ade80",
      fontSize: 14,
      cursor: "pointer"
    }
  }, "＋ Добавить показатель") : /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 12,
      borderRadius: 10,
      background: "#0d0d12",
      border: "1px solid #166534"
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: q,
    onChange: e => setQ(e.target.value),
    placeholder: "Поиск: например, ферритин",
    style: {
      ...S.input,
      marginBottom: 10
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      maxHeight: 260,
      overflowY: "auto",
      marginBottom: 10
    }
  }, filtered.map(g => /*#__PURE__*/React.createElement("div", {
    key: g.group,
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, g.group), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 6
    }
  }, g.items.map(([label, units]) => {
    const has = fields.some(f => f.label === label);
    return /*#__PURE__*/React.createElement("button", {
      key: label,
      onClick: () => addFromCatalog(label, units),
      disabled: has,
      style: {
        padding: "7px 10px",
        borderRadius: 8,
        fontSize: 12,
        cursor: has ? "default" : "pointer",
        background: "#13131a",
        border: "1px solid #1e1e28",
        color: has ? "#374151" : "#9ca3af"
      }
    }, has ? "✓ " : "+ ", label);
  })))), filtered.length === 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "#6b7280"
    }
  }, "Ничего не найдено. Добавьте свой показатель ниже.")), !showCustom ? /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowCustom(true),
    style: {
      width: "100%",
      padding: "10px 0",
      borderRadius: 8,
      background: "none",
      border: "1px solid #1e1e28",
      color: "#9ca3af",
      fontSize: 13,
      cursor: "pointer",
      marginBottom: 8
    }
  }, "Свой показатель") : /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: custom.label,
    onChange: e => setCustom(x => ({
      ...x,
      label: e.target.value
    })),
    placeholder: "Название показателя",
    style: {
      ...S.input,
      marginBottom: 8
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: custom.unit,
    onChange: e => setCustom(x => ({
      ...x,
      unit: e.target.value
    })),
    placeholder: "Единица",
    style: S.input
  }), /*#__PURE__*/React.createElement("input", {
    value: custom.target,
    onChange: e => setCustom(x => ({
      ...x,
      target: e.target.value
    })),
    placeholder: "Цель (необяз.)",
    style: S.input
  })), /*#__PURE__*/React.createElement("button", {
    onClick: addCustom,
    disabled: !custom.label.trim(),
    style: {
      ...S.saveBtn,
      opacity: custom.label.trim() ? 1 : 0.4
    }
  }, "Добавить свой")), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      setAdding(false);
      setQ("");
      setShowCustom(false);
    },
    style: {
      width: "100%",
      padding: "10px 0",
      borderRadius: 8,
      background: "none",
      border: "none",
      color: "#6b7280",
      fontSize: 13,
      cursor: "pointer"
    }
  }, "Закрыть"))), fields.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "Новые результаты"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 11,
      color: "#4b5563",
      display: "block",
      marginBottom: 4
    }
  }, "Дата"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: form.date,
    onChange: e => setForm(f => ({
      ...f,
      date: e.target.value
    })),
    style: S.input
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8,
      marginBottom: 12
    }
  }, fields.map(f => /*#__PURE__*/React.createElement("div", {
    key: f.key
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 10,
      color: "#4b5563",
      display: "block",
      marginBottom: 3
    }
  }, f.label, f.unit ? " (" + f.unit + ")" : ""), /*#__PURE__*/React.createElement("input", {
    type: "number",
    step: "0.01",
    value: form[f.key] ?? "",
    onChange: e => setForm(x => ({
      ...x,
      [f.key]: e.target.value
    })),
    style: S.input
  })))), /*#__PURE__*/React.createElement("button", {
    onClick: saveRecord,
    style: S.saveBtn
  }, "Сохранить анализы"), msg && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#6b7280",
      marginTop: 8,
      textAlign: "center"
    }
  }, msg)), analyses.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: S.card
  }, /*#__PURE__*/React.createElement("span", {
    style: S.lbl
  }, "История анализов"), analyses.slice().reverse().map((a, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      padding: "10px 0",
      borderBottom: "1px solid #1e1e28"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      color: "#4ade80",
      fontSize: 12,
      marginBottom: 6
    }
  }, a.date), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 5
    }
  }, fields.filter(f => a[f.key] !== undefined && a[f.key] !== "").map(f => /*#__PURE__*/React.createElement("span", {
    key: f.key,
    style: {
      background: "#1e1e28",
      borderRadius: 6,
      padding: "3px 8px",
      fontSize: 11,
      color: "#9ca3af"
    }
  }, f.label, ": ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#e2ddd6"
    }
  }, a[f.key], " ", a.units && a.units[f.key] || f.unit))))))));
}
function App() {
  const [tab, setTab] = React.useState(0);
  const [showSettings, setShowSettings] = React.useState(false);
  const [data, setData] = React.useState(() => load(SK_DAYS, {}));
  const [supplements, setSupplements] = React.useState(() => load(SK_SUPPLEMENTS, defaultSupplements()));
  const [habits, setHabits] = React.useState(() => load(SK_HABITS, defaultHabits()));
  const [dayFields, setDayFields] = React.useState(() => load(SK_DAY_FIELDS, defaultDayFields()));
  const [onboarded, setOnboarded] = React.useState(() => load(SK_ONBOARDED, false));
  if (!onboarded) {
    return /*#__PURE__*/React.createElement(Onboarding, {
      onFinish: r => {
        setDayFields(r.fields);
        setSupplements(r.suppList);
        setHabits(r.habitList);
        setOnboarded(true);
      }
    });
  }
  const headerTitle = {
    0: "Сегодня",
    1: "График",
    2: "Календарь",
    3: "Статистика",
    4: "Данные",
    6: "Питание"
  }[tab] || "Трекер";
  return /*#__PURE__*/React.createElement("div", {
    style: S.app
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "14px 14px 0"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...S.title,
      marginBottom: 0
    }
  }, showSettings ? "НАСТРОЙКИ" : headerTitle), /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowSettings(s => !s),
    style: {
      padding: "8px 14px",
      borderRadius: 8,
      fontSize: 12,
      cursor: "pointer",
      background: showSettings ? "#052e16" : "#1e1e28",
      border: `1px solid ${showSettings ? "#166534" : "#374151"}`,
      color: showSettings ? "#4ade80" : "#9ca3af"
    }
  }, showSettings ? "✕ Закрыть" : "⚙️ Настройки")), showSettings ? /*#__PURE__*/React.createElement(SettingsTab, {
    supplements: supplements,
    setSupplements: setSupplements,
    habits: habits,
    setHabits: setHabits,
    dayFields: dayFields,
    setDayFields: setDayFields,
    allData: data,
    setAllData: setData
  }) : /*#__PURE__*/React.createElement(React.Fragment, null, tab === 0 && /*#__PURE__*/React.createElement(TodayTab, {
    data: data,
    setData: setData,
    supplements: supplements,
    habits: habits,
    dayFields: dayFields
  }), tab === 1 && /*#__PURE__*/React.createElement(ScheduleTab, null), tab === 2 && /*#__PURE__*/React.createElement(CalendarTab, {
    data: data,
    supplements: supplements,
    habits: habits,
    dayFields: dayFields
  }), tab === 3 && /*#__PURE__*/React.createElement(StatsTab, {
    data: data,
    supplements: supplements,
    habits: habits
  }), tab === 4 && /*#__PURE__*/React.createElement(DataTab, {
    daysData: data,
    setDaysData: setData
  }), tab === 6 && /*#__PURE__*/React.createElement(NutritionTab, null)), /*#__PURE__*/React.createElement("nav", {
    style: S.nav
  }, NAV.map(n => /*#__PURE__*/React.createElement("button", {
    key: n.id,
    onClick: () => {
      setShowSettings(false);
      setTab(n.id);
    },
    style: S.navBtn(!showSettings && tab === n.id)
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 20
    }
  }, n.icon), /*#__PURE__*/React.createElement("span", null, n.label)))));
}
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      error: null
    };
  }
  static getDerivedStateFromError(e) {
    return {
      error: e
    };
  }
  componentDidCatch(e, info) {
    console.error("TRACKER ERROR:", e, info);
  }
  render() {
    if (this.state.error) {
      return /*#__PURE__*/React.createElement("div", {
        style: {
          padding: 20,
          background: "#1a0000",
          minHeight: "100dvh",
          color: "#f87171",
          fontFamily: "monospace"
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          fontSize: 16,
          fontWeight: 700,
          marginBottom: 12,
          color: "#fca5a5"
        }
      }, "⚠ Ошибка в приложении"), /*#__PURE__*/React.createElement("div", {
        style: {
          fontSize: 12,
          marginBottom: 8,
          color: "#fca5a5"
        }
      }, "Скопируй этот текст и отправь разработчику:"), /*#__PURE__*/React.createElement("div", {
        style: {
          background: "#0d0d12",
          borderRadius: 8,
          padding: 12,
          fontSize: 11,
          wordBreak: "break-all",
          lineHeight: 1.6,
          border: "1px solid #991b1b"
        }
      }, String(this.state.error)), /*#__PURE__*/React.createElement("button", {
        onClick: () => this.setState({
          error: null
        }),
        style: {
          marginTop: 16,
          padding: "10px 20px",
          background: "#052e16",
          border: "1px solid #166534",
          borderRadius: 8,
          color: "#4ade80",
          fontSize: 13,
          cursor: "pointer",
          width: "100%"
        }
      }, "Попробовать снова"));
    }
    return this.props.children;
  }
}
ReactDOM.createRoot(document.getElementById("root")).render(/*#__PURE__*/React.createElement(ErrorBoundary, null, /*#__PURE__*/React.createElement(App, null)));
