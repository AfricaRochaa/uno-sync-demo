/* 
LÓGICA DE ESTADO COMPARTIDO, HISTORIAL EN VIVO Y PERSISTENCIA
*/

const STORAGE_KEY = 'uno_sync_demo_state_v2';

function getInitialData() {
  return {
    meetings: [],
    summaryPrefs: {
      uno: {
        frequency: 'Diario · 08:30 h',
        channel: 'Teams + Panel',
        topics: {
          incidents: true,
          upcoming: true,
          weeklyPulse: true,
          privateControls: false,
          dataSync: true
        }
      },
      client: {
        topics: {
          myDeadlines: true,
          weeklyReminder: true,
          incidentUpdates: true,
          unoProgress: false
        }
      }
    },
    weeklyReports: {
      'Planta Agroalimentaria Celox': {
        status: 'Pendiente',
        comment: 'Aún pendiente de enviar reporte de esta semana.',
        updatedAt: 'Sin envío esta semana'
      },
      'Bodegas Atlántico': {
        status: 'Todo en plazo',
        comment: 'Ficheros de vendimia y embotellado validados sin incidencias.',
        updatedAt: 'Hoy, 09:15'
      },
      'Lácteos del Norte': {
        status: 'Ligero retraso',
        comment: 'IT está revisando permisos de exportación del ERP para el lunes.',
        updatedAt: 'Ayer, 17:40'
      }
    },
    milestones: [
      {
        id: 1,
        client: 'Planta Agroalimentaria Celox',
        phase: '1. Ingesta de datos',
        title: 'Exportación histórica SAP (MB51 y ZSD006) en SharePoint',
        dueDate: '27 Nov 2026',
        owner: 'Cliente',
        status: 'Completado',
        isPrivate: false,
        privateNote: 'Verificado peso y columnas en SharePoint.'
      },
      {
        id: 2,
        client: 'Planta Agroalimentaria Celox',
        phase: '2. Interpretación y reglas',
        title: 'Validación de carriles Celox M03 y M04 (sarna plateada y golpe)',
        dueDate: 'Jueves 3 Dic',
        owner: 'Cliente',
        status: 'Pendiente',
        isPrivate: false,
        privateNote: 'Confirmar que M01/M02 no envíen alertas falsas.'
      },
      {
        id: 3,
        client: 'Planta Agroalimentaria Celox',
        phase: '3. Cuadros de mando',
        title: 'Revisión cuadro de mando de Margen Diario y corte 07:00 h',
        dueDate: '9 Dic 2026',
        owner: 'Equipo UNO',
        status: 'Próximo',
        isPrivate: false,
        privateNote: 'Revisar cálculo de porcentaje sobre ingresos.'
      },
      {
        id: 4,
        client: 'Planta Agroalimentaria Celox',
        phase: '2. Interpretación y reglas',
        title: 'Auditoría interna de reglas de corte horario antes de demo',
        dueDate: '2 Dic 2026',
        owner: 'Equipo UNO',
        status: 'Pendiente',
        isPrivate: true,
        privateNote: 'Control privado interno: validar turno noche antes de enseñar al cliente.'
      },
      {
        id: 5,
        client: 'Bodegas Atlántico',
        phase: '3. Cuadros de mando',
        title: 'Validación final panel de trazabilidad de lotes y barricas',
        dueDate: '4 Dic 2026',
        owner: 'Cliente',
        status: 'Pendiente',
        isPrivate: false,
        privateNote: 'Cliente muy alineado; cierre previsto esta semana.'
      },
      {
        id: 6,
        client: 'Lácteos del Norte',
        phase: '1. Ingesta de datos',
        title: 'Conexión automática diaria de báscula de recepción de leche',
        dueDate: '10 Dic 2026',
        owner: 'Equipo UNO',
        status: 'Próximo',
        isPrivate: false,
        privateNote: 'Pendiente apertura de carpeta en su SharePoint.'
      }
    ],
    incidents: [],
    activityLog: [
      {
        id: 1001,
        timestamp: 'Hoy, 09:15',
        client: 'Bodegas Atlántico',
        actor: 'Cliente',
        category: 'Reporte semanal',
        badgeColor: 'emerald',
        description: 'Envió reporte semanal con estado "Todo en plazo".'
      },
      {
        id: 1002,
        timestamp: 'Ayer, 17:40',
        client: 'Lácteos del Norte',
        actor: 'Cliente',
        category: 'Reporte semanal',
        badgeColor: 'amber',
        description: 'Reportó "Ligero retraso" por revisión de permisos de exportación ERP.'
      },
      {
        id: 1003,
        timestamp: '27 Nov, 12:10',
        client: 'Planta Agroalimentaria Celox',
        actor: 'Cliente',
        category: 'Hito completado',
        badgeColor: 'blue',
        description: 'Completó "Exportación histórica SAP (MB51 y ZSD006) en SharePoint".'
      }
    ]
  };
}

function loadPersistedData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialData();
    const parsed = JSON.parse(raw);
    const merged = { ...getInitialData(), ...parsed };
    // Limpiar reuniones ya completadas si se recarga la página
    merged.meetings = (merged.meetings || []).filter(m => m.status !== 'completed');
    return merged;
  } catch (e) {
    return getInitialData();
  }
}

const persisted = loadPersistedData();

const state = {
  currentRole: 'uno',
  clientFilter: 'Todos',
  clientTestSentAt: null,
  activeClientCounterId: null,
  activeUnoRescheduleId: null,
  activeMeetingMinutesId: null,
  showClientRequestMeetingForm: false,
  isMasterAgendaOpen: false,
  isClientAgendaOpen: false,
  agendaSubtab: 'milestones',       // 'milestones' | 'history'
  clientAgendaSubtab: 'milestones', // 'milestones' | 'history'
  activeSummaryDetailTopic: null,
  activeClientSummaryDetailTopic: null,
  ...persisted
};

function savePersistedData() {
  try {
    const toStore = {
      meetings: state.meetings,
      summaryPrefs: state.summaryPrefs,
      weeklyReports: state.weeklyReports,
      milestones: state.milestones,
      incidents: state.incidents,
      activityLog: state.activityLog
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
  } catch (e) {}
}

function resetDemoState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
  const fresh = getInitialData();
  state.meetings = fresh.meetings;
  state.summaryPrefs = fresh.summaryPrefs;
  state.weeklyReports = fresh.weeklyReports;
  state.milestones = fresh.milestones;
  state.incidents = fresh.incidents;
  state.activityLog = fresh.activityLog;
  state.activeSummaryDetailTopic = null;
  state.activeClientSummaryDetailTopic = null;
  state.activeMeetingMinutesId = null;
  state.clientTestSentAt = null;
  renderAll();
  showToast('Datos de demostración restaurados al estado inicial', 'info');
}

function logActivity(client, actor, category, description, badgeColor = 'blue') {
  const now = new Date();
  const timeStr = `Hoy, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  state.activityLog.unshift({
    id: Date.now() + Math.floor(Math.random() * 1000),
    timestamp: timeStr,
    client,
    actor,
    category,
    badgeColor,
    description
  });
  savePersistedData();
}

const SUMMARY_CATALOG = {
  uno: [
    { key: 'incidents', label: 'Incidencias graves y bloqueos', desc: 'Alertas críticas reportadas por clientes' },
    { key: 'upcoming', label: 'Plazos próximos y pendientes', desc: 'Hitos abiertos que requieren seguimiento' },
    { key: 'weeklyPulse', label: 'Pulso semanal de clientes', desc: 'Quién ha enviado o tiene pendiente su reporte' },
    { key: 'privateControls', label: 'Controles internos privados UNO', desc: 'Tareas ocultas de auditoría interna' },
    { key: 'dataSync', label: 'Estado de archivos y dudas (O1–O5)', desc: 'Validación SharePoint y diccionario de datos' }
  ],
  client: [
    { key: 'myDeadlines', label: 'Mis plazos y reuniones', desc: 'Aviso 48h antes de cada entrega o sesión acordada' },
    { key: 'weeklyReminder', label: 'Recordatorio reporte semanal', desc: 'Aviso viernes si falta enviar estado' },
    { key: 'incidentUpdates', label: 'Estado de incidencias graves', desc: 'Aviso cuando UNO revise o cierre un bloqueo' },
    { key: 'unoProgress', label: 'Avances técnicos del equipo UNO', desc: 'Resumen de tareas completadas por UNO' }
  ]
};

// Cambio de Rol en la barra superior
function switchRole(role) {
  state.currentRole = role;
  const viewUno = document.getElementById('view-uno');
  const viewClient = document.getElementById('view-client');
  const btnUno = document.getElementById('tab-btn-uno');
  const btnClient = document.getElementById('tab-btn-client');

  if (role === 'uno') {
    viewUno.classList.remove('hidden');
    viewClient.classList.add('hidden');
    btnUno.className = 'flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 bg-[#2563eb] text-white shadow-sm cursor-pointer';
    btnClient.className = 'flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 text-slate-300 hover:text-white cursor-pointer';
  } else {
    viewClient.classList.remove('hidden');
    viewUno.classList.add('hidden');
    btnClient.className = 'flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 bg-[#2563eb] text-white shadow-sm cursor-pointer';
    btnUno.className = 'flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 text-slate-300 hover:text-white cursor-pointer';
  }
  renderAll();
}

// =====================================================================
// AGENDAS PLEGABLES Y SUB-PESTAÑAS (UNO Y CLIENTE)
// =====================================================================
function toggleMasterAgenda() {
  state.isMasterAgendaOpen = !state.isMasterAgendaOpen;
  const content = document.getElementById('master-agenda-collapsible');
  const label = document.getElementById('master-agenda-toggle-label');
  const chevron = document.getElementById('master-agenda-chevron');

  if (state.isMasterAgendaOpen) {
    content.classList.remove('hidden');
    label.textContent = 'Ocultar agenda completa';
    chevron.classList.add('rotate-180');
  } else {
    content.classList.add('hidden');
    label.textContent = 'Desplegar agenda completa';
    chevron.classList.remove('rotate-180');
  }
}

function switchAgendaSubtab(subtab) {
  state.agendaSubtab = subtab;
  const btnMilestones = document.getElementById('agenda-subtab-milestones');
  const btnHistory = document.getElementById('agenda-subtab-history');
  const panelMilestones = document.getElementById('agenda-milestones-panel');
  const panelHistory = document.getElementById('agenda-history-panel');

  if (subtab === 'milestones') {
    panelMilestones.classList.remove('hidden');
    panelHistory.classList.add('hidden');
    btnMilestones.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-[#0f172a] shadow-xs transition cursor-pointer';
    btnHistory.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#0f172a] transition cursor-pointer flex items-center gap-1.5';
  } else {
    panelHistory.classList.remove('hidden');
    panelMilestones.classList.add('hidden');
    btnHistory.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-[#0f172a] shadow-xs transition cursor-pointer flex items-center gap-1.5';
    btnMilestones.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#0f172a] transition cursor-pointer';
  }
}

function toggleClientFullAgenda() {
  state.isClientAgendaOpen = !state.isClientAgendaOpen;
  const content = document.getElementById('client-agenda-collapsible');
  const label = document.getElementById('client-agenda-toggle-label');
  const chevron = document.getElementById('client-agenda-chevron');

  if (state.isClientAgendaOpen) {
    content.classList.remove('hidden');
    label.textContent = 'Ocultar mi agenda completa';
    chevron.classList.add('rotate-180');
  } else {
    content.classList.add('hidden');
    label.textContent = 'Desplegar mi agenda completa';
    chevron.classList.remove('rotate-180');
  }
}

function switchClientAgendaSubtab(subtab) {
  state.clientAgendaSubtab = subtab;
  const btnMilestones = document.getElementById('client-agenda-subtab-milestones');
  const btnHistory = document.getElementById('client-agenda-subtab-history');
  const panelMilestones = document.getElementById('client-agenda-milestones-panel');
  const panelHistory = document.getElementById('client-agenda-history-panel');

  if (subtab === 'milestones') {
    panelMilestones.classList.remove('hidden');
    panelHistory.classList.add('hidden');
    btnMilestones.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-[#0f172a] shadow-xs transition cursor-pointer';
    btnHistory.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#0f172a] transition cursor-pointer flex items-center gap-1.5';
  } else {
    panelHistory.classList.remove('hidden');
    panelMilestones.classList.add('hidden');
    btnHistory.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-[#0f172a] shadow-xs transition cursor-pointer flex items-center gap-1.5';
    btnMilestones.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#0f172a] transition cursor-pointer';
  }
}

// =====================================================================
// NAVEGACIÓN DETALLADA DENTRO DEL PANEL AGENDA RESUMEN (UNO Y CLIENTE)
// =====================================================================
function openSummaryDetail(topicKey) {
  state.activeSummaryDetailTopic = topicKey;
  renderSummaryPanels();
}

function focusSummaryDetail(topicKey) {
  state.summaryPrefs.uno.topics[topicKey] = true;
  state.activeSummaryDetailTopic = topicKey;
  savePersistedData();
  renderSummaryPanels();
  const previewEl = document.getElementById('uno-summary-preview');
  if (previewEl) {
    previewEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function closeSummaryDetail() {
  state.activeSummaryDetailTopic = null;
  renderSummaryPanels();
}

function openClientSummaryDetail(topicKey) {
  state.activeClientSummaryDetailTopic = topicKey;
  renderSummaryPanels();
}

function closeClientSummaryDetail() {
  state.activeClientSummaryDetailTopic = null;
  renderSummaryPanels();
}

function simulateDemoIncident() {
  const now = new Date();
  const timeStr = `Hoy, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const title = 'Bloqueo en exportación automática de clasificadora Celox M03';
  state.incidents.unshift({
    id: Date.now(),
    client: 'Planta Agroalimentaria Celox',
    title,
    impact: 'Crítico · Detiene flujo de datos',
    description:
      'Desde el cambio de turno de las 07:00 el sistema de planta no genera el fichero de defectos de M03 en SharePoint, impidiendo validar los criterios de calidad.',
    timestamp: timeStr,
    status: 'Activa'
  });
  logActivity('Planta Agroalimentaria Celox', 'Cliente', 'Incidencia grave', `Reportó bloqueo crítico: "${title}".`, 'rose');
  renderAll();
  showToast('Incidencia de ejemplo generada para demostración', 'danger');
}

