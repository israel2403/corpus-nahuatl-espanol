(function () {
  'use strict';

  const CNE = (window.CNE = window.CNE || {});
  const S = CNE.store;
  const U = CNE.ui;
  const esc = U.esc;
  const icon = U.icon;
  const V = (CNE.views = {});
  const H = CNE.helpers;

  function q(ctx, key, fallback) {
    const value = ctx.params.get(key);
    return value == null || value === '' ? (fallback || '') : value;
  }

  function withParams(ctx, updates) {
    const params = new URLSearchParams(ctx.params.toString());
    Object.keys(updates).forEach(function (key) {
      const value = updates[key];
      if (value == null || value === '') params.delete(key);
      else params.set(key, value);
    });
    const query = params.toString();
    return '#/' + ctx.route + (query ? '?' + query : '');
  }

  function link(route, params) {
    const query = params ? new URLSearchParams(params).toString() : '';
    return '#/' + route + (query ? '?' + query : '');
  }

  function formatAudioTime(seconds) {
    const total = Math.max(0, Math.round(Number(seconds) || 0));
    return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
  }

  function pageHead(ctx, eyebrow, title, description, actions, note) {
    return '<header class="page-head"><div class="page-head-copy"><span class="eyebrow">' + esc(eyebrow) + '</span><h1>' + esc(title) + '</h1><p>' + esc(description) + '</p>' + (note ? '<div class="head-note">' + note + '</div>' : '') + '</div><div class="page-actions">' + (actions || '') + '</div></header>';
  }

  function filterToolbar(fields, extra) {
    return '<div class="toolbar">' + fields + (extra || '') + '</div>';
  }

  function searchField(ctx, placeholder) {
    return '<label class="search">' + icon('search') + '<span class="sr-only">Buscar</span><input type="search" value="' + U.attr(q(ctx, 'q')) + '" placeholder="' + U.attr(placeholder) + '" data-search autocomplete="off"></label>';
  }

  function filterSelect(ctx, name, label, options, fallback) {
    const current = q(ctx, name, fallback || '');
    return '<label class="field"><span>' + esc(label) + '</span><select data-filter="' + U.attr(name) + '">' + options.map(function (option) {
      const value = typeof option === 'string' ? option : option.value;
      const text = typeof option === 'string' ? option : option.label;
      return '<option value="' + U.attr(value) + '"' + (String(value) === String(current) ? ' selected' : '') + '>' + esc(text) + '</option>';
    }).join('') + '</select></label>';
  }

  function clearButton(ctx) {
    const hasFilters = ['q', 'status', 'role', 'variant', 'type', 'arch', 'assign', 'category', 'result', 'tab', 'page', 'sort', 'dir', 'specialist', 'actor', 'batch', 'support'].some(function (key) { return ctx.params.has(key); });
    return '<a class="btn ghost small" href="' + withParams(ctx, { q: null, status: null, role: null, variant: null, type: null, arch: null, assign: null, category: null, result: null, page: null, sort: null, dir: null, specialist: null, actor: null, batch: null, support: null }) + '">' + icon('close') + 'Limpiar</a>';
  }

  function pager(ctx, total, page, perPage) {
    return '<div class="table-foot"><span>' + U.number(total) + ' resultado' + (total === 1 ? '' : 's') + ' · página ' + page + ' de ' + Math.max(1, Math.ceil(total / perPage)) + '</span>' + U.pagination(total, page, perPage) + '</div>';
  }

  function sortRows(rows, key, dir, getter) {
    const accessor = getter || function (row) { return row[key]; };
    return rows.slice().sort(function (a, b) {
      let av = accessor(a);
      let bv = accessor(b);
      if (av == null) av = '';
      if (bv == null) bv = '';
      const result = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), 'es', { sensitivity: 'base' });
      return dir === 'asc' ? result : -result;
    });
  }

  function pageSlice(rows, ctx, perPage) {
    const page = Math.max(1, parseInt(q(ctx, 'page', '1'), 10) || 1);
    return { page: page, rows: rows.slice((page - 1) * perPage, page * perPage), total: rows.length };
  }

  function sortState(ctx, fallbackKey, fallbackDir) {
    return { key: q(ctx, 'sort', fallbackKey), dir: q(ctx, 'dir', fallbackDir || 'desc') === 'asc' ? 'asc' : 'desc' };
  }

  function nameCell(name, meta, extra) {
    return '<div class="row">' + U.avatar(name) + '<div class="cell-main"><strong>' + esc(name) + '</strong><small>' + esc(meta || '') + '</small></div>' + (extra || '') + '</div>';
  }

  function emptyRow(columns, message) {
    return '<tr><td colspan="' + columns + '">' + U.emptyState('Sin resultados', message || 'Ajusta los filtros o la búsqueda.') + '</td></tr>';
  }

  function personalDashboard(ctx, specialist) {
    const actor = S.actor();
    const tasks = S.tasksFor(specialist.id);
    const pendingTasks = tasks.filter(function (task) { return task.status === 'Pendiente'; });
    const corrections = tasks.filter(function (task) { return task.status === 'Corrección'; });
    const queue = S.queueRows().filter(function (task) {
      return task.specialistId === specialist.id && task.status === 'Pendiente';
    }).sort(function (a, b) { return b.ageDays - a.ageDays; }).slice(0, 5);
    const ownEvents = S.state.audit.filter(function (event) { return event.actorId === actor.id; }).slice(0, 5);
    const loadPct = specialist.limit ? Math.min(100, Math.round(pendingTasks.length / specialist.limit * 100)) : 0;
    return '<section class="grid kpi-grid">' +
        U.kpiCard({ label: 'Mis pendientes', value: U.number(pendingTasks.length), note: 'de ' + specialist.limit + ' registros de cupo', icon: 'assignment', tone: 'warn', href: link('seguimiento-validaciones', { specialist: specialist.id, status: 'Pendiente' }) }) +
        U.kpiCard({ label: 'Mis aprobados', value: U.number(specialist.approved), note: U.number(specialist.reviewed) + ' dictámenes acumulados', icon: 'verified', tone: 'good', href: link('registros-corpus', { status: 'Aprobado' }) }) +
        U.kpiCard({ label: 'Mis correcciones', value: U.number(corrections.length), note: 'requieren seguimiento', icon: 'undo', href: link('seguimiento-validaciones', { specialist: specialist.id, status: 'Corrección' }) }) +
        U.kpiCard({ label: 'Mis rechazados', value: U.number(specialist.rejected), note: 'decisiones negativas acumuladas', icon: 'block', href: link('registros-corpus', { status: 'Rechazado' }) }) +
      '</section>' +
      '<section class="grid main-side">' +
        '<article class="card"><div class="card-head"><div><h2>Mi cola prioritaria</h2><p>Registros asignados con mayor antigüedad sin dictamen</p></div><a class="btn text small" href="' + link('seguimiento-validaciones', { specialist: specialist.id }) + '">Abrir mi cola ' + icon('arrow_forward') + '</a></div><div class="table-wrap"><table><thead><tr><th>Registro</th><th>Variante</th><th>Estado</th><th class="num">Antigüedad</th><th>Prioridad</th><th></th></tr></thead><tbody>' + (queue.length ? queue.map(function (task) {
          return '<tr class="clickable" data-row="task" data-id="' + U.attr(task.id) + '"><td><div class="cell-main"><strong class="nahuatl">' + esc(task.nahuatl) + '</strong><small>' + esc(task.spanish) + ' · ' + esc(task.record ? task.record.id : task.recordId) + '</small></div></td><td>' + esc(task.variant) + '</td><td>' + U.pill(task.status) + '</td><td class="num">' + task.ageDays + ' d</td><td>' + U.pill(task.priority) + '</td><td class="cell-actions"><button type="button" class="icon-btn small" data-action="task-assign" data-id="' + U.attr(task.id) + '" aria-label="Reasignar tarea">' + icon('swap') + '</button></td></tr>';
        }).join('') : emptyRow(6, 'No tienes tareas pendientes asignadas.')) + '</tbody></table></div></article>' +
        '<div class="stack-sm"><article class="card card-pad"><span class="section-label">Mi carga</span><div class="row between" style="margin-top:9px"><strong style="font-size:1.65rem;color:var(--primary)">' + pendingTasks.length + '</strong><span class="tiny muted">de ' + specialist.limit + ' registros</span></div><div class="progress ' + (pendingTasks.length > specialist.limit ? 'bad' : loadPct > 80 ? 'warn' : '') + '" style="margin-top:10px"><span style="width:' + loadPct + '%"></span></div><p class="tiny muted" style="margin-top:9px">Tiempo medio de respuesta: ' + specialist.avgResponse.toFixed(1) + ' días · consenso ' + specialist.consensus.toFixed(1) + '%.</p></article>' +
          '<article class="card"><div class="card-head"><div><h2>Mi actividad reciente</h2><p>Eventos propios en la bitácora</p></div><a class="btn text small" href="' + link('bitacora-auditoria') + '">Ver todo ' + icon('arrow_forward') + '</a></div><div class="table-wrap"><table><thead><tr><th>Evento</th><th>Acción</th><th>Resultado</th></tr></thead><tbody>' + (ownEvents.length ? ownEvents.map(function (event) {
            return '<tr class="clickable" data-row="event" data-id="' + U.attr(event.id) + '"><td><span class="cell-id">' + esc(event.id) + '</span><br><span class="tiny muted">' + U.relative(event.timestamp) + '</span></td><td><div class="cell-main"><strong>' + esc(event.action.replace(/_/g, ' ')) + '</strong><small>' + esc(event.entity) + '</small></div></td><td>' + U.pill(event.result) + '</td></tr>';
          }).join('') : emptyRow(3, 'Todavía no registras eventos propios.')) + '</tbody></table></div></article></div>' +
      '</section>';
  }

  function dashboard(ctx) {
    const me = S.actorSpecialist();
    if (S.role() === 'specialist' && me) return personalDashboard(ctx, me);
    const data = S.dashboard();
    const roster = S.rosterKpis();
    const validation = S.validationKpis();
    const audit = S.auditKpis();
    const months = S.monthlyReception();
    const max = Math.max.apply(null, months.map(function (month) { return month.total; }).concat([1]));
    const totals = { approved: data.approved, pending: data.pending, correction: data.corrections, rejected: data.rejected };
    const sum = Math.max(1, totals.approved + totals.pending + totals.correction + totals.rejected);
    const stops = [];
    let cursor = 0;
    [
      { value: totals.approved, color: 'var(--primary)' },
      { value: totals.pending, color: '#d97706' },
      { value: totals.correction, color: '#70a87e' },
      { value: totals.rejected, color: '#b42318' }
    ].forEach(function (part) {
      const next = cursor + part.value / sum * 100;
      stops.push(part.color + ' ' + cursor.toFixed(1) + '% ' + next.toFixed(1) + '%');
      cursor = next;
    });
    const alerts = S.alerts();
    const recent = S.recentAudit(6);
    const queue = S.queueRows().filter(function (task) { return task.status === 'Pendiente'; }).sort(function (a, b) { return b.ageDays - a.ageDays; }).slice(0, 4);
    return '' +
      '<section class="grid kpi-grid">' +
        U.kpiCard({ label: 'Usuarios activos', value: U.number(data.activeUsers), note: S.state.users.length + ' cuentas registradas', icon: 'group', tone: 'good', href: link('directorio-usuarios') }) +
        U.kpiCard({ label: 'Especialistas de campo', value: U.number(data.activeSpecialists), note: roster.pending + ' invitaciones pendientes', icon: 'workspace_premium', tone: 'good', href: link('gestion-especialistas') }) +
        U.kpiCard({ label: 'Registros en el corpus', value: U.number(data.totalRecords), note: U.number(data.threeTakeSets) + ' conjuntos de tres · ' + U.number(data.approvedSets) + ' aprobados', icon: 'menu_book', href: link('registros-corpus', { arch: 'all' }) }) +
        U.kpiCard({ label: 'Lotes en curso', value: U.number(data.currentBatches), note: U.number(data.omitted) + ' registros omitidos', icon: 'cloud_sync', tone: 'warn', href: link('importaciones-datos', { status: 'En validación' }) }) +
      '</section>' +
      '<section class="grid kpi-grid">' +
        U.kpiCard({ label: 'Pendientes de validación', value: U.number(data.pending), note: 'registros esperando dictamen', icon: 'hourglass', tone: 'warn', className: 'slim', href: link('seguimiento-validaciones', { status: 'Pendiente' }) }) +
        U.kpiCard({ label: 'Aprobados', value: U.number(data.approved), note: 'aprobados según el protocolo de su registro', icon: 'verified', tone: 'good', className: 'slim', href: link('registros-corpus', { status: 'Aprobado' }) }) +
        U.kpiCard({ label: 'Correcciones', value: U.number(data.corrections), note: 'devueltos al equipo lingüístico', icon: 'undo', className: 'slim', href: link('registros-corpus', { status: 'Corrección' }) }) +
        U.kpiCard({ label: 'Rechazados', value: U.number(data.rejected), note: 'decisiones negativas registradas', icon: 'block', tone: 'bad', className: 'slim', href: link('registros-corpus', { status: 'Rechazado' }) }) +
      '</section>' +
      '<section class="grid main-side">' +
        '<article class="card"><div class="card-head"><div><h2>Recepción de registros</h2><p>Últimos ocho meses · registros activos por fecha de ingreso</p></div><div class="chart-legend"><span><i class="legend-dot"></i>Total</span><span><i class="legend-dot alt"></i>Aprobados</span></div></div>' +
          '<div class="card-body"><div class="bar-chart">' + months.map(function (month) {
            const totalHeight = Math.max(4, Math.round(month.total / max * 126));
            const approvedHeight = Math.max(3, Math.round(month.approved / max * 126));
            return '<div class="bar-group" title="' + esc(month.label + ': ' + month.total + ' registros, ' + month.approved + ' aprobados') + '"><div class="bar-stack"><i style="height:' + totalHeight + 'px"></i><i class="alt" style="height:' + approvedHeight + 'px"></i></div><small>' + esc(month.label) + '</small></div>';
          }).join('') + '</div>' +
          '<div class="row between" style="margin-top:14px"><span class="tiny muted">' + U.number(validation.weeklyResolved) + ' dictámenes esta semana</span><a class="btn text small" href="' + link('seguimiento-validaciones') + '">Abrir cola ' + icon('arrow_forward') + '</a></div></div>' +
        '</article>' +
        '<article class="card"><div class="card-head"><div><h2>Estado del corpus</h2><p>Distribución de los 1,420 registros</p></div><button type="button" class="icon-btn" data-action="go" data-id="registros-corpus" aria-label="Ver registros">' + icon('external') + '</button></div>' +
          '<div class="card-body"><div class="donut-wrap"><div class="donut" style="background:conic-gradient(' + stops.join(',') + ')"><div class="donut-center"><strong>' + U.number(data.totalRecords) + '</strong><small>registros</small></div></div><div class="legend-list">' +
            '<div class="legend-item"><span class="dot" style="background:var(--primary)"></span><span class="grow">Aprobados</span><strong>' + U.number(totals.approved) + '</strong></div>' +
            '<div class="legend-item"><span class="dot" style="background:#d97706"></span><span class="grow">Pendientes</span><strong>' + U.number(totals.pending) + '</strong></div>' +
            '<div class="legend-item"><span class="dot" style="background:#70a87e"></span><span class="grow">Corrección</span><strong>' + U.number(totals.correction) + '</strong></div>' +
            '<div class="legend-item"><span class="dot" style="background:#b42318"></span><span class="grow">Rechazados</span><strong>' + U.number(totals.rejected) + '</strong></div>' +
          '</div></div><div class="row" style="margin-top:16px"><a class="btn outline small" href="' + link('seguimiento-validaciones', { assign: 'unassigned' }) + '">' + U.number(data.unassigned) + ' sin asignar</a><a class="btn outline small" href="' + link('seguimiento-validaciones', { assign: 'overdue' }) + '">' + U.number(data.aging) + ' con antigüedad</a></div></div>' +
        '</article>' +
      '</section>' +
      '<section class="grid main-side">' +
        '<article class="card"><div class="card-head"><div><h2>Actividad reciente</h2><p>Eventos inmutables de la bitácora</p></div><a class="btn text small" href="' + link('bitacora-auditoria') + '">Ver todo ' + icon('arrow_forward') + '</a></div><div class="table-wrap"><table><thead><tr><th>Evento</th><th>Entidad</th><th>Responsable</th><th>Resultado</th></tr></thead><tbody>' + recent.map(function (event) {
          return '<tr class="clickable" data-row="event" data-id="' + U.attr(event.id) + '"><td><span class="cell-id">' + esc(event.id) + '</span><br><span class="tiny muted">' + U.relative(event.timestamp) + '</span></td><td><div class="cell-main"><strong>' + esc(event.action.replace(/_/g, ' ')) + '</strong><small>' + esc(event.entity) + '</small></div></td><td>' + esc(event.actorName) + '</td><td>' + U.pill(event.result) + '</td></tr>';
        }).join('') + '</tbody></table></div></article>' +
        '<div class="stack-sm"><article class="card"><div class="card-head"><div><h2>Alertas operativas</h2><p>' + alerts.length + ' pendientes</p></div></div><div class="card-body"><div class="alert-list">' + (alerts.length ? alerts.map(function (alert) {
          return '<div class="alert-item ' + alert.tone + '"><span class="alert-icon">' + icon(alert.tone === 'bad' ? 'error' : 'warning') + '</span><div class="alert-copy"><strong>' + esc(alert.title) + '</strong><p>' + esc(alert.body) + '</p></div><div class="alert-actions"><button type="button" class="icon-btn small" data-action="alert-open" data-id="' + U.attr(alert.id) + '" aria-label="' + U.attr(alert.actionLabel) + '">' + icon('arrow_forward') + '</button><button type="button" class="icon-btn small" data-action="dismiss-alert" data-id="' + U.attr(alert.id) + '" aria-label="Descartar alerta">' + icon('close') + '</button></div></div>';
        }).join('') : U.emptyState('Sin alertas', 'Todas las alertas operativas fueron revisadas.')) + '</div></div></article>' +
        '<article class="card card-pad"><div class="row between"><div><span class="section-label">Calidad del dictamen</span><div class="row" style="margin-top:5px"><strong style="font-size:1.45rem;color:var(--primary)">' + roster.consensus.toFixed(1) + '%</strong><span class="tiny muted">consenso promedio</span></div></div><div class="metric-ring" style="--pct:' + roster.consensus.toFixed(0) + '"><span>' + roster.consensus.toFixed(1) + '%</span></div></div><div class="progress" style="margin-top:12px"><span style="width:' + roster.consensus.toFixed(0) + '%"></span></div><p class="tiny muted" style="margin-top:8px">Tiempo medio de respuesta: ' + roster.avgResponse.toFixed(1) + ' días · ' + U.number(audit.dictamens) + ' dictámenes en 24 h</p></article></div>' +
      '</section>' +
      '<section class="card"><div class="card-head"><div><h2>Cola prioritaria de validación</h2><p>Registros con mayor antigüedad sin dictamen</p></div><div class="page-actions"><button type="button" class="btn outline small" data-action="balance-queue">' + icon('swap') + 'Equilibrar carga</button><a class="btn text small" href="' + link('seguimiento-validaciones') + '">Abrir cola</a></div></div><div class="table-wrap"><table><thead><tr><th>Registro</th><th>Variante</th><th>Especialista</th><th class="num">Antigüedad</th><th>Prioridad</th><th></th></tr></thead><tbody>' + (queue.length ? queue.map(function (task) {
        return '<tr class="clickable" data-row="task" data-id="' + U.attr(task.id) + '"><td><div class="cell-main"><strong class="nahuatl">' + esc(task.nahuatl) + '</strong><small>' + esc(task.spanish) + ' · ' + esc(task.record ? task.record.id : task.recordId) + '</small></div></td><td>' + esc(task.variant) + '</td><td>' + (task.specialist ? nameCell(task.specialist.name, task.specialist.affiliation) : '<span class="pill wait">Sin asignar</span>') + '</td><td class="num">' + task.ageDays + ' d</td><td>' + U.pill(task.priority) + '</td><td class="cell-actions"><button type="button" class="icon-btn small" data-action="task-assign" data-id="' + U.attr(task.id) + '" aria-label="Reasignar tarea">' + icon('swap') + '</button></td></tr>';
      }).join('') : emptyRow(6)) + '</tbody></table></div></section>';
  }

  function panelAdmin(ctx) {
    const specialist = S.actorSpecialist();
    if (S.role() === 'specialist' && specialist) {
      return pageHead(ctx, 'Mi trabajo lingüístico', 'Mi panel', 'Consulta tus pendientes, prioriza registros antiguos y revisa tu actividad reciente.', '<a class="btn outline" href="' + link('seguimiento-validaciones', { specialist: specialist.id }) + '">' + icon('fact_check') + 'Abrir mi cola</a><a class="btn primary" href="' + link('registros-corpus') + '">' + icon('menu_book') + 'Explorar corpus</a>', '<span class="row">' + icon('schedule') + ' Última sincronización: ' + U.relative(S.state.ui.lastSyncAt) + '</span>') + dashboard(ctx);
    }
    return pageHead(ctx, 'Operación del corpus', 'Panel de administración', 'Supervisa la ingesta, la validación lingüística y la salud operativa del Corpus Náhuatl–Español.', '<button type="button" class="btn outline" data-action="export-report">' + icon('download') + 'Exportar reporte mensual</button><button type="button" class="btn outline" data-action="new-record">' + icon('add') + 'Crear registro</button><button type="button" class="btn primary" data-action="new-import">' + icon('upload') + 'Importar lote</button>', '<span class="row">' + icon('schedule') + ' Última sincronización: ' + U.relative(S.state.ui.lastSyncAt) + '</span>') + dashboard(ctx);
  }

  function directorioUsuarios(ctx) {
    const search = q(ctx, 'q').toLowerCase();
    const role = q(ctx, 'role');
    const status = q(ctx, 'status');
    let rows = S.state.users.filter(function (user) {
      const haystack = [user.name, user.email, user.community, user.affiliation, user.id].join(' ').toLowerCase();
      return (!search || haystack.indexOf(search) !== -1) && (!role || user.role === role) && (!status || user.status === status);
    });
    const sort = sortState(ctx, 'name', 'asc');
    rows = sortRows(rows, sort.key, sort.dir, function (user) {
      if (sort.key === 'role') return user.role;
      if (sort.key === 'status') return user.status;
      if (sort.key === 'lastActive') return user.lastActive || '';
      return user.name;
    });
    const page = pageSlice(rows, ctx, 12);
    const active = S.state.users.filter(function (user) { return user.status === 'Activo'; }).length;
    const pending = S.state.users.filter(function (user) { return user.status === 'Invitación pendiente'; }).length;
    const specialists = S.state.users.filter(function (user) { return user.role === 'Especialista'; }).length;
    return pageHead(ctx, 'Personas y acceso', 'Directorio de usuarios', 'Gestiona cuentas, roles y permisos sin eliminar la trazabilidad de las contribuciones.', '<button type="button" class="btn primary" data-action="invite-user">' + icon('person_add') + 'Invitar usuario</button>') +
      '<section class="grid four">' +
        U.kpiCard({ label: 'Cuentas registradas', value: U.number(S.state.users.length), note: 'Directorio completo', icon: 'group', className: 'slim' }) +
        U.kpiCard({ label: 'Cuentas activas', value: U.number(active), note: pending + ' invitaciones pendientes', icon: 'verified_user', tone: 'good', className: 'slim' }) +
        U.kpiCard({ label: 'Especialistas', value: U.number(specialists), note: 'Con acceso al dictamen', icon: 'workspace_premium', className: 'slim' }) +
        U.kpiCard({ label: 'Colaboradores', value: U.number(S.state.users.filter(function (user) { return user.role === 'Colaborador'; }).length), note: 'Captura y sincronización', icon: 'person', className: 'slim' }) +
      '</section>' +
      '<section class="card">' +
        filterToolbar(searchField(ctx, 'Buscar por nombre, correo o comunidad…') + filterSelect(ctx, 'role', 'Rol', ['', 'Administrador', 'Especialista', 'Colaborador', 'Auditor']) + filterSelect(ctx, 'status', 'Estado', ['', 'Activo', 'Invitación pendiente', 'Inactivo', 'Suspendido']) + '<div class="grow"></div>' + clearButton(ctx), '<a class="btn outline small" href="#/directorio-usuarios?role=Especialista">Especialistas</a>') +
        '<div class="table-wrap"><table><thead><tr>' + U.sortHeader('Usuario', 'name', sort.key, sort.dir) + U.sortHeader('Rol', 'role', sort.key, sort.dir) + '<th>Comunidad</th><th>Variantes</th>' + U.sortHeader('Estado', 'status', sort.key, sort.dir) + U.sortHeader('Actividad', 'lastActive', sort.key, sort.dir) + '<th></th></tr></thead><tbody>' +
          (page.rows.length ? page.rows.map(function (user) {
            return '<tr class="clickable" data-row="user" data-id="' + U.attr(user.id) + '"><td>' + nameCell(user.name, user.email) + '</td><td><span class="badge role">' + esc(user.role) + '</span></td><td><div class="cell-main"><strong>' + esc(user.community) + '</strong><small>' + esc(user.affiliation) + '</small></div></td><td><div class="chip-row">' + (user.variants.length ? user.variants.map(function (variant) { return '<span class="tag">' + esc(variant) + '</span>'; }).join('') : '<span class="muted tiny">—</span>') + '</div></td><td>' + U.pill(user.status) + '</td><td><span class="tiny muted">' + U.relative(user.lastActive) + '</span></td><td class="cell-actions"><button type="button" class="icon-btn small" data-action="user-role" data-id="' + U.attr(user.id) + '" aria-label="Cambiar rol">' + icon('admin_panel_settings') + '</button><button type="button" class="icon-btn small" data-action="open-user" data-id="' + U.attr(user.id) + '" aria-label="Ver detalle">' + icon('visibility') + '</button></td></tr>';
          }).join('') : emptyRow(7)) +
        '</tbody></table></div>' + pager(ctx, page.total, page.page, 12) +
      '</section>';
  }

  function gestionEspecialistas(ctx) {
    const search = q(ctx, 'q').toLowerCase();
    const roster = S.fieldSpecialists().filter(function (specialist) {
      return !search || [specialist.name, specialist.email, specialist.affiliation, specialist.variants.join(' ')].join(' ').toLowerCase().indexOf(search) !== -1;
    });
    const kpis = S.rosterKpis();
    const sort = sortState(ctx, 'name', 'asc');
    const sorted = sortRows(roster, sort.key, sort.dir, function (specialist) {
      if (sort.key === 'load') return specialist.pending;
      if (sort.key === 'response') return specialist.avgResponse;
      if (sort.key === 'status') return specialist.status;
      return specialist.name;
    });
    const page = pageSlice(sorted, ctx, 10);
    const invited = S.fieldSpecialists().filter(function (specialist) { return specialist.status === 'Invitación pendiente'; });
    const overloaded = S.fieldSpecialists().filter(function (specialist) { return specialist.pending > specialist.limit; });
    return pageHead(ctx, 'Equipo lingüístico', 'Gestión de especialistas', 'Asigna variantes, equilibra la carga y acompaña las invitaciones pendientes del equipo de campo.', '<button type="button" class="btn outline" data-action="export-specialists">' + icon('download') + 'Exportar</button><button type="button" class="btn primary" data-action="invite-specialist">' + icon('person_add') + 'Invitar especialista</button>') +
      '<section class="grid four">' +
        U.kpiCard({ label: 'Especialistas de campo', value: U.number(kpis.total), note: S.accreditedSpecialists().length + ' acreditados en total', icon: 'workspace_premium', className: 'slim' }) +
        U.kpiCard({ label: 'Activos', value: U.number(kpis.active), note: kpis.pending + ' invitaciones pendientes', icon: 'verified_user', tone: 'good', className: 'slim' }) +
        U.kpiCard({ label: 'Carga promedio', value: U.number(kpis.avgLoad), note: 'registros pendientes por especialista', icon: 'assignment', className: 'slim' }) +
        U.kpiCard({ label: 'Tiempo de respuesta', value: kpis.avgResponse.toFixed(1) + ' d', note: 'media del equipo activo', icon: 'speed', tone: 'warn', className: 'slim' }) +
      '</section>' +
      (overloaded.length ? '<div class="warning-box">' + icon('warning') + ' <strong>Carga por encima del límite:</strong> ' + overloaded.map(function (specialist) { return esc(specialist.name) + ' (' + specialist.pending + '/' + specialist.limit + ')'; }).join(' · ') + '. Transfiere tareas o ajusta los cupos.</div>' : '') +
      '<section class="grid main-side"><div class="card">' +
        filterToolbar(searchField(ctx, 'Buscar especialista, institución o variante…') + '<div class="grow"></div>' + clearButton(ctx)) +
        '<div class="table-wrap"><table><thead><tr>' + U.sortHeader('Especialista', 'name', sort.key, sort.dir) + '<th>Variantes</th>' + U.sortHeader('Carga', 'load', sort.key, sort.dir) + U.sortHeader('Respuesta', 'response', sort.key, sort.dir) + '<th class="num">Consenso</th>' + U.sortHeader('Estado', 'status', sort.key, sort.dir) + '<th></th></tr></thead><tbody>' +
          (page.rows.length ? page.rows.map(function (specialist) {
            const loadPct = specialist.limit ? Math.min(100, specialist.pending / specialist.limit * 100) : 0;
            return '<tr class="clickable" data-row="specialist" data-id="' + U.attr(specialist.id) + '"><td>' + nameCell(specialist.name, specialist.affiliation) + '</td><td><div class="chip-row">' + specialist.variants.map(function (variant) { return '<span class="tag">' + esc(variant) + '</span>'; }).join('') + '</div></td><td><div class="load-cell"><small><span>' + specialist.pending + ' pendientes</span><span>' + specialist.limit + ' límite</span></small><div class="progress ' + (specialist.pending > specialist.limit ? 'bad' : loadPct > 80 ? 'warn' : '') + '"><span style="width:' + loadPct + '%"></span></div></div></td><td>' + specialist.avgResponse.toFixed(1) + ' d</td><td class="num">' + specialist.consensus.toFixed(1) + '%</td><td>' + U.pill(specialist.status) + '</td><td class="cell-actions"><a class="icon-btn small" href="' + link('ficha-especialista', { id: specialist.id }) + '" aria-label="Ver ficha">' + icon('visibility') + '</a><button type="button" class="icon-btn small" data-action="specialist-transfer" data-id="' + U.attr(specialist.id) + '" aria-label="Transferir carga">' + icon('swap') + '</button></td></tr>';
          }).join('') : emptyRow(7)) + '</tbody></table></div>' + pager(ctx, page.total, page.page, 10) +
      '</div><div class="stack-sm"><article class="card"><div class="card-head"><div><h2>Invitaciones pendientes</h2><p>' + invited.length + ' personas por incorporar</p></div><span class="pill wait">' + invited.length + '</span></div><div class="card-body"><div class="stack-sm">' + (invited.length ? invited.map(function (specialist) {
        return '<div class="detail-block"><div class="row between"><div class="cell-main"><strong>' + esc(specialist.name) + '</strong><small>' + esc(specialist.email) + '</small></div>' + U.pill(specialist.status) + '</div><div class="row" style="margin-top:8px"><span class="tag">' + esc(specialist.variants[0]) + '</span><button type="button" class="btn ghost small" data-action="specialist-resend" data-id="' + U.attr(specialist.id) + '">Reenviar</button><button type="button" class="btn outline small" data-action="specialist-pin" data-id="' + U.attr(specialist.id) + '">Generar PIN</button></div></div>';
      }).join('') : '<p class="tiny muted">No hay invitaciones pendientes.</p>') + '</div></div></article><article class="card card-pad"><span class="section-label">Capacidad del equipo</span><div class="row" style="margin-top:10px"><strong style="font-size:1.55rem;color:var(--primary)">' + U.number(kpis.avgLoad) + '</strong><span class="tiny muted">pendientes / especialista</span></div><div class="progress" style="margin-top:10px"><span style="width:' + Math.min(100, kpis.avgLoad / 30 * 100) + '%"></span></div><p class="tiny muted" style="margin-top:9px">' + U.number(kpis.reviewed) + ' dictámenes acumulados · ' + kpis.consensus.toFixed(1) + '% de consenso.</p></article></div></section>';
  }

  function especialistasAcreditados(ctx) {
    const search = q(ctx, 'q').toLowerCase();
    const status = q(ctx, 'status');
    const variant = q(ctx, 'variant');
    const all = S.accreditedSpecialists();
    let rows = all.filter(function (specialist) {
      return (!search || [specialist.name, specialist.email, specialist.affiliation, specialist.variants.join(' ')].join(' ').toLowerCase().indexOf(search) !== -1) && (!status || specialist.status === status) && (!variant || specialist.variants.indexOf(variant) !== -1);
    });
    const page = pageSlice(rows, ctx, 12);
    const active = all.filter(function (specialist) { return specialist.status === 'Activo'; });
    const paused = all.filter(function (specialist) { return specialist.status === 'Pausado'; });
    return pageHead(ctx, 'Credenciales lingüísticas', 'Especialistas acreditados', 'Consulta credenciales, vigencia, consenso y disponibilidad de quienes pueden emitir dictamen.', '<button type="button" class="btn outline" data-action="export-accredited">' + icon('download') + 'Exportar credenciales</button><button type="button" class="btn primary" data-action="invite-specialist">' + icon('verified') + 'Acreditar especialista</button>') +
      '<section class="grid four">' +
        U.kpiCard({ label: 'Total acreditados', value: U.number(all.length), note: 'Con credencial vigente', icon: 'workspace_premium', className: 'slim' }) +
        U.kpiCard({ label: 'Disponibles', value: U.number(active.length), note: paused.length + ' pausados', icon: 'verified', tone: 'good', className: 'slim' }) +
        U.kpiCard({ label: 'Consenso promedio', value: (active.reduce(function (sum, specialist) { return sum + specialist.consensus; }, 0) / Math.max(1, active.length)).toFixed(1) + '%', note: 'coincidencia entre dictámenes', icon: 'task_alt', className: 'slim' }) +
        U.kpiCard({ label: 'Dictámenes', value: U.number(all.reduce(function (sum, specialist) { return sum + specialist.reviewed; }, 0)), note: 'acumulados en la plataforma', icon: 'fact_check', className: 'slim' }) +
      '</section>' +
      '<section class="card">' +
        filterToolbar(searchField(ctx, 'Buscar por nombre, institución o variante…') + filterSelect(ctx, 'variant', 'Variante', [{ value: '', label: 'Todas' }].concat(S.state.variants.map(function (item) { return { value: item.name, label: item.name }; }))) + filterSelect(ctx, 'status', 'Estado', ['', 'Activo', 'Pausado', 'Revocado']) + '<div class="grow"></div>' + clearButton(ctx)) +
        '<div class="card-body">' + (page.rows.length ? '<div class="accredited-grid">' + page.rows.map(function (specialist) {
          const expireClass = new Date(specialist.credentialExpires).getTime() < Date.now() ? 'bad' : 'good';
          return '<article class="accredited-card"><div class="accredited-top">' + U.avatar(specialist.name, '', 'lg') + '<div class="grow"><h3>' + esc(specialist.name) + '</h3><p>' + esc(specialist.affiliation) + '</p><div class="chip-row" style="margin-top:5px">' + specialist.variants.map(function (item) { return '<span class="tag">' + esc(item) + '</span>'; }).join('') + '</div></div>' + U.pill(specialist.status) + '</div><div class="credential-strip"><span>Credencial <strong>' + esc(specialist.credential) + '</strong></span><span>Vence <strong>' + U.date(specialist.credentialExpires) + '</strong></span></div><div class="row between"><div class="cell-main"><strong>' + U.number(specialist.reviewed) + ' dictámenes</strong><small>' + specialist.consensus.toFixed(1) + '% consenso · ' + specialist.avgResponse.toFixed(1) + ' d respuesta</small></div><span class="pill ' + expireClass + '">' + (specialist.pin ? 'PIN activo' : 'Sin PIN') + '</span></div><div class="row end"><a class="btn text small" href="' + link('ficha-especialista', { id: specialist.id }) + '">Ver ficha</a><button type="button" class="btn outline small" data-action="' + (specialist.status === 'Activo' ? 'specialist-pause' : 'specialist-resume') + '" data-id="' + U.attr(specialist.id) + '">' + (specialist.status === 'Activo' ? 'Pausar' : 'Reactivar') + '</button><button type="button" class="icon-btn small" data-action="specialist-pin" data-id="' + U.attr(specialist.id) + '" aria-label="Regenerar PIN">' + icon('key') + '</button></div></article>';
        }).join('') + '</div>' : U.emptyState('Sin especialistas', 'Ajusta la búsqueda o los filtros de acreditación.')) + '</div>' + pager(ctx, page.total, page.page, 12) +
      '</section>';
  }

  function fichaEspecialista(ctx) {
    const id = q(ctx, 'id');
    const specialist = id ? S.specialistById(id) : null;
    if (!specialist) return pageHead(ctx, 'Equipo lingüístico', 'Ficha de especialista', 'No se encontró el especialista solicitado.') + '<section class="card card-pad">' + U.emptyState('Especialista no encontrado', 'El identificador no corresponde a una credencial vigente en esta demostración.', '<a class="btn primary" href="#/gestion-especialistas">Volver al equipo</a>') + '</section>';
    const user = S.state.users.find(function (item) { return item.specialistId === specialist.id; });
    const copyInvitation = S.can('specialists.manage') && user?.role === 'Especialista' &&
      (user.status === 'Invitación pendiente' || (user.status === 'Activo' && user.installUrl))
      ? '<button type="button" class="btn outline" data-action="copy-invitation" data-id="' + U.attr(user.id) + '">Copiar invitación</button>'
      : '';
    const tasks = S.state.tasks.filter(function (task) { return task.specialistId === specialist.id; });
    const pending = tasks.filter(function (task) { return task.status === 'Pendiente'; }).length;
    const corrections = tasks.filter(function (task) { return task.status === 'Corrección'; }).length;
    const tab = q(ctx, 'tab', 'resumen');
    const history = specialist.history || [];
    const isActive = specialist.status === 'Activo';
    const readOnly = !S.can('specialists.manage');
    const loadPct = specialist.limit ? Math.min(100, pending / specialist.limit * 100) : 0;
    function tabLink(name, label) {
      return '<a href="' + withParams(ctx, { tab: name }) + '" class="' + (tab === name ? 'active' : '') + '" role="tab" aria-selected="' + (tab === name ? 'true' : 'false') + '">' + label + '</a>';
    }
    let content = '';
    if (tab === 'historial') {
      content = '<div class="table-wrap"><table><thead><tr><th>Dictamen</th><th>Registro</th><th>Decisión</th><th class="num">Consenso</th><th>Fecha</th></tr></thead><tbody>' + (history.length ? history.map(function (item) {
        return '<tr><td><span class="cell-id">' + esc(item.id) + '</span></td><td><div class="cell-main"><strong class="nahuatl">' + esc(item.nahuatl) + '</strong><small>' + esc(item.spanish) + '</small></div></td><td>' + U.pill(item.decision) + '</td><td class="num">' + item.consensus + '%</td><td>' + U.date(item.date) + '</td></tr>';
      }).join('') : emptyRow(5, 'Esta credencial todavía no registra dictámenes.')) + '</tbody></table></div>';
    } else if (tab === 'credencial') {
      content = '<div class="grid two"><div class="detail-block"><span class="section-label">Credencial</span><div class="detail-grid" style="margin-top:10px"><div><dt class="detail-label">Folio</dt><dd class="mono">' + esc(specialist.credential) + '</dd></div><div><dt class="detail-label">Estado</dt><dd>' + U.pill(specialist.status) + '</dd></div><div><dt class="detail-label">Emitida</dt><dd>' + U.date(specialist.credentialIssued) + '</dd></div><div><dt class="detail-label">Vence</dt><dd>' + U.date(specialist.credentialExpires) + '</dd></div><div><dt class="detail-label">PIN de firma</dt><dd class="mono">' + (specialist.pin ? '••••' : 'Sin PIN') + '</dd></div><div><dt class="detail-label">Variantes</dt><dd>' + specialist.variants.map(esc).join(', ') + '</dd></div></div><div class="row" style="margin-top:13px"><button type="button" class="btn outline small" data-action="specialist-pin" data-id="' + U.attr(specialist.id) + '">' + icon('key') + 'Regenerar PIN</button><button type="button" class="btn ghost small" data-action="copy-credential" data-id="' + U.attr(specialist.id) + '">' + icon('copy') + 'Copiar folio</button></div></div><div class="detail-block"><span class="section-label">Alcance de firma</span><p style="margin-top:9px">Puede emitir dictamen sobre ' + specialist.variants.length + ' variante' + (specialist.variants.length === 1 ? '' : 's') + ', con un cupo simultáneo de ' + specialist.limit + ' registros. Sus decisiones quedan vinculadas a la cadena de auditoría.</p><div class="info-box" style="margin-top:11px">Credencial simulada para fines de demostración. No contiene datos personales reales.</div></div></div>';
    } else {
      content = '<div class="grid main-side"><div class="stack"><div class="grid three">' +
        U.kpiCard({ label: 'Pendientes', value: U.number(pending), note: 'de ' + specialist.limit + ' de cupo', icon: 'assignment', tone: pending > specialist.limit ? 'bad' : '', className: 'slim' }) +
        U.kpiCard({ label: 'Correcciones', value: U.number(corrections), note: 'requieren seguimiento', icon: 'undo', tone: 'warn', className: 'slim' }) +
        U.kpiCard({ label: 'Consenso', value: specialist.consensus.toFixed(1) + '%', note: U.number(specialist.reviewed) + ' dictámenes', icon: 'task_alt', tone: 'good', className: 'slim' }) +
      '</div><article class="card"><div class="card-head"><div><h2>Tareas asignadas</h2><p>Cola actual de esta credencial</p></div><a class="btn text small" href="' + link('seguimiento-validaciones', { q: specialist.name }) + '">Ver cola</a></div><div class="table-wrap"><table><thead><tr><th>Registro</th><th>Estado</th><th class="num">Antigüedad</th><th>Prioridad</th><th></th></tr></thead><tbody>' + (tasks.length ? tasks.slice(0, 8).map(function (task) {
        const record = S.recordById(task.recordId);
        return '<tr class="clickable" data-row="task" data-id="' + U.attr(task.id) + '"><td><div class="cell-main"><strong class="nahuatl">' + esc(record ? record.nahuatl : task.recordId) + '</strong><small>' + esc(record ? record.spanish : '') + '</small></div></td><td>' + U.pill(task.status) + '</td><td class="num">' + task.ageDays + ' d</td><td>' + U.pill(task.priority) + '</td><td class="cell-actions"><button type="button" class="icon-btn small" data-action="task-assign" data-id="' + U.attr(task.id) + '" aria-label="Reasignar">' + icon('swap') + '</button></td></tr>';
      }).join('') : emptyRow(5, 'Sin tareas asignadas.')) + '</tbody></table></div></article></div><div class="stack-sm"><article class="card card-pad"><span class="section-label">Carga actual</span><div class="row between" style="margin-top:9px"><strong style="font-size:1.65rem;color:var(--primary)">' + pending + '</strong><span class="tiny muted">de ' + specialist.limit + ' registros</span></div><div class="progress ' + (pending > specialist.limit ? 'bad' : loadPct > 80 ? 'warn' : '') + '" style="margin-top:10px"><span style="width:' + loadPct + '%"></span></div><p class="tiny muted" style="margin-top:9px">Tiempo medio de respuesta: ' + specialist.avgResponse.toFixed(1) + ' días.</p></article><article class="card card-pad"><span class="section-label">Contacto y adscripción</span><div class="detail-grid" style="margin-top:10px"><div><dt class="detail-label">Correo</dt><dd>' + esc(specialist.email) + '</dd></div><div><dt class="detail-label">Institución</dt><dd>' + esc(specialist.affiliation) + '</dd></div><div><dt class="detail-label">Alta</dt><dd>' + U.date(specialist.joined) + '</dd></div><div><dt class="detail-label">Última actividad</dt><dd>' + U.relative(specialist.lastActive) + '</dd></div></div></article><article class="card card-pad"><span class="section-label">Acciones de credencial</span><div class="stack-sm" style="margin-top:10px"><button type="button" class="btn outline" data-action="specialist-edit" data-id="' + U.attr(specialist.id) + '">' + icon('tune') + 'Editar asignaciones</button><button type="button" class="btn outline" data-action="' + (isActive ? 'specialist-pause' : 'specialist-resume') + '" data-id="' + U.attr(specialist.id) + '">' + icon(isActive ? 'pause' : 'play') + (isActive ? 'Pausar asignaciones' : 'Reactivar asignaciones') + '</button><button type="button" class="btn danger" data-action="specialist-revoke" data-id="' + U.attr(specialist.id) + '">' + icon('shield') + 'Revocar acreditación</button></div></article></div></div>';
    }
    return pageHead(ctx, 'Equipo lingüístico', 'Ficha de especialista', 'Trazabilidad de acreditación, carga y dictámenes de la credencial.', '<a class="btn outline" href="#/gestion-especialistas">' + icon('arrow_back') + 'Volver al equipo</a>' + copyInvitation + (readOnly ? '<span class="readonly-badge">' + icon('lock') + 'Solo lectura</span>' : '')) +
      '<section class="profile-hero">' + U.avatar(specialist.name, '', 'xl') + '<div class="grow"><div class="row wrap"><h1>' + esc(specialist.name) + '</h1>' + U.pill(specialist.status) + (specialist.field ? '<span class="pill info">Campo</span>' : '<span class="pill info">Acreditado</span>') + '</div><div class="profile-meta"><span>' + icon('mail') + esc(specialist.email) + '</span><span>' + icon('work') + esc(specialist.affiliation) + '</span><span>' + icon('location') + specialist.variants.map(esc).join(' · ') + '</span><span>' + icon('fingerprint') + esc(specialist.credential) + '</span></div><div class="profile-actions"><button type="button" class="btn outline small" data-action="specialist-edit" data-id="' + U.attr(specialist.id) + '">' + icon('tune') + 'Editar asignaciones</button><button type="button" class="btn ghost small" data-action="specialist-transfer" data-id="' + U.attr(specialist.id) + '">' + icon('swap') + 'Transferir carga</button><button type="button" class="btn ghost small" data-action="specialist-pin" data-id="' + U.attr(specialist.id) + '">' + icon('key') + 'Regenerar PIN</button></div></div><div class="metric-ring" style="--pct:' + specialist.consensus.toFixed(0) + '"><span>' + specialist.consensus.toFixed(1) + '%</span></div></section>' +
      '<div class="tabs" role="tablist">' + tabLink('resumen', 'Resumen') + tabLink('historial', 'Historial de dictámenes') + tabLink('credencial', 'Credencial') + '</div>' +
      '<section class="card"><div class="card-body">' + content + '</div></section>';
  }

  function takesSummary(record) {
    const takes = S.recordTakes(record);
    if (!record) return 'Sin registro';
    if (!record.speakerId) return takes.length ? '1 muestra histórica' : 'Sin tomas';
    const approved = takes.filter(function (take) { return take.status === 'Correcto'; }).length;
    return takes.length + '/3 tomas · ' + approved + '/3 validadas';
  }

  function relatedContributions(record) {
    const related = S.relatedContributions(record);
    if (!related.length) return '';
    const speakers = new Set(related.map(function (item) { return item.speakerId; })).size;
    return '<section class="drawer-section"><span class="section-label">Aportaciones de la misma expresión</span>' +
      '<p class="tiny muted">' + speakers + ' colaboradores · ' + esc(record.variant) + '</p><div class="stack-sm">' +
      related.map(function (item) {
        const heading = '<strong>' + esc(item.speakerId) + '</strong> ' + U.pill(item.status) +
          '<br><small>' + esc(takesSummary(item)) + '</small>';
        return item.id === record.id
          ? '<div class="detail-block" aria-current="true">' + heading + ' <small>Viendo historial</small></div>'
          : '<button type="button" class="btn outline" data-action="open-record" data-id="' + U.attr(item.id) +
            '"><span>' + heading + '<br>Ver historial</span></button>';
      }).join('') + '</div></section>';
  }

  function takeDetails(record) {
    const takes = S.recordTakes(record);
    return '<section class="drawer-section"><span class="section-label">Grabaciones</span><p class="tiny muted">' +
      esc(takesSummary(record)) + (record.simulated ? ' · Tomas simuladas' : '') + '</p><div class="stack-sm">' + takes.map(function (take, index) {
        const number = index + 1;
        const listening = take.audioId
          ? '<button type="button" class="btn outline" data-audio-file="' + U.attr(take.audioId) +
            '" aria-label="Cargar audio de la toma ' + number + '">Cargar audio</button>'
          : record.simulated ? '<small>Ejemplo de dictamen sin archivo de audio</small>' : '<small>Referencia histórica del prototipo</small>';
        return '<div class="detail-block"><div class="row between"><strong>' +
          (record.speakerId ? 'Toma ' + number + ' de 3' : 'Muestra histórica') +
          '</strong>' + U.pill(take.status) + (take.correction ? ' ' + U.pill('Corrección solicitada', 'warn') : '') + '</div><p class="tiny">' +
          esc(take.name || '') + ' · ' + formatAudioTime(take.duration) + '</p>' +
          (take.correction ? '<p class="tiny">' + esc(take.correction.reason) +
            ' ' + esc((take.correction.checks || []).join(' · ')) + '</p>' : '') + listening + '</div>';
      }).join('') + '</div></section>';
  }

  function registrosCorpus(ctx) {
    const search = q(ctx, 'q').toLowerCase();
    const status = q(ctx, 'status');
    const variant = q(ctx, 'variant');
    const type = q(ctx, 'type');
    const support = q(ctx, 'support', 'all');
    const arch = q(ctx, 'arch', 'active');
    let rows = S.state.records.filter(function (record) {
      const archived = Boolean(record.archived);
      const archMatch = arch === 'all' || (arch === 'archived' && archived) || (arch === 'active' && !archived);
      const supportMatch = support === 'all' || (support === 'complete' && Boolean(record.speakerId)) || (support === 'audio' && !record.speakerId && record.audio) || (support === 'noaudio' && !record.audio);
      const haystack = [record.id, record.nahuatl, record.spanish, record.community, record.source, record.speakerId, record.tags.join(' ')].join(' ').toLowerCase();
      return archMatch && supportMatch && (!search || haystack.indexOf(search) !== -1) && (!status || record.status === status) && (!variant || record.variant === variant) && (!type || record.type === type);
    });
    const sort = sortState(ctx, 'createdAt', 'desc');
    rows = sortRows(rows, sort.key, sort.dir, function (record) {
      if (sort.key === 'nahuatl') return record.nahuatl;
      if (sort.key === 'status') return record.status;
      if (sort.key === 'variant') return record.variant;
      return record.createdAt;
    });
    const page = pageSlice(rows, ctx, 12);
    const active = S.state.records.filter(function (record) { return !record.archived; }).length;
    return pageHead(ctx, 'Corpus lingüístico', 'Registros del corpus', 'Consulta las tres tomas por palabra o frase y colaborador, junto con el dictamen de cada toma.', '<button type="button" class="btn outline" data-action="export-records">' + icon('download') + 'Exportar CSV</button><button type="button" class="btn primary" data-action="new-record">' + icon('add') + 'Crear registro</button>') +
      '<section class="grid four">' +
        U.kpiCard({ label: 'Registros totales', value: U.number(S.state.records.length), note: active + ' activos · ' + S.state.records.filter(function (record) { return !record.archived && record.speakerId; }).length + ' conjuntos de tres', icon: 'menu_book', className: 'slim' }) +
        U.kpiCard({ label: 'Aprobados', value: U.number(S.state.records.filter(function (record) { return record.status === 'Aprobado'; }).length), note: 'aprobados según el protocolo de su registro', icon: 'verified', tone: 'good', className: 'slim' }) +
        U.kpiCard({ label: 'Pendientes', value: U.number(S.state.records.filter(function (record) { return record.status === 'Pendiente'; }).length), note: 'esperando dictamen', icon: 'hourglass', tone: 'warn', className: 'slim' }) +
        U.kpiCard({ label: 'Corrección', value: U.number(S.state.records.filter(function (record) { return record.status === 'Corrección'; }).length), note: 'requieren nueva revisión', icon: 'undo', className: 'slim' }) +
      '</section>' +
      '<section class="card">' +
        filterToolbar(searchField(ctx, 'Buscar por náhuatl, español, ID o comunidad…') + filterSelect(ctx, 'variant', 'Variante', [{ value: '', label: 'Todas' }].concat(S.state.variants.map(function (item) { return { value: item.name, label: item.name }; }))) + filterSelect(ctx, 'status', 'Estado', ['', 'Aprobado', 'Pendiente', 'Corrección', 'Parcial', 'Rechazado']) + filterSelect(ctx, 'type', 'Tipo', ['', 'Palabra', 'Frase', 'Frase ritual', 'Topónimo']) + filterSelect(ctx, 'support', 'Grabaciones', [{ value: 'all', label: 'Todas' }, { value: 'complete', label: 'Conjunto de tres' }, { value: 'audio', label: 'Muestra histórica' }, { value: 'noaudio', label: 'Sin tomas' }], 'all') + filterSelect(ctx, 'arch', 'Conservación', [{ value: 'active', label: 'Activos' }, { value: 'all', label: 'Todos' }, { value: 'archived', label: 'Archivados' }], 'active') + clearButton(ctx)) +
        '<div class="table-wrap"><table><thead><tr>' + U.sortHeader('Registro', 'nahuatl', sort.key, sort.dir) + U.sortHeader('Variante', 'variant', sort.key, sort.dir) + '<th>Tipo</th><th>Etiquetas</th>' + U.sortHeader('Estado', 'status', sort.key, sort.dir) + U.sortHeader('Ingreso', 'createdAt', sort.key, sort.dir) + '<th></th></tr></thead><tbody>' +
          (page.rows.length ? page.rows.map(function (record) {
            return '<tr class="clickable" data-row="record" data-id="' + U.attr(record.id) + '"><td><div class="cell-main"><strong class="nahuatl">' + esc(record.nahuatl) + '</strong><small>' + esc(record.spanish) + ' · ' + esc(record.id) + (record.speakerId ? ' · ' + esc(record.speakerId) : '') + '</small></div></td><td>' + esc(record.variant) + '</td><td><span class="tiny">' + esc(record.type) + '</span>' + ('<br><span class="tiny muted">' + esc(takesSummary(record)) + '</span>') + '</td><td><div class="chip-row">' + (record.tags.length ? record.tags.slice(0, 2).map(function (tag) { return '<span class="tag">' + esc(tag) + '</span>'; }).join('') : '<span class="muted tiny">Sin etiqueta</span>') + (record.tags.length > 2 ? '<span class="tag">+' + (record.tags.length - 2) + '</span>' : '') + '</div></td><td>' + U.pill(record.status) + '</td><td><span class="tiny muted">' + U.date(record.createdAt) + '</span></td><td class="cell-actions"><button type="button" class="icon-btn small" data-action="open-record" data-id="' + U.attr(record.id) + '" aria-label="Ver registro">' + icon('visibility') + '</button></td></tr>';
          }).join('') : emptyRow(7, 'No hay registros que coincidan con los filtros.')) +
        '</tbody></table></div>' + pager(ctx, page.total, page.page, 12) +
      '</section>';
  }

  function seguimientoValidaciones(ctx) {
    const search = q(ctx, 'q').toLowerCase();
    const status = q(ctx, 'status');
    const assign = q(ctx, 'assign');
    const own = S.actorSpecialist();
    const specialist = S.role() === 'specialist' && own ? own.id : q(ctx, 'specialist');
    const canOversee = S.canEdit('validation.oversee');
    const sort = sortState(ctx, 'ageDays', 'desc');
    let rows = S.queueRows().filter(function (task) {
      const haystack = [task.id, task.recordId, task.nahuatl, task.spanish, task.variant, task.specialist ? task.specialist.name : ''].join(' ').toLowerCase();
      const assignMatch = !assign || (assign === 'unassigned' && !task.specialistId) || (assign === 'assigned' && task.specialistId) || (assign === 'overdue' && task.ageDays >= 10) || (assign === 'flagged' && task.flag);
      return (!search || haystack.indexOf(search) !== -1) && (!status || task.status === status) && (!specialist || task.specialistId === specialist) && assignMatch;
    });
    rows = sortRows(rows, sort.key, sort.dir, function (task) {
      if (sort.key === 'nahuatl') return task.nahuatl;
      if (sort.key === 'status') return task.status;
      if (sort.key === 'specialist') return task.specialist ? task.specialist.name : '';
      if (sort.key === 'priority') return task.priority;
      if (sort.key === 'ageDays') return task.ageDays;
      return task.id;
    });
    const page = pageSlice(rows, ctx, 12);
    const scopedTasks = specialist ? S.tasksFor(specialist) : null;
    const kpis = scopedTasks ? {
      pending: scopedTasks.filter(function (task) { return task.status === 'Pendiente'; }).length,
      corrections: scopedTasks.filter(function (task) { return task.status === 'Corrección'; }).length,
      unassigned: 0,
      aging: scopedTasks.filter(function (task) { return task.status === 'Pendiente' && task.ageDays >= 10; }).length
    } : S.validationKpis();
    const specialistFilter = S.role() === 'specialist'
      ? '<span class="pill info">' + icon('person') + ' Mi cola</span>'
      : filterSelect(ctx, 'specialist', 'Especialista', [{ value: '', label: 'Todos' }].concat(S.fieldSpecialists().map(function (item) { return { value: item.id, label: item.name }; })));
    return pageHead(ctx, 'Calidad lingüística', 'Seguimiento de validaciones', S.role() === 'specialist' ? 'Consulta únicamente las tareas asignadas a ti y solicita apoyo cuando una carga requiera reasignación.' : 'Prioriza la cola, reasigna cargas con justificación y detecta registros estancados.', '<button type="button" class="btn outline" data-action="export-queue">' + icon('download') + 'Exportar cola</button>' + (canOversee ? '<button type="button" class="btn primary" data-action="balance-queue">' + icon('swap') + 'Equilibrar carga</button>' : '')) +
      '<section class="grid four">' +
        U.kpiCard({ label: specialist ? 'Mis pendientes' : 'Pendientes', value: U.number(kpis.pending), note: 'en espera de dictamen', icon: 'hourglass', tone: 'warn', className: 'slim' }) +
        U.kpiCard({ label: specialist ? 'Mis correcciones' : 'Correcciones', value: U.number(kpis.corrections), note: 'devueltas al equipo', icon: 'undo', className: 'slim' }) +
        U.kpiCard({ label: specialist ? 'Mi carga asignada' : 'Sin asignar', value: U.number(specialist ? scopedTasks.length : kpis.unassigned), note: specialist ? 'tareas bajo tu responsabilidad' : 'requieren distribuirse', icon: 'assignment', className: 'slim' }) +
        U.kpiCard({ label: 'Antigüedad > 10 días', value: U.number(kpis.aging), note: 'prioridad operativa', icon: 'warning', tone: 'bad', className: 'slim' }) +
      '</section>' +
      (kpis.aging ? '<div class="warning-box"><strong>' + kpis.aging + ' tareas superan el umbral de 10 días.</strong> ' + (canOversee ? 'El balanceo automático distribuye primero los registros más antiguos entre especialistas activos.' : 'Solicita apoyo a administración si tu carga no permite atenderlas a tiempo.') + '</div>' : '') +
      '<section class="card">' +
        filterToolbar(searchField(ctx, 'Buscar por registro, variante o especialista…') + filterSelect(ctx, 'status', 'Estado', ['', 'Pendiente', 'Corrección', 'Parcial', 'Aprobado', 'Rechazado']) + filterSelect(ctx, 'assign', 'Asignación', [{ value: '', label: 'Todas' }, { value: 'unassigned', label: 'Sin asignar' }, { value: 'assigned', label: 'Asignadas' }, { value: 'overdue', label: 'Antigüedad > 10 d' }, { value: 'flagged', label: 'Prioridad alta' }]) + specialistFilter + '<div class="grow"></div>' + clearButton(ctx)) +
        '<div class="table-wrap"><table><thead><tr><th>Tarea</th>' + U.sortHeader('Registro', 'nahuatl', sort.key, sort.dir) + '<th>Variante</th>' + U.sortHeader('Estado', 'status', sort.key, sort.dir) + U.sortHeader('Especialista', 'specialist', sort.key, sort.dir) + U.sortHeader('Antigüedad', 'ageDays', sort.key, sort.dir) + U.sortHeader('Prioridad', 'priority', sort.key, sort.dir) + '<th></th></tr></thead><tbody>' +
          (page.rows.length ? page.rows.map(function (task) {
            return '<tr class="clickable" data-row="task" data-id="' + U.attr(task.id) + '"><td><span class="cell-id">' + esc(task.id) + '</span><br><span class="tiny muted">' + U.relative(task.requestedAt) + '</span></td><td><div class="cell-main"><strong class="nahuatl">' + esc(task.nahuatl) + '</strong><small>' + esc(task.spanish) + '</small><small>' + esc(takesSummary(task.record)) + '</small></div></td><td>' + esc(task.variant) + '</td><td>' + U.pill(task.status) + '</td><td>' + (task.specialist ? nameCell(task.specialist.name, task.specialist.affiliation) : '<span class="pill wait">Sin asignar</span>') + '</td><td><span class="' + (task.ageDays >= 10 ? 'warn-text' : 'muted') + '">' + task.ageDays + ' d</span></td><td>' + U.pill(task.priority) + '</td><td class="cell-actions"><button type="button" class="icon-btn small" data-action="task-assign" data-id="' + U.attr(task.id) + '" aria-label="Reasignar tarea">' + icon('swap') + '</button><button type="button" class="icon-btn small" data-action="open-record" data-id="' + U.attr(task.recordId) + '" aria-label="Ver registro">' + icon('visibility') + '</button></td></tr>';
          }).join('') : emptyRow(8, 'No hay tareas que coincidan con los filtros.')) + '</tbody></table></div>' + pager(ctx, page.total, page.page, 12) +
      '</section>';
  }

  function gestionCatalogos(ctx) {
    const tab = q(ctx, 'tab', 'etiquetas');
    const labels = S.labelRows();
    const activeLabels = labels.filter(function (label) { return label.status === 'Activa'; });
    function tabLink(name, label, count) {
      return '<a href="' + withParams(ctx, { tab: name, page: null }) + '" class="' + (tab === name ? 'active' : '') + '" role="tab" aria-selected="' + (tab === name ? 'true' : 'false') + '">' + label + '<span class="count">' + count + '</span></a>';
    }
    let body = '';
    if (tab === 'categorias') {
      const search = q(ctx, 'q').toLowerCase();
      const rows = S.categoryRows().filter(function (row) { return !search || row.name.toLowerCase().indexOf(search) !== -1; });
      body = '<div class="card">' + filterToolbar(searchField(ctx, 'Buscar categoría…') + '<div class="grow"></div>' + clearButton(ctx)) + '<div class="table-wrap"><table><thead><tr><th>Categoría</th><th class="num">Etiquetas</th><th class="num">Activas</th><th class="num">Registros</th><th>Custodio principal</th><th></th></tr></thead><tbody>' + rows.map(function (row) {
        return '<tr><td><strong>' + esc(row.name) + '</strong></td><td class="num">' + row.labels + '</td><td class="num">' + row.active + '</td><td class="num">' + U.number(row.records) + '</td><td>' + esc(row.owner) + '</td><td class="cell-actions"><button type="button" class="icon-btn small" data-action="new-label" data-category="' + U.attr(row.name) + '" aria-label="Crear etiqueta en esta categoría">' + icon('add') + '</button></td></tr>';
      }).join('') + '</tbody></table></div></div>';
    } else if (tab === 'variantes') {
      const variants = S.variantRows();
      body = '<div class="stack">' + (S.can('config.manage') ? '<div class="row end"><button type="button" class="btn primary small" data-action="new-variant">' + icon('add') + 'Añadir variante</button></div>' : '') + '<div class="variant-cards">' + variants.map(function (variant) {
        return '<article class="variant-card"><header><h3>' + esc(variant.name) + '</h3><span class="dot" style="width:9px;height:9px;border-radius:50%;background:' + U.attr(variant.color) + '"></span></header><span class="big">' + U.number(variant.records) + '</span><small>registros activos · ' + variant.pct.toFixed(1) + '%</small><div class="progress"><span style="width:' + variant.pct.toFixed(1) + '%"></span></div><div class="row between"><small>' + variant.specialists + ' especialistas</small><small>meta ' + U.number(variant.target) + '</small></div></article>';
      }).join('') + '</div></div>';
    } else {
      const search = q(ctx, 'q').toLowerCase();
      const category = q(ctx, 'category');
      const status = q(ctx, 'status');
      const sort = sortState(ctx, 'records', 'desc');
      let rows = labels.filter(function (label) {
        return (!search || [label.tag, label.criterion, label.owner, label.category].join(' ').toLowerCase().indexOf(search) !== -1) && (!category || label.category === category) && (!status || label.status === status);
      });
      rows = sortRows(rows, sort.key, sort.dir, function (label) {
        if (sort.key === 'tag') return label.tag;
        if (sort.key === 'category') return label.category;
        if (sort.key === 'status') return label.status;
        if (sort.key === 'audio') return label.audio;
        return label.records;
      });
      const page = pageSlice(rows, ctx, 12);
      body = '<div class="card">' + filterToolbar(searchField(ctx, 'Buscar etiqueta, criterio o custodio…') + filterSelect(ctx, 'category', 'Categoría', [{ value: '', label: 'Todas' }].concat(S.state.categories.map(function (name) { return { value: name, label: name }; }))) + filterSelect(ctx, 'status', 'Estado', ['', 'Activa', 'En desuso']) + '<div class="grow"></div>' + clearButton(ctx)) + '<div class="table-wrap"><table><thead><tr>' + U.sortHeader('Etiqueta', 'tag', sort.key, sort.dir) + U.sortHeader('Categoría', 'category', sort.key, sort.dir) + '<th>Criterio</th><th>Custodio</th>' + U.sortHeader('Estado', 'status', sort.key, sort.dir) + U.sortHeader('Registros', 'records', sort.key, sort.dir) + U.sortHeader('Audio', 'audio', sort.key, sort.dir) + '<th></th></tr></thead><tbody>' + (page.rows.length ? page.rows.map(function (label) {
        return '<tr class="clickable" data-row="label" data-id="' + U.attr(label.tag) + '"><td><span class="tag">' + esc(label.tag) + '</span>' + (label.mergedInto ? '<br><span class="tiny muted">fusionada en ' + esc(label.mergedInto) + '</span>' : '') + '</td><td>' + esc(label.category) + '</td><td><span class="tiny">' + esc(label.criterion) + '</span></td><td>' + esc(label.owner) + '</td><td>' + U.pill(label.status) + '</td><td class="num">' + U.number(label.records) + '</td><td class="num">' + U.number(label.audio) + '</td><td class="cell-actions"><button type="button" class="icon-btn small" data-action="label-edit" data-id="' + U.attr(label.tag) + '" aria-label="Editar etiqueta">' + icon('edit') + '</button><button type="button" class="icon-btn small" data-action="' + (label.status === 'Activa' ? 'label-pause' : 'label-activate') + '" data-id="' + U.attr(label.tag) + '" aria-label="' + (label.status === 'Activa' ? 'Pausar etiqueta' : 'Reactivar etiqueta') + '">' + icon(label.status === 'Activa' ? 'pause' : 'play') + '</button></td></tr>';
      }).join('') : emptyRow(8)) + '</tbody></table></div>' + pager(ctx, page.total, page.page, 12) + '</div>';
    }
    return pageHead(ctx, 'Curaduría del corpus', 'Gestión de catálogos', 'Mantén etiquetas, categorías y variantes consistentes antes de publicar nuevos materiales.', '<button type="button" class="btn outline" data-action="merge-label">' + icon('swap') + 'Fusionar etiquetas</button><button type="button" class="btn primary" data-action="new-label">' + icon('add') + 'Crear etiqueta</button>') +
      '<section class="grid four">' +
        U.kpiCard({ label: 'Etiquetas', value: U.number(labels.length), note: activeLabels.length + ' activas · ' + (labels.length - activeLabels.length) + ' en desuso', icon: 'description', className: 'slim' }) +
        U.kpiCard({ label: 'Categorías', value: U.number(S.state.categories.length), note: 'dominios temáticos', icon: 'account_tree', className: 'slim' }) +
        U.kpiCard({ label: 'Variantes', value: U.number(S.state.variants.length), note: 'variantes lingüísticas', icon: 'language', className: 'slim' }) +
        U.kpiCard({ label: 'Etiquetas con audio', value: U.number(labels.reduce(function (sum, label) { return sum + label.audio; }, 0)), note: 'registros con audio en las etiquetas · incluye muestras históricas', icon: 'play_circle', tone: 'good', className: 'slim' }) +
      '</section>' +
      '<div class="tabs" role="tablist">' + tabLink('etiquetas', 'Etiquetas', labels.length) + tabLink('categorias', 'Categorías', S.state.categories.length) + tabLink('variantes', 'Variantes', S.state.variants.length) + '</div>' + body;
  }

  function importacionesDatos(ctx) {
    const search = q(ctx, 'q').toLowerCase();
    const status = q(ctx, 'status');
    const batchFilter = q(ctx, 'batch');
    let rows = S.state.batches.filter(function (batch) {
      return (!search || [batch.id, batch.source, batch.institution, batch.variant].join(' ').toLowerCase().indexOf(search) !== -1) && (!status || batch.status === status) && (!batchFilter || batch.id === batchFilter);
    });
    rows = sortRows(rows, 'date', 'desc', function (batch) { return batch.createdOrder; });
    const page = pageSlice(rows, ctx, 10);
    const kpis = S.batchKpis();
    const focusedBatch = batchFilter ? S.batchById(batchFilter) : null;
    return pageHead(ctx, 'Ingesta de datos', 'Importaciones', 'Verifica procedencia, mapeos y omisiones antes de incorporar lotes al corpus.', '<button type="button" class="btn outline" data-action="sync-services">' + icon('refresh') + 'Sincronizar</button><button type="button" class="btn primary" data-action="new-import">' + icon('upload') + 'Nueva importación</button>', '<span class="row">' + icon('schedule') + 'Última sincronización: ' + U.relative(S.state.ui.lastSyncAt) + '</span>') +
      (focusedBatch ? '<div class="warning-box"><strong>Sanitizador enfocado en ' + esc(focusedBatch.id) + '.</strong> ' + esc(focusedBatch.source) + ' conserva ' + U.number(focusedBatch.omitted) + ' registros omitidos. <a class="btn text small" href="' + withParams(ctx, { batch: null }) + '">Ver todos los lotes</a></div>' : '') +
      '<section class="grid four">' +
        U.kpiCard({ label: 'Lotes totales', value: U.number(kpis.total), note: kpis.current + ' en curso', icon: 'cloud_sync', className: 'slim' }) +
        U.kpiCard({ label: 'Registros procesados', value: U.number(kpis.terms), note: 'en todos los lotes', icon: 'database', className: 'slim' }) +
        U.kpiCard({ label: 'Registros omitidos', value: U.number(kpis.omitted), note: 'por validación de esquema', icon: 'warning', tone: 'warn', className: 'slim' }) +
        U.kpiCard({ label: 'Tasa de omisión', value: kpis.omissionRate.toFixed(1) + '%', note: 'objetivo menor a 2%', icon: 'analytics', tone: kpis.omissionRate > 2 ? 'warn' : 'good', className: 'slim' }) +
      '</section>' +
      '<div class="info-box"><div class="row"><span class="icon-bubble">' + icon('shield') + '</span><div class="grow"><strong>Sanitizador activo.</strong> Cada lote conserva suma SHA-256, esquema JSON-LD y trazabilidad de registros omitidos antes de publicarse.</div><button type="button" class="btn text small" data-action="sync-services">Verificar servicios</button></div></div>' +
      '<section class="card">' +
        filterToolbar(searchField(ctx, 'Buscar lote, fuente o institución…') + filterSelect(ctx, 'status', 'Estado', ['', 'Completado', 'En validación', 'Completado con advertencias', 'Fallido']) + '<div class="grow"></div>' + clearButton(ctx)) +
        '<div class="table-wrap"><table><thead><tr><th>Lote</th><th>Procedencia</th><th>Variante</th><th class="num">Registros</th><th class="num">Omitidos</th><th>Estado</th><th>Fecha</th><th>Hash</th><th></th></tr></thead><tbody>' + (page.rows.length ? page.rows.map(function (batch) {
          return '<tr class="clickable" data-row="batch" data-id="' + U.attr(batch.id) + '"><td><span class="cell-id">' + esc(batch.id) + '</span>' + (batch.current ? '<br><span class="pill info">Actual</span>' : '') + '</td><td><div class="cell-main"><strong>' + esc(batch.source) + '</strong><small>' + esc(batch.institution) + ' · ' + esc(batch.license) + '</small></div></td><td>' + esc(batch.variant) + '</td><td class="num">' + U.number(batch.records) + '</td><td class="num">' + (batch.omitted ? '<span class="warn-text">' + batch.omitted + '</span>' : '0') + '</td><td>' + U.pill(batch.status) + '</td><td><span class="tiny muted">' + U.date(batch.date) + '</span></td><td><span class="mono tiny">' + esc(batch.hash.slice(0, 10)) + '…</span></td><td class="cell-actions"><button type="button" class="icon-btn small" data-action="open-batch" data-id="' + U.attr(batch.id) + '" aria-label="Ver lote">' + icon('visibility') + '</button></td></tr>';
        }).join('') : emptyRow(9, 'No hay lotes que coincidan con los filtros.')) + '</tbody></table></div>' + pager(ctx, page.total, page.page, 10) +
      '</section>';
  }

  function bitacoraAuditoria(ctx) {
    const search = q(ctx, 'q').toLowerCase();
    const category = q(ctx, 'category');
    const result = q(ctx, 'result');
    const ownOnly = S.role() === 'specialist';
    const actor = ownOnly ? S.actor().id : q(ctx, 'actor');
    let rows = S.state.audit.filter(function (event) {
      return (!search || [event.id, event.actorName, event.action, event.entity, event.category, event.justification].join(' ').toLowerCase().indexOf(search) !== -1) && (!category || event.category === category) && (!result || event.result === result) && (!actor || event.actorId === actor);
    });
    const sort = sortState(ctx, 'timestamp', 'desc');
    rows = sortRows(rows, sort.key, sort.dir, function (event) {
      if (sort.key === 'actor') return event.actorName;
      if (sort.key === 'category') return event.category;
      if (sort.key === 'result') return event.result;
      return event.timestamp;
    });
    const page = pageSlice(rows, ctx, 15);
    const kpis = S.auditKpis();
    const categories = Array.from(new Set(S.state.audit.map(function (event) { return event.category; }))).sort();
    const actors = Array.from(new Map(S.state.audit.map(function (event) { return [event.actorId, event.actorName]; })).entries()).sort(function (a, b) { return a[1].localeCompare(b[1], 'es', { sensitivity: 'base' }); });
    const actorFilter = ownOnly
      ? '<span class="pill info">' + icon('person') + ' Solo mis eventos</span>'
      : filterSelect(ctx, 'actor', 'Actor', [{ value: '', label: 'Todos' }].concat(actors.map(function (entry) { return { value: entry[0], label: entry[1] }; })));
    return pageHead(ctx, 'Gobierno y trazabilidad', 'Bitácora de auditoría', ownOnly ? 'Consulta los eventos generados por tu propia actividad en la plataforma.' : 'Cada acción sensible queda encadenada criptográficamente y disponible para revisión.', '<button type="button" class="btn outline" data-action="audit-export">' + icon('download') + 'Exportar CSV</button><button type="button" class="btn outline" data-action="audit-verify">' + icon('shield') + 'Verificar integridad</button>') +
      '<section class="grid four">' +
        U.kpiCard({ label: 'Eventos en 24 h', value: U.number(kpis.events), note: 'actividad registrada', icon: 'history', className: 'slim' }) +
        U.kpiCard({ label: 'Dictámenes', value: U.number(kpis.dictamens), note: 'decisiones lingüísticas', icon: 'fact_check', tone: 'good', className: 'slim' }) +
        U.kpiCard({ label: 'Cambios de rol', value: U.number(kpis.roleChanges), note: 'requieren revisión', icon: 'admin_panel_settings', tone: 'warn', className: 'slim' }) +
        U.kpiCard({ label: 'Alertas', value: U.number(kpis.alerts), note: 'eventos de seguridad', icon: 'warning', tone: 'bad', className: 'slim' }) +
      '</section>' +
      '<section class="card"><div class="toolbar"><span class="pill info">' + icon('lock') + 'Cadena íntegra · SHA-256</span><span class="tiny muted">Los eventos son inmutables; las correcciones generan un nuevo evento.</span></div>' +
        filterToolbar(searchField(ctx, 'Buscar evento, actor, entidad o justificación…') + filterSelect(ctx, 'category', 'Categoría', [{ value: '', label: 'Todas' }].concat(categories.map(function (item) { return { value: item, label: item }; }))) + filterSelect(ctx, 'result', 'Resultado', ['', 'Completado', 'Aprobado', 'Procesados', 'Invitación enviada', 'Alerta', 'Rechazado', 'Completado con advertencias']) + actorFilter + '<div class="grow"></div>' + clearButton(ctx)) +
        '<div class="table-wrap"><table><thead><tr>' + U.sortHeader('Evento', 'timestamp', sort.key, sort.dir) + '<th>Acción</th>' + U.sortHeader('Actor', 'actor', sort.key, sort.dir) + '<th>Entidad</th>' + U.sortHeader('Categoría', 'category', sort.key, sort.dir) + U.sortHeader('Resultado', 'result', sort.key, sort.dir) + '<th>Hash</th><th></th></tr></thead><tbody>' + (page.rows.length ? page.rows.map(function (event) {
          return '<tr class="clickable" data-row="event" data-id="' + U.attr(event.id) + '"><td><span class="cell-id">' + esc(event.id) + '</span><br><span class="tiny muted">' + U.dateTime(event.timestamp) + '</span></td><td><div class="cell-main"><strong>' + esc(event.action.replace(/_/g, ' ')) + '</strong><small>' + esc(event.entityType) + '</small></div></td><td>' + esc(event.actorName) + '</td><td><span class="tiny">' + esc(event.entity) + '</span></td><td><span class="tag">' + esc(event.category) + '</span></td><td>' + U.pill(event.result) + '</td><td><span class="mono tiny">' + esc(event.hash.slice(0, 9)) + '…</span></td><td class="cell-actions"><button type="button" class="icon-btn small" data-action="open-event" data-id="' + U.attr(event.id) + '" aria-label="Ver evento">' + icon('visibility') + '</button></td></tr>';
        }).join('') : emptyRow(8)) + '</tbody></table></div>' + pager(ctx, page.total, page.page, 15) +
      '</section>';
  }

  function configuracionPlataforma(ctx) {
    const readonly = !S.canEdit('config.manage');
    const config = S.state.config;
    const storage = S.storageInfo();
    const tab = q(ctx, 'tab', 'permisos');
    const disabled = readonly ? ' disabled' : '';
    function permissionCell(row, role) {
      const value = row[role] || '—';
      const options = ['—', 'Total', 'Lectura', 'Dictamina', 'Sugerencia', 'Solicitud', 'Auditoría', 'Propios'];
      if (readonly) return '<span class="tiny">' + esc(value) + '</span>';
      return '<select data-rbac="' + U.attr(row.id) + '" data-role="' + role + '">' + options.map(function (option) { return '<option value="' + U.attr(option) + '"' + (option === value ? ' selected' : '') + '>' + esc(option) + '</option>'; }).join('') + '</select>';
    }
    return pageHead(ctx, 'Gobierno de la plataforma', 'Configuración', 'Ajusta permisos, políticas de preservación, notificaciones e integraciones del corpus.', (readonly ? '<span class="readonly-badge">' + icon('lock') + 'Tu rol tiene acceso de lectura</span>' : '<button type="button" class="btn outline" data-action="export-config">' + icon('download') + 'Exportar configuración</button><button type="submit" form="config-form" class="btn primary">' + icon('save') + 'Guardar cambios</button>')) +
      '<div class="tabs" role="tablist"><a href="' + withParams(ctx, { tab: 'general' }) + '" role="tab" aria-selected="' + (tab === 'general' ? 'true' : 'false') + '" class="' + (tab === 'general' ? 'active' : '') + '">General</a><a href="' + withParams(ctx, { tab: 'permisos' }) + '" role="tab" aria-selected="' + (tab === 'permisos' ? 'true' : 'false') + '" class="' + (tab === 'permisos' ? 'active' : '') + '">Permisos</a><a href="' + withParams(ctx, { tab: 'integraciones' }) + '" role="tab" aria-selected="' + (tab === 'integraciones' ? 'true' : 'false') + '" class="' + (tab === 'integraciones' ? 'active' : '') + '">Servicios e integraciones</a></div>' +
      (readonly ? '<div class="info-box">' + icon('info') + ' Puedes consultar la configuración, pero solo un administrador puede modificarla. Los cambios quedan registrados en la bitácora.</div>' : '') +
      '<form id="config-form" data-form="config" data-config-tab="' + U.attr(tab) + '" class="stack">' +
        '<section class="grid two config-panel config-general"><article class="card"><div class="card-head"><div><h2>Políticas de preservación</h2><p>Reglas no destructivas para registros y dictámenes</p></div><span class="pill good">' + esc(config.matrixVersion) + '</span></div><div class="card-body"><div class="stack-sm">' +
          '<label class="switch"><input type="checkbox" name="preserveDictamens"' + (config.policies.preserveDictamens ? ' checked' : '') + disabled + '><span class="track"></span>Preservar dictámenes aunque se revoque una credencial</label>' +
          '<label class="switch"><input type="checkbox" name="anonymizeCollaborators"' + (config.policies.anonymizeCollaborators ? ' checked' : '') + disabled + '><span class="track"></span>Anonimizar identidades de colaboradores protegidos</label>' +
          '<label class="switch"><input type="checkbox" name="allowCorrections"' + (config.policies.allowCorrections ? ' checked' : '') + disabled + '><span class="track"></span>Permitir correcciones después del dictamen</label>' +
          '<label class="switch"><input type="checkbox" name="specialistMerges"' + (config.policies.specialistMerges ? ' checked' : '') + disabled + '><span class="track"></span>Permitir propuestas de fusión a especialistas</label>' +
          '<label class="switch"><input type="checkbox" name="dualApprovalRevoke"' + (config.policies.dualApprovalRevoke ? ' checked' : '') + disabled + '><span class="track"></span>Requerir doble aprobación para revocar roles</label>' +
          '<div class="form-grid" style="margin-top:8px"><label class="field"><span>Retención de datos (días)</span><input type="number" min="30" name="retentionDays" value="' + U.attr(config.policies.retentionDays) + '"' + disabled + '></label><label class="field"><span>SLA de revisión (días)</span><input type="number" min="1" name="reviewSlaDays" value="' + U.attr(config.policies.reviewSlaDays) + '"' + disabled + '></label></div>' +
        '</div></div></article>' +
        '<article class="card"><div class="card-head"><div><h2>Notificaciones</h2><p>Alertas operativas y resúmenes por correo</p></div></div><div class="card-body"><div class="stack-sm">' +
          '<label class="switch"><input type="checkbox" name="emailDigest"' + (config.notifications.emailDigest ? ' checked' : '') + disabled + '><span class="track"></span>Enviar resumen periódico por correo</label>' +
          '<label class="switch"><input type="checkbox" name="criticalAlerts"' + (config.notifications.criticalAlerts ? ' checked' : '') + disabled + '><span class="track"></span>Notificar alertas críticas de inmediato</label>' +
          '<label class="switch"><input type="checkbox" name="notifyReassignments"' + (config.notifications.notifyReassignments ? ' checked' : '') + disabled + '><span class="track"></span>Notificar reasignaciones de carga</label>' +
          '<label class="switch"><input type="checkbox" name="notifyImports"' + (config.notifications.notifyImports ? ' checked' : '') + disabled + '><span class="track"></span>Notificar resultados de importación</label>' +
          '<div class="form-grid" style="margin-top:8px"><label class="field"><span>Frecuencia</span><select name="digestFrequency"' + disabled + '>' + ['Diario', 'Semanal', 'Mensual'].map(function (option) { return '<option' + (config.notifications.digestFrequency === option ? ' selected' : '') + '>' + option + '</option>'; }).join('') + '</select></label><label class="field"><span>Umbral de antigüedad (días)</span><input type="number" min="1" name="agingThreshold" value="' + U.attr(config.notifications.agingThreshold) + '"' + disabled + '></label></div>' +
        '</div></div></article></section>' +
        '<section class="card config-panel config-permissions" id="permisos"><div class="card-head"><div><h2>Matriz de permisos RBAC</h2><p>Capacidades por rol · los cambios se auditan al guardar</p></div><span class="pill info">' + esc(config.matrixVersion) + '</span></div><div class="table-wrap"><table class="config-matrix"><thead><tr><th>Capacidad</th><th>Administrador</th><th>Especialista</th><th>Colaborador</th></tr></thead><tbody>' + config.rbac.map(function (row) {
          return '<tr><td><strong>' + esc(row.label) + '</strong><br><span class="tiny muted mono">' + esc(row.id) + '</span></td><td>' + permissionCell(row, 'admin') + '</td><td>' + permissionCell(row, 'specialist') + '</td><td>' + permissionCell(row, 'collaborator') + '</td></tr>';
        }).join('') + '</tbody></table></div></section>' +
        '<section class="grid main-side config-panel config-integrations"><article class="card" id="integraciones"><div class="card-head"><div><h2>Servicios de plataforma</h2><p>Latencia y estado de los componentes internos</p></div><button type="button" class="btn outline small" data-action="refresh-services">' + icon('refresh') + 'Verificar</button></div><div class="table-wrap"><table><thead><tr><th>Servicio</th><th>Estado</th><th class="num">Latencia</th><th>Detalle</th></tr></thead><tbody>' + config.services.map(function (service) {
          return '<tr><td><strong>' + esc(service.name) + '</strong></td><td>' + U.pill(service.status) + '</td><td class="num">' + service.latency + ' ms</td><td><span class="tiny muted">' + esc(service.detail) + '</span></td></tr>';
        }).join('') + '</tbody></table></div></article><article class="card"><div class="card-head"><div><h2>Integraciones</h2><p>Repositorios externos conectados</p></div></div><div class="card-body"><div class="stack-sm">' + config.integrations.map(function (integration) {
          return '<div class="language-row"><span class="status-dot ' + (integration.status === 'Conectado' ? '' : 'warn') + '"></span><div class="grow"><strong>' + esc(integration.name) + '</strong><small>' + esc(integration.detail) + ' · ' + U.relative(integration.last) + '</small></div>' + U.pill(integration.status) + '</div>';
        }).join('') + '</div></div></article></section>' +
      '</form>' +
      '<section class="grid three"><article class="card card-pad"><span class="section-label">Variantes lingüísticas</span><div class="stack-sm" style="margin-top:10px">' + S.state.variants.map(function (variant) { return '<div class="row between"><span class="row"><span class="dot" style="width:8px;height:8px;border-radius:50%;background:' + U.attr(variant.color) + '"></span>' + esc(variant.name) + '</span><span class="tiny muted">' + U.number(variant.target) + ' meta</span></div>'; }).join('') + '</div><button type="button" class="btn outline small" style="margin-top:12px" data-action="new-variant"' + (readonly ? ' disabled' : '') + '>' + icon('add') + 'Añadir variante</button></article><article class="card card-pad"><span class="section-label">Almacenamiento de la demo</span><div class="row" style="margin-top:10px"><strong style="font-size:1.45rem;color:var(--primary)">' + (storage.bytes / 1024).toFixed(0) + ' KB</strong><span class="pill ' + (storage.memoryOnly ? 'wait' : 'good') + '">' + (storage.memoryOnly ? 'Memoria' : 'Sesión') + '</span></div><p class="tiny muted" style="margin-top:8px">Clave: <span class="mono">' + esc(storage.key) + '</span>. Los cambios se conservan al recargar la pestaña.</p><button type="button" class="btn danger small" style="margin-top:12px" data-action="reset-demo">' + icon('refresh') + 'Restablecer datos de demo</button></article><article class="card card-pad"><span class="section-label">Última configuración</span><div class="row" style="margin-top:10px"><strong>' + (config.lastSaved ? U.dateTime(config.lastSaved) : 'Sin cambios en esta sesión') + '</strong></div><p class="tiny muted" style="margin-top:8px">Los guardados generan un evento AUD con el antes y después de la configuración.</p></article></section>';
  }

  function notFound(ctx) {
    return pageHead(ctx, 'Navegación', 'Página no encontrada', 'La ruta solicitada no existe en este prototipo.') + '<section class="card card-pad">' + U.emptyState('Ruta desconocida', 'Vuelve al panel de administración para continuar.', '<a class="btn primary" href="#/panel-administracion">Ir al panel</a>') + '</section>';
  }

  function denied(ctx) {
    const messages = {
      specialist: 'Tu rol puede consultar registros, dictaminar y revisar sus propios eventos, pero no administrar cuentas ni importaciones.',
      collaborator: 'El rol de colaborador captura registros desde la app de campo; no tiene acceso a la consola administrativa.'
    };
    return '<section class="card access-denied">' + icon('lock') + '<span class="eyebrow">Acceso restringido</span><h1>Esta sección requiere otro rol</h1><p class="muted">' + esc(messages[S.role()] || 'No tienes permisos para esta sección.') + '</p><div class="page-actions"><a class="btn primary" href="#/panel-administracion">Volver al panel</a><button type="button" class="btn outline" data-action="role-demo" data-role="admin">Cambiar a administrador</button></div></section>';
  }

  function modal(options) {
    const id = options.id || 'modal-' + Date.now();
    const size = options.wide ? ' wide' : options.small ? ' small' : '';
    return '<div class="modal-wrap"><div class="modal' + size + '" role="dialog" aria-modal="true" aria-labelledby="' + id + '-title"><header class="modal-head">' + (options.icon ? '<span class="icon-bubble ' + (options.tone || '') + '">' + icon(options.icon) + '</span>' : '') + '<div class="grow"><h2 id="' + id + '-title">' + esc(options.title) + '</h2>' + (options.subtitle ? '<p>' + esc(options.subtitle) + '</p>' : '') + '</div><button type="button" class="icon-btn" data-action="close-overlay" aria-label="Cerrar">' + icon('close') + '</button></header><div class="modal-body">' + options.body + '</div>' + (options.footer ? '<footer class="modal-foot">' + options.footer + '</footer>' : '') + '</div></div>';
  }

  function inviteUserModal(presetRole) {
    const variantOptions = S.state.variants.map(function (variant) { return U.checkbox(variant.name, 'variants', false, variant.name); }).join('');
    return modal({
      title: 'Invitar usuario',
      subtitle: 'Prepara una invitación de demostración con un enlace opcional para Android.',
      icon: 'person_add',
      body: '<form id="invite-user-form" data-form="invite-user" class="form-grid"><label class="field full"><span>Nombre completo</span><input name="name" required placeholder="Ej. Mtra. Nelly Amezcua"></label><label class="field"><span>Edad</span><input name="age" type="number" min="1" max="120" step="1" required></label><label class="field"><span>Género</span><select name="gender" required><option value="" selected disabled>Seleccionar</option><option>Mujer</option><option>Hombre</option><option>No binario</option><option>Otra identidad</option><option>Prefiero no responder</option></select></label><label class="field"><span>Correo institucional</span><input type="email" name="email" required placeholder="nombre@institucion.mx"></label><label class="field"><span>Rol</span><select name="role" required><option value="Colaborador"' + (presetRole === 'Colaborador' ? ' selected' : '') + '>Colaborador</option><option value="Especialista"' + (presetRole === 'Especialista' ? ' selected' : '') + '>Especialista</option><option value="Auditor">Auditor</option><option value="Administrador">Administrador</option></select></label><label class="field"><span>Comunidad / región</span><input name="community" placeholder="Ej. Sierra de Zongolica"></label><label class="field"><span>Adscripción</span><input name="affiliation" placeholder="Ej. INALI"></label><label class="field full"><span>Enlace de instalación para Android (opcional)</span><input name="installUrl" type="url" placeholder="https://…" aria-describedby="install-link-hint"><small id="install-link-hint">Usa la página oficial de descarga o el enlace HTTPS al APK firmado.</small></label><div class="field full"><span>Variantes de interés</span><div class="check-grid">' + variantOptions + '</div></div><div class="full form-hint">Si eliges el rol Especialista se creará también su credencial y cupo de validación.</div></form>',
      footer: '<button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="invite-user-form" class="btn primary">' + icon('send') + 'Preparar invitación</button>'
    });
  }

  function inviteSpecialistModal() {
    const variantOptions = S.state.variants.map(function (variant) { return U.checkbox(variant.name, 'variants', false, variant.name); }).join('');
    return modal({
      title: 'Invitar especialista',
      subtitle: 'Alta en el equipo de campo o acreditación directa.',
      icon: 'workspace_premium',
      body: '<form id="invite-specialist-form" data-form="invite-specialist" class="form-grid"><label class="field full"><span>Nombre completo</span><input name="name" required placeholder="Ej. Dra. Yolanda Anastacio"></label><label class="field"><span>Correo</span><input type="email" name="email" required placeholder="nombre@institucion.mx"></label><label class="field"><span>Institución</span><input name="affiliation" required placeholder="Ej. CIESAS Golfo"></label><label class="field"><span>Modalidad</span><select name="mode"><option value="field">Equipo de campo</option><option value="accredited">Acreditación directa</option></select></label><label class="field"><span>Cupo simultáneo</span><input type="number" name="limit" min="5" max="60" value="20"></label><label class="field full"><span>Enlace de instalación para Android (opcional)</span><input name="installUrl" type="url" placeholder="https://…" aria-describedby="install-link-hint"><small id="install-link-hint">Usa la página oficial de descarga o el enlace HTTPS al APK firmado.</small></label><div class="field full"><span>Variantes</span><div class="check-grid">' + variantOptions + '</div></div><div class="full info-box">El PIN de firma se genera al completar la acreditación. La invitación queda registrada en la bitácora.</div></form>',
      footer: '<button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="invite-specialist-form" class="btn primary">' + icon('send') + 'Guardar especialista</button>'
    });
  }

  function createRecordModal() {
    return modal({
      title: 'Crear registro',
      subtitle: 'El registro entrará a la cola como Pendiente.',
      icon: 'add',
      wide: true,
      body: '<form id="create-record-form" data-form="create-record" class="form-grid"><label class="field"><span>Náhuatl</span><input name="nahuatl" required placeholder="Ej. Xochitl"></label><label class="field"><span>IPA</span><input name="ipa" placeholder="/ʃoːt͡ʃit͡ɬ/"></label><label class="field full"><span>Español</span><input name="spanish" required placeholder="Ej. Flor / adorno botánico"></label><label class="field"><span>Tipo</span><select name="type">' + ['Palabra', 'Frase', 'Frase ritual', 'Topónimo'].map(function (item) { return '<option>' + item + '</option>'; }).join('') + '</select></label><label class="field"><span>Variante</span><select name="variant">' + S.state.variants.map(function (variant) { return '<option>' + esc(variant.name) + '</option>'; }).join('') + '</select></label><label class="field"><span>Categoría</span><select name="category">' + S.state.categories.map(function (category) { return '<option>' + esc(category) + '</option>'; }).join('') + '</select></label><label class="field"><span>Comunidad</span><input name="community" placeholder="Ej. Tehuipango"></label><label class="field"><span>Etiqueta inicial</span><select name="tag"><option value="">Sin etiqueta</option>' + S.labelRows().filter(function (label) { return label.status === 'Activa'; }).map(function (label) { return '<option value="' + U.attr(label.tag) + '">' + esc(label.tag) + '</option>'; }).join('') + '</select></label><label class="field full"><span>Notas de campo</span><textarea name="notes" placeholder="Contexto, fuente o pendientes de revisión."></textarea></label><p class="full tiny muted">Alta de texto. Las tres grabaciones se incorporan desde la vista de colaborador.</p></form>',
      footer: '<button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="create-record-form" class="btn primary">' + icon('save') + 'Crear registro</button>'
    });
  }

  function newLabelModal(category) {
    return modal({
      title: 'Crear etiqueta',
      subtitle: 'La etiqueta inicia activa y con trazabilidad de custodio.',
      icon: 'description',
      body: '<form id="create-label-form" data-form="create-label" class="form-grid"><label class="field full"><span>Nombre de etiqueta</span><input name="tag" required placeholder="#flora-sierra"></label><label class="field full"><span>Categoría</span><select name="category">' + S.state.categories.map(function (item) { return '<option' + (item === category ? ' selected' : '') + '>' + esc(item) + '</option>'; }).join('') + '</select></label><label class="field full"><span>Criterio de uso</span><textarea name="criterion" required placeholder="Describe qué registros pertenecen a esta etiqueta."></textarea></label><label class="field"><span>Custodio</span><input name="owner" value="' + U.attr(S.actor().name) + '"></label></form>',
      footer: '<button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="create-label-form" class="btn primary">' + icon('save') + 'Crear etiqueta</button>'
    });
  }

  function editLabelModal(tag) {
    const label = S.labelByTag(tag);
    if (!label) return modal({ title: 'Etiqueta no encontrada', body: '<p>La etiqueta solicitada ya no existe.</p>', footer: '<button type="button" class="btn primary" data-action="close-overlay">Cerrar</button>' });
    return modal({
      title: 'Editar etiqueta',
      subtitle: tag + ' · cambios auditados',
      icon: 'edit',
      body: '<form id="edit-label-form" data-form="edit-label" class="form-grid"><input type="hidden" name="tag" value="' + U.attr(tag) + '"><label class="field full"><span>Categoría</span><select name="category">' + S.state.categories.map(function (item) { return '<option' + (item === label.category ? ' selected' : '') + '>' + esc(item) + '</option>'; }).join('') + '</select></label><label class="field full"><span>Criterio</span><textarea name="criterion" required>' + esc(label.criterion) + '</textarea></label><label class="field"><span>Custodio</span><input name="owner" value="' + U.attr(label.owner) + '"></label><label class="field"><span>Motivo del cambio</span><input name="reason" placeholder="Justificación metodológica"></label></form>',
      footer: '<button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="edit-label-form" class="btn primary">Guardar cambios</button>'
    });
  }

  function mergeLabelModal(sourceTag) {
    const labels = S.labelRows().filter(function (label) { return label.status === 'Activa'; });
    const source = sourceTag || (labels[0] ? labels[0].tag : '');
    return modal({
      title: 'Fusionar etiquetas',
      subtitle: 'La etiqueta origen pasará a En desuso; no se borra ningún dato.',
      icon: 'swap',
      body: '<div class="info-box">La fusión mueve las referencias al destino y conserva un evento con el antes y después. Podrás deshacerla desde la notificación.</div><div class="form-grid" style="margin-top:14px"><label class="field"><span>Etiqueta origen</span><select id="merge-source">' + labels.map(function (label) { return '<option value="' + U.attr(label.tag) + '"' + (label.tag === source ? ' selected' : '') + '>' + esc(label.tag) + ' · ' + label.records + ' registros</option>'; }).join('') + '</select></label><label class="field"><span>Etiqueta destino</span><select id="merge-target">' + labels.map(function (label) { return '<option value="' + U.attr(label.tag) + '"' + (label.tag !== source && label.tag === '#flora-sierra' ? ' selected' : '') + '>' + esc(label.tag) + ' · ' + label.records + ' registros</option>'; }).join('') + '</select></label><label class="field full"><span>Justificación metodológica</span><textarea id="merge-reason" required placeholder="Explica por qué ambas etiquetas representan el mismo criterio."></textarea></label></div>',
      footer: '<button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="button" class="btn primary" data-action="merge-preview">' + icon('visibility') + 'Previsualizar impacto</button>'
    });
  }

  function mergePreview(sourceTag, targetTag, reason) {
    const { sourceCount, targetCount, consolidated } = S.mergeImpact(sourceTag, targetTag);
    const before = { origen: sourceTag, registrosOrigen: sourceCount, destino: targetTag, registrosDestino: targetCount, estadoOrigen: 'Activa' };
    const after = { origen: sourceTag, estadoOrigen: 'En desuso', destino: targetTag, registrosConsolidados: consolidated, referenciasMovidas: sourceCount };
    return modal({
      title: 'Previsualizar fusión',
      subtitle: sourceTag + ' → ' + targetTag,
      icon: 'warning',
      tone: 'warn',
      wide: true,
      body: '<div class="warning-box">Esta acción modificará ' + sourceCount + ' referencias de registros. La etiqueta origen no se elimina: se marca como En desuso y puede revertirse.</div><div class="diff-grid" style="margin-top:14px"><div class="diff-panel before"><div class="diff-title">Antes</div><pre class="json-box">' + esc(JSON.stringify(before, null, 2)) + '</pre></div><div class="diff-panel after"><div class="diff-title">Después</div><pre class="json-box">' + esc(JSON.stringify(after, null, 2)) + '</pre></div></div><div class="detail-grid" style="margin-top:14px"><div><dt class="detail-label">Registros origen</dt><dd>' + U.number(sourceCount) + '</dd></div><div><dt class="detail-label">Registros destino</dt><dd>' + U.number(targetCount) + '</dd></div><div><dt class="detail-label">Total consolidado</dt><dd><strong>' + U.number(consolidated) + '</strong></dd></div><div><dt class="detail-label">Referencias actualizadas</dt><dd>' + U.number(sourceCount) + '</dd></div></div><div class="info-box" style="margin-top:12px"><strong>Justificación:</strong> ' + esc(reason) + '</div>',
      footer: '<button type="button" class="btn outline" data-action="merge-label">Volver</button><button type="button" class="btn primary" data-action="merge-confirm">' + icon('swap') + 'Confirmar fusión</button>'
    });
  }

  function assignTaskModal(taskId) {
    const task = S.taskById(taskId);
    if (!task) return modal({ title: 'Tarea no encontrada', body: '<p>La tarea solicitada ya no existe en la cola.</p>', footer: '<button type="button" class="btn primary" data-action="close-overlay">Cerrar</button>' });
    const record = S.recordById(task.recordId);
    const specialists = S.fieldSpecialists().filter(function (specialist) { return specialist.status === 'Activo'; }).sort(function (a, b) { return S.specialistWorkload(a.id).pending - S.specialistWorkload(b.id).pending; });
    return modal({
      title: 'Reasignar validación',
      subtitle: (record ? record.nahuatl : task.recordId) + ' · ' + task.id,
      icon: 'swap',
      body: '<div class="detail-block"><div class="row between"><div class="cell-main"><strong class="nahuatl">' + esc(record ? record.nahuatl : 'Registro') + '</strong><small>' + esc(record ? record.spanish : '') + '</small></div>' + U.pill(task.status) + '</div><div class="detail-grid" style="margin-top:11px"><div><dt class="detail-label">Variante</dt><dd>' + esc(record ? record.variant : '—') + '</dd></div><div><dt class="detail-label">Antigüedad</dt><dd>' + task.ageDays + ' días</dd></div><div><dt class="detail-label">Especialista actual</dt><dd>' + esc(task.specialistId ? (S.specialistById(task.specialistId) || {}).name || '—' : 'Sin asignar') + '</dd></div><div><dt class="detail-label">Prioridad</dt><dd>' + U.pill(task.priority) + '</dd></div></div></div><form id="assign-task-form" data-form="assign-task" class="form-grid" style="margin-top:14px"><input type="hidden" name="taskId" value="' + U.attr(task.id) + '"><label class="field full"><span>Nuevo especialista</span><select name="specialistId" required>' + specialists.map(function (specialist) { return '<option value="' + U.attr(specialist.id) + '">' + esc(specialist.name) + ' · ' + S.specialistWorkload(specialist.id).pending + '/' + specialist.limit + ' pendientes</option>'; }).join('') + '</select></label><label class="field full"><span>Justificación de la reasignación</span><textarea name="reason" required placeholder="Ej. Balanceo por variante y carga disponible."></textarea></label></form>',
      footer: '<button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="assign-task-form" class="btn primary">' + icon('swap') + 'Reasignar</button>'
    });
  }

  function editSpecialistModal(id) {
    const specialist = S.specialistById(id);
    if (!specialist) return modal({ title: 'Especialista no encontrado', body: '<p>La credencial solicitada ya no existe.</p>', footer: '<button type="button" class="btn primary" data-action="close-overlay">Cerrar</button>' });
    return modal({
      title: 'Editar asignaciones',
      subtitle: specialist.name + ' · ' + specialist.credential,
      icon: 'tune',
      body: '<form id="edit-specialist-form" data-form="edit-specialist" class="form-grid"><input type="hidden" name="id" value="' + U.attr(specialist.id) + '"><div class="field full"><span>Variantes asignadas</span><div class="check-grid">' + S.state.variants.map(function (variant) { return U.checkbox(variant.name, 'variants', specialist.variants.indexOf(variant.name) !== -1, variant.name); }).join('') + '</div></div><label class="field"><span>Cupo simultáneo</span><input type="number" name="limit" min="5" max="60" value="' + specialist.limit + '" required></label><label class="field full"><span>Motivo del ajuste</span><textarea name="reason" placeholder="Ej. Ampliación temporal de cupo por cierre de lote."></textarea></label></form>',
      footer: '<button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="edit-specialist-form" class="btn primary">Guardar asignaciones</button>'
    });
  }

  function transferTasksModal(id) {
    const specialist = S.specialistById(id);
    if (!specialist) return modal({ title: 'Especialista no encontrado', body: '<p>La credencial solicitada ya no existe.</p>', footer: '<button type="button" class="btn primary" data-action="close-overlay">Cerrar</button>' });
    const destination = S.fieldSpecialists().filter(function (item) { return item.status === 'Activo' && item.id !== specialist.id; });
    const pending = S.specialistWorkload(specialist.id).pending;
    return modal({
      title: 'Transferir carga',
      subtitle: specialist.name + ' · ' + pending + ' tareas pendientes',
      icon: 'swap',
      body: pending ? '<form id="transfer-tasks-form" data-form="transfer-tasks" class="form-grid"><input type="hidden" name="fromId" value="' + U.attr(specialist.id) + '"><label class="field full"><span>Especialista destino</span><select name="toId" required>' + destination.map(function (item) { return '<option value="' + U.attr(item.id) + '">' + esc(item.name) + ' · ' + S.specialistWorkload(item.id).pending + '/' + item.limit + ' pendientes</option>'; }).join('') + '</select></label><label class="field"><span>Tareas a transferir</span><input type="number" name="count" min="1" max="' + pending + '" value="' + Math.min(5, pending) + '"></label><label class="field full"><span>Motivo</span><textarea name="reason" required placeholder="Ej. Redistribución por sobrecarga temporal."></textarea></label></form>' : '<div class="info-box">Este especialista no tiene tareas pendientes para transferir.</div>',
      footer: pending ? '<button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="transfer-tasks-form" class="btn primary">Transferir tareas</button>' : '<button type="button" class="btn primary" data-action="close-overlay">Cerrar</button>'
    });
  }

  function revokeSpecialistModal(id) {
    const specialist = S.specialistById(id);
    if (!specialist) return modal({ title: 'Especialista no encontrado', body: '<p>La credencial solicitada ya no existe.</p>', footer: '<button type="button" class="btn primary" data-action="close-overlay">Cerrar</button>' });
    const successors = S.fieldSpecialists().filter(function (item) { return item.status === 'Activo' && item.id !== specialist.id; });
    const tasks = S.state.tasks.filter(function (task) { return task.specialistId === specialist.id && (task.status === 'Pendiente' || task.status === 'Corrección'); });
    return modal({
      title: 'Revocar acreditación',
      subtitle: specialist.name + ' · ' + specialist.credential,
      icon: 'shield',
      tone: 'bad',
      body: '<div class="warning-box">La revocación desactiva la credencial, convierte la cuenta en Colaborador y transfiere ' + tasks.length + ' tareas al sucesor. Los dictámenes históricos se preservan.</div><form id="revoke-specialist-form" data-form="revoke-specialist" class="form-grid" style="margin-top:14px"><input type="hidden" name="id" value="' + U.attr(specialist.id) + '"><label class="field full"><span>Especialista sucesor</span><select name="successorId" required>' + successors.map(function (item) { return '<option value="' + U.attr(item.id) + '">' + esc(item.name) + ' · ' + S.specialistWorkload(item.id).pending + ' pendientes</option>'; }).join('') + '</select></label><label class="field full"><span>Justificación de la revocación</span><textarea name="reason" required placeholder="Documenta el motivo y el acuerdo de transferencia."></textarea></label></form>',
      footer: '<button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="revoke-specialist-form" class="btn danger">' + icon('shield') + 'Revocar y transferir</button>'
    });
  }

  function addVariantModal() {
    return modal({
      title: 'Añadir variante lingüística',
      subtitle: 'La variante estará disponible para registros y credenciales.',
      icon: 'language',
      body: '<form id="add-variant-form" data-form="add-variant" class="form-grid"><label class="field full"><span>Nombre de la variante</span><input name="name" required placeholder="Ej. Náhuatl de la Sierra Norte"></label><label class="field full"><span>Motivo</span><input name="reason" placeholder="Ej. Nueva zona de documentación."></label></form>',
      footer: '<button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="add-variant-form" class="btn primary">Añadir variante</button>'
    });
  }

  function importWizard(step, draft) {
    const d = draft || {};
    const current = Math.max(1, Math.min(4, Number(step) || 1));
    function stepDot(index, label) {
      return '<span class="wizard-step ' + (index === current ? 'active' : index < current ? 'done' : '') + '"><span class="num">' + (index < current ? '✓' : index) + '</span>' + label + '</span>' + (index < 4 ? '<span class="wizard-step-line"></span>' : '');
    }
    let body = '';
    let footer = '';
    if (current === 1) {
      body = '<div class="wizard-steps">' + stepDot(1, 'Archivo') + stepDot(2, 'Mapeo') + stepDot(3, 'Validación') + stepDot(4, 'Confirmación') + '</div><button type="button" class="dropzone" data-action="import-sample">' + icon('upload') + '<strong>Cargar lote de ejemplo</strong><small>CSV, JSONL o paquete de audio · máximo 5,000 registros</small></button><label class="field" style="margin-top:12px"><span>Seleccionar archivo para simular</span><input id="import-file" type="file" accept=".csv,.jsonl,.zip,.wav"></label><div class="form-grid" style="margin-top:14px"><label class="field"><span>Fuente</span><input id="import-source" value="' + U.attr(d.source || '') + '" placeholder="Ej. milpa_2025.csv"></label><label class="field"><span>Institución</span><input id="import-institution" value="' + U.attr(d.institution || 'INALI') + '" placeholder="Ej. INALI"></label><label class="field"><span>Licencia</span><select id="import-license">' + ['CC BY-NC 4.0', 'Custodia comunitaria', 'Uso interno', 'Dominio público'].map(function (item) { return '<option' + (d.license === item ? ' selected' : '') + '>' + item + '</option>'; }).join('') + '</select></label><label class="field"><span>Variante</span><select id="import-variant">' + S.state.variants.map(function (variant) { return '<option' + (d.variant === variant.name ? ' selected' : '') + '>' + esc(variant.name) + '</option>'; }).join('') + '</select></label><label class="field"><span>Contenido</span><select id="import-content">' + ['Texto + audio', 'Solo texto', 'Solo audio', 'Audio + metadatos'].map(function (item) { return '<option' + (d.content === item ? ' selected' : '') + '>' + item + '</option>'; }).join('') + '</select></label><label class="field"><span>Registros declarados</span><input id="import-count" type="number" min="1" value="' + U.attr(d.count || 120) + '"></label><label class="field"><span>Omitidos esperados</span><input id="import-omitted" type="number" min="0" value="' + U.attr(d.omitted || 0) + '"></label></div><div class="form-hint" style="margin-top:8px">El archivo permanece en el navegador. La demo usa el nombre y las cantidades declaradas para generar registros de ejemplo.</div>';
      footer = '<button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="button" class="btn primary" data-action="import-next">Continuar ' + icon('arrow_forward') + '</button>';
    } else if (current === 2) {
      body = '<div class="wizard-steps">' + stepDot(1, 'Archivo') + stepDot(2, 'Mapeo') + stepDot(3, 'Validación') + stepDot(4, 'Confirmación') + '</div><p class="tiny muted">La importación de demostración genera registros de texto. Las referencias de audio no se contabilizan como tomas por colaborador.</p><div class="sample-file">' + icon('file') + '<span class="grow">' + esc(d.source || 'archivo.csv') + ' · ' + U.number(d.count || 0) + ' registros</span>' + U.pill('Listo') + '</div><div class="mapping-grid" style="margin-top:14px"><div class="field"><span>Columna del archivo</span></div><div></div><div class="field"><span>Campo del corpus</span></div><div class="field"><span>nahuatl</span></div><div class="arrow">' + icon('arrow_forward') + '</div><div class="field"><select id="map-nahuatl" aria-label="nahuatl">' + ['nahuatl', 'palabra'].map(function (field) { return '<option' + (d.mapping && d.mapping.nahuatl === field ? ' selected' : '') + '>' + field + '</option>'; }).join('') + '</select></div><div class="field"><span>espanol</span></div><div class="arrow">' + icon('arrow_forward') + '</div><div class="field"><select id="map-spanish" aria-label="spanish">' + ['spanish', 'traduccion'].map(function (field) { return '<option' + (d.mapping && d.mapping.spanish === field ? ' selected' : '') + '>' + field + '</option>'; }).join('') + '</select></div><div class="field"><span>variante</span></div><div class="arrow">' + icon('arrow_forward') + '</div><div class="field"><select id="map-variant" aria-label="variant">' + ['variant', 'dialecto'].map(function (field) { return '<option' + (d.mapping && d.mapping.variant === field ? ' selected' : '') + '>' + field + '</option>'; }).join('') + '</select></div><div class="field"><span>audio_url</span></div><div class="arrow">' + icon('arrow_forward') + '</div><div class="field"><select id="map-audio" aria-label="audio">' + ['audio', 'archivo_audio'].map(function (field) { return '<option' + (d.mapping && d.mapping.audio === field ? ' selected' : '') + '>' + field + '</option>'; }).join('') + '</select></div></div><div class="check-grid" style="margin-top:14px"><label class="check"><input type="checkbox" id="map-dedupe"' + (d.dedupe ? ' checked' : '') + '><span>Descartar duplicados por ID y forma canónica</span></label><label class="check"><input type="checkbox" id="map-normalize"' + (d.normalize ? ' checked' : '') + '><span>Normalizar Unicode y diacríticos</span></label></div><p class="form-hint">La demo registra estas opciones en la bitácora y genera datos de ejemplo.</p>';
      footer = '<button type="button" class="btn outline" data-action="import-back">Atrás</button><button type="button" class="btn primary" data-action="import-next">Validar lote ' + icon('arrow_forward') + '</button>';
    } else if (current === 3) {
      const count = Number(d.count) || 0;
      const omitted = Math.min(Number(d.omitted) || 0, count);
      const imported = Math.max(0, count - omitted);
      body = '<div class="wizard-steps">' + stepDot(1, 'Archivo') + stepDot(2, 'Mapeo') + stepDot(3, 'Validación') + stepDot(4, 'Confirmación') + '</div><div class="grid three"><div class="detail-block"><span class="detail-label">Registros</span><strong style="font-size:1.2rem;color:var(--primary)">' + U.number(count) + '</strong></div><div class="detail-block"><span class="detail-label">Válidos</span><strong style="font-size:1.2rem;color:var(--primary)">' + U.number(imported) + '</strong></div><div class="detail-block"><span class="detail-label">Omitidos</span><strong style="font-size:1.2rem;color:' + (omitted ? 'var(--tertiary)' : 'var(--primary)') + '">' + U.number(omitted) + '</strong></div></div>' + (omitted ? '<div class="warning-box" style="margin-top:12px">' + icon('warning') + ' ' + omitted + ' registros serán omitidos por esquema incompleto. El lote se incorporará con advertencias y trazabilidad.</div>' : '<div class="success-box" style="margin-top:12px">' + icon('check_circle') + ' Todos los registros superan la validación de esquema y procedencia.</div>') + '<div class="preview-table" style="margin-top:12px"><table><thead><tr><th>Náhuatl</th><th>Español</th><th>Variante</th><th>Tipo</th></tr></thead><tbody>' + ['Amoxtli', 'Chantli', 'Kuahuitl', 'Mazatl', 'Tlalli'].slice(0, imported).map(function (word, index) { return '<tr><td class="nahuatl">' + word + '</td><td>Registro importado ' + (index + 1) + '</td><td>' + esc(d.variant || 'No especificada') + '</td><td>' + (index === 0 ? 'Frase' : 'Palabra') + '</td></tr>'; }).join('') + '</tbody></table></div><div class="form-hint" style="margin-top:10px">Se muestran hasta 5 filas de ejemplo. El lote completo se procesa al confirmar.</div>';
      footer = '<button type="button" class="btn outline" data-action="import-back">Atrás</button><button type="button" class="btn primary" data-action="import-next">Revisar confirmación ' + icon('arrow_forward') + '</button>';
    } else {
      const count = Number(d.count) || 0;
      const omitted = Math.min(Number(d.omitted) || 0, count);
      body = '<div class="wizard-steps">' + stepDot(1, 'Archivo') + stepDot(2, 'Mapeo') + stepDot(3, 'Validación') + stepDot(4, 'Confirmación') + '</div><div class="detail-block"><div class="row between"><div><span class="section-label">Lote a importar</span><h3 style="margin-top:5px;color:var(--primary)">' + esc(d.source || 'Lote sin nombre') + '</h3></div>' + U.pill('Listo para confirmar') + '</div><div class="detail-grid" style="margin-top:14px"><div><dt class="detail-label">Institución</dt><dd>' + esc(d.institution || 'INALI') + '</dd></div><div><dt class="detail-label">Licencia</dt><dd>' + esc(d.license || 'CC BY-NC 4.0') + '</dd></div><div><dt class="detail-label">Variante</dt><dd>' + esc(d.variant || 'No especificada') + '</dd></div><div><dt class="detail-label">Contenido</dt><dd>' + esc(d.content || 'Texto + audio') + '</dd></div><div><dt class="detail-label">Registros válidos</dt><dd>' + U.number(count - omitted) + '</dd></div><div><dt class="detail-label">Omitidos</dt><dd>' + U.number(omitted) + '</dd></div></div></div><div class="info-box" style="margin-top:12px">Al confirmar se crearán ' + U.number(count - omitted) + ' registros pendientes, un lote firmado y un evento de auditoría. Esta operación no se puede cancelar una vez procesada.</div>';
      footer = '<button type="button" class="btn outline" data-action="import-back">Atrás</button><button type="button" class="btn primary" data-action="import-confirm">' + icon('upload') + 'Importar lote</button>';
    }
    return modal({ title: 'Nueva importación', subtitle: 'Asistente de ingesta con validación previa', icon: 'cloud_sync', wide: true, body: body, footer: footer });
  }

  function drawerUser(id) {
    const user = S.userById(id);
    if (!user) return { title: 'Usuario no encontrado', subtitle: '', body: '<p>La cuenta ya no existe.</p>' };
    const permissions = S.userPermissions(user);
    const canManage = S.can('users.manage');
    return {
      title: user.name,
      subtitle: user.role + ' · ' + user.id,
      body: '<section class="drawer-section"><div class="row">' + U.avatar(user.name, '', 'lg') + '<div class="grow"><div class="row wrap"><h3>' + esc(user.name) + '</h3>' + U.pill(user.status) + '</div><p class="muted tiny">' + esc(user.email) + '</p><div class="chip-row" style="margin-top:5px">' + (user.variants.length ? user.variants.map(function (variant) { return '<span class="tag">' + esc(variant) + '</span>'; }).join('') : '<span class="muted tiny">Sin variantes asignadas</span>') + '</div></div></div><div class="detail-grid" style="margin-top:14px"><div><dt class="detail-label">Rol</dt><dd><span class="badge role">' + esc(user.role) + '</span></dd></div><div><dt class="detail-label">Edad</dt><dd>' + (user.age == null ? 'Sin registrar' : esc(user.age) + ' años') + '</dd></div><div><dt class="detail-label">Género</dt><dd>' + esc(user.gender || 'Sin registrar') + '</dd></div><div><dt class="detail-label">Comunidad</dt><dd>' + esc(user.community) + '</dd></div><div><dt class="detail-label">Adscripción</dt><dd>' + esc(user.affiliation) + '</dd></div><div><dt class="detail-label">Alta</dt><dd>' + U.date(user.joined) + '</dd></div><div><dt class="detail-label">Última actividad</dt><dd>' + U.relative(user.lastActive) + '</dd></div><div><dt class="detail-label">Identidad protegida</dt><dd>' + (user.protectedIdentity ? 'Sí' : 'No') + '</dd></div></div></section><section class="drawer-section"><span class="section-label">Permisos efectivos</span><div class="stack-sm" style="margin-top:9px">' + (permissions.length ? permissions.map(function (permission) { return '<div class="row between"><span class="tiny">' + esc(permission.label) + '</span>' + U.pill(permission.scope, 'info') + '</div>'; }).join('') : '<p class="tiny muted">Sin permisos administrativos.</p>') + '</div></section><section class="drawer-section"><span class="section-label">Contribuciones</span><div class="grid two" style="margin-top:9px"><div class="detail-block"><strong style="font-size:1.2rem;color:var(--primary)">' + U.number(user.contributions.words) + '</strong><p class="tiny muted">palabras</p></div><div class="detail-block"><strong style="font-size:1.2rem;color:var(--primary)">' + U.number(user.contributions.phrases) + '</strong><p class="tiny muted">frases</p></div></div></section>',
      footer: canManage ? (user.status === 'Invitación pendiente' ? '<button type="button" class="btn outline" data-action="copy-invitation" data-id="' + U.attr(user.id) + '">Copiar invitación</button>' : '') + '<button type="button" class="btn outline" data-action="user-role" data-id="' + U.attr(user.id) + '">' + icon('admin_panel_settings') + 'Cambiar rol</button><button type="button" class="btn ' + (user.status === 'Activo' ? 'danger' : 'primary') + '" data-action="user-status" data-id="' + U.attr(user.id) + '">' + icon(user.status === 'Activo' ? 'block' : 'check') + (user.status === 'Activo' ? 'Desactivar cuenta' : 'Reactivar cuenta') + '</button>' : '<button type="button" class="btn outline" data-action="close-overlay">Cerrar</button>'
    };
  }

  function drawerRecord(id) {
    const record = S.recordById(id);
    if (!record) return { title: 'Registro no encontrado', subtitle: '', body: '<p>El registro ya no existe.</p>' };
    return {
      title: record.nahuatl,
      subtitle: record.id + ' · ' + record.variant,
      body: '<section class="drawer-section"><div class="detail-block"><div class="row between"><div><span class="section-label">Náhuatl</span><h3 style="margin-top:4px;color:var(--primary)">' + esc(record.nahuatl) + '</h3><p class="ipa">' + esc(record.ipa || 'Sin transcripción IPA') + '</p></div>' + U.pill(record.status) + '</div><p style="margin-top:10px"><strong>Español:</strong> ' + esc(record.spanish) + '</p><div class="chip-row" style="margin-top:9px">' + record.tags.map(function (tag) { return '<span class="tag">' + esc(tag) + '</span>'; }).join('') + '</div></div></section>' + takeDetails(record) + relatedContributions(record) + '<section class="drawer-section"><span class="section-label">Metadatos</span><div class="detail-grid" style="margin-top:9px"><div><dt class="detail-label">Tipo</dt><dd>' + esc(record.type) + '</dd></div><div><dt class="detail-label">Categoría</dt><dd>' + esc(record.category) + '</dd></div><div><dt class="detail-label">Comunidad</dt><dd>' + esc(record.community) + '</dd></div><div><dt class="detail-label">Fuente</dt><dd>' + esc(record.source) + '</dd></div><div><dt class="detail-label">Colector</dt><dd>' + esc(record.collector) + '</dd></div><div><dt class="detail-label">Dispositivo</dt><dd>' + esc(record.device || '—') + '</dd></div><div><dt class="detail-label">Licencia</dt><dd>' + esc(record.license || '—') + '</dd></div><div><dt class="detail-label">Ingreso</dt><dd>' + U.date(record.createdAt) + '</dd></div><div><dt class="detail-label">Audio</dt><dd>' + esc(takesSummary(record)) + '</dd></div><div><dt class="detail-label">Conservación</dt><dd>' + (record.archived ? 'Archivado' : 'Activo') + '</dd></div></div></section><section class="drawer-section"><span class="section-label">Notas</span><p class="tiny" style="margin-top:7px">' + esc(record.notes || 'Sin notas adicionales.') + '</p></section><section class="drawer-section"><span class="section-label">Historial del registro</span><div class="stack-sm" style="margin-top:9px">' + (record.history && record.history.length ? record.history.map(function (item) { return '<div class="detail-block"><strong class="tiny">' + esc(item.action || 'Cambio') + '</strong>' + (item.at ? '<small class="muted"> · ' + esc(U.dateTime(item.at)) + '</small>' : '') + '<p class="tiny muted">' + esc(item.detail || '') + '</p></div>'; }).join('') : '<p class="tiny muted">Sin cambios posteriores al ingreso.</p>') + '</div></section>',
      footer: '<button type="button" class="btn outline" data-action="copy-record" data-id="' + U.attr(record.id) + '">' + icon('copy') + 'Copiar ID</button>' + (!record.archived ? '<a class="btn primary" href="' + link('seguimiento-validaciones', { q: record.id }) + '">' + icon('fact_check') + 'Ver validación</a>' : '')
    };
  }

  function drawerTask(id) {
    const task = S.taskById(id);
    if (!task) return { title: 'Tarea no encontrada', subtitle: '', body: '<p>La tarea ya no existe en la cola.</p>' };
    const record = S.recordById(task.recordId);
    const specialist = task.specialistId ? S.specialistById(task.specialistId) : null;
    return {
      title: record ? record.nahuatl : task.recordId,
      subtitle: task.id + ' · ' + task.status,
      body: '<section class="drawer-section"><div class="detail-block"><div class="row between"><div><span class="section-label">Registro</span><h3 style="margin-top:4px;color:var(--primary)">' + esc(record ? record.nahuatl : task.recordId) + '</h3><p class="tiny muted">' + esc(record ? record.spanish : '') + '</p></div>' + U.pill(task.status) + '</div><div class="detail-grid" style="margin-top:10px"><div><dt class="detail-label">Variante</dt><dd>' + esc(record ? record.variant : '—') + '</dd></div><div><dt class="detail-label">Tipo</dt><dd>' + esc(record ? record.type : '—') + '</dd></div><div><dt class="detail-label">Antigüedad</dt><dd>' + task.ageDays + ' días</dd></div><div><dt class="detail-label">Prioridad</dt><dd>' + U.pill(task.priority) + '</dd></div></div></div></section><section class="drawer-section"><span class="section-label">Asignación</span><div class="row" style="margin-top:9px">' + (specialist ? U.avatar(specialist.name) + '<div class="grow"><strong>' + esc(specialist.name) + '</strong><p class="tiny muted">' + esc(specialist.affiliation) + ' · ' + S.specialistWorkload(specialist.id).pending + '/' + specialist.limit + ' pendientes</p></div>' : '<span class="pill wait">Sin asignar</span>') + '</div><p class="tiny muted" style="margin-top:10px">' + esc(task.note || '') + '</p></section>' + (record ? takeDetails(record) : ''),
      footer: '<button type="button" class="btn outline" data-action="open-record" data-id="' + U.attr(task.recordId) + '">' + icon('visibility') + 'Ver registro</button><button type="button" class="btn primary" data-action="task-assign" data-id="' + U.attr(task.id) + '">' + icon('swap') + 'Reasignar</button>'
    };
  }

  function drawerBatch(id) {
    const batch = S.batchById(id);
    if (!batch) return { title: 'Lote no encontrado', subtitle: '', body: '<p>El lote ya no existe.</p>' };
    return {
      title: batch.id,
      subtitle: batch.source + ' · ' + batch.institution,
      body: '<section class="drawer-section"><div class="detail-grid"><div><dt class="detail-label">Estado</dt><dd>' + U.pill(batch.status) + '</dd></div><div><dt class="detail-label">Fecha</dt><dd>' + U.date(batch.date) + '</dd></div><div><dt class="detail-label">Variante</dt><dd>' + esc(batch.variant) + '</dd></div><div><dt class="detail-label">Contenido</dt><dd>' + esc(batch.content) + '</dd></div><div><dt class="detail-label">Licencia</dt><dd>' + esc(batch.license) + '</dd></div><div><dt class="detail-label">Esquema</dt><dd><span class="mono tiny">' + esc(batch.schema) + '</span></dd></div></div></section><section class="drawer-section"><span class="section-label">Volumen</span><div class="grid three" style="margin-top:9px"><div class="detail-block"><strong style="font-size:1.2rem;color:var(--primary)">' + U.number(batch.records) + '</strong><p class="tiny muted">declarados</p></div><div class="detail-block"><strong style="font-size:1.2rem;color:var(--primary)">' + U.number(batch.imported) + '</strong><p class="tiny muted">importados</p></div><div class="detail-block"><strong style="font-size:1.2rem;color:' + (batch.omitted ? 'var(--tertiary)' : 'var(--primary)') + '">' + U.number(batch.omitted) + '</strong><p class="tiny muted">omitidos</p></div></div></section>' + (batch.anomalies && batch.anomalies.length ? '<section class="drawer-section"><span class="section-label">Anomalías</span><div class="alert-list" style="margin-top:9px">' + batch.anomalies.map(function (item) { return '<div class="alert-item warn"><span class="alert-icon">' + icon('warning') + '</span><div class="alert-copy"><strong>' + esc(item) + '</strong><p>Se conserva trazabilidad del registro omitido.</p></div></div>'; }).join('') + '</div></section>' : '') + '<section class="drawer-section"><span class="section-label">Integridad</span><pre class="json-box" style="margin-top:9px">' + esc(batch.hash) + '</pre><button type="button" class="btn outline small" style="margin-top:8px" data-action="copy-hash" data-id="' + U.attr(batch.hash) + '">' + icon('copy') + 'Copiar hash</button></section>',
      footer: '<button type="button" class="btn outline" data-action="close-overlay">Cerrar</button><button type="button" class="btn primary" data-action="sync-services">' + icon('refresh') + 'Verificar servicios</button>'
    };
  }

  function drawerEvent(id) {
    const event = S.eventById(id);
    if (!event) return { title: 'Evento no encontrado', subtitle: '', body: '<p>El evento ya no existe.</p>' };
    return {
      title: event.id,
      subtitle: event.category + ' · ' + U.dateTime(event.timestamp),
      body: '<section class="drawer-section"><div class="row between"><div class="cell-main"><strong>' + esc(event.action.replace(/_/g, ' ')) + '</strong><small>' + esc(event.entity) + '</small></div>' + U.pill(event.result) + '</div><div class="detail-grid" style="margin-top:12px"><div><dt class="detail-label">Actor</dt><dd>' + esc(event.actorName) + '<br><span class="tiny muted">' + esc(event.actorRole) + '</span></dd></div><div><dt class="detail-label">Tipo de entidad</dt><dd>' + esc(event.entityType) + '</dd></div><div><dt class="detail-label">Categoría</dt><dd>' + esc(event.category) + '</dd></div><div><dt class="detail-label">Resultado</dt><dd>' + U.pill(event.result) + '</dd></div></div></section><section class="drawer-section"><span class="section-label">Justificación</span><p style="margin-top:7px">' + esc(event.justification) + '</p></section><section class="drawer-section"><span class="section-label">Cambios registrados</span><div class="diff-grid" style="margin-top:9px"><div class="diff-panel before"><div class="diff-title">Antes</div><pre class="json-box">' + esc(event.before ? JSON.stringify(event.before, null, 2) : 'Sin datos previos') + '</pre></div><div class="diff-panel after"><div class="diff-title">Después</div><pre class="json-box">' + esc(event.after ? JSON.stringify(event.after, null, 2) : 'Sin datos posteriores') + '</pre></div></div></section><section class="drawer-section"><span class="section-label">Cadena de integridad</span><div class="detail-block" style="margin-top:9px"><div class="detail-label">Hash del evento</div><pre class="json-box" style="margin-top:5px">' + esc(event.hash) + '</pre><div class="detail-label" style="margin-top:9px">Hash padre</div><pre class="json-box" style="margin-top:5px">' + esc(event.parentHash) + '</pre><button type="button" class="btn outline small" style="margin-top:8px" data-action="copy-hash" data-id="' + U.attr(event.hash) + '">' + icon('copy') + 'Copiar hash</button></div></section>',
      footer: '<button type="button" class="btn outline" data-action="copy-hash" data-id="' + U.attr(event.hash) + '">' + icon('copy') + 'Copiar hash</button><button type="button" class="btn primary" data-action="close-overlay">Cerrar</button>'
    };
  }

  function drawerLabel(tag) {
    const label = S.labelRows().find(function (item) { return item.tag === tag; });
    if (!label) return { title: 'Etiqueta no encontrada', subtitle: '', body: '<p>La etiqueta ya no existe.</p>' };
    return {
      title: label.tag,
      subtitle: label.category + ' · ' + label.status,
      body: '<section class="drawer-section"><div class="row between"><div><span class="section-label">Criterio</span><p style="margin-top:7px">' + esc(label.criterion) + '</p></div>' + U.pill(label.status) + '</div><div class="detail-grid" style="margin-top:14px"><div><dt class="detail-label">Custodio</dt><dd>' + esc(label.owner) + '</dd></div><div><dt class="detail-label">Registros</dt><dd>' + U.number(label.records) + '</dd></div><div><dt class="detail-label">Con audio</dt><dd>' + U.number(label.audio) + '</dd></div><div><dt class="detail-label">Conjuntos de tres</dt><dd>' + U.number(label.threeTakeSets) + '</dd></div><div><dt class="detail-label">Cobertura</dt><dd>' + U.percent(label.coverage * 100) + '</dd></div></div>' + (label.mergedInto ? '<div class="info-box" style="margin-top:12px">Esta etiqueta fue fusionada en <strong>' + esc(label.mergedInto) + '</strong>.</div>' : '') + '</section><section class="drawer-section"><div class="progress"><span style="width:' + Math.min(100, label.coverage * 100).toFixed(1) + '%"></span></div><p class="tiny muted" style="margin-top:7px">Cobertura sobre ' + U.number(S.activeRecords().length) + ' registros activos.</p></section>',
      footer: '<button type="button" class="btn outline" data-action="label-edit" data-id="' + U.attr(label.tag) + '">' + icon('edit') + 'Editar</button>' + (label.status === 'Activa' ? '<button type="button" class="btn danger" data-action="label-pause" data-id="' + U.attr(label.tag) + '">' + icon('pause') + 'Pausar</button><button type="button" class="btn primary" data-action="merge-label" data-id="' + U.attr(label.tag) + '">' + icon('swap') + 'Fusionar</button>' : '<button type="button" class="btn primary" data-action="label-activate" data-id="' + U.attr(label.tag) + '">' + icon('play') + 'Reactivar</button>')
    };
  }

  function csvRecords(rows) {
    return [
      ['id', 'nahuatl', 'ipa', 'espanol', 'tipo', 'categoria', 'variante', 'estado', 'colaborador', 'tomas', 'validadas', 'toma_1', 'toma_2', 'toma_3', 'duracion_total_s', 'etiquetas', 'comunidad', 'fuente', 'colector', 'creado', 'archivado'],
      rows.map(function (record) {
        return [record.id, record.nahuatl, record.ipa, record.spanish, record.type, record.category, record.variant, record.status, record.speakerId || '', S.recordTakes(record).length,
          S.recordTakes(record).filter(function (take) { return take.status === 'Correcto'; }).length,
          ...[0, 1, 2].map(function (index) {
            const take = S.recordTakes(record)[index];
            return take ? (take.correction ? 'Corrección' : take.status) + ' · ' + take.duration.toFixed(2) + ' s' +
              (take.name ? ' · ' + take.name : '') : '';
          }), S.recordTakes(record).reduce(function (sum, take) { return sum + take.duration; }, 0).toFixed(2), record.tags.join(' '), record.community, record.source, record.collector, record.createdAt, record.archived ? 'Sí' : 'No'];
      })
    ];
  }

  V.screens = {
    'panel-administracion': panelAdmin,
    'directorio-usuarios': directorioUsuarios,
    'gestion-especialistas': gestionEspecialistas,
    'especialistas-acreditados': especialistasAcreditados,
    'ficha-especialista': fichaEspecialista,
    'registros-corpus': registrosCorpus,
    'seguimiento-validaciones': seguimientoValidaciones,
    'gestion-catalogos': gestionCatalogos,
    'importaciones-datos': importacionesDatos,
    'bitacora-auditoria': bitacoraAuditoria,
    'configuracion-plataforma': configuracionPlataforma
  };
  V.notFound = notFound;
  V.denied = denied;
  V.modals = {
    inviteUser: inviteUserModal,
    inviteSpecialist: inviteSpecialistModal,
    createRecord: createRecordModal,
    newLabel: newLabelModal,
    editLabel: editLabelModal,
    mergeLabel: mergeLabelModal,
    mergePreview: mergePreview,
    assignTask: assignTaskModal,
    editSpecialist: editSpecialistModal,
    transferTasks: transferTasksModal,
    revokeSpecialist: revokeSpecialistModal,
    addVariant: addVariantModal
  };
  V.importWizard = importWizard;
  V.drawers = {
    user: drawerUser,
    record: drawerRecord,
    task: drawerTask,
    batch: drawerBatch,
    event: drawerEvent,
    label: drawerLabel
  };
  V.csvRecords = csvRecords;
})();
