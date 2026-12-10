/* =========================================================
   CONECTA EMPLEO — Lógica interactiva HCI y simulaciones IA
   ========================================================= */

// Utilidad: Toast de retroalimentación inmediata
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3600);
}

// Utilidad: Lectura en voz alta (Web Speech API)
function speakText(text) {
  if (!('speechSynthesis' in window)) {
    showToast('Tu navegador no soporta lectura por voz.');
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'es-PE';
  utter.rate = 0.98;
  window.speechSynthesis.speak(utter);
}

// ---------------------------------------------------------
// 1. NAVEGACIÓN ENTRE LOS 3 SEGMENTOS
// ---------------------------------------------------------
const navTabs = document.querySelectorAll('.nav-tab');
const views = document.querySelectorAll('.segment-view');

navTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.target;
    navTabs.forEach((t) => {
      const isActive = t === tab;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-pressed', String(isActive));
    });
    views.forEach((v) => {
      const show = v.id === target;
      v.hidden = !show;
      v.classList.toggle('active', show);
    });
    window.speechSynthesis?.cancel();
  });
});

// ---------------------------------------------------------
// 2. BARRA PERSISTENTE DE ACCESIBILIDAD
// ---------------------------------------------------------
let fontScale = 1;
const root = document.documentElement;

document.getElementById('btn-font-inc').addEventListener('click', () => {
  fontScale = Math.min(1.3, +(fontScale + 0.1).toFixed(2));
  root.style.setProperty('--font-scale', fontScale);
  showToast(`Tamaño de texto: ${Math.round(fontScale * 100)}%`);
});

document.getElementById('btn-font-dec').addEventListener('click', () => {
  fontScale = Math.max(0.9, +(fontScale - 0.1).toFixed(2));
  root.style.setProperty('--font-scale', fontScale);
  showToast(`Tamaño de texto: ${Math.round(fontScale * 100)}%`);
});

const btnContrast = document.getElementById('btn-contrast');
btnContrast.addEventListener('click', () => {
  const active = document.body.classList.toggle('high-contrast');
  btnContrast.setAttribute('aria-pressed', String(active));
  showToast(active ? 'Modo Alto Contraste activado' : 'Modo Alto Contraste desactivado');
});

const btnReadPage = document.getElementById('btn-read-page');
btnReadPage.addEventListener('click', () => {
  const isSpeaking = window.speechSynthesis?.speaking;
  if (isSpeaking) {
    window.speechSynthesis.cancel();
    btnReadPage.setAttribute('aria-pressed', 'false');
    showToast('Lectura detenida.');
    return;
  }
  const activeView = document.querySelector('.segment-view:not([hidden])');
  const title = activeView.querySelector('h2')?.textContent || '';
  const desc = activeView.querySelector('.muted')?.textContent || '';
  btnReadPage.setAttribute('aria-pressed', 'true');
  speakText(`${title}. ${desc}`);
  showToast('Leyendo la sección actual en voz alta...');
});

// ---------------------------------------------------------
// 3. SEGMENTO 1: ESTUDIANTES Y RECIÉN EGRESADOS
// ---------------------------------------------------------
const glossaryBox = document.getElementById('glossary-box');
document.querySelectorAll('.glossary-term').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById('glossary-title').textContent = `¿Qué significa "${btn.dataset.term}"?`;
    document.getElementById('glossary-desc').textContent = btn.dataset.def;
    glossaryBox.hidden = false;
  });
});

document.getElementById('glossary-close').addEventListener('click', () => {
  glossaryBox.hidden = true;
});

// Completar brecha de curso -> actualiza match en vivo
let figmaCompleted = false;
document.getElementById('btn-take-course').addEventListener('click', () => {
  figmaCompleted = true;
  const reqFigma = document.getElementById('req-figma');
  reqFigma.className = 'req-ok';
  reqFigma.innerHTML = '✔ Microcurso Figma Intermedio agregado a tu ruta (Cumples)';
  document.getElementById('s1-match-badge').textContent = '96% compatible';
  updateS1AI();
  showToast('Ruta actualizada: tu compatibilidad subió a 96%.');
});