function proposeMeetingForClient(clientName) {
  openMilestoneModal('meeting');
  const clientSelect = document.getElementById('mtg-client');
  if (clientSelect) clientSelect.value = clientName;
}

function sendWeeklyReminder(clientName) {
  logActivity(clientName, 'Equipo UNO', 'Recordatorio automático', 'Recordatorio semanal enviado por Teams y correo.', 'amber');
  renderAll();
  showToast(`Recordatorio automático enviado por Teams y correo a ${clientName}`, 'success');
}

// =====================================================================
// GESTIÓN DE MODAL DUAL (PLAZOS Y REUNIONES DESDE VISTA UNO)
// =====================================================================
function openMilestoneModal(defaultMode = 'milestone') {
  document.getElementById('modal-milestone').classList.remove('hidden');
  switchCreateModalMode(defaultMode);
}

function closeMilestoneModal() {
  document.getElementById('modal-milestone').classList.add('hidden');
}

function switchCreateModalMode(mode) {
  const formMilestone = document.getElementById('form-new-milestone');
  const formMeeting = document.getElementById('form-new-meeting');
  const btnMilestone = document.getElementById('mode-btn-milestone');
  const btnMeeting = document.getElementById('mode-btn-meeting');

  if (mode === 'milestone') {
    formMilestone.classList.remove('hidden');
    formMeeting.classList.add('hidden');
    btnMilestone.className = 'py-2 px-3 rounded-lg text-xs font-bold bg-white text-[#0f172a] shadow-xs transition cursor-pointer';
    btnMeeting.className = 'py-2 px-3 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#0f172a] transition cursor-pointer';
  } else {
    formMeeting.classList.remove('hidden');
    formMilestone.classList.add('hidden');
    btnMeeting.className = 'py-2 px-3 rounded-lg text-xs font-bold bg-white text-[#0f172a] shadow-xs transition cursor-pointer';
    btnMilestone.className = 'py-2 px-3 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#0f172a] transition cursor-pointer';
  }
}

function autofillNewMeetingExample() {
  document.getElementById('mtg-client').value = 'Planta Agroalimentaria Celox';
  document.getElementById('mtg-duration').value = '30 min · Videollamada Teams';
  document.getElementById('mtg-title').value = 'Validación de reglas de calidad y carriles Celox (M03/M04)';
  document.getElementById('mtg-context').value = 'Revisaremos los criterios de sarna plateada y golpe en las clasificadoras M03 y M04 antes de activar el cuadro de mando.';
  document.getElementById('mtg-agenda').value = 'Confirmar umbrales de tolerancia; Validar corte de las 07:00 h; Cerrar dudas del diccionario (O3)';
  document.getElementById('mtg-slot-1').value = 'Jueves 3 Dic · 10:00 h';
  document.getElementById('mtg-slot-2').value = 'Viernes 4 Dic · 12:30 h';
  document.getElementById('mtg-slot-3').value = 'Lunes 7 Dic · 09:30 h';
}

function saveNewMeeting(event) {
  event.preventDefault();
  const client = document.getElementById('mtg-client').value;
  const duration = document.getElementById('mtg-duration').value.trim();
  const title = document.getElementById('mtg-title').value.trim();
  const context = document.getElementById('mtg-context').value.trim();
  const agendaRaw = document.getElementById('mtg-agenda').value.trim();
  const agendaPoints = agendaRaw.split(';').map(s => s.trim()).filter(Boolean);

  const slots = [
    document.getElementById('mtg-slot-1').value.trim(),
    document.getElementById('mtg-slot-2').value.trim(),
    document.getElementById('mtg-slot-3').value.trim()
  ].filter(Boolean);

  state.meetings.push({
    id: Date.now(),
    client,
    title,
    duration,
    context,
    agendaPoints: agendaPoints.length > 0 ? agendaPoints : ['Revisión general de avance y resolución de dudas.'],
    attendeesHint: 'Recomendado: Responsable de Calidad + Técnico de Planta',
    slots,
    status: 'pending',
    selectedSlot: null,
    clientNote: '',
    unoNote: '',
    minutesSummary: '',
    completedAt: null
  });

  logActivity(client, 'Equipo UNO', 'Reunión propuesta', `Propuso sesión "${title}" (${slots.length} franjas disponibles).`, 'blue');

  document.getElementById('mtg-title').value = '';
  document.getElementById('mtg-context').value = '';
  document.getElementById('mtg-agenda').value = '';
  document.getElementById('mtg-slot-1').value = '';
  document.getElementById('mtg-slot-2').value = '';
  document.getElementById('mtg-slot-3').value = '';

  closeMilestoneModal();
  renderAll();
  showToast(`Propuesta de reunión enviada a ${client} con ${slots.length} franjas disponibles`, 'success');
}

// =====================================================================
// NEGOCIACIÓN BIDIRECCIONAL DE REUNIONES + ACTA Y ARCHIVADO EN 5 S
// =====================================================================
function toggleClientRequestMeetingForm() {
  state.showClientRequestMeetingForm = !state.showClientRequestMeetingForm;
  renderClientView();
}

function autofillClientMeetingRequest() {
  const titleEl = document.getElementById('req-mtg-title');
  const contextEl = document.getElementById('req-mtg-context');
  const slotEl = document.getElementById('req-mtg-slot');
  if (titleEl) titleEl.value = 'Validación de carriles Celox M03 y M04';
  if (contextEl) contextEl.value = 'Queremos revisar con vosotros los descartes por sarna plateada y el corte de turno de las 07:00 h.';
  if (slotEl) slotEl.value = 'Jueves 3 Dic · 10:30 h';
}

function submitClientMeetingRequest(event) {
  event.preventDefault();
  const title = document.getElementById('req-mtg-title').value.trim();
  const context = document.getElementById('req-mtg-context').value.trim();
  const slot = document.getElementById('req-mtg-slot').value.trim();
  if (!title || !slot) return;

  state.meetings.push({
    id: Date.now(),
    client: 'Planta Agroalimentaria Celox',
    title,
    duration: '30 min · Videollamada Teams',
    context: context || 'Sesión solicitada por Planta Agroalimentaria Celox.',
    agendaPoints: [
      'Revisar el punto planteado por Planta Celox.',
      'Acordar siguientes pasos y responsables.'
    ],
    attendeesHint: 'Asistentes: Equipo Planta Celox + Consultor UNO',
    slots: [slot],
    status: 'counter_proposed',
    selectedSlot: slot,
    clientNote: context,
    unoNote: '',
    minutesSummary: '',
    completedAt: null
  });

  logActivity('Planta Agroalimentaria Celox', 'Cliente', 'Reunión solicitada', `Solicitó sesión "${title}" proponiendo el ${slot}.`, 'blue');

  state.showClientRequestMeetingForm = false;
  renderAll();
  showToast(`Solicitud de reunión enviada a UNO para el ${slot}`, 'success');
}

function selectMeetingSlot(meetingId, slotIndex) {
  const mtg = state.meetings.find(m => m.id === meetingId);
  if (!mtg) return;
  const chosenSlot = mtg.slots[slotIndex];
  if (!chosenSlot) return;

  mtg.status = 'confirmed';
  mtg.selectedSlot = chosenSlot;
  mtg.clientNote = '';
  state.activeClientCounterId = null;

  logActivity(mtg.client, 'Cliente', 'Reunión confirmada', `Confirmó horario ${chosenSlot} para "${mtg.title}".`, 'emerald');
  renderAll();
  showToast(`Reunión confirmada para el ${chosenSlot} y sincronizada con UNO`, 'success');
}

function toggleCounterProposalForm(meetingId) {
  state.activeClientCounterId = state.activeClientCounterId === meetingId ? null : meetingId;
  renderClientView();
}

function autofillCounterProposal(meetingId) {
  const dateInput = document.getElementById(`custom-meeting-date-${meetingId}`);
  const noteInput = document.getElementById(`custom-meeting-note-${meetingId}`);
  if (dateInput) dateInput.value = 'Miércoles 9 Dic · 11:00 h';
  if (noteInput) noteInput.value = 'Ese día estará también el responsable de turno de noche para revisar el corte de las 07:00 h.';
}

function submitCounterProposal(event, meetingId) {
  event.preventDefault();
  const mtg = state.meetings.find(m => m.id === meetingId);
  if (!mtg) return;

  const customDate = document.getElementById(`custom-meeting-date-${meetingId}`).value.trim();
  const customNote = document.getElementById(`custom-meeting-note-${meetingId}`).value.trim();
  if (!customDate) return;

  mtg.status = 'counter_proposed';
  mtg.selectedSlot = customDate;
  mtg.clientNote = customNote;
  state.activeClientCounterId = null;

  logActivity(mtg.client, 'Cliente', 'Cambio de fecha', `Propuso fecha alternativa (${customDate}) para "${mtg.title}".`, 'amber');
  renderAll();
  showToast(`Nueva disponibilidad enviada a UNO: ${customDate}`, 'info');
}

function acceptClientCounterProposal(meetingId) {
  const mtg = state.meetings.find(m => m.id === meetingId);
  if (!mtg) return;

  mtg.status = 'confirmed';
  mtg.unoNote = '';
  state.activeUnoRescheduleId = null;

  logActivity(mtg.client, 'Equipo UNO', 'Reunión confirmada', `Aceptó la fecha propuesta por cliente (${mtg.selectedSlot}).`, 'emerald');
  renderAll();
  showToast(`Fecha propuesta por ${mtg.client} confirmada (${mtg.selectedSlot})`, 'success');
}

