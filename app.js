/* CatCare - cat vaccination and deworming tracker */

const SUPABASE_URL = "https://xoiksbtxoxrifkgvupqp.supabase.co";
const SUPABASE_KEY = "sb_publishable_UwUNp74KFKUlbqQ7aY0s7Q_toy7kUiD";

const state = {
  email: null,
  pin: null,
  data: null,       // { user, cats }
  currentCatId: null,
  recordKind: null, // kind being added in the record modal
};

/* ================= API ================= */

async function rpc(name, args) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = body && body.message ? body.message : "Something went wrong. Please try again.";
    throw new Error(msg);
  }
  return body;
}

function creds() {
  return { p_email: state.email, p_pin: state.pin };
}

/* ================= Date helpers ================= */

const DAY = 24 * 60 * 60 * 1000;

function today() {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

function parseDate(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(date, days) {
  return new Date(date.getTime() + days * DAY);
}

function diffDays(a, b) {
  return Math.round((a.getTime() - b.getTime()) / DAY);
}

function fmtDate(date) {
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function toInputDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function ageDays(dob) {
  return diffDays(today(), dob);
}

function ageText(dob) {
  const days = ageDays(dob);
  if (days < 0) return "not born yet";
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} old`;
  if (days < 112) {
    const w = Math.floor(days / 7);
    return `${w} week${w === 1 ? "" : "s"} old`;
  }
  if (days < 365) {
    const m = Math.floor(days / 30.44);
    return `${m} month${m === 1 ? "" : "s"} old`;
  }
  const y = Math.floor(days / 365.25);
  const rem = Math.floor((days - y * 365.25) / 30.44);
  return rem > 0 ? `${y} yr ${rem} mo old` : `${y} year${y === 1 ? "" : "s"} old`;
}

/* ================= Care schedule engine =================
   Based on standard WSAVA guidance as followed by vets in India.
   FVRCP: first dose at 6 to 8 weeks, boosters every 3 to 4 weeks
   until 16 weeks of age, booster at 1 year, then yearly.
   Rabies: first dose at 12 weeks or older, booster at 1 year, then yearly.
   Deworming: every 2 weeks from 2 weeks of age until 12 weeks,
   monthly until 6 months, then every 3 months for life. */

const WEEK = 7;
const FVRCP_MIN_AGE = 6 * WEEK;       // 42 days
const FVRCP_KITTEN_CUTOFF = 16 * WEEK; // 112 days
const RABIES_MIN_AGE = 12 * WEEK;      // 84 days
const DEWORM_MIN_AGE = 2 * WEEK;       // 14 days

/* Vaccine and dewormer brands commonly available in India, with
   approximate clinic price ranges. Prices vary a lot by city and clinic. */

const BRANDS = {
  fvrcp: [
    "Nobivac Feline 1-HCP (Tricat)",
    "Megavac Feli",
    "Felocell CVR",
    "Purevax RCP",
    "Fel-O-Vax",
  ],
  rabies: [
    "Nobivac Rabies",
    "Rabisin",
    "Defensor",
    "Raksharab",
  ],
  deworm: [
    "Drontal Cat",
    "Drontal Plus",
    "Kiwof Cat",
    "Milbemax",
    "Praziquantel + Pyrantel (generic)",
  ],
};

const COST = {
  fvrcp: "₹800 to ₹1,500 per dose",
  rabies: "₹400 to ₹800 per dose",
  deworm: "₹80 to ₹250 per tablet",
};

const CONSULT_COST = "₹300 to ₹800";

function recordsOf(cat, kind) {
  return (cat.records || [])
    .filter((r) => r.kind === kind)
    .map((r) => ({ ...r, date: parseDate(r.given_on) }))
    .sort((a, b) => a.date - b.date);
}

/* Minimum gap between two FVRCP doses in the primary series, and the
   minimum gap we leave between two different injections. */
const FVRCP_DOSE_GAP = 21;
const VACCINE_SPACING = 14;
const MIN_AGE = { fvrcp: FVRCP_MIN_AGE, rabies: RABIES_MIN_AGE, deworm: DEWORM_MIN_AGE };

/* The primary FVRCP course is finished only when the cat has had at least
   two doses AND the last one was given at 16 weeks of age or later. This
   is what makes a late-starting adult cat get a second dose 3 weeks later
   instead of jumping straight to a yearly booster. */
function fvrcpSeriesDone(dob, doses) {
  if (doses.length < 2) return false;
  const last = doses[doses.length - 1];
  return diffDays(last.date, dob) >= FVRCP_KITTEN_CUTOFF;
}

/* ================= Catch-up plan =================
   Simulates the whole road ahead from what has already been given.
   Every returned date is today or later - the moment a record is added
   the gaps are recomputed, so a "due date" is never in the past. Each
   event carries `late: true` when its ideal date has already gone by, so
   we can flag it as behind schedule without ever showing a past date.
   Two injections are never planned within VACCINE_SPACING days of each
   other, and deworming is pulled 5 days before the next shot. */

function buildPlanFull(cat) {
  const dob = parseDate(cat.dob);
  const t = today();
  const horizon = addDays(t, 400);
  const events = [];

  const later = (a, b) => (a > b ? a : b);
  // clamp an ideal date to today, remembering whether it was overdue
  const clamp = (ideal) => ({ date: later(ideal, t), late: ideal < t });

  // --- FVRCP: finish the primary course, then the yearly booster
  const sim = recordsOf(cat, "fvrcp").map((d) => ({ date: d.date }));
  let guard = 0;
  while (!fvrcpSeriesDone(dob, sim) && guard++ < 6) {
    const last = sim[sim.length - 1];
    let ideal = last ? addDays(last.date, FVRCP_DOSE_GAP) : addDays(dob, 8 * WEEK);
    ideal = later(ideal, addDays(dob, FVRCP_MIN_AGE));
    // the dose that completes the course cannot land before 16 weeks of age
    if (sim.length >= 1) ideal = later(ideal, addDays(dob, FVRCP_KITTEN_CUTOFF));
    const { date, late } = clamp(ideal);
    events.push({
      kind: "fvrcp", date, late,
      title: sim.length === 0 ? "FVRCP first dose" : `FVRCP dose ${sim.length + 1}`,
      note: "Completes the core course",
    });
    sim.push({ date });
  }
  const lastFvrcp = sim[sim.length - 1];
  if (lastFvrcp) {
    const yearly = addDays(lastFvrcp.date, 365);
    if (yearly <= horizon) events.push({ kind: "fvrcp", date: yearly, late: false, title: "FVRCP yearly booster", note: "Once a year after that" });
  }

  // --- Rabies
  const rabies = recordsOf(cat, "rabies");
  if (rabies.length === 0) {
    const { date, late } = clamp(addDays(dob, RABIES_MIN_AGE));
    events.push({ kind: "rabies", date, late, title: "Rabies first shot", note: "From 12 weeks of age" });
    const boost = addDays(date, 365);
    if (boost <= horizon) events.push({ kind: "rabies", date: boost, late: false, title: "Rabies yearly booster", note: "Once a year after that" });
  } else {
    const { date, late } = clamp(addDays(rabies[rabies.length - 1].date, 365));
    if (date <= horizon) events.push({ kind: "rabies", date, late, title: "Rabies yearly booster", note: "Once a year" });
  }

  // --- Space injections apart so two shots are never given together.
  // A shot given very recently also counts, so a vaccine done today
  // pushes the next different vaccine out by two weeks.
  const givenShots = [...recordsOf(cat, "fvrcp"), ...recordsOf(cat, "rabies")]
    .map((r) => r.date)
    .sort((a, b) => a - b);
  const lastGiven = givenShots.length ? givenShots[givenShots.length - 1] : null;

  const shots = events.filter((e) => e.kind !== "deworm").sort((a, b) => a.date - b.date);
  let prev = lastGiven && diffDays(t, lastGiven) < VACCINE_SPACING ? lastGiven : null;
  for (const shot of shots) {
    if (prev && diffDays(shot.date, prev) < VACCINE_SPACING) {
      shot.date = addDays(prev, VACCINE_SPACING);
      shot.spaced = true;
    }
    prev = shot.date;
  }

  // --- Deworming: its own rhythm, plus one 5 days before the next shot
  const dw = recordsOf(cat, "deworm");
  let dwLast = dw.length ? dw[dw.length - 1].date : null;
  const ageNow = ageDays(dob);
  const intervalFor = (a) => (a < 12 * WEEK ? 14 : a < 180 ? 30 : 90);
  let idealFirst = dwLast ? addDays(dwLast, intervalFor(ageNow)) : addDays(dob, DEWORM_MIN_AGE);
  let cursor = later(idealFirst, t);
  let firstDeworm = true;
  let dguard = 0;
  while (cursor <= horizon && dguard++ < 10) {
    const ageAt = diffDays(cursor, dob);
    events.push({
      kind: "deworm", date: new Date(cursor),
      late: firstDeworm && idealFirst < t,
      title: dwLast || !firstDeworm ? "Deworming tablet" : "First deworming",
      note: "Keeps worms away",
    });
    firstDeworm = false;
    cursor = addDays(cursor, intervalFor(ageAt));
  }

  // A deworming 5 days before the next shot, but only if the cat has not
  // been dewormed recently: a dose within the previous month still counts.
  const firstShot = shots.sort((a, b) => a.date - b.date)[0];
  if (firstShot) {
    const pre = addDays(firstShot.date, -5);
    const coveredByGiven = dwLast && diffDays(firstShot.date, dwLast) <= 30;
    const coveredByPlanned = events.some(
      (e) => e.kind === "deworm" && diffDays(firstShot.date, e.date) >= 0 && diffDays(firstShot.date, e.date) <= 30
    );
    if (pre >= t && !coveredByGiven && !coveredByPlanned) {
      events.push({ kind: "deworm", date: pre, late: false, title: "Deworming before the shot", note: "5 days before the vaccine" });
    }
  }

  return events
    .filter((e) => e.date >= t && e.date <= horizon)
    .sort((a, b) => a.date - b.date);
}

/* Trimmed view for the "Full schedule" list: keep every injection but only
   the next couple of deworming doses so the yearly boosters stay visible. */
function buildPlan(cat) {
  let dwShown = 0;
  return buildPlanFull(cat)
    .filter((e) => (e.kind === "deworm" ? ++dwShown <= 2 : true))
    .slice(0, 7);
}

/* The medically correct order within any single visit: clear worms first,
   then the core FVRCP vaccine, then rabies. */
const KIND_ORDER = { deworm: 0, fvrcp: 1, rabies: 2 };
const KIND_SHORT = { fvrcp: "FVRCP", rabies: "Rabies", deworm: "Deworming" };

/* ================= Household plan =================
   Merges every cat's upcoming care and clusters events that fall within a
   few days of each other into a single vet visit, so cats due around the
   same time can be taken together. Within a visit the steps are ordered
   deworming -> FVRCP -> rabies. */
const VISIT_WINDOW = 3;

function buildHousehold(cats) {
  const evs = [];
  for (const cat of cats) {
    for (const e of buildPlan(cat)) {
      evs.push({ cat, kind: e.kind, date: e.date, title: e.title, late: e.late });
    }
  }
  evs.sort((a, b) => a.date - b.date || KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);

  const visits = [];
  for (const e of evs) {
    const g = visits[visits.length - 1];
    if (g && diffDays(e.date, g.start) <= VISIT_WINDOW) {
      g.items.push(e);
      if (e.date > g.end) g.end = e.date;
    } else {
      visits.push({ start: e.date, end: e.date, items: [e] });
    }
  }

  // sort each visit's items and tag whether it needs more than one cat
  for (const v of visits) {
    v.items.sort((a, b) =>
      KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
      a.cat.name.localeCompare(b.cat.name)
    );
    v.catCount = new Set(v.items.map((i) => i.cat.id)).size;
    v.late = v.items.some((i) => i.late && diffDays(i.date, today()) <= 0);
  }
  return visits;
}

/* Per-track status, always derived from the forward plan so the date shown
   is today or later. `late` marks it as behind schedule. */
function trackStatus(cat, kind, plan) {
  const dob = parseDate(cat.dob);
  const given = recordsOf(cat, kind);
  const t = today();
  const ev = plan.find((e) => e.kind === kind);

  if (given.length === 0 && ageDays(dob) < MIN_AGE[kind]) {
    const on = addDays(dob, MIN_AGE[kind]);
    return { level: "wait", pill: "Not eligible yet", pillClass: "pill-neutral", dot: "dot-neutral",
      due: on, line: `Can start from ${fmtDate(on)}` };
  }
  if (!ev) {
    return { level: "ok", pill: "Up to date", pillClass: "pill-ok", dot: "dot-ok",
      due: null, line: "Up to date" };
  }

  const days = diffDays(ev.date, t);
  const whenLine = days <= 0 ? "due now" : `on ${fmtDate(ev.date)}`;
  if (ev.late && days <= 0) {
    return { level: "due", pill: "Do now", pillClass: "pill-danger", dot: "dot-danger",
      due: ev.date, line: `${ev.title} ${whenLine}` };
  }
  if (ev.late) {
    return { level: "soon", pill: "Catching up", pillClass: "pill-warn", dot: "dot-warn",
      due: ev.date, line: `${ev.title} on ${fmtDate(ev.date)}` };
  }
  if (days === 0) {
    return { level: "due", pill: "Due today", pillClass: "pill-warn", dot: "dot-warn",
      due: ev.date, line: `${ev.title} due today` };
  }
  if (days <= 14) {
    return { level: "soon", pill: `In ${days} day${days === 1 ? "" : "s"}`, pillClass: "pill-warn", dot: "dot-warn",
      due: ev.date, line: `${ev.title} on ${fmtDate(ev.date)}` };
  }
  return { level: "ok", pill: "On track", pillClass: "pill-ok", dot: "dot-ok",
    due: ev.date, line: `${ev.title} on ${fmtDate(ev.date)}` };
}

function planHtml(cat) {
  const plan = buildPlan(cat);
  if (!plan.length) return "";
  const t = today();
  const labels = { fvrcp: "FVRCP", rabies: "Rabies", deworm: "Deworm" };
  return `<details class="drop plan">
    <summary><span>Full schedule</span><span class="drop-count">${plan.length} upcoming</span></summary>
    <ol class="plan-list">
      ${plan.map((e) => {
        const days = diffDays(e.date, t);
        const when = days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
        return `<li class="plan-item plan-${e.kind}">
          <span class="plan-tag">${labels[e.kind]}</span>
          <span class="plan-body">
            <span class="plan-title">${esc(e.title)}</span>
            <span class="plan-note">${esc(e.note)}${e.spaced ? " · spaced 2 weeks from the previous shot" : ""}</span>
          </span>
          <span class="plan-date">${fmtDate(e.date)}<span class="plan-when">${when}</span></span>
        </li>`;
      }).join("")}
    </ol>
  </details>`;
}

function catTracks(cat, plan) {
  plan = plan || buildPlanFull(cat);
  const dob = parseDate(cat.dob);
  const age = ageDays(dob);
  const dewormInterval = age < 12 * WEEK ? "every 2 weeks" : age < 180 ? "every month" : "every 3 months";
  return [
    {
      key: "fvrcp",
      title: "FVRCP vaccine (core)",
      sub: "Protects against panleukopenia, herpesvirus and calicivirus. Every cat needs this.",
      note: "Schedule: first dose at 6 to 8 weeks, then a booster every 3 to 4 weeks until 16 weeks of age, one booster at 1 year, then a yearly booster.",
      brands: BRANDS.fvrcp,
      cost: COST.fvrcp,
      status: trackStatus(cat, "fvrcp", plan),
    },
    {
      key: "rabies",
      title: "Anti-rabies vaccine (core)",
      sub: "Required in India for every cat, including indoor cats.",
      note: "Schedule: first shot at 12 weeks or older, a booster at 1 year, then a yearly booster.",
      brands: BRANDS.rabies,
      cost: COST.rabies,
      status: trackStatus(cat, "rabies", plan),
    },
    {
      key: "deworm",
      title: "Deworming",
      sub: "Yes, deworming is needed. It clears intestinal worms, which are very common in kittens.",
      note: `Schedule at this age: ${dewormInterval}. Kittens: every 2 weeks from 2 weeks of age until 12 weeks, then monthly until 6 months, then every 3 months for life. Tip: deworm 3 to 7 days before the first vaccine shot; after that, both follow their own schedules.`,
      brands: BRANDS.deworm,
      cost: COST.deworm,
      status: trackStatus(cat, "deworm", plan),
    },
  ];
}

function vaccinationEligibility(cat) {
  const dob = parseDate(cat.dob);
  const age = ageDays(dob);
  if (age < FVRCP_MIN_AGE) {
    return { ok: false,
      text: `<strong>${esc(cat.name)} is not eligible for vaccination yet.</strong> Vaccines start at 6 weeks of age, so the first dose can be given from ${fmtDate(addDays(dob, FVRCP_MIN_AGE))}. Deworming can start from 2 weeks.` };
  }
  return { ok: true,
    text: `<strong>${esc(cat.name)} is eligible for vaccination.</strong> Make sure ${cat.gender === "Female" ? "she" : cat.gender === "Male" ? "he" : "your cat"} is healthy on vaccination day. Before the first vaccine, deworm 3 to 7 days earlier.` };
}

/* ================= Rendering ================= */

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

const CAT_SVG = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 5.5 7 8a7 7 0 0 1 10 0l2.5-2.5c.3-.3.5-.1.5.2V11a8 8 0 1 1-16 0V5.7c0-.3.2-.5.5-.2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="9.5" cy="12" r="1" fill="currentColor"/><circle cx="14.5" cy="12" r="1" fill="currentColor"/><path d="M12 15v.5M10.5 17c.5.5 1 .7 1.5.7s1-.2 1.5-.7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;

const TRASH_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/></svg>`;

const PAW_SVG = `<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><ellipse cx="16" cy="22" rx="8" ry="6"/><ellipse cx="6.5" cy="13" rx="3.2" ry="4.4"/><ellipse cx="12.5" cy="8.5" rx="3.2" ry="4.4"/><ellipse cx="19.5" cy="8.5" rx="3.2" ry="4.4"/><ellipse cx="25.5" cy="13" rx="3.2" ry="4.4"/></svg>`;

const WHISKERS_SVG = `<svg class="doodle-whiskers" viewBox="0 0 120 34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M52 17c-10-5-22-7-34-6M52 21c-10-1-21 2-30 7M52 13c-9-8-19-11-30-11"/><path d="M68 17c10-5 22-7 34-6M68 21c10-1 21 2 30 7M68 13c9-8 19-11 30-11"/><circle cx="60" cy="17" r="5" fill="currentColor" stroke="none"/></svg>`;

function avatarHtml(cat) {
  const inner = cat.photo
    ? `<img src="${cat.photo}" alt="${esc(cat.name)}" />`
    : CAT_SVG;
  return `<div class="cat-avatar has-ears">${inner}</div>`;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose an image file"));
      return;
    }
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read that image")); };
    img.src = url;
  });
}

