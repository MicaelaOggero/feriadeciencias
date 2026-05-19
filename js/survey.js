/* global window, document */
(function () {
  "use strict";

  var STORAGE_KEY = "healthy_survey_responses_v1";

  var els = {
    form: document.getElementById("surveyForm"),
    msg: document.getElementById("formMsg"),
    statsRoot: document.getElementById("statsRoot"),
    totalResponses: document.getElementById("totalResponses"),
    resetBtn: document.getElementById("resetSurveyBtn"),
    q_age: document.getElementById("q_age"),
    q_water: document.getElementById("q_water"),
    q_fv: document.getElementById("q_fv"),
    q_activity: document.getElementById("q_activity"),
    q_sleep: document.getElementById("q_sleep"),
    q_smoke: document.getElementById("q_smoke"),
  };

  if (!els.form) return;

  function nowIso() {
    try {
      return new Date().toISOString();
    } catch (e) {
      return String(Date.now());
    }
  }

  function readResponses() {
    var raw = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      raw = null;
    }
    if (!raw) return [];
    try {
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch (e2) {
      return [];
    }
  }

  function writeResponses(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      // Si el navegador bloquea storage, igual mostramos estadisticas de la sesion.
    }
  }

  function toAgeGroup(n) {
    if (!(n >= 10 && n <= 99)) return "sin dato";
    if (n <= 14) return "10-14";
    if (n <= 17) return "15-17";
    if (n <= 24) return "18-24";
    if (n <= 34) return "25-34";
    if (n <= 44) return "35-44";
    if (n <= 54) return "45-54";
    return "55+";
  }

  var QUESTIONS = [
    {
      key: "water",
      title: "Agua por dia",
      options: ["0-1", "2-4", "5-7", "8+"],
      labels: {
        "0-1": "0 a 1 vasos",
        "2-4": "2 a 4 vasos",
        "5-7": "5 a 7 vasos",
        "8+": "8 o mas vasos",
      },
    },
    {
      key: "fv",
      title: "Frutas y verduras",
      options: ["0", "1-2", "3-4", "5+"],
      labels: {
        "0": "0 porciones",
        "1-2": "1 a 2 porciones",
        "3-4": "3 a 4 porciones",
        "5+": "5 o mas porciones",
      },
    },
    {
      key: "activity",
      title: "Actividad fisica (semanal)",
      options: ["0", "1-2", "3-4", "5+"],
      labels: {
        "0": "0 dias",
        "1-2": "1 a 2 dias",
        "3-4": "3 a 4 dias",
        "5+": "5 o mas dias",
      },
    },
    {
      key: "sleep",
      title: "Horas de sueno",
      options: ["<6", "6-7", "8-9", "10+"],
      labels: {
        "<6": "Menos de 6",
        "6-7": "6 a 7",
        "8-9": "8 a 9",
        "10+": "10 o mas",
      },
    },
    {
      key: "smoke",
      title: "Fumas?",
      options: ["no", "sometimes", "yes"],
      labels: {
        no: "No",
        sometimes: "A veces",
        yes: "Si",
      },
    },
  ];

  function countBy(list, key, options) {
    var counts = Object.create(null);
    options.forEach(function (o) {
      counts[o] = 0;
    });
    list.forEach(function (r) {
      var v = r[key];
      if (typeof counts[v] === "number") counts[v] += 1;
    });
    return counts;
  }

  function pct(n, total) {
    if (!total) return 0;
    return Math.round((n / total) * 100);
  }

  function statBlock(question, responses) {
    var total = responses.length;
    var counts = countBy(responses, question.key, question.options);

    var bars = question.options
      .map(function (opt) {
        var n = counts[opt] || 0;
        var p = pct(n, total);
        var label = question.labels[opt] || opt;
        return (
          "<div class=\"bar\">" +
          "<div class=\"name\">" +
          esc(label) +
          "</div>" +
          "<div class=\"track\"><div class=\"fill\" style=\"width:" +
          p +
          "%\"></div></div>" +
          "<div class=\"val\">" +
          n +
          " (" +
          p +
          "%)</div>" +
          "</div>"
        );
      })
      .join("");

    return (
      "<section class=\"stat\">" +
      "<h3>" +
      esc(question.title) +
      "</h3>" +
      "<div class=\"bars\">" +
      bars +
      "</div>" +
      "</section>"
    );
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderStats(responses) {
    els.totalResponses.textContent = String(responses.length);

    if (responses.length === 0) {
      els.statsRoot.innerHTML =
        "<div class=\"empty\">Todavia no hay respuestas. Completa la encuesta para ver estadisticas.</div>";
      return;
    }

    var blocks = QUESTIONS.map(function (q) {
      return statBlock(q, responses);
    }).join("");

    // Extra: grupo por edad (solo conteo)
    var ageCounts = Object.create(null);
    responses.forEach(function (r) {
      var g = r.age_group || "sin dato";
      ageCounts[g] = (ageCounts[g] || 0) + 1;
    });
    var ageOrder = ["10-14", "15-17", "18-24", "25-34", "35-44", "45-54", "55+", "sin dato"];
    var ageTotal = responses.length;
    var ageBars = ageOrder
      .filter(function (g) {
        return ageCounts[g];
      })
      .map(function (g) {
        var n = ageCounts[g];
        var p = pct(n, ageTotal);
        return (
          "<div class=\"bar\">" +
          "<div class=\"name\">" +
          esc("Edad " + g) +
          "</div>" +
          "<div class=\"track\"><div class=\"fill\" style=\"width:" +
          p +
          "%\"></div></div>" +
          "<div class=\"val\">" +
          n +
          " (" +
          p +
          "%)</div>" +
          "</div>"
        );
      })
      .join("");

    var ageBlock =
      "<section class=\"stat\">" +
      "<h3>Distribucion por edad</h3>" +
      "<div class=\"bars\">" +
      ageBars +
      "</div>" +
      "</section>";

    els.statsRoot.innerHTML = blocks + ageBlock;
  }

  var responses = readResponses();
  renderStats(responses);

  function setMsg(text, kind) {
    els.msg.textContent = text;
    els.msg.style.color = kind === "ok" ? "rgba(94, 224, 181, 0.95)" : "rgba(255,255,255,0.70)";
  }

  function validate() {
    var age = Number(els.q_age.value);
    if (!(age >= 10 && age <= 99)) return "Ingresa una edad valida (10-99).";
    if (!els.q_water.value) return "Completa: agua por dia.";
    if (!els.q_fv.value) return "Completa: frutas y verduras.";
    if (!els.q_activity.value) return "Completa: actividad fisica.";
    if (!els.q_sleep.value) return "Completa: horas de sueno.";
    if (!els.q_smoke.value) return "Completa: fumas?";
    return "";
  }

  els.form.addEventListener("submit", function (e) {
    e.preventDefault();
    var err = validate();
    if (err) {
      setMsg(err, "err");
      return;
    }

    var ageNum = Number(els.q_age.value);
    var entry = {
      ts: nowIso(),
      age: ageNum,
      age_group: toAgeGroup(ageNum),
      water: els.q_water.value,
      fv: els.q_fv.value,
      activity: els.q_activity.value,
      sleep: els.q_sleep.value,
      smoke: els.q_smoke.value,
    };

    responses.push(entry);
    writeResponses(responses);
    renderStats(responses);

    els.form.reset();
    setMsg("Respuesta guardada. Gracias!", "ok");
  });

  els.resetBtn.addEventListener("click", function () {
    responses = [];
    writeResponses(responses);
    renderStats(responses);
    setMsg("Estadisticas borradas.", "err");
  });
})();