// Postular en 1 clic (Prevención de envíos duplicados + Seguimiento en vivo)
const btnS1Apply = document.getElementById('btn-s1-apply');
btnS1Apply.addEventListener('click', () => {
  btnS1Apply.disabled = true;
  btnS1Apply.textContent = '✔ Postulación registrada (envío único verificado)';
  document.getElementById('s1-applied-count').textContent = '2';

  const trackerList = document.getElementById('s1-tracker-list');
  const item = document.createElement('div');
  item.className = 'tracker-item';
  item.innerHTML = `
    <div class="tracker-head">
      <strong>Practicante de Diseño UX/UI · NovaDigital</strong>
      <span class="small muted">Enviado ahora mismo</span>
    </div>
    <ol class="stepper">
      <li class="current">Enviado</li>
      <li>En revisión</li>
      <li>Entrevista</li>
      <li>Resultado</li>
    </ol>
  `;
  trackerList.prepend(item);
  showToast('¡Postulación enviada con éxito! Ya aparece en tu seguimiento en vivo.');
});

// Guardar con alerta de cierre
const btnS1Save = document.getElementById('btn-s1-save');
btnS1Save.addEventListener('click', () => {
  const saved = btnS1Save.getAttribute('aria-pressed') === 'true';
  if (saved) return;
  btnS1Save.setAttribute('aria-pressed', 'true');
  btnS1Save.textContent = '★ Guardada con recordatorio';
  document.getElementById('s1-saved-count').textContent = '2';
  const li = document.createElement('li');
  li.innerHTML = `
    <div>
      <strong>Practicante de Diseño UX/UI</strong>
      <span class="small muted">NovaDigital · Recordatorio 24h antes</span>
    </div>
    <span class="badge-urgent">Cierra en 2 días</span>
  `;
  document.getElementById('s1-saved-list').prepend(li);
  showToast('Guardada en tu bandeja con alerta automática de vencimiento.');
});

// IA Explicable Segmento 1 (control de criterios)
function updateS1AI() {
  const checked = [...document.querySelectorAll('.s1-criteria:checked')].map((c) => c.value);
  const box = document.getElementById('s1-ai-explanation');
  if (checked.length === 0) {
    box.innerHTML = `<strong>Sin criterios activos</strong><p class="small">Activa al menos un criterio para recibir recomendaciones personalizadas.</p>`;
    return;
  }
  const matchTxt = figmaCompleted
    ? 'Cumples el 96% de requisitos gracias a tu curso de Figma.'
    : 'Cerrar la brecha de Figma Intermedio elevaría tu afinidad a 96%.';
  box.innerHTML = `
    <strong>¿Por qué te recomendamos esto?</strong>
    <p class="small">Se aplicaron <strong>${checked.length} criterio(s) elegidos por ti</strong> (${checked.join(', ')}). ${matchTxt}</p>
  `;
}

document.querySelectorAll('.s1-criteria').forEach((cb) => cb.addEventListener('change', updateS1AI));
document.getElementById('btn-s1-dismiss-ai').addEventListener('click', () => {
  showToast('Preferencia registrada: se ajustarán futuras recomendaciones según tus criterios.');
});

// ---------------------------------------------------------
// 4. SEGMENTO 2: PROFESIONALES CON EXPERIENCIA
// ---------------------------------------------------------
const s2Jobs = [
  {
    id: 1,
    title: 'Senior Product Designer',
    company: 'FinTech Andes',
    salary: 7500,
    modality: 'Remoto',
    location: 'Lima / 100% Remoto',
    exp: '5+',
    benefits: 'EPS 100% + Bono anual',
    growth: 'Alto (Ruta a Design Lead)'
  },
  {
    id: 2,
    title: 'UX Research Lead',
    company: 'Grupo Sol Digital',
    salary: 6800,
    modality: 'Híbrido',
    location: 'San Isidro (2 días/sem)',
    exp: '3+',
    benefits: 'Seguro + Fondo educativo',
    growth: 'Medio-Alto'
  },
  {
    id: 3,
    title: 'Especialista UX Corporativo',
    company: 'Banco Pacífico',
    salary: 5800,
    modality: 'Presencial',
    location: 'Miraflores',
    exp: '3+',
    benefits: 'Utilidades + Vales',
    growth: 'Medio'
  }
];