function toggleUnoRescheduleForm(meetingId) {
  state.activeUnoRescheduleId = state.activeUnoRescheduleId === meetingId ? null : meetingId;
  renderUnoMeetingCard();
}

function autofillUnoReschedule(meetingId) {
  const s1 = document.getElementById(`uno-reslot-1-${meetingId}`);
  const s2 = document.getElementById(`uno-reslot-2-${meetingId}`);
  const note = document.getElementById(`uno-renote-${meetingId}`);
  if (s1) s1.value = 'Jueves 10 Dic · 11:30 h';
  if (s2) s2.value = 'Viernes 11 Dic · 10:00 h';
  if (note) note.value = 'El miércoles 9 tenemos cierre en otra planta; os proponemos estas dos alternativas.';
}

function submitUnoNewSlots(event, meetingId) {
  event.preventDefault();
  const mtg = state.meetings.find(m => m.id === meetingId);
  if (!mtg) return;

  const s1 = document.getElementById(`uno-reslot-1-${meetingId}`).value.trim();
  const s2 = document.getElementById(`uno-reslot-2-${meetingId}`).value.trim();
  const note = document.getElementById(`uno-renote-${meetingId}`).value.trim();

  const newSlots = [s1, s2].filter(Boolean);
  if (newSlots.length === 0) return;

  mtg.slots = newSlots;
  mtg.status = 'pending';
  mtg.selectedSlot = null;
  mtg.unoNote = note || 'Hemos actualizado nuestras franjas disponibles para esta sesión.';
  state.activeUnoRescheduleId = null;

  logActivity(mtg.client, 'Equipo UNO', 'Reprogramación', `Envió nuevas franjas (${newSlots.join(' / ')}) para "${mtg.title}".`, 'amber');
  renderAll();
  showToast(`Nuevas fechas enviadas a ${mtg.client} para su confirmación`, 'info');
}

// Marcar reunión como realizada, guardar acta y retirarla a los 5 segundos
function toggleMeetingMinutesForm(meetingId) {
  state.activeMeetingMinutesId = state.activeMeetingMinutesId === meetingId ? null : meetingId;
  renderUnoMeetingCard();
  renderClientView();
}

function autofillMeetingMinutes(prefix, meetingId) {
  const input = document.getElementById(`${prefix}-minutes-${meetingId}`);
  if (input) {
    input.value =
      '1. Validados umbrales de sarna plateada y golpe en M03/M04. 2. Corte de turno fijado a las 07:00 h. 3. Reglas guardadas en el diccionario de UNO (O3/O4).';
  }
}

function archiveCompletedMeeting(meetingId) {
  const idx = state.meetings.findIndex(m => m.id === meetingId);
  if (idx === -1) return;
  state.meetings.splice(idx, 1);
  savePersistedData();
  renderAll();
}

function submitMeetingMinutes(event, prefix, meetingId) {
  event.preventDefault();
  const mtg = state.meetings.find(m => m.id === meetingId);
  if (!mtg) return;

  const input = document.getElementById(`${prefix}-minutes-${meetingId}`);
  const summaryText = input ? input.value.trim() : '';
  if (!summaryText) return;

  const now = new Date();
  const timeStr = `Hoy, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  mtg.status = 'completed';
  mtg.minutesSummary = summaryText;
  mtg.completedAt = timeStr;
  state.activeMeetingMinutesId = null;

  const actor = state.currentRole === 'uno' ? 'Equipo UNO' : 'Cliente';
  logActivity(
    mtg.client,
    actor,
    'Reunión realizada',
    `Cerró sesión "${mtg.title}" y guardó acta de acuerdos: "${summaryText}".`,
    'emerald'
  );

  renderAll();
  showToast('Reunión realizada y acta guardada en el historial (se archivará en 5 s)', 'success');

  setTimeout(() => {
    archiveCompletedMeeting(meetingId);
  }, 5000);
}

// =====================================================================
// PREFERENCIAS DE RESÚMENES CONFIGURABLES
// =====================================================================
function toggleSummaryTopic(role, topicKey) {
  const currentVal = state.summaryPrefs[role].topics[topicKey];
  state.summaryPrefs[role].topics[topicKey] = !currentVal;
  if (role === 'uno' && !state.summaryPrefs.uno.topics[topicKey] && state.activeSummaryDetailTopic === topicKey) {
    state.activeSummaryDetailTopic = null;
  }
  if (role === 'client' && !state.summaryPrefs.client.topics[topicKey] && state.activeClientSummaryDetailTopic === topicKey) {
    state.activeClientSummaryDetailTopic = null;
  }
  savePersistedData();
  renderSummaryPanels();
}

function updateSummaryDelivery(role, field, value) {
  state.summaryPrefs[role][field] = value;
  savePersistedData();
  renderSummaryPanels();
}

function sendTestSummary(role) {
  const topics = state.summaryPrefs[role].topics;
  const activeCount = Object.values(topics).filter(Boolean).length;

  if (activeCount === 0) {
    showToast('Selecciona al menos un tipo de resumen antes de enviarlo', 'danger');
    return;
  }

  if (role === 'uno') {
    const channel = state.summaryPrefs.uno.channel;
    showToast(`Resumen enviado por "${channel}" con ${activeCount} bloques seleccionados`, 'success');
  } else {
    const now = new Date();
    state.clientTestSentAt = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    renderSummaryPanels();
    showToast(`Vista previa generada con ${activeCount} bloques activos para Planta Celox`, 'success');
  }
}

// =====================================================================
// FILTROS, HITOS, REPORTES E INCIDENCIAS
// =====================================================================
function setClientFilter(clientName) {
  state.clientFilter = clientName;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    if (btn.dataset.filter === clientName) {
      btn.className = 'filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0f172a] text-white transition cursor-pointer';
    } else {
      btn.className = 'filter-btn px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer';
    }
  });
  renderUnoMeetingCard();
  renderMasterAgenda();
}

function toggleMilestoneStatus(id) {
  const item = state.milestones.find(m => m.id === id);
  if (!item) return;
  item.status = item.status === 'Completado' ? 'Pendiente' : 'Completado';

  const actor = state.currentRole === 'uno' ? 'Equipo UNO' : 'Cliente';
  logActivity(
    item.client,
    actor,
    item.status === 'Completado' ? 'Hito completado' : 'Hito reabierto',
    `${item.status === 'Completado' ? 'Marcó como completado' : 'Reabrió'}: "${item.title}".`,
    item.status === 'Completado' ? 'emerald' : 'amber'
  );

  renderAll();
  showToast(
    item.status === 'Completado'
      ? `Hito marcado como completado: "${item.title}"`
      : `Hito reabierto como pendiente: "${item.title}"`,
    item.status === 'Completado' ? 'success' : 'info'
  );
}

function updateIncidentStatus(id, newStatus) {
  const inc = state.incidents.find(i => i.id === id);
  if (!inc) return;
  inc.status = newStatus;

  logActivity(
    inc.client,
    'Equipo UNO',
    'Incidencia actualizada',
    `Cambió estado de "${inc.title}" a "${newStatus}".`,
    newStatus === 'Resuelta' ? 'emerald' : 'amber'
  );

  renderAll();
  showToast(`Incidencia actualizada a "${newStatus}" (notificado a ${inc.client})`, 'info');
}

function submitWeeklyReport(event) {
  event.preventDefault();
  const statusInput = document.querySelector('input[name="weeklyStatus"]:checked');
  const commentInput = document.getElementById('weekly-comment');
  const selectedStatus = statusInput ? statusInput.value : 'Todo en plazo';
  const commentText = commentInput.value.trim();

  const now = new Date();
  const timeStr = `Hoy, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  state.weeklyReports['Planta Agroalimentaria Celox'] = {
    status: selectedStatus,
    comment: commentText,
    updatedAt: timeStr
  };

  logActivity(
    'Planta Agroalimentaria Celox',
    'Cliente',
    'Reporte semanal',
    `Envió reporte semanal: "${selectedStatus}" — "${commentText}".`,
    selectedStatus === 'Bloqueado' ? 'rose' : selectedStatus === 'Ligero retraso' ? 'amber' : 'emerald'
  );

  const confBox = document.getElementById('weekly-report-confirmation');
  const confDetail = document.getElementById('weekly-confirmation-detail');
  confBox.classList.remove('hidden');
  confDetail.textContent = `Estado enviado: "${selectedStatus}" (${timeStr}). Ya visible en el Panel Global de UNO.`;

  renderAll();
  showToast('Reporte semanal enviado y sincronizado con el equipo de UNO', 'success');
}

function autofillWeeklyComment() {
  document.getElementById('weekly-comment').value =
    'Exportaciones de SAP y báscula funcionando con normalidad. Dejamos lista la disponibilidad para revisar los umbrales de M03 y M04.';
}

function saveNewMilestone(event) {
  event.preventDefault();
  const client = document.getElementById('ms-client').value;
  const owner = document.getElementById('ms-owner').value;
  const title = document.getElementById('ms-title').value.trim();
  const phase = document.getElementById('ms-phase').value;
  const dueDate = document.getElementById('ms-date').value.trim();
  const isPrivate = document.querySelector('input[name="msVisibility"]:checked').value === 'private';
  const privateNote = document.getElementById('ms-private-note').value.trim() || 'Sin notas internas adicionales.';

  state.milestones.push({
    id: Date.now(),
    client,
    phase,
    title,
    dueDate,
    owner,
    status: 'Pendiente',
    isPrivate,
    privateNote
  });

  logActivity(
    client,
    'Equipo UNO',
    isPrivate ? 'Control privado UNO' : 'Nuevo plazo',
    isPrivate
      ? `Creó control interno privado: "${title}" (límite ${dueDate}).`
      : `Asignó nuevo plazo: "${title}" (límite ${dueDate}, resp. ${owner}).`,
    isPrivate ? 'amber' : 'blue'
  );

  document.getElementById('ms-title').value = '';
  document.getElementById('ms-private-note').value = '';
  closeMilestoneModal();
  renderAll();

  showToast(
    isPrivate
      ? `Control interno privado añadido para ${client} (oculto al cliente)`
      : `Nuevo plazo asignado a ${client} y sincronizado en su vista`,
    'success'
  );
}

