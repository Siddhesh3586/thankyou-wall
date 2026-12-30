"use strict";
/* ThankYou Wall — corkboard gratitude wall, project #99.
   Seeded notes from the road to 100 + visitor notes in localStorage.
   Hearts persist locally; share links carry the note in the URL hash. */

var PAPERS = ["butter", "rose", "mint", "sky", "peach", "lilac"];
var CATS = { people: "🙏", tools: "🛠", moments: "✨", future: "🚀" };

var SEEDED = [
  { id: "s1", to: "everyone who opened a link", msg: "You clicked, you scrolled, you told me what broke. A live link nobody opens is just a file — you made them projects.", from: "— Siddhesh", cat: "people", paper: "butter" },
  { id: "s2", to: "the phone in my pocket", msg: "Desktop QA said fine. You said the bag panel covers everything, the reel is half-visible, the video stutters. You were right every time.", from: "— the real acceptance test", cat: "tools", paper: "mint" },
  { id: "s3", to: "GitHub Pages", msg: "99 websites hosted, zero rupees charged. You turned 'someday I'll deploy it' into 'link bhej, live hai'.", from: "— a grateful shipper", cat: "tools", paper: "sky" },
  { id: "s4", to: "the reference reels", msg: "You arrived as 30-second clips and left as GymFlow, TableFlow and a whole design standard. Specs in disguise.", from: "— Siddhesh", cat: "moments", paper: "rose" },
  { id: "s5", to: "GSAP", msg: "Sixty sites got your springs and staggers in one rollout, and every site since has its own motion personality. Animation with manners.", from: "— the enhancement layer", cat: "tools", paper: "lilac" },
  { id: "s6", to: "the first commenter", msg: "A brand-new account, a midday checkpoint, and then one comment on the Adobe reel. Proof the funnel was real. Thank you.", from: "— @ai.tools.bysid", cat: "people", paper: "peach" },
  { id: "s7", to: "the disabled account", msg: "You vanished on 28 December and forced a rebuild the same day. The replacement posted 6 reels + 3 posts the next day. Lesson received.", from: "— stronger for it", cat: "moments", paper: "butter" },
  { id: "s8", to: "Pyodide", msg: "Real Python, running in a child's browser tab, no install. PyForge exists because you made 'zero se seekho' literally true.", from: "— Lesson 0", cat: "tools", paper: "mint" },
  { id: "s9", to: "the 3 a.m. builds", msg: "Overnight runs nobody promised and everybody woke up to. The count never slept, so the target never slipped.", from: "— the schedule", cat: "moments", paper: "sky" },
  { id: "s10", to: "every honest 'demo data' label", msg: "You kept the portfolio truthful — sample labelled sample, pending labelled pending. Trust is a feature too.", from: "— Siddhesh", cat: "moments", paper: "rose" },
  { id: "s11", to: "the two companies who got applications", msg: "SCG and TekskyES — no reply yet, and that's fine. Applying turned 50 projects into a career argument. The argument only gets stronger at 100.", from: "— still shipping", cat: "future", paper: "peach" },
  { id: "s12", to: "whoever hires next", msg: "This wall is #99. By the time you read it there will be 100 live links, a resume to match, and a builder who ships daily. Interview me.", from: "— Siddhesh Mahadik", cat: "future", paper: "butter" },
  { id: "s13", to: "chai at the right moment", msg: "No feature shipped because of you, and somehow every feature shipped with you nearby. Correlation accepted.", from: "— the desk", cat: "moments", paper: "mint" },
  { id: "s14", to: "the uniqueness pass", msg: "Sixteen batches of 'these all look the same' turned into sixteen distinct identities. Being told the truth early is a gift.", from: "— batch 16", cat: "tools", paper: "lilac" },
  { id: "s15", to: "Century, #100", msg: "You're the last ghost tile on StatsWall and the last stop on JourneyMap. One more build, then confetti. See you in a few hours.", from: "— #99", cat: "future", paper: "rose" },
  { id: "s16", to: "the Hinglish check-ins", msg: "'Ho gaya kya bhai' is not small talk — it's a deadline with affection. Every build answered to it.", from: "— Speedu", cat: "people", paper: "sky" },
  { id: "s17", to: "free tiers everywhere", msg: "Supabase in Mumbai, a Cloudflare Worker, Meta's test number, Gemini's quota — real backends at ₹0/month, honestly labelled.", from: "— Phase 2", cat: "tools", paper: "peach" },
  { id: "s18", to: "day one, 17 December", msg: "A name was chosen — Speedu — and the same day the shipping started. Fourteen days later: 99 live projects. Thank you for starting.", from: "— the road to 100", cat: "moments", paper: "butter" }
];

var LS_NOTES = "thankyou-wall-notes-v1";
var LS_HEARTS = "thankyou-wall-hearts-v1";

