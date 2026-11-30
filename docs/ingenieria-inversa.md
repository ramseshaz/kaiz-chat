## 4. Estado (pestaña Application)

- **¿Qué guarda en la URL (parámetros)?**
  Utiliza rutas jerárquicas limpias sin *query params* de estado visual: `/channels/@me` para la vista de amigos/mensajes directos y `/channels/<guild_id>/<channel_id>` (ej. `/channels/1576791602792505455/1576791603295686818`) para identificar el servidor y el canal activo.
- **¿Qué guarda en cookies y localStorage?**
  En `localStorage` (`https://discord.com`) almacena decenas de módulos serializados en JSON bajo una clave raíz `_state` siguiendo un patrón tipo Flux:
  - `DraftStore`: borradores de mensajes sin enviar por ID de canal.
  - `DefaultRouteStore`: última ruta visitada (`"lastViewedPath"`).
  - `ChannelSectionStore2`: estado de visibilidad del panel de miembros (`"isMembersOpen"`).
  - `AccessibilityStore`: preferencias de tamaño de fuente (`"fontSize": 16`) y nivel de zoom.

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original (Discord) | Mi versión (Kaiz Chat) |
| --- | --- | --- |
| Rendimiento | 25 | 100 |
| Accesibilidad | 85 | 100 |
| Buenas prácticas | 77 | 74 *(entorno HTTP local sin HTTPS)* |
| SEO | 58 | 100 |

![Auditoría Lighthouse de Kaiz Chat](./capturas/7.PNG)

## 6. Hallazgos

| # | Hallazgo | Captura |
| --- | --- | --- |
| 1 | **Layout CSS Grid de 3 columnas en escritorio:** Toda la interfaz parte de `<div id="app-mount">` y organiza barra de servidores, panel lateral (`375px`) y área principal mediante CSS Grid (`div.base_...`, `div.content_...`). | ![Hallazgo 1](./capturas/1.PNG) |
| 2 | **Anuncios de accesibilidad `aria-live` desacoplados:** Incluye `<div data-live-announcer="true">` oculto visualmente para lectores de pantalla y capas flotantes con `z-index: 1000` (`div.drag-previewer`) para evitar reflujos. | ![Hallazgo 2](./capturas/1.PNG) |
| 3 | **Mutación dinámica a Flexbox en vista móvil (`375 px`):** Al estrechar la pantalla, Discord añade la clase `is-mobile` al `<html>` y reemplaza el Grid por Flexbox (`div.appAsidePanelWrapper...`). | ![Hallazgo 3](./capturas/2.PNG) |
| 4 | **Compresión del área de chat en pantallas estrechas:** Cuando el panel lateral de canales permanece abierto en resoluciones móviles, el contenido principal queda comprimido en una franja estrecha a la derecha. | ![Hallazgo 4](./capturas/2.PNG) |
| 5 | **Tokens semánticos mediante variables CSS nativas:** Los colores de superficie y elevación usan variables (`var(--background-base-lowest)`, `var(--background-surface-high)`), facilitando temas oscuros consistentes. | ![Hallazgo 5](./capturas/3.PNG) |
| 6 | **Tipografía optimizada para lectura continua:** Emplea `var(--font-primary)` (`"gg sans", "Noto Sans", "Helvetica Neue"`) a `16px` con `text-rendering: optimizeLegibility`. | ![Hallazgo 6](./capturas/3.PNG) |
| 7 | **Comunicación en tiempo real por WebSocket Gateway (`v=9`):** Sincroniza presencia (`op: 3`), suscripciones (`op: 37`) y eventos de canal mediante un socket persistente comprimido con `zlib-stream`. | ![Hallazgo 7](./capturas/4.PNG) |
| 8 | **Sobrecarga inicial de red y telemetría constante:** La carga inicial supera las 2,000 peticiones entre bundles fragmentados y llamadas periódicas `POST /science`. | ![Hallazgo 8](./capturas/4.PNG) |
| 9 | **Persistencia modular de estado en `localStorage`:** Almacena borradores por canal (`DraftStore`), rutas (`DefaultRouteStore`) y ajustes visuales (`AccessibilityStore`) en objetos JSON `_state`. | ![Hallazgo 9](./capturas/5.PNG) |
| 10 | **Bajo puntaje de rendimiento web en Lighthouse (`25/100`):** El peso del bundle SPA penaliza fuertemente el rendimiento (`25`) y el SEO (`58`), dejando margen claro de mejora para una versión ligera. | ![Hallazgo 10](./capturas/6.PNG) |

## 7. Tres mejoras que hice en mi versión (H1.3)

1. **Arquitectura ligera en HTML5 semántico, CSS y JS puro (Performance 25 → 100):** Eliminación completa de frameworks pesados, bundles fragmentados y peticiones de telemetría (`/science`), sustituyendo los `<div>` genéricos por `<nav>`, `<main>`, `<aside>` y `<article>` con una paleta monocromática de alto contraste (negro, blanco y gris).
2. **Menú lateral colapsable (*drawer*) a `375 px`:** Corrección del problema detectado en el Hallazgo 4; en pantallas móviles de `375 px` el panel de canales se oculta por defecto y se despliega mediante un botón hamburguesa accesible (`aria-expanded`) sin comprimir el área de mensajes.
3. **Indicador explícito de conexión y cola offline:** Aprovechando el patrón de persistencia local (`DraftStore`) del Hallazgo 9, Kaiz Chat incorpora un botón/indicador visible en la barra superior (`En línea · WS Activo` / `Sin conexión · Cola local`) que encola mensajes localmente cuando cae la red y los sincroniza al reconectar.