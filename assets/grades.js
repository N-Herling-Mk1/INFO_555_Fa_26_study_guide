/* Grade page. Reads window.MY_GRADES (assets/my_grades.js).
   Category % = earned / possible over the listed (graded) items. Course grade = sum of weight x category %.
   Banked = course points from every category except the final; the final adds weight x final %. */
(function () {
  "use strict";
  const G = window.MY_GRADES;
  const $ = (s) => document.getElementById(s);
  const f2 = (x) => (Math.round(x * 100) / 100).toFixed(2);
  const down2 = (x) => (Math.floor(x * 100 + 1e-7) / 100).toFixed(2);   // course % shown truncated, so 89.999 reads 89.99 (B), never a rounded-up 90.00
  const up2 = (x) => (Math.ceil(x * 100 - 1e-7) / 100).toFixed(2);       // "needed" scores rounded up
  if (!G) {
    $("gsub").textContent = "No grade data: add assets/my_grades.js (see README).";
    return;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const cats = G.categories.map((c) => {
    const earned = c.items.reduce((a, it) => a + it[1], 0), possible = c.items.reduce((a, it) => a + it[2], 0);
    const pct = possible ? earned / possible : 0;
    return { ...c, earned, possible, pct, pts: c.weight * pct };
  });
  const banked = cats.reduce((a, c) => a + c.pts, 0);
  const wOther = cats.reduce((a, c) => a + c.weight, 0);
  const F = G.final;
  const course = (finalPct) => banked + F.weight * finalPct / 100;
  const letter = (x) => { for (const [l, cut] of G.cutoffs) if (x >= cut - 1e-9) return l; return G.cutoffs[G.cutoffs.length - 1][0]; };

  $("gkick").textContent = `${G.course} · updated ${G.updated}`;
  $("gsub").textContent = `${f2(banked)} of ${wOther} points banked · final exam = ${F.weight}% (${F.points} pts)`;
  $("banked").textContent = `${f2(banked)} / ${wOther}`;

  // earned table
  $("cats").innerHTML = cats.map((c) =>
    `<tr><td>${esc(c.name)}</td><td class="num">${c.weight}%</td><td class="num">${c.earned} / ${c.possible}</td>` +
    `<td class="num">${f2(100 * c.pct)}%</td><td class="num">${f2(c.pts)}</td></tr>`).join("") +
    `<tr><td>${esc(F.name)}</td><td class="num">${F.weight}%</td><td class="num">– / ${F.points}</td><td class="num">–</td><td class="num">–</td></tr>` +
    `<tr class="total"><td>Banked before the final</td><td class="num">${wOther}%</td><td></td><td></td><td class="num">${f2(banked)}</td></tr>`;
  $("items").innerHTML = cats.map((c) =>
    `<div><h3>${esc(c.name)}</h3><table class="data"><tbody>` +
    c.items.map((it) => `<tr><td>${esc(it[0])}</td><td class="num">${it[1]} / ${it[2]}</td></tr>`).join("") +
    `</tbody></table></div>`).join("");

  // 0..100 in 5% steps; highlight the first row that reaches each letter
  const firstHit = {};
  let rows = "";
  for (let p = 0; p <= 100; p += 5) {
    const c = course(p), l = letter(c);
    const isFirst = !(l in firstHit); if (isFirst) firstHit[l] = p;
    rows += `<tr class="${isFirst && p > 0 ? "hit" : ""}" data-p="${p}"><td class="num" style="text-align:left">${p}%</td>` +
      `<td class="num">${f2(F.points * p / 100)}</td><td class="num">${down2(c)}%</td><td class="num">${l}</td></tr>`;
  }
  $("steps").innerHTML = rows;
  const needA = Math.max(0, (G.cutoffs[0][1] - banked) / F.weight * 100);
  $("stepsNote").textContent = needA > 100
    ? `An ${G.cutoffs[0][0]} is out of reach (needs ${up2(needA)}% on the final).`
    : `${G.cutoffs[0][0]} (≥ ${G.cutoffs[0][1]}%) needs ${up2(needA)}% on the final = ${up2(F.points * needA / 100)} / ${F.points} points. ` +
      `Highlighted rows: first step that reaches a new letter. Cutoffs assumed ${G.cutoffs.slice(0, -1).map((c) => c[0] + " " + c[1]).join(" · ")}; edit them in assets/my_grades.js.`;

  // calculator
  const pts = $("inPts"), pct = $("inPct");
  function show(p) {
    if (p == null || isNaN(p)) { $("outCourse").textContent = "–"; $("outLetter").textContent = "–"; mark(null); return; }
    p = Math.min(100, Math.max(0, p));
    const c = course(p);
    $("outCourse").textContent = down2(c) + "%";
    $("outLetter").textContent = letter(c);
    mark(p);
  }
  function mark(p) {
    document.querySelectorAll("#steps tr").forEach((tr) => tr.classList.toggle("mark", p != null && +tr.dataset.p === Math.floor(p / 5) * 5));
  }
  pts.addEventListener("input", () => {
    const v = parseFloat(pts.value);
    pct.value = isNaN(v) ? "" : f2(100 * v / F.points);
    show(isNaN(v) ? null : 100 * v / F.points);
  });
  pct.addEventListener("input", () => {
    const v = parseFloat(pct.value);
    pts.value = isNaN(v) ? "" : f2(F.points * v / 100);
    show(isNaN(v) ? null : v);
  });
  $("inWt").value = `${F.weight}%`;   // fixed weight of the final, from my_grades.js
})();