/* ---------- Interactive cropper ----------
   The user pans and zooms inside a square stage; only the visible
   circle is exported, so we never upload the whole photo. */

const cropper = {
  img: null, zoom: 1, x: 0, y: 0,
  dragging: false, lastX: 0, lastY: 0,
  resolve: null,
};

const CROP_SIZE = 640;   // stage canvas resolution
const OUT_SIZE = 400;    // exported avatar size

function cropDraw() {
  const canvas = $("crop-canvas");
  const ctx = canvas.getContext("2d");
  const img = cropper.img;
  if (!img) return;
  ctx.clearRect(0, 0, CROP_SIZE, CROP_SIZE);
  ctx.fillStyle = "#2A1E10";
  ctx.fillRect(0, 0, CROP_SIZE, CROP_SIZE);

  const base = CROP_SIZE / Math.min(img.width, img.height);
  const scale = base * cropper.zoom;
  const w = img.width * scale;
  const h = img.height * scale;

  // keep the image covering the stage
  const minX = CROP_SIZE - w, maxX = 0;
  const minY = CROP_SIZE - h, maxY = 0;
  cropper.x = Math.min(maxX, Math.max(minX, cropper.x));
  cropper.y = Math.min(maxY, Math.max(minY, cropper.y));

  ctx.drawImage(img, cropper.x, cropper.y, w, h);
}

