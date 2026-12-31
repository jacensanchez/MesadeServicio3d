import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================================
   DATOS DE LAS 7 ETAPAS — BANCO DIGITAL ANDINO S.A. (INTACTOS)
   ============================================================================ */

const KPI_DATA = [
  {
    id: 'fcr',
    shortLabel: 'FCR',
    name: 'Resolución en Primer Contacto (FCR)',
    valueDisplay: '76%',
    metaDisplay: '85%',
    valueNorm: 0.76,
    targetNorm: 0.85,
    targetDisplay: 'Meta: ≥ 85%',
    color: 0x38bdf8,
    colorHex: '#38bdf8',
    detail:
      'Porcentaje de incidentes resueltos en el primer contacto por Nivel 1 sin escalamiento. Brecha actual de -9 pts atribuida principalmente a bloqueos IAM/MFA y falta de artículos KCS estandarizados.'
  },
  {
    id: 'sla',
    shortLabel: 'SLA',
    name: 'Cumplimiento de Acuerdos de Nivel de Servicio',
    valueDisplay: '88%',
    metaDisplay: '95%',
    valueNorm: 0.88,
    targetNorm: 0.95,
    targetDisplay: 'Meta: ≥ 95%',
    color: 0x60a5fa,
    colorHex: '#60a5fa',
    detail:
      'Proporción de tickets cerrados dentro de los tiempos pactados por prioridad. Los picos de cierre mensual y ventanas de despliegue en Core Bancario generan incumplimientos puntuales en P2.'
  },
  {
    id: 'mttr',
    shortLabel: 'MTTR',
    name: 'Eficiencia en Tiempo Medio de Resolución (MTTR)',
    valueDisplay: '3.4 h',
    metaDisplay: '2.0 h',
    valueNorm: 0.59,
    targetNorm: 0.90,
    targetDisplay: 'Meta: ≤ 2.0 h',
    color: 0xa78bfa,
    colorHex: '#a78bfa',
    detail:
      'Tiempo promedio desde la apertura hasta la restauración del servicio (actual: 3.4 h). La correlación manual entre incidentes y activos sin CMDB actualizada prolonga el diagnóstico técnico.'
  },
  {
    id: 'csat',
    shortLabel: 'CSAT',
    name: 'Satisfacción del Usuario Interno (CSAT)',
    valueDisplay: '4.1 / 5',
    metaDisplay: '4.6 / 5',
    valueNorm: 0.82,
    targetNorm: 0.92,
    targetDisplay: 'Meta: ≥ 4.6 / 5',
    color: 0x34d399,
    colorHex: '#34d399',
    detail:
      'Calificación promedio en encuestas post-atención (82%). Los colaboradores valoran la cordialidad del equipo, pero demandan autoservicio ágil y mayor trazabilidad del estado de sus solicitudes.'
  }
];

const GAP_DIMENSIONS = [
  {
    id: 'auto',
    label: 'Autoservicio y Automatización',
    asIsText: '38%',
    metaText: '80%'
  },
  {
    id: 'cmdb',
    label: 'Madurez CMDB y Activos TI',
    asIsText: '52%',
    metaText: '90%'
  },
  {
    id: 'kcs',
    label: 'Base de Conocimiento (KCS)',
    asIsText: '45%',
    metaText: '88%'
  },
  {
    id: 'sla',
    label: 'Cumplimiento SLA y MTTR',
    asIsText: '64%',
    metaText: '95%'
  }
];

const IMPROVEMENT_STEPS = [
  {
    id: 'step-1',
    moduleCode: 'ITSM',
    priority: 'P1',
    horizon: 'Corto Plazo · 0–3 meses',
    title: 'Autoservicio IAM/MFA y Quick Wins KCS (ITSM)',
    impact: '+11 pts FCR · -35% tickets repetitivos de acceso',
    color: 0x0ea5e9,
    colorHex: '#38bdf8'
  },
  {
    id: 'step-2',
    moduleCode: 'KDB',
    priority: 'P2',
    horizon: 'Mediano Plazo · 3–6 meses',
    title: 'Consolidación CMDB y Gobierno de Activos (KDB)',
    impact: '90% trazabilidad CI · Reducción de riesgos de auditoría',
    color: 0x3b82f6,
    colorHex: '#60a5fa'
  },
  {
    id: 'step-3',
    moduleCode: 'BI',
    priority: 'P3',
    horizon: 'Largo Plazo · 6–12 meses',
    title: 'Analítica Predictiva y Mejora Continua ITIL 4 (BI)',
    impact: 'SLA ≥ 95% · MTTR ≤ 2.0 h · CSAT ≥ 4.6/5',
    color: 0x10b981,
    colorHex: '#34d399'
  }
];

const STATIONS = [
  {
    id: 1,
    navLabel: 'Contexto',
    pill: 'ESTACIÓN 01 / 07',
    title: 'Contexto del Banco y Mesa de Servicio',
    subtitle: 'Banco Digital Andino S.A. · Oficinas y Analistas Antifraude',
    description:
      'Banco Digital Andino S.A. opera una arquitectura nativa digital con más de 1.2M de clientes y canales móviles de alta disponibilidad. La Mesa de Servicio de TI actúa como Punto Único de Contacto (SPOC) bajo ITIL 4 para garantizar la continuidad operativa de analistas antifraude y personal de oficinas.',
    highlights: [
      '<strong>Modelo operativo 24/7:</strong> Soporte N1/N2 articulado con Core Bancario, Seguridad IAM y Operaciones Cloud.',
      '<strong>Rol estratégico:</strong> Protege la experiencia del cliente final al minimizar interrupciones internas.',
      '<strong>Desafío actual:</strong> El crecimiento acelerado de transacciones exige evolucionar de soporte reactivo a gestión proactiva.'
    ],
    camPos: new THREE.Vector3(-11.8, 9.8, 21.2),
    lookAt: new THREE.Vector3(-8.8, 1.0, 6.8),
    rightBias: 3.0,
    simulated: false
  },
  {
    id: 2,
    navLabel: 'Activos TI',
    pill: 'ESTACIÓN 02 / 07',
    title: 'Gestión de Activos TI y Ciclo de Vida',
    subtitle: 'Cuarto de Tecnología · Servidores, Inventario y Sistema IAM',
    description:
      'El gobierno de activos de TI (ITAM) sincronizado con la CMDB permite visibilidad completa desde la adquisición hasta el retiro seguro certificado, integrando racks de servidores, inventario de laptops y el sistema de identidad IAM conectados directamente con los puestos de oficina.',
    highlights: [
      '<strong>Infraestructura trazable:</strong> Servidores críticos, inventario de laptops y control de accesos IAM/MFA.',
      '<strong>CMDB centralizada:</strong> Relaciona equipos, licencias cloud y servicios críticos para acelerar el análisis de impacto.',
      '<strong>Cumplimiento regulatorio:</strong> Sanitización criptográfica de medios y control estricto de Shadow IT.'
    ],
    camPos: new THREE.Vector3(-1.0, 9.2, 5.8),
    lookAt: new THREE.Vector3(-9.4, 1.8, -7.2),
    rightBias: 2.8,
    simulated: false
  },
  {
    id: 3,
    navLabel: 'Conocimiento',
    pill: 'ESTACIÓN 03 / 07',
    title: 'Gestión del Conocimiento (KCS)',
    subtitle: 'Mesa de Servicio en acción con Base de Conocimiento (KDB)',
    description:
      'La adopción de Knowledge-Centered Service (KCS) convierte cada incidente recurrente en conocimiento reutilizable. Observe en la maqueta cómo la alerta roja (!) en el puesto del analista genera un ticket hacia la Mesa de Servicio, el agente consulta la Base de Conocimiento (KDB) y resuelve el incidente en verde.',
    highlights: [
      '<strong>Flujo visual en vivo:</strong> Alerta roja (!) → Ticket volando → Consulta en KDB → Señal verde de resolución.',
      '<strong>Impacto directo en IAM/MFA:</strong> Reduce el tiempo de atención de bloqueos de 48 min a 8 min.',
      '<strong>Interacción 3D:</strong> Haz clic en el módulo luminoso KDB o en el botón superior para abrir el artículo modelo.'
    ],
    camPos: new THREE.Vector3(1.8, 12.2, 25.0),
    lookAt: new THREE.Vector3(1.4, 1.6, 5.2),
    rightBias: 5.4,
    simulated: false
  },
  {
    id: 4,
    navLabel: 'KPIs 3D',
    pill: 'ESTACIÓN 04 / 07',
    title: '4 Indicadores KPI de Desempeño',
    subtitle: 'Sala de Control · Videowall interactivo (FCR, SLA, MTTR, CSAT)',
    description:
      'El monitoreo de indicadores balanceados en el videowall de la Sala de Control permite evaluar eficiencia operativa, cumplimiento de compromisos y percepción del usuario. Selecciona cualquier barra 3D (o botón inferior) para inspeccionar su meta y análisis.',
    highlights: [
      '<strong>Anillos de Meta 3D:</strong> Cada barra en el videowall marca con precisión el umbral objetivo institucional.',
      '<strong>Lectura ejecutiva:</strong> FCR (76%) y MTTR (3.4 h) concentran las principales oportunidades de mejora.'
    ],
    camPos: new THREE.Vector3(8.4, 5.2, 7.2),
    lookAt: new THREE.Vector3(8.4, 3.3, -12.4),
    rightBias: 3.1,
    simulated: false
  },
  {
    id: 5,
    navLabel: 'Brechas',
    pill: 'ESTACIÓN 05 / 07',
    title: 'Diagnóstico de Brechas',
    subtitle: 'Sala de Control · Comparativa interactiva AS-IS vs Meta',
    description:
      'A partir de un escenario simulado de evaluación de madurez ITIL 4, se contrasta la línea base actual (AS-IS) frente al estado objetivo (Meta) sobre el videowall de control. Alterna el selector para animar en 3D el cierre de brechas.',
    highlights: [
      '<strong>Mayor brecha (-42 pts):</strong> Autoservicio y automatización de solicitudes repetitivas N0/N1.',
      '<strong>Habilitador clave:</strong> Elevar KCS (+43 pts) y CMDB (+38 pts) impulsa directamente SLA y MTTR.'
    ],
    camPos: new THREE.Vector3(1.8, 6.2, 3.4),
    lookAt: new THREE.Vector3(8.4, 3.2, -12.2),
    rightBias: 3.5,
    simulated: true
  },
  {
    id: 6,
    navLabel: 'Mejoras',
    pill: 'ESTACIÓN 06 / 07',
    title: '3 Acciones de Mejora Priorizadas',
    subtitle: 'Módulos progresivos de expansión junto a la Mesa de Servicio (ITSM, KDB, BI)',
    description:
      'Las iniciativas se materializan en tres módulos progresivos de expansión (ITSM, KDB y BI) que se iluminan junto a la Mesa de Servicio, combinando victorias tempranas en automatización con gobierno CMDB y analítica predictiva.',
    highlights: [
      '<strong>Enfoque incremental:</strong> Genera valor visible desde el primer trimestre sin interrumpir la operación bancaria.',
      '<strong>Alineación estratégica:</strong> Cada módulo (ITSM, KDB, BI) cierra brechas específicas detectadas en el diagnóstico.'
    ],
    camPos: new THREE.Vector3(3.8, 9.0, 17.2),
    lookAt: new THREE.Vector3(13.2, 2.0, 5.4),
    rightBias: 3.0,
    simulated: false
  },
  {
    id: 7,
    navLabel: 'Conclusión',
    pill: 'ESTACIÓN 07 / 07',
    title: 'Vista Panorámica y Conclusiones',
    subtitle: 'Oficina operando en verde con flujo continuo integrado',
    description:
      'La articulación de Activos TI, Gestión del Conocimiento KDB, KPIs accionables en Sala de Control y los módulos ITSM/KDB/BI transforma la Mesa de Servicio de Banco Digital Andino S.A. en un motor estratégico de resiliencia y experiencia digital.',
    highlights: [
      '<strong>Impacto proyectado a 12 meses:</strong> FCR ≥ 85%, Cumplimiento SLA ≥ 95%, MTTR ≤ 2.0 h y CSAT ≥ 4.6/5.',
      '<strong>Valor institucional:</strong> Menor riesgo operativo, optimización de costos de soporte y mayor agilidad tecnológica.',
      '<strong>Navegación libre:</strong> Rota la maqueta con el mouse o presiona <code>H</code> para grabar en pantalla limpia.'
    ],
    camPos: new THREE.Vector3(16.0, 29.0, 39.0),
    lookAt: new THREE.Vector3(1.5, 0.8, 0.0),
    rightBias: 7.2,
    simulated: false
  }
];

/* ============================================================================
   ESTADO GLOBAL
   ============================================================================ */

const state = {
  currentStationIndex: 0,
  selectedKpiId: 'fcr',
  gapMode: 'asis', // 'asis' | 'meta'
  supportMode: 'remote', // 'remote' | 'onsite'
  selectedStepId: 'step-1',
  recordingMode: false,
  cardCollapsed: false,
  modalOpen: false,
  isTransitioningCamera: true,
  desiredCamPos: new THREE.Vector3(),
  desiredTarget: new THREE.Vector3(),
  ticketProgress: 0,
  onsiteProgress: 0,
  liveFlowStep: -1,
  autoTour: false,
  tourElapsed: 0,
  tourMidActionDone: false,
  tourSubIdx: -1,
  hoveredInteractive: null
};

/* ============================================================================
   RENDERER, ESCENA DIURNA (#e8eef5), CÁMARA E ILUMINACIÓN SUAVE CON SOMBRAS
   ============================================================================ */

const container = document.getElementById('scene-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe8eef5);
scene.fog = new THREE.Fog(0xe8eef5, 65, 138);

const camera = new THREE.PerspectiveCamera(
  40,
  window.innerWidth / window.innerHeight,
  0.1,
  240
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// Reflejos diurnos suaves para vidrio, aluminio y pantallas
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const roomEnv = new RoomEnvironment();
scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
scene.environmentIntensity = 0.42;
roomEnv.dispose();
pmremGenerator.dispose();

// OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.rotateSpeed = 0.72;
controls.zoomSpeed = 0.85;
controls.panSpeed = 0.65;
controls.minDistance = 6.5;
controls.maxDistance = 78;
controls.maxPolarAngle = Math.PI * 0.465;

controls.addEventListener('start', () => {
  state.isTransitioningCamera = false;
});

// Iluminación diurna arquitectónica con sombras suaves
const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.15);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
sunLight.position.set(22, 34, 24);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 96;
const sBound = 24;
sunLight.shadow.camera.left = -sBound;
sunLight.shadow.camera.right = sBound;
sunLight.shadow.camera.top = sBound;
sunLight.shadow.camera.bottom = -sBound;
sunLight.shadow.bias = -0.0004;
sunLight.shadow.normalBias = 0.025;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0xbfdbfe, 0.52);
fillLight.position.set(-24, 18, -16);
scene.add(fillLight);

/* ============================================================================
   UTILIDADES DE MATERIALES, TEXTURAS DE ETIQUETAS Y AVATARES ESTILIZADOS
   ============================================================================ */

const interactiveMeshes = [];

function createMatteMaterial(color, roughness = 0.72, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function createGlassPartitionMaterial(tint = 0xbae6fd, opacity = 0.28) {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 0.08,
    metalness: 0.06,
    reflectivity: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity
  });
}

