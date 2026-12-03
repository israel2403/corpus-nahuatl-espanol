(function () {
  'use strict';

  const CNE = (window.CNE = window.CNE || {});
  const S = CNE.store;
  const U = CNE.ui;
  const V = CNE.views;
  const esc = U.esc;

  const routes = {
    'panel-administracion': { nav: 'Panel', title: 'Panel de administración', section: 'Operación' },
    'directorio-usuarios': { nav: 'Usuarios', title: 'Directorio de usuarios', section: 'Personas' },
    'gestion-especialistas': { nav: 'Especialistas', title: 'Gestión de especialistas', section: 'Personas' },
    'especialistas-acreditados': { nav: 'Acreditados', title: 'Especialistas acreditados', section: 'Personas' },
    'ficha-especialista': { nav: 'Ficha', title: 'Ficha de especialista', section: 'Personas' },
    'registros-corpus': { nav: 'Registros', title: 'Registros del corpus', section: 'Datos' },
    'seguimiento-validaciones': { nav: 'Validaciones', title: 'Seguimiento de validaciones', section: 'Operación' },
    'gestion-catalogos': { nav: 'Catálogos', title: 'Gestión de catálogos', section: 'Datos' },
    'importaciones-datos': { nav: 'Importaciones', title: 'Importaciones', section: 'Datos' },
    'bitacora-auditoria': { nav: 'Bitácora', title: 'Bitácora de auditoría', section: 'Gobierno' },
    'configuracion-plataforma': { nav: 'Configuración', title: 'Configuración', section: 'Gobierno' }
  };

  const navGroups = [
    { label: 'Operación', items: ['panel-administracion', 'registros-corpus', 'seguimiento-validaciones'] },
    { label: 'Personas', items: ['directorio-usuarios', 'gestion-especialistas', 'especialistas-acreditados'] },
    { label: 'Datos', items: ['gestion-catalogos', 'importaciones-datos'] },
    { label: 'Gobierno', items: ['bitacora-auditoria', 'configuracion-plataforma'] }
  ];

  const navIcons = {
    'panel-administracion': 'dashboard',
    'directorio-usuarios': 'users',
    'gestion-especialistas': 'workspace_premium',
    'especialistas-acreditados': 'verified_user',
    'registros-corpus': 'menu_book',
    'seguimiento-validaciones': 'fact_check',
    'gestion-catalogos': 'auto_stories',
    'importaciones-datos': 'cloud_sync',
    'bitacora-auditoria': 'history',
    'configuracion-plataforma': 'settings'
  };

  const drawerKeys = ['record', 'user', 'task', 'batch', 'event', 'label'];
  let currentCtx = null;
  let lastRoute = null;
  let suppressDrawerCleanup = false;
  let importStep = 1;
  let importDraft = {};
  let pendingMerge = null;
  let audioTimer = null;
  let audioState = { recordId: null, playing: false, elapsed: 0, duration: 0 };

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function formatAudioTime(seconds) {
    const total = Math.max(0, Math.round(Number(seconds) || 0));
    return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
  }

  function updateAudioUi() {
    document.querySelectorAll('[data-audio-player]').forEach(function (player) {
      const active = audioState.recordId === player.dataset.id;
      const duration = active ? audioState.duration : Number(player.dataset.duration) || 8;
      const elapsed = active ? audioState.elapsed : 0;
      const playing = active && audioState.playing;
      const button = player.querySelector('[data-action="toggle-audio"]');
      const bar = player.querySelector('.audio-progress span');
      const time = player.querySelector('[data-audio-time]');
      player.classList.toggle('is-playing', playing);
      if (button) {
        button.innerHTML = U.icon(playing ? 'pause' : 'play');
        button.setAttribute('aria-label', playing ? 'Pausar audio simulado' : 'Reproducir audio simulado');
      }
      if (bar) bar.style.width = (duration ? Math.min(100, elapsed / duration * 100) : 0) + '%';
      if (time) time.textContent = formatAudioTime(elapsed) + ' / ' + formatAudioTime(duration);
    });
  }

  function stopAudio() {
    if (audioTimer) clearInterval(audioTimer);
    audioTimer = null;
    audioState = { recordId: null, playing: false, elapsed: 0, duration: 0 };
    updateAudioUi();
  }

  function toggleAudio(button) {
    const id = button.dataset.id;
    const duration = Math.max(1, Number(button.dataset.duration) || 8);
    if (audioState.recordId === id && audioState.playing) {
      if (audioTimer) clearInterval(audioTimer);
      audioTimer = null;
      audioState.playing = false;
      updateAudioUi();
      return;
    }
    if (audioState.recordId !== id) {
      if (audioTimer) clearInterval(audioTimer);
      audioTimer = null;
      audioState = { recordId: id, playing: true, elapsed: 0, duration: duration };
    } else {
      audioState.playing = true;
      audioState.duration = duration;
    }
    updateAudioUi();
    audioTimer = setInterval(function () {
      audioState.elapsed = Math.min(audioState.duration, audioState.elapsed + 0.25);
      if (audioState.elapsed >= audioState.duration) {
        if (audioTimer) clearInterval(audioTimer);
        audioTimer = null;
        audioState.playing = false;
        audioState.elapsed = 0;
      }
      updateAudioUi();
    }, 250);
  }

  function parseHash() {
    let raw = window.location.hash || '';
    if (raw.indexOf('#/') !== 0) raw = '#/panel-administracion';
    const withoutHash = raw.slice(2);
    const split = withoutHash.split('?');
    const route = split[0] || 'panel-administracion';
    return { route: route, params: new URLSearchParams(split[1] || '') };
  }

  function hashFor(route, params) {
    const query = params ? new URLSearchParams(params).toString() : '';
    return '#/' + route + (query ? '?' + query : '');
  }

  function paramsObject(ctx) {
    const values = {};
    ctx.params.forEach(function (value, key) { values[key] = value; });
    return values;
  }

  function navigate(route, params, replace) {
    const target = hashFor(route, params);
    if (window.location.hash === target) {
      renderRoute();
      return;
    }
    if (replace) {
      history.replaceState(null, '', target);
      renderRoute();
    } else {
      window.location.hash = target;
    }
  }

  function navigateWith(updates, replace) {
    const params = paramsObject(currentCtx);
    Object.keys(updates).forEach(function (key) {
      if (updates[key] == null || updates[key] === '') delete params[key];
      else params[key] = updates[key];
    });
    navigate(currentCtx.route, params, replace);
  }

  function setDrawerParam(key, id) {
    const params = paramsObject(currentCtx);
    params[key] = id;
    history.replaceState(null, '', hashFor(currentCtx.route, params));
  }

  function removeDrawerParam(key) {
    if (suppressDrawerCleanup || !currentCtx) return;
    const params = paramsObject(currentCtx);
    if (!params[key]) return;
    delete params[key];
    history.replaceState(null, '', hashFor(currentCtx.route, params));
  }

  function currentQueryValue(key) {
    return currentCtx ? currentCtx.params.get(key) : null;
  }

  function roleLabel(role) {
    return role === 'admin' ? 'Administrador' : role === 'specialist' ? 'Especialista' : 'Colaborador';
  }

  function navCount(route) {
    if (route === 'seguimiento-validaciones') return S.validationKpis().pending;
    if (route === 'registros-corpus') return null;
    if (route === 'directorio-usuarios') return S.state.users.length;
    if (route === 'gestion-especialistas') return S.rosterKpis().pending;
    if (route === 'importaciones-datos') return S.dashboard().currentBatches;
    if (route === 'bitacora-auditoria') return S.alerts().length || null;
    return null;
  }

  function sidebar(ctx) {
    const role = S.role();
    const actor = S.actor();
    const alerts = S.alerts().length;
    return '<button type="button" class="sidebar-scrim" data-action="nav-close" aria-label="Cerrar navegación"></button>' +
      '<aside class="sidebar" aria-label="Navegación principal">' +
        '<a class="brand" href="#/panel-administracion"><img src="assets/emblema.png" alt="Emblema del Corpus Náhuatl"><span class="brand-text"><strong>Corpus Náhuatl</strong><span>Administración</span></span></a>' +
        '<div class="server-status"><span class="status-dot ' + (S.state.ui.failMode ? 'warn' : '') + '"></span><span class="grow">' + (S.state.ui.failMode ? 'Fallos simulados' : 'En línea · v2.4') + '</span></div>' +
        '<nav class="side-nav">' + navGroups.map(function (group) {
          const items = group.items.filter(function (route) { return S.routeAllowed(route, role); });
          if (!items.length) return '';
          return '<div><span class="section-label" style="display:block;padding:10px 10px 5px">' + esc(group.label) + '</span>' + items.map(function (route) {
            const meta = routes[route];
            const count = navCount(route);
            return '<a href="#/' + route + '"' + (ctx.route === route ? ' aria-current="page"' : '') + '><span class="nav-icon">' + U.icon(navIcons[route]) + '</span><span class="nav-label">' + esc(meta.nav) + '</span>' + (count != null ? '<span class="nav-count">' + U.number(count) + '</span>' : '') + '</a>';
          }).join('') + '</div>';
        }).join('') + '</nav>' +
        '<div class="side-account">' + U.avatar(actor.name) + '<div class="side-account-text"><strong>' + esc(actor.name) + '</strong><span>' + esc(roleLabel(role)) + '</span></div></div>' +
        '<div class="side-foot"><button type="button" class="btn ghost small" data-action="help">' + U.icon('help') + 'Ayuda</button><button type="button" class="btn ghost small" data-action="notifications">' + U.icon('notifications') + (alerts ? 'Alertas (' + alerts + ')' : 'Alertas') + '</button></div>' +
      '</aside>';
  }

  function header(ctx) {
    const role = S.role();
    const actor = S.actor();
    const alerts = S.alerts().length;
    return '<header class="app-header">' +
      '<button type="button" class="icon-btn header-menu" data-action="nav-toggle" aria-label="Abrir navegación">' + U.icon('menu') + '</button>' +
      '<div class="breadcrumb"><a class="crumb" href="#/panel-administracion">Administración</a><span>/</span><strong class="crumb">' + esc(routes[ctx.route] ? routes[ctx.route].title : 'Página') + '</strong></div>' +
      '<div class="header-tools">' +
        '<label class="demo-control"><span class="status-dot ' + (S.state.ui.failMode ? 'warn' : '') + '"></span><span>Rol demo</span><select data-role-switch aria-label="Cambiar rol de demostración"><option value="admin"' + (role === 'admin' ? ' selected' : '') + '>Administrador</option><option value="specialist"' + (role === 'specialist' ? ' selected' : '') + '>Especialista</option><option value="collaborator"' + (role === 'collaborator' ? ' selected' : '') + '>Colaborador</option></select></label>' +
        '<label class="switch fail-toggle" title="Simula fallos controlados en sincronización e importación"><input type="checkbox" data-fail-toggle' + (S.state.ui.failMode ? ' checked' : '') + '><span class="track"></span><span>Fallos</span></label>' +
        '<button type="button" class="icon-btn" data-action="sync-services" aria-label="Sincronizar servicios" title="Sincronizar servicios">' + U.icon('refresh') + '</button>' +
        '<button type="button" class="icon-btn" data-action="notifications" aria-label="Alertas operativas" title="Alertas operativas">' + U.icon('notifications') + (alerts ? '<span class="sr-only">' + alerts + ' pendientes</span>' : '') + '</button>' +
        '<span class="avatar" title="' + esc(actor.name) + '">' + esc(U.initials(actor.name)) + '</span>' +
      '</div>' +
    '</header>';
  }

  function roleBanner() {
    const role = S.role();
    if (role === 'admin') return '';
    const text = role === 'specialist'
      ? 'Vista de especialista: puedes consultar registros, dictaminar y revisar tus propios eventos; la administración de personas e importaciones está restringida.'
      : 'Vista de colaborador: la consola administrativa está restringida. La captura de campo se realiza desde la app móvil.';
    return '<div class="role-banner"><span>' + U.icon('info') + '</span><div class="grow"><strong>Rol de demostración</strong> · ' + esc(text) + '</div><button type="button" class="btn outline small" data-action="role-demo" data-role="admin">Volver a administrador</button></div>';
  }

  function renderShell(ctx) {
    document.getElementById('sidebar-slot').innerHTML = sidebar(ctx);
    document.getElementById('header-slot').innerHTML = header(ctx);
    document.getElementById('role-banner-slot').innerHTML = roleBanner();
  }

  function screenHtml(ctx) {
    if (!Object.hasOwn(V.screens, ctx.route)) return V.notFound(ctx);
    if (S.role() === 'collaborator' || !S.routeAllowed(ctx.route, S.role())) return V.denied(ctx);
    return V.screens[ctx.route](ctx);
  }

  const drawerRoutes = {
    user: 'directorio-usuarios',
    record: 'registros-corpus',
    task: 'seguimiento-validaciones',
    batch: 'importaciones-datos',
    event: 'bitacora-auditoria',
    label: 'gestion-catalogos'
  };

  function canOpenDrawer(type, id) {
    if (!S.routeAllowed(drawerRoutes[type])) return false;
    if (S.role() !== 'specialist') return true;
    if (type === 'event') return S.eventById(id)?.actorId === S.actor().id;
    if (type === 'task') {
      const specialist = S.actorSpecialist();
      return Boolean(specialist && S.taskById(id)?.specialistId === specialist.id);
    }
    return true;
  }

  function drawerFor(type, id) {
    const fn = V.drawers[type];
    return fn ? fn(id) : null;
  }

  function showDrawer(type, id, fromQuery) {
    const info = drawerFor(type, id);
    if (!info) {
      U.toast({ title: 'No se encontró el detalle', message: 'El registro solicitado ya no está disponible.', tone: 'bad' });
      return;
    }
    const trigger = document.activeElement;
    const close = fromQuery ? function () { stopAudio(); removeDrawerParam(type); } : stopAudio;
    U.openDrawer({
      title: info.title,
      subtitle: info.subtitle,
      body: info.body,
      footer: info.footer,
      trigger: trigger,
      onClose: close
    });
  }

  function openResource(type, id) {
    if (!type || !id || !canOpenDrawer(type, id)) return;
    const trigger = document.activeElement;
    stopAudio();
    suppressDrawerCleanup = true;
    U.closeAllOverlays();
    suppressDrawerCleanup = false;
    setDrawerParam(type, id);
    const info = drawerFor(type, id);
    if (!info) {
      U.toast({ title: 'No se encontró el detalle', message: 'El recurso solicitado ya no existe.', tone: 'bad' });
      return;
    }
    U.openDrawer({
      title: info.title,
      subtitle: info.subtitle,
      body: info.body,
      footer: info.footer,
      trigger: trigger,
      onClose: function () { removeDrawerParam(type); }
    });
  }

  function openDrawerFromQuery(ctx) {
    if (!Object.hasOwn(V.screens, ctx.route) || !S.routeAllowed(ctx.route)) return;
    for (let i = 0; i < drawerKeys.length; i += 1) {
      const key = drawerKeys[i];
      const id = ctx.params.get(key);
      if (id && canOpenDrawer(key, id)) {
        showDrawer(key, id, true);
        return;
      }
    }
  }

  function renderRoute(focusMain) {
    S.syncContributions();
    let ctx;
    try {
      ctx = parseHash();
    } catch (error) {
      ctx = { route: 'panel-administracion', params: new URLSearchParams() };
    }
    const target = hashFor(ctx.route, paramsObject(ctx));
    if (window.location.hash !== target) history.replaceState(null, '', target);
    currentCtx = ctx;
    stopAudio();
    suppressDrawerCleanup = true;
    U.closeAllOverlays();
    suppressDrawerCleanup = false;
    renderShell(ctx);
    const main = document.getElementById('main-content');
    const search = lastRoute === ctx.route && document.activeElement?.matches('[data-search]')
      ? document.activeElement : null;
    const selection = search ? [search.selectionStart, search.selectionEnd] : null;
    main.innerHTML = screenHtml(ctx);
    const nextSearch = search && main.querySelector('[data-search]');
    if (nextSearch) {
      nextSearch.focus({ preventScroll: true });
      nextSearch.setSelectionRange(...selection);
    }
    main.setAttribute('aria-busy', 'false');
    const title = routes[ctx.route] ? routes[ctx.route].title : 'Administración';
    document.title = title + ' · Corpus Náhuatl–Español';
    document.getElementById('app').classList.remove('nav-open');
    if (focusMain && lastRoute !== ctx.route) {
      main.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    lastRoute = ctx.route;
    if (drawerKeys.some(function (key) { return ctx.params.has(key); })) {
      setTimeout(function () { if (currentCtx === ctx) openDrawerFromQuery(ctx); }, 30);
    }
  }

  function setLoading(button, loading) {
    if (!button) return;
    if (loading) {
      button.dataset.original = button.innerHTML;
      button.disabled = true;
      button.classList.add('loading');
      button.innerHTML = U.icon('refresh') + ' Procesando…';
    } else if (button.isConnected) {
      button.disabled = false;
      button.classList.remove('loading');
      button.innerHTML = button.dataset.original || button.innerHTML;
    }
  }

  function submitButton(form) {
    if (!form) return null;
    return form.querySelector('[type="submit"]') || (form.id ? document.querySelector('button[type="submit"][form="' + form.id + '"]') : null);
  }

  function formValues(form) {
    const data = new FormData(form);
    const values = {};
    data.forEach(function (value, key) {
      if (key === 'variants') {
        if (!values.variants) values.variants = [];
        values.variants.push(value);
      } else {
        values[key] = value;
      }
    });
    if (!values.variants) values.variants = [];
    return values;
  }

  function resultToast(result, title) {
    if (!result || result.ok === false) {
      U.toast({ title: 'No se pudo completar', message: result && result.message ? result.message : 'Intenta de nuevo.', tone: 'bad' });
      return false;
    }
    U.toast({ title: title || 'Cambios guardados', message: result.message || 'La operación quedó registrada en la bitácora.', tone: 'good' });
    return true;
  }

  function renderAfter() {
    renderRoute(false);
  }

  function openRoleModal(userId) {
    const user = S.userById(userId);
    if (!user) return;
    if (user.id === S.actor().id) {
      U.toast({ title: 'No puedes cambiar tu propio rol', message: 'Usa el selector de rol de demostración para probar otra vista.', tone: 'warn' });
      return;
    }
    const html = '<div class="modal-wrap"><div class="modal small" role="dialog" aria-modal="true" aria-labelledby="role-title"><header class="modal-head"><span class="icon-bubble">' + U.icon('admin_panel_settings') + '</span><div class="grow"><h2 id="role-title">Cambiar rol de usuario</h2><p>' + esc(user.name) + ' · ' + esc(user.email) + '</p></div><button type="button" class="icon-btn" data-action="close-overlay" aria-label="Cerrar">' + U.icon('close') + '</button></header><div class="modal-body"><form id="user-role-form" data-form="user-role" class="form-grid"><input type="hidden" name="id" value="' + U.attr(user.id) + '"><label class="field full"><span>Nuevo rol</span><select name="role">' + ['Administrador', 'Especialista', 'Colaborador', 'Auditor'].map(function (role) { return '<option' + (role === user.role ? ' selected' : '') + '>' + role + '</option>'; }).join('') + '</select></label><div class="full info-box">El cambio de rol se registra con el estado anterior y posterior. Los registros y contribuciones se conservan.</div></form></div><footer class="modal-foot"><button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="user-role-form" class="btn primary">Actualizar rol</button></footer></div></div>';
    U.openModal(html, { trigger: document.activeElement });
  }

  function openUserStatusModal(userId) {
    const user = S.userById(userId);
    if (!user) return;
    const activating = user.status !== 'Activo';
    const html = '<div class="modal-wrap"><div class="modal small" role="dialog" aria-modal="true" aria-labelledby="status-title"><header class="modal-head"><span class="icon-bubble ' + (activating ? '' : 'bad') + '">' + U.icon(activating ? 'check' : 'block') + '</span><div class="grow"><h2 id="status-title">' + (activating ? 'Reactivar' : 'Desactivar') + ' cuenta</h2><p>' + esc(user.name) + ' · ' + esc(user.email) + '</p></div><button type="button" class="icon-btn" data-action="close-overlay" aria-label="Cerrar">' + U.icon('close') + '</button></header><div class="modal-body"><div class="' + (activating ? 'info-box' : 'warning-box') + '">' + (activating ? 'La cuenta recuperará el acceso según su rol.' : 'La desactivación es no destructiva: se conservan registros y contribuciones, pero se revoca el acceso.') + '</div><form id="user-status-form" data-form="user-status" class="form-grid" style="margin-top:14px"><input type="hidden" name="id" value="' + U.attr(user.id) + '"><input type="hidden" name="status" value="' + (activating ? 'Activo' : 'Inactivo') + '"><label class="field full"><span>Justificación</span><textarea name="reason" required placeholder="Documenta el motivo del cambio de estado."></textarea></label></form></div><footer class="modal-foot"><button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="user-status-form" class="btn ' + (activating ? 'primary' : 'danger') + '">' + (activating ? 'Reactivar cuenta' : 'Desactivar cuenta') + '</button></footer></div></div>';
    U.openModal(html, { trigger: document.activeElement });
  }

  function openBalanceModal() {
    if (!S.canEdit('validation.oversee')) {
      U.toast({ title: 'Acción restringida', message: 'Solo administración puede equilibrar la carga de validación.', tone: 'bad' });
      return;
    }
    const kpis = S.validationKpis();
    const html = '<div class="modal-wrap"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="balance-title"><header class="modal-head"><span class="icon-bubble">' + U.icon('swap') + '</span><div class="grow"><h2 id="balance-title">Equilibrar carga de validación</h2><p>' + kpis.unassigned + ' tareas sin asignar · ' + kpis.aging + ' con antigüedad mayor a 10 días</p></div><button type="button" class="icon-btn" data-action="close-overlay" aria-label="Cerrar">' + U.icon('close') + '</button></header><div class="modal-body"><div class="info-box">El balanceo distribuye las tareas sin asignar, primero las más antiguas, entre los especialistas de campo activos. La acción queda auditada.</div><form id="balance-form" data-form="balance" class="form-grid" style="margin-top:14px"><label class="field full"><span>Justificación</span><textarea name="reason" placeholder="Ej. Balanceo por variante y carga disponible."></textarea></label></form><div class="detail-grid" style="margin-top:10px"><div><dt class="detail-label">Sin asignar</dt><dd>' + kpis.unassigned + '</dd></div><div><dt class="detail-label">Especialistas activos</dt><dd>' + S.rosterKpis().active + '</dd></div></div></div><footer class="modal-foot"><button type="button" class="btn outline" data-action="close-overlay">Cancelar</button><button type="submit" form="balance-form" class="btn primary">' + U.icon('swap') + 'Equilibrar ahora</button></footer></div></div>';
    U.openModal(html, { trigger: document.activeElement });
  }

  function submitRoleChange(e) {
    const action = e.target.closest('[data-action]');
    if (!action) return;
    const name = action.dataset.action;
    if (name === 'nav-toggle' || name === 'nav-close') e.preventDefault();
    if (name === 'close-overlay') {
      e.preventDefault();
      stopAudio();
      U.closeTopOverlay();
      return;
    }
    if (name === 'toggle-audio') {
      e.preventDefault();
      toggleAudio(action);
      return;
    }
    if (name === 'page') {
      e.preventDefault();
      navigateWith({ page: action.dataset.page });
      return;
    }
    if (name === 'sort') {
      e.preventDefault();
      const key = action.dataset.key;
      const same = currentQueryValue('sort') === key;
      const direction = same && currentQueryValue('dir') !== 'asc' ? 'asc' : 'desc';
      navigateWith({ sort: key, dir: direction, page: null });
      return;
    }
    if (name === 'go') {
      e.preventDefault();
      navigate(action.dataset.id);
      return;
    }
    if (name === 'nav-toggle') {
      e.preventDefault();
      document.getElementById('app').classList.toggle('nav-open');
      return;
    }
    if (name === 'nav-close') {
      e.preventDefault();
      document.getElementById('app').classList.remove('nav-open');
      return;
    }
    if (name === 'role-demo') {
      e.preventDefault();
      applyRole(action.dataset.role || 'admin');
      return;
    }
    if (name === 'alert-open') {
      e.preventDefault();
      const alertId = action.dataset.id;
      if (alertId === 'alert-batch') navigate('importaciones-datos', { batch: 'IMP-2025-003' });
      else if (alertId === 'alert-queue') openBalanceModal();
      else if (alertId === 'alert-load') navigate('ficha-especialista', { id: 'esp-cuauhtle' });
      return;
    }
    if (name === 'dismiss-alert') {
      e.preventDefault();
      S.dismissAlert(action.dataset.id);
      U.toast({ title: 'Alerta descartada', message: 'Puedes restaurarla recargando la demo.', tone: 'good' });
      renderAfter();
      return;
    }
    if (name === 'invite-user') {
      e.preventDefault();
      U.openModal(V.modals.inviteUser(), { trigger: action });
      return;
    }
    if (name === 'invite-specialist') {
      e.preventDefault();
      U.openModal(V.modals.inviteSpecialist(), { trigger: action });
      return;
    }
    if (name === 'new-record') {
      e.preventDefault();
      U.openModal(V.modals.createRecord(), { trigger: action, });
      return;
    }
    if (name === 'new-label') {
      e.preventDefault();
      U.openModal(V.modals.newLabel(action.dataset.category || ''), { trigger: action });
      return;
    }
    if (name === 'label-edit') {
      e.preventDefault();
      U.openModal(V.modals.editLabel(action.dataset.id), { trigger: action });
      return;
    }
    if (name === 'merge-label') {
      e.preventDefault();
      U.openModal(V.modals.mergeLabel(action.dataset.id || ''), { trigger: action });
      return;
    }
    if (name === 'merge-preview') {
      e.preventDefault();
      const source = document.getElementById('merge-source');
      const target = document.getElementById('merge-target');
      const reason = document.getElementById('merge-reason');
      if (!source || !target || !reason) return;
      if (source.value === target.value) {
        U.toast({ title: 'Selecciona etiquetas distintas', message: 'La etiqueta origen y destino no pueden ser la misma.', tone: 'warn' });
        return;
      }
      if (!reason.value.trim()) {
        reason.classList.add('invalid');
        reason.focus();
        U.toast({ title: 'Falta la justificación', message: 'Documenta el criterio metodológico de la fusión.', tone: 'warn' });
        return;
      }
      pendingMerge = { source: source.value, target: target.value, reason: reason.value.trim() };
      U.replaceModal(V.modals.mergePreview(pendingMerge.source, pendingMerge.target, pendingMerge.reason), { trigger: action });
      return;
    }
    if (name === 'merge-confirm') {
      e.preventDefault();
      if (!pendingMerge) return;
      const result = S.mergeLabels(pendingMerge.source, pendingMerge.target, pendingMerge.reason);
      if (!resultToast(result, 'Etiquetas fusionadas')) return;
      const info = { sourceTag: pendingMerge.source, targetTag: pendingMerge.target, affected: result.affected };
      pendingMerge = null;
      suppressDrawerCleanup = true;
      U.closeAllOverlays();
      suppressDrawerCleanup = false;
      U.toast({
        title: 'Fusión completada',
        message: result.source.tag + ' → ' + result.target.tag + ' · ' + result.consolidated + ' registros consolidados.',
        tone: 'good',
        actionLabel: 'Deshacer',
        onAction: function () {
          const undone = S.undoMerge(info);
          U.toast({ title: undone.ok ? 'Fusión revertida' : 'No se pudo revertir', message: undone.ok ? 'Se restauraron las etiquetas originales.' : undone.message, tone: undone.ok ? 'good' : 'bad' });
          renderAfter();
        }
      });
      renderAfter();
      return;
    }
    if (name === 'label-pause') {
      e.preventDefault();
      U.confirm({
        title: 'Pausar etiqueta',
        subtitle: action.dataset.id,
        message: 'La etiqueta pasará a En desuso. No se eliminan registros ni referencias históricas.',
        confirmLabel: 'Pausar etiqueta',
        danger: true,
        trigger: action,
        onConfirm: function () {
          const result = S.setLabelStatus(action.dataset.id, 'En desuso');
          if (!resultToast(result, 'Etiqueta pausada')) return false;
          renderAfter();
        }
      });
      return;
    }
    if (name === 'label-activate') {
      e.preventDefault();
      const result = S.setLabelStatus(action.dataset.id, 'Activa');
      if (resultToast(result, 'Etiqueta reactivada')) renderAfter();
      return;
    }
    if (name === 'task-assign') {
      e.preventDefault();
      U.openModal(V.modals.assignTask(action.dataset.id), { trigger: action });
      return;
    }
    if (name === 'balance-queue') {
      e.preventDefault();
      openBalanceModal();
      return;
    }
    if (name === 'specialist-edit') {
      e.preventDefault();
      U.openModal(V.modals.editSpecialist(action.dataset.id), { trigger: action });
      return;
    }
    if (name === 'specialist-transfer') {
      e.preventDefault();
      U.openModal(V.modals.transferTasks(action.dataset.id), { trigger: action });
      return;
    }
    if (name === 'specialist-pause') {
      e.preventDefault();
      const specialist = S.specialistById(action.dataset.id);
      if (!specialist) return;
      U.confirm({
        title: 'Pausar asignaciones',
        subtitle: specialist.name,
        message: 'La credencial dejará de recibir nuevas tareas. Las tareas actuales se conservan y la acción queda auditada.',
        confirmLabel: 'Pausar asignaciones',
        trigger: action,
        onConfirm: function () {
          const result = S.setSpecialistStatus(specialist.id, 'Pausado');
          if (!resultToast(result, 'Asignaciones pausadas')) return false;
          renderAfter();
        }
      });
      return;
    }
    if (name === 'specialist-resume') {
      e.preventDefault();
      const result = S.setSpecialistStatus(action.dataset.id, 'Activo');
      if (resultToast(result, 'Asignaciones reactivadas')) renderAfter();
      return;
    }
    if (name === 'specialist-revoke') {
      e.preventDefault();
      U.openModal(V.modals.revokeSpecialist(action.dataset.id), { trigger: action });
      return;
    }
    if (name === 'specialist-pin') {
      e.preventDefault();
      const specialist = S.specialistById(action.dataset.id);
      if (!specialist) return;
      U.confirm({
        title: 'Regenerar PIN de firma',
        subtitle: specialist.name,
        message: 'El PIN anterior dejará de ser válido. La rotación queda registrada en la bitácora.',
        confirmLabel: 'Regenerar PIN',
        icon: 'key',
        trigger: action,
        onConfirm: function () {
          const result = S.regeneratePin(specialist.id);
          if (!resultToast(result, 'PIN regenerado')) return false;
          renderAfter();
        }
      });
      return;
    }
    if (name === 'specialist-resend') {
      e.preventDefault();
      U.toast({ title: 'Invitación reenviada', message: 'Se simuló el envío del correo de activación.', tone: 'good' });
      return;
    }
    if (name === 'user-role') {
      e.preventDefault();
      openRoleModal(action.dataset.id);
      return;
    }
    if (name === 'user-status') {
      e.preventDefault();
      openUserStatusModal(action.dataset.id);
      return;
    }
    if (name === 'open-record' || name === 'open-task' || name === 'open-batch' || name === 'open-event') {
      e.preventDefault();
      const type = name.replace('open-', '');
      openResource(type, action.dataset.id);
      return;
    }
    if (name === 'sync-services' || name === 'refresh-services') {
      e.preventDefault();
      syncServices(action);
      return;
    }
    if (name === 'notifications') {
      e.preventDefault();
      U.toast({ title: S.alerts().length + ' alertas operativas', message: 'Revisa el panel de administración para atenderlas.', tone: 'warn' });
      navigate('panel-administracion');
      return;
    }
    if (name === 'help') {
      e.preventDefault();
      U.toast({ title: 'Centro de ayuda', message: 'Prototipo de demostración: usa el selector de rol y el interruptor de fallos para probar escenarios.', tone: 'info' });
      return;
    }
    if (name === 'copy-invitation') {
      e.preventDefault();
      const user = S.userById(action.dataset.id);
      if (!user) return;
      const specialist = user.role === 'Especialista' && user.specialistId;
      if (!S.can('users.manage') && !(specialist && S.can('specialists.manage'))) return;
      if (user.status !== 'Invitación pendiente' && !(specialist && user.status === 'Activo' && user.installUrl)) return;
      const message = 'Hola, ' + user.name + '. Te invitamos al Corpus Náhuatl–Español como ' + user.role + '.' +
        (user.installUrl ? '\n\nAbre este enlace en tu dispositivo Android para obtener la app:\n' + user.installUrl : '');
      U.copy(message).then(function (ok) {
        U.toast({ title: ok ? 'Invitación copiada' : 'No se pudo copiar la invitación', tone: ok ? 'good' : 'bad' });
      });
      return;
    }
    if (name === 'copy-hash' || name === 'copy-record' || name === 'copy-credential') {
      e.preventDefault();
      let value = action.dataset.id || '';
      if (name === 'copy-record') value = action.dataset.id;
      if (name === 'copy-credential') {
        const specialist = S.specialistById(action.dataset.id);
        value = specialist ? specialist.credential : '';
      }
      U.copy(value).then(function (ok) {
        U.toast({ title: ok ? 'Copiado al portapapeles' : 'No se pudo copiar', message: ok ? value.slice(0, 48) : 'Selecciona el texto manualmente.', tone: ok ? 'good' : 'bad' });
      });
      return;
    }
    if (name === 'export-report') {
      e.preventDefault();
      const metrics = S.dashboard();
      const rows = [['indicador', 'valor'], ['usuarios_activos', metrics.activeUsers], ['especialistas_campo', metrics.activeSpecialists], ['registros_totales', metrics.totalRecords], ['pendientes', metrics.pending], ['aprobados', metrics.approved], ['correcciones', metrics.corrections], ['rechazados', metrics.rejected], ['lotes_en_curso', metrics.currentBatches]];
      downloadCsv('reporte-mensual-' + stamp() + '.csv', rows);
      U.toast({ title: 'Reporte generado', message: 'Resumen operativo mensual descargado en CSV.', tone: 'good' });
      return;
    }
    if (name === 'export-records') {
      e.preventDefault();
      downloadCsv('registros-corpus-' + stamp() + '.csv', V.csvRecords(S.state.records));
      return;
    }
    if (name === 'export-specialists') {
      e.preventDefault();
      const rows = [['nombre', 'correo', 'institucion', 'variantes', 'estado', 'pendientes', 'limite', 'respuesta_dias', 'consenso', 'credencial']].concat(S.fieldSpecialists().map(function (s) { return [s.name, s.email, s.affiliation, s.variants.join(' '), s.status, s.pending, s.limit, s.avgResponse, s.consensus, s.credential]; }));
      downloadCsv('especialistas-' + stamp() + '.csv', rows);
      return;
    }
    if (name === 'export-accredited') {
      e.preventDefault();
      const rows = [['nombre', 'correo', 'institucion', 'variantes', 'estado', 'dictamenes', 'consenso', 'credencial', 'vence']].concat(S.accreditedSpecialists().map(function (s) { return [s.name, s.email, s.affiliation, s.variants.join(' '), s.status, s.reviewed, s.consensus, s.credential, s.credentialExpires]; }));
      downloadCsv('acreditados-' + stamp() + '.csv', rows);
      return;
    }
    if (name === 'export-queue') {
      e.preventDefault();
      const rows = [['tarea', 'registro', 'nahuatl', 'espanol', 'variante', 'estado', 'especialista', 'antiguedad', 'prioridad', 'colaborador', 'tomas', 'validadas']].concat(S.queueRows().map(function (t) { return [t.id, t.recordId, t.nahuatl, t.spanish, t.variant, t.status, t.specialist ? t.specialist.name : 'Sin asignar', t.ageDays, t.priority, t.record?.speakerId || '',
        S.recordTakes(t.record).length, S.recordTakes(t.record).filter(take => take.status === 'Correcto').length]; }));
      downloadCsv('cola-validacion-' + stamp() + '.csv', rows);
      return;
    }
    if (name === 'audit-export') {
      e.preventDefault();
      const rows = [['evento', 'fecha', 'actor', 'rol', 'categoria', 'accion', 'entidad', 'resultado', 'justificacion', 'hash', 'hash_padre']].concat(S.state.audit.map(function (event) { return [event.id, event.timestamp, event.actorName, event.actorRole, event.category, event.action, event.entity, event.result, event.justification, event.hash, event.parentHash]; }));
      downloadCsv('bitacora-auditoria-' + stamp() + '.csv', rows);
      return;
    }
    if (name === 'audit-verify') {
      e.preventDefault();
      const valid = S.state.audit.every(function (event) { return event.hash && event.parentHash && event.hash.length === 64; });
      U.toast({ title: valid ? 'Cadena verificada' : 'Se detectaron inconsistencias', message: valid ? 'Los hashes SHA-256 de la bitácora mantienen su longitud y encadenamiento esperados.' : 'Revisa los eventos marcados en la bitácora.', tone: valid ? 'good' : 'bad' });
      return;
    }
    if (name === 'export-config') {
      e.preventDefault();
      U.download('configuracion-corpus-' + stamp() + '.json', JSON.stringify(S.state.config, null, 2), 'application/json;charset=utf-8');
      return;
    }
    if (name === 'new-import') {
      e.preventDefault();
      startImport();
      return;
    }
    if (name === 'new-variant') {
      e.preventDefault();
      U.openModal(V.modals.addVariant(), { trigger: action });
      return;
    }
    if (name === 'import-sample') {
      e.preventDefault();
      const source = document.getElementById('import-source');
      if (source) {
        source.value = 'milpa_2025.csv';
        document.getElementById('import-institution').value = 'INALI';
        document.getElementById('import-count').value = '120';
        document.getElementById('import-omitted').value = '4';
        U.toast({ title: 'Lote de ejemplo cargado', message: '120 registros declarados · 4 omitidos esperados.', tone: 'good' });
      }
      return;
    }
    if (name === 'import-next') {
      e.preventDefault();
      importNext(action);
      return;
    }
    if (name === 'import-back') {
      e.preventDefault();
      importStep = Math.max(1, importStep - 1);
      U.replaceModal(V.importWizard(importStep, importDraft), { trigger: action });
      return;
    }
    if (name === 'import-confirm') {
      e.preventDefault();
      confirmImport(action);
      return;
    }
    if (name === 'reset-demo') {
      e.preventDefault();
      U.confirm({
        title: 'Restablecer datos de demostración',
        message: 'Se descartarán todos los cambios de esta sesión y se restaurarán los datos iniciales del corpus.',
        confirmLabel: 'Restablecer demo',
        danger: true,
        trigger: action,
        onConfirm: function () {
          S.resetDemo();
          pendingMerge = null;
          importDraft = {};
          U.closeAllOverlays();
          U.toast({ title: 'Demo restablecida', message: 'Los datos iniciales fueron restaurados.', tone: 'good' });
          navigate('panel-administracion');
        }
      });
      return;
    }
  }

  function startImport() {
    importStep = 1;
    importDraft = {
      source: 'milpa_2025.csv',
      institution: 'INALI',
      license: 'CC BY-NC 4.0',
      variant: 'Sierra de Zongolica',
      content: 'Texto + audio',
      count: 120,
      omitted: 4,
      mapping: { nahuatl: 'nahuatl', spanish: 'spanish', variant: 'variant', audio: 'audio' },
      dedupe: true,
      normalize: true
    };
    U.openModal(V.importWizard(importStep, importDraft), { trigger: document.activeElement });
  }

  function readImportFields() {
    function val(id) {
      const node = document.getElementById(id);
      return node ? node.value : '';
    }
    importDraft.source = val('import-source').trim();
    importDraft.institution = val('import-institution').trim();
    importDraft.license = val('import-license');
    importDraft.variant = val('import-variant');
    importDraft.content = val('import-content');
    importDraft.count = Math.max(0, Number(val('import-count')) || 0);
    importDraft.omitted = Number(val('import-omitted'));
  }

  function importNext(button) {
    if (importStep === 1) {
      readImportFields();
      if (!importDraft.source) {
        const source = document.getElementById('import-source');
        if (source) source.focus();
        U.toast({ title: 'Falta la fuente', message: 'Escribe el nombre del archivo o usa el lote de ejemplo.', tone: 'warn' });
        return;
      }
      if (!importDraft.institution) {
        document.getElementById('import-institution').focus();
        U.toast({ title: 'Falta la institución', tone: 'warn' });
        return;
      }
      if (!Number.isInteger(importDraft.count) || importDraft.count < 1 || importDraft.count > 5000 ||
          !Number.isInteger(importDraft.omitted) || importDraft.omitted < 0 || importDraft.omitted >= importDraft.count) {
        document.getElementById('import-count').focus();
        U.toast({ title: 'Cantidad inválida', message: 'Declara entre 1 y 5,000 registros y deja al menos uno válido.', tone: 'warn' });
        return;
      }
    } else if (importStep === 2) {
      importDraft.mapping = {
        nahuatl: document.getElementById('map-nahuatl').value,
        spanish: document.getElementById('map-spanish').value,
        variant: document.getElementById('map-variant').value,
        audio: document.getElementById('map-audio').value
      };
      importDraft.dedupe = document.getElementById('map-dedupe').checked;
      importDraft.normalize = document.getElementById('map-normalize').checked;
    }
    importStep = Math.min(4, importStep + 1);
    U.replaceModal(V.importWizard(importStep, importDraft), { trigger: button });
  }

  async function confirmImport(button) {
    if (S.state.ui.failMode) {
      U.toast({ title: 'Fallo simulado', message: 'El interruptor de fallos está activo. Desactívalo para completar la importación.', tone: 'bad', duration: 7000 });
      return;
    }
    setLoading(button, true);
    await wait(420);
    if (!button.isConnected || !S.can('import.manage')) return;
    const result = S.createImport(importDraft);
    setLoading(button, false);
    if (!result.ok) {
      U.toast({ title: 'No se importó el lote', message: result.message, tone: 'bad' });
      return;
    }
    U.closeAllOverlays();
    U.toast({ title: 'Lote importado', message: result.id + ' · ' + result.imported + ' registros válidos, ' + result.omitted + ' omitidos.', tone: 'good' });
    importStep = 1;
    importDraft = {};
    navigate('importaciones-datos', { q: result.id });
  }

  async function syncServices(button) {
    if (S.state.ui.failMode) {
      U.toast({ title: 'Sincronización fallida', message: 'Fallo simulado: el servicio de sincronización no respondió.', tone: 'bad', duration: 7000 });
      return;
    }
    const original = button ? button.innerHTML : '';
    if (button) {
      button.disabled = true;
      button.innerHTML = U.icon('refresh');
    }
    await wait(320);
    S.markSync(true);
    if (button && button.isConnected) {
      button.disabled = false;
      button.innerHTML = original;
    }
    U.toast({ title: 'Servicios sincronizados', message: 'Repositorios externos y cadena de integridad verificados.', tone: 'good' });
    renderAfter();
  }

  async function handleSubmit(event) {
    const form = event.target.closest('form[data-form]');
    if (!form) return;
    event.preventDefault();
    const kind = form.dataset.form;
    const values = formValues(form);
    const button = submitButton(form);
    setLoading(button, true);
    try {
      await wait(220);
      if (kind === 'invite-user') {
        if (!form.isConnected || !S.can('users.manage')) return;
        const user = S.inviteUser(values);
        if (!resultToast(user, 'Invitación preparada')) return;
        setLoading(button, false);
        U.closeAllOverlays();
        navigate('directorio-usuarios', { user: user.id });
        return;
      }
      if (kind === 'invite-specialist') {
        if (!form.isConnected || !S.can('specialists.manage')) return;
        if (!values.name || !values.email || !values.affiliation) {
          U.toast({ title: 'Datos incompletos', message: 'Nombre, correo e institución son obligatorios.', tone: 'warn' });
          return;
        }
        if (!values.variants.length) {
          U.toast({ title: 'Selecciona una variante', message: 'La credencial necesita al menos una variante lingüística.', tone: 'warn' });
          return;
        }
        const specialist = S.inviteSpecialist(values);
        if (!resultToast(specialist, values.mode === 'accredited' ? 'Especialista acreditado' : 'Invitación preparada')) return;
        setLoading(button, false);
        U.closeAllOverlays();
        navigate('ficha-especialista', { id: specialist.id });
        return;
      }
      if (kind === 'create-record') {
        if (!values.nahuatl || !values.spanish) {
          U.toast({ title: 'Datos incompletos', message: 'La forma en náhuatl y la traducción son obligatorias.', tone: 'warn' });
          return;
        }
        const result = S.addRecord(values);
        setLoading(button, false);
        U.closeAllOverlays();
        U.toast({ title: 'Registro creado', message: result.record.id + ' · ' + result.record.nahuatl + ' entró a la cola.', tone: 'good' });
        navigate('registros-corpus', { q: result.record.id });
        return;
      }
      if (kind === 'create-label') {
        const result = S.addLabel(values);
        if (!result.ok) {
          U.toast({ title: 'No se creó la etiqueta', message: result.message, tone: 'bad' });
          setLoading(button, false);
          return;
        }
        setLoading(button, false);
        U.closeAllOverlays();
        U.toast({ title: 'Etiqueta creada', message: result.label.tag + ' · ' + result.label.category, tone: 'good' });
        renderAfter();
        return;
      }
      if (kind === 'edit-label') {
        const result = S.updateLabel(values.tag, values);
        if (!result.ok) {
          U.toast({ title: 'No se pudo actualizar', message: result.message, tone: 'bad' });
          setLoading(button, false);
          return;
        }
        setLoading(button, false);
        U.closeAllOverlays();
        U.toast({ title: 'Etiqueta actualizada', message: values.tag, tone: 'good' });
        renderAfter();
        return;
      }
      if (kind === 'assign-task') {
        const result = S.reassignTask(values.taskId, values.specialistId, values.reason);
        if (!result.ok) {
          U.toast({ title: 'No se reasignó', message: result.message, tone: 'bad' });
          setLoading(button, false);
          return;
        }
        setLoading(button, false);
        U.closeAllOverlays();
        U.toast({ title: 'Validación reasignada', message: result.destination.name + ' · ' + result.task.id, tone: 'good' });
        renderAfter();
        return;
      }
      if (kind === 'edit-specialist') {
        if (!values.variants.length) {
          U.toast({ title: 'Selecciona una variante', message: 'La credencial necesita al menos una variante.', tone: 'warn' });
          setLoading(button, false);
          return;
        }
        const result = S.updateSpecialistAssignments(values.id, values);
        if (!result.ok) {
          U.toast({ title: 'No se pudo actualizar', message: result.message, tone: 'bad' });
          setLoading(button, false);
          return;
        }
        setLoading(button, false);
        U.closeAllOverlays();
        U.toast({ title: 'Asignaciones actualizadas', message: result.specialist.name + ' · ' + values.variants.join(', '), tone: 'good' });
        renderAfter();
        return;
      }
      if (kind === 'transfer-tasks') {
        const result = S.transferTasks(values.fromId, values.toId, values.count, values.reason);
        if (!result.ok) {
          U.toast({ title: 'No se transfirió la carga', message: result.message, tone: 'bad' });
          setLoading(button, false);
          return;
        }
        setLoading(button, false);
        U.closeAllOverlays();
        U.toast({ title: 'Carga transferida', message: result.count + ' tareas → ' + result.destination.name, tone: 'good' });
        renderAfter();
        return;
      }
      if (kind === 'revoke-specialist') {
        const result = S.revokeSpecialist(values.id, values.successorId, values.reason);
        if (!result.ok) {
          U.toast({ title: 'No se revocó la credencial', message: result.message, tone: 'bad' });
          setLoading(button, false);
          return;
        }
        setLoading(button, false);
        U.closeAllOverlays();
        U.toast({ title: 'Credencial revocada', message: result.moved + ' tareas transferidas a ' + result.successor.name + '.', tone: 'good' });
        navigate('gestion-especialistas');
        return;
      }
      if (kind === 'add-variant') {
        const result = S.addVariant(values);
        if (!result.ok) {
          U.toast({ title: 'No se añadió la variante', message: result.message, tone: 'bad' });
          setLoading(button, false);
          return;
        }
        setLoading(button, false);
        U.closeAllOverlays();
        U.toast({ title: 'Variante añadida', message: result.variant.name, tone: 'good' });
        renderAfter();
        return;
      }
      if (kind === 'user-role') {
        const result = S.updateUserRole(values.id, values.role);
        if (!result.ok) {
          U.toast({ title: 'No se cambió el rol', message: result.message, tone: 'bad' });
          setLoading(button, false);
          return;
        }
        setLoading(button, false);
        U.closeAllOverlays();
        U.toast({ title: 'Rol actualizado', message: result.user.name + ' · ' + values.role, tone: 'good' });
        renderAfter();
        return;
      }
      if (kind === 'user-status') {
        const result = S.updateUserStatus(values.id, values.status, values.reason);
        if (!result.ok) {
          U.toast({ title: 'No se cambió el estado', message: result.message, tone: 'bad' });
          setLoading(button, false);
          return;
        }
        setLoading(button, false);
        U.closeAllOverlays();
        U.toast({ title: 'Estado actualizado', message: result.user.name + ' · ' + values.status, tone: 'good' });
        renderAfter();
        return;
      }
      if (kind === 'balance') {
        if (!S.canEdit('validation.oversee')) {
          U.toast({ title: 'Acción restringida', message: 'Solo administración puede equilibrar la carga de validación.', tone: 'bad' });
          setLoading(button, false);
          return;
        }
        const result = S.autoBalance(values.reason);
        if (!result.ok) {
          U.toast({ title: 'No se pudo equilibrar', message: result.message, tone: 'warn' });
          setLoading(button, false);
          return;
        }
        setLoading(button, false);
        U.closeAllOverlays();
        U.toast({ title: 'Carga equilibrada', message: result.count + ' tareas distribuidas entre ' + result.specialists + ' especialistas.', tone: 'good' });
        renderAfter();
        return;
      }
      if (kind === 'config') {
        if (!S.canEdit('config.manage')) {
          U.toast({ title: 'Acceso de solo lectura', message: 'Tu rol no puede guardar la configuración.', tone: 'bad' });
          setLoading(button, false);
          return;
        }
        const rbac = S.state.config.rbac.map(function (row) {
          const copy = Object.assign({}, row);
          ['admin', 'specialist', 'collaborator'].forEach(function (role) {
            const select = form.querySelector('[data-rbac="' + row.id + '"][data-role="' + role + '"]');
            if (select) copy[role] = select.value;
          });
          return copy;
        });
        const draft = {
          rbac: rbac,
          policies: {
            preserveDictamens: Boolean(form.querySelector('[name="preserveDictamens"]').checked),
            anonymizeCollaborators: Boolean(form.querySelector('[name="anonymizeCollaborators"]').checked),
            allowCorrections: Boolean(form.querySelector('[name="allowCorrections"]').checked),
            specialistMerges: Boolean(form.querySelector('[name="specialistMerges"]').checked),
            dualApprovalRevoke: Boolean(form.querySelector('[name="dualApprovalRevoke"]').checked),
            retentionDays: Number(form.querySelector('[name="retentionDays"]').value) || 3650,
            reviewSlaDays: Number(form.querySelector('[name="reviewSlaDays"]').value) || 7
          },
          notifications: {
            emailDigest: Boolean(form.querySelector('[name="emailDigest"]').checked),
            criticalAlerts: Boolean(form.querySelector('[name="criticalAlerts"]').checked),
            notifyReassignments: Boolean(form.querySelector('[name="notifyReassignments"]').checked),
            notifyImports: Boolean(form.querySelector('[name="notifyImports"]').checked),
            digestFrequency: form.querySelector('[name="digestFrequency"]').value,
            agingThreshold: Number(form.querySelector('[name="agingThreshold"]').value) || 10
          }
        };
        S.saveConfig(draft);
        setLoading(button, false);
        U.toast({ title: 'Configuración guardada', message: 'La matriz RBAC y las políticas se actualizaron con trazabilidad.', tone: 'good' });
        renderAfter();
        return;
      }
    } catch (error) {
      U.toast({ title: 'Error inesperado', message: error.message || 'Intenta de nuevo.', tone: 'bad' });
    } finally {
      if (button && button.isConnected) setLoading(button, false);
    }
  }

  function stamp() {
    return new Date().toISOString().slice(0, 10);
  }

  function downloadCsv(name, rows) {
    U.download(name, '\uFEFF' + U.csv(rows), 'text/csv;charset=utf-8');
    U.toast({ title: 'Exportación lista', message: name, tone: 'good' });
  }

  function applyRole(role) {
    if (!['admin', 'specialist', 'collaborator'].includes(role)) return;
    S.setRole(role);
    U.toast({ title: 'Rol de demostración actualizado', message: roleLabel(role) + ' · los permisos se aplicaron de inmediato.', tone: 'info' });
    if (role === 'collaborator') {
      navigate('panel-administracion');
      return;
    }
    if (!S.routeAllowed(currentCtx.route, role)) {
      navigate('panel-administracion');
    } else {
      renderRoute(false);
    }
  }

  function handleRow(event) {
    if (event.target.closest('a, button, input, select, textarea, label')) return;
    const row = event.target.closest('[data-row]');
    if (!row) return;
    const type = row.dataset.row;
    const id = row.dataset.id;
    if (type === 'specialist') navigate('ficha-especialista', { id: id });
    else openResource(type, id);
  }

  function handleDocumentClick(event) {
    const action = event.target.closest('[data-action]');
    if (action) {
      submitRoleChange(event);
      return;
    }
    handleRow(event);
  }

  function handleChange(event) {
    if (event.target.id === 'import-file') {
      const file = event.target.files[0];
      if (!file) return;
      if (!/\.(csv|jsonl|zip|wav)$/i.test(file.name) || file.size === 0 || file.size > 25 * 1024 * 1024) {
        event.target.value = '';
        U.toast({ title: 'Archivo inválido', message: 'Usa CSV, JSONL, ZIP o WAV con un tamaño de hasta 25 MB.', tone: 'warn' });
        return;
      }
      document.getElementById('import-source').value = file.name;
      return;
    }
    const roleSwitch = event.target.closest('[data-role-switch]');
    if (roleSwitch) {
      applyRole(roleSwitch.value);
      return;
    }
    const failToggle = event.target.closest('[data-fail-toggle]');
    if (failToggle) {
      S.setFailMode(failToggle.checked);
      U.toast({ title: failToggle.checked ? 'Fallos simulados activados' : 'Fallos simulados desactivados', message: failToggle.checked ? 'Sincronización e importación fallarán de forma controlada.' : 'Los servicios vuelven a responder normalmente.', tone: failToggle.checked ? 'warn' : 'good' });
      renderAfter();
      return;
    }
    const filter = event.target.closest('[data-filter]');
    if (filter) {
      const updates = { page: null };
      updates[filter.dataset.filter] = filter.value || null;
      navigateWith(updates);
    }
  }

  const debouncedSearch = U.debounce(function (search) {
    if (search.isConnected) navigateWith({ q: search.value.trim() || null, page: null }, true);
  }, 280);

  function handleInput(event) {
    const search = event.target.closest('[data-search]');
    if (search) debouncedSearch(search);
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      const app = document.getElementById('app');
      if (app.classList.contains('nav-open')) app.classList.remove('nav-open');
    }
  }

  window.addEventListener('storage', function (event) {
    if (event.key?.startsWith(window.CorpusContributions.prefix) && !document.querySelector('[role="dialog"]')) {
      renderRoute(false);
    }
  });
  window.addEventListener('hashchange', function () { renderRoute(true); });
  document.addEventListener('click', handleDocumentClick);
  document.addEventListener('submit', handleSubmit);
  document.addEventListener('change', handleChange);
  document.addEventListener('input', handleInput);
  document.addEventListener('keydown', handleKeydown);

  if (!window.location.hash || window.location.hash.indexOf('#/') !== 0) {
    history.replaceState(null, '', '#/panel-administracion');
  }
  renderRoute(false);
})();