function openCropper(file) {
  return new Promise(async (resolve, reject) => {
    let img;
    try {
      img = await loadImage(file);
    } catch (err) {
      reject(err);
      return;
    }
    cropper.img = img;
    cropper.zoom = 1;
    const base = CROP_SIZE / Math.min(img.width, img.height);
    cropper.x = (CROP_SIZE - img.width * base) / 2;
    cropper.y = (CROP_SIZE - img.height * base) / 2;
    cropper.resolve = resolve;
    $("crop-zoom").value = "1";
    $("modal-crop").hidden = false;
    cropDraw();
  });
}

function cropExport() {
  const img = cropper.img;
  const out = document.createElement("canvas");
  out.width = OUT_SIZE;
  out.height = OUT_SIZE;
  const ctx = out.getContext("2d");

  // the mask circle sits at 8% inset of the stage
  const inset = CROP_SIZE * 0.08;
  const circle = CROP_SIZE - inset * 2;
  const base = CROP_SIZE / Math.min(img.width, img.height);
  const scale = base * cropper.zoom;

  // map stage coordinates back to source pixels
  const sx = (inset - cropper.x) / scale;
  const sy = (inset - cropper.y) / scale;
  const sSize = circle / scale;

  ctx.drawImage(img, sx, sy, sSize, sSize, 0, 0, OUT_SIZE, OUT_SIZE);
  return out.toDataURL("image/jpeg", 0.82);
}