function loadJSON(key, fallback) {
  try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
  catch (e) { return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
}

var mine = loadJSON(LS_NOTES, []);
if (!Array.isArray(mine)) mine = [];
var hearts = loadJSON(LS_HEARTS, {});
if (!hearts || typeof hearts !== "object") hearts = {};

var filter = "all";
var query = "";
var chosenPaper = "butter";
var spotNote = null;

var $ = function (id) { return document.getElementById(id); };

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function allNotes() { return mine.concat(SEEDED); }
function tilt(id) {
  var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 997;
  return ((h % 41) - 20) / 10; /* -2.0 .. 2.0 deg, stable per note */
}
function toast(msg) {
  var t = $("toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 3200);
}

function noteHTML(n, inSpot) {
  var hearted = !!hearts[n.id];
  var isMine = n.id.indexOf("mine-") === 0;
  return '<article class="note paper-' + esc(n.paper) + '" data-id="' + esc(n.id) + '" style="transform:rotate(' + tilt(n.id) + 'deg)">' +
    '<span class="tape" aria-hidden="true"></span>' +
    '<span class="note-cat" title="' + esc(n.cat) + '" aria-label="Category ' + esc(n.cat) + '">' + (CATS[n.cat] || "📌") + '</span>' +
    '<p class="note-to">To: ' + esc(n.to) + '</p>' +
    '<p class="note-msg">' + esc(n.msg) + '</p>' +
    '<p class="note-from">' + esc(n.from || "— anonymous") + (isMine ? " · pinned by you" : "") + '</p>' +
    (inSpot ? "" :
      '<div class="note-actions">' +
      '<button type="button" data-act="heart" class="' + (hearted ? "hearted" : "") + '" aria-pressed="' + hearted + '">' + (hearted ? "❤️ Hearted" : "🤍 Heart") + '</button>' +
      '<button type="button" data-act="share">🔗 Share</button>' +
      (isMine ? '<button type="button" data-act="remove">🗑 Remove</button>' : "") +
      '</div>') +
    '</article>';
}

function visibleNotes() {
  return allNotes().filter(function (n) {
    if (filter === "mine" && n.id.indexOf("mine-") !== 0) return false;
    if (filter !== "all" && filter !== "mine" && n.cat !== filter) return false;
    if (query) {
      var hay = (n.to + " " + n.msg + " " + (n.from || "") + " " + n.cat).toLowerCase();
      if (hay.indexOf(query) === -1) return false;
    }
    return true;
  });
}

function render() {
  var list = visibleNotes();
  $("wallGrid").innerHTML = list.map(function (n) { return noteHTML(n, false); }).join("");
  $("empty").hidden = list.length > 0;
  $("showing").textContent = list.length === allNotes().length
    ? "Showing all " + list.length + " notes on the board."
    : "Showing " + list.length + " of " + allNotes().length + " notes.";
  $("statNotes").textContent = allNotes().length;
  $("statHearts").textContent = Object.keys(hearts).filter(function (k) { return hearts[k]; }).length;
  $("statMine").textContent = mine.length;
}

function shareLink(n) {
  var payload = btoa(unescape(encodeURIComponent(JSON.stringify(
    { to: n.to, msg: n.msg, from: n.from || "", cat: n.cat, paper: n.paper }))));
  return location.origin + location.pathname + "#note=" + payload;
}
function copyText(text, doneMsg) {
  function fallback() {
    var ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast(doneMsg); }
    catch (e) { toast("Copy failed — long-press to copy manually."); }
    ta.remove();
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { toast(doneMsg); }, fallback);
  } else fallback();
}

function openSpotlight(n) {
  spotNote = n;
  $("spotBody").innerHTML = noteHTML(n, true);
  $("spotlight").hidden = false;
  $("spotClose").focus();
}
function closeSpotlight() { $("spotlight").hidden = true; spotNote = null; }

/* wall actions (delegated) */
$("wallGrid").addEventListener("click", function (e) {
  var btn = e.target.closest("button[data-act]");
  if (!btn) return;
  var id = btn.closest(".note").getAttribute("data-id");
  var note = allNotes().filter(function (n) { return n.id === id; })[0];
  if (!note) return;
  if (btn.getAttribute("data-act") === "heart") {
    hearts[id] = !hearts[id];
    if (!hearts[id]) delete hearts[id];
    saveJSON(LS_HEARTS, hearts); render();
    toast(hearts[id] ? "❤️ Hearted — saved on this device." : "Heart removed.");
  } else if (btn.getAttribute("data-act") === "share") {
    copyText(shareLink(note), "🔗 Share link copied — it opens this note spotlit.");
  } else if (btn.getAttribute("data-act") === "remove") {
    mine = mine.filter(function (n) { return n.id !== id; });
    delete hearts[id];
    saveJSON(LS_NOTES, mine); saveJSON(LS_HEARTS, hearts); render();
    toast("Note taken down from your board.");
  }
});

/* filters + search */
$("chips").addEventListener("click", function (e) {
  var chip = e.target.closest(".chip"); if (!chip) return;
  filter = chip.getAttribute("data-filter");
  Array.prototype.forEach.call($("chips").children, function (c) {
    var on = c === chip;
    c.classList.toggle("is-on", on);
    c.setAttribute("aria-pressed", on ? "true" : "false");
  });
  render();
});
$("search").addEventListener("input", function () {
  query = this.value.trim().toLowerCase(); render();
});
$("clearFilters").addEventListener("click", function () {
  query = ""; $("search").value = "";
  document.querySelector('.chip[data-filter="all"]').click();
});

