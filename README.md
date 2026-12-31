# Mesa de Servicio de TI — Banco Digital Andino S.A. (Presentación 3D)

Presentación 3D interactiva construida en **Three.js** (ES Modules vía CDN `importmap`, sin *bundlers* ni archivos 3D externos) para la sustentación de posgrado sobre el modelo de **Mesa de Servicio de TI (ITIL 4)** del **Banco Digital Andino S.A.**

## Características principales

- **Maqueta 3D isométrica diurna (`#e8eef5`):** Oficina arquitectónica con iluminación suave, sombras, mamparas de vidrio templado, pantallas procedurales y pisos divididos por zonas con resaltado luminoso focal.
- **7 estaciones interactivas:**
  1. **Contexto (Oficinas del Banco):** 3 puestos de analistas antifraude con dashboards bancarios y micro-animaciones.
  2. **Activos TI (Cuarto de Tecnología):** Racks de servidores con LEDs dinámicos, laptops con fichas CMDB, monumento 3D del sistema IAM y técnico patrullando e inspeccionando los equipos.
  3. **Gestión del Conocimiento (Mesa de Servicio + KDB):** 2 agentes con auriculares, flujo en vivo sincronizado de 4 pasos (alerta `!` → ticket volando → consulta KDB → señal verde y `✓`), comparativa interactiva **Remoto KDB (8 min)** vs. **Soporte en sitio (48 min)** (técnico caminando al puesto) y modal con el artículo de solución conocida **`KBA-IAM-042`**.
  4. **Indicadores KPI 3D (Sala de Control):** Videowall gigante con 4 barras 3D interactivas (`FCR`, `SLA`, `MTTR`, `CSAT`) y anillos de meta.
  5. **Diagnóstico de Brechas:** Etiqueta **`Escenario Simulado`** y selector **`Estado AS-IS (Actual)` vs. `Estado Meta (Objetivo)`** con animación 3D en tiempo real.
  6. **3 Acciones de Mejora Priorizadas:** Módulos progresivos de expansión (**`ITSM`**, **`KDB`**, **`BI`**) junto a la Mesa de Servicio.
  7. **Vista Panorámica de Conclusión:** Perspectiva isométrica completa de toda la oficina operando en verde con flujo continuo de datos.
- **Controles y presentación:**
  - Navegación con barra inferior (`1`–`7`), teclas `←` / `→` o dígitos `1`–`7`.
  - Rotación y zoom libre con `OrbitControls` + botón **Centrar**.
  - **Recorrido Automático** (`Espacio`) con coreografía automática por estación.
  - **Modo Grabación** (`H`) que oculta las barras de botones y la micro-leyenda de semáforo para grabaciones limpias de pantalla.

## Ejecución local

Al usar ES Modules (`type="module"`), sirve la carpeta con cualquier servidor HTTP estático (por ejemplo, Live Server en VS Code, `npx serve .` o `python -m http.server 8085`) y abre `http://localhost:8085` en el navegador.

## Estructura del proyecto

- `index.html` — Estructura HTML, `importmap` de Three.js (`v0.164.1`), barra superior/inferior, tarjeta lateral y modal `KBA-IAM-042`.
- `styles.css` — Estilos *glassmorphism*, controles interactivos, leyenda de semáforo y Modo Grabación.
- `app.js` — Maqueta 3D procedural en Three.js, animaciones, avatares, raycasting, cámara suave (`lerp`) y recorrido automático.