(function wireCropper() {
  const stage = $("crop-stage");
  if (!stage) return;

  const start = (x, y) => { cropper.dragging = true; cropper.lastX = x; cropper.lastY = y; };
  const move = (x, y) => {
    if (!cropper.dragging) return;
    const rect = stage.getBoundingClientRect();
    const ratio = CROP_SIZE / rect.width;
    cropper.x += (x - cropper.lastX) * ratio;
    cropper.y += (y - cropper.lastY) * ratio;
    cropper.lastX = x;
    cropper.lastY = y;
    cropDraw();
  };
  const end = () => { cropper.dragging = false; };

  stage.addEventListener("pointerdown", (e) => { stage.setPointerCapture(e.pointerId); start(e.clientX, e.clientY); });
  stage.addEventListener("pointermove", (e) => move(e.clientX, e.clientY));
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);

  $("crop-zoom").addEventListener("input", (e) => {
    const img = cropper.img;
    if (!img) return;
    const old = cropper.zoom;
    const next = Number(e.target.value);
    // zoom around the centre of the stage
    const c = CROP_SIZE / 2;
    const k = next / old;
    cropper.x = c - (c - cropper.x) * k;
    cropper.y = c - (c - cropper.y) * k;
    cropper.zoom = next;
    cropDraw();
  });

  $("crop-save").addEventListener("click", () => {
    const data = cropExport();
    $("modal-crop").hidden = true;
    if (cropper.resolve) cropper.resolve(data);
    cropper.resolve = null;
  });
})();

function show(view) {
  $("view-auth").hidden = view !== "auth";
  $("view-app").hidden = view === "auth";
  $("view-dashboard").hidden = view !== "dashboard";
  $("view-detail").hidden = view !== "detail";
  $("view-family").hidden = view !== "family";
  window.scrollTo(0, 0);
}

function renderDashboard() {
  const { user, cats } = state.data;
  $("user-email").textContent = user.email;
  $("hello-title").textContent = user.parent_name ? `Hello, ${user.parent_name}` : "Hello";
  $("hello-sub").textContent =
    cats.length === 0
      ? "Add your first cat to get a personalised vaccination and deworming plan."
      : `You are looking after ${cats.length} cat${cats.length === 1 ? "" : "s"}.`;

  // reminders across all cats
  const items = [];
  for (const cat of cats) {
    for (const t of catTracks(cat)) {
      if (["due", "soon"].includes(t.status.level)) {
        items.push({ cat, track: t });
      }
    }
  }
  items.sort((a, b) => a.track.status.due - b.track.status.due);

  $("family-btn").hidden = cats.length < 2;

  // With more than one cat, show the merged household calendar and hide the
  // per-cat reminder list (the calendar covers the same items, grouped).
  const useHousehold = cats.length >= 2;
  $("household-section").hidden = !useHousehold;
  if (useHousehold) renderHousehold(cats);

  $("reminders-section").hidden = useHousehold || items.length === 0;
  $("reminders-list").innerHTML = useHousehold ? "" : items
    .map(({ cat, track }) => {
      const s = track.status;
      return `<button type="button" class="reminder is-${s.level} cat-card-open" data-cat="${cat.id}" style="width:100%;text-align:left;font:inherit;cursor:pointer;">
        <span class="dot ${s.dot}"></span>
        <span class="reminder-text"><strong>${esc(cat.name)}</strong>: ${esc(s.line)}</span>
        <span class="reminder-when">${esc(s.pill)}</span>
      </button>`;
    })
    .join("");

  // cat cards
  if (cats.length === 0) {
    $("cats-grid").innerHTML = `<div class="empty-state">
      <div class="empty-cat">${CAT_SVG}</div>
      <p class="big">No cats yet</p>
      <p>Tap "Add a cat" and enter the name and date of birth to begin.</p>
      ${WHISKERS_SVG.replace('class="doodle-whiskers"', 'class="doodle-whiskers doodle-center"')}
    </div>`;
  } else {
    $("cats-grid").innerHTML = cats
      .map((cat) => {
        const lines = catTracks(cat)
          .map((t) => `<div class="status-line"><span class="dot ${t.status.dot}"></span>${esc(shortTitle(t.key))}: ${esc(t.status.pill)}</div>`)
          .join("");
        return `<button type="button" class="cat-card cat-card-open" data-cat="${cat.id}">
          <div class="cat-card-head">
            ${avatarHtml(cat)}
            <div>
              <div class="cat-card-name">${esc(cat.name)}</div>
              <div class="cat-card-age">${esc(ageText(parseDate(cat.dob)))}${cat.breed ? " · " + esc(cat.breed) : ""}</div>
            </div>
          </div>
          <div class="cat-card-status">${lines}</div>
        </button>`;
      })
      .join("");
  }

  document.querySelectorAll(".cat-card-open").forEach((el) =>
    el.addEventListener("click", () => openDetail(el.dataset.cat))
  );
}