function createCanvasTexture(width, height, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return { texture: tex, canvas, ctx };
}

/** Etiqueta arquitectónica plana sobre el suelo de cada zona (nunca tapa objetos ni otras etiquetas) */
function createFloorZoneLabel(title, subtitle, accentHex, width = 7.4, depth = 1.45) {
  const { texture } = createCanvasTexture(768, 160, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    // Píldora limpia semitransparente sobre el piso
    const r = 20;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(6, 6, w - 12, h - 12, r);
    ctx.fill();
    ctx.stroke();

    // Franja lateral de color de zona
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.roundRect(14, 16, 14, h - 32, 7);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '700 40px Inter, Segoe UI, sans-serif';
    ctx.fillText(title, 48, subtitle ? 58 : h / 2);

    if (subtitle) {
      ctx.fillStyle = '#475569';
      ctx.font = '600 26px "JetBrains Mono", Consolas, monospace';
      ctx.fillText(subtitle, 48, 112);
    }
  });

  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -2
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.032;
  return mesh;
}

/** Placa diegética montada directamente en mobiliario/módulos */
function createSignPlaque(text, subtext, bgHex, borderHex, textHex, wWorld, hWorld) {
  const { texture } = createCanvasTexture(560, subtext ? 164 : 120, (ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(6, 6, w - 12, h - 12, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = textHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${subtext ? 32 : 40}px Inter, Segoe UI, sans-serif`;
    ctx.fillText(text, w / 2, subtext ? 60 : h / 2 + 2, w - 48);

    if (subtext) {
      ctx.fillStyle = borderHex;
      ctx.font = '600 22px "JetBrains Mono", Consolas, monospace';
      ctx.fillText(subtext, w / 2, 114, w - 48);
    }
  });

  const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
  return new THREE.Mesh(new THREE.PlaneGeometry(wWorld, hWorld), mat);
}

/** Pantallas corporativas procedurales para monitores antifraude (Estación 1) */
function createAntifraudScreenTexture(mode = 'normal') {
  const { texture } = createCanvasTexture(512, 288, (ctx, w, h) => {
    ctx.fillStyle = mode === 'alert' ? '#200b12' : '#0b1526';
    ctx.fillRect(0, 0, w, h);

    // Barra superior de aplicación bancaria
    const headerCol = mode === 'alert' ? '#b91c1c' : mode === 'ok' ? '#047857' : '#0369a1';
    ctx.fillStyle = headerCol;
    ctx.fillRect(0, 0, w, 40);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 18px Inter, Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('ANDINO · MONITOR ANTIFRAUDE', 16, 20);

    ctx.font = '600 14px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(mode === 'alert' ? 'IAM LOCK' : mode === 'ok' ? 'SLA OK' : 'EN LÍNEA', w - 16, 20);

    if (mode === 'alert') {
      // Tarjeta central de bloqueo IAM/MFA
      ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(42, 72, w - 84, 168, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fecaca';
      ctx.textAlign = 'center';
      ctx.font = '700 30px Inter, Segoe UI, sans-serif';
      ctx.fillText('BLOQUEO IAM / MFA', w / 2, 132);

      ctx.fillStyle = '#fca5a5';
      ctx.font = '600 18px "JetBrains Mono", Consolas, monospace';
      ctx.fillText('ERROR AADSTS50074 · TOKEN', w / 2, 178);

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(140, 204, w - 280, 12);
      return;
    }

    // Gráfica de líneas de monitoreo transaccional
    ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
    ctx.beginPath();
    ctx.roundRect(18, 56, 290, 140, 10);
    ctx.fill();

    ctx.strokeStyle = mode === 'ok' ? '#34d399' : '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    const pts = [165, 142, 150, 118, 126, 94, 104, 82, 92];
    pts.forEach((py, idx) => {
      const px = 32 + idx * 32;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Panel lateral derecho de alertas / riesgo
    ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
    ctx.beginPath();
    ctx.roundRect(322, 56, 172, 140, 10);
    ctx.fill();

    const barAccent = mode === 'ok' ? '#10b981' : '#38bdf8';
    [0.82, 0.56, 0.91, 0.68].forEach((val, idx) => {
      const y = 78 + idx * 28;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(338, y, 140, 14);
      ctx.fillStyle = idx === 2 ? '#34d399' : barAccent;
      ctx.fillRect(338, y, 140 * val, 14);
    });

    // Franja inferior de estado
    ctx.fillStyle = mode === 'ok' ? 'rgba(16, 185, 129, 0.24)' : 'rgba(56, 189, 248, 0.16)';
    ctx.beginPath();
    ctx.roundRect(18, 212, w - 36, 56, 10);
    ctx.fill();

    ctx.fillStyle = mode === 'ok' ? '#6ee7b7' : '#bae6fd';
    ctx.textAlign = 'left';
    ctx.font = '600 18px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(
      mode === 'ok' ? '✓ ACCESO IAM VERIFICADO · OPERACIÓN EN VERDE' : 'TX/MIN: 4,280 · RIESGO: BAJO · CORE OK',
      34,
      241
    );
  });
  return texture;
}

/** Pantallas de laptops de inventario CMDB (Estación 2) */
function createInventoryLaptopTexture(assetTag, statusLabel, accentHex) {
  const { texture } = createCanvasTexture(384, 240, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#0b1220';
    ctx.font = '700 16px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('CMDB · ACTIVO TI', 14, 17);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 28px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(assetTag, 18, 84);

    // Píldora de estado
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(18, 114, 210, 38, 19);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accentHex;
    ctx.font = '700 17px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(statusLabel, 123, 134);

    // Código de barras estilizado inferior
    ctx.fillStyle = '#cbd5e1';
    for (let i = 0; i < 24; i++) {
      const bw = i % 3 === 0 ? 6 : 3;
      ctx.fillRect(18 + i * 14, 178, bw, 36);
    }
  });
  return texture;
}

/** Pantallas ITSM y KDB para los agentes de Mesa de Servicio (Estación 3) */
function createServiceDeskScreenTexture(variant = 'itsm') {
  const { texture } = createCanvasTexture(384, 224, (ctx, w, h) => {
    ctx.fillStyle = '#0b1526';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = variant === 'itsm' ? '#0284c7' : '#059669';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 16px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(variant === 'itsm' ? 'CONSOLA ITSM · COLA N1' : 'BASE KDB · KBA-IAM-042', 14, 17);

    // Filas de tickets o pasos de artículo KDB
    const rowColors = variant === 'itsm' ? ['#ef4444', '#f59e0b', '#10b981', '#38bdf8'] : ['#38bdf8', '#34d399', '#34d399', '#60a5fa'];
    rowColors.forEach((col, i) => {
      const y = 52 + i * 38;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.beginPath();
      ctx.roundRect(16, y, w - 32, 28, 6);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.fillRect(22, y + 6, 12, 16);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(46, y + 10, 180 + (i % 2) * 55, 8);
    });
  });
  return texture;
}

/** Ícono flotante verde de verificación (✓) al resolverse un incidente */
function createCheckBadgeSprite() {
  const { texture } = createCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 104, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 14;
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(76, 132);
    ctx.lineTo(114, 168);
    ctx.lineTo(182, 92);
    ctx.stroke();
  });

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0, depthWrite: false })
  );
  sprite.scale.set(0.95, 0.95, 1);
  return sprite;
}

/** Ícono flotante de inspección / mantenimiento para técnicos caminando */
function createInspectBadgeSprite(accentHex = '#0ea5e9') {
  const { texture } = createCanvasTexture(192, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 10;
    ctx.stroke();

    // Engranaje minimalista dibujado con trazos limpios
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 30, Math.sin(a) * 30);
      ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
      ctx.stroke();
    }
    ctx.restore();
  });

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false })
  );
  sprite.scale.set(0.72, 0.72, 1);
  return sprite;
}

/** Avatar estilizado de pie con piernas y brazos articulados para caminar */
function createWalkingAvatar({
  shirtColor = 0x0284c7,
  skinColor = 0xf4c7a1,
  withHeadset = false
} = {}) {
  const root = new THREE.Group();
  const bodyBounce = new THREE.Group();
  root.add(bodyBounce);

  const pantsMat = createMatteMaterial(0x1e293b, 0.8);
  const shoeMat = createMatteMaterial(0x0f172a, 0.7);
  const torsoMat = createMatteMaterial(shirtColor, 0.62);
  const skinMat = createMatteMaterial(skinColor, 0.58);

  // Piernas articuladas desde la cadera (y = 0.74)
  function makeLeg(xOffset) {
    const hip = new THREE.Group();
    hip.position.set(xOffset, 0.74, 0);

    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.66, 0.18), pantsMat);
    leg.position.y = -0.33;
    leg.castShadow = true;
    hip.add(leg);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.1, 0.28), shoeMat);
    shoe.position.set(0, -0.68, 0.04);
    shoe.castShadow = true;
    hip.add(shoe);

    bodyBounce.add(hip);
    return hip;
  }

  const legL = makeLeg(-0.12);
  const legR = makeLeg(0.12);

  // Torso y gafete corporativo
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.62, 16), torsoMat);
  torso.position.y = 1.06;
  torso.castShadow = true;
  bodyBounce.add(torso);

  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.16, 0.03),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  badge.position.set(0.08, 1.12, 0.24);
  bodyBounce.add(badge);

  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), torsoMat);
  shoulders.scale.set(1.18, 0.48, 0.8);
  shoulders.position.y = 1.35;
  shoulders.castShadow = true;
  bodyBounce.add(shoulders);

  // Brazos articulados desde hombros (y = 1.32)
  function makeArm(xOffset) {
    const shoulder = new THREE.Group();
    shoulder.position.set(xOffset, 1.32, 0);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.5, 10), torsoMat);
    arm.position.y = -0.24;
    arm.castShadow = true;
    shoulder.add(arm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), skinMat);
    hand.position.y = -0.5;
    shoulder.add(hand);

    bodyBounce.add(shoulder);
    return shoulder;
  }

  const armL = makeArm(-0.29);
  const armR = makeArm(0.29);

  // Cabeza esférica
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.11, 10), skinMat);
  neck.position.y = 1.44;
  bodyBounce.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.66;
  bodyBounce.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.205, 18, 16), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.212, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
    createMatteMaterial(0x1e293b, 0.8)
  );
  hair.position.y = 0.02;
  hair.rotation.x = -0.18;
  headGroup.add(hair);

  if (withHeadset) {
    const bandMat = createMatteMaterial(0x0f172a, 0.35, 0.5);
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.45
    });
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.222, 0.022, 8, 22, Math.PI),
      bandMat
    );
    band.position.y = 0.02;
    headGroup.add(band);

    const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.04, 12), accentMat);
    earL.rotation.z = Math.PI / 2;
    earL.position.set(-0.22, 0, 0);
    headGroup.add(earL);

    const earR = earL.clone();
    earR.position.x = 0.22;
    headGroup.add(earR);
  }

  return {
    root,
    headGroup,
    updatePose(walkPhase, isWalking, isInspecting, t) {
      if (isWalking) {
        const swing = Math.sin(walkPhase) * 0.58;
        legL.rotation.x = swing;
        legR.rotation.x = -swing;
        armL.rotation.x = -swing * 0.72;
        armR.rotation.x = swing * 0.72;
        bodyBounce.position.y = Math.abs(Math.sin(walkPhase)) * 0.045;
        headGroup.rotation.y = Math.sin(walkPhase * 0.5) * 0.06;
      } else {
        legL.rotation.x *= 0.82;
        legR.rotation.x *= 0.82;
        bodyBounce.position.y *= 0.82;
        if (isInspecting) {
          armL.rotation.x = -0.68 + Math.sin(t * 5.2) * 0.14;
          armR.rotation.x = -0.62 + Math.cos(t * 4.8) * 0.14;
          headGroup.rotation.y = Math.sin(t * 2.2) * 0.18;
        } else {
          armL.rotation.x *= 0.82;
          armR.rotation.x *= 0.82;
          headGroup.rotation.y *= 0.85;
        }
      }
    }
  };
}

/** Interpolar ángulo más corto en radianes */
function lerpAngle(current, target, alpha) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

/** Avatar estilizado (cabeza esférica + torso + brazos + diadema opcional) */
function createStylizedAvatar({
  shirtColor = 0x1e40af,
  skinColor = 0xf4c7a1,
  withHeadset = false
} = {}) {
  const root = new THREE.Group();

  // Pivot del torso superior (permite que el agente gire hacia la KDB)
  const upperBody = new THREE.Group();
  upperBody.position.y = 0.72;
  root.add(upperBody);

  // Piernas sentadas
  const pantsMat = createMatteMaterial(0x334155, 0.8);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.42), pantsMat);
  legL.position.set(-0.13, 0.52, 0.16);
  legL.castShadow = true;
  root.add(legL);

  const legR = legL.clone();
  legR.position.x = 0.13;
  root.add(legR);

  // Torso redondeado
  const torsoMat = createMatteMaterial(shirtColor, 0.65);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.62, 16), torsoMat);
  torso.position.y = 0.31;
  torso.castShadow = true;
  upperBody.add(torso);

  // Hombros redondeados
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), torsoMat);
  shoulders.scale.set(1.18, 0.52, 0.82);
  shoulders.position.y = 0.60;
  shoulders.castShadow = true;
  upperBody.add(shoulders);

  // Brazos hacia el escritorio (+Z local)
  const armGeo = new THREE.CylinderGeometry(0.065, 0.06, 0.46, 10);
  const armL = new THREE.Mesh(armGeo, torsoMat);
  armL.position.set(-0.26, 0.42, 0.18);
  armL.rotation.x = Math.PI * 0.36;
  armL.rotation.z = -0.15;
  armL.castShadow = true;
  upperBody.add(armL);

  const armR = new THREE.Mesh(armGeo, torsoMat);
  armR.position.set(0.26, 0.42, 0.18);
  armR.rotation.x = Math.PI * 0.36;
  armR.rotation.z = 0.15;
  armR.castShadow = true;
  upperBody.add(armR);

  // Cuello y cabeza esférica
  const skinMat = createMatteMaterial(skinColor, 0.58);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 12), skinMat);
  neck.position.y = 0.68;
  upperBody.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.90;
  upperBody.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 16), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Cabello estilizado minimalista
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.218, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
    createMatteMaterial(0x1e293b, 0.8)
  );
  hair.position.y = 0.02;
  hair.rotation.x = -0.18;
  headGroup.add(hair);

  // Diadema / Auriculares (para agentes de Mesa de Servicio)
  if (withHeadset) {
    const bandMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.32,
      metalness: 0.55
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.45,
      roughness: 0.25
    });

    const headband = new THREE.Mesh(
      new THREE.TorusGeometry(0.228, 0.024, 8, 24, Math.PI),
      bandMat
    );
    headband.position.y = 0.02;
    headGroup.add(headband);

    const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.045, 14), accentMat);
    earL.rotation.z = Math.PI / 2;
    earL.position.set(-0.225, 0.0, 0.0);
    headGroup.add(earL);

    const earR = earL.clone();
    earR.position.x = 0.225;
    headGroup.add(earR);

    // Micrófono de diadema
    const micBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.22, 8), bandMat);
    micBoom.rotation.x = Math.PI / 2;
    micBoom.rotation.z = 0.38;
    micBoom.position.set(-0.16, -0.07, 0.13);
    headGroup.add(micBoom);

    const micTip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), accentMat);
    micTip.position.set(-0.08, -0.08, 0.22);
    headGroup.add(micTip);
  }

  return { root, upperBody, headGroup, armL, armR };
}

/** Silla de oficina moderna */
function createOfficeChair(seatColor = 0x334155) {
  const chair = new THREE.Group();
  const metal = createMatteMaterial(0x64748b, 0.35, 0.65);
  const fabric = createMatteMaterial(seatColor, 0.85);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.44, 10), metal);
  pole.position.y = 0.24;
  chair.add(pole);

  // Base de 5 estrellas
  for (let i = 0; i < 5; i++) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 0.34), metal);
    const a = (i / 5) * Math.PI * 2;
    leg.position.set(Math.sin(a) * 0.16, 0.04, Math.cos(a) * 0.16);
    leg.rotation.y = a;
    chair.add(leg);
  }

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.60), fabric);
  seat.position.y = 0.48;
  seat.castShadow = true;
  chair.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.68, 0.08), fabric);
  back.position.set(0, 0.84, -0.27);
  back.castShadow = true;
  chair.add(back);

  return chair;
}

/** Planta arquitectónica en maceta minimalista */
function createOfficePlant(x, z, scale = 1.0) {
  const plant = new THREE.Group();
  plant.position.set(x, 0, z);
  plant.scale.setScalar(scale);

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.28, 0.56, 14),
    createMatteMaterial(0xf8fafc, 0.5)
  );
  pot.position.y = 0.28;
  pot.castShadow = true;
  plant.add(pot);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.04, 12),
    createMatteMaterial(0x785a46, 0.9)
  );
  soil.position.y = 0.55;
  plant.add(soil);

  const leafMat = createMatteMaterial(0x16a34a, 0.65);
  const leafDark = createMatteMaterial(0x15803d, 0.65);
  const positions = [
    [0, 0.96, 0, 0.36],
    [0.18, 0.82, 0.12, 0.26],
    [-0.18, 0.84, -0.1, 0.28],
    [0.12, 0.78, -0.16, 0.24],
    [-0.12, 0.78, 0.16, 0.24]
  ];
  positions.forEach(([lx, ly, lz, r], idx) => {
    const foliage = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 0),
      idx % 2 === 0 ? leafMat : leafDark
    );
    foliage.position.set(lx, ly, lz);
    foliage.castShadow = true;
    plant.add(foliage);
  });

  scene.add(plant);
  return plant;
}

/* ============================================================================
   ARQUITECTURA DE LA MAQUETA ISOMÉTRICA (PISO POR ZONAS, PAREDES Y DIVISIONES)
   ============================================================================ */

function buildOfficeArchitecture() {
  const arch = new THREE.Group();
  scene.add(arch);

  const W = 34;
  const D = 26;

  // Plano sutil exterior de suelo para proyectar la sombra suave de la maqueta
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.ShadowMaterial({ opacity: 0.12 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -0.92;
  shadowFloor.receiveShadow = true;
  arch.add(shadowFloor);

  // Losa base blanca limpia de maqueta arquitectónica
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.8, 0.9, D + 0.8),
    createMatteMaterial(0xf8fafc, 0.55)
  );
  plinth.position.set(0, -0.46, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  arch.add(plinth);

  // Filete inferior gris azulado elegante en el borde de la losa
  const plinthTrim = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.92, 0.14, D + 0.92),
    createMatteMaterial(0x94a3b8, 0.45, 0.25)
  );
  plinthTrim.position.set(0, -0.84, 0);
  arch.add(plinthTrim);

  // Piso principal de oficina (porcelanato claro neutro con micro-cuadrícula)
  const { texture: floorTex } = createCanvasTexture(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = 2;
    const step = 64;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  });
  floorTex.wrapS = THREE.RepeatWrapping;
  floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(4, 3);

  const mainFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, metalness: 0.04 })
  );
  mainFloor.rotation.x = -Math.PI / 2;
  mainFloor.position.y = 0.005;
  mainFloor.receiveShadow = true;
  arch.add(mainFloor);

  // Zonas del piso con colores arquitectónicos suaves y bordes luminosos focales
  const zones = [
    { x: -9.4, z: 6.2, w: 13.8, d: 11.4, color: 0xdfe9f5, accent: 0x2563eb, stationIndices: [0] }, // Zona 1: Oficinas
    { x: -9.4, z: -6.7, w: 13.8, d: 11.6, color: 0xdbe5f0, accent: 0x0284c7, stationIndices: [1] }, // Zona 2: Cuarto Tecnología
    { x: 5.5, z: 5.4, w: 11.2, d: 10.6, color: 0xdcf2f8, accent: 0x0891b2, stationIndices: [2] }, // Zona 3: Mesa de Servicio
    { x: 8.6, z: -6.7, w: 15.2, d: 11.6, color: 0xe2e8f0, accent: 0x6366f1, stationIndices: [3, 4] }, // Zona 4/5: Sala de Control
    { x: 13.9, z: 5.4, w: 4.8, d: 10.6, color: 0xdbf4ea, accent: 0x059669, stationIndices: [5] } // Zona 6: Expansión Mejoras
  ];

  const zoneBorders = [];

  zones.forEach((z) => {
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(z.w, z.d),
      createMatteMaterial(z.color, 0.82)
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(z.x, 0.014, z.z);
    pad.receiveShadow = true;
    arch.add(pad);

    // Marco perimetral luminoso en el suelo para resaltar la zona activa
    const borderMat = new THREE.MeshBasicMaterial({
      color: z.accent,
      transparent: true,
      opacity: 0.14
    });
    const borderGroup = new THREE.Group();
    borderGroup.position.set(z.x, 0.024, z.z);
    const tStrip = 0.13;
    const hStrip = 0.02;

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(z.w, hStrip, tStrip), borderMat);
    topBar.position.z = -z.d / 2 + tStrip / 2;
    const botBar = topBar.clone();
    botBar.position.z = z.d / 2 - tStrip / 2;

    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(tStrip, hStrip, z.d - tStrip * 2), borderMat);
    leftBar.position.x = -z.w / 2 + tStrip / 2;
    const rightBar = leftBar.clone();
    rightBar.position.x = z.w / 2 - tStrip / 2;

    borderGroup.add(topBar, botBar, leftBar, rightBar);
    arch.add(borderGroup);

    zoneBorders.push({
      mat: borderMat,
      baseColor: new THREE.Color(z.accent),
      stationIndices: z.stationIndices
    });
  });

  // Etiquetas planas en el piso para cada zona (ubicadas en áreas despejadas sin superposición)
  const floorLabels = [
    {
      title: 'OFICINAS DEL BANCO',
      sub: 'ANALISTAS ANTIFRAUDE · EST. 1',
      color: '#2563eb',
      x: -10.8,
      z: 10.6,
      w: 8.2,
      d: 1.45
    },
    {
      title: 'CUARTO DE TECNOLOGÍA',
      sub: 'ACTIVOS TI · SERVIDORES E IAM · EST. 2',
      color: '#0284c7',
      x: -12.4,
      z: -2.1,
      w: 7.4,
      d: 1.4
    },
    {
      title: 'MESA DE SERVICIO TI',
      sub: 'SOPORTE N1 Y KDB · EST. 3',
      color: '#0891b2',
      x: 5.2,
      z: 9.6,
      w: 7.2,
      d: 1.4
    },
    {
      title: 'SALA DE CONTROL',
      sub: 'VIDEOWALL KPIs Y BRECHAS · EST. 4-5',
      color: '#6366f1',
      x: 8.4,
      z: -2.8,
      w: 8.2,
      d: 1.4
    },
    {
      title: 'MEJORAS',
      sub: 'ITSM · KDB · BI',
      color: '#059669',
      x: 13.8,
      z: 10.7,
      w: 4.1,
      d: 1.15
    }
  ];

  floorLabels.forEach((fl) => {
    const lbl = createFloorZoneLabel(fl.title, fl.sub, fl.color, fl.w, fl.d);
    lbl.position.set(fl.x, 0.028, fl.z);
    arch.add(lbl);
  });

  // Paredes traseras de corte isométrico (Norte y Oeste)
  const wallMat = createMatteMaterial(0xf8fafc, 0.72);
  const trimMat = createMatteMaterial(0x1e293b, 0.45, 0.3);

  const northWall = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 6.6, 0.45), wallMat);
  northWall.position.set(0, 3.3, -D / 2 - 0.15);
  northWall.castShadow = true;
  northWall.receiveShadow = true;
  arch.add(northWall);

  const northCap = new THREE.Mesh(new THREE.BoxGeometry(W + 0.65, 0.14, 0.52), trimMat);
  northCap.position.set(0, 6.65, -D / 2 - 0.15);
  arch.add(northCap);

  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.6, D + 0.2), wallMat);
  westWall.position.set(-W / 2 - 0.15, 3.3, 0);
  westWall.castShadow = true;
  westWall.receiveShadow = true;
  arch.add(westWall);

  const westCap = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, D + 0.25), trimMat);
  westCap.position.set(-W / 2 - 0.15, 6.65, 0);
  arch.add(westCap);

  // Ventanales arquitectónicos iluminados sobre la pared Oeste (luz natural)
  [-7.5, 0.5, 8.2].forEach((wz) => {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.8, 5.2), trimMat);
    winFrame.position.set(-W / 2 + 0.1, 3.55, wz);
    arch.add(winFrame);

    const winPane = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 3.5, 4.9),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
    );
    winPane.position.set(-W / 2 + 0.14, 3.55, wz);
    arch.add(winPane);
  });

  // Letrero corporativo discreto en la pared Norte (lado izquierdo sobre Cuarto TI)
  const bankSign = createSignPlaque(
    'BANCO DIGITAL ANDINO S.A.',
    'CENTRO DE OPERACIONES TI',
    '#0f172a',
    '#38bdf8',
    '#f8fafc',
    7.6,
    1.55
  );
  bankSign.position.set(-9.4, 5.2, -D / 2 + 0.11);
  arch.add(bankSign);

  // Divisiones de vidrio templado del Cuarto de Tecnología (dejan ver todo el interior)
  const glassMat = createGlassPartitionMaterial(0xbae6fd, 0.26);
  const mullionMat = createMatteMaterial(0x475569, 0.35, 0.65);

  // Vidrio frontal izquierdo del Cuarto de Tecnología (con puerta abierta al centro)
  const glassFrontL = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.4, 0.1), glassMat);
  glassFrontL.position.set(-13.8, 1.7, -0.75);
  arch.add(glassFrontL);

  const glassFrontR = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.4, 0.1), glassMat);
  glassFrontR.position.set(-4.6, 1.7, -0.75);
  arch.add(glassFrontR);

  // Vidrio derecho separando Cuarto TI y Sala de Control
  const glassSide = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.4, 11.8), glassMat);
  glassSide.position.set(-2.3, 1.7, -6.7);
  arch.add(glassSide);

  // Postes de aluminio de la mampara de vidrio
  [
    [-16.6, -0.75],
    [-11.0, -0.75],
    [-6.8, -0.75],
    [-2.3, -0.75],
    [-2.3, -6.7],
    [-2.3, -12.6]
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.55, 0.12), mullionMat);
    post.position.set(px, 1.77, pz);
    arch.add(post);
  });

  // Plantas ornamentales en esquinas limpias
  createOfficePlant(-15.8, 11.2, 1.05);
  createOfficePlant(-0.8, 11.2, 0.92);
  createOfficePlant(15.8, -11.4, 1.0);
  createOfficePlant(15.8, 11.2, 0.88);

  const greenZoneCol = new THREE.Color(0x10b981);

  return {
    update(t, dt, allGreen) {
      const lerp = 1 - Math.exp(-5.5 * dt);
      const pulse = 0.72 + Math.sin(t * 2.8) * 0.16;

      zoneBorders.forEach((zb) => {
        const isActive = zb.stationIndices.includes(state.currentStationIndex);
        const targetCol = allGreen ? greenZoneCol : zb.baseColor;
        const targetOp = allGreen ? 0.62 : isActive ? pulse : 0.14;

        zb.mat.color.lerp(targetCol, lerp);
        zb.mat.opacity += (targetOp - zb.mat.opacity) * lerp;
      });
    }
  };
}

/* ============================================================================
   ESTACIÓN 1: OFICINAS DEL BANCO (3 ESCRITORIOS, SILLAS, MONITORES Y ANALISTAS)
   ============================================================================ */

function buildStation1Offices() {
  const officesGroup = new THREE.Group();
  scene.add(officesGroup);

  const woodMat = createMatteMaterial(0xebd5b3, 0.62);
  const legMat = createMatteMaterial(0x334155, 0.4, 0.55);
  const bezelMat = createMatteMaterial(0x1e293b, 0.35, 0.4);
  const drawerMat = createMatteMaterial(0xf8fafc, 0.55);

  const deskSpecs = [
    { x: -13.2, z: 3.6, rotY: 0, shirt: 0x1d4ed8, label: 'Analista 1' },
    { x: -8.6, z: 7.4, rotY: 0.12, shirt: 0x0f766e, label: 'Analista Antifraude', isAlertDesk: true },
    { x: -4.8, z: 3.6, rotY: 0, shirt: 0x334155, label: 'Analista 3' }
  ];

  const texOfficeNormal = createAntifraudScreenTexture('normal');
  const texOfficeAlert = createAntifraudScreenTexture('alert');
  const texOfficeOk = createAntifraudScreenTexture('ok');

  const monitorEntries = [];
  let alertDeskInfo = null;

  deskSpecs.forEach((spec, idx) => {
    const unit = new THREE.Group();
    unit.position.set(spec.x, 0, spec.z);
    unit.rotation.y = spec.rotY;
    officesGroup.add(unit);

    // Tablero del escritorio
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 1.35), woodMat);
    top.position.y = 0.88;
    top.castShadow = true;
    top.receiveShadow = true;
    unit.add(top);

    // Patas metálicas
    [
      [-1.18, -0.58],
      [1.18, -0.58],
      [-1.18, 0.58],
      [1.18, 0.58]
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), legMat);
      leg.position.set(lx, 0.43, lz);
      leg.castShadow = true;
      unit.add(leg);
    });

    // Cajonera lateral
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.95), drawerMat);
    drawer.position.set(0.86, 0.36, 0);
    drawer.castShadow = true;
    unit.add(drawer);

    // Monitor ancho con dashboard bancario procedural
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.28), legMat);
    standBase.position.set(-0.1, 0.95, -0.32);
    unit.add(standBase);

    const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.08), legMat);
    standNeck.position.set(-0.1, 1.12, -0.35);
    unit.add(standNeck);

    const monitorBody = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.68, 0.06), bezelMat);
    monitorBody.position.set(-0.1, 1.46, -0.32);
    monitorBody.castShadow = true;
    unit.add(monitorBody);

    const screenMat = new THREE.MeshStandardMaterial({
      map: texOfficeNormal,
      emissiveMap: texOfficeNormal,
      emissive: 0xffffff,
      emissiveIntensity: 0.65,
      roughness: 0.2
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.58), screenMat);
    screen.position.set(-0.1, 1.46, -0.285);
    unit.add(screen);
    monitorEntries.push({ mat: screenMat, isAlertDesk: Boolean(spec.isAlertDesk), currentMode: 'normal' });

    // Teclado y mouse
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.22), bezelMat);
    kb.position.set(-0.1, 0.95, 0.14);
    unit.add(kb);

    const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.14), bezelMat);
    mouse.position.set(0.34, 0.95, 0.14);
    unit.add(mouse);

    // Taza corporativa
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.05, 0.11, 10),
      createMatteMaterial(0x0ea5e9, 0.4)
    );
    mug.position.set(-0.92, 0.985, 0.15);
    unit.add(mug);

    // Silla y personaje estilizado mirando hacia el monitor (-Z local)
    const chair = createOfficeChair(0x334155);
    chair.position.set(-0.1, 0, 0.85);
    chair.rotation.y = Math.PI;
    unit.add(chair);

    const avatar = createStylizedAvatar({ shirtColor: spec.shirt, withHeadset: false });
    avatar.root.position.set(-0.1, 0, 0.78);
    avatar.root.rotation.y = Math.PI;
    unit.add(avatar.root);

    // Elementos de alerta roja (!), check verde (✓) y anillo sobre Desk 2 (Analista Antifraude)
    if (spec.isAlertDesk) {
      const { texture: alertTex } = createCanvasTexture(256, 256, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 110, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 14;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '800 156px Inter, Segoe UI, sans-serif';
        ctx.fillText('!', w / 2, h / 2 + 8);
      });

      const alertSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: alertTex, transparent: true, depthWrite: false })
      );
      alertSprite.scale.set(1.05, 1.05, 1);
      alertSprite.position.set(-0.1, 2.52, -0.25);
      unit.add(alertSprite);

      // Check verde flotante al resolverse el incidente
      const checkSprite = createCheckBadgeSprite();
      checkSprite.position.set(-0.1, 2.48, -0.25);
      unit.add(checkSprite);

      // Anillo verde de confirmación alrededor del monitor
      const statusRing = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.62, 32),
        new THREE.MeshBasicMaterial({
          color: 0x10b981,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide
        })
      );
      statusRing.position.set(-0.1, 1.6, -0.22);
      unit.add(statusRing);

      unit.updateMatrixWorld(true);
      const monitorWorldPos = new THREE.Vector3(-0.1, 1.9, -0.25).applyMatrix4(unit.matrixWorld);

      let currentDeskMode = 'normal';
      alertDeskInfo = {
        screenMat,
        alertSprite,
        checkSprite,
        statusRing,
        monitorWorldPos,
        avatar,
        isLockedOut: false,
        setScreenMode(mode) {
          if (currentDeskMode === mode) return;
          currentDeskMode = mode;
          const tex = mode === 'alert' ? texOfficeAlert : mode === 'ok' ? texOfficeOk : texOfficeNormal;
          screenMat.map = tex;
          screenMat.emissiveMap = tex;
          screenMat.needsUpdate = true;
          this.isLockedOut = mode === 'alert';
        }
      };
    }

    unit.userData.avatar = avatar;
    unit.userData.isAlertDesk = Boolean(spec.isAlertDesk);
    unit.userData.phase = idx * 1.3;
  });

  return {
    officesGroup,
    alertDeskInfo,
    update(t, allGreen) {
      officesGroup.children.forEach((u) => {
        const av = u.userData.avatar;
        if (!av) return;
        const ph = u.userData.phase;
        const locked = u.userData.isAlertDesk && alertDeskInfo && alertDeskInfo.isLockedOut && !allGreen;
        av.headGroup.rotation.y = Math.sin(t * (locked ? 2.4 : 1.1) + ph) * (locked ? 0.16 : 0.11);

        // Micro-animación sutil de tecleo en los brazos
        const baseArmX = Math.PI * 0.36;
        if (locked) {
          av.armL.rotation.x = baseArmX - 0.08;
          av.armR.rotation.x = baseArmX - 0.08;
        } else {
          av.armL.rotation.x = baseArmX + Math.sin(t * 7.5 + ph) * 0.06;
          av.armR.rotation.x = baseArmX + Math.cos(t * 7.5 + ph) * 0.06;
        }
      });

      // Pantallas normales (o dashboard verde "ACCESO VERIFICADO" en Estación 7)
      monitorEntries.forEach((entry) => {
        if (entry.isAlertDesk && !allGreen) return;
        const desired = allGreen ? 'ok' : 'normal';
        if (entry.currentMode !== desired) {
          entry.currentMode = desired;
          const tex = desired === 'ok' ? texOfficeOk : texOfficeNormal;
          entry.mat.map = tex;
          entry.mat.emissiveMap = tex;
          entry.mat.needsUpdate = true;
        }
      });
    }
  };
}

/* ============================================================================
   ESTACIÓN 2: CUARTO DE TECNOLOGÍA (RACKS LED, LAPTOPS INVENTARIO, IAM Y CABLES)
   ============================================================================ */

function buildStation2TechRoom() {
  const techGroup = new THREE.Group();
  scene.add(techGroup);

  const rackBodyMat = createMatteMaterial(0x1e293b, 0.42, 0.45);
  const bladeMat = createMatteMaterial(0x334155, 0.38, 0.55);
  const leds = [];

  // 3 Racks de servidores con luces LED parpadeantes
  [-14.2, -11.6, -9.0].forEach((rx, rIdx) => {
    const rack = new THREE.Group();
    rack.position.set(rx, 0, -10.8);
    techGroup.add(rack);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 4.1, 1.35), rackBodyMat);
    chassis.position.y = 2.05;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    rack.add(chassis);

    // 7 módulos de servidor internos + LEDs parpadeantes
    for (let u = 0; u < 7; u++) {
      const y = 0.55 + u * 0.5;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.36, 0.08), bladeMat);
      blade.position.set(0, y, 0.67);
      rack.add(blade);

      for (let l = 0; l < 3; l++) {
        const baseColor = l === 0 ? 0x10b981 : l === 1 ? 0x38bdf8 : 0xf59e0b;
        const ledMat = new THREE.MeshBasicMaterial({ color: baseColor });
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.05), ledMat);
        led.position.set(-0.55 + l * 0.16, y, 0.72);
        rack.add(led);
        leds.push({
          mat: ledMat,
          baseColor: new THREE.Color(baseColor),
          greenColor: new THREE.Color(0x10b981),
          dimColor: new THREE.Color(0x0f172a),
          speed: 2.2 + ((rIdx * 7 + u * 3 + l) % 5) * 0.9,
          phase: (rIdx * 11 + u * 5 + l) * 0.7
        });
      }
    }
  });

  // 2 Mesas de inventario con laptops abiertas y cajas de activos
  const tableTopMat = createMatteMaterial(0xf8fafc, 0.5);
  const legMat = createMatteMaterial(0x64748b, 0.4, 0.5);

  [-9.3, -5.6].forEach((tz, tIdx) => {
    const table = new THREE.Group();
    table.position.set(-4.8, 0, tz);
    techGroup.add(table);

    const top = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 1.4), tableTopMat);
    top.position.y = 0.88;
    top.castShadow = true;
    top.receiveShadow = true;
    table.add(top);

    [
      [-1.25, -0.58],
      [1.25, -0.58],
      [-1.25, 0.58],
      [1.25, 0.58]
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), legMat);
      leg.position.set(lx, 0.43, lz);
      table.add(leg);
    });

    // 2 Laptops por mesa de inventario con fichas CMDB procedurales
    const laptopAssets = [
      [
        { tag: 'BDA-LT-0412', status: 'ASIGNADA', color: '#38bdf8' },
        { tag: 'BDA-LT-0418', status: 'AUDITORÍA', color: '#f59e0b' }
      ],
      [
        { tag: 'BDA-LT-0425', status: 'DESPLIEGUE', color: '#60a5fa' },
        { tag: 'BDA-LT-0431', status: 'VALIDADA', color: '#34d399' }
      ]
    ];

    [-0.68, 0.65].forEach((lx, lIdx) => {
      const laptop = new THREE.Group();
      laptop.position.set(lx, 0.95, 0.08);
      laptop.rotation.y = lIdx === 0 ? 0.16 : -0.14;
      table.add(laptop);

      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.035, 0.48),
        createMatteMaterial(0x94a3b8, 0.35, 0.6)
      );
      base.castShadow = true;
      laptop.add(base);

      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.46, 0.03),
        createMatteMaterial(0x475569, 0.35, 0.55)
      );
      lid.position.set(0, 0.22, -0.22);
      lid.rotation.x = -0.18;
      lid.castShadow = true;
      laptop.add(lid);

      const asset = laptopAssets[tIdx][lIdx];
      const lapTex = createInventoryLaptopTexture(asset.tag, asset.status, asset.color);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.60, 0.38),
        new THREE.MeshBasicMaterial({ map: lapTex })
      );
      screen.position.set(0, 0.22, -0.20);
      screen.rotation.x = -0.18;
      laptop.add(screen);
    });
  });

  // Escudo / Candado 3D que representa el Sistema IAM
  const iamGroup = new THREE.Group();
  iamGroup.position.set(-11.6, 0, -5.6);
  techGroup.add(iamGroup);

  const iamPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.32, 0.92, 8),
    createMatteMaterial(0x1e293b, 0.4, 0.45)
  );
  iamPedestal.position.y = 0.46;
  iamPedestal.castShadow = true;
  iamPedestal.receiveShadow = true;
  iamGroup.add(iamPedestal);

  const iamRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.045, 10, 40),
    new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
  );
  iamRing.rotation.x = Math.PI / 2;
  iamRing.position.y = 0.93;
  iamGroup.add(iamRing);

  const iamPlaque = createSignPlaque('SISTEMA IAM', 'MFA / ACCESO', '#0f172a', '#38bdf8', '#f8fafc', 1.85, 0.62);
  iamPlaque.position.set(0, 0.46, 1.24);
  iamGroup.add(iamPlaque);

  // Escudo 3D (ExtrudeGeometry) + Candado 3D flotante
  const shieldPivot = new THREE.Group();
  shieldPivot.position.y = 2.15;
  iamGroup.add(shieldPivot);

  const shieldShape = new THREE.Shape();
  shieldShape.moveTo(0, 0.85);
  shieldShape.lineTo(0.68, 0.56);
  shieldShape.lineTo(0.58, -0.22);
  shieldShape.quadraticCurveTo(0.32, -0.68, 0, -0.88);
  shieldShape.quadraticCurveTo(-0.32, -0.68, -0.58, -0.22);
  shieldShape.lineTo(-0.68, 0.56);
  shieldShape.closePath();

  const shieldGeo = new THREE.ExtrudeGeometry(shieldShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2
  });
  shieldGeo.center();

  const shieldMesh = new THREE.Mesh(
    shieldGeo,
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.22,
      roughness: 0.25,
      metalness: 0.35
    })
  );
  shieldMesh.castShadow = true;
  shieldPivot.add(shieldMesh);

  // Candado dorado/cian al frente del escudo
  const lockBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.40, 0.16),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.2,
      roughness: 0.28,
      metalness: 0.6
    })
  );
  lockBody.position.set(0, -0.1, 0.22);
  shieldPivot.add(lockBody);

  const lockShackle = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.042, 10, 20, Math.PI),
    createMatteMaterial(0xe2e8f0, 0.2, 0.85)
  );
  lockShackle.position.set(0, 0.1, 0.22);
  shieldPivot.add(lockShackle);

  // Cables visibles sobre el piso conectando Servidores & IAM hacia los 3 escritorios, Mesa de Servicio y Sala de Control
  const cableRoutes = [
    // Servidores -> IAM -> Puerta Cuarto TI -> Escritorios 1, 2, 3
    [
      new THREE.Vector3(-11.6, 0.06, -10.2),
      new THREE.Vector3(-11.6, 0.06, -5.6),
      new THREE.Vector3(-8.8, 0.06, -3.0),
      new THREE.Vector3(-8.8, 0.06, 1.4),
      new THREE.Vector3(-13.2, 0.06, 3.4)
    ],
    [
      new THREE.Vector3(-8.8, 0.06, 1.4),
      new THREE.Vector3(-8.6, 0.06, 7.2)
    ],
    [
      new THREE.Vector3(-8.8, 0.06, 1.4),
      new THREE.Vector3(-4.8, 0.06, 3.4)
    ],
    // Servidores -> Mesa de Servicio
    [
      new THREE.Vector3(-9.0, 0.06, -10.2),
      new THREE.Vector3(-8.8, 0.06, -0.4),
      new THREE.Vector3(0.4, 0.06, 1.4),
      new THREE.Vector3(5.2, 0.06, 4.6)
    ],
    // Servidores -> Sala de Control (Videowall)
    [
      new THREE.Vector3(-9.0, 0.06, -10.8),
      new THREE.Vector3(-2.0, 0.06, -10.8),
      new THREE.Vector3(8.4, 0.06, -11.4)
    ]
  ];

  const cableMats = [];
  const dataPulses = [];

  cableRoutes.forEach((pts, idx) => {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.12);
    const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.065, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.25,
      roughness: 0.35
    });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    techGroup.add(tube);
    cableMats.push(tubeMat);

    // Pulsos luminosos de datos viajando por los cables
    for (let k = 0; k < 2; k++) {
      const pulseMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), pulseMat);
      techGroup.add(orb);
      dataPulses.push({
        mesh: orb,
        mat: pulseMat,
        curve,
        offset: (idx * 0.19 + k * 0.5) % 1,
        speed: 0.22 + (idx % 3) * 0.05
      });
    }
  });

  const cyanPulse = new THREE.Color(0x0ea5e9);
  const greenPulse = new THREE.Color(0x10b981);

  // Técnico de Activos TI / N2 caminando por el Cuarto de Tecnología
  const techWalker = createWalkingAvatar({ shirtColor: 0x0f766e, withHeadset: false });
  techGroup.add(techWalker.root);

  const techBadge = createInspectBadgeSprite('#38bdf8');
  techBadge.position.set(0, 2.35, 0);
  techBadge.visible = false;
  techWalker.root.add(techBadge);

  const patrolStops = [
    { pos: new THREE.Vector3(-6.8, 0, -9.2), lookYaw: Math.PI / 2, isRack: false }, // Mesa inventario 1
    { pos: new THREE.Vector3(-11.6, 0, -9.1), lookYaw: Math.PI, isRack: true }, // Racks servidores
    { pos: new THREE.Vector3(-9.5, 0, -5.6), lookYaw: -Math.PI / 2, isRack: false }, // Módulo IAM
    { pos: new THREE.Vector3(-6.8, 0, -5.6), lookYaw: Math.PI / 2, isRack: false } // Mesa inventario 2
  ];

  const patrol = {
    stopIdx: 0,
    phase: 'pause', // 'pause' | 'walk'
    timer: 0,
    walkCycle: 0
  };
  techWalker.root.position.copy(patrolStops[0].pos);
  techWalker.root.rotation.y = patrolStops[0].lookYaw;

  return {
    update(t, dt, allGreen) {
      // Animación suave del escudo IAM
      shieldPivot.rotation.y = Math.sin(t * 0.85) * 0.45;
      shieldPivot.position.y = 2.15 + Math.sin(t * 1.9) * 0.08;

      // Recorrido del técnico en el Cuarto de Tecnología
      const currStop = patrolStops[patrol.stopIdx];
      const nextIdx = (patrol.stopIdx + 1) % patrolStops.length;
      const nextStop = patrolStops[nextIdx];
      let servicingRacks = false;

      if (patrol.phase === 'pause') {
        patrol.timer += dt;
        techWalker.root.rotation.y = lerpAngle(
          techWalker.root.rotation.y,
          currStop.lookYaw,
          Math.min(1, dt * 6)
        );
        techWalker.updatePose(0, false, true, t);
        techBadge.visible = true;
        const sc = 0.68 + Math.sin(t * 5) * 0.06;
        techBadge.scale.set(sc, sc, 1);
        servicingRacks = currStop.isRack;

        if (patrol.timer >= 2.2) {
          patrol.timer = 0;
          patrol.phase = 'walk';
        }
      } else {
        techBadge.visible = false;
        const dir = new THREE.Vector3().subVectors(nextStop.pos, techWalker.root.position);
        const dist = dir.length();
        const walkSpeed = 2.15;

        if (dist <= walkSpeed * dt + 0.04) {
          techWalker.root.position.copy(nextStop.pos);
          patrol.stopIdx = nextIdx;
          patrol.phase = 'pause';
          patrol.timer = 0;
        } else {
          dir.normalize();
          techWalker.root.position.addScaledVector(dir, walkSpeed * dt);
          const travelYaw = Math.atan2(dir.x, dir.z);
          techWalker.root.rotation.y = lerpAngle(
            techWalker.root.rotation.y,
            travelYaw,
            Math.min(1, dt * 8)
          );
          patrol.walkCycle += dt * 7.5;
          techWalker.updatePose(patrol.walkCycle, true, false, t);
        }
      }

      // Parpadeo de LEDs de servidores (estables en verde en Estación 7 o durante revisión de racks)
      leds.forEach((l) => {
        if (allGreen || servicingRacks) {
          l.mat.color.copy(l.greenColor);
        } else {
          const on = Math.sin(t * l.speed + l.phase) > -0.25;
          l.mat.color.copy(on ? l.baseColor : l.dimColor);
        }
      });

      // Color de cables y pulsos (verde continuo en Estación 7)
      const targetColor = allGreen ? greenPulse : cyanPulse;
      cableMats.forEach((m) => {
        m.color.lerp(targetColor, 0.08);
        m.emissive.lerp(targetColor, 0.08);
      });

      dataPulses.forEach((p) => {
        const u = (t * (allGreen ? p.speed * 1.4 : p.speed) + p.offset) % 1;
        p.curve.getPoint(u, p.mesh.position);
        p.mesh.position.y += 0.08;
        p.mat.color.lerp(targetColor, 0.1);
      });
    }
  };
}

/* ============================================================================
   ESTACIÓN 3: MESA DE SERVICIO (2 AGENTES CON DIADEMA, KDB Y FLUJO ANIMADO)
   ============================================================================ */

function buildStation3ServiceDesk(alertDeskInfo) {
  const sdGroup = new THREE.Group();
  scene.add(sdGroup);

  // Escritorio central de Mesa de Servicio
  const deskGroup = new THREE.Group();
  deskGroup.position.set(5.4, 0, 5.2);
  sdGroup.add(deskGroup);

  const counterWhite = createMatteMaterial(0xffffff, 0.48);
  const counterNavy = createMatteMaterial(0x0f172a, 0.42, 0.2);

  // Cuerpo frontal del mostrador (orientado hacia +Z para que se lea desde la cámara) + cubierta
  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.05, 0.22), counterNavy);
  frontPanel.position.set(0, 0.525, 0.72);
  frontPanel.castShadow = true;
  frontPanel.receiveShadow = true;
  deskGroup.add(frontPanel);

  const topCounter = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 1.65), counterWhite);
  topCounter.position.set(0, 0.96, 0);
  topCounter.castShadow = true;
  topCounter.receiveShadow = true;
  deskGroup.add(topCounter);

  // Franja cian decorativa frontal
  const ledStrip = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.08, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
  );
  ledStrip.position.set(0, 0.88, 0.84);
  deskGroup.add(ledStrip);

  // Letrero frontal en el mostrador mirando hacia la cámara (+Z)
  const deskSign = createSignPlaque(
    'MESA DE SERVICIO TI',
    'SOPORTE N1 · 24/7',
    '#0f172a',
    '#38bdf8',
    '#f8fafc',
    3.6,
    0.72
  );
  deskSign.position.set(0, 0.48, 0.85);
  deskGroup.add(deskSign);

  // 2 Puestos con monitores ITSM/KDB + 2 Agentes con diadema/auriculares mirando hacia el frente (+Z)
  const texItsmScreen = createServiceDeskScreenTexture('itsm');
  const texKdbScreen = createServiceDeskScreenTexture('kdb');
  const agents = [];
  [-1.35, 1.35].forEach((ax, idx) => {
    // Monitor lateral bajo para no tapar el rostro ni la diadema de los agentes
    const mon = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.48, 0.06),
      createMatteMaterial(0x1e293b, 0.35)
    );
    mon.position.set(ax + (idx === 0 ? -0.52 : 0.52), 1.30, 0.25);
    mon.rotation.y = idx === 0 ? 0.35 : -0.35;
    mon.castShadow = true;
    deskGroup.add(mon);

    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.78, 0.40),
      new THREE.MeshBasicMaterial({ map: idx === 0 ? texItsmScreen : texKdbScreen })
    );
    scr.position.set(ax + (idx === 0 ? -0.52 : 0.52), 1.30, 0.215);
    scr.rotation.y = Math.PI + (idx === 0 ? 0.35 : -0.35);
    deskGroup.add(scr);

    // Silla + Agente con diadema detrás del mostrador mirando hacia +Z
    const chair = createOfficeChair(0x0f172a);
    chair.position.set(ax, 0, -0.96);
    deskGroup.add(chair);

    const agent = createStylizedAvatar({
      shirtColor: idx === 0 ? 0x0284c7 : 0x0369a1,
      withHeadset: true
    });
    agent.root.position.set(ax, 0, -0.84);
    deskGroup.add(agent.root);
    agents.push(agent);
  });

  // Módulo Luminoso "Base de Conocimiento (KDB)" (clicable -> abre modal KBA-IAM-042)
  const kdbPos = new THREE.Vector3(9.4, 0, 2.8);
  const kdbGroup = new THREE.Group();
  kdbGroup.position.copy(kdbPos);
  sdGroup.add(kdbGroup);

  const kdbBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.45, 1.45),
    createMatteMaterial(0x0f172a, 0.4)
  );
  kdbBase.position.y = 0.225;
  kdbBase.castShadow = true;
  kdbGroup.add(kdbBase);

  const kdbBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.42,
    roughness: 0.16,
    metalness: 0.12,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.82
  });
  const kdbCore = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.55, 1.15), kdbBodyMat);
  kdbCore.position.y = 1.72;
  kdbCore.castShadow = true;
  kdbCore.userData = {
    interactive: true,
    type: 'kba',
    title: 'Base de Conocimiento (KDB)',
    value: 'Artículo KBA-IAM-042',
    hint: 'Clic para abrir solución conocida IAM/MFA'
  };
  kdbGroup.add(kdbCore);
  interactiveMeshes.push(kdbCore);

  // Estantes luminosos internos de conocimiento
  for (let i = 0; i < 4; i++) {
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.08, 0.88),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
    );
    shelf.position.y = 0.92 + i * 0.52;
    kdbGroup.add(shelf);
  }

  // Letrero nítido sobre el módulo KDB (compacto y bien separado de Sala de Control)
  const kdbSign = createSignPlaque(
    'Base de Conocimiento (KDB)',
    'CLIC · KBA-IAM-042',
    '#0f172a',
    '#38bdf8',
    '#f8fafc',
    3.0,
    0.72
  );
  kdbSign.position.set(0, 3.45, 0);
  kdbGroup.add(kdbSign);

  // Onda luminosa cuando el agente consulta la KDB
  const kdbPulseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.15, 36),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    })
  );
  kdbPulseRing.rotation.x = Math.PI / 2;
  kdbPulseRing.position.y = 1.8;
  kdbGroup.add(kdbPulseRing);

  // Curvas de animación del flujo: Desk 2 -> Agente 1 -> KDB -> Desk 2
  const deskMonitorPos = alertDeskInfo.monitorWorldPos.clone();
  const agentDeskPos = new THREE.Vector3(4.05, 1.95, 5.25);
  const kdbTargetPos = new THREE.Vector3(kdbPos.x, 2.0, kdbPos.z);

  const ticketArc = new THREE.QuadraticBezierCurve3(
    deskMonitorPos,
    new THREE.Vector3(-2.0, 5.4, 6.4),
    agentDeskPos
  );
  const returnArc = new THREE.QuadraticBezierCurve3(
    agentDeskPos,
    new THREE.Vector3(-2.0, 4.6, 8.2),
    deskMonitorPos
  );

  // Guías sutiles de arco (visibles en Estación 3)
  const ticketGuide = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(ticketArc.getPoints(36)),
    new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.45 })
  );
  const returnGuide = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(returnArc.getPoints(36)),
    new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.45 })
  );
  sdGroup.add(ticketGuide, returnGuide);

  // Tarjeta de Ticket 3D voladora
  const { texture: ticketTex } = createCanvasTexture(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(6, 6, w - 12, h - 12, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.fillRect(14, 14, w - 28, 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 26px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TICKET IAM/MFA', w / 2, 44);

    ctx.fillStyle = '#334155';
    ctx.fillRect(30, 78, w - 60, 14);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(30, 108, w - 100, 14);
  });

  const ticketCard = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.72, 0.08),
    [
      createMatteMaterial(0xf59e0b),
      createMatteMaterial(0xf59e0b),
      createMatteMaterial(0xf59e0b),
      createMatteMaterial(0xf59e0b),
      new THREE.MeshBasicMaterial({ map: ticketTex }),
      new THREE.MeshBasicMaterial({ map: ticketTex })
    ]
  );
  ticketCard.castShadow = true;
  sdGroup.add(ticketCard);

  // Haz de consulta entre Agente 1 y Base de Conocimiento (KDB)
  const queryBeam = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(4.05, 1.55, 4.35),
      kdbTargetPos
    ]),
    new THREE.LineBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0 })
  );
  sdGroup.add(queryBeam);

  // Señal verde de resolución regresando al monitor del analista
  const greenSignal = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 16, 16),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.9,
      roughness: 0.15
    })
  );
  sdGroup.add(greenSignal);

  // Técnico de soporte presencial (Estación 3 · Modo "Soporte en sitio")
  const onsiteTech = createWalkingAvatar({ shirtColor: 0x0ea5e9, withHeadset: true });
  onsiteTech.root.visible = false;
  sdGroup.add(onsiteTech.root);

  const onsiteBadge = createInspectBadgeSprite('#f59e0b');
  onsiteBadge.position.set(0, 2.38, 0);
  onsiteBadge.visible = false;
  onsiteTech.root.add(onsiteBadge);

  // Ruta peatonal limpia desde Mesa de Servicio hasta el escritorio del analista antifraude
  const onsiteCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.3, 0, 5.2),
    new THREE.Vector3(-1.4, 0, 6.2),
    new THREE.Vector3(-6.4, 0, 7.5)
  ]);

  const onsitePathLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(
      onsiteCurve.getPoints(32).map((pt) => new THREE.Vector3(pt.x, 0.055, pt.z))
    ),
    new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0 })
  );
  sdGroup.add(onsitePathLine);

  const redScreen = new THREE.Color(0xef4444);
  const greenScreen = new THREE.Color(0x10b981);
  const normalScreen = new THREE.Color(0x38bdf8);
  const tempPosA = new THREE.Vector3();
  const tempPosB = new THREE.Vector3();
  let onsiteWalkCycle = 0;

  return {
    replayTicket() {
      state.ticketProgress = 0;
      state.onsiteProgress = 0;
      state.liveFlowStep = -1;
    },
    update(t, dt, allGreen) {
      // Orientar letrero KDB suavemente hacia la cámara en eje Y
      kdbSign.lookAt(camera.position.x, kdbPos.y + 3.45, camera.position.z);

      // En Estación 7 (Conclusión en verde): sin alerta roja, flujo verde continuo
      if (allGreen) {
        alertDeskInfo.alertSprite.visible = false;
        alertDeskInfo.checkSprite.material.opacity = 0;
        alertDeskInfo.statusRing.material.opacity = 0;
        alertDeskInfo.setScreenMode('ok');
        ticketCard.visible = false;
        ticketGuide.material.opacity = 0;
        returnGuide.material.opacity = 0.55;
        queryBeam.material.opacity = 0;
        kdbPulseRing.material.opacity = 0;
        kdbBodyMat.emissiveIntensity = 0.55;
        onsiteTech.root.visible = false;
        onsitePathLine.material.opacity = 0;

        // Pulso verde continuo de oficina operando en verde
        greenSignal.visible = true;
        returnArc.getPoint((t * 0.35) % 1, greenSignal.position);
        agents[0].upperBody.rotation.y += (0 - agents[0].upperBody.rotation.y) * 0.08;
        agents.forEach((ag, i) => {
          ag.armL.rotation.x = Math.PI * 0.36 + Math.sin(t * 7 + i) * 0.05;
          ag.armR.rotation.x = Math.PI * 0.36 + Math.cos(t * 7 + i) * 0.05;
        });
        return;
      }

      const isFocusStation3 = state.currentStationIndex === 2;
      agents[1].headGroup.rotation.y = Math.sin(t * 1.4) * 0.18;
      // Micro-animación de tecleo en los agentes de la Mesa de Servicio
      agents.forEach((ag, i) => {
        ag.armL.rotation.x = Math.PI * 0.36 + Math.sin(t * 7.2 + i * 1.7) * 0.055;
        ag.armR.rotation.x = Math.PI * 0.36 + Math.cos(t * 7.2 + i * 1.7) * 0.055;
      });

      // MODO PRESENCIAL: Técnico camina físicamente hasta el puesto del analista antifraude
      if (state.supportMode === 'onsite') {
        ticketCard.visible = false;
        greenSignal.visible = false;
        ticketGuide.material.opacity = 0;
        returnGuide.material.opacity = 0;
        queryBeam.material.opacity = 0;
        kdbPulseRing.material.opacity = 0;
        kdbBodyMat.emissiveIntensity = 0.25;
        agents[0].upperBody.rotation.y += (0 - agents[0].upperBody.rotation.y) * Math.min(1, dt * 6);

        onsiteTech.root.visible = true;
        onsitePathLine.material.opacity = isFocusStation3 ? 0.58 : 0.18;

        state.onsiteProgress = (state.onsiteProgress + dt / 11.5) % 1;
        const p = state.onsiteProgress;
        let activeStep = 0;

        if (p < 0.14) {
          // 1. Alerta roja en puesto antifraude
          activeStep = 0;
          alertDeskInfo.alertSprite.visible = true;
          const pulse = 1.0 + Math.sin(t * 10) * 0.14;
          alertDeskInfo.alertSprite.scale.set(1.05 * pulse, 1.05 * pulse, 1);
          alertDeskInfo.setScreenMode('alert');
          alertDeskInfo.checkSprite.material.opacity = 0;
          alertDeskInfo.statusRing.material.opacity = 0;

          onsiteCurve.getPoint(0, onsiteTech.root.position);
          onsiteTech.root.rotation.y = lerpAngle(onsiteTech.root.rotation.y, -Math.PI / 2, dt * 6);
          onsiteTech.updatePose(0, false, false, t);
          onsiteBadge.visible = false;
        } else if (p < 0.44) {
          // 2. Técnico camina desde la Mesa de Servicio hacia el escritorio
          activeStep = 1;
          const u = (p - 0.14) / 0.30;
          alertDeskInfo.alertSprite.visible = true;
          alertDeskInfo.setScreenMode('alert');
          alertDeskInfo.checkSprite.material.opacity = 0;
          alertDeskInfo.statusRing.material.opacity = 0;

          onsiteCurve.getPoint(u, tempPosA);
          onsiteCurve.getPoint(Math.min(1, u + 0.02), tempPosB);
          onsiteTech.root.position.copy(tempPosA);
          const yaw = Math.atan2(tempPosB.x - tempPosA.x, tempPosB.z - tempPosA.z);
          onsiteTech.root.rotation.y = lerpAngle(onsiteTech.root.rotation.y, yaw, Math.min(1, dt * 10));
          onsiteWalkCycle += dt * 9.0;
          onsiteTech.updatePose(onsiteWalkCycle, true, false, t);
          onsiteBadge.visible = false;
        } else if (p < 0.68) {
          // 3. Técnico diagnostica y resuelve presencialmente en el puesto
          activeStep = 2;
          alertDeskInfo.alertSprite.visible = true;
          alertDeskInfo.setScreenMode('alert');
          alertDeskInfo.checkSprite.material.opacity = 0;

          onsiteCurve.getPoint(1, onsiteTech.root.position);
          onsiteTech.root.rotation.y = lerpAngle(onsiteTech.root.rotation.y, -Math.PI / 2, Math.min(1, dt * 8));
          onsiteTech.updatePose(0, false, true, t);
          onsiteBadge.visible = true;
          const sc = 0.72 + Math.sin(t * 6) * 0.07;
          onsiteBadge.scale.set(sc, sc, 1);
        } else {
          // 4. Alerta apagada en verde + check verde flotante y técnico camina de regreso
          activeStep = 3;
          const u = (p - 0.68) / 0.32;
          alertDeskInfo.alertSprite.visible = false;
          alertDeskInfo.setScreenMode('ok');
          const checkFade = Math.max(0, 1 - u * 1.8);
          alertDeskInfo.checkSprite.material.opacity = checkFade;
          alertDeskInfo.checkSprite.position.y = 2.48 + Math.min(1, u * 1.8) * 0.42;
          alertDeskInfo.statusRing.scale.setScalar(0.8 + Math.min(1, u * 2.4) * 2.2);
          alertDeskInfo.statusRing.material.opacity = Math.max(0, 1 - u * 2.4) * 0.9;
          onsiteBadge.visible = false;

          const revU = Math.max(0, 1 - u);
          onsiteCurve.getPoint(revU, tempPosA);
          onsiteCurve.getPoint(Math.max(0, revU - 0.02), tempPosB);
          onsiteTech.root.position.copy(tempPosA);
          if (revU > 0.02) {
            const yaw = Math.atan2(tempPosB.x - tempPosA.x, tempPosB.z - tempPosA.z);
            onsiteTech.root.rotation.y = lerpAngle(onsiteTech.root.rotation.y, yaw, Math.min(1, dt * 10));
            onsiteWalkCycle += dt * 9.0;
            onsiteTech.updatePose(onsiteWalkCycle, true, false, t);
          } else {
            onsiteTech.updatePose(0, false, false, t);
          }
        }

        if (isFocusStation3) syncLiveStepperUI(activeStep);
        return;
      }

      // MODO REMOTO KDB (Default · 8 min FCR)
      onsiteTech.root.visible = false;
      onsitePathLine.material.opacity = 0;

      state.ticketProgress = (state.ticketProgress + dt / 7.6) % 1;
      const p = state.ticketProgress;

      ticketGuide.material.opacity = isFocusStation3 ? 0.5 : 0.16;
      returnGuide.material.opacity = isFocusStation3 ? 0.5 : 0.16;

      let targetAgentYaw = 0;
      let activeStep = 0;

      if (p < 0.20) {
        // 1. Aparece alerta roja (!) en escritorio del analista
        activeStep = 0;
        alertDeskInfo.alertSprite.visible = true;
        const pulse = 1.0 + Math.sin(t * 10) * 0.14;
        alertDeskInfo.alertSprite.scale.set(1.05 * pulse, 1.05 * pulse, 1);
        alertDeskInfo.setScreenMode('alert');
        alertDeskInfo.checkSprite.material.opacity = 0;
        alertDeskInfo.statusRing.material.opacity = 0;

        ticketCard.visible = false;
        greenSignal.visible = false;
        queryBeam.material.opacity = 0;
        kdbPulseRing.material.opacity = 0;
        kdbBodyMat.emissiveIntensity = 0.35;
        targetAgentYaw = 0;
      } else if (p < 0.44) {
        // 2. Sale tarjeta de ticket volando hacia la Mesa de Servicio
        activeStep = 1;
        const u = (p - 0.20) / 0.24;
        alertDeskInfo.alertSprite.visible = true;
        alertDeskInfo.setScreenMode('alert');
        alertDeskInfo.checkSprite.material.opacity = 0;

        ticketCard.visible = true;
        ticketArc.getPoint(u, ticketCard.position);
        ticketCard.rotation.y = u * Math.PI * 1.5;
        ticketCard.rotation.z = Math.sin(u * Math.PI) * 0.22;

        greenSignal.visible = false;
        queryBeam.material.opacity = 0;
        kdbPulseRing.material.opacity = 0;
        targetAgentYaw = 0;
      } else if (p < 0.66) {
        // 3. Agente gira hacia el módulo luminoso Base de Conocimiento (KDB)
        activeStep = 2;
        const u = (p - 0.44) / 0.22;
        alertDeskInfo.alertSprite.visible = true;
        alertDeskInfo.setScreenMode('alert');
        alertDeskInfo.checkSprite.material.opacity = 0;
        ticketCard.visible = false;
        greenSignal.visible = false;

        targetAgentYaw = 1.75;
        queryBeam.material.opacity = Math.sin(u * Math.PI) * 0.95;
        kdbBodyMat.emissiveIntensity = 0.45 + Math.sin(u * Math.PI) * 0.85;
        kdbPulseRing.scale.setScalar(0.8 + u * 2.1);
        kdbPulseRing.material.opacity = (1 - u) * 0.85;
      } else if (p < 0.86) {
        // 4. Agente devuelve señal verde hacia el monitor del usuario
        activeStep = 3;
        const u = (p - 0.66) / 0.20;
        alertDeskInfo.alertSprite.visible = true;
        alertDeskInfo.checkSprite.material.opacity = 0;
        ticketCard.visible = false;
        queryBeam.material.opacity = 0;
        kdbPulseRing.material.opacity = 0;
        kdbBodyMat.emissiveIntensity = 0.4;

        targetAgentYaw = -0.58;
        greenSignal.visible = true;
        returnArc.getPoint(u, greenSignal.position);
        const s = 1.0 + Math.sin(u * Math.PI) * 0.25;
        greenSignal.scale.setScalar(s);
      } else {
        // 5. La señal verde apaga la alerta roja + aparece check verde (✓)
        activeStep = 3;
        const u = (p - 0.86) / 0.14;
        alertDeskInfo.alertSprite.visible = false;
        ticketCard.visible = false;
        greenSignal.visible = false;
        queryBeam.material.opacity = 0;
        kdbPulseRing.material.opacity = 0;

        alertDeskInfo.setScreenMode('ok');
        alertDeskInfo.checkSprite.material.opacity = Math.sin(u * Math.PI);
        alertDeskInfo.checkSprite.position.y = 2.48 + u * 0.42;
        alertDeskInfo.statusRing.scale.setScalar(0.8 + u * 2.2);
        alertDeskInfo.statusRing.material.opacity = (1 - u) * 0.9;
        targetAgentYaw = 0;
      }

      if (isFocusStation3) syncLiveStepperUI(activeStep);

      // Rotación suave del cuerpo del agente 1 hacia la KDB
      agents[0].upperBody.rotation.y +=
        (targetAgentYaw - agents[0].upperBody.rotation.y) * Math.min(1, dt * 7);
    }
  };
}

/* ============================================================================
   ESTACIÓN 4 Y 5: SALA DE CONTROL — VIDEOWALL GIGANTE (4 BARRAS 3D KPI + BRECHAS)
   ============================================================================ */

function buildStation45ControlRoom() {
  const ctrlGroup = new THREE.Group();
  scene.add(ctrlGroup);

  const wallX = 8.4;
  const wallY = 3.55;
  const wallZ = -12.68;
  const screenW = 13.0;
  const screenH = 5.1;

  const vwGroup = new THREE.Group();
  vwGroup.position.set(wallX, wallY, wallZ);
  ctrlGroup.add(vwGroup);

  // Marco oscuro del videowall
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(screenW + 0.5, screenH + 0.45, 0.26),
    createMatteMaterial(0x0f172a, 0.35, 0.45)
  );
  bezel.castShadow = true;
  vwGroup.add(bezel);

  // Canvas dinámico de fondo del videowall (encabezado + etiqueta "ESCENARIO SIMULADO" + ejes)
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = 1280;
  bgCanvas.height = 512;
  const bgCtx = bgCanvas.getContext('2d');
  const bgTexture = new THREE.CanvasTexture(bgCanvas);
  bgTexture.colorSpace = THREE.SRGBColorSpace;

  function redrawVideowallBackdrop(modeLabel, modeAccent) {
    const w = bgCanvas.width;
    const h = bgCanvas.height;
    bgCtx.fillStyle = '#0b1220';
    bgCtx.fillRect(0, 0, w, h);

    // Franja superior ejecutiva
    bgCtx.fillStyle = '#132038';
    bgCtx.fillRect(0, 0, w, 92);
    bgCtx.fillStyle = '#1e3a5f';
    bgCtx.fillRect(0, 90, w, 3);

    bgCtx.fillStyle = '#f8fafc';
    bgCtx.font = '700 30px Inter, Segoe UI, sans-serif';
    bgCtx.textAlign = 'left';
    bgCtx.textBaseline = 'middle';
    bgCtx.fillText('SALA DE CONTROL · VIDEOWALL KPI', 36, 46);

    // Etiqueta prominente "ESCENARIO SIMULADO"
    bgCtx.fillStyle = 'rgba(245, 158, 11, 0.22)';
    bgCtx.strokeStyle = '#f59e0b';
    bgCtx.lineWidth = 3;
    bgCtx.beginPath();
    bgCtx.roundRect(w - 385, 22, 350, 48, 24);
    bgCtx.fill();
    bgCtx.stroke();

    bgCtx.fillStyle = '#fde68a';
    bgCtx.font = '700 22px "JetBrains Mono", Consolas, monospace';
    bgCtx.textAlign = 'center';
    bgCtx.fillText('ESCENARIO SIMULADO', w - 210, 46);

    // Sub-etiqueta de modo (KPIs / AS-IS / META)
    bgCtx.fillStyle = modeAccent;
    bgCtx.font = '600 21px "JetBrains Mono", Consolas, monospace';
    bgCtx.textAlign = 'left';
    bgCtx.fillText(modeLabel, 36, 124);

    // Líneas horizontales de referencia sobre el videowall
    bgCtx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    bgCtx.lineWidth = 2;
    [185, 260, 335, 410].forEach((ly) => {
      bgCtx.beginPath();
      bgCtx.moveTo(60, ly);
      bgCtx.lineTo(w - 60, ly);
      bgCtx.stroke();
    });

    // Etiquetas fijas limpias al pie de las 4 barras KPI
    const colsX = [255, 515, 765, 1025];
    KPI_DATA.forEach((kpi, idx) => {
      const cx = colsX[idx];
      bgCtx.fillStyle = '#e2e8f0';
      bgCtx.font = '700 28px "JetBrains Mono", Consolas, monospace';
      bgCtx.textAlign = 'center';
      bgCtx.fillText(kpi.shortLabel, cx, 462);

      const valText =
        modeLabel.includes('META') || modeLabel.includes('VERDE')
          ? kpi.metaDisplay
          : kpi.valueDisplay;
      bgCtx.fillStyle = modeLabel.includes('META') || modeLabel.includes('VERDE')
        ? '#34d399'
        : modeLabel.includes('AS-IS')
          ? '#fbbf24'
          : kpi.colorHex;
      bgCtx.font = '700 25px "JetBrains Mono", Consolas, monospace';
      bgCtx.fillText(valText, cx, 162);
    });

    bgTexture.needsUpdate = true;
  }

  redrawVideowallBackdrop('INDICADORES KPI · SELECCIONA UNA BARRA 3D', '#38bdf8');

  const screenPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW, screenH),
    new THREE.MeshBasicMaterial({ map: bgTexture })
  );
  screenPlane.position.z = 0.14;
  vwGroup.add(screenPlane);

  // 4 Barras 3D de KPI sobresaliendo limpiamente del videowall
  const barMaxH = 2.45;
  const barBaseY = -1.62;
  const barXs = [-3.92, -1.3, 1.3, 3.92];
  const barItems = [];

  KPI_DATA.forEach((kpi, idx) => {
    const bx = barXs[idx];
    const barHolder = new THREE.Group();
    barHolder.position.set(bx, barBaseY, 0.56);
    vwGroup.add(barHolder);

    // Carcasa exterior de vidrio translúcido (referencia 100%)
    const sleeve = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, barMaxH, 0.72),
      new THREE.MeshPhysicalMaterial({
        color: 0x334155,
        roughness: 0.15,
        metalness: 0.1,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.22
      })
    );
    sleeve.position.y = barMaxH / 2;
    barHolder.add(sleeve);

    // Barra interior 3D luminosa
    const coreMat = new THREE.MeshStandardMaterial({
      color: kpi.color,
      emissive: kpi.color,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.18
    });
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.0, 0.54), coreMat);
    const initH = kpi.valueNorm * barMaxH;
    core.scale.y = initH;
    core.position.y = initH / 2;
    core.castShadow = true;
    barHolder.add(core);

    // Segmento de brecha (visible en modo AS-IS de Estación 5)
    const gapMat = new THREE.MeshBasicMaterial({
      color: 0xfb7185,
      transparent: true,
      opacity: 0
    });
    const gapBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.0, 0.3), gapMat);
    barHolder.add(gapBar);

    // Línea blanca horizontal de Meta
    const metaY = kpi.targetNorm * barMaxH;
    const metaBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 0.06, 0.82),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    metaBar.position.y = metaY;
    barHolder.add(metaBar);

    // Interactividad raycast
    const hitData = {
      interactive: true,
      type: 'kpi',
      kpiId: kpi.id,
      title: kpi.name,
      value: `${kpi.valueDisplay} (${kpi.targetDisplay})`,
      hint: 'Clic para inspeccionar KPI'
    };
    sleeve.userData = hitData;
    core.userData = hitData;
    interactiveMeshes.push(sleeve, core);

    barItems.push({
      kpi,
      core,
      coreMat,
      gapBar,
      gapMat,
      metaH: metaY,
      currentH: initH,
      baseColor: new THREE.Color(kpi.color)
    });
  });

  // Consola ejecutiva baja en la Sala de Control (no obstruye el videowall)
  const consoleDesk = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.78, 1.35),
    createMatteMaterial(0xf8fafc, 0.5)
  );
  consoleDesk.position.set(8.4, 0.39, -5.6);
  consoleDesk.castShadow = true;
  consoleDesk.receiveShadow = true;
  ctrlGroup.add(consoleDesk);

  const consoleTop = new THREE.Mesh(
    new THREE.BoxGeometry(5.7, 0.08, 1.42),
    createMatteMaterial(0x1e293b, 0.4)
  );
  consoleTop.position.set(8.4, 0.82, -5.6);
  ctrlGroup.add(consoleTop);

  [6.8, 10.0].forEach((cx) => {
    const ch = createOfficeChair(0x475569);
    ch.position.set(cx, 0, -4.35);
    ch.rotation.y = Math.PI;
    ctrlGroup.add(ch);
  });

  const amberCol = new THREE.Color(0xf59e0b);
  const emeraldCol = new THREE.Color(0x10b981);
  let lastBackdropKey = '';

  return {
    update(t, dt, allGreen) {
      const isStation5 = state.currentStationIndex === 4;
      const isMeta = state.gapMode === 'meta';

      // Actualizar encabezado del videowall solo cuando cambia el estado
      const backdropKey = allGreen
        ? 'green'
        : isStation5
          ? `s5-${state.gapMode}`
          : 's4-kpi';

      if (backdropKey !== lastBackdropKey) {
        lastBackdropKey = backdropKey;
        if (allGreen) {
          redrawVideowallBackdrop('OPERACIÓN EN VERDE · METAS CUMPLIDAS', '#34d399');
        } else if (isStation5 && isMeta) {
          redrawVideowallBackdrop('DIAGNÓSTICO DE BRECHAS · ESTADO META (OBJETIVO)', '#34d399');
        } else if (isStation5) {
          redrawVideowallBackdrop('DIAGNÓSTICO DE BRECHAS · ESTADO AS-IS (ACTUAL)', '#fbbf24');
        } else {
          redrawVideowallBackdrop('INDICADORES KPI · SELECCIONA UNA BARRA 3D', '#38bdf8');
        }
      }

      const lerp = 1 - Math.exp(-5.5 * dt);

      barItems.forEach((item) => {
        const isSelected = state.selectedKpiId === item.kpi.id && state.currentStationIndex === 3;
        const isHovered =
          state.hoveredInteractive &&
          state.hoveredInteractive.type === 'kpi' &&
          state.hoveredInteractive.kpiId === item.kpi.id;

        const targetNorm = allGreen || (isStation5 && isMeta)
          ? item.kpi.targetNorm
          : item.kpi.valueNorm;

        const goalH = targetNorm * barMaxH;
        item.currentH += (goalH - item.currentH) * lerp;
        item.core.scale.y = Math.max(0.12, item.currentH);
        item.core.position.y = item.currentH / 2;

        const goalColor = allGreen || (isStation5 && isMeta)
          ? emeraldCol
          : isStation5
            ? amberCol
            : item.baseColor;

        item.coreMat.color.lerp(goalColor, lerp);
        item.coreMat.emissive.lerp(goalColor, lerp);

        const goalEmissive = isSelected || isHovered ? 0.85 : 0.42;
        item.coreMat.emissiveIntensity +=
          (goalEmissive - item.coreMat.emissiveIntensity) * lerp;

        // Barra roja/coral de brecha en Estación 5 (AS-IS)
        const gapH = Math.max(0.01, item.metaH - item.currentH);
        item.gapBar.scale.y = gapH;
        item.gapBar.position.y = item.currentH + gapH / 2;
        const showGap = isStation5 && !isMeta && gapH > 0.08;
        const goalGapOp = showGap ? 0.55 + Math.sin(t * 3.2) * 0.12 : 0;
        item.gapMat.opacity += (goalGapOp - item.gapMat.opacity) * lerp;
      });
    }
  };
}

/* ============================================================================
   ESTACIÓN 6: 3 MÓDULOS DE EXPANSIÓN / MEJORA (ITSM, KDB, BI)
   ============================================================================ */

function buildStation6Improvements() {
  const impGroup = new THREE.Group();
  scene.add(impGroup);

  const configs = [
    { step: IMPROVEMENT_STEPS[0], z: 8.4, h: 1.95 },
    { step: IMPROVEMENT_STEPS[1], z: 5.4, h: 2.75 },
    { step: IMPROVEMENT_STEPS[2], z: 2.4, h: 3.55 }
  ];

  const modules = [];

  configs.forEach((cfg, idx) => {
    const pod = new THREE.Group();
    pod.position.set(13.9, 0, cfg.z);
    impGroup.add(pod);

    // Base oscura
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.36, 2.15),
      createMatteMaterial(0x1e293b, 0.42, 0.35)
    );
    base.position.y = 0.18;
    base.castShadow = true;
    base.receiveShadow = true;
    pod.add(base);

    // Cuerpo modular de cristal iluminable progresivamente
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: cfg.step.color,
      emissive: cfg.step.color,
      emissiveIntensity: 0.18,
      roughness: 0.18,
      metalness: 0.12,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.8
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.05, cfg.h, 1.85), bodyMat);
    body.position.y = 0.36 + cfg.h / 2;
    body.castShadow = true;
    pod.add(body);

    // Corona superior luminosa
    const capMat = new THREE.MeshBasicMaterial({ color: cfg.step.color });
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.12, 1.94), capMat);
    cap.position.y = 0.36 + cfg.h + 0.06;
    pod.add(cap);

    // Emblema geométrico flotante sobre el módulo
    const emblemGeo =
      idx === 0
        ? new THREE.OctahedronGeometry(0.38, 0)
        : idx === 1
          ? new THREE.BoxGeometry(0.56, 0.56, 0.56)
          : new THREE.IcosahedronGeometry(0.42, 0);
    const emblemMat = new THREE.MeshStandardMaterial({
      color: cfg.step.color,
      emissive: cfg.step.color,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.35
    });
    const emblem = new THREE.Mesh(emblemGeo, emblemMat);
    emblem.position.y = 0.36 + cfg.h + 0.68;
    emblem.castShadow = true;
    pod.add(emblem);

    // Placas frontales legibles (ITSM / KDB / BI) tanto en cara -X (Estación 6) como en +Z (Panorámica)
    const plaqueLeft = createSignPlaque(
      cfg.step.moduleCode,
      cfg.step.priority,
      '#0f172a',
      cfg.step.colorHex,
      '#f8fafc',
      1.6,
      0.82
    );
    plaqueLeft.position.set(-1.05, 0.36 + cfg.h * 0.56, 0);
    plaqueLeft.rotation.y = -Math.PI / 2;
    pod.add(plaqueLeft);

    const plaqueFront = createSignPlaque(
      cfg.step.moduleCode,
      cfg.step.priority,
      '#0f172a',
      cfg.step.colorHex,
      '#f8fafc',
      1.6,
      0.82
    );
    plaqueFront.position.set(0, 0.36 + cfg.h * 0.56, 0.95);
    pod.add(plaqueFront);

    // Conducto de conexión desde la Mesa de Servicio hacia el módulo
    const link = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.08, 0.16),
      new THREE.MeshStandardMaterial({
        color: cfg.step.color,
        emissive: cfg.step.color,
        emissiveIntensity: 0.3
      })
    );
    link.position.set(-2.3, 0.05, 0);
    pod.add(link);

    // Interactividad
    const hitData = {
      interactive: true,
      type: 'step',
      stepId: cfg.step.id,
      title: `Módulo ${cfg.step.moduleCode} (${cfg.step.priority})`,
      value: cfg.step.horizon,
      hint: 'Clic para resaltar acción de mejora'
    };
    body.userData = hitData;
    emblem.userData = hitData;
    interactiveMeshes.push(body, emblem);

    modules.push({
      id: cfg.step.id,
      bodyMat,
      emblem,
      emblemMat,
      baseY: 0.36 + cfg.h + 0.68,
      baseColor: new THREE.Color(cfg.step.color),
      idx
    });
  });

  const greenCol = new THREE.Color(0x10b981);

  return {
    update(t, dt, allGreen) {
      const isStation6 = state.currentStationIndex === 5;
      // Onda progresiva de iluminación ITSM -> KDB -> BI en Estación 6
      const wavePhase = (t * 0.55) % 3.6;
      const lerp = 1 - Math.exp(-5.0 * dt);

      modules.forEach((m) => {
        const isSelected = state.selectedStepId === m.id && isStation6;
        const litByWave = isStation6 && wavePhase >= m.idx * 0.9;

        m.emblem.rotation.y = t * (isSelected ? 1.5 : 0.75) + m.idx;
        const lift = isSelected ? 0.24 : 0;
        m.emblem.position.y = m.baseY + lift + Math.sin(t * 2.0 + m.idx) * 0.09;

        const targetEmissive = allGreen
          ? 0.52
          : isSelected
            ? 0.78
            : litByWave
              ? 0.48
              : 0.12;
        m.bodyMat.emissiveIntensity +=
          (targetEmissive - m.bodyMat.emissiveIntensity) * lerp;

        const targetCol = allGreen ? greenCol : m.baseColor;
        m.bodyMat.color.lerp(targetCol, lerp);
        m.bodyMat.emissive.lerp(targetCol, lerp);
      });
    }
  };
}

/* ============================================================================
   CONSTRUCCIÓN DE LA MAQUETA COMPLETA
   ============================================================================ */

const officeArch = buildOfficeArchitecture();
const station1 = buildStation1Offices();
const station2 = buildStation2TechRoom();
const station3 = buildStation3ServiceDesk(station1.alertDeskInfo);
const station45 = buildStation45ControlRoom();
const station6 = buildStation6Improvements();

/* ============================================================================
   CÁLCULO DE CÁMARA POR ESTACIÓN (ACERCAMIENTO CLARO SIN TAPAR ETIQUETAS)
   ============================================================================ */

function computeStationCamera(station) {
  const camPos = station.camPos.clone();
  const baseTarget = station.lookAt.clone();

  const forward = new THREE.Vector3().subVectors(baseTarget, camPos);
  forward.y = 0;
  forward.normalize();

  const right = new THREE.Vector3()
    .crossVectors(forward, new THREE.Vector3(0, 1, 0))
    .normalize();

  // Empuja sutilmente el encuadre hacia la izquierda para dejar libre el panel derecho
  const bias = window.innerWidth > 760 && !state.cardCollapsed ? station.rightBias : 0;
  const target = baseTarget.addScaledVector(right, bias);

  return { camPos, target };
}

function goToStation(index, instant = false) {
  const clamped = Math.max(0, Math.min(STATIONS.length - 1, index));
  state.currentStationIndex = clamped;

  const station = STATIONS[clamped];
  const { camPos, target } = computeStationCamera(station);

  state.desiredCamPos.copy(camPos);
  state.desiredTarget.copy(target);

  if (instant) {
    camera.position.copy(camPos);
    controls.target.copy(target);
    controls.update();
    state.isTransitioningCamera = false;
  } else {
    state.isTransitioningCamera = true;
  }

  renderStationUI();
  updateNavBar();
}

/* ============================================================================
   INTERFAZ DE USUARIO (PANEL DERECHO, BARRA 1–7, MODAL KBA, MODO GRABACIÓN)
   ============================================================================ */

const elPill = document.getElementById('card-station-pill');
const elSimBadge = document.getElementById('card-sim-badge');
const elTitle = document.getElementById('card-title');
const elSubtitle = document.getElementById('card-subtitle');
const elDescription = document.getElementById('card-description');
const elControls = document.getElementById('station-controls');
const elHighlights = document.getElementById('card-highlights');
const elProgress = document.getElementById('stage-progress-text');

const elNavSteps = document.getElementById('nav-steps');
const elBtnPrev = document.getElementById('btn-prev');
const elBtnNext = document.getElementById('btn-next');
const elBtnAutoTour = document.getElementById('btn-auto-tour');
const elTourIconPlay = document.getElementById('tour-icon-play');
const elTourIconPause = document.getElementById('tour-icon-pause');
const elTourBtnLabel = document.getElementById('tour-btn-label');
const elTourProgressBar = document.getElementById('tour-progress-bar');
const elTourProgressFill = document.getElementById('tour-progress-fill');
const elBtnReset = document.getElementById('btn-reset-camera');
const elBtnToggleCard = document.getElementById('btn-toggle-card');
const elBtnRecording = document.getElementById('btn-recording-mode');
const elInfoCard = document.getElementById('info-card');
const elRecordingToast = document.getElementById('recording-toast');

const elKbaModal = document.getElementById('kba-modal');
const elBtnCloseKba = document.getElementById('btn-close-kba');
const elBtnCloseKbaFooter = document.getElementById('btn-close-kba-footer');

const elTooltip = document.getElementById('hover-tooltip');
const elTooltipTitle = document.getElementById('tooltip-title');
const elTooltipValue = document.getElementById('tooltip-value');
const elTooltipHint = document.getElementById('tooltip-hint');

STATIONS.forEach((st, idx) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nav-step-btn';
  btn.setAttribute('role', 'tab');
  btn.setAttribute('aria-label', `Estación ${st.id}: ${st.title}`);
  btn.title = `${st.id}. ${st.title}`;
  btn.innerHTML = `<span class="nav-step-num">${st.id}</span><span class="nav-step-label">${st.navLabel}</span>`;
  btn.addEventListener('click', () => {
    stopAutoTour();
    goToStation(idx);
  });
  elNavSteps.appendChild(btn);
});

function updateNavBar() {
  const buttons = elNavSteps.querySelectorAll('.nav-step-btn');
  buttons.forEach((btn, idx) => {
    const active = idx === state.currentStationIndex;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  elBtnPrev.disabled = state.currentStationIndex === 0;
  elBtnNext.disabled = state.currentStationIndex === STATIONS.length - 1;
}

const LIVE_CAPTIONS = {
  remote: [
    'Alerta IAM/MFA detectada en puesto antifraude',
    'Tarjeta de ticket vuela hacia la Mesa de Servicio',
    'Agente gira y consulta KBA-IAM-042 en la KDB',
    'Señal verde apaga la alerta en el monitor (FCR)'
  ],
  onsite: [
    'Bloqueo IAM/MFA sin artículo KDB disponible',
    'Técnico camina desde Mesa de Servicio al puesto',
    'Revisión presencial en escritorio del analista',
    'Alerta resuelta en verde; técnico regresa'
  ]
};

function syncLiveStepperUI(stepIdx) {
  if (state.liveFlowStep === stepIdx) return;
  state.liveFlowStep = stepIdx;

  const stepper = document.getElementById('live-stepper');
  if (!stepper) return;

  const pills = stepper.querySelectorAll('.live-step-pill');
  pills.forEach((pill, i) => {
    pill.classList.remove('is-done', 'is-active-alert', 'is-active-work', 'is-active-ok');
    if (i < stepIdx) {
      pill.classList.add('is-done');
    } else if (i === stepIdx) {
      if (stepIdx === 0) pill.classList.add('is-active-alert');
      else if (stepIdx === 3) pill.classList.add('is-active-ok');
      else pill.classList.add('is-active-work');
    }
  });

  const captionEl = document.getElementById('live-stepper-text');
  if (captionEl) {
    const modeCaptions = LIVE_CAPTIONS[state.supportMode] || LIVE_CAPTIONS.remote;
    captionEl.textContent = modeCaptions[stepIdx] || '';
  }
}

function renderStationUI() {
  const st = STATIONS[state.currentStationIndex];
  elPill.textContent = st.pill;
  elSimBadge.hidden = !st.simulated;
  elTitle.textContent = st.title;
  elSubtitle.textContent = st.subtitle;
  elDescription.textContent = st.description;
  elProgress.textContent = `${st.id} / ${STATIONS.length}`;

  elHighlights.innerHTML = st.highlights.map((h) => `<li>${h}</li>`).join('');
  elControls.innerHTML = '';

  if (st.id === 3) {
    state.liveFlowStep = -1;

    // Indicador sincronizado en vivo de 4 pasos
    const stepper = document.createElement('div');
    stepper.className = 'live-stepper';
    stepper.id = 'live-stepper';
    const labels =
      state.supportMode === 'onsite'
        ? ['1. Alerta', '2. Camina', '3. En sitio', '4. Verde']
        : ['1. Alerta', '2. Ticket', '3. KDB', '4. Verde'];

    stepper.innerHTML = `
      <div class="live-stepper-track">
        ${labels.map((lbl, i) => `<span class="live-step-pill" data-step="${i}">${lbl}</span>`).join('')}
      </div>
      <div class="live-stepper-caption">
        <span id="live-stepper-text">Sincronizando flujo en vivo...</span>
        <span class="live-stepper-badge" id="live-stepper-badge">${
          state.supportMode === 'onsite' ? '48 min · N2' : '8 min · FCR'
        }</span>
      </div>
    `;
    elControls.appendChild(stepper);

    // Selector Remoto KDB vs Soporte Presencial (técnico caminando)
    const row = document.createElement('div');
    row.className = 'control-row';

    const btnRemote = document.createElement('button');
    btnRemote.type = 'button';
    btnRemote.id = 'btn-flow-remote';
    btnRemote.className = `mini-btn${state.supportMode === 'remote' ? ' is-active' : ''}`;
    btnRemote.textContent = 'Remoto KDB (8m)';
    btnRemote.addEventListener('click', () => {
      state.supportMode = 'remote';
      station3.replayTicket();
      renderStationUI();
    });

    const btnOnsite = document.createElement('button');
    btnOnsite.type = 'button';
    btnOnsite.id = 'btn-flow-onsite';
    btnOnsite.className = `mini-btn${state.supportMode === 'onsite' ? ' is-active-amber' : ''}`;
    btnOnsite.textContent = 'Soporte en sitio (48m)';
    btnOnsite.addEventListener('click', () => {
      state.supportMode = 'onsite';
      station3.replayTicket();
      renderStationUI();
    });

    row.appendChild(btnRemote);
    row.appendChild(btnOnsite);
    elControls.appendChild(row);

    const cta = document.createElement('button');
    cta.type = 'button';
    cta.className = 'control-cta';
    cta.id = 'btn-open-kba-modal';
    cta.innerHTML = `
      <div>
        <span>Ver Artículo de Solución Conocida</span>
        <span class="control-cta-sub">KBA-IAM-042 · Bloqueos IAM / Token MFA</span>
      </div>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" y1="14" x2="21" y2="3" />
      </svg>
    `;
    cta.addEventListener('click', openKbaModal);
    elControls.appendChild(cta);
  }

  if (st.id === 4) {
    const grid = document.createElement('div');
    grid.className = 'kpi-selector-grid';

    KPI_DATA.forEach((kpi) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `kpi-chip${state.selectedKpiId === kpi.id ? ' is-active' : ''}`;
      chip.style.setProperty('--chip-color', kpi.colorHex);
      chip.innerHTML = `
        <span class="kpi-chip-name">${kpi.shortLabel}</span>
        <span class="kpi-chip-val">${kpi.valueDisplay}</span>
      `;
      chip.addEventListener('click', () => {
        state.selectedKpiId = kpi.id;
        renderStationUI();
      });
      grid.appendChild(chip);
    });

    const activeKpi = KPI_DATA.find((k) => k.id === state.selectedKpiId) || KPI_DATA[0];
    const detail = document.createElement('div');
    detail.className = 'kpi-detail-box';
    detail.innerHTML = `
      <div class="kpi-detail-head">
        <span class="kpi-detail-title">${activeKpi.name}</span>
        <span class="kpi-detail-target">${activeKpi.targetDisplay}</span>
      </div>
      <p class="kpi-detail-desc">${activeKpi.detail}</p>
    `;

    elControls.appendChild(grid);
    elControls.appendChild(detail);
  }

  if (st.id === 5) {
    const toggleShell = document.createElement('div');
    toggleShell.className = 'toggle-shell';
    toggleShell.setAttribute('role', 'group');
    toggleShell.setAttribute('aria-label', 'Alternar vista AS-IS y Meta');

    const btnAsIs = document.createElement('button');
    btnAsIs.type = 'button';
    btnAsIs.id = 'btn-mode-asis';
    btnAsIs.className = `toggle-option${state.gapMode === 'asis' ? ' is-active-asis' : ''}`;
    btnAsIs.textContent = 'Estado AS-IS (Actual)';
    btnAsIs.addEventListener('click', () => {
      state.gapMode = 'asis';
      renderStationUI();
    });

    const btnMeta = document.createElement('button');
    btnMeta.type = 'button';
    btnMeta.id = 'btn-mode-meta';
    btnMeta.className = `toggle-option${state.gapMode === 'meta' ? ' is-active-meta' : ''}`;
    btnMeta.textContent = 'Estado Meta (Objetivo)';
    btnMeta.addEventListener('click', () => {
      state.gapMode = 'meta';
      renderStationUI();
    });

    toggleShell.appendChild(btnAsIs);
    toggleShell.appendChild(btnMeta);
    elControls.appendChild(toggleShell);

    const list = document.createElement('div');
    list.className = 'gap-metrics-list';
    GAP_DIMENSIONS.forEach((d) => {
      const row = document.createElement('div');
      row.className = 'gap-metric-row';
      const isMeta = state.gapMode === 'meta';
      row.innerHTML = `
        <span class="gap-metric-name">${d.label}</span>
        <span class="gap-metric-val ${isMeta ? 'gap-metric-val--meta' : 'gap-metric-val--asis'}">
          ${isMeta ? d.metaText : d.asIsText}
        </span>
      `;
      list.appendChild(row);
    });
    elControls.appendChild(list);
  }

  if (st.id === 6) {
    const wrap = document.createElement('div');
    wrap.className = 'step-cards';

    IMPROVEMENT_STEPS.forEach((step) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `step-card-btn${state.selectedStepId === step.id ? ' is-active' : ''}`;
      btn.innerHTML = `
        <span class="step-num" style="--step-color:${step.colorHex}">${step.moduleCode}</span>
        <div>
          <span class="step-info-title">${step.title}</span>
          <span class="step-info-meta">${step.horizon} · ${step.impact}</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        state.selectedStepId = step.id;
        renderStationUI();
      });
      wrap.appendChild(btn);
    });

    elControls.appendChild(wrap);
  }
}

