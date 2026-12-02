document.addEventListener("DOMContentLoaded", async () => {
  const ordenEquipo =
    Number(document.body.getAttribute("data-equipo-orden")) || 1;

  // 1. Contadores automáticos de entrenadores y jugadores
  const coachesBody = document.getElementById("coachesTableBody");
  const playersBody = document.getElementById("playersTableBody");
  const coachesCountEl = document.getElementById("coachesCount");
  const playersCountEl = document.getElementById("playersCount");

  if (coachesBody && coachesCountEl) {
    coachesCountEl.textContent = coachesBody.querySelectorAll("tr").length;
  }
  if (playersBody && playersCountEl) {
    playersCountEl.textContent = playersBody.querySelectorAll("tr").length;
  }

  function renderInsigniaEquipo(nombre, tamano) {
    const nombreEquipo = String(nombre || "").trim();
    const esGoiztiri = nombreEquipo.toLocaleLowerCase("es").includes("goiztiri");

    if (esGoiztiri) {
      return `<img src="../img/escudo.png" alt="${nombreEquipo}" class="team-badge team-badge--${tamano}">`;
    }

    const inicial = Array.from(nombreEquipo)[0] || "?";
    return `<span class="team-badge team-badge--${tamano} team-badge--opponent">${inicial.toLocaleUpperCase("es")}</span>`;
  }

  // 2. Obtener resultados y próximos partidos (Firestore con fallback a datos-club.js)
  let resultados =
    typeof ULTIMOS_RESULTADOS_8_EQUIPOS !== "undefined"
      ? ULTIMOS_RESULTADOS_8_EQUIPOS
      : [];
  let proximos =
    typeof PROXIMOS_PARTIDOS !== "undefined" ? PROXIMOS_PARTIDOS : [];

  if (
    typeof firebase !== "undefined" &&
    typeof FIREBASE_CONFIG !== "undefined" &&
    FIREBASE_CONFIG.apiKey &&
    !FIREBASE_CONFIG.apiKey.startsWith("TU_")
  ) {
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(FIREBASE_CONFIG);
      }
      const db = firebase.firestore();

      const [resSnap, proxSnap] = await Promise.all([
        db.collection("resultados_equipos").orderBy("orden", "asc").get(),
        db.collection("proximos_partidos").get(),
      ]);

      if (!resSnap.empty) {
        resultados = resSnap.docs.map((d) => d.data());
      }
      if (!proxSnap.empty) {
        proximos = proxSnap.docs.map((d) => d.data());
      }
    } catch (err) {
      console.warn("Usando datos locales en ficha de equipo:", err);
    }
  }

  // 3. Pintar caja de ÚLTIMO RESULTADO
  const lastBox = document.getElementById("teamLastResultBox");
  const equipoData =
    resultados.find((r) => Number(r.orden) === ordenEquipo) ||
    resultados[ordenEquipo - 1] ||
    null;

  if (lastBox) {
    if (!equipoData) {
      lastBox.innerHTML = `<p style="margin:0; color:#64748b;">No hay resultado registrado para este equipo.</p>`;
    } else if (equipoData.descansa) {
      lastBox.innerHTML = `
                <div class="team-match-meta">
                    <span class="team-match-label">${equipoData.equipoLabel || "EQUIPO"}</span>
                    <span class="team-match-date">${equipoData.fecha || "JORNADA"}</span>
                </div>
                <div class="team-rest-box">
                    <i class="fa-solid fa-mug-hot"></i>
                    <strong>ESTA JORNADA DESCANSA</strong>
                    <span>Sin partido disputado esta jornada.</span>
                </div>
            `;
    } else {
      const gLocal = Number(equipoData.golesLocal ?? 0);
      const gVisit = Number(equipoData.golesVisitante ?? 0);
      const esLocal = Boolean(equipoData.esLocalClub);
      const golesClub = esLocal ? gLocal : gVisit;
      const golesRival = esLocal ? gVisit : gLocal;

      let estadoTexto = "EMPATE";
      let estadoClase = "estado-empate";
      if (golesClub > golesRival) {
        estadoTexto = "VICTORIA";
        estadoClase = "estado-victoria";
      } else if (golesClub < golesRival) {
        estadoTexto = "DERROTA";
        estadoClase = "estado-derrota";
      }

      lastBox.innerHTML = `
                <div class="team-match-meta">
                    <span class="team-match-label">${equipoData.equipoLabel || "EQUIPO"}</span>
                    <span class="team-match-date">${equipoData.fecha || "JORNADA"}</span>
                </div>
                <div class="team-scoreboard-row">
                    <div class="team-side ${esLocal ? "is-club" : ""}">
                    ${renderInsigniaEquipo(equipoData.local, "medium")}
                        <span class="team-side-name">${equipoData.local || "Local"}</span>
                        <span class="team-side-score">${gLocal}</span>
                    </div>
                    <span class="team-score-sep">-</span>
                    <div class="team-side ${!esLocal ? "is-club" : ""}">
                        <span class="team-side-score">${gVisit}</span>
                        <span class="team-side-name">${equipoData.visitante || "Visitante"}</span>
                        ${renderInsigniaEquipo(equipoData.visitante, "medium")}
                    </div>
                </div>
                <div class="team-match-footer">
                    <span class="team-status-badge ${estadoClase}">${estadoTexto}</span>
                </div>
            `;
    }
  }

  // 4. Pintar caja de PRÓXIMO PARTIDO
  const nextBox = document.getElementById("teamNextMatchBox");
  if (nextBox) {
    const fichaSlug = `equipo-${ordenEquipo}.html`;
    const ahora = Date.now();

    const partidoEquipo = proximos
      .filter((p) => (p.enlace || "").includes(fichaSlug))
      .filter((p) => {
        const fecha = new Date(p.fechaISO).getTime();
        return Number.isFinite(fecha) && fecha >= ahora;
      })
      .sort((a, b) => new Date(a.fechaISO || 0) - new Date(b.fechaISO || 0));
    const proximoPartido = partidoEquipo[0] || null;

    if (!proximoPartido) {
      nextBox.innerHTML = `<p style="margin:0; color:#64748b;">No hay próximo partido programado por el momento.</p>`;
    } else {
      nextBox.innerHTML = `
                <div class="team-match-meta">
                    <span class="team-match-label">${proximoPartido.competicion || "COMPETICIÓN"}</span>
                    <span class="team-match-date">${proximoPartido.fechaTexto || ""}</span>
                </div>
                <div class="team-upcoming-venue">
                    <i class="fa-solid fa-location-dot"></i> ${proximoPartido.pabellon || "Pabellón por confirmar"}
                </div>
                <div class="team-upcoming-teams">
                    <div class="team-upcoming-club">
                        ${renderInsigniaEquipo(proximoPartido.local, "large")}
                        <span>${proximoPartido.local || "Local"}</span>
                    </div>
                    <span class="team-vs-pill">VS</span>
                    <div class="team-upcoming-club">
                        ${renderInsigniaEquipo(proximoPartido.visitante, "large")}
                        <span>${proximoPartido.visitante || "Visitante"}</span>
                    </div>
                </div>
            `;
    }
  }
});