function shortTitle(key) {
  return { fvrcp: "FVRCP", rabies: "Rabies", deworm: "Deworming" }[key];
}

function visitDateLabel(v) {
  if (diffDays(v.end, v.start) === 0) return fmtDate(v.start);
  // same month? "3 to 5 Aug" : full both
  const sameMonth = v.start.getMonth() === v.end.getMonth() && v.start.getFullYear() === v.end.getFullYear();
  return sameMonth
    ? `${v.start.getDate()} to ${fmtDate(v.end)}`
    : `${fmtDate(v.start)} to ${fmtDate(v.end)}`;
}

function renderHousehold(cats) {
  const visits = buildHousehold(cats).slice(0, 5);
  if (!visits.length) {
    $("household-list").innerHTML = `<div class="visit-clear">Everyone is up to date. Nothing to book right now.</div>`;
    return;
  }
  const t = today();
  $("household-list").innerHTML = visits
    .map((v) => {
      const days = diffDays(v.start, t);
      const when = days <= 0 ? "Now" : days === 1 ? "Tomorrow" : `In ${days} days`;
      // group items by cat, preserving deworm -> fvrcp -> rabies order
      const byCat = [];
      for (const it of v.items) {
        let row = byCat.find((r) => r.cat.id === it.cat.id);
        if (!row) { row = { cat: it.cat, kinds: [] }; byCat.push(row); }
        row.kinds.push(it.kind);
      }
      const rows = byCat
        .map((r) => {
          const av = r.cat.photo
            ? `<span class="rel-avatar"><img src="${r.cat.photo}" alt="" /></span>`
            : `<span class="rel-avatar">${CAT_SVG}</span>`;
          const chips = r.kinds
            .map((k) => `<span class="visit-chip visit-${k}">${KIND_SHORT[k]}</span>`)
            .join("");
          return `<button type="button" class="visit-cat cat-card-open" data-cat="${r.cat.id}">
            ${av}
            <span class="visit-cat-name">${esc(r.cat.name)}</span>
            <span class="visit-chips">${chips}</span>
          </button>`;
        })
        .join("");
      const together = v.catCount > 1
        ? `<span class="visit-together">Take ${v.catCount} cats together</span>`
        : "";
      return `<div class="visit-card ${v.late ? "is-late" : days <= 7 ? "is-soon" : ""}">
        <div class="visit-head">
          <div class="visit-date">${esc(visitDateLabel(v))}<span class="visit-when">${when}</span></div>
          ${together}
        </div>
        <div class="visit-cats">${rows}</div>
      </div>`;
    })
    .join("");

  document.querySelectorAll("#household-list .cat-card-open").forEach((el) =>
    el.addEventListener("click", () => openDetail(el.dataset.cat))
  );
}

function openDetail(catId) {
  state.currentCatId = catId;
  renderDetail();
  show("detail");
}

function renderDetail() {
  const cat = state.data.cats.find((c) => c.id === state.currentCatId);
  if (!cat) { show("dashboard"); renderDashboard(); return; }

  const dob = parseDate(cat.dob);
  const elig = vaccinationEligibility(cat);
  const tracks = catTracks(cat);

  const meta = [ageText(dob), `born ${fmtDate(dob)}`, cat.gender, cat.breed]
    .filter(Boolean)
    .join(" · ");

  $("detail-content").innerHTML = `
    <div class="detail-head">
      ${avatarHtml(cat)}
      <div class="detail-title">
        <h1>${esc(cat.name)}</h1>
        <div class="detail-meta">${esc(meta)}</div>
        <button type="button" class="photo-change" id="change-photo-btn">${cat.photo ? "Change photo" : "Add photo"}</button>
      </div>
    </div>

    ${nextActionHtml(cat)}

    ${planHtml(cat)}

    <div class="tracks">
      ${tracks.map((t) => trackCard(cat, t)).join("")}
    </div>

    ${spendHtml(cat)}

    ${familySectionHtml(cat)}

    <details class="drop">
      <summary><span>Quick guide and eligibility</span></summary>
      <div class="drop-body">
        <p class="${elig.ok ? "elig-ok" : "elig-no"}">${elig.text}</p>
        <ul class="mini-list">
          <li><strong>FVRCP:</strong> 6 to 8 weeks, boosters every 3 to 4 weeks until 16 weeks, then yearly.</li>
          <li><strong>Rabies:</strong> from 12 weeks, then yearly. Needed even for indoor cats.</li>
          <li><strong>Deworming:</strong> every 2 weeks as a kitten, monthly to 6 months, then every 3 months.</li>
          <li>Only vaccinate a healthy cat. Your vet's advice comes first.</li>
        </ul>
        <a class="btn btn-ghost" href="guide.html">Read the full guide</a>
      </div>
    </details>

    <div class="danger-zone">
      <button type="button" class="btn-danger-ghost" id="delete-cat-btn">Remove ${esc(cat.name)}'s profile</button>
    </div>
  `;

  document.querySelectorAll(".add-record-btn").forEach((el) =>
    el.addEventListener("click", () => openRecordModal(el.dataset.kind))
  );
  document.querySelectorAll(".history-del").forEach((el) =>
    el.addEventListener("click", () => deleteRecord(el.dataset.record))
  );
  $("delete-cat-btn").addEventListener("click", deleteCat);
  $("change-photo-btn").addEventListener("click", () => $("detail-photo-input").click());
  const famBtn = $("edit-family-btn");
  if (famBtn) famBtn.addEventListener("click", () => openFamilyModal(cat.id));
  document.querySelectorAll(".relative-chip").forEach((el) =>
    el.addEventListener("click", () => openDetail(el.dataset.cat))
  );
}

