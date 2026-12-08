# Arquitectura · Screaming architecture

Este proyecto usa **screaming architecture** (arquitectura que grita): al abrir `src/` se entiende
**de qué trata el producto** (`kaiz-chat`), no con qué tecnología está hecho. Cada carpeta de primer nivel
es una **funcionalidad del negocio**, y cada funcionalidad contiene todo lo suyo: modelo, SQL, API y pantalla.

> El término viene de Robert C. Martin: así como el plano de una casa "grita" *cocina*, *dormitorio*,
> *baño*, la estructura de un sistema debe gritar *users*, *contacts*, *messages*, no
> *controllers*, *models*, *services*.

## Estructura de `kaiz-chat`

```text
src/
├── users/                  ← Registro, inicio de sesión y validación de credenciales
│   └── user.model.ts       tipos + validación Zod (username y password)
├── contacts/               ← Directorio y gestión de contactos agregados
│   └── contact.model.ts    tipos + validación Zod del contacto
├── messages/               ← Mensajería directa 1:1 y cuerpo de mensajes
│   └── message.model.ts    tipos + validación Zod del mensaje
├── shared/                 ← Lo técnico y reutilizable, sin reglas de ningún negocio
│   ├── config.ts  db.ts  logger.ts  http-client.ts  operation-log.ts
│   ├── structures/         estructuras de datos (pila, lista, cola, tabla hash)
│   └── algorithms/         algoritmos (ordenamiento, búsqueda, benchmark)
└── app/                    ← Arranque: conecta las funcionalidades
    ├── server.ts           arranca la API y maneja las señales (SIGINT, SIGTERM)
    ├── create-app.ts       monta las rutas de cada funcionalidad
    └── web/                index.html, main.ts (arranca las pantallas), styles.css


## Reglas

- **Una carpeta por funcionalidad, con nombre del negocio en inglés y en plural (`users`, `contacts`, `messages`):** La estructura cuenta qué hace el producto.
- **Cada funcionalidad tiene su `*.model.ts`:** Sus tipos son el contrato entre API, base de datos y pantalla.
- **Prohibidas en `src/` las carpetas por capa técnica (`controllers`, `models`, `services`, `routes`, `views`, `utils`, `lib`, `server`, `web`…):** Repartirían una funcionalidad en cinco lugares.
- **`shared/` no importa nada de ninguna funcionalidad:** Lo compartido no puede depender del negocio.
- **Las funcionalidades no importan nada de `app/`:** `app/` conecta las funcionalidades, no al revés.
- **Una funcionalidad puede usar otra solo a través de su `*.model.ts` o su repositorio:** Así el acoplamiento se ve y se controla.
- **Las migraciones viven en `db/migrations/`:** PostgreSQL necesita un único orden de migraciones.

## Diagrama

flowchart LR
  U[Navegador] -->|HTTP| W[app/web<br/>main.ts]
  W --> V[funcionalidad/*.view.ts<br/>*.api.ts]
  V -->|fetch /api| R[funcionalidad/*.routes.ts]
  R --> P[funcionalidad/*.repository.ts]
  P -->|SQL parametrizado| D[(PostgreSQL)]
  R -. usa .-> S[shared/<br/>structures · algorithms · logger]

Actualiza esta sección con las funcionalidades de tu producto (historia H2.1).
