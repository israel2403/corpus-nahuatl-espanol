(function () {
  'use strict';

  const CNE = (window.CNE = window.CNE || {});
  const icons = {
    dashboard: ['M3 10 12 3l9 7v10h-6v-6H9v6H3z'],
    users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
    verified_user: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10', 'm9 12 2 2 4-4'],
    menu_book: ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20', 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'],
    fact_check: ['M9 11l3 3L22 4', 'M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'],
    auto_stories: ['M3 5.5A2.5 2.5 0 0 1 5.5 3H11v18H5.5A2.5 2.5 0 0 0 3 23.5z', 'M21 5.5A2.5 2.5 0 0 0 18.5 3H13v18h5.5a2.5 2.5 0 0 1 2.5 2.5z'],
    cloud_sync: ['M4 11a8 8 0 0 1 14-5l2 2', 'M20 4v5h-5', 'M20 13a8 8 0 0 1-14 5l-2-2', 'M4 20v-5h5'],
    history: ['M3 3v5h5', 'M3.05 13A9 9 0 1 0 6 5.3L3 8', 'M12 7v5l4 2'],
    settings: ['M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6h.08A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9v.08A1.65 1.65 0 0 0 20.91 10H21a2 2 0 1 1 0 4h-.09A1.65 1.65 0 0 0 19.4 15z'],
    search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16', 'm21 21-4.35-4.35'],
    filter: ['M22 3H2l8 9.46V19l4 2v-8.54z'],
    download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
    upload: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M17 8l-5-5-5 5', 'M12 3v12'],
    add: ['M12 5v14', 'M5 12h14'],
    close: ['M18 6 6 18', 'M6 6l12 12'],
    chevron_left: ['m15 18-6-6 6-6'],
    chevron_right: ['m9 18 6-6-6-6'],
    chevron_down: ['m6 9 6 6 6-6'],
    chevron_up: ['m18 15-6-6-6 6'],
    visibility: ['M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6', 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
    edit: ['M12 20h9', 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z'],
    more_vert: ['M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2', 'M12 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2', 'M12 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2'],
    play: ['m8 5 11 7-11 7z'],
    pause: ['M9 5v14', 'M15 5v14'],
    stop: ['M6 6h12v12H6z'],
    check: ['m5 12 4 4L19 6'],
    warning: ['M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z', 'M12 9v4', 'M12 17h.01'],
    error: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20', 'M12 8v4', 'M12 16h.01'],
    info: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20', 'M12 16v-4', 'M12 8h.01'],
    refresh: ['M20 11a8 8 0 0 0-14-5l-2 2', 'M4 4v5h5', 'M4 13a8 8 0 0 0 14 5l2-2', 'M20 20v-5h-5'],
    swap: ['M7 16l-4-4 4-4', 'M3 12h18', 'M17 8l4 4-4 4'],
    lock: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 0 1 8 0v4'],
    shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10'],
    language: ['M5 8h12', 'M9 4v4c0 4-3 8-6 9', 'M5 12c2 4 5 6 9 7', 'm14 21 4-10 4 10', 'M15.5 17.5h5'],
    storage: ['M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3', 'M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6', 'M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6'],
    notifications: ['M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9', 'M13.7 21a2 2 0 0 1-3.4 0'],
    policy: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6', 'M9 15h6', 'M9 11h2'],
    arrow_back: ['m15 18-6-6 6-6'],
    arrow_forward: ['m9 18 6-6-6-6'],
    arrow_up: ['M12 19V5', 'm5 12 7-7 7 7'],
    arrow_down: ['M12 5v14', 'm19 12-7 7-7-7'],
    person: ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0'],
    mail: ['M4 4h16v16H4z', 'm22 6-10 7L2 6'],
    location: ['M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 0 1 18 0z', 'M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
    calendar: ['M6 2v4', 'M18 2v4', 'M3 6h18v16H3z', 'M3 11h18'],
    clock: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20', 'M12 6v6l4 2'],
    database: ['M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3', 'M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6', 'M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6'],
    file: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6'],
    link: ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71', 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
    copy: ['M9 9h13v13H9z', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'],
    external: ['M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6', 'M15 3h6v6', 'M10 14 21 3'],
    delete: ['M3 6h18', 'M9 6V3h6v3', 'm15 6-1 15H6L5 6', 'M10 11v7', 'M14 11v7'],
    pause_circle: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20', 'M10 9v6', 'M14 9v6'],
    play_circle: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20', 'm10 8 6 4-6 4z'],
    check_circle: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20', 'm8 12 3 3 5-6'],
    cancel: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20', 'm9 9 6 6', 'm15 9-6 6'],
    sort: ['m3 6 4-4 4 4', 'M7 2v20', 'm21 18-4 4-4-4', 'M17 22V2'],
    help: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20', 'M9.1 9a3 3 0 1 1 4.8 2.4c-1.1.8-1.9 1.5-1.9 3.1', 'M12 18h.01'],
    logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'm16 17 5-5-5-5', 'M21 12H9'],
    menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
    tune: ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M1 14h6', 'M9 8h6', 'M17 16h6'],
    assignment: ['M9 4H5v17h14V4h-4', 'M9 3h6v4H9z', 'M8 12h8', 'M8 16h5'],
    account_tree: ['M6 3v6', 'M18 3v6', 'M12 9v6', 'M6 9h12', 'M6 15h12', 'M6 15v6', 'M18 15v6'],
    speed: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20', 'M12 12l4-4', 'M12 12h.01'],
    trending_up: ['m3 17 6-6 4 4 8-8', 'M15 7h6v6'],
    trending_down: ['m3 7 6 6 4-4 8 8', 'M15 17h6v-6'],
    verified: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10', 'm9 12 2 2 4-4'],
    workspace_premium: ['M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12', 'M8.2 14 7 22l5-3 5 3-1.2-8'],
    fingerprint: ['M12 11a2 2 0 0 0-2 2c0 3-1 4-1 4', 'M14 13a4 4 0 0 0-4-4', 'M17 12a7 7 0 0 0-7-7', 'M9 22s2-3 2-9a1 1 0 0 1 1-1', 'M17 17c0 3 1 4 1 4', 'M20 12a10 10 0 0 0-10-10'],
    key: ['M21 2l-2 2', 'm15.5 7.5 3 3L22 7l-3-3', 'm11 11 9 9', 'M7 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8'],
    send: ['m22 2-7 20-4-9-9-4z', 'M22 2 11 13'],
    save: ['M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z', 'M17 21v-8H7v8', 'M7 3v5h8'],
    undo: ['M3 7v6h6', 'M3.5 13a9 9 0 1 0 2.1-6.3L3 10'],
    group: ['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M23 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
    person_add: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M19 8v6', 'M16 11h6'],
    admin_panel_settings: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10', 'M12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4', 'M8 16a4 4 0 0 1 8 0'],
    lan: ['M4 4h16v16H4z', 'M8 8h8v8H8z', 'M12 2v2', 'M12 20v2', 'M2 12h2', 'M20 12h2'],
    router: ['M4 14h16v6H4z', 'M8 17h.01', 'M12 17h.01', 'M16 17h.01', 'M12 14V8', 'm8 12 4-4 4 4'],
    cloud_done: ['M20 17.5a4.5 4.5 0 0 0-1-8.9A7 7 0 0 0 5.5 9 4 4 0 0 0 6 17.5z', 'm9 14 2 2 4-4'],
    cloud_off: ['m2 2 20 20', 'M5.5 9A4 4 0 0 0 6 17.5h10', 'M20 17.5a4.5 4.5 0 0 0-1-8.9A7 7 0 0 0 8 6'],
    hourglass: ['M6 2h12', 'M6 22h12', 'M6 2c0 5 6 5 6 10s-6 5-6 10', 'M18 2c0 5-6 5-6 10s6 5 6 10'],
    schedule: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20', 'M12 6v6l4 2'],
    work: ['M4 7h16v13H4z', 'M9 7V4h6v3'],
    task_alt: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20', 'm8 12 3 3 5-6'],
    flag: ['M4 22V4', 'M4 5c4-3 8 3 12 0v10c-4 3-8-3-12 0'],
    block: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20', 'm5 5 14 14'],
    done_all: ['m2 12 4 4L14 8', 'm11 15 2 2L22 8'],
    description: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6', 'M8 13h8', 'M8 17h6'],
    table_chart: ['M3 3h18v18H3z', 'M3 9h18', 'M9 3v18'],
    rule: ['M4 4h16v16H4z', 'm8 9 2 2 4-4', 'M8 16h8'],
    analytics: ['M3 3v18h18', 'M7 15l4-4 3 3 5-6'],
    filter_alt: ['M3 5h18l-7 8v6l-4 2v-8z'],
    expand_more: ['m6 9 6 6 6-6'],
    expand_less: ['m18 15-6-6-6 6']
  };

  function icon(name, className) {
    const paths = icons[name] || icons.info;
    return '<svg class="icon ' + (className || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths.map(function (path) { return '<path d="' + path + '"/>'; }).join('') + '</svg>';
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function attr(value) {
    return esc(value).replace(/`/g, '&#96;');
  }

  function number(value) {
    return new Intl.NumberFormat('es-MX').format(Number(value) || 0);
  }

  function percent(value, digits) {
    return (Number(value) || 0).toFixed(digits == null ? 1 : digits) + '%';
  }

  function date(value, options) {
    if (!value) return '—';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return esc(value);
    return new Intl.DateTimeFormat('es-MX', options || { day: '2-digit', month: 'short', year: 'numeric' }).format(parsed);
  }

  function dateTime(value) {
    return date(value, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function relative(value) {
    if (!value) return '—';
    const parsed = new Date(value).getTime();
    if (Number.isNaN(parsed)) return esc(value);
    const diff = Date.now() - parsed;
    const minutes = Math.round(diff / 60000);
    if (minutes < 1) return 'ahora';
    if (minutes < 60) return 'hace ' + minutes + ' min';
    const hours = Math.round(minutes / 60);
    if (hours < 24) return 'hace ' + hours + ' h';
    const days = Math.round(hours / 24);
    if (days < 31) return 'hace ' + days + ' d';
    return date(value);
  }

  function initials(name) {
    return CNE.helpers.initials(name || '');
  }

  function tone(label) {
    const value = String(label || '');
    if (/^(Activo|Aprobado|Completado|Conectado|OK|Activa|Total|Aceptado|Sincronizado|Verificado|Acreditado|Procesados|Éxito|Correcto|Completo|Dictamina|Aprobado con observaciones)$/.test(value)) return 'good';
    if (/^(Pendiente|Invitación pendiente|En validación|Corrección|Pausado|En desuso|Advertencia|Completado con advertencias|Sugerencia|Solicitud|Lectura|Alerta|Media|Alta|Auditoría|Propios|Revisión|En revisión|Sin asignar|En cola)$/.test(value)) return 'wait';
    if (/^(Rechazado|Fallido|Suspendido|Revocado|Error|Inactivo|Bloqueado|Fallo|Rechazada|Crítico|—)$/.test(value)) return 'bad';
    return 'info';
  }

  function pill(label, customTone) {
    return '<span class="pill ' + (customTone || tone(label)) + '">' + esc(label) + '</span>';
  }

  function badge(label, customTone) {
    return '<span class="badge ' + (customTone || tone(label)) + '">' + esc(label) + '</span>';
  }

  function avatar(name, extra, size) {
    return '<span class="avatar ' + (size || '') + ' ' + (extra || '') + '" aria-hidden="true">' + esc(initials(name)) + '</span>';
  }

  function kpiCard(options) {
    const tag = options.href ? 'a' : options.action ? 'button' : 'div';
    const attrs = options.href ? ' href="' + attr(options.href) + '"' : options.action ? ' type="button" data-action="' + attr(options.action) + '"' + (options.id ? ' data-id="' + attr(options.id) + '"' : '') : '';
    return '<' + tag + ' class="kpi ' + (options.className || '') + '"' + attrs + '>' +
      '<span class="kpi-copy"><span class="kpi-label">' + esc(options.label) + '</span><span class="kpi-value">' + esc(options.value) + '</span><span class="kpi-note">' + esc(options.note || '') + '</span></span>' +
      '<span class="kpi-icon ' + (options.tone || '') + '">' + icon(options.icon || 'analytics') + '</span>' +
      '</' + tag + '>';
  }

  function field(label, name, value, options) {
    return '<label class="field"><span>' + esc(label) + '</span><input name="' + attr(name) + '" value="' + attr(value == null ? '' : value) + '" ' + (options || '') + '></label>';
  }

  function selectField(label, name, options, value, attrs) {
    return '<label class="field"><span>' + esc(label) + '</span><select name="' + attr(name) + '" ' + (attrs || '') + '>' +
      options.map(function (item) {
        const itemValue = typeof item === 'string' ? item : item.value;
        const itemLabel = typeof item === 'string' ? item : item.label;
        return '<option value="' + attr(itemValue) + '"' + (String(itemValue) === String(value) ? ' selected' : '') + '>' + esc(itemLabel) + '</option>';
      }).join('') + '</select></label>';
  }

  function textareaField(label, name, value, attrs) {
    return '<label class="field"><span>' + esc(label) + '</span><textarea name="' + attr(name) + '" ' + (attrs || '') + '>' + esc(value) + '</textarea></label>';
  }

  function checkbox(label, name, checked, value) {
    return '<label class="check"><input type="checkbox" name="' + attr(name) + '" value="' + attr(value || '1') + '"' + (checked ? ' checked' : '') + '><span>' + esc(label) + '</span></label>';
  }

  function emptyState(title, message, action) {
    return '<div class="empty-state">' + icon('search') + '<h3>' + esc(title) + '</h3><p>' + esc(message) + '</p>' + (action || '') + '</div>';
  }

  function skeletonRows(count) {
    let rows = '';
    for (let i = 0; i < (count || 5); i += 1) rows += '<div class="skeleton"><i></i><i></i><i></i></div>';
    return rows;
  }

  function sortHeader(label, key, current, direction, extraClass) {
    const active = current === key;
    const arrow = active ? (direction === 'asc' ? 'arrow_up' : 'arrow_down') : 'sort';
    return '<th class="' + (extraClass || '') + '"><button type="button" data-action="sort" data-key="' + attr(key) + '" aria-label="Ordenar por ' + attr(label) + '">' + esc(label) + icon(arrow) + '</button></th>';
  }

  function pagination(total, page, perPage, pageAction) {
    const pages = Math.max(1, Math.ceil(total / perPage));
    const current = Math.min(Math.max(1, page), pages);
    if (pages <= 1) return '<div class="pagination"><button type="button" disabled>Anterior</button><button type="button" aria-current="page">1</button><button type="button" disabled>Siguiente</button></div>';
    const buttons = [];
    const action = pageAction || 'page';
    buttons.push('<button type="button" data-action="' + action + '" data-page="' + (current - 1) + '"' + (current === 1 ? ' disabled' : '') + ' aria-label="Página anterior">' + icon('chevron_left') + '</button>');
    const candidates = [1, current - 1, current, current + 1, pages].filter(function (value, index, list) {
      return value >= 1 && value <= pages && list.indexOf(value) === index;
    }).sort(function (a, b) { return a - b; });
    let previous = 0;
    candidates.forEach(function (value) {
      if (previous && value - previous > 1) buttons.push('<span class="ellipsis">…</span>');
      buttons.push('<button type="button" data-action="' + action + '" data-page="' + value + '"' + (value === current ? ' aria-current="page"' : '') + '>' + value + '</button>');
      previous = value;
    });
    buttons.push('<button type="button" data-action="' + action + '" data-page="' + (current + 1) + '"' + (current === pages ? ' disabled' : '') + ' aria-label="Página siguiente">' + icon('chevron_right') + '</button>');
    return '<div class="pagination">' + buttons.join('') + '</div>';
  }

  function download(filename, content, type) {
    const blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function csv(rows) {
    return rows.map(function (row) {
      return row.map(function (cell) {
        const value = String(cell == null ? '' : cell);
        return /[",\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;
      }).join(',');
    }).join('\n');
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
        return true;
      } catch (fallbackError) {
        return false;
      }
    }
  }

  const toastRegion = document.getElementById('toast-region');
  function toast(options) {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(16).slice(2);
    const wrapper = document.createElement('div');
    wrapper.className = 'toast ' + (options.tone || '');
    wrapper.id = id;
    wrapper.innerHTML = icon(options.icon || (options.tone === 'bad' ? 'error' : options.tone === 'warn' ? 'warning' : 'check_circle')) +
      '<div class="toast-copy"><strong>' + esc(options.title || 'Listo') + '</strong>' + (options.message ? '<p>' + esc(options.message) + '</p>' : '') + '</div>' +
      (options.actionLabel ? '<button type="button" class="undo" data-toast-action="' + id + '">' + esc(options.actionLabel) + '</button>' : '') +
      '<button type="button" data-toast-close="' + id + '" aria-label="Cerrar notificación">' + icon('close') + '</button>';
    toastRegion.appendChild(wrapper);
    if (options.actionLabel && options.onAction) {
      wrapper.querySelector('[data-toast-action]').addEventListener('click', function () {
        options.onAction();
        wrapper.remove();
      });
    }
    wrapper.querySelector('[data-toast-close]').addEventListener('click', function () { wrapper.remove(); });
    setTimeout(function () { wrapper.remove(); }, options.duration || (options.actionLabel ? 9000 : 4200));
    return id;
  }

  const overlayStack = [];
  let overlayId = 0;

  function focusable(layer) {
    return Array.from(layer.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(function (element) {
      return element.offsetWidth > 0 || element.offsetHeight > 0 || element.getClientRects().length;
    });
  }

  function makeLayer(html, kind, options) {
    const layer = document.createElement('div');
    layer.className = 'overlay-layer';
    layer.dataset.kind = kind;
    layer.dataset.id = String(++overlayId);
    layer.style.zIndex = String(200 + overlayStack.length * 10);
    layer.innerHTML = '<div class="' + (kind === 'drawer' ? 'drawer-backdrop' : 'modal-backdrop') + '" data-overlay-dismiss></div>' + html;
    document.getElementById('overlay-root').appendChild(layer);
    return layer;
  }

  function setBackgroundInert(value) {
    const app = document.getElementById('app');
    if (app) app.inert = value;
  }

  function openModal(html, options) {
    const opts = options || {};
    const layer = makeLayer(html, 'modal', opts);
    const item = { layer: layer, kind: 'modal', trigger: opts.trigger || document.activeElement, onClose: opts.onClose };
    overlayStack.push(item);
    setBackgroundInert(true);
    layer.addEventListener('click', function (event) {
      if (event.target.hasAttribute('data-overlay-dismiss')) closeTopOverlay();
    });
    const focusTarget = layer.querySelector('[autofocus]') || focusable(layer)[0] || layer.querySelector('h2');
    if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 20);
    return item;
  }

  function openDrawer(options) {
    const html = '<aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">' +
      '<header class="drawer-head"><div class="grow"><h2 id="drawer-title">' + esc(options.title) + '</h2><p>' + esc(options.subtitle || '') + '</p></div><button type="button" class="icon-btn" data-action="close-overlay" aria-label="Cerrar panel">' + icon('close') + '</button></header>' +
      '<div class="drawer-body">' + options.body + '</div>' +
      (options.footer ? '<footer class="drawer-foot">' + options.footer + '</footer>' : '') +
      '</aside>';
    const layer = makeLayer(html, 'drawer', options);
    const item = { layer: layer, kind: 'drawer', trigger: options.trigger || document.activeElement, onClose: options.onClose };
    overlayStack.push(item);
    setBackgroundInert(true);
    layer.addEventListener('click', function (event) {
      if (event.target.hasAttribute('data-overlay-dismiss')) closeTopOverlay();
    });
    const focusTarget = layer.querySelector('[autofocus]') || focusable(layer)[0];
    if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 20);
    return item;
  }

  function replaceModal(html, options) {
    const opts = options || {};
    const top = overlayStack[overlayStack.length - 1];
    if (!top || top.kind !== 'modal') return openModal(html, opts);
    top.layer.innerHTML = '<div class="modal-backdrop" data-overlay-dismiss></div>' + html;
    top.layer.dataset.kind = 'modal';
    if (opts.onClose) top.onClose = opts.onClose;
    const focusTarget = top.layer.querySelector('[autofocus]') || focusable(top.layer)[0] || top.layer.querySelector('h2');
    if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 20);
    return top;
  }

  function closeOverlay(item) {
    const index = overlayStack.indexOf(item);
    if (index === -1) return;
    overlayStack.splice(index, 1);
    item.layer.remove();
    const trigger = item.trigger;
    if (item.onClose) item.onClose();
    if (!overlayStack.length) setBackgroundInert(false);
    if (trigger && typeof trigger.focus === 'function' && trigger.isConnected) {
      setTimeout(function () { trigger.focus(); }, 10);
    }
  }

  function closeTopOverlay() {
    const top = overlayStack[overlayStack.length - 1];
    if (top) closeOverlay(top);
  }

  function closeAllOverlays() {
    overlayStack.slice().reverse().forEach(function (item) { closeOverlay(item); });
  }

  document.addEventListener('keydown', function (event) {
    if (!overlayStack.length) return;
    const top = overlayStack[overlayStack.length - 1];
    if (event.key === 'Escape') {
      event.preventDefault();
      closeTopOverlay();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = focusable(top.layer);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  function confirm(options) {
    const toneClass = options.danger ? 'danger' : 'primary';
    const id = 'confirm-' + Date.now();
    const html = '<div class="modal-wrap"><div class="modal small" role="dialog" aria-modal="true" aria-labelledby="' + id + '-title">' +
      '<header class="modal-head"><span class="icon-bubble ' + (options.danger ? 'bad' : '') + '">' + icon(options.icon || (options.danger ? 'warning' : 'help')) + '</span><div class="grow"><h2 id="' + id + '-title">' + esc(options.title) + '</h2><p>' + esc(options.subtitle || '') + '</p></div><button type="button" class="icon-btn" data-action="close-overlay" aria-label="Cerrar">' + icon('close') + '</button></header>' +
      '<div class="modal-body"><div class="' + (options.danger ? 'warning-box' : 'info-box') + '">' + options.message + '</div>' + (options.details || '') + '</div>' +
      '<footer class="modal-foot"><button type="button" class="btn outline" data-action="close-overlay">' + esc(options.cancelLabel || 'Cancelar') + '</button><button type="button" class="btn ' + toneClass + '" id="' + id + '-confirm">' + esc(options.confirmLabel || 'Confirmar') + '</button></footer>' +
      '</div></div>';
    const item = openModal(html, { trigger: options.trigger });
    const button = item.layer.querySelector('#' + id + '-confirm');
    button.addEventListener('click', async function () {
      if (button.disabled) return;
      button.disabled = true;
      button.classList.add('loading');
      const original = button.innerHTML;
      button.innerHTML = icon('refresh') + ' Procesando…';
      try {
        const result = await options.onConfirm();
        if (result === false) {
          button.disabled = false;
          button.classList.remove('loading');
          button.innerHTML = original;
          return;
        }
        closeOverlay(item);
      } catch (error) {
        button.disabled = false;
        button.classList.remove('loading');
        button.innerHTML = original;
        toast({ title: 'No se pudo completar', message: error.message || 'Intenta de nuevo.', tone: 'bad' });
      }
    });
    return item;
  }

  function debounce(fn, wait) {
    let timer = null;
    return function () {
      const args = arguments;
      const context = this;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(context, args); }, wait);
    };
  }

  CNE.ui = {
    icon: icon,
    esc: esc,
    attr: attr,
    number: number,
    percent: percent,
    date: date,
    dateTime: dateTime,
    relative: relative,
    initials: initials,
    tone: tone,
    pill: pill,
    badge: badge,
    avatar: avatar,
    kpiCard: kpiCard,
    field: field,
    selectField: selectField,
    textareaField: textareaField,
    checkbox: checkbox,
    emptyState: emptyState,
    skeletonRows: skeletonRows,
    sortHeader: sortHeader,
    pagination: pagination,
    download: download,
    csv: csv,
    copy: copy,
    toast: toast,
    openModal: openModal,
    openDrawer: openDrawer,
    replaceModal: replaceModal,
    closeTopOverlay: closeTopOverlay,
    closeAllOverlays: closeAllOverlays,
    confirm: confirm,
    debounce: debounce
  };
})();