/* ================= Family ================= */

function catById(id) {
  return state.data.cats.find((c) => c.id === id) || null;
}

function childrenOf(catId) {
  // a child attaches to one primary parent (mother if set, else father)
  return state.data.cats.filter((c) => (c.mother_id || c.father_id) === catId);
}

function relativeChip(cat, role) {
  if (!cat) return "";
  const inner = cat.photo
    ? `<span class="rel-avatar"><img src="${cat.photo}" alt="" /></span>`
    : `<span class="rel-avatar">${CAT_SVG}</span>`;
  return `<button type="button" class="relative-chip" data-cat="${cat.id}">
    ${inner}
    <span class="rel-text"><span class="rel-role">${role}</span><span class="rel-name">${esc(cat.name)}</span></span>
  </button>`;
}

function familySectionHtml(cat) {
  const mother = catById(cat.mother_id);
  const father = catById(cat.father_id);
  const kids = childrenOf(cat.id);
  const hasAny = mother || father || kids.length;
  const canLink = state.data.cats.length > 1;

  let body;
  if (!hasAny) {
    body = `<p class="muted fam-empty">No relatives linked yet.${canLink ? "" : " Add another cat first."}</p>`;
  } else {
    const parents = (mother || father)
      ? `<div class="fam-group"><div class="fam-group-label">Parents</div><div class="rel-row">${relativeChip(mother, "Mother")}${relativeChip(father, "Father")}</div></div>`
      : "";
    const children = kids.length
      ? `<div class="fam-group"><div class="fam-group-label">Kittens</div><div class="rel-row">${kids.map((k) => relativeChip(k, k.gender === "Male" ? "Son" : k.gender === "Female" ? "Daughter" : "Kitten")).join("")}</div></div>`
      : "";
    body = parents + children;
  }

  return `<details class="drop" ${hasAny ? "open" : ""}>
    <summary><span>Family</span></summary>
    <div class="drop-body">
      ${body}
      ${canLink ? `<button type="button" class="btn btn-ghost" id="edit-family-btn">${mother || father ? "Edit parents" : "Set parents"}</button>` : ""}
    </div>
  </details>`;
}

function openFamilyModal(catId) {
  const cat = catById(catId);
  const others = state.data.cats.filter((c) => c.id !== catId);
  $("modal-family-sub").textContent = `Pick ${cat.name}'s parents from your other cats.`;
  const opts = (selected) =>
    `<option value="">Not in CatCare</option>` +
    others.map((c) => `<option value="${c.id}"${c.id === selected ? " selected" : ""}>${esc(c.name)}${c.gender ? " (" + esc(c.gender) + ")" : ""}</option>`).join("");
  $("fam-mother").innerHTML = opts(cat.mother_id);
  $("fam-father").innerHTML = opts(cat.father_id);
  $("family-error").hidden = true;
  $("modal-family").hidden = false;
  $("modal-family").dataset.cat = catId;
}

$("family-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("family-submit");
  const errEl = $("family-error");
  errEl.hidden = true;
  const catId = $("modal-family").dataset.cat;
  const mother = $("fam-mother").value || null;
  const father = $("fam-father").value || null;
  if (mother && mother === father) {
    errEl.textContent = "Mother and father cannot be the same cat.";
    errEl.hidden = false;
    return;
  }
  btn.disabled = true;
  btn.textContent = "Saving...";
  try {
    state.data = await rpc("cc_set_family", {
      ...creds(), p_cat_id: catId, p_mother_id: mother, p_father_id: father,
    });
    $("modal-family").hidden = true;
    renderDetail();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = "Save";
  }
});

/* ---------- Full family tree ---------- */

function familyTreeNode(cat) {
  const kids = childrenOf(cat.id);
  const coParentIds = new Set();
  kids.forEach((k) => {
    const other = k.mother_id === cat.id ? k.father_id : k.mother_id;
    if (other && other !== cat.id) coParentIds.add(other);
  });
  const coParents = [...coParentIds].map((id) => catById(id)).filter(Boolean);
  const avatar = cat.photo
    ? `<span class="tree-avatar"><img src="${cat.photo}" alt="" /></span>`
    : `<span class="tree-avatar">${CAT_SVG}</span>`;
  const sub = [cat.gender, cat.breed].filter(Boolean).join(" · ");
  const co = coParents.length ? `<span class="tree-co">with ${coParents.map((c) => esc(c.name)).join(", ")}</span>` : "";
  return `<li>
    <button type="button" class="tree-node relative-chip" data-cat="${cat.id}">
      ${avatar}
      <span class="tree-info"><span class="tree-name">${esc(cat.name)}</span>${sub ? `<span class="tree-sub">${esc(sub)}</span>` : ""}${co}</span>
    </button>
    ${kids.length ? `<ul>${kids.map(familyTreeNode).join("")}</ul>` : ""}
  </li>`;
}

function renderFamily() {
  const cats = state.data.cats;
  // roots: cats with no linked parent among this user's cats
  const roots = cats.filter((c) => {
    const primary = c.mother_id || c.father_id;
    return !primary || !catById(primary);
  });
  $("family-content").innerHTML = roots.length
    ? `<ul class="tree">${roots.map(familyTreeNode).join("")}</ul>`
    : `<p class="muted">No cats yet.</p>`;
  document.querySelectorAll("#family-content .relative-chip").forEach((el) =>
    el.addEventListener("click", () => openDetail(el.dataset.cat))
  );
}

/* Suggest which product to use: whatever was used last for this cat,
   otherwise the most common one sold in India. */
function suggestBrand(cat, kind) {
  const prior = recordsOf(cat, kind).filter((r) => r.brand);
  if (prior.length) return { name: prior[prior.length - 1].brand, repeat: true };
  return { name: BRANDS[kind][0], repeat: false };
}

const KIND_LABEL = { fvrcp: "FVRCP vaccine", rabies: "Rabies vaccine", deworm: "Deworming tablet" };

