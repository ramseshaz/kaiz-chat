const STORAGE_KEYS = {
  MESSAGES: "kaizchat_messages_v1",
  DRAFTS: "kaizchat_drafts_v1",
  A11Y: "kaizchat_a11y_v1",
};

const DEFAULT_MESSAGES = {
  general: [
    {
      id: 1,
      author: "KaizerRH",
      initials: "KR",
      time: "21:00",
      text: "Bienvenido a Kaiz Chat. Interfaz creada en HTML, CSS y JS puro tras analizar Discord con DevTools.",
      queued: false,
    },
    {
      id: 2,
      author: "AlexDev",
      initials: "AL",
      time: "21:04",
      text: "Sin frameworks pesados ni peticiones de telemetría: carga instantánea en escritorio y móvil.",
      queued: false,
    },
  ],
  desarrollo: [
    {
      id: 3,
      author: "MariaC",
      initials: "MC",
      time: "21:10",
      text: "Usa el botón superior de estado de red para simular desconexión y probar la cola offline.",
      queued: false,
    },
  ],
  "off-topic": [
    {
      id: 4,
      author: "KaizerRH",
      initials: "KR",
      time: "21:15",
      text: "Sala libre lista y responsive a 375px y 1280px.",
      queued: false,
    },
  ],
};

function applyA11ySettings() {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.A11Y) || '{"fontSize":"16px","highContrast":false}');
  document.documentElement.style.setProperty("--base-font-size", saved.fontSize);
  document.documentElement.classList.toggle("high-contrast", Boolean(saved.highContrast));

  const contrastBtn = document.getElementById("toggle-contrast-btn");
  if (contrastBtn) {
    contrastBtn.textContent = saved.highContrast ? "Activado" : "Activar";
    contrastBtn.classList.toggle("active", Boolean(saved.highContrast));
  }

  document.querySelectorAll(".font-size-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.size === saved.fontSize);
  });
}

