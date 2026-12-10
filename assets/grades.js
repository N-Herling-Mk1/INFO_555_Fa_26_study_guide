/* Grade calculator for the course structure (INFO 555 graduate weights from the syllabus):
   programming assignments 53% (points-weighted: 70/70/70/110/110 + two 50-point graduate tasks = 530),
   assignment quizzes 12% (120 points), lecture quizzes 20% (graded 10-point quizzes), final exam 15% (150 points).
   Inside each category the grade is earned points / possible points of GRADED items, as D2L shows it.
   Scores stay in this browser (localStorage); nothing is uploaded. Letter cutoffs are editable. */
(function () {
  "use strict";
  const CATS = [
    { id: "prog", name: "Programming assignments", w: 53, items: [
      ["Programming 1: Text Pre-processing", 70, /^programming 1\b/], ["Programming 2: Semantic Textual Similarity", 70, /^programming 2\b/],
      ["Programming 3: Text Classification", 70, /^programming 3\b/], ["Programming 4: Sequence Labeling", 110, /^programming 4: seq/],
      ["Programming 4: Graduate Student Assignment", 50, /^programming 4: grad/], ["Programming 5: Pre-trained Language Models", 110, /^programming 5: pre/],
      ["Programming 5: Graduate Student Assignment", 50, /^programming 5: grad/]] },
    { id: "aq", name: "Assignment quizzes", w: 12, items: [
      ["Assignment 1", 20, /^assignment 1$/], ["Assignment 2", 20, /^assignment 2$/], ["Assignment 3", 20, /^assignment 3$/],
      ["Assignment 4", 20, /^assignment 4$/], ["Assignment 4 Graduate Student", 10, /^assignment 4 grad/],
      ["Assignment 5", 20, /^assignment 5$/], ["Assignment 5 Graduate Student", 10, /^assignment 5 grad/]] },
    { id: "lq", name: "Lecture quizzes", w: 20, items: ["0.0", "1.2", "1.3", "2.1", "2.2", "2.4", "3.1 Quiz 1", "3.1 Quiz 2", "3.2", "4.1", "4.2",
      "4.3", "4.5", "4.6", "5.1", "5.2", "5.3", "6.1", "6.2 Quiz 1", "6.2 Quiz 2", "6.3"].map((n) => {
        const label = /Quiz \d$/.test(n) ? n : n + " Quiz";
        const re = new RegExp("^" + label.toLowerCase().replace(/\./g, "\\.") + "$");
        return [label, 10, re];
      }) },
    { id: "final", name: "Final exam", w: 15, items: [["Final Exam", 150, /^final exam$/]] },
  ];
  const KEY = "anlp_grades_v1";
  const $ = (s) => document.querySelector(s);
  let S = { scores: {}, cut: { A: 90, B: 80, C: 70, D: 60 }, final: null };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const f2 = (x) => (Math.round(x * 100) / 100).toFixed(2);

  function catPct(c, overrideFinal) {
    let e = 0, p = 0;
    c.items.forEach(([name, max]) => {
      let v = S.scores[name];
      if (c.id === "final" && overrideFinal != null) v = overrideFinal;
      if (v === "" || v == null || isNaN(+v)) return;
      e += +v; p += max;
    });
    return p ? { pct: (100 * e) / p, e, p } : null;
  }

  function course(finalPts) {
    let tot = 0, wGraded = 0;
    CATS.forEach((c) => {
      const r = catPct(c, c.id === "final" ? finalPts : null);
      if (r) { tot += (c.w * r.pct) / 100; wGraded += c.w; }
    });
    return { tot, wGraded };
  }

  function letter(x) { const c = S.cut; return x >= c.A ? "A" : x >= c.B ? "B" : x >= c.C ? "C" : x >= c.D ? "D" : "E"; }

  function build() {
    $("#cats").innerHTML = CATS.map((c) => `<section class="slide"><header><h2>${c.name}</h2><span class="meta">${c.w}% of the course</span></header>` +
      `<div class="body"><table class="grades"><tr><th>Item</th><th class="num">Earned</th><th class="num">Possible</th></tr>` +
      c.items.map(([name, max]) => `<tr><td>${name}</td><td class="num"><input data-n="${name}" type="number" step="0.5" min="0" max="${max}" value="${S.scores[name] ?? ""}"${c.id === "final" ? ' id="finalInput"' : ""}></td><td class="num">${max}</td></tr>`).join("") +
      `<tr><th>Category</th><th class="num" id="c_${c.id}">-</th><th class="num"></th></tr></table></div>` +
      `<footer><span>Empty = not graded yet (left out, as D2L does)</span><span></span></footer></section>`).join("");
    document.querySelectorAll("#cats input").forEach((el) => (el.oninput = () => { S.scores[el.dataset.n] = el.value; save(); update(); }));
    ["A", "B", "C", "D"].forEach((k) => { const el = $("#cut" + k); el.value = S.cut[k]; el.oninput = () => { S.cut[k] = +el.value; save(); update(); }; });
    $("#finalSlider").oninput = (e) => { S.final = +e.target.value; save(); update(); };
    $("#paste").onclick = parsePaste;
    $("#clear").onclick = () => { if (confirm("Clear all scores stored in this browser?")) { S.scores = {}; S.final = null; save(); build(); update(); } };
  }

  function update() {
    CATS.forEach((c) => { const r = catPct(c); $("#c_" + c.id).textContent = r ? `${f2(r.pct)} %` : "-"; });
    const sl = $("#finalSlider");
    const fv = S.final != null ? S.final : (S.scores["Final Exam"] !== "" && S.scores["Final Exam"] != null ? +S.scores["Final Exam"] : 120);
    sl.value = fv;
    const withF = course(fv);
    const finalW = CATS.find((c) => c.id === "final").w;
    const otherW = CATS.filter((c) => c.id !== "final" && catPct(c)).reduce((a, c) => a + c.w, 0);
    const banked = CATS.filter((c) => c.id !== "final").reduce((a, c) => { const r = catPct(c); return a + (r ? (c.w * r.pct) / 100 : 0); }, 0);
    $("#kBank").textContent = f2(banked);
    $("#kBankL").textContent = `points banked of ${otherW} possible (before the final)`;
    $("#kFinal").textContent = `${fv} / 150`;
    $("#kFinalL").textContent = `final exam = ${f2((100 * fv) / 150)} %`;
    $("#kCourse").textContent = `${f2(withF.tot)} %`;
    $("#kLetter").textContent = letter(withF.tot);
    // final points needed for each cutoff, assuming every other category is complete as entered
    $("#need").innerHTML = ["A", "B", "C", "D"].map((k) => {
      const needPct = ((S.cut[k] - banked) * 100) / finalW;
      const pts = Math.ceil((needPct / 100) * 150 * 10) / 10;
      const txt = needPct <= 0 ? "already secured (even with 0 on the final)" : needPct > 100 ? "not reachable" : `${pts} / 150 (${f2(needPct)} %)`;
      return `<tr><td>${k} (≥ ${S.cut[k]} %)</td><td class="num">${txt}</td></tr>`;
    }).join("");
  }

  function parsePaste() {
    const lines = $("#pasteBox").value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const items = CATS.flatMap((c) => c.items.map(([name, max, re]) => ({ name, max, re })));
    let last = null, n = 0;
    lines.forEach((l) => {
      const low = l.toLowerCase().replace(/classifcation/, "classification").replace(/\s+/g, " ");
      const it = items.find((x) => x.re.test(low));
      if (it) { last = it; return; }
      const m = l.match(/^(-|\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
      if (m && last) { S.scores[last.name] = m[1] === "-" ? "" : m[1]; n++; last = null; }
    });
    save(); build(); update();
    $("#pasteMsg").textContent = n ? `Read ${n} scores from the pasted grades.` : "No scores recognised - paste the D2L Grades page text (item name lines followed by 'x / y' lines).";
  }

  build(); update();
})();
