const canvas = document.getElementById("graph");
const ctx = canvas.getContext("2d");
const newSequenceButton = document.getElementById("newSequence");
const termCountInput = document.getElementById("termCount");
const termCountValue = document.getElementById("termCountValue");
const formula = document.getElementById("formula");
const firstTerm = document.getElementById("firstTerm");
const limitValue = document.getElementById("limitValue");

let sequence = { a: 8, b: 5, c: 7, d: 3 };
let view = { xmin: -5, xmax: 55, ymin: -0.25, ymax: 2.35 };

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(rect.width * ratio));
  canvas.height = Math.max(1, Math.round(rect.height * ratio));
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw();
}

function width() {
  return canvas.getBoundingClientRect().width;
}

function height() {
  return canvas.getBoundingClientRect().height;
}

function xToPixel(x) {
  return ((x - view.xmin) / (view.xmax - view.xmin)) * width();
}

function yToPixel(y) {
  return ((view.ymax - y) / (view.ymax - view.ymin)) * height();
}

function term(n) {
  const { a, b, c, d } = sequence;
  return (a * n + b) / (c * n + d);
}

function limit() {
  return sequence.a / sequence.c;
}

function terms(count = 50) {
  return Array.from({ length: count }, (_, index) => {
    const n = index + 1;
    return { n, value: term(n) };
  });
}

function setView() {
  const values = terms(50).map((point) => point.value);
  values.push(limit(), 0);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  view = {
    xmin: -5,
    xmax: 55,
    ymin: min - span * 0.28,
    ymax: max + span * 0.55
  };
}

function niceStep(span) {
  const rough = span / 5;
  const power = 10 ** Math.floor(Math.log10(rough));
  const scaled = rough / power;
  if (scaled < 1.5) return power;
  if (scaled < 3) return 2 * power;
  if (scaled < 7) return 5 * power;
  return 10 * power;
}

function drawGrid() {
  ctx.clearRect(0, 0, width(), height());
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width(), height());

  ctx.strokeStyle = "#dbe1ee";
  ctx.lineWidth = 1;

  for (let x = 0; x <= 50; x += 10) {
    const px = xToPixel(x);
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, height());
    ctx.stroke();
  }

  const yStep = niceStep(view.ymax - view.ymin);
  for (let y = Math.ceil(view.ymin / yStep) * yStep; y <= view.ymax; y += yStep) {
    const py = yToPixel(y);
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(width(), py);
    ctx.stroke();
  }
}

function drawAxes() {
  const zeroX = xToPixel(0);
  const zeroY = yToPixel(0);

  ctx.strokeStyle = "#35363b";
  ctx.fillStyle = "#35363b";
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(zeroX, height());
  ctx.lineTo(zeroX, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(zeroX - 10, 43);
  ctx.lineTo(zeroX, 8);
  ctx.lineTo(zeroX + 10, 43);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, zeroY);
  ctx.lineTo(width() - 8, zeroY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(width() - 40, zeroY - 10);
  ctx.lineTo(width() - 8, zeroY);
  ctx.lineTo(width() - 40, zeroY + 10);
  ctx.closePath();
  ctx.fill();

  ctx.font = "700 36px Georgia, serif";
  ctx.fillText("y", zeroX + 16, 58);
  ctx.fillText("x", width() - 48, zeroY - 12);

  ctx.font = "700 24px Georgia, serif";
  ctx.fillText("0", zeroX - 30, zeroY + 32);

  for (let x = 10; x <= 50; x += 10) {
    const px = xToPixel(x);
    ctx.beginPath();
    ctx.moveTo(px, zeroY - 7);
    ctx.lineTo(px, zeroY + 7);
    ctx.stroke();
    ctx.fillText(String(x), px - 10, zeroY + 32);
  }

  const yStep = 0.5;
  for (let y = Math.ceil(view.ymin / yStep) * yStep; y <= view.ymax; y += yStep) {
    if (Math.abs(y) < 1e-8) continue;
    const py = yToPixel(y);
    if (py < 18 || py > height() - 18) continue;
    ctx.beginPath();
    ctx.moveTo(zeroX - 7, py);
    ctx.lineTo(zeroX + 7, py);
    ctx.stroke();
    ctx.fillText(formatNumber(y, 2), zeroX - 50, py + 8);
  }
}

function drawLimitLine() {
  const y = yToPixel(limit());
  ctx.strokeStyle = "#d64c5c";
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(xToPixel(0), y);
  ctx.lineTo(xToPixel(50), y);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawPoints() {
  const count = Number(termCountInput.value);
  const shown = terms(count);

  for (const point of shown) {
    const px = xToPixel(point.n);
    const py = yToPixel(point.value);
    ctx.beginPath();
    ctx.arc(px, py, 11, 0, Math.PI * 2);
    ctx.fillStyle = "#7446ad";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#111111";
    ctx.stroke();
  }
}

function formatSigned(value, variable) {
  if (value === 0) return "";
  const sign = value > 0 ? " + " : " - ";
  return `${sign}${Math.abs(value)}${variable}`;
}

function linearText(coef, constant) {
  const lead = coef === 1 ? "n" : coef === -1 ? "-n" : `${coef}n`;
  return `${lead}${formatSigned(constant, "")}`;
}

function fractionHtml(top, bottom) {
  return `<span class="frac"><span class="top">${top}</span><span class="bottom">${bottom}</span></span>`;
}

function formatNumber(value, digits = 1) {
  const rounded = Number(value.toFixed(digits));
  return String(rounded);
}

function updateReadouts() {
  const { a, b, c, d } = sequence;
  termCountValue.textContent = termCountInput.value;
  formula.innerHTML = `a<sub>n</sub> = ${fractionHtml(linearText(a, b), linearText(c, d))}`;
  firstTerm.innerHTML = `a<sub>1</sub> = ${formatNumber(term(1), 2)}`;
  limitValue.innerHTML = `limit = ${fractionHtml(String(a), String(c))} = ${formatNumber(limit(), 3)}`;
}

function draw() {
  drawGrid();
  drawLimitLine();
  drawAxes();
  drawPoints();
  updateReadouts();
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomSequence() {
  let candidate;
  do {
    candidate = {
      a: randomInt(1, 9),
      b: randomInt(-8, 8),
      c: randomInt(2, 9),
      d: randomInt(-8, 8)
    };
  } while (
    candidate.c === 0 ||
    Array.from({ length: 50 }, (_, index) => candidate.c * (index + 1) + candidate.d).some((denom) => denom === 0)
  );
  return candidate;
}

newSequenceButton.addEventListener("click", () => {
  sequence = randomSequence();
  termCountInput.value = "1";
  setView();
  draw();
});

termCountInput.addEventListener("input", draw);
window.addEventListener("resize", resizeCanvas);

setView();
resizeCanvas();