function initMobileDrawer() {
  const drawer = document.getElementById("channel-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  const openBtn = document.getElementById("open-drawer-btn");
  const closeBtn = document.getElementById("close-drawer-btn");

  if (!drawer || !backdrop || !openBtn) return;

  function setDrawer(open) {
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    openBtn.setAttribute("aria-expanded", String(open));
  }

  openBtn.addEventListener("click", () => setDrawer(true));
  if (closeBtn) closeBtn.addEventListener("click", () => setDrawer(false));
  backdrop.addEventListener("click", () => setDrawer(false));
}

function initChatPage() {
  let activeChannel = "general";
  let isOffline = false;
  let messagesByChannel = JSON.parse(localStorage.getItem(STORAGE_KEYS.MESSAGES) || "null") || DEFAULT_MESSAGES;
  let draftsByChannel = JSON.parse(localStorage.getItem(STORAGE_KEYS.DRAFTS) || "{}");

  const feedEl = document.getElementById("messages-feed");
  const formEl = document.getElementById("message-form");
  const inputEl = document.getElementById("message-input");
  const titleEl = document.getElementById("active-channel-title");
  const descEl = document.getElementById("active-channel-desc");
  const netBtn = document.getElementById("network-toggle-btn");
  const netText = document.getElementById("network-status-text");
  const presenceLabel = document.getElementById("user-presence-label");

  function saveMessages() {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messagesByChannel));
  }

  function renderMessages() {
    const list = messagesByChannel[activeChannel] || [];
    feedEl.innerHTML = `
      <div class="welcome-banner">
        <h2>Bienvenido a #${activeChannel}</h2>
        <p>Este es el comienzo del canal <strong>#${activeChannel}</strong> en Kaiz Chat.</p>
      </div>
    `;

    list.forEach((msg) => {
      const article = document.createElement("article");
      article.className = "message-card";
      article.innerHTML = `
        <div class="avatar-circle" aria-hidden="true">${msg.initials}</div>
        <div class="message-body">
          <header>
            <span class="message-author">${msg.author}</span>
            <time class="message-time">${msg.time}</time>
            ${msg.queued ? '<span class="message-badge">En cola offline</span>' : ""}
          </header>
          <p class="message-text"></p>
        </div>
      `;
      article.querySelector(".message-text").textContent = msg.text;
      feedEl.appendChild(article);
    });

    feedEl.scrollTop = feedEl.scrollHeight;
  }

  document.querySelectorAll(".channel-btn[data-channel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      draftsByChannel[activeChannel] = inputEl.value;
      localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(draftsByChannel));

      document.querySelectorAll(".channel-btn[data-channel]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      activeChannel = btn.dataset.channel;
      titleEl.textContent = `# ${activeChannel}`;
      descEl.textContent = btn.dataset.desc;
      inputEl.placeholder = `Enviar mensaje a #${activeChannel}...`;
      inputEl.value = draftsByChannel[activeChannel] || "";

      const drawer = document.getElementById("channel-drawer");
      const backdrop = document.getElementById("drawer-backdrop");
      if (drawer) drawer.classList.remove("is-open");
      if (backdrop) backdrop.classList.remove("is-open");

      renderMessages();
    });
  });

  netBtn.addEventListener("click", () => {
    isOffline = !isOffline;
    netBtn.classList.toggle("is-offline", isOffline);

    if (isOffline) {
      netText.textContent = "Sin conexión · Cola local";
      presenceLabel.textContent = "Sin conexión";
    } else {
      netText.textContent = "En línea · WS Activo";
      presenceLabel.textContent = "En línea";
      Object.keys(messagesByChannel).forEach((ch) => {
        messagesByChannel[ch].forEach((m) => {
          m.queued = false;
        });
      });
      saveMessages();
      renderMessages();
    }
  });

  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = inputEl.value.trim();
    if (!text) return;

    const time = new Date().toTimeString().slice(0, 5);
    if (!messagesByChannel[activeChannel]) messagesByChannel[activeChannel] = [];
    messagesByChannel[activeChannel].push({
      id: Date.now(),
      author: "KaizerRH",
      initials: "KR",
      time,
      text,
      queued: isOffline,
    });

    draftsByChannel[activeChannel] = "";
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(draftsByChannel));
    saveMessages();
    inputEl.value = "";
    renderMessages();
  });

  inputEl.value = draftsByChannel[activeChannel] || "";
  renderMessages();
}

function initDirectoryPage() {
  const searchInput = document.getElementById("directory-search");
  if (!searchInput) return;

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim();
    document.querySelectorAll("#directory-grid .panel-card").forEach((card) => {
      const haystack = (card.dataset.search + " " + card.textContent).toLowerCase();
      card.style.display = haystack.includes(query) ? "flex" : "none";
    });
  });
}

function initSettingsPage() {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.A11Y) || '{"fontSize":"16px","highContrast":false}');

  document.querySelectorAll(".font-size-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      saved.fontSize = btn.dataset.size;
      localStorage.setItem(STORAGE_KEYS.A11Y, JSON.stringify(saved));
      applyA11ySettings();
    });
  });

  const contrastBtn = document.getElementById("toggle-contrast-btn");
  if (contrastBtn) {
    contrastBtn.addEventListener("click", () => {
      saved.highContrast = !saved.highContrast;
      localStorage.setItem(STORAGE_KEYS.A11Y, JSON.stringify(saved));
      applyA11ySettings();
    });
  }

  const resetBtn = document.getElementById("reset-storage-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.MESSAGES);
      localStorage.removeItem(STORAGE_KEYS.DRAFTS);
      resetBtn.textContent = "¡Datos restaurados!";
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  applyA11ySettings();
  initMobileDrawer();

  const page = document.body.dataset.page;
  if (page === "chat") initChatPage();
  if (page === "directorio") initDirectoryPage();
  if (page === "ajustes") initSettingsPage();
});
