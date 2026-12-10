/* Quiz page: quiz.html?set=<id> shows one quiz with every question on the page, in three parts:
     True / False                 - checked when you press "Check answers"
     Multiple choice           - one answer (radio) or select-all (checkbox, all-or-nothing); checked the same way
     Short answer                - short, fill-in and calculation questions; press "Reveal answer" to see the answer
   Data: window.QUIZ_BUNDLE from quizzes/bundle.js. Best objective score per quiz is kept in localStorage. */
(function () {
  "use strict";
  const B = window.QUIZ_BUNDLE || { sets: [] };
  const params = new URLSearchParams(location.search);
  const root = document.getElementById("quiz");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const L = "ABCDEFGH";
  const math = (el) => { if (window.renderMathInElement) window.renderMathInElement(el, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false }); };

  const set = B.sets.find((s) => s.id === params.get("set"));
  if (!set) {
    root.innerHTML = `<section class="slide"><header><h2>Quiz not found</h2></header><div class="body"><a href="index.html">Back to all quizzes</a></div></section>`;
    return;
  }
  const syn = (set.origin || "synthetic") === "synthetic";
  document.title = `${set.id} ${set.title} - Applied NLP practice`;
  document.getElementById("qtitle").textContent = (syn ? set.id + " " : "") + set.title;
  document.getElementById("qsub").innerHTML = `${set.questions.length} questions &middot; ${esc(set.source)}`;

  const tf = set.questions.filter((q) => q.type === "tf");
  const mc = set.questions.filter((q) => q.type === "mc" || q.type === "multi");
  const sa = set.questions.filter((q) => ["short", "fill", "calc"].includes(q.type));
  let n = 0;

  function revealText(q) {
    if (q.type === "short") return q.model || "";
    if (q.type === "fill") return [].concat(q.answer).join("  /  ");
    if (q.type === "calc") return String(q.answer);
    return "";
  }

  function qBlock(q) {
    n += 1;
    const id = "q" + n;
    let h = `<div class="qitem" id="${id}" data-qid="${esc(q.id)}"><div class="qnum">${n}.</div><div class="qmain">` +
      `<p class="qtext">${fmt(q.q)}${q.type === "multi" ? ' <span class="note">(select all that apply)</span>' : ""}</p>`;
    if (q.code) h += `<pre class="code">${esc(q.code)}</pre>`;
    if (q.type === "tf") {
      h += `<ul class="options inline">` + ["True", "False"].map((t, k) =>
        `<li><label><input type="radio" name="${id}" value="${k === 0}"> <span>${t}</span></label></li>`).join("") + `</ul>`;
    } else if (q.type === "mc" || q.type === "multi") {
      const kind = q.type === "multi" ? "checkbox" : "radio";
      h += `<ul class="options">` + q.options.map((o, k) =>
        `<li><label><input type="${kind}" name="${id}" value="${k}"> <span class="letter">${L[k]})</span><span>${fmt(o)}</span></label></li>`).join("") + `</ul>`;
    } else {
      h += `<button class="btn ghost reveal" data-for="${id}">Reveal answer</button>` +
        `<div class="feedback info answerbox" hidden><div class="verdict">Answer</div><div class="model">${fmt(revealText(q))}</div>` +
        (q.keywords && q.keywords.length ? `<div class="note">Key points: ${q.keywords.map(esc).join(" · ")}</div>` : "") +
        (q.explain ? `<div class="explain">${fmt(q.explain)}</div>` : "") + `</div>`;
    }
    if (q.type !== "short" && q.type !== "fill" && q.type !== "calc") h += `<div class="fbslot"></div>`;
    return h + `</div></div>`;
  }

  let partNo = 0;
  function part(title, qs, note) {
    if (!qs.length) return "";
    partNo += 1;
    return `<section class="slide"><header><h2>Part ${partNo} – ${title}</h2><span class="meta">${qs.length} question${qs.length > 1 ? "s" : ""}</span></header>` +
      `<div class="body">${note ? `<p class="note">${note}</p>` : ""}${qs.map(qBlock).join("")}</div>` +
      `<footer><span>${esc(set.module_title || "")}</span><span>${esc(set.id)}${syn ? " · SYNTHETIC" : " · " + esc(set.license)}</span></footer></section>`;
  }

  const objective = tf.length + mc.length;
  root.innerHTML =
    part("True / False", tf, "") +
    part("Multiple choice", mc, "") +
    part("Short answer", sa, "Answer in your head or on paper, then reveal the answer to compare.") +
    `<section class="slide"><header><h2>Score</h2><span class="meta" id="best"></span></header><div class="body">` +
    `<div class="controls">` +
    (objective ? `<button class="btn red" id="check">Check answers</button>` : "") +
    (sa.length ? `<button class="btn ghost" id="revealAll">Reveal all short answers</button>` : "") +
    `<button class="btn ghost" id="reset">Reset</button><a class="btn ghost" href="index.html">All quizzes</a></div>` +
    `<div id="score"></div></div><footer><span>Applied NLP practice (unofficial)</span><span>Scores stay in this browser</span></footer></section>`;

  const all = [...tf, ...mc, ...sa];
  const items = [...root.querySelectorAll(".qitem")];
  const byId = (el) => all[items.indexOf(el)];
  const KEY = "anlp_best_" + set.id;
  const showBest = () => { let b = null; try { b = localStorage.getItem(KEY); } catch (e) {} document.getElementById("best").textContent = b ? `best ${b}%` : ""; };
  showBest();

  root.querySelectorAll(".reveal").forEach((b) => b.addEventListener("click", () => {
    const box = b.nextElementSibling; box.hidden = !box.hidden;
    b.textContent = box.hidden ? "Reveal answer" : "Hide answer";
    if (!box.hidden) math(box);
  }));
  const ra = document.getElementById("revealAll");
  if (ra) ra.addEventListener("click", () => root.querySelectorAll(".reveal").forEach((b) => { if (b.nextElementSibling.hidden) b.click(); }));

  function check() {
    let right = 0;
    items.forEach((el) => {
      const q = byId(el);
      if (!["tf", "mc", "multi"].includes(q.type)) return;
      const picked = [...el.querySelectorAll("input:checked")].map((i) => i.value);
      let ok, key;
      if (q.type === "tf") { ok = picked[0] === String(q.answer); key = q.answer ? "True" : "False"; }
      else if (q.type === "mc") { ok = picked[0] === String(q.answer); key = L[q.answer] + ") " + q.options[q.answer]; }
      else { const want = [...q.answer].map(String).sort().join(","); ok = picked.sort().join(",") === want; key = q.answer.map((k) => L[k] + ") " + q.options[k]).join("; "); }
      if (ok) right += 1;
      el.querySelectorAll("label").forEach((lab) => {
        const v = lab.querySelector("input").value;
        const isKey = q.type === "tf" ? v === String(q.answer) : q.type === "mc" ? v === String(q.answer) : q.answer.map(String).includes(v);
        lab.classList.toggle("right", isKey);
        lab.classList.toggle("wrong", !isKey && lab.querySelector("input").checked);
      });
      const fb = el.querySelector(".fbslot");
      fb.innerHTML = `<div class="feedback ${ok ? "ok" : "bad"}"><div class="verdict">${ok ? "Correct." : picked.length ? "Not quite." : "Not answered."}</div>` +
        (ok ? "" : `<div>Answer: <b>${fmt(key)}</b></div>`) + (q.explain ? `<div class="explain">${fmt(q.explain)}</div>` : "") + `</div>`;
      math(fb);
    });
    const pct = Math.round(100 * right / objective);
    document.getElementById("score").innerHTML = `<div class="score-big">${right} / ${objective}</div>` +
      `<p class="note">${pct}% on true/false and multiple choice. Short answers are not scored; reveal them to compare.</p>`;
    try { const b = +localStorage.getItem(KEY) || 0; if (pct > b) localStorage.setItem(KEY, pct); } catch (e) {}
    showBest();
  }
  const ck = document.getElementById("check");
  if (ck) ck.addEventListener("click", check);
  document.getElementById("reset").addEventListener("click", () => {
    root.querySelectorAll("input").forEach((i) => { i.checked = false; });
    root.querySelectorAll("label").forEach((l) => l.classList.remove("right", "wrong"));
    root.querySelectorAll(".fbslot").forEach((f) => { f.innerHTML = ""; });
    root.querySelectorAll(".reveal").forEach((b) => { b.nextElementSibling.hidden = true; b.textContent = "Reveal answer"; });
    document.getElementById("score").innerHTML = "";
    window.scrollTo(0, 0);
  });

  const go = () => math(root);
  if (window.renderMathInElement) go(); else window.addEventListener("load", go);
})();
