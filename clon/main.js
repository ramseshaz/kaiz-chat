const STORAGE_KEYS = {
  SESSION: "kaizchat_session_v2",
  USERS: "kaizchat_users_v1",
  CONTACTS: "kaizchat_contacts_v2",
  MESSAGES: "kaizchat_dm_messages_v2",
  DRAFTS: "kaizchat_dm_drafts_v2",
  A11Y: "kaizchat_a11y_v1",
};

const ALL_REGISTERED_USERS = [
  { id: "alexdev", username: "AlexDev", initials: "AL", bio: "Backend & PostgreSQL", online: true },
  { id: "mariac", username: "MariaC", initials: "MC", bio: "QA & Pruebas", online: true },
  { id: "jorgep", username: "JorgeP", initials: "JP", bio: "WebSockets & Redes", online: false },
  { id: "sofiar", username: "SofiaR", initials: "SR", bio: "Sistemas UNEFA", online: true },
  { id: "carlosm", username: "CarlosM", initials: "CM", bio: "Docker & Linux", online: false },
];

const DEFAULT_ADDED_IDS = ["alexdev", "mariac"];

const DEFAULT_MESSAGES = {
  alexdev: [
    {
      id: 1,
      sender: "AlexDev",
      initials: "AL",
      time: "21:04",
      text: "Hola, ya quedamos agregados. Este es nuestro chat directo en Kaiz Chat.",
      queued: false,
      unread: false,
    },
  ],
  mariac: [
    {
      id: 2,
      sender: "MariaC",
      initials: "MC",
      time: "21:10",
      text: "Tienes una notificación pendiente aquí. Prueba desconectar la red arriba para probar la cola offline.",
      queued: false,
      unread: true,
    },
  ],
};

function getInitials(name) {
  return (name || "KR").trim().slice(0, 2).toUpperCase();
}

function getSession() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION) || "null");
}

function getSavedUsers() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function getAddedContactIds() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.CONTACTS) || "null") || [...DEFAULT_ADDED_IDS];
}

function saveAddedContactIds(ids) {
  localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(ids));
}

