document.addEventListener("DOMContentLoaded", () => {
  // =========================================
  // 1. MENÚ MÓVIL Y DESPLEGABLES
  // =========================================
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mainNav = document.getElementById("mainNav");
  const dropdownItems = document.querySelectorAll(".has-dropdown > a");

  if (mobileMenuBtn && mainNav) {
    mobileMenuBtn.addEventListener("click", () => {
      mainNav.classList.toggle("active");
      const icon = mobileMenuBtn.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-bars");
        icon.classList.toggle("fa-xmark");
      }
    });
  }

  dropdownItems.forEach((link) => {
    link.addEventListener("click", (e) => {
      if (window.innerWidth <= 1140) {
        e.preventDefault();
        link.parentElement.classList.toggle("open");
      }
    });
  });

  // =========================================
  // 2. BUSCADOR DEL HEADER
  // =========================================
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");

  if (searchForm && searchInput) {
    const searchPages = [
      {
        href: "index.html",
        title: "Inicio",
        description: "Portada, equipos y resultados del club",
        keywords: "Goiztiri fútbol sala futbol sala inicio portada resultados partidos",
      },
      {
        href: "pags/club.html",
        title: "Club",
        description: "Historia, palmarés, estructura y valores",
        keywords: "club historia palmarés estructura valores",
      },
      {
        href: "pags/patrocinadores.html",
        title: "Patrocinadores",
        description: "Colaboradores y empresas que apoyan al club",
        keywords: "patrocinadores colaboradores empresas comercios",
      },
      {
        href: "pags/hazte-patrocinador.html",
        title: "Hazte patrocinador",
        description: "Información para colaborar con Goiztiri F.S.",
        keywords: "patrocinio colaborar empresa negocio sponsor",
      },
      {
        href: "pags/equipo-1.html",
        title: "Senior A Masc",
        description: "Equipo 1",
        keywords: "equipo 1 senior a masc masculino",
      },
      {
        href: "pags/equipo-2.html",
        title: "Senior A Fem",
        description: "Equipo 2",
        keywords: "equipo 2 senior a fem femenino",
      },
      {
        href: "pags/equipo-3.html",
        title: "Senior B Masc",
        description: "Equipo 3",
        keywords: "equipo 3 senior b masc masculino",
      },
      {
        href: "pags/equipo-4.html",
        title: "Senior B Fem",
        description: "Equipo 4",
        keywords: "equipo 4 senior b fem femenino",
      },
      {
        href: "pags/equipo-5.html",
        title: "Juvenil",
        description: "Equipo 5",
        keywords: "equipo 5 juvenil",
      },
      {
        href: "pags/equipo-6.html",
        title: "Senior Fem C",
        description: "Equipo 6",
        keywords: "equipo 6 senior fem c femenino",
      },
      {
        href: "pags/equipo-7.html",
        title: "Cadete",
        description: "Equipo 7",
        keywords: "equipo 7 cadete",
      },
      {
        href: "pags/equipo-8.html",
        title: "Infantil Masc",
        description: "Equipo 8",
        keywords: "equipo 8 infantil masc masculino",
      },
      {
        href: "pags/sorteos.html",
        title: "Sorteos",
        description: "Premios, sorteos realizados y próximos sorteos",
        keywords: "sorteo sorteos socio socios número ganador premios batxoki",
      },
      {
        href: "pags/descuentos.html",
        title: "Descuentos",
        description: "Ventajas para socios",
        keywords: "descuentos ventajas socios",
      },
      {
        href: "pags/contacto.html",
        title: "Contacto",
        description: "Correo y redes sociales del club",
        keywords: "contacto correo email hacerse socio redes",
      },
      {
        href: "pags/condiciones-sorteos.html",
        title: "Condiciones de sorteos",
        description: "Cómo funcionan los sorteos para socios",
        keywords: "condiciones funcionamiento mecánica sorteo socios",
      },
      {
        href: "pags/transparencia.html",
        title: "Transparencia",
        description: "Información de transparencia del club",
        keywords: "transparencia información",
      },
      {
        href: "pags/politica-cookies.html",
        title: "Política de cookies",
        description: "Información sobre cookies",
        keywords: "cookies configuración almacenamiento",
      },
      {
        href: "pags/aviso-legal.html",
        title: "Aviso legal",
        description: "Información legal del sitio web",
        keywords: "aviso legal",
      },
      {
        href: "pags/politica-privacidad.html",
        title: "Política de privacidad",
        description: "Información sobre privacidad y datos personales",
        keywords: "privacidad datos personales protección",
      },
      {
        href: "pags/admin.html",
        title: "Administración",
        description: "Panel de administración del sitio",
        keywords: "admin administración panel",
      },
    ];
    const palabrasIgnoradas = new Set([
      "de",
      "del",
      "el",
      "la",
      "las",
      "los",
      "para",
      "por",
      "un",
      "una",
      "y",
    ]);
    const searchResults = document.createElement("div");
    searchResults.className = "search-results";
    searchResults.id = "searchResults";
    searchResults.setAttribute("role", "listbox");
    searchResults.setAttribute("aria-label", "Resultados de búsqueda");
    searchResults.hidden = true;
    searchForm.append(searchResults);
    searchInput.setAttribute("aria-controls", searchResults.id);
    searchInput.setAttribute("aria-autocomplete", "list");

    function normalizarBusqueda(value) {
      return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("es");
    }

    function obtenerResultadosBusqueda(query) {
      const terminos = normalizarBusqueda(query)
        .split(/\s+/)
        .filter((termino) => termino && !palabrasIgnoradas.has(termino));

      if (terminos.length === 0) return [];

      return searchPages.filter((pagina) => {
        const contenido = normalizarBusqueda(
          `${pagina.title} ${pagina.description} ${pagina.keywords}`,
        );
        return terminos.every((termino) => contenido.includes(termino));
      });
    }

    function obtenerRutaBusqueda(href) {
      const esPaginaInterna = window.location.pathname
        .replace(/\\/g, "/")
        .toLocaleLowerCase("es")
        .includes("/pags/");

      if (href === "index.html") {
        return esPaginaInterna ? "../index.html" : href;
      }

      return esPaginaInterna ? href.replace(/^pags\//, "") : href;
    }

    function mostrarResultadosBusqueda(query) {
      searchResults.replaceChildren();
      const trimmedQuery = query.trim();

      if (!trimmedQuery) {
        searchResults.hidden = true;
        return [];
      }

      const matches = obtenerResultadosBusqueda(trimmedQuery);
      if (matches.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "search-empty";
        emptyMessage.textContent =
          "No encontramos páginas con esa búsqueda. Prueba con un equipo, socios o contacto.";
        searchResults.append(emptyMessage);
      } else {
        matches.forEach((pagina) => {
          const link = document.createElement("a");
          link.className = "search-result";
          link.href = obtenerRutaBusqueda(pagina.href);
          link.setAttribute("role", "option");

          const title = document.createElement("span");
          title.className = "search-result-title";
          title.textContent = pagina.title;

          const description = document.createElement("span");
          description.className = "search-result-description";
          description.textContent = pagina.description;

          link.append(title, description);
          searchResults.append(link);
        });
      }

      searchResults.hidden = false;
      return matches;
    }

    searchInput.addEventListener("input", () => {
      mostrarResultadosBusqueda(searchInput.value);
    });

    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const matches = mostrarResultadosBusqueda(searchInput.value);
      if (matches.length === 1) {
        window.location.href = obtenerRutaBusqueda(matches[0].href);
      }
    });

    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") searchResults.hidden = true;
    });

    document.addEventListener("click", (e) => {
      if (!searchForm.contains(e.target)) searchResults.hidden = true;
    });
  }

  // =========================================
  // 3. OBTENER DATOS (FIRESTORE + RESPALDO LOCAL)
  // =========================================
  const resultsGrid = document.getElementById("teamsResultsGrid");
  const nextMatchCard = document.getElementById("nextMatchCard");

  async function obtenerDatosClub() {
    let resultados =
      typeof ULTIMOS_RESULTADOS_8_EQUIPOS !== "undefined"
        ? ULTIMOS_RESULTADOS_8_EQUIPOS
        : [];
    let proximos =
      typeof PROXIMOS_PARTIDOS !== "undefined" ? PROXIMOS_PARTIDOS : [];

    const configLista =
      typeof firebase !== "undefined" &&
      typeof FIREBASE_CONFIG !== "undefined" &&
      FIREBASE_CONFIG.apiKey &&
      !FIREBASE_CONFIG.apiKey.startsWith("TU_");

    if (!configLista) {
      return { resultados, proximos };
    }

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
        resultados = resSnap.docs.map((doc) => ({
          idDoc: doc.id,
          ...doc.data(),
        }));
      }
      if (!proxSnap.empty) {
        proximos = proxSnap.docs.map((doc) => ({
          idDoc: doc.id,
          ...doc.data(),
        }));
      }
    } catch (err) {
      console.warn("No se pudo leer de Firestore, usando datos-club.js:", err);
    }

    return { resultados, proximos };
  }

  // =========================================
  // 4. ÚLTIMOS RESULTADOS (8 EQUIPOS)
  // =========================================
  function obtenerEstadoPartido(item) {
    if (item.descansa) {
      return {
        claseCard: "status-rest",
        claseBadge: "badge-rest",
        texto: "DESCANSO",
      };
    }

    const gLocal = Number(item.golesLocal) || 0;
    const gVisitante = Number(item.golesVisitante) || 0;
    const golesClub = item.esLocalClub ? gLocal : gVisitante;
    const golesRival = item.esLocalClub ? gVisitante : gLocal;

    if (golesClub > golesRival) {
      return {
        claseCard: "status-win",
        claseBadge: "badge-win",
        texto: "VICTORIA",
      };
    }

    if (golesClub < golesRival) {
      return {
        claseCard: "status-loss",
        claseBadge: "badge-loss",
        texto: "DERROTA",
      };
    }

    return {
      claseCard: "status-draw",
      claseBadge: "badge-draw",
      texto: "EMPATE",
    };
  }

  function normalizarRutaWeb(url) {
    if (!url) return "";

    let ruta = url.trim().replace(/^\.\//, "");

    while (ruta.startsWith("../")) {
      ruta = ruta.slice(3);
    }

    if (ruta.startsWith("pags/") || ruta.startsWith("img/") || ruta.startsWith("/")) {
      return ruta;
    }

    if (/^[^/?#]+\.html(?:[#?].*)?$/.test(ruta)) {
      return `pags/${ruta}`;
    }

    return ruta;
  }

  function asegurarAncla(url, ancla) {
    if (!url) return `pags/equipo-1.html${ancla}`;
    const base = normalizarRutaWeb(url).split("#")[0];
    return `${base}${ancla}`;
  }

  function renderInsigniaEquipo(nombre, tamano) {
    const nombreEquipo = String(nombre || "").trim();
    const esGoiztiri = nombreEquipo.toLocaleLowerCase("es").includes("goiztiri");

    if (esGoiztiri) {
      return `<img src="img/escudo.png" alt="${nombreEquipo}" class="team-badge team-badge--${tamano}">`;
    }

    const inicial = Array.from(nombreEquipo)[0] || "?";
    return `<span class="team-badge team-badge--${tamano} team-badge--opponent">${inicial.toLocaleUpperCase("es")}</span>`;
  }

  function pintarResultados(resultados) {
    if (!resultsGrid) return;

    if (!Array.isArray(resultados) || resultados.length === 0) {
      resultsGrid.innerHTML = `<p style="grid-column: 1 / -1; padding: 16px; background: #fff; border-radius: 6px;">Configura los datos en <strong>scripts/datos-club.js</strong> o en el panel de admin para mostrar los resultados.</p>`;
      return;
    }

    resultsGrid.innerHTML = resultados
      .slice(0, 8)
      .map((item, idx) => {
        const estado = obtenerEstadoPartido(item);
        const rutaPorDefecto = `pags/equipo-${idx + 1}.html#ultimos-resultados`;
        const enlaceResultados = item.fichaUrl
          ? asegurarAncla(item.fichaUrl, "#ultimos-resultados")
          : rutaPorDefecto;

        const cuerpoMarcador = item.descansa
          ? `
                    <div class="match-rest-box">
                        <i class="fa-solid fa-mug-hot"></i>
                        <strong>DESCANSA</strong>
                        <span>Sin partido esta jornada</span>
                    </div>
                  `
          : `
                    <div class="match-teams">
                        <div class="team-row">
                            <span class="result-team-identity">
                                ${renderInsigniaEquipo(item.local, "small")}
                                <span class="team-name ${!item.esLocalClub ? "rival-name" : ""}">${item.local}</span>
                            </span>
                            <span class="team-score">${item.golesLocal}</span>
                        </div>
                        <div class="team-row">
                            <span class="result-team-identity">
                                ${renderInsigniaEquipo(item.visitante, "small")}
                                <span class="team-name ${item.esLocalClub ? "rival-name" : ""}">${item.visitante}</span>
                            </span>
                            <span class="team-score">${item.golesVisitante}</span>
                        </div>
                    </div>
                  `;

        return `
                <article class="result-card ${estado.claseCard}">
                    <div class="result-card-top">
                        <span class="team-category">${item.equipoLabel}</span>
                        <span class="result-date">${item.fecha}</span>
                    </div>
                    ${cuerpoMarcador}
                    <div class="result-footer">
                        <span class="result-badge ${estado.claseBadge}">${estado.texto}</span>
                        <a href="${enlaceResultados}" class="result-link">Ver ficha <i class="fa-solid fa-angle-right"></i></a>
                    </div>
                </article>
            `;
      })
      .join("");
  }

  // =========================================
  // 5. PRÓXIMO PARTIDO MÁS CERCANO A HOY
  // =========================================
  function pintarProximoPartido(proximos) {
    if (!nextMatchCard) return;

    if (!Array.isArray(proximos) || proximos.length === 0) {
      nextMatchCard.innerHTML = `<p style="font-size: 0.85rem;">Añade partidos en <strong>scripts/datos-club.js</strong> o en el panel de admin.</p>`;
      return;
    }

    const ahora = Date.now();

    const partidosConTimestamp = proximos.map((partido) => {
      const ts = new Date(partido.fechaISO).getTime();
      return {
        ...partido,
        timestamp: Number.isNaN(ts) ? ahora + 86400000 : ts,
      };
    });

    const partidosFuturos = partidosConTimestamp
      .filter((p) => p.timestamp > ahora)
      .sort((a, b) => a.timestamp - b.timestamp);

    const proximo = partidosFuturos[0] || partidosConTimestamp[0];

    if (!proximo) return;

    const enlaceProximoPartido = asegurarAncla(
      proximo.enlace,
      "#proximo-partido",
    );

    nextMatchCard.innerHTML = `
            <div class="next-match-date">${proximo.fechaTexto} • ${proximo.competicion}</div>
            <div class="next-match-venue">${proximo.pabellon}</div>

            <div class="next-match-teams">
                <div class="next-team">
                    ${renderInsigniaEquipo(proximo.local, "large")}
                    <span class="next-team-name">${String(proximo.local || "").toUpperCase()}</span>
                </div>

                <span class="next-vs">VS</span>

                <div class="next-team">
                    ${renderInsigniaEquipo(proximo.visitante, "large")}
                    <span class="next-team-name">${String(proximo.visitante || "").toUpperCase()}</span>
                </div>
            </div>

            <div class="countdown-box" aria-label="Cuenta atrás del partido">
                <div class="countdown-unit">
                    <span class="countdown-num" id="cdDays">00</span>
                    <span class="countdown-label">DÍAS</span>
                </div>
                <span class="countdown-sep">:</span>
                <div class="countdown-unit">
                    <span class="countdown-num" id="cdHours">00</span>
                    <span class="countdown-label">HORAS</span>
                </div>
                <span class="countdown-sep">:</span>
                <div class="countdown-unit">
                    <span class="countdown-num" id="cdMins">00</span>
                    <span class="countdown-label">MINUTOS</span>
                </div>
                <span class="countdown-sep">:</span>
                <div class="countdown-unit">
                    <span class="countdown-num" id="cdSecs">00</span>
                    <span class="countdown-label">SEGUNDOS</span>
                </div>
            </div>

            <a href="${enlaceProximoPartido}" class="next-match-btn">VER DETALLES</a>
        `;

    const pad = (num) => String(Math.max(0, num)).padStart(2, "0");

    const actualizarCuentaAtras = () => {
      const diferencia = Math.max(0, proximo.timestamp - Date.now());
      const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
      const horas = Math.floor((diferencia / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diferencia / (1000 * 60)) % 60);
      const secs = Math.floor((diferencia / 1000) % 60);

      const elDays = document.getElementById("cdDays");
      const elHours = document.getElementById("cdHours");
      const elMins = document.getElementById("cdMins");
      const elSecs = document.getElementById("cdSecs");

      if (elDays) elDays.textContent = pad(dias);
      if (elHours) elHours.textContent = pad(horas);
      if (elMins) elMins.textContent = pad(mins);
      if (elSecs) elSecs.textContent = pad(secs);
    };

    actualizarCuentaAtras();
    setInterval(actualizarCuentaAtras, 1000);
  }

  obtenerDatosClub().then(({ resultados, proximos }) => {
    pintarResultados(resultados);
    pintarProximoPartido(proximos);
  });
});