// Modales: Incidencia Grave
function openIncidentModal() {
  document.getElementById('modal-incident').classList.remove('hidden');
}
function closeIncidentModal() {
  document.getElementById('modal-incident').classList.add('hidden');
}
function autofillIncidentExample() {
  document.getElementById('inc-title').value = 'Bloqueo en exportación automática de clasificadora Celox M03';
  document.getElementById('inc-impact').value = 'Crítico · Detiene flujo de datos';
  document.getElementById('inc-desc').value =
    'Desde el cambio de turno de las 07:00 el sistema de planta no genera el fichero de defectos de M03. Necesitamos revisión conjunta para no retrasar la validación.';
}
function submitGraveIncident(event) {
  event.preventDefault();
  const title = document.getElementById('inc-title').value.trim();
  const impact = document.getElementById('inc-impact').value;
  const description = document.getElementById('inc-desc').value.trim();

  const now = new Date();
  const timeStr = `Hoy, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  state.incidents.unshift({
    id: Date.now(),
    client: 'Planta Agroalimentaria Celox',
    title,
    impact,
    description,
    timestamp: timeStr,
    status: 'Activa'
  });

  logActivity('Planta Agroalimentaria Celox', 'Cliente', 'Incidencia grave', `Reportó incidencia (${impact}): "${title}".`, 'rose');

  document.getElementById('inc-title').value = '';
  document.getElementById('inc-desc').value = '';
  closeIncidentModal();
  renderAll();
  showToast('¡Alerta crítica enviada al equipo de UNO!', 'danger');
}

// =====================================================================
// FUNCIONES DE RENDERIZADO DE INTERFAZ
// =====================================================================
function renderAll() {
  renderKPIsAndAlerts();
  renderUnoMeetingCard();
  renderSummaryPanels();
  renderMasterAgenda();
  renderClientView();
}

function renderUnoMeetingCard() {
  const container = document.getElementById('uno-meeting-status-card');
  const visibleMeetings = state.clientFilter === 'Todos'
    ? state.meetings
    : state.meetings.filter(m => m.client === state.clientFilter);

  if (visibleMeetings.length === 0) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = visibleMeetings.map(m => {
    const isRescheduling = state.activeUnoRescheduleId === m.id;
    const isWritingMinutes = state.activeMeetingMinutesId === m.id;

    let cardBg = 'bg-white border-slate-200/90';
    let iconBg = 'bg-blue-50 text-[#2563eb]';
    let statusPill = '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">Esperando disponibilidad del cliente</span>';
    let headline = `Sesión propuesta a ${m.client}: <span class="font-medium text-slate-700">${m.title}</span>`;
    let subline = `Franjas enviadas con contexto: ${m.slots.join(' · ')}`;

    if (m.status === 'confirmed') {
      cardBg = 'bg-blue-50/70 border-blue-200';
      iconBg = 'bg-[#2563eb] text-white';
      statusPill = '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">✓ Reunión acordada</span>';
      headline = `${m.client} · ${m.selectedSlot}`;
      subline = `Tema: ${m.title}${m.clientNote ? ` · Nota cliente: "${m.clientNote}"` : ''}`;
    } else if (m.status === 'counter_proposed') {
      cardBg = 'bg-amber-50/90 border-amber-300';
      iconBg = 'bg-amber-500 text-white';
      statusPill = '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-200 text-amber-950">Nueva fecha propuesta por cliente</span>';
      headline = `${m.client} propone: ${m.selectedSlot}`;
      subline = m.clientNote ? `Motivo / contexto: "${m.clientNote}"` : `Sesión: ${m.title}`;
    } else if (m.status === 'completed') {
      cardBg = 'bg-emerald-50/70 border-emerald-200';
      iconBg = 'bg-emerald-600 text-white';
      statusPill = '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-200 text-emerald-950">✓ Realizada · Acta guardada</span>';
      headline = `${m.client} · ${m.title}`;
      subline = `Celebrada (${m.selectedSlot || m.completedAt}) · Acuerdos: "${m.minutesSummary}"`;
    }

    return `
      <div class="${cardBg} rounded-2xl border shadow-sm p-4 sm:px-5 transition-all fade-in">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="flex items-start sm:items-center gap-3">
            <div class="w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                ${statusPill}
                <span class="text-xs sm:text-sm font-bold text-[#0f172a]">${headline}</span>
              </div>
              <p class="text-xs text-slate-600 mt-0.5">${subline}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            ${m.status === 'completed' ? `
              <span class="text-[11px] font-semibold text-emerald-700 bg-white/80 border border-emerald-200 px-2.5 py-1 rounded-lg">
                Archivando en historial (5 s)...
              </span>
            ` : ''}

            ${m.status === 'counter_proposed' ? `
              <button onclick="acceptClientCounterProposal(${m.id})" class="px-3.5 py-2 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer">
                Confirmar fecha propuesta
              </button>
            ` : ''}

            ${m.status === 'confirmed' ? `
              <button onclick="toggleMeetingMinutesForm(${m.id})" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer">
                ${isWritingMinutes ? 'Cerrar acta' : '✓ Marcar realizada y guardar acta'}
              </button>
            ` : ''}

            ${m.status !== 'completed' ? `
              <button onclick="toggleUnoRescheduleForm(${m.id})" class="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold transition cursor-pointer">
                ${isRescheduling ? 'Cerrar' : 'Proponer otros días'}
              </button>
            ` : ''}
          </div>
        </div>

        ${isWritingMinutes ? `
          <form onsubmit="submitMeetingMinutes(event, 'uno', ${m.id})" class="mt-3.5 pt-3.5 border-t border-blue-200/80 space-y-2.5 fade-in">
            <div class="flex items-center justify-between">
              <label class="text-xs font-bold text-[#0f172a]">Resumen de acuerdos y decisiones tomadas (O4)</label>
              <button type="button" onclick="autofillMeetingMinutes('uno', ${m.id})" class="text-[11px] font-semibold text-[#2563eb] hover:underline cursor-pointer">
                Autocompletar ejemplo
              </button>
            </div>
            <textarea
              id="uno-minutes-${m.id}"
              rows="2"
              required
              placeholder="Ej.: Validados umbrales de M03/M04, corte diario a las 07:00 h y reglas guardadas en diccionario UNO..."
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
            ></textarea>
            <div class="flex justify-end">
              <button type="submit" class="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
                Guardar acta y cerrar reunión
              </button>
            </div>
          </form>
        ` : ''}

        ${isRescheduling ? `
          <form onsubmit="submitUnoNewSlots(event, ${m.id})" class="mt-3.5 pt-3.5 border-t border-slate-200/80 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end fade-in">
            <div class="md:col-span-3">
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Nueva opción 1</label>
              <input id="uno-reslot-1-${m.id}" type="text" required placeholder="Ej.: Jue 10 Dic · 11:30 h" class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs" />
            </div>
            <div class="md:col-span-3">
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Nueva opción 2</label>
              <input id="uno-reslot-2-${m.id}" type="text" placeholder="Ej.: Vie 11 Dic · 10:00 h" class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs" />
            </div>
            <div class="md:col-span-4">
              <div class="flex items-center justify-between mb-1">
                <label class="block text-[11px] font-bold text-slate-700">Motivo / nota para el cliente</label>
                <button type="button" onclick="autofillUnoReschedule(${m.id})" class="text-[11px] font-semibold text-[#2563eb] hover:underline cursor-pointer">Ejemplo</button>
              </div>
              <input id="uno-renote-${m.id}" type="text" placeholder="Ej.: El miércoles tenemos otro despliegue..." class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs" />
            </div>
            <div class="md:col-span-2">
              <button type="submit" class="w-full py-1.5 px-3 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold cursor-pointer">
                Enviar fechas
              </button>
            </div>
          </form>
        ` : ''}
      </div>
    `;
  }).join('');
}

function renderSummaryPanels() {
  // 1. Vista Equipo UNO
  const unoTogglesEl = document.getElementById('uno-summary-toggles');
  const unoPrefs = state.summaryPrefs.uno;

  unoTogglesEl.innerHTML = SUMMARY_CATALOG.uno.map(item => {
    const checked = unoPrefs.topics[item.key];
    return `
      <label class="flex items-start gap-2.5 p-2.5 rounded-xl border ${checked ? 'border-blue-200 bg-blue-50/50' : 'border-slate-200/80 bg-white'} hover:bg-slate-50 transition cursor-pointer">
        <input
          type="checkbox"
          ${checked ? 'checked' : ''}
          onchange="toggleSummaryTopic('uno', '${item.key}')"
          class="mt-0.5 rounded border-slate-300 text-[#2563eb] focus:ring-[#2563eb] cursor-pointer"
        />
        <div class="leading-tight">
          <span class="block text-xs font-bold text-[#0f172a]">${item.label}</span>
          <span class="block text-[11px] text-slate-500 mt-0.5">${item.desc}</span>
        </div>
      </label>
    `;
  }).join('');

  document.getElementById('uno-summary-meta').textContent = `${unoPrefs.frequency} · ${unoPrefs.channel}`;

  const unoHeaderLeft = document.getElementById('uno-summary-header-left');
  const unoPreviewEl = document.getElementById('uno-summary-preview');

  if (state.activeSummaryDetailTopic) {
    renderUnoSummaryDetail(state.activeSummaryDetailTopic, unoHeaderLeft, unoPreviewEl);
  } else {
    unoHeaderLeft.innerHTML = `
      <span class="w-2 h-2 rounded-full bg-[#2563eb]"></span>
      <h3 class="text-xs font-bold uppercase tracking-wider text-[#0f172a]">Vista previa de tu resumen activo (pulsa para ampliar)</h3>
    `;

    const blocks = [];

    if (unoPrefs.topics.incidents) {
      const activeIncs = state.incidents.filter(i => i.status !== 'Resuelta');
      blocks.push(`
        <div onclick="openSummaryDetail('incidents')" class="p-3.5 rounded-xl bg-white border ${activeIncs.length > 0 ? 'border-rose-300 bg-rose-50/30' : 'border-slate-200/90'} hover:border-[#2563eb] hover:shadow-xs transition cursor-pointer group">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-xs font-bold text-rose-700">🚨 Incidencias graves (${state.incidents.length} registradas · ${activeIncs.length} activas)</span>
            <span class="text-[11px] font-semibold text-[#2563eb] group-hover:translate-x-0.5 transition-transform">Ver detalle →</span>
          </div>
          <p class="text-xs text-slate-600">
            ${activeIncs.length > 0
              ? activeIncs.map(i => `<strong>${i.client}:</strong> ${i.title} (${i.status})`).join(' · ')
              : 'Sin bloqueos críticos activos. Pulsa aquí para ver el historial o simular una incidencia.'}
          </p>
        </div>
      `);
    }

    if (unoPrefs.topics.upcoming) {
      const pendingPublic = state.milestones.filter(m => !m.isPrivate && m.status !== 'Completado');
      blocks.push(`
        <div onclick="openSummaryDetail('upcoming')" class="p-3.5 rounded-xl bg-white border border-slate-200/90 hover:border-[#2563eb] hover:shadow-xs transition cursor-pointer group">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-xs font-bold text-[#2563eb]">⏰ Plazos próximos y pendientes (${pendingPublic.length})</span>
            <span class="text-[11px] font-semibold text-[#2563eb] group-hover:translate-x-0.5 transition-transform">Ver detalle →</span>
          </div>
          <ul class="text-xs text-slate-600 space-y-1 list-disc list-inside">
            ${pendingPublic.slice(0, 3).map(m => `<li><strong>${m.client}:</strong> ${m.title} <em>(${m.dueDate})</em></li>`).join('')}
          </ul>
        </div>
      `);
    }

    if (unoPrefs.topics.weeklyPulse) {
      const pendingWeekly = Object.entries(state.weeklyReports)
        .filter(([, r]) => r.status === 'Pendiente' || r.status === 'Ligero retraso')
        .map(([name, r]) => `${name} (${r.status})`);
      blocks.push(`
        <div onclick="openSummaryDetail('weeklyPulse')" class="p-3.5 rounded-xl bg-white border border-slate-200/90 hover:border-[#2563eb] hover:shadow-xs transition cursor-pointer group">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-xs font-bold text-amber-700">📋 Pulso semanal obligatorio (3 plantas)</span>
            <span class="text-[11px] font-semibold text-[#2563eb] group-hover:translate-x-0.5 transition-transform">Ver detalle →</span>
          </div>
          <p class="text-xs text-slate-600">
            ${pendingWeekly.length > 0
              ? `Atención requerida en: <strong>${pendingWeekly.join(' · ')}</strong>.`
              : 'Todos los clientes han reportado que avanzan en plazo esta semana.'}
          </p>
        </div>
      `);
    }

    if (unoPrefs.topics.privateControls) {
      const privates = state.milestones.filter(m => m.isPrivate);
      blocks.push(`
        <div onclick="openSummaryDetail('privateControls')" class="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 hover:border-[#2563eb] hover:shadow-xs transition cursor-pointer group">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-xs font-bold text-amber-900">🔒 Controles internos privados (${privates.length})</span>
            <span class="text-[11px] font-semibold text-[#2563eb] group-hover:translate-x-0.5 transition-transform">Ver detalle →</span>
          </div>
          <p class="text-xs text-amber-800">
            ${privates.map(p => `<strong>${p.client}:</strong> ${p.title} (${p.dueDate})`).join(' · ')}
          </p>
        </div>
      `);
    }

    if (unoPrefs.topics.dataSync) {
      blocks.push(`
        <div onclick="openSummaryDetail('dataSync')" class="p-3.5 rounded-xl bg-white border border-slate-200/90 hover:border-[#2563eb] hover:shadow-xs transition cursor-pointer group">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-xs font-bold text-emerald-700">📁 Ingesta SharePoint y Dudas RAG (O1–O5)</span>
            <span class="text-[11px] font-semibold text-[#2563eb] group-hover:translate-x-0.5 transition-transform">Ver detalle →</span>
          </div>
          <p class="text-xs text-slate-600">
            Carpetas SAP/Celox validadas al 100%. Quedan <strong>2 preguntas de interpretación</strong> pendientes de validar en Celox.
          </p>
        </div>
      `);
    }

    unoPreviewEl.innerHTML = blocks.length > 0
      ? blocks.join('')
      : `<div class="p-6 text-center text-xs text-slate-400">Marca al menos una casilla a la izquierda para previsualizar tu resumen personalizado.</div>`;
  }

  // 2. Vista Cliente (Planta Celox)
  const clientTogglesEl = document.getElementById('client-summary-toggles');
  const clientPrefs = state.summaryPrefs.client;

  clientTogglesEl.innerHTML = SUMMARY_CATALOG.client.map(item => {
    const checked = clientPrefs.topics[item.key];
    return `
      <label class="flex items-start gap-2.5 p-3 rounded-xl border ${checked ? 'border-blue-200 bg-blue-50/50' : 'border-slate-200 bg-white'} hover:bg-slate-50 transition cursor-pointer">
        <input
          type="checkbox"
          ${checked ? 'checked' : ''}
          onchange="toggleSummaryTopic('client', '${item.key}')"
          class="mt-0.5 rounded border-slate-300 text-[#2563eb] focus:ring-[#2563eb] cursor-pointer"
        />
        <div class="leading-tight">
          <span class="block text-xs font-bold text-[#0f172a]">${item.label}</span>
          <span class="block text-[11px] text-slate-500 mt-0.5">${item.desc}</span>
        </div>
      </label>
    `;
  }).join('');

  const clientPreviewEl = document.getElementById('client-summary-preview');
  const celoxPublic = state.milestones.filter(m => m.client === 'Planta Agroalimentaria Celox' && !m.isPrivate);
  const celoxWeekly = state.weeklyReports['Planta Agroalimentaria Celox'];
  const celoxIncidents = state.incidents.filter(i => i.client === 'Planta Agroalimentaria Celox');
  const celoxMeetings = state.meetings.filter(m => m.client === 'Planta Agroalimentaria Celox');

  if (state.activeClientSummaryDetailTopic) {
    renderClientSummaryDetail(state.activeClientSummaryDetailTopic, clientPreviewEl, {
      celoxPublic,
      celoxWeekly,
      celoxIncidents,
      celoxMeetings
    });
    return;
  }

  const clientBlocks = [];

  if (clientPrefs.topics.myDeadlines) {
    const myPending = celoxPublic.filter(item => item.owner === 'Cliente' && item.status !== 'Completado');
    const meetingsLine = celoxMeetings.length > 0
      ? celoxMeetings.map(m => {
          if (m.status === 'completed') return `Reunión realizada: <strong>${m.title}</strong> (archivando en historial)`;
          if (m.status === 'confirmed') return `Reunión acordada: <strong>${m.selectedSlot}</strong> (${m.title})`;
          if (m.status === 'counter_proposed') return `Propuesta enviada a UNO: <strong>${m.selectedSlot}</strong>`;
          return `Reunión pendiente de elegir fecha (${m.title})`;
        }).join(' · ')
      : 'Sin reuniones pendientes de confirmar.';

    clientBlocks.push(`
      <div onclick="openClientSummaryDetail('myDeadlines')" class="p-3 rounded-lg bg-white border border-slate-200/90 hover:border-[#2563eb] transition cursor-pointer group">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="text-xs font-bold text-[#2563eb]">⏰ Tus plazos y reuniones (${myPending.length} ${myPending.length === 1 ? 'entrega pendiente' : 'entregas pendientes'})</span>
          <span class="text-[11px] font-semibold text-[#2563eb] group-hover:translate-x-0.5 transition-transform">Ver detalle →</span>
        </div>
        <p class="text-xs text-slate-600 mb-1">${meetingsLine}</p>
        ${myPending.length > 0 ? `
          <ul class="text-xs text-slate-600 space-y-0.5 list-disc list-inside">
            ${myPending.map(item => `<li><strong>${item.title}</strong> · <em>${item.dueDate}</em></li>`).join('')}
          </ul>
        ` : `
          <p class="text-xs text-emerald-700 font-medium">✓ Todas tus entregas están completadas.</p>
        `}
      </div>
    `);
  }

  if (clientPrefs.topics.weeklyReminder) {
    const isSent = celoxWeekly.status !== 'Pendiente';
    clientBlocks.push(`
      <div onclick="openClientSummaryDetail('weeklyReminder')" class="p-3 rounded-lg bg-white border border-slate-200/90 hover:border-[#2563eb] transition cursor-pointer group">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="text-xs font-bold ${isSent ? 'text-emerald-700' : 'text-amber-700'}">📋 Recordatorio reporte semanal</span>
          <span class="text-[11px] font-semibold text-[#2563eb] group-hover:translate-x-0.5 transition-transform">Ver detalle →</span>
        </div>
        <p class="text-xs text-slate-600">
          ${isSent
            ? `✓ Ya enviado esta semana (<strong>${celoxWeekly.status}</strong> · ${celoxWeekly.updatedAt}).`
            : 'Aviso automático programado para el viernes: aún está <strong>pendiente</strong> tu reporte de 30 segundos.'}
        </p>
      </div>
    `);
  }

  if (clientPrefs.topics.incidentUpdates) {
    clientBlocks.push(`
      <div onclick="openClientSummaryDetail('incidentUpdates')" class="p-3 rounded-lg bg-white border border-slate-200/90 hover:border-[#2563eb] transition cursor-pointer group">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="text-xs font-bold text-rose-700">🚨 Estado de tus incidencias graves (${celoxIncidents.length})</span>
          <span class="text-[11px] font-semibold text-[#2563eb] group-hover:translate-x-0.5 transition-transform">Ver detalle →</span>
        </div>
        <p class="text-xs text-slate-600">
          ${celoxIncidents.length > 0
            ? celoxIncidents.map(i => `<strong>${i.title}:</strong> estado actual <em>${i.status}</em>`).join(' · ')
            : 'No hay incidencias graves abiertas en Planta Celox.'}
        </p>
      </div>
    `);
  }

  if (clientPrefs.topics.unoProgress) {
    const unoTasks = celoxPublic.filter(item => item.owner === 'Equipo UNO');
    clientBlocks.push(`
      <div onclick="openClientSummaryDetail('unoProgress')" class="p-3 rounded-lg bg-white border border-slate-200/90 hover:border-[#2563eb] transition cursor-pointer group">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="text-xs font-bold text-slate-800">⚙️ Avances técnicos del equipo UNO (${unoTasks.length})</span>
          <span class="text-[11px] font-semibold text-[#2563eb] group-hover:translate-x-0.5 transition-transform">Ver detalle →</span>
        </div>
        <p class="text-xs text-slate-600">
          ${unoTasks.length > 0
            ? unoTasks.map(t => `<strong>${t.title}</strong> (${t.status} · ${t.dueDate})`).join(' · ')
            : 'Sin tareas técnicas pendientes por parte de UNO.'}
        </p>
      </div>
    `);
  }

  const testBadge = state.clientTestSentAt
    ? `<span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-semibold">✉️ Correo de prueba enviado (${state.clientTestSentAt})</span>`
    : `<span class="text-[11px] text-slate-500">Pulsa un bloque para ampliar o marcar entregas</span>`;

  clientPreviewEl.innerHTML = clientBlocks.length > 0
    ? `
      <div class="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-200/80">
        <span class="text-xs font-bold text-[#0f172a]">Así recibirá Planta Celox su resumen (${clientBlocks.length} bloques):</span>
        ${testBadge}
      </div>
      <div class="space-y-2.5">${clientBlocks.join('')}</div>
    `
    : `<p class="text-slate-500 py-2">No tienes ningún resumen automático activo. Marca arriba los avisos que desees recibir.</p>`;
}

function renderClientSummaryDetail(topicKey, containerEl, data) {
  const titles = {
    myDeadlines: '⏰ Detalle de tus Plazos y Reuniones',
    weeklyReminder: '📋 Historial del Reporte Semanal Obligatorio',
    incidentUpdates: '🚨 Seguimiento de tus Incidencias Graves',
    unoProgress: '⚙️ Tareas Técnicas del Equipo UNO'
  };

  let bodyHtml = '';

  if (topicKey === 'myDeadlines') {
    const myTasks = data.celoxPublic.filter(m => m.owner === 'Cliente');
    bodyHtml = `
      <div class="space-y-2.5">
        <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Entregas asignadas a Planta Celox (${myTasks.length})</p>
        ${myTasks.map(t => `
          <div class="p-3 rounded-lg bg-white border border-slate-200 flex items-center justify-between gap-2">
            <div>
              <p class="font-bold text-[#0f172a]">${t.title}</p>
              <p class="text-[11px] text-slate-500">${t.phase} · Límite: ${t.dueDate}</p>
            </div>
            <button
              type="button"
              onclick="toggleMilestoneStatus(${t.id})"
              class="px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer shrink-0 ${
                t.status === 'Completado'
                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                  : 'bg-[#2563eb] hover:bg-[#1d4ed8] text-white'
              }"
            >
              ${t.status === 'Completado' ? '✓ Completado' : 'Marcar completado'}
            </button>
          </div>
        `).join('')}

        ${data.celoxMeetings.length > 0 ? `
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500 pt-1">Sesiones y reuniones (${data.celoxMeetings.length})</p>
          ${data.celoxMeetings.map(m => `
            <div class="p-3 rounded-lg bg-white border border-slate-200">
              <p class="font-bold text-[#0f172a]">${m.title}</p>
              <p class="text-[11px] text-slate-600 mt-0.5">
                Estado: <strong>${m.status === 'completed' ? 'Realizada (Acta guardada)' : m.status === 'confirmed' ? `Acordada (${m.selectedSlot})` : 'Pendiente confirmar horario'}</strong>
              </p>
              ${m.minutesSummary ? `<p class="text-[11px] text-emerald-800 mt-1">Acuerdos: "${m.minutesSummary}"</p>` : ''}
            </div>
          `).join('')}
        ` : ''}
      </div>
    `;
  } else if (topicKey === 'weeklyReminder') {
    bodyHtml = `
      <div class="p-3.5 rounded-lg bg-white border border-slate-200 space-y-1.5">
        <p class="font-bold text-[#0f172a]">Estado de esta semana: ${data.celoxWeekly.status}</p>
        <p class="text-slate-600">"${data.celoxWeekly.comment}"</p>
        <p class="text-[11px] text-slate-400">Última actualización: ${data.celoxWeekly.updatedAt}</p>
      </div>
    `;
  } else if (topicKey === 'incidentUpdates') {
    bodyHtml = data.celoxIncidents.length === 0
      ? `<div class="p-3.5 rounded-lg bg-white border border-slate-200 text-slate-600">No has reportado ninguna incidencia grave durante el despliegue.</div>`
      : data.celoxIncidents.map(inc => `
          <div class="p-3.5 rounded-lg bg-white border border-rose-200 space-y-1">
            <div class="flex items-center justify-between">
              <span class="font-bold text-rose-950">${inc.title}</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">${inc.status}</span>
            </div>
            <p class="text-slate-700">${inc.description}</p>
            <p class="text-[11px] text-slate-400">Reportada: ${inc.timestamp} · ${inc.impact}</p>
          </div>
        `).join('');
  } else if (topicKey === 'unoProgress') {
    const unoTasks = data.celoxPublic.filter(m => m.owner === 'Equipo UNO');
    bodyHtml = unoTasks.map(t => `
      <div class="p-3 rounded-lg bg-white border border-slate-200 flex items-center justify-between gap-2">
        <div>
          <p class="font-bold text-[#0f172a]">${t.title}</p>
          <p class="text-[11px] text-slate-500">${t.phase} · Previsto: ${t.dueDate}</p>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
          t.status === 'Completado' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
        }">${t.status}</span>
      </div>
    `).join('');
  }

  containerEl.innerHTML = `
    <div class="space-y-3 fade-in">
      <div class="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-200/80">
        <button
          type="button"
          onclick="closeClientSummaryDetail()"
          class="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-[#0f172a] border border-slate-300 text-xs font-bold cursor-pointer"
        >
          ← Volver al resumen
        </button>
        <span class="text-xs font-bold text-[#0f172a]">${titles[topicKey] || 'Detalle'}</span>
      </div>
      ${bodyHtml}
    </div>
  `;
}