/* ============================================================================
   MODAL KBA Y MODO GRABACIÓN (H)
   ============================================================================ */

function openKbaModal() {
  stopAutoTour();
  state.modalOpen = true;
  elKbaModal.hidden = false;
  elBtnCloseKba.focus();
}

function closeKbaModal() {
  state.modalOpen = false;
  elKbaModal.hidden = true;
}

elBtnCloseKba.addEventListener('click', closeKbaModal);
elBtnCloseKbaFooter.addEventListener('click', closeKbaModal);
elKbaModal.addEventListener('click', (e) => {
  if (e.target === elKbaModal) closeKbaModal();
});

let toastTimeout = null;
function toggleRecordingMode() {
  state.recordingMode = !state.recordingMode;
  document.body.classList.toggle('recording-mode', state.recordingMode);

  if (toastTimeout) clearTimeout(toastTimeout);
  if (state.recordingMode) {
    elRecordingToast.classList.add('is-visible');
    toastTimeout = setTimeout(() => {
      elRecordingToast.classList.remove('is-visible');
    }, 2600);
  } else {
    elRecordingToast.classList.remove('is-visible');
  }
}

/* ============================================================================
   RECORRIDO AUTOMÁTICO (PLAY / PAUSE CON BARRA ESPACIADORA)
   ============================================================================ */