// =========================================
// 6. GESTIÓN DE CONSENTIMIENTO DE COOKIES
// =========================================
const COOKIE_CONSENT_KEY = "goiztiri_cookies_consent";
let cookieBanner = document.getElementById("cookieBanner");
if (!cookieBanner) {
  const politicaCookiesUrl = window.location.pathname.includes("/pags/")
    ? "politica-cookies.html"
    : "pags/politica-cookies.html";

  cookieBanner = document.createElement("div");
  cookieBanner.className = "cookie-banner";
  cookieBanner.id = "cookieBanner";
  cookieBanner.setAttribute("role", "dialog");
  cookieBanner.setAttribute("aria-live", "polite");
  cookieBanner.setAttribute("aria-label", "Aviso de cookies");
  cookieBanner.style.display = "none";
  cookieBanner.innerHTML = `
    <div class="cookie-banner-content">
      <div class="cookie-banner-text">
        <strong><i class="fa-solid fa-cookie-bite"></i> Uso de cookies</strong>
        <p>Consulta la <a href="${politicaCookiesUrl}">Política de Cookies</a> para información sobre el uso de cookies y almacenamiento local en esta web.</p>
      </div>
      <div class="cookie-banner-actions">
        <button type="button" class="cookie-btn cookie-btn-reject" id="rejectCookiesBtn">Solo necesarias</button>
        <button type="button" class="cookie-btn cookie-btn-accept" id="acceptCookiesBtn">Aceptar todas</button>
      </div>
    </div>
  `;
  document.body.appendChild(cookieBanner);
}
const acceptCookiesBtn = document.getElementById("acceptCookiesBtn");
const rejectCookiesBtn = document.getElementById("rejectCookiesBtn");
const openCookieSettingsBtn = document.getElementById("openCookieSettingsBtn");