function renderUnoSummaryDetail(topicKey, headerLeftEl, bodyEl) {
  const titles = {
    incidents: '🚨 Detalle de Incidencias Graves y Bloqueos',
    upcoming: '⏰ Todos los Plazos Próximos y Pendientes',
    weeklyPulse: '📋 Pulso Semanal Detallado por Cliente',
    privateControls: '🔒 Controles Internos Privados (Solo UNO)',
    dataSync: '📁 Estado de SharePoint y Dudas RAG (O1–O5)'
  };

  headerLeftEl.innerHTML = `
    <button
      type="button"
      onclick="closeSummaryDetail()"
      class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-[#0f172a] border border-slate-300 text-xs font-bold transition cursor-pointer"
    >
      ← Volver al resumen
    </button>
    <h3 class="text-xs sm:text-sm font-bold text-[#0f172a]">${titles[topicKey] || 'Detalle'}</h3>
  `;

  if (topicKey === 'incidents') {
    if (state.incidents.length === 0) {
      bodyEl.innerHTML = `
        <div class="p-5 rounded-xl bg-white border border-slate-200 text-center space-y-2.5 fade-in">
          <div class="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto font-bold">✓</div>
          <p class="text-xs sm:text-sm font-bold text-[#0f172a]">No hay incidencias graves registradas</p>
          <p class="text-xs text-slate-500 max-w-md mx-auto">
            Cuando un cliente reporte un bloqueo urgente desde su portal, aparecerá aquí con su contexto, impacto operativo y botones de resolución.
          </p>
          <button
            type="button"
            onclick="simulateDemoIncident()"
            class="mt-1 px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition cursor-pointer"
          >
            + Simular incidencia de ejemplo (Celox)
          </button>
        </div>
      `;
      return;
    }

    bodyEl.innerHTML = `
      <div class="space-y-3 fade-in">
        ${state.incidents.map(inc => {
          const isResolved = inc.status === 'Resuelta';
          const isReview = inc.status === 'En revisión';
          const statusBadge = isResolved
            ? '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">✓ Resuelta</span>'
            : isReview
              ? '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-200 text-amber-950">⏳ En revisión por UNO</span>'
              : '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-600 text-white">🚨 Activa · Urgente</span>';

          return `
            <div class="p-4 rounded-xl bg-white border ${isResolved ? 'border-slate-200' : 'border-rose-300'} shadow-xs space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  ${statusBadge}
                  <span class="text-xs font-extrabold text-[#0f172a]">${inc.client}</span>
                </div>
                <span class="text-[11px] text-slate-400">Reportada: ${inc.timestamp}</span>
              </div>

              <h4 class="text-sm font-bold text-[#0f172a]">${inc.title}</h4>

              <div class="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs">
                <p class="text-slate-700"><strong class="text-[#0f172a]">Qué ha ocurrido:</strong> ${inc.description}</p>
                <p class="text-rose-700"><strong>Impacto en el despliegue:</strong> ${inc.impact}</p>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onclick="proposeMeetingForClient('${inc.client}')"
                  class="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#2563eb] text-xs font-semibold transition cursor-pointer"
                >
                  🤝 Proponer reunión urgente
                </button>

                <div class="flex items-center gap-2">
                  ${!isResolved ? `
                    <button
                      type="button"
                      onclick="updateIncidentStatus(${inc.id}, 'En revisión')"
                      class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Marcar en revisión
                    </button>
                    <button
                      type="button"
                      onclick="updateIncidentStatus(${inc.id}, 'Resuelta')"
                      class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Marcar resuelta
                    </button>
                  ` : `
                    <span class="text-xs font-semibold text-emerald-700">Cerrada y notificada al cliente</span>
                  `}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    return;
  }

  if (topicKey === 'upcoming') {
    const pendingPublic = state.milestones.filter(m => !m.isPrivate && m.status !== 'Completado');
    bodyEl.innerHTML = `
      <div class="space-y-2.5 fade-in">
        ${pendingPublic.map(m => `
          <div class="p-3.5 rounded-xl bg-white border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-extrabold text-[#0f172a]">${m.client}</span>
                <span class="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">${m.phase}</span>
                <span class="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">Límite: ${m.dueDate}</span>
              </div>
              <p class="text-xs sm:text-sm font-bold text-slate-800">${m.title}</p>
              <p class="text-[11px] text-slate-500">Responsable: <strong>${m.owner}</strong> · 🔒 Nota interna: <em>${m.privateNote}</em></p>
            </div>
            <button
              type="button"
              onclick="toggleMilestoneStatus(${m.id})"
              class="px-3 py-1.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold shrink-0 transition cursor-pointer"
            >
              Marcar completado
            </button>
          </div>
        `).join('')}
      </div>
    `;
    return;
  }

  if (topicKey === 'weeklyPulse') {
    bodyEl.innerHTML = `
      <div class="space-y-2.5 fade-in">
        ${Object.entries(state.weeklyReports).map(([clientName, info]) => {
          const needsReminder = info.status === 'Pendiente' || info.status === 'Ligero retraso';
          let badgeClass = 'bg-emerald-100 text-emerald-800';
          if (info.status === 'Pendiente') badgeClass = 'bg-amber-100 text-amber-800';
          if (info.status === 'Ligero retraso') badgeClass = 'bg-amber-100 text-amber-900';
          if (info.status === 'Bloqueado') badgeClass = 'bg-rose-100 text-rose-800';

          return `
            <div class="p-3.5 rounded-xl bg-white border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="space-y-1">
                <div class="flex items-center gap-2">
                  <span class="text-xs sm:text-sm font-bold text-[#0f172a]">${clientName}</span>
                  <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ${badgeClass}">${info.status}</span>
                  <span class="text-[11px] text-slate-400">· ${info.updatedAt}</span>
                </div>
                <p class="text-xs text-slate-600">"${info.comment}"</p>
              </div>
              ${needsReminder ? `
                <button
                  type="button"
                  onclick="sendWeeklyReminder('${clientName}')"
                  class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shrink-0 transition cursor-pointer"
                >
                  Enviar recordatorio
                </button>
              ` : `
                <span class="text-xs font-semibold text-emerald-700 shrink-0">✓ Al día</span>
              `}
            </div>
          `;
        }).join('')}
      </div>
    `;
    return;
  }

  if (topicKey === 'privateControls') {
    const privates = state.milestones.filter(m => m.isPrivate);
    bodyEl.innerHTML = `
      <div class="space-y-2.5 fade-in">
        ${privates.map(p => `
          <div class="p-4 rounded-xl bg-amber-50/80 border border-amber-200 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-extrabold text-amber-950">🔒 ${p.client}</span>
              <span class="text-[11px] font-semibold text-amber-800">Fecha interna: ${p.dueDate}</span>
            </div>
            <p class="text-xs sm:text-sm font-bold text-[#0f172a]">${p.title}</p>
            <p class="text-xs text-amber-900">${p.privateNote}</p>
          </div>
        `).join('')}
      </div>
    `;
    return;
  }

  if (topicKey === 'dataSync') {
    bodyEl.innerHTML = `
      <div class="space-y-3 fade-in text-xs">
        <div class="p-3.5 rounded-xl bg-white border border-slate-200/90 space-y-1">
          <span class="font-bold text-emerald-700 block">✓ Ingesta automática en SharePoint (O1 y O2)</span>
          <p class="text-slate-600">Las carpetas <strong>SAP</strong> y <strong>Celox</strong> tienen validación de peso y columnas activa mediante Power Automate. Cero ficheros corruptos esta semana.</p>
        </div>
        <div class="p-3.5 rounded-xl bg-white border border-slate-200/90 space-y-1.5">
          <span class="font-bold text-[#2563eb] block">💬 2 dudas de interpretación abiertas en el RAG (O3 y O5)</span>
          <ul class="list-disc list-inside text-slate-600 space-y-1">
            <li><strong>Planta Celox:</strong> Confirmar si el código <code>MERMA_OPT_02</code> se descuenta del margen bruto diario.</li>
            <li><strong>Planta Celox:</strong> Definir criterio de corte de lotes que cruzan las 07:00 h entre turno noche y mañana.</li>
          </ul>
        </div>
      </div>
    `;
  }
}