const TOUR_DURATIONS = [8.0, 8.5, 9.0, 8.5, 9.0, 8.5, 6.0];

function updateAutoTourButtonUI() {
  elBtnAutoTour.classList.toggle('is-playing', state.autoTour);
  elTourIconPlay.hidden = state.autoTour;
  elTourIconPause.hidden = !state.autoTour;
  elTourBtnLabel.textContent = state.autoTour ? 'Pausar' : 'Recorrido';
  elTourProgressBar.hidden = !state.autoTour;
  if (!state.autoTour) {
    elTourProgressFill.style.width = '0%';
  }
}

function prepareTourStationState(idx) {
  state.tourElapsed = 0;
  state.tourMidActionDone = false;
  state.tourSubIdx = -1;

  if (idx === 2) {
    state.supportMode = 'remote';
    station3.replayTicket();
  } else if (idx === 3) {
    state.selectedKpiId = KPI_DATA[0].id;
  } else if (idx === 4) {
    state.gapMode = 'asis';
  } else if (idx === 5) {
    state.selectedStepId = IMPROVEMENT_STEPS[0].id;
  }
}

function startAutoTour() {
  state.autoTour = true;
  const startIdx = state.currentStationIndex >= STATIONS.length - 1 ? 0 : state.currentStationIndex;
  prepareTourStationState(startIdx);
  goToStation(startIdx, false);
  updateAutoTourButtonUI();
}