let selectedCompareIds = [1, 2];

function renderS2Jobs() {
  const minSalary = Number(document.getElementById('f-salary').value);
  const modality = document.getElementById('f-modality').value;
  const exp = document.getElementById('f-exp').value;

  const filtered = s2Jobs.filter((j) => {
    const okSal = j.salary >= minSalary;
    const okMod = modality === 'all' || j.modality === modality;
    const okExp = exp === 'all' || j.exp === exp;
    return okSal && okMod && okExp;
  });

  document.getElementById('s2-count').textContent = filtered.length;
  const container = document.getElementById('s2-jobs-list');
  container.innerHTML = '';

  if (filtered.length === 0) {
    container.innerHTML = '<p class="muted">No hay ofertas que cumplan todos los filtros estrictos. Ajusta un criterio.</p>';
    return;
  }

  filtered.forEach((job) => {
    const isSel = selectedCompareIds.includes(job.id);
    const el = document.createElement('div');
    el.className = `job-mini ${isSel ? 'selected' : ''}`;
    el.innerHTML = `
      <div>
        <strong>${job.title}</strong>
        <div class="small muted">${job.company} · S/ ${job.salary.toLocaleString('es-PE')} · ${job.modality} · Exp. ${job.exp} años</div>
      </div>
      <label class="check-row">
        <input type="checkbox" ${isSel ? 'checked' : ''} data-job-id="${job.id}" />
        Comparar
      </label>
    `;
    container.appendChild(el);
  });

  container.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const id = Number(cb.dataset.jobId);
      if (cb.checked) {
        if (selectedCompareIds.length >= 3) {
          cb.checked = false;
          showToast('Puedes comparar un máximo de 3 oportunidades a la vez.');
          return;
        }
        selectedCompareIds.push(id);
      } else {
        selectedCompareIds = selectedCompareIds.filter((x) => x !== id);
      }
      renderS2Jobs();
      renderCompareTable();
      renderAI2();
    });
  });
}

function renderCompareTable() {
  const head = document.getElementById('compare-head');
  const body = document.getElementById('compare-body');
  const items = s2Jobs.filter((j) => selectedCompareIds.includes(j.id));

  head.innerHTML = '<th>Criterio</th>' + items.map((i) => `<th>${i.title}<br><small>${i.company}</small></th>`).join('');

  if (items.length === 0) {
    body.innerHTML = '<tr><td>Selecciona al menos 1 oferta para comparar sus condiciones.</td></tr>';
    return;
  }

  const rows = [
    ['Remuneración', (i) => `S/ ${i.salary.toLocaleString('es-PE')}`],
    ['Modalidad', (i) => i.modality],
    ['Ubicación', (i) => i.location],
    ['Beneficios', (i) => i.benefits],
    ['Crecimiento', (i) => i.growth]
  ];

  body.innerHTML = rows
    .map(([label, fn]) => `<tr><td><strong>${label}</strong></td>${items.map((i) => `<td>${fn(i)}</td>`).join('')}</tr>`)
    .join('');
}