function renderKPIsAndAlerts() {
  const totalMs = state.milestones.length;
  const completedMs = state.milestones.filter(m => m.status === 'Completado').length;
  const onTimePct = Math.min(100, Math.round(78 + (completedMs / Math.max(1, totalMs)) * 22));
  document.getElementById('kpi-on-time').textContent = `${onTimePct}%`;

  const reportsArr = Object.values(state.weeklyReports);
  const receivedCount = reportsArr.filter(r => r.status !== 'Pendiente').length;
  document.getElementById('kpi-weekly-reports').textContent = `${receivedCount}/${reportsArr.length}`;
  const weeklyBadge = document.getElementById('kpi-weekly-badge');
  if (receivedCount === reportsArr.length) {
    weeklyBadge.textContent = '100% recibidos';
    weeklyBadge.className = 'text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full';
  } else {
    const pending = reportsArr.length - receivedCount;
    weeklyBadge.textContent = `${pending} pendiente`;
    weeklyBadge.className = 'text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full';
  }

  const activeIncidents = state.incidents.filter(i => i.status !== 'Resuelta');
  const countEl = document.getElementById('kpi-incidents-count');
  const labelEl = document.getElementById('kpi-incidents-label');
  const cardEl = document.getElementById('kpi-incidents-card');
  const iconEl = document.getElementById('kpi-incidents-icon');
  const navBadge = document.getElementById('nav-incident-badge');

  cardEl.onclick = () => focusSummaryDetail('incidents');
  countEl.textContent = activeIncidents.length;

  if (activeIncidents.length > 0) {
    cardEl.className = 'bg-rose-50/70 rounded-2xl p-5 border-2 border-rose-400 shadow-sm transition-colors duration-300 cursor-pointer hover:bg-rose-50';
    iconEl.className = 'w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center';
    labelEl.textContent = activeIncidents.length === 1 ? '1 bloqueo urgente' : `${activeIncidents.length} bloqueos urgentes`;
    labelEl.className = 'text-xs font-bold text-rose-700';
    navBadge.textContent = activeIncidents.length;
    navBadge.classList.remove('hidden');
  } else {
    cardEl.className = 'bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm transition-colors duration-300 cursor-pointer hover:border-slate-300';
    iconEl.className = 'w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center';
    labelEl.textContent = 'Sin bloqueos activos';
    labelEl.className = 'text-xs font-medium text-emerald-600';
    navBadge.classList.add('hidden');
  }

  const bannerContainer = document.getElementById('urgent-alerts-container');
  if (activeIncidents.length === 0) {
    bannerContainer.innerHTML = `
      <div class="bg-emerald-50/80 border border-emerald-200/90 rounded-2xl px-5 py-3.5 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <span class="relative flex h-2.5 w-2.5 text-emerald-500 pulse-dot">
            <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <p class="text-xs sm:text-sm font-medium text-emerald-900">
            <strong>Estado operativo normal:</strong> Ningún cliente tiene incidencias graves activas.
          </p>
        </div>
        <span class="hidden sm:inline text-xs text-emerald-700 font-medium">Monitorización activa</span>
      </div>
    `;
  } else {
    const clientsAffected = [...new Set(activeIncidents.map(i => i.client))].join(', ');
    bannerContainer.innerHTML = `
      <div
        onclick="focusSummaryDetail('incidents')"
        class="bg-rose-50 border border-rose-400 hover:bg-rose-100/70 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 transition cursor-pointer shadow-xs"
      >
        <div class="flex items-center gap-3">
          <span class="relative flex h-2.5 w-2.5 text-rose-600 pulse-dot">
            <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600"></span>
          </span>
          <p class="text-xs sm:text-sm font-medium text-rose-950">
            <strong>🚨 ${activeIncidents.length === 1 ? '1 incidencia crítica activa' : `${activeIncidents.length} incidencias críticas activas`}</strong> en <strong>${clientsAffected}</strong>.
          </p>
        </div>
        <span class="text-xs font-bold text-rose-700 hover:underline">
          Ver ficha completa en el resumen ↓
        </span>
      </div>
    `;
  }
}

