const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function run() {
  const out = $("results");
  let r;
  try {
    r = ToolA.calculateBasementMoisture({
      areaSqFt: Number($("area").value),
      ceilingHeightFt: Number($("ceil").value),
      tempF: Number($("temp").value),
      currentRh: Number($("rh").value),
      targetRh: Number($("target").value),
      condition: $("cond").value,
      crawlspaceVented: $("vent").checked,
    });
  } catch (e) {
    out.innerHTML = '<div class="err">' + esc(e.message) + "</div>";
    return;
  }
  const risk = r.condensationRisk.toLowerCase();
  out.innerHTML =
    '<div class="result-head"><div><div class="lbl">Recommended dehumidifier</div><div class="big">' + r.recommendedPintsPerDay + ' <span style="font-size:16px;font-weight:600">pints/day</span></div></div>' +
    '<span class="badge ' + risk + '">' + esc(r.condensationRisk) + " condensation risk</span></div>" +
    '<p style="margin:0 0 12px;font-weight:600">' + esc(r.recommendedUnitTier) + "</p>" +
    '<div class="metrics four">' +
      '<div class="metric"><strong>' + r.dewPointF + '°F</strong><span>Dew point</span></div>' +
      '<div class="metric"><strong>' + r.grainsPerPoundCurrent + '</strong><span>Grains/lb now</span></div>' +
      '<div class="metric"><strong>' + r.grainsPerPoundTarget + '</strong><span>Grains/lb at target</span></div>' +
      '<div class="metric"><strong>' + r.estimatedDailyKwh + ' kWh</strong><span>Estimated daily energy</span></div>' +
    "</div>" +
    '<div class="metrics">' +
      '<div class="metric"><strong>' + r.volumeCuFt.toLocaleString() + ' cu ft</strong><span>Basement volume</span></div>' +
      '<div class="metric"><strong>' + r.currentRh + '% → ' + r.targetRh + '%</strong><span>Humidity change</span></div>' +
      '<div class="metric"><strong style="font-size:14px">' + esc(r.conditionLabel.split(" (")[0]) + '</strong><span>Condition</span></div>' +
    "</div>" +
    '<h3 class="sec">Guidance</h3><ul class="list">' + r.guidance.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" +
    '<p class="disc">' + esc(r.disclaimer) + "</p>";
}
["area", "ceil", "temp", "rh", "target", "cond", "vent"].forEach((id) => { $(id).addEventListener("input", run); $(id).addEventListener("change", run); });
run();