function stopAutoTour() {
  if (!state.autoTour) return;
  state.autoTour = false;
  updateAutoTourButtonUI();
}

function toggleAutoTour() {
  if (state.autoTour) stopAutoTour();
  else startAutoTour();
}

function updateAutoTour(dt) {
  if (!state.autoTour || state.modalOpen) return;

  const idx = state.currentStationIndex;
  const duration = TOUR_DURATIONS[idx] || 8.0;
  state.tourElapsed += dt;

  const ratio = Math.min(1, state.tourElapsed / duration);
  elTourProgressFill.style.width = `${(ratio * 100).toFixed(1)}%`;

  // Coreografía automática por estación durante el recorrido
  if (idx === 3) {
    const kpiIdx = Math.min(KPI_DATA.length - 1, Math.floor(ratio * KPI_DATA.length));
    if (kpiIdx !== state.tourSubIdx) {
      state.tourSubIdx = kpiIdx;
      state.selectedKpiId = KPI_DATA[kpiIdx].id;
      renderStationUI();
    }
  } else if (idx === 4 && !state.tourMidActionDone && ratio >= 0.48) {
    state.tourMidActionDone = true;
    state.gapMode = 'meta';
    renderStationUI();
  } else if (idx === 5) {
    const stepIdx = Math.min(IMPROVEMENT_STEPS.length - 1, Math.floor(ratio * IMPROVEMENT_STEPS.length));
    if (stepIdx !== state.tourSubIdx) {
      state.tourSubIdx = stepIdx;
      state.selectedStepId = IMPROVEMENT_STEPS[stepIdx].id;
      renderStationUI();
    }
  }

  if (state.tourElapsed >= duration) {
    if (idx < STATIONS.length - 1) {
      const nextIdx = idx + 1;
      prepareTourStationState(nextIdx);
      goToStation(nextIdx, false);
    } else {
      // Al llegar a la conclusión panorámica en Estación 7, finalizar suavemente
      stopAutoTour();
    }
  }
}