function renderAI2() {
  const out = document.getElementById('ai2-output');
  const consent = document.getElementById('ai2-consent').checked;
  const wSal = Number(document.getElementById('ai2-weight-salary').value);
  const wRem = Number(document.getElementById('ai2-weight-remote').value);

  document.getElementById('lbl-w-sal').textContent = `${wSal}%`;
  document.getElementById('lbl-w-rem').textContent = `${wRem}%`;

  if (!consent) {
    out.innerHTML = `<strong>Copiloto IA en pausa por tu decisión.</strong><p class="small">Tus datos no están siendo procesados. Puedes seguir comparando manualmente en la tabla superior.</p>`;
    return;
  }

  const items = s2Jobs.filter((j) => selectedCompareIds.includes(j.id));
  if (items.length === 0) {
    out.innerHTML = `<p class="small">Selecciona ofertas para generar el análisis comparativo.</p>`;
    return;
  }

  const scored = items
    .map((j) => {
      const salScore = (j.salary / 8000) * wSal;
      const modScore = (j.modality === 'Remoto' ? 1 : j.modality === 'Híbrido' ? 0.65 : 0.3) * wRem;
      return { ...j, total: Math.round(salScore + modScore) };
    })
    .sort((a, b) => b.total - a.total);

  const best = scored[0];
  out.innerHTML = `
    <strong>Mejor ajuste según tus pesos: ${best.title} (${best.company})</strong>
    <p class="small">
      Destaca con S/ ${best.salary.toLocaleString('es-PE')} y modalidad ${best.modality.toLowerCase()}.
      <em>Puedes verificar cada dato en la matriz superior o ajustar los pesos.</em>
    </p>
  `;
}

['f-salary', 'f-modality', 'f-exp'].forEach((id) => {
  document.getElementById(id).addEventListener('change', renderS2Jobs);
});

document.getElementById('btn-reset-filters').addEventListener('click', () => {
  document.getElementById('f-salary').value = '0';
  document.getElementById('f-modality').value = 'all';
  document.getElementById('f-exp').value = 'all';
  renderS2Jobs();
  showToast('Filtros restablecidos.');
});

['ai2-consent', 'ai2-weight-salary', 'ai2-weight-remote'].forEach((id) => {
  document.getElementById(id).addEventListener('input', renderAI2);
});

document.querySelectorAll('.privacy-toggle').forEach((t) => {
  t.addEventListener('change', () => {
    const activeCount = document.querySelectorAll('.privacy-toggle:checked').length;
    document.getElementById('privacy-status').textContent =
      `Estado actualizado: ${activeCount} regla(s) de privacidad configuradas por ti.`;
    showToast(`Privacidad actualizada: "${t.dataset.label}" ${t.checked ? 'activado' : 'desactivado'}.`);
  });
});

renderS2Jobs();
renderCompareTable();
renderAI2();

// ---------------------------------------------------------
// 5. SEGMENTO 3: RECONVERSIÓN LABORAL Y ACCESIBILIDAD
// ---------------------------------------------------------
let detectedSkills = [];
const expTextarea = document.getElementById('s3-exp-text');

// Autoguardado en localStorage (evita volver a llenar formularios)
const savedExp = localStorage.getItem('conecta_s3_exp');
if (savedExp) expTextarea.value = savedExp;

expTextarea.addEventListener('input', () => {
  localStorage.setItem('conecta_s3_exp', expTextarea.value);
  document.getElementById('s3-autosave').textContent = '✔ Guardado hace un instante';
});

function setWizardStep(step) {
  [1, 2, 3].forEach((n) => {
    document.getElementById(`s3-step-${n}`).hidden = n !== step;
    document.querySelector(`.wiz-step[data-step="${n}"]`).classList.toggle('active', n === step);
  });
}

// Interfaz emergente: Dictado por voz (Web Speech API o simulación accesible)
document.getElementById('btn-voice-input').addEventListener('click', () => {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRec) {
    const rec = new SpeechRec();
    rec.lang = 'es-PE';
    showToast('🎤 Escuchando... habla ahora sobre tu experiencia.');
    rec.onresult = (e) => {
      expTextarea.value = e.results[0][0].transcript;
      localStorage.setItem('conecta_s3_exp', expTextarea.value);
      showToast('Texto capturado por voz y guardado.');
    };
    rec.onerror = () => {
      showToast('No se detectó micrófono; se cargó un ejemplo editable.');
    };
    rec.start();
  } else {
    expTextarea.value = 'Trabajé 5 años coordinando pedidos, atendiendo clientes por teléfono y registrando stock en hojas de cálculo.';
    localStorage.setItem('conecta_s3_exp', expTextarea.value);
    showToast('Simulación de voz aplicada. Puedes editar el texto libremente.');
  }
});