function nextActionHtml(cat) {
  const plan = buildPlan(cat);
  const next = plan[0];
  if (!next) {
    return `<div class="next-card is-clear">
      <div class="next-eyebrow">All clear</div>
      <div class="next-title">Nothing due right now</div>
      <div class="next-when">${esc(cat.name)} is up to date</div>
    </div>`;
  }

  const t = today();
  const days = diffDays(next.date, t);

  const when = days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
  const brand = suggestBrand(cat, next.kind);

  // Something can be late yet still be scheduled ahead, because we keep a
  // two week gap between injections. Only call it overdue when it is due now.
  const overdue = !!next.late;
  const lateNow = overdue && days <= 0;
  const eyebrow = lateNow
    ? "Overdue, do this now"
    : days === 0
      ? "Due today"
      : overdue
        ? "Catching up, next step"
        : "Do this next";

  return `<div class="next-card ${lateNow ? "is-overdue" : days <= 7 ? "is-soon" : "is-ok"}">
    <div class="next-eyebrow">${eyebrow}</div>
    <div class="next-title">${esc(next.title)}</div>
    <div class="next-when"><strong>${when}</strong><span>${fmtDate(next.date)}</span></div>
    <div class="next-med">
      <span class="next-med-label">${next.kind === "deworm" ? "Tablet" : "Vaccine"}</span>
      <span class="next-med-name">${esc(brand.name)}</span>
      <span class="next-med-note">${brand.repeat ? "same as last time" : "commonly used in India"} · ${esc(COST[next.kind])}</span>
    </div>
    <button type="button" class="btn btn-primary btn-block add-record-btn" data-kind="${next.kind}">Mark as done</button>
  </div>`;
}

function spendHtml(cat) {
  const withCost = (cat.records || []).filter((r) => r.cost != null);
  if (withCost.length === 0) return "";
  const total = withCost.reduce((sum, r) => sum + Number(r.cost), 0);
  return `<div class="spend-card">
    ${PAW_SVG}
    <div>
      <div class="spend-label">Spent on ${esc(cat.name)}'s health so far</div>
      <div class="spend-total">₹${total.toLocaleString("en-IN")}</div>
      <div class="spend-sub">across ${withCost.length} record${withCost.length === 1 ? "" : "s"} where you entered a cost</div>
    </div>
  </div>`;
}

function trackCard(cat, t) {
  const history = recordsOf(cat, t.key).reverse();
  const historyHtml = history.length
    ? history.map((r) => {
        const bits = [r.brand, r.label].filter(Boolean).join(" · ");
        return `<div class="history-item">
        <span class="history-date">${fmtDate(r.date)}</span>
        <span class="history-label">${r.brand ? esc(bits) : `<em class="no-brand">${t.key === "deworm" ? "medicine" : "vaccine"} name not noted</em>${r.label ? " · " + esc(r.label) : ""}`}</span>
        ${r.cost != null ? `<span class="history-cost">₹${Number(r.cost).toLocaleString("en-IN")}</span>` : ""}
        <button type="button" class="history-del" data-record="${r.id}" aria-label="Delete this record">${TRASH_SVG}</button>
      </div>`;
      }).join("")
    : `<div class="history-empty">No records yet.</div>`;

  const btnLabel = { fvrcp: "Add vaccine record", rabies: "Add vaccine record", deworm: "Add deworming record" }[t.key];
  const due = t.status.due == null
    ? "Up to date"
    : t.status.level === "wait"
      ? `From ${fmtDate(t.status.due)}`
      : fmtDate(t.status.due);

  return `<details class="track">
    <summary class="track-sum">
      <span class="dot ${t.status.dot}"></span>
      <span class="track-sum-name">${esc(shortTitle(t.key))}</span>
      <span class="track-sum-date">${esc(due)}</span>
      <span class="pill ${t.status.pillClass}">${esc(t.status.pill)}</span>
    </summary>
    <div class="track-body">
      <div class="track-facts">
        <div class="fact">
          <span class="fact-label">${t.key === "deworm" ? "Tablets in India" : "Vaccine names in India"}</span>
          <span class="fact-value">${t.brands.map((b) => `<span class="brand-chip">${esc(b)}</span>`).join("")}</span>
        </div>
        <div class="fact">
          <span class="fact-label">Cost</span>
          <span class="fact-value fact-cost">${esc(t.cost)}</span>
        </div>
      </div>
      <p class="track-note">${esc(t.note)}</p>
      <div class="track-history">
        <div class="track-history-title">History</div>
        ${historyHtml}
      </div>
      <button type="button" class="btn btn-primary add-record-btn" data-kind="${t.key}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" class="icon"><path d="M12 5v14M5 12h14"/></svg>
        ${btnLabel}
      </button>
    </div>
  </details>`;
}

/* ================= Session ================= */

function saveSession() {
  localStorage.setItem("catcare_session", JSON.stringify({ email: state.email, pin: state.pin }));
}

function clearSession() {
  localStorage.removeItem("catcare_session");
}

async function tryRestoreSession() {
  const raw = localStorage.getItem("catcare_session");
  if (!raw) return false;
  try {
    const { email, pin } = JSON.parse(raw);
    const data = await rpc("cc_login", { p_email: email, p_pin: pin });
    state.email = email;
    state.pin = pin;
    state.data = data;
    return true;
  } catch {
    clearSession();
    return false;
  }
}

/* ================= Auth UI ================= */

let authMode = "login";

function setAuthMode(mode) {
  authMode = mode;
  const isLogin = mode === "login";
  $("auth-title").textContent = isLogin ? "Welcome back" : "Create your account";
  $("auth-sub").textContent = isLogin
    ? "Log in with your email and PIN to see your cats."
    : "Set an email and a PIN. You will use these to log in.";
  $("signup-fields").hidden = isLogin;
  $("auth-submit").textContent = isLogin ? "Log in" : "Create account";
  $("auth-switch-text").textContent = isLogin ? "New here?" : "Already have an account?";
  $("auth-switch-btn").textContent = isLogin ? "Create an account" : "Log in";
  $("auth-error").hidden = true;
}

$("auth-switch-btn").addEventListener("click", () =>
  setAuthMode(authMode === "login" ? "signup" : "login")
);

$("auth-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("auth-submit");
  const errEl = $("auth-error");
  errEl.hidden = true;

  const email = $("f-email").value.trim();
  const pin = $("f-pin").value.trim();
  if (!email || !pin) {
    errEl.textContent = "Please enter your email and PIN.";
    errEl.hidden = false;
    return;
  }

  btn.disabled = true;
  btn.textContent = authMode === "login" ? "Logging in..." : "Creating account...";
  try {
    const data =
      authMode === "login"
        ? await rpc("cc_login", { p_email: email, p_pin: pin })
        : await rpc("cc_signup", {
            p_email: email,
            p_pin: pin,
            p_phone: $("f-phone").value.trim() || null,
            p_parent_name: $("f-parent").value.trim() || null,
            p_location: $("f-location").value.trim() || null,
          });
    state.email = email.toLowerCase();
    state.pin = pin;
    state.data = data;
    saveSession();
    renderDashboard();
    show("dashboard");
    $("auth-form").reset();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = authMode === "login" ? "Log in" : "Create account";
  }
});

