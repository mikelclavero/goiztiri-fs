document.addEventListener("DOMContentLoaded", () => {
  const statusMsg = document.getElementById("adminStatusMsg");
  const loginSection = document.getElementById("loginSection");
  const panelSection = document.getElementById("panelSection");
  const adminUserEmail = document.getElementById("adminUserEmail");

  const loginForm = document.getElementById("adminLoginForm");
  const btnLogout = document.getElementById("btnLogout");
  const btnSeedFirebase = document.getElementById("btnSeedFirebase");
  const btnSaveResultados = document.getElementById("btnSaveResultados");
  const adminTeamsContainer = document.getElementById("adminTeamsContainer");
  const formNuevoProximo = document.getElementById("formNuevoProximo");
  const adminProximosList = document.getElementById("adminProximosList");

  function mostrarMensaje(texto, tipo = "ok") {
    statusMsg.textContent = texto;
    statusMsg.className = `status-msg ${tipo}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (
    typeof firebase === "undefined" ||
    typeof FIREBASE_CONFIG === "undefined" ||
    !FIREBASE_CONFIG.apiKey ||
    FIREBASE_CONFIG.apiKey.startsWith("TU_")
  ) {
    mostrarMensaje(
      "Falta configurar las claves reales en scripts/firebase-config.js",
      "err",
    );
    return;
  }

  if (!firebase.apps.length) {
    firebase.initializeApp(FIREBASE_CONFIG);
  }

  const auth = firebase.auth();
  const db = firebase.firestore();

  // =========================================
  // 1. AUTENTICACIÓN
  // =========================================
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    try {
      await auth.signInWithEmailAndPassword(email, password);
      statusMsg.style.display = "none";
    } catch (err) {
      mostrarMensaje(
        "Error al iniciar sesión: revisa correo y contraseña.",
        "err",
      );
      console.error(err);
    }
  });

  btnLogout.addEventListener("click", async () => {
    await auth.signOut();
    mostrarMensaje("Sesión cerrada correctamente.", "ok");
  });

  auth.onAuthStateChanged((user) => {
    if (user) {
      loginSection.style.display = "none";
      panelSection.style.display = "block";
      adminUserEmail.textContent = `Conectado como: ${user.email}`;
      cargarTodoEnPanel();
    } else {
      loginSection.style.display = "block";
      panelSection.style.display = "none";
    }
  });

  // =========================================
  // 2. CARGAR DATOS EN EL PANEL
  // =========================================
  async function cargarTodoEnPanel() {
    await Promise.all([
      cargarResultadosEnFormulario(),
      cargarProximosEnLista(),
    ]);
  }

  async function cargarResultadosEnFormulario() {
    const baseLocal =
      typeof ULTIMOS_RESULTADOS_8_EQUIPOS !== "undefined"
        ? ULTIMOS_RESULTADOS_8_EQUIPOS
        : [];
    let lista = [];

    try {
      const snap = await db
        .collection("resultados_equipos")
        .orderBy("orden", "asc")
        .get();
      if (!snap.empty) {
        lista = snap.docs.map((doc) => ({ docId: doc.id, ...doc.data() }));
      } else {
        lista = baseLocal;
      }
    } catch (err) {
      console.error(err);
      lista = baseLocal;
    }

    // Asegurar siempre 8 tarjetas editables
    const equipos8 = Array.from({ length: 8 }, (_, i) => {
      const item = lista[i] || baseLocal[i] || {};
      return {
        orden: i + 1,
        id: item.id || `equipo-${i + 1}`,
        equipoLabel:
          item.equipoLabel ||
          [
            "SENIOR A MASC",
            "SENIOR A FEM",
            "SENIOR B MASC",
            "SENIOR B FEM",
            "JUVENIL",
            "SENIOR FEM C",
            "CADETE",
            "INFANTIL MASC",
          ][i],
        fecha: item.fecha || "JORNADA",
        local: item.local || "Goiztiri F.S.",
        visitante: item.visitante || "Rival F.S.",
        golesLocal: item.golesLocal ?? 0,
        golesVisitante: item.golesVisitante ?? 0,
        esLocalClub:
          item.esLocalClub !== undefined ? Boolean(item.esLocalClub) : true,
        descansa: Boolean(item.descansa),
        fichaUrl:
          item.fichaUrl || `pags/equipo-${i + 1}.html#ultimos-resultados`,
      };
    });

    adminTeamsContainer.innerHTML = equipos8
      .map(
        (eq, idx) => `
            <div class="admin-team-card" data-orden="${idx + 1}">
                <h3>Equipo #${idx + 1}</h3>

                <div class="form-group">
                    <label>Categoría / Título</label>
                    <input type="text" class="inp-label" value="${eq.equipoLabel}">
                </div>

                <div class="form-group">
                    <label>Fecha</label>
                    <input type="text" class="inp-fecha" value="${eq.fecha}">
                </div>

                <div class="form-group">
                    <label class="checkbox-inline">
                        <input type="checkbox" class="inp-descansa" ${eq.descansa ? "checked" : ""}>
                        Esta jornada descansa
                    </label>
                </div>

                <div class="form-grid-2">
                    <div class="form-group">
                        <label>Equipo Local</label>
                        <input type="text" class="inp-local" value="${eq.local}">
                    </div>
                    <div class="form-group">
                        <label>Goles Local</label>
                        <input type="number" min="0" class="inp-goles-local" value="${eq.golesLocal}">
                    </div>
                </div>

                <div class="form-grid-2">
                    <div class="form-group">
                        <label>Equipo Visitante</label>
                        <input type="text" class="inp-visitante" value="${eq.visitante}">
                    </div>
                    <div class="form-group">
                        <label>Goles Visitante</label>
                        <input type="number" min="0" class="inp-goles-visitante" value="${eq.golesVisitante}">
                    </div>
                </div>

                <div class="form-group">
                    <label class="checkbox-inline">
                        <input type="checkbox" class="inp-es-local" ${eq.esLocalClub ? "checked" : ""}>
                        Goiztiri juega como LOCAL
                    </label>
                </div>

                <div class="form-group" style="margin-bottom: 0;">
                    <label>Enlace ficha</label>
                    <input type="text" class="inp-ficha" value="${eq.fichaUrl}">
                </div>
            </div>
        `,
      )
      .join("");
  }

  // =========================================
  // 3. GUARDAR LOS 8 RESULTADOS EN FIRESTORE
  // =========================================
  btnSaveResultados.addEventListener("click", async () => {
    const cards = adminTeamsContainer.querySelectorAll(".admin-team-card");
    const batch = db.batch();

    cards.forEach((card, idx) => {
      const orden = idx + 1;
      const docRef = db.collection("resultados_equipos").doc(`equipo-${orden}`);

      const data = {
        orden,
        id: `equipo-${orden}`,
        equipoLabel: card.querySelector(".inp-label").value.trim(),
        fecha: card.querySelector(".inp-fecha").value.trim(),
        descansa: card.querySelector(".inp-descansa").checked,
        local: card.querySelector(".inp-local").value.trim(),
        golesLocal: Number(card.querySelector(".inp-goles-local").value) || 0,
        visitante: card.querySelector(".inp-visitante").value.trim(),
        golesVisitante:
          Number(card.querySelector(".inp-goles-visitante").value) || 0,
        esLocalClub: card.querySelector(".inp-es-local").checked,
        fichaUrl: card.querySelector(".inp-ficha").value.trim(),
      };

      batch.set(docRef, data);
    });

    try {
      await batch.commit();
      mostrarMensaje(
        "¡Los 8 resultados se han guardado en Firebase! Ya son visibles en toda la web.",
        "ok",
      );
    } catch (err) {
      mostrarMensaje(
        "Error al guardar en Firebase. Revisa las reglas de Firestore.",
        "err",
      );
      console.error(err);
    }
  });

  // =========================================
  // 4. GESTIÓN DE PRÓXIMOS PARTIDOS
  // =========================================
  async function cargarProximosEnLista() {
    try {
      const snap = await db.collection("proximos_partidos").get();
      if (snap.empty) {
        adminProximosList.innerHTML = `<p style="font-size:0.85rem; color:#64748b;">Aún no hay próximos partidos guardados en Firebase. Añade uno arriba o pulsa "Cargar datos base en Firebase".</p>`;
        return;
      }

      const docs = snap.docs
        .map((d) => ({ docId: d.id, ...d.data() }))
        .sort((a, b) => new Date(a.fechaISO) - new Date(b.fechaISO));

      adminProximosList.innerHTML = docs
        .map(
          (p) => `
                <div class="upcoming-item">
                    <div>
                        <strong style="color:#070b2b;">${p.local} vs ${p.visitante}</strong>
                        <div style="font-size:0.8rem; color:#475569; margin-top:2px;">
                            ${p.fechaTexto} • ${p.competicion} • ${p.pabellon}
                        </div>
                    </div>
                    <button type="button" class="btn-admin btn-danger" data-delete-id="${p.docId}">
                        <i class="fa-solid fa-trash"></i> Eliminar
                    </button>
                </div>
            `,
        )
        .join("");

      adminProximosList.querySelectorAll("[data-delete-id]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idBorrar = btn.getAttribute("data-delete-id");
          await db.collection("proximos_partidos").doc(idBorrar).delete();
          mostrarMensaje("Partido eliminado.", "ok");
          cargarProximosEnLista();
        });
      });
    } catch (err) {
      console.error(err);
    }
  }

  formNuevoProximo.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nuevoPartido = {
      fechaISO: document.getElementById("proxFechaISO").value,
      fechaTexto: document
        .getElementById("proxFechaTexto")
        .value.trim()
        .toUpperCase(),
      competicion: document
        .getElementById("proxCompeticion")
        .value.trim()
        .toUpperCase(),
      pabellon: document.getElementById("proxPabellon").value.trim(),
      local: document.getElementById("proxLocal").value.trim(),
      visitante: document.getElementById("proxVisitante").value.trim(),
      escudoLocal: document.getElementById("proxEscudoLocal").value.trim(),
      escudoVisitante: document
        .getElementById("proxEscudoVisitante")
        .value.trim(),
      enlace: document.getElementById("proxEnlace").value.trim(),
    };

    try {
      await db.collection("proximos_partidos").add(nuevoPartido);
      formNuevoProximo.reset();
      document.getElementById("proxEscudoLocal").value = "img/escudo.png";
      document.getElementById("proxEnlace").value =
        "pags/equipo-1.html#proximo-partido";
      mostrarMensaje("Próximo partido añadido correctamente.", "ok");
      cargarProximosEnLista();
    } catch (err) {
      mostrarMensaje("No se pudo añadir el partido.", "err");
      console.error(err);
    }
  });

  // =========================================
  // 5. SEMBRAR DATOS BASE DE DATOS-CLUB.JS
  // =========================================
  btnSeedFirebase.addEventListener("click", async () => {
    if (
      !confirm(
        "¿Quieres subir los datos iniciales de datos-club.js a Firebase? Sobrescribirá los 8 equipos actuales.",
      )
    ) {
      return;
    }

    try {
      const batch = db.batch();
      const resBase =
        typeof ULTIMOS_RESULTADOS_8_EQUIPOS !== "undefined"
          ? ULTIMOS_RESULTADOS_8_EQUIPOS
          : [];
      const proxBase =
        typeof PROXIMOS_PARTIDOS !== "undefined" ? PROXIMOS_PARTIDOS : [];

      resBase.slice(0, 8).forEach((item, idx) => {
        const orden = idx + 1;
        const ref = db.collection("resultados_equipos").doc(`equipo-${orden}`);
        batch.set(ref, { ...item, orden });
      });

      proxBase.forEach((p, idx) => {
        const ref = db
          .collection("proximos_partidos")
          .doc(`proximo-${idx + 1}`);
        batch.set(ref, p);
      });

      await batch.commit();
      mostrarMensaje(
        "Datos iniciales cargados en Firebase correctamente.",
        "ok",
      );
      cargarTodoEnPanel();
    } catch (err) {
      mostrarMensaje("Error al cargar datos iniciales.", "err");
      console.error(err);
    }
  });
});