document.getElementById('btn-voice-help').addEventListener('click', () => {
  speakText('Paso 1. Cuéntanos con tus propias palabras en qué trabajaste antes. Puedes presionar el botón Hablar mi experiencia o escribir en el recuadro.');
});

// Analizar habilidades transferibles (IA + control editable)
document.getElementById('btn-s3-analyze').addEventListener('click', () => {
  const txt = expTextarea.value.toLowerCase();
  const skills = new Set();
  if (txt.includes('client') || txt.includes('reclam') || txt.includes('teléf')) skills.add('Atención y resolución con clientes');
  if (txt.includes('inventar') || txt.includes('stock') || txt.includes('pedid')) skills.add('Control de inventario y logística');
  if (txt.includes('excel') || txt.includes('cálculo')) skills.add('Manejo de hojas de cálculo');
  if (txt.includes('caja') || txt.includes('venta') || txt.includes('tienda')) skills.add('Operaciones comerciales');
  if (skills.size === 0) {
    skills.add('Comunicación efectiva');
    skills.add('Organización de tareas');
  }
  detectedSkills = [...skills];
  renderSkillsChips();
  setWizardStep(2);
  showToast('Habilidades detectadas. Revísalas y edita las que necesites.');
});

function renderSkillsChips() {
  const wrap = document.getElementById('s3-skills-chips');
  wrap.innerHTML = '';
  detectedSkills.forEach((skill, idx) => {
    const chip = document.createElement('span');
    chip.className = 'skill-chip';
    chip.setAttribute('role', 'listitem');
    chip.innerHTML = `${skill} <button aria-label="Quitar ${skill}">×</button>`;
    chip.querySelector('button').addEventListener('click', () => {
      detectedSkills.splice(idx, 1);
      renderSkillsChips();
      showToast(`Habilidad "${skill}" eliminada por ti.`);
    });
    wrap.appendChild(chip);
  });
}

document.getElementById('btn-add-skill').addEventListener('click', () => {
  const input = document.getElementById('s3-new-skill');
  const val = input.value.trim();
  if (!val) return;
  detectedSkills.push(val);
  input.value = '';
  renderSkillsChips();
  showToast(`Habilidad "${val}" agregada.`);
});

document.getElementById('btn-back-1').addEventListener('click', () => setWizardStep(1));
document.getElementById('btn-back-2').addEventListener('click', () => setWizardStep(2));

document.getElementById('btn-to-step-3').addEventListener('click', () => {
  const grid = document.getElementById('s3-sectors-grid');
  const skillsSummary = detectedSkills.join(', ') || 'Experiencia general';
  grid.innerHTML = `
    <div class="sector-card">
      <span class="match-pill">89% de afinidad</span>
      <h4>Logística y Comercio Electrónico</h4>
      <p class="small"><strong>Puesto puente sugerido:</strong> Asistente de Operaciones y Despacho.</p>
      <p class="small muted">Aprovecha: ${skillsSummary}.</p>
      <button class="btn-accent" onclick="showToast('Mostrando ruta simple hacia Logística Digital.')">Explorar ruta paso a paso</button>
    </div>
    <div class="sector-card">
      <span class="match-pill">84% de afinidad</span>
      <h4>Soporte y Experiencia del Cliente Digital</h4>
      <p class="small"><strong>Puesto puente sugerido:</strong> Especialista de Atención Omnicanal (Remoto).</p>
      <p class="small muted">Aprovecha: ${skillsSummary}.</p>
      <button class="btn-accent" onclick="showToast('Mostrando ruta simple hacia Soporte Digital.')">Explorar ruta paso a paso</button>
    </div>
  `;
  setWizardStep(3);
});

document.getElementById('btn-s3-speak-results').addEventListener('click', () => {
  speakText('Encontramos dos sectores nuevos compatibles con tus habilidades: Logística y Comercio Electrónico con 89 por ciento de afinidad, y Soporte al Cliente Digital con 84 por ciento.');
});