$("logout-btn").addEventListener("click", () => {
  clearSession();
  state.email = state.pin = state.data = null;
  setAuthMode("login");
  show("auth");
});

$("home-btn").addEventListener("click", () => { renderDashboard(); show("dashboard"); });
$("back-btn").addEventListener("click", () => { renderDashboard(); show("dashboard"); });
$("family-btn").addEventListener("click", () => { renderFamily(); show("family"); });
$("family-back-btn").addEventListener("click", () => { renderDashboard(); show("dashboard"); });

/* ================= Cat modal ================= */

let newCatPhoto = null;

function setPhotoPreview(dataUrl) {
  newCatPhoto = dataUrl;
  const circle = $("photo-pick-btn");
  if (dataUrl) {
    circle.classList.add("has-photo");
    circle.innerHTML = `<img src="${dataUrl}" alt="Selected photo" />`;
    $("photo-clear-btn").hidden = false;
  } else {
    circle.classList.remove("has-photo");
    circle.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2Z"/><circle cx="12" cy="13" r="4"/></svg>`;
    $("photo-clear-btn").hidden = true;
  }
}

$("photo-pick-btn").addEventListener("click", () => $("c-photo").click());
$("photo-clear-btn").addEventListener("click", () => {
  $("c-photo").value = "";
  setPhotoPreview(null);
});
$("c-photo").addEventListener("change", async () => {
  const file = $("c-photo").files[0];
  $("c-photo").value = "";
  if (!file) return;
  try {
    setPhotoPreview(await openCropper(file));
  } catch (err) {
    $("cat-error").textContent = err.message;
    $("cat-error").hidden = false;
  }
});

$("add-cat-btn").addEventListener("click", () => {
  $("cat-form").reset();
  $("cat-error").hidden = true;
  setPhotoPreview(null);
  $("c-dob").max = toInputDate(today());
  $("modal-cat").hidden = false;
  $("c-name").focus();
});

$("cat-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("cat-submit");
  const errEl = $("cat-error");
  errEl.hidden = true;
  btn.disabled = true;
  btn.textContent = "Saving...";
  try {
    const genderInput = document.querySelector('input[name="c-gender"]:checked');
    state.data = await rpc("cc_add_cat", {
      ...creds(),
      p_name: $("c-name").value.trim(),
      p_dob: $("c-dob").value,
      p_gender: genderInput ? genderInput.value : null,
      p_breed: $("c-breed").value || null,
      p_photo: newCatPhoto,
    });
    $("modal-cat").hidden = true;
    renderDashboard();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = "Save cat";
  }
});

$("detail-photo-input").addEventListener("change", async () => {
  const file = $("detail-photo-input").files[0];
  $("detail-photo-input").value = "";
  if (!file) return;
  try {
    const photo = await openCropper(file);
    state.data = await rpc("cc_set_cat_photo", {
      ...creds(),
      p_cat_id: state.currentCatId,
      p_photo: photo,
    });
    renderDetail();
  } catch (err) {
    alert(err.message);
  }
});

async function deleteCat() {
  const cat = state.data.cats.find((c) => c.id === state.currentCatId);
  if (!cat) return;
  if (!confirm(`Remove ${cat.name}'s profile and all records? This cannot be undone.`)) return;
  try {
    state.data = await rpc("cc_delete_cat", { ...creds(), p_cat_id: cat.id });
    renderDashboard();
    show("dashboard");
  } catch (err) {
    alert(err.message);
  }
}

/* ================= Record modal ================= */

function openRecordModal(kind) {
  state.recordKind = kind;
  const cat = state.data.cats.find((c) => c.id === state.currentCatId);
  const titles = {
    fvrcp: "Add FVRCP vaccine record",
    rabies: "Add rabies vaccine record",
    deworm: "Add deworming record",
  };
  $("modal-record-title").textContent = titles[kind];
  $("modal-record-sub").textContent = `For ${cat.name}. Enter the date it was given at the clinic.`;
  $("record-form").reset();
  $("record-error").hidden = true;

  $("r-brand-label").innerHTML =
    (kind === "deworm" ? "Tablet name" : "Vaccine name") + ` <span class="opt">optional</span>`;
  $("r-brand").innerHTML =
    `<option value="">Select or leave blank</option>` +
    BRANDS[kind].map((b) => `<option value="${esc(b)}">${esc(b)}</option>`).join("") +
    `<option value="Other">Other</option>`;
  $("r-cost-hint").textContent = `Typical in India: ${COST[kind]}. Vet consultation is usually ${CONSULT_COST} extra.`;
  $("r-date").value = toInputDate(today());
  $("r-date").max = toInputDate(today());
  $("modal-record").hidden = false;
}

$("record-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("record-submit");
  const errEl = $("record-error");
  errEl.hidden = true;
  btn.disabled = true;
  btn.textContent = "Saving...";
  try {
    state.data = await rpc("cc_add_record", {
      ...creds(),
      p_cat_id: state.currentCatId,
      p_kind: state.recordKind,
      p_given_on: $("r-date").value,
      p_label: $("r-label").value.trim() || null,
      p_brand: $("r-brand").value || null,
      p_cost: $("r-cost").value === "" ? null : Number($("r-cost").value),
    });
    $("modal-record").hidden = true;
    renderDetail();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = "Save record";
  }
});

async function deleteRecord(recordId) {
  if (!confirm("Delete this record?")) return;
  try {
    state.data = await rpc("cc_delete_record", { ...creds(), p_record_id: recordId });
    renderDetail();
  } catch (err) {
    alert(err.message);
  }
}

/* modal close behaviour */
document.querySelectorAll(".modal-overlay").forEach((overlay) => {
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.hidden = true;
  });
});
document.querySelectorAll("[data-close]").forEach((btn) =>
  btn.addEventListener("click", () => (btn.closest(".modal-overlay").hidden = true))
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape")
    document.querySelectorAll(".modal-overlay").forEach((o) => (o.hidden = true));
});

/* ================= Boot ================= */

(async function boot() {
  const restored = await tryRestoreSession();
  if (restored) {
    renderDashboard();
    show("dashboard");
  } else {
    setAuthMode("login");
    show("auth");
  }
})();