function applyUserIdentity() {
  const session = getSession() || { username: "KaizerRH", initials: "KR" };
  document.querySelectorAll("#current-user-name, #settings-user-label").forEach((el) => {
    el.textContent = session.username;
  });
  document.querySelectorAll("#current-user-avatar").forEach((el) => {
    el.textContent = session.initials;
  });
}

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
  const loginScreen = document.getElementById("login-screen");
  const chatApp = document.getElementById("chat-app");
  const tabLogin = document.getElementById("tab-login");
  const tabRegister = document.getElementById("tab-register");
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const authDescription = document.getElementById("auth-description");
  const loginError = document.getElementById("login-error");
  const registerError = document.getElementById("register-error");
  const logoutBtn = document.getElementById("logout-btn");

  function setMode(mode) {
    const isLogin = mode === "login";
    tabLogin.classList.toggle("active", isLogin);
    tabRegister.classList.toggle("active", !isLogin);
    tabLogin.setAttribute("aria-selected", String(isLogin));
    tabRegister.setAttribute("aria-selected", String(!isLogin));

    loginForm.hidden = !isLogin;
    registerForm.hidden = isLogin;
    loginError.hidden = true;
    registerError.hidden = true;

    authDescription.textContent = isLogin
      ? "Inicia sesión para hablar con tus contactos agregados en tiempo real."
      : "Si aún no tienes cuenta, regístrate con tu usuario y confirma tu contraseña.";
  }

  tabLogin.addEventListener("click", () => setMode("login"));
  tabRegister.addEventListener("click", () => setMode("register"));

  function syncAuthView() {
    const session = getSession();
    if (session) {
      loginScreen.hidden = true;
      chatApp.hidden = false;
      applyUserIdentity();
    } else {
      loginScreen.hidden = false;
      chatApp.hidden = true;
      setMode("login");
    }
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value;
    if (!username || !password) return;

    const users = getSavedUsers();
    const found = users.find((u) => u.username.toLowerCase() === username.toLowerCase());

    if (found && found.password !== password) {
      loginError.textContent = "La contraseña no coincide con ese usuario.";
      loginError.hidden = false;
      return;
    }

    loginError.hidden = true;
    const finalUsername = found ? found.username : username;
    localStorage.setItem(
      STORAGE_KEYS.SESSION,
      JSON.stringify({ username: finalUsername, initials: getInitials(finalUsername) })
    );
    syncAuthView();
  });

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("register-username").value.trim();
    const password = document.getElementById("register-password").value;
    const confirmPassword = document.getElementById("register-password-confirm").value;

    if (!username || !password || !confirmPassword) return;

    if (password !== confirmPassword) {
      registerError.textContent = "Las dos contraseñas no coinciden. Inténtalo de nuevo.";
      registerError.hidden = false;
      return;
    }

    const users = getSavedUsers();
    const exists = users.some((u) => u.username.toLowerCase() === username.toLowerCase());
    if (exists) {
      registerError.textContent = "Ese nombre de usuario ya está registrado.";
      registerError.hidden = false;
      return;
    }

    registerError.hidden = true;
    users.push({ username, password });
    saveUsers(users);

    localStorage.setItem(
      STORAGE_KEYS.SESSION,
      JSON.stringify({ username, initials: getInitials(username) })
    );
    registerForm.reset();
    syncAuthView();
  });

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    syncAuthView();
  });

  syncAuthView();

  let addedIds = getAddedContactIds();
  let activeContactId = addedIds[0] || null;
  let isOffline = false;
  let messagesByContact = JSON.parse(localStorage.getItem(STORAGE_KEYS.MESSAGES) || "null") || DEFAULT_MESSAGES;
  let draftsByContact = JSON.parse(localStorage.getItem(STORAGE_KEYS.DRAFTS) || "{}");

  const contactsListEl = document.getElementById("contacts-list");
  const contactsCountEl = document.getElementById("contacts-count");
  const emptyContactsEl = document.getElementById("empty-contacts-msg");
  const searchInputEl = document.getElementById("contact-search-input");

  const feedEl = document.getElementById("messages-feed");
  const formEl = document.getElementById("message-form");
  const inputEl = document.getElementById("message-input");
  const titleEl = document.getElementById("active-channel-title");
  const descEl = document.getElementById("active-channel-desc");
  const activeAvatarEl = document.getElementById("active-chat-avatar");

  const netBtn = document.getElementById("network-toggle-btn");
  const netText = document.getElementById("network-status-text");
  const presenceLabel = document.getElementById("user-presence-label");
  const notifBadgeTop = document.getElementById("notif-badge-top");
  const notifTotalCount = document.getElementById("notif-total-count");

  function saveMessages() {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messagesByContact));
  }

  function updateNotificationsBadge() {
    let totalUnread = 0;
    addedIds.forEach((cid) => {
      const list = messagesByContact[cid] || [];
      totalUnread += list.filter((m) => m.unread).length;
    });
    notifBadgeTop.hidden = totalUnread === 0;
    notifTotalCount.textContent = String(totalUnread);
  }

  function renderContactsSidebar() {
    const query = searchInputEl.value.toLowerCase().trim();
    const addedUsers = ALL_REGISTERED_USERS.filter((u) => addedIds.includes(u.id));
    const filtered = addedUsers.filter((u) => u.username.toLowerCase().includes(query));

    contactsCountEl.textContent = String(addedUsers.length);
    contactsListEl.innerHTML = "";
    emptyContactsEl.hidden = filtered.length > 0;

    filtered.forEach((user) => {
      const thread = messagesByContact[user.id] || [];
      const lastMsg = thread[thread.length - 1];
      const unreadCount = thread.filter((m) => m.unread).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "contact-item" + (user.id === activeContactId ? " active" : "");
      btn.innerHTML = `
        <div class="avatar-circle" aria-hidden="true">${user.initials}</div>
        <div class="contact-meta">
          <span class="contact-name">${user.username}</span>
          <span class="contact-preview">${lastMsg ? lastMsg.text : "Sin mensajes aún"}</span>
        </div>
        ${unreadCount > 0 ? `<span class="unread-badge">${unreadCount}</span>` : ""}
      `;

      btn.addEventListener("click", () => {
        if (activeContactId) {
          draftsByContact[activeContactId] = inputEl.value;
          localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(draftsByContact));
        }
        activeContactId = user.id;
        (messagesByContact[user.id] || []).forEach((m) => {
          m.unread = false;
        });
        saveMessages();

        const drawer = document.getElementById("channel-drawer");
        const backdrop = document.getElementById("drawer-backdrop");
        if (drawer) drawer.classList.remove("is-open");
        if (backdrop) backdrop.classList.remove("is-open");

        renderContactsSidebar();
        renderActiveChat();
      });

      contactsListEl.appendChild(btn);
    });

    updateNotificationsBadge();
  }

  function renderActiveChat() {
    const contact = ALL_REGISTERED_USERS.find((u) => u.id === activeContactId);
    if (!contact) {
      titleEl.textContent = "Sin contactos";
      descEl.textContent = "Agrega un usuario para empezar";
      activeAvatarEl.textContent = "--";
      feedEl.innerHTML = `
        <div class="welcome-banner">
          <h2>Aún no has agregado personas</h2>
          <p>Pulsa <strong>+ Agregar</strong> en la barra izquierda para buscar usuarios registrados y chatear.</p>
        </div>
      `;
      inputEl.disabled = true;
      return;
    }

    inputEl.disabled = false;
    titleEl.textContent = contact.username;
    descEl.textContent = `${contact.online ? "En línea" : "Desconectado"} · ${contact.bio}`;
    activeAvatarEl.textContent = contact.initials;
    inputEl.placeholder = `Escribir mensaje directo a ${contact.username}...`;
    inputEl.value = draftsByContact[contact.id] || "";

    const list = messagesByContact[contact.id] || [];
    if (list.some((m) => m.unread)) {
      list.forEach((m) => {
        m.unread = false;
      });
      saveMessages();
      updateNotificationsBadge();
    }

    feedEl.innerHTML = `
      <div class="welcome-banner">
        <h2>Chat directo con ${contact.username}</h2>
        <p>Conversación privada entre contactos agregados.</p>
      </div>
    `;

    list.forEach((msg) => {
      const article = document.createElement("article");
      article.className = "message-card";
      article.innerHTML = `
        <div class="avatar-circle" aria-hidden="true">${msg.initials}</div>
        <div class="message-body">
          <header>
            <span class="message-author">${msg.sender}</span>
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

  searchInputEl.addEventListener("input", renderContactsSidebar);

  netBtn.addEventListener("click", () => {
    isOffline = !isOffline;
    netBtn.classList.toggle("is-offline", isOffline);

    if (isOffline) {
      netText.textContent = "Sin conexión · Cola local";
      presenceLabel.textContent = "Sin conexión";
    } else {
      netText.textContent = "En línea · WS Activo";
      presenceLabel.textContent = "En línea";
      Object.keys(messagesByContact).forEach((cid) => {
        messagesByContact[cid].forEach((m) => {
          m.queued = false;
        });
      });
      saveMessages();
      renderActiveChat();
    }
  });

  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!activeContactId) return;
    const text = inputEl.value.trim();
    if (!text) return;

    const session = getSession() || { username: "KaizerRH", initials: "KR" };
    const time = new Date().toTimeString().slice(0, 5);
    if (!messagesByContact[activeContactId]) messagesByContact[activeContactId] = [];

    messagesByContact[activeContactId].push({
      id: Date.now(),
      sender: session.username,
      initials: session.initials,
      time,
      text,
      queued: isOffline,
      unread: false,
    });

    draftsByContact[activeContactId] = "";
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(draftsByContact));
    saveMessages();
    inputEl.value = "";
    renderContactsSidebar();
    renderActiveChat();
  });

  renderContactsSidebar();
  renderActiveChat();
}

function initDirectoryPage() {
  const gridEl = document.getElementById("directory-grid");
  const searchInput = document.getElementById("directory-search");
  if (!gridEl || !searchInput) return;

  function renderDirectory() {
    const query = searchInput.value.toLowerCase().trim();
    const addedIds = getAddedContactIds();
    gridEl.innerHTML = "";

    ALL_REGISTERED_USERS.filter(
      (u) => u.username.toLowerCase().includes(query) || u.bio.toLowerCase().includes(query)
    ).forEach((user) => {
      const isAdded = addedIds.includes(user.id);
      const card = document.createElement("article");
      card.className = "panel-card";
      card.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.65rem;">
          <div class="avatar-circle">${user.initials}</div>
          <div>
            <strong>${user.username}</strong>
            <span style="display: block; font-size: 0.78rem; color: var(--text-secondary);">
              ${user.online ? "En línea" : "Desconectado"} · ${user.bio}
            </span>
          </div>
        </div>
        <button type="button" class="btn-outline ${isAdded ? "active" : ""}">
          ${isAdded ? "✓ Agregado (Quitar)" : "+ Agregar contacto"}
        </button>
      `;

      card.querySelector("button").addEventListener("click", () => {
        const current = getAddedContactIds();
        const updated = current.includes(user.id)
          ? current.filter((id) => id !== user.id)
          : [...current, user.id];
        saveAddedContactIds(updated);
        renderDirectory();
      });

      gridEl.appendChild(card);
    });
  }

  searchInput.addEventListener("input", renderDirectory);
  renderDirectory();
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
      localStorage.removeItem(STORAGE_KEYS.CONTACTS);
      localStorage.removeItem(STORAGE_KEYS.MESSAGES);
      localStorage.removeItem(STORAGE_KEYS.DRAFTS);
      resetBtn.textContent = "¡Datos restaurados!";
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  applyA11ySettings();
  applyUserIdentity();
  initMobileDrawer();

  const page = document.body.dataset.page;
  if (page === "chat") initChatPage();
  if (page === "directorio") initDirectoryPage();
  if (page === "ajustes") initSettingsPage();
});