/* pin form + preview */
var sw = $("swatches");
sw.innerHTML = PAPERS.map(function (p) {
  return '<button type="button" class="swatch paper-' + p + '" data-paper="' + p + '" aria-pressed="' +
    (p === chosenPaper) + '" aria-label="' + p + ' paper"></button>';
}).join("");
sw.addEventListener("click", function (e) {
  var b = e.target.closest(".swatch"); if (!b) return;
  chosenPaper = b.getAttribute("data-paper");
  Array.prototype.forEach.call(sw.children, function (s) {
    s.setAttribute("aria-pressed", s === b ? "true" : "false");
  });
  syncPreview();
});
function syncPreview() {
  $("pTo").textContent = "To: " + ($("fTo").value.trim() || "someone wonderful");
  $("pMsg").textContent = $("fMsg").value.trim() ||
    "Your words will appear here as you type — exactly as they'll sit on the board.";
  var from = $("fFrom").value.trim();
  $("pFrom").textContent = from ? (from.charAt(0) === "—" ? from : "— " + from) : "— you";
  $("preview").className = "note preview-note paper-" + chosenPaper;
  $("charCount").textContent = $("fMsg").value.length + " / 160";
}
["fTo", "fMsg", "fFrom"].forEach(function (id) { $(id).addEventListener("input", syncPreview); });

$("pinForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var to = $("fTo").value.trim(), msg = $("fMsg").value.trim();
  var err = $("formError");
  if (!to || !msg) {
    err.textContent = "A sticky note needs both — who you're thanking, and the thank-you itself.";
    err.hidden = false; return;
  }
  err.hidden = true;
  var from = $("fFrom").value.trim();
  var note = {
    id: "mine-" + Date.now().toString(36),
    to: to, msg: msg,
    from: from ? (from.charAt(0) === "—" ? from : "— " + from) : "— anonymous",
    cat: $("fCat").value, paper: chosenPaper
  };
  mine.unshift(note);
  saveJSON(LS_NOTES, mine);
  filter = "all"; query = ""; $("search").value = "";
  Array.prototype.forEach.call($("chips").children, function (c) {
    var on = c.getAttribute("data-filter") === "all";
    c.classList.toggle("is-on", on); c.setAttribute("aria-pressed", on ? "true" : "false");
  });
  render(); syncPreview();
  toast("📌 Pinned! Your note is on the wall — " + allNotes().length + " notes and counting.");
  document.getElementById("wall").scrollIntoView({ behavior: "smooth" });
  var el = document.querySelector('.note[data-id="' + note.id + '"]');
  if (el && window.gsap && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.gsap.from(el, { y: -46, rotation: 7, opacity: 0, duration: .7, ease: "back.out(1.8)" });
  }
});

/* spotlight */
$("spotlightBtn").addEventListener("click", function () {
  var list = allNotes();
  openSpotlight(list[Math.floor(Math.random() * list.length)]);
});
$("spotAnother").addEventListener("click", function () {
  var list = allNotes(), next = spotNote;
  while (list.length > 1 && next === spotNote) next = list[Math.floor(Math.random() * list.length)];
  openSpotlight(next);
});
$("spotShare").addEventListener("click", function () {
  if (spotNote) copyText(shareLink(spotNote), "🔗 Share link copied — it opens this note spotlit.");
});
$("spotClose").addEventListener("click", closeSpotlight);
$("spotlight").addEventListener("click", function (e) { if (e.target === this) closeSpotlight(); });
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && !$("spotlight").hidden) closeSpotlight();
});

/* wall actions */
$("copyWall").addEventListener("click", function () {
  var lines = ["ThankYou Wall — project #99 of the road to 100",
    allNotes().length + " notes on the board (" + mine.length + " pinned by me), " +
    Object.keys(hearts).length + " hearts given.", ""];
  allNotes().slice(0, 8).forEach(function (n) {
    lines.push("• To " + n.to + ": " + n.msg + " " + (n.from || ""));
  });
  lines.push("", "Pin yours: " + location.origin + location.pathname);
  copyText(lines.join("\n"), "📋 Wall summary copied.");
});
$("printWall").addEventListener("click", function () { window.print(); });

/* shared-note deep link: #note=<base64> */
function openShared() {
  var m = location.hash.match(/#note=([A-Za-z0-9+/=]+)/);
  if (!m) return;
  try {
    var n = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    if (n && n.to && n.msg) {
      n.id = "shared"; n.cat = CATS[n.cat] ? n.cat : "people";
      n.paper = PAPERS.indexOf(n.paper) > -1 ? n.paper : "butter";
      openSpotlight(n);
      toast("📌 Someone shared this note with you.");
    }
  } catch (e) { /* malformed link: just show the wall */ }
}

render();
syncPreview();
openShared();