elBtnAutoTour.addEventListener('click', () => {
  elBtnAutoTour.blur();
  toggleAutoTour();
});

elBtnRecording.addEventListener('click', toggleRecordingMode);
elBtnReset.addEventListener('click', () => goToStation(state.currentStationIndex, false));

elBtnToggleCard.addEventListener('click', () => {
  state.cardCollapsed = !state.cardCollapsed;
  elInfoCard.classList.toggle('is-collapsed', state.cardCollapsed);
  goToStation(state.currentStationIndex, false);
});

elBtnPrev.addEventListener('click', () => {
  stopAutoTour();
  if (state.currentStationIndex > 0) goToStation(state.currentStationIndex - 1);
});

elBtnNext.addEventListener('click', () => {
  stopAutoTour();
  if (state.currentStationIndex < STATIONS.length - 1) goToStation(state.currentStationIndex + 1);
});

window.addEventListener('keydown', (e) => {
  if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

  if (e.key === 'Escape' && state.modalOpen) {
    closeKbaModal();
    return;
  }
  if (state.modalOpen) return;

  if (e.code === 'Space') {
    e.preventDefault();
    toggleAutoTour();
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    stopAutoTour();
    if (state.currentStationIndex < STATIONS.length - 1) {
      goToStation(state.currentStationIndex + 1);
    }
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    stopAutoTour();
    if (state.currentStationIndex > 0) {
      goToStation(state.currentStationIndex - 1);
    }
  } else if (e.key === 'h' || e.key === 'H') {
    e.preventDefault();
    toggleRecordingMode();
  } else if (e.key >= '1' && e.key <= '7') {
    stopAutoTour();
    goToStation(Number(e.key) - 1);
  }
});