function renderMasterAgenda() {
  const totalCount = state.milestones.length;
  const privateCount = state.milestones.filter(m => m.isPrivate).length;
  const filteredLogs = state.clientFilter === 'Todos'
    ? state.activityLog
    : state.activityLog.filter(l => l.client === state.clientFilter);

  const summaryBadge = document.getElementById('master-agenda-summary-badge');
  if (summaryBadge) {
    summaryBadge.textContent = `${totalCount} hitos · ${privateCount} ${privateCount === 1 ? 'control privado' : 'controles privados'} · ${state.activityLog.length} movimientos`;
  }

  const historyPill = document.getElementById('agenda-history-count-pill');
  if (historyPill) {
    historyPill.textContent = filteredLogs.length;
  }

  const tbody = document.getElementById('master-agenda-tbody');
  const filtered = state.clientFilter === 'Todos'
    ? state.milestones
    : state.milestones.filter(m => m.client === state.clientFilter);

  tbody.innerHTML = filtered.map(item => {
    const weeklyInfo = state.weeklyReports[item.client];
    let statusBadge = '';
    if (item.status === 'Completado') {
      statusBadge = '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">✓ Completado</span>';
    } else if (item.status === 'Pendiente') {
      statusBadge = '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">● Pendiente</span>';
    } else {
      statusBadge = '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">◷ Próximo</span>';
    }

    const ownerBadge = item.owner === 'Cliente'
      ? '<span class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">Cliente</span>'
      : '<span class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">Equipo UNO</span>';

    return `
      <tr class="hover:bg-slate-50/80 transition">
        <td data-label="Cliente y Fase" class="py-3.5 px-4 align-top">
          <div class="font-bold text-[#0f172a] text-xs sm:text-sm">${item.client}</div>
          <div class="text-xs text-slate-500 mt-0.5">${item.phase}</div>
          <div class="mt-1.5">
            <span class="inline-block text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
              Reporte semanal: <strong>${weeklyInfo ? weeklyInfo.status : 'N/A'}</strong>
            </span>
          </div>
        </td>
        <td data-label="Hito / Plazo" class="py-3.5 px-4 align-top">
          <div class="font-medium text-slate-800 text-xs sm:text-sm">${item.title}</div>
          ${item.isPrivate ? `
            <span class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 text-amber-900 border border-amber-200">
              🔒 Oculto al cliente
            </span>
          ` : `
            <span class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 text-blue-700">
              Visible en agenda cliente
            </span>
          `}
        </td>
        <td data-label="Fecha Límite" class="py-3.5 px-4 align-top whitespace-nowrap text-xs font-semibold text-slate-700">
          ${item.dueDate}
        </td>
        <td data-label="Responsable" class="py-3.5 px-4 align-top whitespace-nowrap">
          ${ownerBadge}
        </td>
        <td data-label="Estado Hito" class="py-3.5 px-4 align-top whitespace-nowrap">
          <button onclick="toggleMilestoneStatus(${item.id})" title="Haz clic para cambiar estado" class="cursor-pointer hover:opacity-80 transition">
            ${statusBadge}
          </button>
        </td>
        <td data-label="Control Interno Privado (Solo UNO)" class="py-3.5 px-4 align-top bg-slate-50/90 border-l border-slate-200/70">
          <div class="flex items-start gap-2 text-xs text-slate-700">
            <svg class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span>${item.privateNote}</span>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  const historyContainer = document.getElementById('agenda-history-panel');
  if (historyContainer) {
    const colorMap = {
      blue: 'bg-blue-100 text-[#2563eb]',
      emerald: 'bg-emerald-100 text-emerald-800',
      amber: 'bg-amber-100 text-amber-900',
      rose: 'bg-rose-100 text-rose-800'
    };

    historyContainer.innerHTML = filteredLogs.length === 0
      ? `<div class="p-6 text-center text-xs text-slate-500">No hay movimientos registrados para este filtro.</div>`
      : filteredLogs.map(log => `
        <div class="p-3.5 rounded-xl bg-white border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2 fade-in">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2 py-0.5 rounded-md text-[11px] font-bold ${colorMap[log.badgeColor] || colorMap.blue}">
                ${log.category}
              </span>
              <span class="text-xs font-bold text-[#0f172a]">${log.client}</span>
              <span class="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">Por: ${log.actor}</span>
            </div>
            <p class="text-xs text-slate-700">${log.description}</p>
          </div>
          <span class="text-[11px] font-medium text-slate-400 shrink-0">${log.timestamp}</span>
        </div>
      `).join('');
  }
}

function renderClientView() {
  const celoxPublicMilestones = state.milestones.filter(
    m => m.client === 'Planta Agroalimentaria Celox' && !m.isPrivate
  );

  // 1. Progreso e Indicador Visual de las 4 Fases
  const completedCount = celoxPublicMilestones.filter(m => m.status === 'Completado').length;
  const totalCount = celoxPublicMilestones.length;
  const progressPct = Math.round(35 + (completedCount / Math.max(1, totalCount)) * 65);

  document.getElementById('client-progress-text').textContent = `${progressPct}%`;
  document.getElementById('client-progress-bar').style.width = `${progressPct}%`;

  const PHASES_DEF = [
    { full: '1. Ingesta de datos', short: '1. Ingesta' },
    { full: '2. Interpretación y reglas', short: '2. Reglas' },
    { full: '3. Cuadros de mando', short: '3. Paneles' },
    { full: '4. Entrega y cierre', short: '4. Cierre' }
  ];

  let activePhaseLabel = '4. Entrega y cierre';
  let foundCurrent = false;

  const phasesHtml = PHASES_DEF.map(p => {
    const phaseTasks = celoxPublicMilestones.filter(m => m.phase === p.full);
    const allDone = phaseTasks.length > 0 && phaseTasks.every(m => m.status === 'Completado');

    if (allDone) {
      return `
        <div class="px-2 py-1.5 rounded-lg bg-emerald-100/90 border border-emerald-200 text-emerald-900 text-[11px] font-bold text-center truncate" title="${p.full} (Completada)">
          ✓ ${p.short}
        </div>
      `;
    } else if (!foundCurrent) {
      foundCurrent = true;
      activePhaseLabel = p.full;
      return `
        <div class="px-2 py-1.5 rounded-lg bg-blue-100 border border-blue-300 text-[#1d4ed8] text-[11px] font-bold text-center truncate shadow-2xs" title="${p.full} (En curso)">
          ● ${p.short}
        </div>
      `;
    } else {
      return `
        <div class="px-2 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-400 text-[11px] font-medium text-center truncate" title="${p.full} (Pendiente)">
          ○ ${p.short}
        </div>
      `;
    }
  }).join('');

  const phasesContainer = document.getElementById('client-progress-phases');
  if (phasesContainer) phasesContainer.innerHTML = phasesHtml;

  const captionEl = document.getElementById('client-progress-caption');
  if (captionEl) captionEl.textContent = `Fase actual en curso: ${activePhaseLabel}`;

  // Estado reporte semanal
  const celoxWeekly = state.weeklyReports['Planta Agroalimentaria Celox'];
  const weeklyBadge = document.getElementById('client-weekly-status-badge');
  if (celoxWeekly.status === 'Pendiente') {
    weeklyBadge.textContent = 'Pendiente esta semana';
    weeklyBadge.className = 'px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200 shrink-0';
  } else {
    weeklyBadge.textContent = `✓ Enviado (${celoxWeekly.status})`;
    weeklyBadge.className = 'px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0';
  }

  // 2. Reuniones de Planta Celox (con botón Marcar realizada y retirado automático a los 5 s)
  const meetingCard = document.getElementById('client-meeting-card');
  const celoxMeetings = state.meetings.filter(m => m.client === 'Planta Agroalimentaria Celox');

  const requestFormHtml = state.showClientRequestMeetingForm ? `
    <form onsubmit="submitClientMeetingRequest(event)" class="mb-5 p-4 rounded-xl bg-blue-50/60 border border-blue-200 space-y-3 fade-in">
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-[#0f172a]">Solicitar nueva reunión a UNO</span>
        <button type="button" onclick="autofillClientMeetingRequest()" class="text-[11px] font-semibold text-[#2563eb] hover:underline cursor-pointer">
          Rellenar ejemplo
        </button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          id="req-mtg-title"
          type="text"
          required
          placeholder="Tema de la reunión..."
          class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
        />
        <input
          id="req-mtg-slot"
          type="text"
          required
          placeholder="Vuestra disponibilidad (Ej.: Jue 3 Dic · 10:30 h)"
          class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
        />
      </div>
      <input
        id="req-mtg-context"
        type="text"
        placeholder="Contexto breve: qué puntos queréis revisar o qué personas asistirán..."
        class="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
      />
      <div class="flex items-center justify-end gap-2">
        <button type="button" onclick="toggleClientRequestMeetingForm()" class="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200/70 cursor-pointer">
          Cancelar
        </button>
        <button type="submit" class="px-3.5 py-1.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold cursor-pointer">
          Enviar solicitud a UNO
        </button>
      </div>
    </form>
  ` : '';

  meetingCard.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
      <div>
        <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2563eb] mb-1">
          Agenda conjunta · Coordinación sin correos
        </span>
        <h2 class="text-lg font-bold text-[#0f172a]">Reuniones y Disponibilidad (${celoxMeetings.length})</h2>
      </div>
      <button
        type="button"
        onclick="toggleClientRequestMeetingForm()"
        class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer shrink-0"
      >
        ${state.showClientRequestMeetingForm ? 'Cerrar formulario' : '+ Solicitar reunión a UNO'}
      </button>
    </div>

    ${requestFormHtml}

    ${celoxMeetings.length === 0 ? `
      <div class="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-1.5">
        <p class="text-xs sm:text-sm font-bold text-[#0f172a]">No tienes reuniones pendientes de confirmar</p>
        <p class="text-xs text-slate-500 max-w-md mx-auto">
          Cuando el equipo de UNO proponga una sesión con su orden del día —o si tú solicitas una arriba—, aparecerá aquí para elegir el horario que mejor os encaje.
        </p>
      </div>
    ` : `
      <div class="space-y-5">
        ${celoxMeetings.map((m, index) => {
          const isCounterOpen = state.activeClientCounterId === m.id;
          const isWritingMinutes = state.activeMeetingMinutesId === m.id;

          let meetingStatusBadge = `<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">Pendiente elegir fecha</span>`;
          if (m.status === 'confirmed') {
            meetingStatusBadge = `<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">✓ Acordada: ${m.selectedSlot}</span>`;
          } else if (m.status === 'counter_proposed') {
            meetingStatusBadge = `<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">Propuesta enviada a UNO</span>`;
          } else if (m.status === 'completed') {
            meetingStatusBadge = `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white">✓ Realizada · Acta guardada</span>`;
          }

          return `
            <div class="${index > 0 ? 'pt-5 border-t-2 border-dashed border-slate-200' : ''}">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span class="text-xs font-bold text-slate-400">SESIÓN #${index + 1}</span>
                ${meetingStatusBadge}
              </div>

              <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-3 mb-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-sm font-bold text-[#0f172a]">${m.title}</h3>
                  <span class="text-[11px] font-semibold text-slate-500 bg-white px-2.5 py-0.5 rounded-md border border-slate-200">${m.duration}</span>
                </div>

                <p class="text-xs text-slate-600 leading-relaxed">
                  <strong class="text-slate-800">Contexto:</strong> ${m.context}
                </p>

                <div>
                  <span class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">De qué vamos a hablar (Orden del día):</span>
                  <ul class="space-y-1 text-xs text-slate-700">
                    ${m.agendaPoints.map(pt => `
                      <li class="flex items-start gap-2">
                        <span class="text-[#2563eb] font-bold">•</span>
                        <span>${pt}</span>
                      </li>
                    `).join('')}
                  </ul>
                </div>

                <div class="pt-2 border-t border-slate-200/80 flex items-center gap-2 text-[11px] font-semibold text-slate-600">
                  <svg class="w-4 h-4 text-[#2563eb] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>${m.attendeesHint}</span>
                </div>
              </div>

              ${m.status === 'completed' ? `
                <div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <p class="font-bold">📋 Acta y acuerdos guardados (${m.completedAt}):</p>
                    <span class="text-[11px] font-semibold text-emerald-700">Archivando en historial (5 s)...</span>
                  </div>
                  <p class="text-emerald-900 leading-relaxed">"${m.minutesSummary}"</p>
                </div>
              ` : `
                ${m.unoNote ? `
                  <div class="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                    <strong>Nota del equipo UNO:</strong> ${m.unoNote}
                  </div>
                ` : ''}

                <div class="space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="text-xs font-bold text-slate-700">
                      ${m.status === 'confirmed' ? 'Horario acordado:' : 'Elige una franja disponible o propón otra fecha:'}
                    </span>
                    <div class="flex items-center gap-3">
                      ${m.status === 'confirmed' ? `
                        <button type="button" onclick="toggleMeetingMinutesForm(${m.id})" class="text-xs font-bold text-emerald-700 hover:underline cursor-pointer">
                          ${isWritingMinutes ? 'Cerrar acta' : '✓ Marcar realizada y guardar acta'}
                        </button>
                      ` : ''}
                      <button type="button" onclick="toggleCounterProposalForm(${m.id})" class="text-xs font-semibold text-[#2563eb] hover:underline cursor-pointer">
                        ${isCounterOpen ? 'Cerrar propuesta' : (m.status === 'confirmed' ? 'Reprogramar' : '+ Proponer otra fecha')}
                      </button>
                    </div>
                  </div>

                  ${isWritingMinutes ? `
                    <form onsubmit="submitMeetingMinutes(event, 'client', ${m.id})" class="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2.5 fade-in">
                      <div class="flex items-center justify-between">
                        <label class="text-xs font-bold text-[#0f172a]">Acuerdos tomados en la reunión (O4)</label>
                        <button type="button" onclick="autofillMeetingMinutes('client', ${m.id})" class="text-[11px] font-semibold text-[#2563eb] hover:underline cursor-pointer">
                          Autocompletar ejemplo
                        </button>
                      </div>
                      <textarea
                        id="client-minutes-${m.id}"
                        rows="2"
                        required
                        placeholder="Escribe los acuerdos alcanzados para que queden guardados en UNO..."
                        class="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      ></textarea>
                      <button type="submit" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
                        Guardar acta y cerrar sesión
                      </button>
                    </form>
                  ` : ''}

                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    ${m.slots.map((slot, idx) => {
                      const isSelected = m.status === 'confirmed' && m.selectedSlot === slot;
                      return `
                        <button
                          type="button"
                          onclick="selectMeetingSlot(${m.id}, ${idx})"
                          class="p-2.5 rounded-xl border text-left transition cursor-pointer ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-xs'
                              : 'border-slate-200 bg-white hover:border-[#2563eb] hover:bg-blue-50/40 text-slate-700'
                          }"
                        >
                          <span class="block text-xs font-bold">${slot}</span>
                          <span class="block text-[11px] mt-0.5 ${isSelected ? 'text-emerald-700 font-semibold' : 'text-slate-400'}">
                            ${isSelected ? '✓ Hueco confirmado' : 'Clic para confirmar'}
                          </span>
                        </button>
                      `;
                    }).join('')}
                  </div>

                  ${m.status === 'counter_proposed' ? `
                    <div class="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-950">
                      <p class="font-bold">Has propuesto: ${m.selectedSlot} (esperando confirmación de UNO)</p>
                      ${m.clientNote ? `<p class="text-blue-800 mt-0.5">Nota enviada a UNO: "${m.clientNote}"</p>` : ''}
                    </div>
                  ` : ''}

                  ${isCounterOpen ? `
                    <form onsubmit="submitCounterProposal(event, ${m.id})" class="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 fade-in">
                      <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-[#0f172a]">Proponer fecha alternativa y contexto</span>
                        <button type="button" onclick="autofillCounterProposal(${m.id})" class="text-[11px] font-semibold text-[#2563eb] hover:underline cursor-pointer">
                          Rellenar ejemplo
                        </button>
                      </div>
                      <input
                        id="custom-meeting-date-${m.id}"
                        type="text"
                        required
                        placeholder="Ej.: Miércoles 9 Dic · 11:00 h"
                        class="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                      />
                      <input
                        id="custom-meeting-note-${m.id}"
                        type="text"
                        placeholder="Nota opcional: qué personas asistirán o motivo del cambio..."
                        class="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                      />
                      <button type="submit" class="px-3.5 py-1.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold cursor-pointer">
                        Enviar disponibilidad a UNO
                      </button>
                    </form>
                  ` : ''}
                </div>
              `}
            </div>
          `;
        }).join('')}
      </div>
    `}
  `;

  // 3. Incidencias registradas por Celox
  const clientIncContainer = document.getElementById('client-incidents-list');
  const celoxIncidents = state.incidents.filter(i => i.client === 'Planta Agroalimentaria Celox');
  if (celoxIncidents.length === 0) {
    clientIncContainer.innerHTML = '';
  } else {
    clientIncContainer.innerHTML = celoxIncidents.map(inc => `
      <div class="p-3 rounded-xl bg-rose-50/90 border border-rose-200 text-xs">
        <div class="flex items-center justify-between gap-2">
          <span class="font-bold text-rose-950">${inc.title}</span>
          <span class="px-2 py-0.5 rounded-full font-semibold ${
            inc.status === 'Resuelta'
              ? 'bg-emerald-100 text-emerald-800'
              : inc.status === 'En revisión'
                ? 'bg-amber-100 text-amber-800'
                : 'bg-rose-600 text-white'
          }">
            ${inc.status}
          </span>
        </div>
        <p class="text-rose-800 mt-1">${inc.timestamp} · ${inc.impact}</p>
      </div>
    `).join('');
  }

  // 4. Vista Detallada de la Agenda del Cliente e Historial (sin controles privados UNO)
  const celoxLogs = state.activityLog.filter(
    l => l.client === 'Planta Agroalimentaria Celox' && l.category !== 'Control privado UNO'
  );

  const clientAgendaBadge = document.getElementById('client-agenda-summary-badge');
  if (clientAgendaBadge) {
    clientAgendaBadge.textContent = `${celoxPublicMilestones.length} plazos · ${celoxLogs.length} movimientos`;
  }

  const clientHistoryPill = document.getElementById('client-agenda-history-count-pill');
  if (clientHistoryPill) {
    clientHistoryPill.textContent = celoxLogs.length;
  }

  const clientTbody = document.getElementById('client-agenda-tbody');
  if (clientTbody) {
    clientTbody.innerHTML = celoxPublicMilestones.map(item => {
      let statusBadge = '';
      if (item.status === 'Completado') {
        statusBadge = '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">✓ Completado</span>';
      } else if (item.status === 'Pendiente') {
        statusBadge = '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">● Pendiente</span>';
      } else {
        statusBadge = '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">◷ Próximo</span>';
      }

      const ownerBadge = item.owner === 'Cliente'
        ? '<span class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">Planta Celox</span>'
        : '<span class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">Equipo UNO</span>';

      return `
        <tr class="hover:bg-slate-50/80 transition">
          <td data-label="Fase del Despliegue" class="py-3.5 px-4 font-semibold text-xs text-slate-600">${item.phase}</td>
          <td data-label="Hito / Entrega" class="py-3.5 px-4 font-bold text-[#0f172a] text-xs sm:text-sm">${item.title}</td>
          <td data-label="Fecha Límite" class="py-3.5 px-4 whitespace-nowrap text-xs font-semibold text-slate-700">${item.dueDate}</td>
          <td data-label="Responsable" class="py-3.5 px-4 whitespace-nowrap">${ownerBadge}</td>
          <td data-label="Estado" class="py-3.5 px-4 whitespace-nowrap">
            ${item.owner === 'Cliente' ? `
              <button onclick="toggleMilestoneStatus(${item.id})" class="cursor-pointer hover:opacity-80 transition">
                ${statusBadge}
              </button>
            ` : statusBadge}
          </td>
        </tr>
      `;
    }).join('');
  }

  const clientHistoryPanel = document.getElementById('client-agenda-history-panel');
  if (clientHistoryPanel) {
    const colorMap = {
      blue: 'bg-blue-100 text-[#2563eb]',
      emerald: 'bg-emerald-100 text-emerald-800',
      amber: 'bg-amber-100 text-amber-900',
      rose: 'bg-rose-100 text-rose-800'
    };

    clientHistoryPanel.innerHTML = celoxLogs.length === 0
      ? `<div class="p-6 text-center text-xs text-slate-500">Aún no hay movimientos registrados en tu planta.</div>`
      : celoxLogs.map(log => `
        <div class="p-3.5 rounded-xl bg-white border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2 fade-in">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2 py-0.5 rounded-md text-[11px] font-bold ${colorMap[log.badgeColor] || colorMap.blue}">
                ${log.category}
              </span>
              <span class="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">Por: ${log.actor}</span>
            </div>
            <p class="text-xs text-slate-700">${log.description}</p>
          </div>
          <span class="text-[11px] font-medium text-slate-400 shrink-0">${log.timestamp}</span>
        </div>
      `).join('');
  }
}

// Sistema de Toast Notifications
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');

  let colors = 'bg-[#0f172a] text-white border-slate-700';
  if (type === 'success') colors = 'bg-emerald-700 text-white border-emerald-600';
  if (type === 'danger') colors = 'bg-rose-600 text-white border-rose-500';

  toast.className = `${colors} border px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-medium flex items-center gap-2.5 fade-in pointer-events-auto max-w-sm`;
  toast.innerHTML = `
    <span class="w-2 h-2 rounded-full bg-white shrink-0"></span>
    <span>${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3400);
}

window.addEventListener('DOMContentLoaded', () => {
  renderAll();
});