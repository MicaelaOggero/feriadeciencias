/* global window, document, PLAYERS */
(function () {
  "use strict";

  var els = {
    searchInput: document.getElementById("searchInput"),
    teamSelect: document.getElementById("teamSelect"),
    sortSelect: document.getElementById("sortSelect"),
    resetBtn: document.getElementById("resetBtn"),
    cards: document.getElementById("cards"),
    resultsMeta: document.getElementById("resultsMeta"),
  };

  if (!els.cards) return;

  var state = {
    q: "",
    team: "all",
    sort: "name_asc",
  };

  function uniqTeams(players) {
    var map = Object.create(null);
    players.forEach(function (p) {
      map[p.team] = true;
    });
    return Object.keys(map).sort(function (a, b) {
      return a.localeCompare(b);
    });
  }

  function setTeamOptions() {
    var teams = uniqTeams(PLAYERS);
    els.teamSelect.innerHTML = "";

    var optAll = document.createElement("option");
    optAll.value = "all";
    optAll.textContent = "Todas";
    els.teamSelect.appendChild(optAll);

    teams.forEach(function (t) {
      var opt = document.createElement("option");
      opt.value = t;
      opt.textContent = t;
      els.teamSelect.appendChild(opt);
    });
  }

  function normalize(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function applyFilters() {
    var q = normalize(state.q);
    var team = state.team;
    var list = PLAYERS.slice();

    if (team !== "all") {
      list = list.filter(function (p) {
        return p.team === team;
      });
    }

    if (q) {
      list = list.filter(function (p) {
        var hay = normalize(p.name + " " + p.team + " " + p.position + " " + p.club);
        return hay.indexOf(q) !== -1;
      });
    }

    list.sort(function (a, b) {
      switch (state.sort) {
        case "age_asc":
          return a.age - b.age;
        case "age_desc":
          return b.age - a.age;
        case "goals_desc":
          return b.goals - a.goals;
        case "name_asc":
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return list;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function cardHtml(p, index) {
    var delay = Math.min(220, index * 45);
    return (
      "<article class=\"card\" style=\"animation-delay:" +
      delay +
      "ms\">" +
      "<div class=\"card-media\">" +
      "<img src=\"" +
      esc(p.image) +
      "\" alt=\"" +
      esc(p.name) +
      "\" loading=\"lazy\" />" +
      "<div class=\"badge\">" +
      esc(p.team) +
      "</div>" +
      "</div>" +
      "<div class=\"card-body\">" +
      "<div class=\"card-title\">" +
      "<h3>" +
      esc(p.name) +
      "</h3>" +
      "<span class=\"tiny\">" +
      esc(p.position) +
      "</span>" +
      "</div>" +
      "<p class=\"card-sub\">Club: " +
      esc(p.club) +
      "</p>" +
      "<div class=\"kv\">" +
      "<div class=\"k\"><span>Edad</span><strong>" +
      esc(p.age) +
      "</strong></div>" +
      "<div class=\"k\"><span>Goles</span><strong>" +
      esc(p.goals) +
      "</strong></div>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function render() {
    var list = applyFilters();
    els.resultsMeta.textContent = list.length + (list.length === 1 ? " resultado" : " resultados");

    if (list.length === 0) {
      els.cards.innerHTML =
        "<div class=\"empty\">No hay coincidencias. Proba con otro nombre o seleccion.</div>";
      return;
    }

    els.cards.innerHTML = list.map(cardHtml).join("");
  }

  function reset() {
    state.q = "";
    state.team = "all";
    state.sort = "name_asc";
    els.searchInput.value = "";
    els.teamSelect.value = "all";
    els.sortSelect.value = "name_asc";
    render();
  }

  setTeamOptions();
  reset();

  els.searchInput.addEventListener("input", function (e) {
    state.q = e.target.value;
    render();
  });

  els.teamSelect.addEventListener("change", function (e) {
    state.team = e.target.value;
    render();
  });

  els.sortSelect.addEventListener("change", function (e) {
    state.sort = e.target.value;
    render();
  });

  els.resetBtn.addEventListener("click", reset);
})();