/* ============================================================================
   RAYCASTING INTERACTIVO (KDB, BARRAS KPI EN VIDEOWALL, MÓDULOS ITSM/KDB/BI)
   ============================================================================ */

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(-99, -99);
let pointerDownPos = { x: 0, y: 0 };

function updatePointer(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener('pointermove', (e) => {
  if (state.modalOpen) {
    elTooltip.hidden = true;
    return;
  }

  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveMeshes, false);

  if (hits.length > 0 && hits[0].object.userData?.interactive) {
    const data = hits[0].object.userData;
    state.hoveredInteractive = data;
    renderer.domElement.style.cursor = 'pointer';

    elTooltipTitle.textContent = data.title;
    elTooltipValue.textContent = data.value;
    elTooltipHint.textContent = data.hint;
    elTooltip.style.left = `${e.clientX}px`;
    elTooltip.style.top = `${e.clientY}px`;
    elTooltip.hidden = false;
  } else {
    state.hoveredInteractive = null;
    renderer.domElement.style.cursor = 'grab';
    elTooltip.hidden = true;
  }
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (state.modalOpen) return;
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 6) return;

  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveMeshes, false);

  if (hits.length > 0 && hits[0].object.userData?.interactive) {
    const data = hits[0].object.userData;
    if (data.type === 'kba') {
      openKbaModal();
    } else if (data.type === 'kpi') {
      state.selectedKpiId = data.kpiId;
      if (state.currentStationIndex !== 3) {
        goToStation(3);
      } else {
        renderStationUI();
      }
    } else if (data.type === 'step') {
      state.selectedStepId = data.stepId;
      if (state.currentStationIndex !== 5) {
        goToStation(5);
      } else {
        renderStationUI();
      }
    }
  }
});

/* ============================================================================
   RESPONSIVE RESIZE Y LOOP PRINCIPAL DE ANIMACIÓN
   ============================================================================ */

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  const allGreen = state.currentStationIndex === 6; // Estación 7: toda la oficina en verde

  if (state.isTransitioningCamera) {
    const alpha = 1 - Math.exp(-3.4 * dt);
    camera.position.lerp(state.desiredCamPos, alpha);
    controls.target.lerp(state.desiredTarget, alpha);

    if (
      camera.position.distanceTo(state.desiredCamPos) < 0.05 &&
      controls.target.distanceTo(state.desiredTarget) < 0.05
    ) {
      camera.position.copy(state.desiredCamPos);
      controls.target.copy(state.desiredTarget);
      state.isTransitioningCamera = false;
    }
  }

  controls.update();

  updateAutoTour(dt);

  officeArch.update(elapsed, dt, allGreen);
  station1.update(elapsed, allGreen);
  station2.update(elapsed, dt, allGreen);
  station3.update(elapsed, dt, allGreen);
  station45.update(elapsed, dt, allGreen);
  station6.update(elapsed, dt, allGreen);

  renderer.render(scene, camera);
}

// Iniciar en Estación 1 (Oficinas del Banco)
goToStation(0, true);
animate();