function guardarConsentimientoCookies(valor) {
  try {
    localStorage.setItem(COOKIE_CONSENT_KEY, valor);
  } catch (e) {
    // Si el navegador bloquea localStorage, guardamos al menos en cookie
  }
  document.cookie = `${COOKIE_CONSENT_KEY}=${valor}; max-age=31536000; path=/; SameSite=Lax`;
  window.GOIZTIRI_COOKIE_CONSENT = valor;
  if (cookieBanner) {
    cookieBanner.style.display = "none";
  }
}

function leerConsentimientoCookies() {
  try {
    const saved = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (saved) return saved;
  } catch (e) {}

  const match = document.cookie.match(
    new RegExp(`(?:^|; )${COOKIE_CONSENT_KEY}=([^;]*)`),
  );
  return match ? decodeURIComponent(match[1]) : null;
}

const consentimientoActual = leerConsentimientoCookies();
window.GOIZTIRI_COOKIE_CONSENT = consentimientoActual;

if (cookieBanner && !consentimientoActual) {
  cookieBanner.style.display = "block";
}

if (acceptCookiesBtn) {
  acceptCookiesBtn.addEventListener("click", () =>
    guardarConsentimientoCookies("all"),
  );
}

if (rejectCookiesBtn) {
  rejectCookiesBtn.addEventListener("click", () =>
    guardarConsentimientoCookies("necessary"),
  );
}

if (openCookieSettingsBtn && cookieBanner) {
  openCookieSettingsBtn.addEventListener("click", () => {
    cookieBanner.style.display = "block";
  });
}
