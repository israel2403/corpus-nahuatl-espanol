(function () {
  'use strict';

  const CNE = (window.CNE = window.CNE || {});
  const KEY = 'cne-admin-demo';
  const VERSION = 3;
  const roleKey = { admin: 'admin', specialist: 'specialist', collaborator: 'collaborator' };
  const roleActor = {
    admin: 'adm-arcos-001',
    specialist: 'usr-morales-01',
    collaborator: 'col-zon-108'
  };

  let memoryOnly = false;
  let state;

  function fresh() {
    return CNE.seed();
  }

  function load() {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === VERSION && Array.isArray(parsed.records) && Array.isArray(parsed.audit)) {
          state = parsed;
          return;
        }
      }
    } catch (error) {
      memoryOnly = true;
    }
    state = fresh();
    save();
  }

  function save() {
    if (!state) return false;
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
      memoryOnly = false;
      return true;
    } catch (error) {
      memoryOnly = true;
      return false;
    }
  }

  function now() {
    return new Date().toISOString();
  }

  function actor() {
    const id = state.session.actorId;
    return state.users.find(function (user) { return user.id === id; }) || state.users[0];
  }

  function actorSpecialist() {
    const user = actor();
    return user && user.specialistId ? specialistById(user.specialistId) : null;
  }

  function userById(id) {
    return state.users.find(function (user) { return user.id === id; }) || null;
  }

  function specialistById(id) {
    return state.specialists.find(function (specialist) { return specialist.id === id; }) || null;
  }

  function recordById(id) {
    return state.records.find(function (record) { return record.id === id; }) || null;
  }

  function taskById(id) {
    return state.tasks.find(function (task) { return task.id === id; }) || null;
  }

  function batchById(id) {
    return state.batches.find(function (batch) { return batch.id === id; }) || null;
  }

  function labelByTag(tag) {
    return state.labels.find(function (label) { return label.tag === tag; }) || null;
  }

  function eventById(id) {
    return state.audit.find(function (event) { return event.id === id; }) || null;
  }

  function activeRecords() {
    return state.records.filter(function (record) { return !record.archived; });
  }

  function fieldSpecialists() {
    return state.specialists.filter(function (specialist) { return specialist.field; });
  }

  function accreditedSpecialists() {
    return state.specialists.filter(function (specialist) { return specialist.accredited; });
  }

  function tasksFor(specialistId, status) {
    return state.tasks.filter(function (task) {
      return task.specialistId === specialistId && (!status || task.status === status);
    });
  }

  function taskRecord(task) {
    return task ? recordById(task.recordId) : null;
  }

  function specialistWorkload(specialistId) {
    return {
      pending: tasksFor(specialistId, 'Pendiente').length,
      corrections: tasksFor(specialistId, 'Corrección').length
    };
  }

  function roleCapability(capability, role) {
    const row = state.config.rbac.find(function (item) { return item.id === capability; });
    if (!row) return '—';
    return row[roleKey[role || state.session.role]] || '—';
  }

  function can(capability, role) {
    const value = roleCapability(capability, role);
    return value !== '—' && value !== '' && value != null;
  }

  function canEdit(capability, role) {
    const value = roleCapability(capability, role);
    return value === 'Total' || value === 'Dictamina' || value === 'Sugerencia';
  }

  const routeCapability = {
    'panel-administracion': null,
    'directorio-usuarios': 'users.manage',
    'gestion-especialistas': 'specialists.manage',
    'especialistas-acreditados': 'specialists.manage',
    'ficha-especialista': 'specialists.manage',
    'registros-corpus': 'corpus.read',
    'seguimiento-validaciones': 'validation.oversee',
    'gestion-catalogos': 'catalog.manage',
    'importaciones-datos': 'import.manage',
    'bitacora-auditoria': 'audit.read',
    'configuracion-plataforma': 'config.manage'
  };

  function routeAllowed(route, role) {
    const current = role || state.session.role;
    if (current === 'collaborator') return false;
    if (route === 'panel-administracion') return true;
    if (route === 'ficha-especialista') {
      return can('specialists.manage', current) || can('corpus.read', current);
    }
    if (route === 'seguimiento-validaciones') {
      return can('validation.oversee', current) || can('validation.decide', current);
    }
    const capability = routeCapability[route];
    return capability ? can(capability, current) : false;
  }

  function countRecords(status) {
    return state.records.filter(function (record) { return record.status === status; }).length;
  }

  function dashboard() {
    const active = activeRecords();
    const pending = countRecords('Pendiente');
    const approved = countRecords('Aprobado');
    const rejected = countRecords('Rechazado');
    const corrections = countRecords('Corrección');
    const activeUsers = state.users.filter(function (user) { return user.status === 'Activo'; }).length;
    const activeField = fieldSpecialists().filter(function (specialist) { return specialist.status === 'Activo'; }).length;
    const unassigned = state.tasks.filter(function (task) { return task.status === 'Pendiente' && !task.specialistId; }).length;
    const aging = state.tasks.filter(function (task) { return task.ageDays >= 10; }).length;
    const currentBatches = state.batches.filter(function (batch) { return batch.current; }).length;
    const totalRecords = state.records.length;
    return {
      activeUsers: activeUsers,
      activeSpecialists: activeField,
      totalRecords: totalRecords,
      activeRecords: active.length,
      threeTakeSets: active.filter(function (record) { return record.speakerId; }).length,
      approvedSets: active.filter(function (record) { return record.speakerId && record.status === 'Aprobado'; }).length,
      pending: pending,
      approved: approved,
      rejected: rejected,
      corrections: corrections,
      currentBatches: currentBatches,
      unassigned: unassigned,
      aging: aging,
      totalBatches: state.batches.length,
      terms: state.batches.reduce(function (sum, batch) { return sum + batch.records; }, 0),
      omitted: state.batches.reduce(function (sum, batch) { return sum + batch.omitted; }, 0),
      batchesWithOmission: state.batches.filter(function (batch) { return batch.omitted > 0; }).length
    };
  }

  function rosterKpis() {
    const roster = fieldSpecialists();
    const active = roster.filter(function (specialist) { return specialist.status === 'Activo'; });
    const pendingLoad = active.reduce(function (sum, specialist) { return sum + specialistWorkload(specialist.id).pending; }, 0);
    const reviewed = active.reduce(function (sum, specialist) { return sum + specialist.reviewed; }, 0);
    const consensus = active.length ? active.reduce(function (sum, specialist) { return sum + specialist.consensus; }, 0) / active.length : 0;
    const response = active.length ? active.reduce(function (sum, specialist) { return sum + specialist.avgResponse; }, 0) / active.length : 0;
    return {
      total: roster.length,
      active: active.length,
      pending: roster.filter(function (specialist) { return specialist.status === 'Invitación pendiente'; }).length,
      avgLoad: active.length ? Math.round(pendingLoad / active.length) : 0,
      avgResponse: response,
      reviewed: reviewed,
      consensus: consensus
    };
  }

  function validationKpis() {
    const queue = state.tasks;
    const unassigned = queue.filter(function (task) { return !task.specialistId; }).length;
    const aging = queue.filter(function (task) { return task.ageDays >= 10; }).length;
    const pending = queue.filter(function (task) { return task.status === 'Pendiente'; }).length;
    const corrections = queue.filter(function (task) { return task.status === 'Corrección'; }).length;
    return {
      avgDays: state.metrics.avgValidationDays,
      weeklyResolved: state.metrics.weeklyResolved,
      unassigned: unassigned,
      aging: aging,
      pending: pending,
      corrections: corrections,
      total: queue.length
    };
  }

  function queueRows() {
    return state.tasks.map(function (task) {
      const record = taskRecord(task);
      const specialist = task.specialistId ? specialistById(task.specialistId) : null;
      return Object.assign({}, task, {
        record: record,
        specialist: specialist,
        nahuatl: record ? record.nahuatl : 'Registro eliminado',
        spanish: record ? record.spanish : '',
        variant: record ? record.variant : '',
        reviewerId: record ? record.reviewerId : null
      });
    });
  }

  function labelRows() {
    const records = activeRecords();
    return state.labels.map(function (label) {
      const linked = records.filter(function (record) { return record.tags.indexOf(label.tag) !== -1; });
      const audio = linked.filter(function (record) { return record.audio; }).length;
      return Object.assign({}, label, {
        records: linked.length,
        audio: audio,
        threeTakeSets: linked.filter(function (record) { return record.speakerId; }).length,
        coverage: records.length ? linked.length / records.length : 0,
        mergedInto: label.mergedInto || null
      });
    });
  }

  function categoryRows() {
    const labels = labelRows();
    const records = activeRecords();
    return state.categories.map(function (category) {
      const categoryLabels = labels.filter(function (label) { return label.category === category; });
      const tags = new Set();
      categoryLabels.forEach(function (label) { tags.add(label.tag); });
      const linked = records.filter(function (record) { return record.tags.some(function (tag) { return tags.has(tag); }); });
      return {
        name: category,
        labels: categoryLabels.length,
        active: categoryLabels.filter(function (label) { return label.status === 'Activa'; }).length,
        records: linked.length,
        owner: categoryLabels[0] ? categoryLabels[0].owner : 'Sin custodio'
      };
    });
  }

  function variantRows() {
    const records = activeRecords();
    const total = records.length || 1;
    return state.variants.map(function (variant) {
      const linked = records.filter(function (record) { return record.variant === variant.name; });
      const specialists = state.specialists.filter(function (specialist) { return specialist.variants.indexOf(variant.name) !== -1; });
      return Object.assign({}, variant, {
        records: linked.length,
        pct: linked.length / total * 100,
        specialists: specialists.length
      });
    });
  }

  function batchKpis() {
    const terms = state.batches.reduce(function (sum, batch) { return sum + batch.records; }, 0);
    const omitted = state.batches.reduce(function (sum, batch) { return sum + batch.omitted; }, 0);
    return {
      total: state.batches.length,
      current: state.batches.filter(function (batch) { return batch.current; }).length,
      terms: terms,
      omitted: omitted,
      omissionRate: terms ? omitted / terms * 100 : 0,
      signed: state.batches.filter(function (batch) { return Boolean(batch.hash); }).length,
      pending: state.batches.filter(function (batch) { return batch.status === 'En validación' || batch.status === 'Completado con advertencias'; }).length
    };
  }

  function auditWindow(events) {
    const cutoff = Date.now() - 24 * 3600000;
    return events.filter(function (event) { return new Date(event.timestamp).getTime() >= cutoff; });
  }

  function auditKpis() {
    const events = auditWindow(state.audit);
    return {
      events: events.length,
      dictamens: events.filter(function (event) { return event.category === 'Dictamen'; }).length,
      roleChanges: events.filter(function (event) { return event.category === 'Revocación de rol' || event.action.indexOf('ROL') !== -1; }).length,
      alerts: events.filter(function (event) { return event.result === 'Alerta'; }).length
    };
  }

  function recentAudit(limit) {
    return state.audit.slice(0, limit || 5);
  }

  function monthlyReception() {
    const labels = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const nowDate = new Date();
    const months = [];
    for (let i = 7; i >= 0; i -= 1) {
      const date = new Date(nowDate.getFullYear(), nowDate.getMonth() - i, 1);
      months.push({ year: date.getFullYear(), month: date.getMonth(), label: labels[date.getMonth()], total: 0, approved: 0 });
    }
    activeRecords().forEach(function (record) {
      const date = new Date(record.createdAt);
      const match = months.find(function (month) { return month.year === date.getFullYear() && month.month === date.getMonth(); });
      if (match) {
        match.total += 1;
        if (record.status === 'Aprobado') match.approved += 1;
      }
    });
    return months;
  }

  function alerts() {
    const ks = dashboard();
    const list = [
      {
        id: 'alert-batch',
        tone: 'warn',
        title: 'Lote con registros omitidos',
        body: 'IMP-2025-003 conserva 28 registros sin campo de variante.',
        action: 'imports',
        actionLabel: 'Abrir sanitizador'
      },
      {
        id: 'alert-queue',
        tone: 'warn',
        title: ks.unassigned + ' registros sin asignar',
        body: ks.aging + ' tareas superan el umbral de 10 días de antigüedad.',
        action: 'validation',
        actionLabel: 'Equilibrar carga'
      },
      {
        id: 'alert-load',
        tone: 'bad',
        title: 'Carga por encima del límite',
        body: 'Dra. Lucía Cuauhtle tiene 34 pendientes para un límite de 30.',
        action: 'profile',
        actionLabel: 'Ver especialista'
      }
    ];
    return list.filter(function (alert) { return state.ui.dismissedAlerts.indexOf(alert.id) === -1; });
  }

  function userPermissions(user) {
    if (!user) return [];
    const map = { Administrador: 'admin', Especialista: 'specialist', Colaborador: 'collaborator', Auditor: 'admin' };
    const role = map[user.role] || 'collaborator';
    return state.config.rbac.filter(function (row) {
      return row[role] && row[role] !== '—';
    }).map(function (row) {
      return { label: row.label, scope: row[role] };
    });
  }

  function addAudit(payload) {
    const current = actor();
    const parent = state.audit[0] ? state.audit[0].hash : '0'.repeat(64);
    const id = 'AUD-' + String(state.nextIds.audit++);
    const event = {
      id: id,
      timestamp: now(),
      actorId: current ? current.id : 'sistema',
      actorName: current ? current.name : 'Sistema',
      actorRole: current ? current.role : 'Sistema',
      category: payload.category,
      action: payload.action,
      entity: payload.entity,
      entityType: payload.entityType || 'Entidad',
      result: payload.result || 'Completado',
      justification: payload.justification || 'Acción registrada en el prototipo.',
      before: payload.before || null,
      after: payload.after || null,
      hash: '',
      parentHash: parent
    };
    event.hash = CNE.helpers.pseudoHash(event.id + event.timestamp + event.action + parent);
    state.audit.unshift(event);
    return event;
  }

  function commit(options) {
    if (!options || options.audit !== false) save();
    else save();
  }

  function setRole(role) {
    if (!['admin', 'specialist', 'collaborator'].includes(role)) return;
    state.session.role = role;
    state.session.actorId = roleActor[role];
    save();
  }

  function setFailMode(value) {
    state.ui.failMode = Boolean(value);
    save();
  }

  function markSync(success) {
    if (success) {
      state.ui.lastSyncAt = now();
      addAudit({
        category: 'Importación',
        action: 'SINCRONIZAR_REPOSITORIOS',
        entity: 'Repositorios externos',
        entityType: 'Integración',
        result: 'Completado',
        justification: 'Sincronización manual completada sin errores.'
      });
      save();
    }
    return state.ui.lastSyncAt;
  }

  function dismissAlert(id) {
    if (state.ui.dismissedAlerts.indexOf(id) === -1) state.ui.dismissedAlerts.push(id);
    save();
  }

  function reassignTask(taskId, specialistId, reason) {
    const task = taskById(taskId);
    if (!task) return { ok: false, message: 'La tarea ya no existe.' };
    const destination = specialistById(specialistId);
    if (!destination || destination.status !== 'Activo') return { ok: false, message: 'Selecciona un especialista activo.' };
    if (task.specialistId === specialistId) return { ok: false, message: 'La tarea ya está asignada a esa persona.' };
    if (!reason || !reason.trim()) return { ok: false, message: 'Escribe una justificación para la reasignación.' };
    const record = taskRecord(task);
    const before = { especialista: task.specialistId || 'Sin asignar', estado: task.status };
    task.specialistId = specialistId;
    if (record) record.assignedSpecialistId = specialistId;
    addAudit({
      category: 'Reasignación',
      action: 'REASIGNAR_VALIDACION',
      entity: record ? record.id + ' · ' + record.nahuatl : task.id,
      entityType: 'Validación',
      result: 'Completado',
      justification: reason.trim(),
      before: before,
      after: { especialista: destination.name, estado: task.status }
    });
    state.runCounters.reassignments += 1;
    save();
    return { ok: true, task: task, record: record, destination: destination };
  }

  function autoBalance(reason) {
    const unassigned = state.tasks.filter(function (task) {
      return task.status === 'Pendiente' && !task.specialistId;
    }).sort(function (a, b) { return b.ageDays - a.ageDays; });
    if (!unassigned.length) return { ok: false, message: 'No hay registros pendientes sin asignar.' };
    const targets = fieldSpecialists().filter(function (specialist) { return specialist.status === 'Activo'; }).slice(0, 4);
    if (!targets.length) return { ok: false, message: 'No hay especialistas activos disponibles.' };
    const distribution = {};
    unassigned.forEach(function (task, index) {
      const specialist = targets[index % targets.length];
      task.specialistId = specialist.id;
      const record = taskRecord(task);
      if (record) record.assignedSpecialistId = specialist.id;
      distribution[specialist.id] = (distribution[specialist.id] || 0) + 1;
    });
    addAudit({
      category: 'Reasignación',
      action: 'BALANCEAR_ASIGNACIONES',
      entity: unassigned.length + ' validaciones sin asignar',
      entityType: 'Cola de validación',
      result: 'Completado',
      justification: reason || 'Balanceo automático por variante y carga disponible.',
      before: { sinAsignar: unassigned.length },
      after: { distribuidos: unassigned.length, especialistas: targets.length, detalle: distribution }
    });
    state.runCounters.reassignments += 1;
    save();
    return { ok: true, count: unassigned.length, specialists: targets.length, distribution: distribution };
  }

  function statusForUserRole(role) {
    return role === 'Colaborador' ? 'Activo' : 'Activo';
  }

  function androidInstallUrl(value) {
    if (!value?.trim()) return '';
    try {
      const url = new URL(value.trim());
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
    } catch {
      return null;
    }
  }

  function inviteUser(data) {
    const age = Number(data.age);
    if (!data.name?.trim() || !data.email?.trim() || !data.gender ||
        !Number.isInteger(age) || age < 1 || age > 120) {
      return { ok: false, message: 'Ingresa nombre, correo, género y una edad entera entre 1 y 120 años.' };
    }
    const installUrl = androidInstallUrl(data.installUrl);
    if (installUrl === null) return { ok: false, message: 'Ingresa un enlace HTTPS válido para la instalación.' };
    const id = 'usr-new-' + String(state.nextIds.user++);
    const user = {
      id: id,
      name: data.name.trim(),
      age: age,
      gender: data.gender,
      installUrl: installUrl,
      aliases: [],
      email: data.email.trim(),
      role: data.role,
      status: 'Invitación pendiente',
      community: data.community || 'Sin comunidad',
      affiliation: data.affiliation || 'Comunidad',
      variants: data.variants || [],
      contributions: { words: 0, phrases: 0 },
      specialistId: null,
      protectedIdentity: false,
      joined: now(),
      lastActive: null,
      activity: []
    };
    if (data.role === 'Especialista') {
      const specialist = createSpecialistRecord({
        name: data.name,
        email: data.email,
        affiliation: data.affiliation || 'Institución por confirmar',
        variants: data.variants || [],
        limit: Number(data.limit) || 20,
        field: false,
        accredited: false,
        status: 'Invitación pendiente'
      });
      user.specialistId = specialist.id;
    }
    state.users.push(user);
    addAudit({
      category: 'Usuarios',
      action: 'INVITAR_USUARIO',
      entity: user.name + ' · ' + user.email,
      entityType: 'Cuenta',
      result: 'Invitación preparada',
      justification: 'Alta de cuenta desde el directorio de administración.',
      after: { rol: user.role, estado: user.status, comunidad: user.community }
    });
    save();
    return user;
  }

  function createSpecialistRecord(data) {
    const id = data.id || 'esp-new-' + String(state.nextIds.specialist++);
    const specialist = {
      id: id,
      name: data.name,
      aliases: [],
      email: data.email,
      affiliation: data.affiliation,
      variants: data.variants.slice(),
      status: data.status || 'Invitación pendiente',
      field: Boolean(data.field),
      accredited: Boolean(data.accredited),
      reviewed: 0,
      approved: 0,
      rejected: 0,
      consensus: 0,
      avgResponse: 0,
      limit: Number(data.limit) || 20,
      pin: data.accredited ? String(1000 + Math.floor(Math.random() * 9000)) : null,
      pending: 0,
      corrections: 0,
      joined: now(),
      lastActive: null,
      credential: 'ESP-NEW-' + String(state.nextIds.specialist).padStart(4, '0'),
      credentialIssued: now(),
      credentialExpires: new Date(Date.now() + 365 * 86400000).toISOString(),
      history: []
    };
    state.specialists.push(specialist);
    return specialist;
  }

  function inviteSpecialist(data) {
    const installUrl = androidInstallUrl(data.installUrl);
    if (installUrl === null) return { ok: false, message: 'Ingresa un enlace HTTPS válido para la instalación.' };
    const specialist = createSpecialistRecord({
      name: data.name,
      email: data.email,
      affiliation: data.affiliation,
      variants: data.variants,
      limit: data.limit,
      field: data.mode !== 'accredited',
      accredited: data.mode === 'accredited',
      status: data.mode === 'accredited' ? 'Activo' : 'Invitación pendiente'
    });
    const userId = 'usr-new-' + String(state.nextIds.user++);
    const user = {
      id: userId,
      name: data.name,
      aliases: [],
      installUrl: installUrl,
      email: data.email,
      role: 'Especialista',
      status: data.mode === 'accredited' ? 'Activo' : 'Invitación pendiente',
      community: data.variants[0] || 'Sin comunidad',
      affiliation: data.affiliation,
      variants: data.variants.slice(),
      contributions: { words: 0, phrases: 0 },
      specialistId: specialist.id,
      protectedIdentity: false,
      joined: now(),
      lastActive: data.mode === 'accredited' ? now() : null,
      activity: []
    };
    state.users.push(user);
    addAudit({
      category: data.mode === 'accredited' ? 'Especialistas' : 'Invitación',
      action: data.mode === 'accredited' ? 'ACREDITAR_ESPECIALISTA' : 'INVITAR_ESPECIALISTA',
      entity: specialist.name + ' · ' + specialist.email,
      entityType: 'Especialista',
      result: data.mode === 'accredited' ? 'Acreditado' : 'Invitación preparada',
      justification: 'Alta de especialista desde la consola de administración.',
      after: { variantes: specialist.variants, cupo: specialist.limit, estado: specialist.status }
    });
    save();
    return specialist;
  }

  function updateUserRole(userId, role) {
    const user = userById(userId);
    if (!user) return { ok: false, message: 'Usuario no encontrado.' };
    const specialist = specialistById(user.specialistId);
    if (specialist && specialist.status !== 'Revocado' && role !== 'Especialista') {
      return { ok: false, message: 'Revoca el rol desde la ficha del especialista para reasignar sus tareas.' };
    }
    const before = { rol: user.role };
    user.role = role;
    if (role === 'Especialista' && (!specialist || specialist.status === 'Revocado')) {
      user.specialistId = createSpecialistRecord({
        name: user.name,
        email: user.email,
        affiliation: user.affiliation,
        variants: user.variants,
        field: true,
        status: user.status === 'Inactivo' ? 'Pausado' : user.status
      }).id;
    }
    addAudit({
      category: 'Usuarios',
      action: 'ACTUALIZAR_ROL',
      entity: user.name,
      entityType: 'Cuenta',
      result: 'Completado',
      justification: 'Cambio de rol realizado desde el directorio.',
      before: before,
      after: { rol: user.role }
    });
    save();
    return { ok: true, user: user };
  }

  function updateUserStatus(userId, status, justification) {
    const user = userById(userId);
    if (!user) return { ok: false, message: 'Usuario no encontrado.' };
    const before = { estado: user.status };
    user.status = status;
    addAudit({
      category: 'Usuarios',
      action: status === 'Activo' ? 'REACTIVAR_CUENTA' : 'DESACTIVAR_CUENTA',
      entity: user.name,
      entityType: 'Cuenta',
      result: 'Completado',
      justification: justification || (status === 'Activo' ? 'Reactivación de acceso.' : 'Desactivación no destructiva; se preservan los registros.'),
      before: before,
      after: { estado: user.status }
    });
    save();
    return { ok: true, user: user };
  }

  function updateSpecialistAssignments(id, data) {
    const specialist = specialistById(id);
    if (!specialist) return { ok: false, message: 'Especialista no encontrado.' };
    const before = { variantes: specialist.variants.slice(), limite: specialist.limit };
    specialist.variants = data.variants.slice();
    specialist.limit = Number(data.limit) || specialist.limit;
    addAudit({
      category: 'Especialistas',
      action: 'EDITAR_ASIGNACIONES',
      entity: specialist.name,
      entityType: 'Especialista',
      result: 'Completado',
      justification: data.reason || 'Ajuste de variantes y cupo de carga.',
      before: before,
      after: { variantes: specialist.variants, limite: specialist.limit }
    });
    save();
    return { ok: true, specialist: specialist };
  }

  function transferTasks(fromId, toId, count, reason) {
    const source = specialistById(fromId);
    const destination = specialistById(toId);
    if (!source || !destination) return { ok: false, message: 'Especialista no encontrado.' };
    if (source.id === destination.id) return { ok: false, message: 'Selecciona un especialista distinto.' };
    if (destination.status !== 'Activo') return { ok: false, message: 'El especialista destino no está activo.' };
    const tasks = tasksFor(fromId, 'Pendiente').slice(0, Math.max(1, Number(count) || 1));
    if (!tasks.length) return { ok: false, message: 'No hay tareas pendientes para transferir.' };
    tasks.forEach(function (task) {
      task.specialistId = destination.id;
      const record = taskRecord(task);
      if (record) record.assignedSpecialistId = destination.id;
    });
    addAudit({
      category: 'Reasignación',
      action: 'TRANSFERIR_CARGA',
      entity: tasks.length + ' registros · ' + source.name + ' → ' + destination.name,
      entityType: 'Carga de especialista',
      result: 'Completado',
      justification: reason || 'Transferencia manual de carga entre especialistas.',
      before: { especialista: source.name, pendientes: tasks.length },
      after: { especialista: destination.name }
    });
    save();
    return { ok: true, count: tasks.length, destination: destination };
  }

  function setSpecialistStatus(id, status, reason) {
    const specialist = specialistById(id);
    if (!specialist) return { ok: false, message: 'Especialista no encontrado.' };
    const before = { estado: specialist.status };
    specialist.status = status;
    addAudit({
      category: 'Especialistas',
      action: status === 'Activo' ? 'REACTIVAR_ESPECIALISTA' : 'CAMBIAR_DISPONIBILIDAD',
      entity: specialist.name,
      entityType: 'Especialista',
      result: 'Completado',
      justification: reason || (status === 'Pausado' ? 'Pausa de nuevas asignaciones.' : 'Cambio de disponibilidad.'),
      before: before,
      after: { estado: specialist.status }
    });
    save();
    return { ok: true, specialist: specialist };
  }

  function moveTasksForSpecialist(id, successorId, includeCorrections, reason) {
    const tasks = state.tasks.filter(function (task) {
      return task.specialistId === id && (task.status === 'Pendiente' || (includeCorrections && task.status === 'Corrección'));
    });
    tasks.forEach(function (task) {
      task.specialistId = successorId || null;
      const record = taskRecord(task);
      if (record) record.assignedSpecialistId = successorId || null;
    });
    return tasks.length;
  }

  function revokeSpecialist(id, successorId, reason) {
    const specialist = specialistById(id);
    const successor = successorId ? specialistById(successorId) : null;
    if (!specialist) return { ok: false, message: 'Especialista no encontrado.' };
    if (!successor || successor.id === id || successor.status !== 'Activo') return { ok: false, message: 'Selecciona un especialista sucesor activo.' };
    if (!reason || !reason.trim()) return { ok: false, message: 'Escribe la justificación de la revocación.' };
    const moved = moveTasksForSpecialist(id, successorId, true, reason);
    specialist.status = 'Revocado';
    specialist.accredited = false;
    specialist.pin = null;
    const user = state.users.find(function (item) { return item.specialistId === id; });
    if (user) {
      user.role = 'Colaborador';
      user.status = 'Activo';
    }
    addAudit({
      category: 'Revocación de rol',
      action: 'REVOCAR_ROL_ESPECIALISTA',
      entity: specialist.name,
      entityType: 'Especialista',
      result: 'Completado',
      justification: reason.trim(),
      before: { rol: 'Especialista', estado: 'Activo', pendientes: moved },
      after: { rol: 'Colaborador', estado: 'Revocado', sucesor: successor.name, pendientes: 0 }
    });
    state.runCounters.revocations += 1;
    save();
    return { ok: true, moved: moved, successor: successor, specialist: specialist };
  }

  function reassignSpecialistPending(id, successorId, reason) {
    const specialist = specialistById(id);
    const successor = successorId ? specialistById(successorId) : null;
    if (!specialist) return { ok: false, message: 'Especialista no encontrado.' };
    if (!successor || successor.id === id || successor.status !== 'Activo') return { ok: false, message: 'Selecciona un especialista sucesor activo.' };
    if (!reason || !reason.trim()) return { ok: false, message: 'Escribe la justificación de la reasignación.' };
    const moved = moveTasksForSpecialist(id, successorId, false, reason);
    addAudit({
      category: 'Reasignación',
      action: 'REASIGNAR_PENDIENTES_ESPECIALISTA',
      entity: specialist.name + ' → ' + successor.name,
      entityType: 'Especialista',
      result: 'Completado',
      justification: reason.trim(),
      before: { pendientes: moved },
      after: { sucesor: successor.name }
    });
    save();
    return { ok: true, moved: moved, successor: successor };
  }

  function regeneratePin(id) {
    const specialist = specialistById(id);
    if (!specialist) return { ok: false, message: 'Especialista no encontrado.' };
    const old = specialist.pin ? '••••' : 'Sin PIN';
    specialist.pin = String(1000 + (state.nextIds.specialist++ * 137) % 9000);
    addAudit({
      category: 'Especialistas',
      action: 'REGENERAR_PIN_FIRMA',
      entity: specialist.name,
      entityType: 'Credencial',
      result: 'Completado',
      justification: 'Rotación manual del PIN de firma simulada.',
      before: { pin: old },
      after: { pin: '•••• (nuevo)' }
    });
    save();
    return { ok: true, specialist: specialist };
  }

  function addLabel(data) {
    const tag = data.tag.trim().startsWith('#') ? data.tag.trim() : '#' + data.tag.trim();
    if (!tag || tag === '#') return { ok: false, message: 'Escribe un nombre de etiqueta.' };
    if (labelByTag(tag)) return { ok: false, message: 'La etiqueta ya existe.' };
    const label = {
      tag: tag,
      category: data.category,
      criterion: data.criterion,
      owner: data.owner || actor().name,
      status: 'Activa',
      targetCount: 0,
      mergedInto: null,
      createdAt: now()
    };
    state.labels.push(label);
    addAudit({
      category: 'Catálogo',
      action: 'CREAR_ETIQUETA',
      entity: tag,
      entityType: 'Etiqueta',
      result: 'Completado',
      justification: data.criterion,
      after: { categoria: label.category, estado: label.status }
    });
    save();
    return { ok: true, label: label };
  }

  function updateLabel(tag, data) {
    const label = labelByTag(tag);
    if (!label) return { ok: false, message: 'Etiqueta no encontrada.' };
    const before = { criterio: label.criterion, categoria: label.category, custodio: label.owner };
    label.criterion = data.criterion;
    label.category = data.category;
    label.owner = data.owner;
    addAudit({
      category: 'Catálogo',
      action: 'EDITAR_ETIQUETA',
      entity: tag,
      entityType: 'Etiqueta',
      result: 'Completado',
      justification: data.reason || 'Actualización de metadatos de la etiqueta.',
      before: before,
      after: { criterio: label.criterion, categoria: label.category, custodio: label.owner }
    });
    save();
    return { ok: true, label: label };
  }

  function setLabelStatus(tag, status, reason) {
    const label = labelByTag(tag);
    if (!label) return { ok: false, message: 'Etiqueta no encontrada.' };
    const before = label.status;
    label.status = status;
    addAudit({
      category: 'Catálogo',
      action: status === 'Activa' ? 'REACTIVAR_ETIQUETA' : 'PAUSAR_ETIQUETA',
      entity: tag,
      entityType: 'Etiqueta',
      result: 'Completado',
      justification: reason || (status === 'Activa' ? 'Reactivación de etiqueta.' : 'Etiqueta enviada a desuso sin eliminar referencias.'),
      before: { estado: before },
      after: { estado: status }
    });
    save();
    return { ok: true, label: label };
  }

  function mergeImpact(sourceTag, targetTag) {
    const records = state.records;
    const source = records.filter(function (record) { return record.tags.includes(sourceTag); });
    const target = records.filter(function (record) { return record.tags.includes(targetTag); });
    const overlap = source.filter(function (record) { return record.tags.includes(targetTag); }).length;
    return { sourceCount: source.length, targetCount: target.length, consolidated: source.length + target.length - overlap };
  }

  function mergeLabels(sourceTag, targetTag, reason) {
    if (sourceTag === targetTag) return { ok: false, message: 'Selecciona etiquetas distintas.' };
    const source = labelByTag(sourceTag);
    const target = labelByTag(targetTag);
    if (!source || !target) return { ok: false, message: 'Etiqueta no encontrada.' };
    if (source.status !== 'Activa') return { ok: false, message: 'La etiqueta origen debe estar activa.' };
    if (target.status !== 'Activa') return { ok: false, message: 'La etiqueta destino debe estar activa.' };
    if (!reason || !reason.trim()) return { ok: false, message: 'Escribe la justificación metodológica.' };
    const counts = mergeImpact(sourceTag, targetTag);
    const { sourceCount, targetCount, consolidated } = counts;
    const affected = [];
    state.records.forEach(function (record) {
      if (!record.tags.includes(sourceTag)) return;
      const tags = record.tags.slice();
      record.tags = tags.filter(function (tag) { return tag !== sourceTag; });
      if (!record.tags.includes(targetTag)) record.tags.push(targetTag);
      affected.push({ id: record.id, tags: tags, mergedTags: record.tags.slice() });
    });
    source.status = 'En desuso';
    source.mergedInto = targetTag;
    addAudit({
      category: 'Fusión de etiquetas',
      action: 'FUSIONAR_ETIQUETAS',
      entity: sourceTag + ' + ' + targetTag,
      entityType: 'Etiqueta',
      result: 'Completado',
      justification: reason.trim(),
      before: { origen: sourceTag, registrosOrigen: sourceCount, destino: targetTag, registrosDestino: targetCount },
      after: { origen: 'En desuso', destino: targetTag, registrosConsolidados: consolidated, referenciasActualizadas: affected.length }
    });
    state.runCounters.merges += 1;
    save();
    return {
      ok: true,
      source: source,
      target: target,
      sourceCount: sourceCount,
      targetCount: targetCount,
      consolidated: consolidated,
      affected: affected
    };
  }

  function undoMerge(info) {
    if (!info || !info.affected) return { ok: false, message: 'No hay fusión para deshacer.' };
    const source = labelByTag(info.sourceTag);
    const target = labelByTag(info.targetTag);
    if (!source || !target) return { ok: false, message: 'Las etiquetas ya no existen.' };
    if (source.mergedInto !== target.tag || info.affected.some(function (entry) {
      const record = recordById(entry.id);
      return !record || JSON.stringify(record.tags) !== JSON.stringify(entry.mergedTags);
    })) return { ok: false, message: 'Las referencias cambiaron después de la fusión.' };
    info.affected.forEach(function (entry) {
      const record = recordById(entry.id);
      if (record) record.tags = entry.tags.slice();
    });
    source.status = 'Activa';
    source.mergedInto = null;
    addAudit({
      category: 'Fusión de etiquetas',
      action: 'REVERTIR_FUSION_ETIQUETAS',
      entity: info.sourceTag + ' + ' + info.targetTag,
      entityType: 'Etiqueta',
      result: 'Completado',
      justification: 'Reversión de la fusión desde la notificación de la demo.',
      before: { origen: 'En desuso' },
      after: { origen: 'Activa', referenciasRestauradas: info.affected.length }
    });
    save();
    return { ok: true };
  }

  const contributions = window.CorpusContributions;

  function recordTakes(record) {
    if (!record) return [];
    return record.takes || (record.audio && record.duration > 0
      ? [{ duration: record.duration, status: 'Sin dictamen por toma' }] : []);
  }

  function fourSpeakerExample() {
    const started = Date.parse('2026-11-15T16:00:00Z');
    const statuses = [
      ['Correcto', 'Correcto', 'Correcto'],
      ['Correcto', 'Incorrecto', 'Correcto'],
      ['Correcto', 'Correcto', 'Correcto'],
      ['Incorrecto', 'Correcto', 'Pendiente']
    ];
    return statuses.map(function (results, speaker) {
      const id = 'DEMO-SALUDO-' + (speaker + 1);
      const created = started + speaker * 86400000;
      const history = results.map(function (_, index) {
        return { takeNumber: index + 1, status: 'Recibida', at: created };
      });
      const takes = results.map(function (status, index) {
        const takeNumber = index + 1;
        const take = { duration: 3 + speaker / 2 + index / 4, status: status };
        const reviewed = created + 3600000;
        if (speaker === 2 && index === 1) {
          history.push(
            { takeNumber: takeNumber, status: 'Incorrecto', reason: 'Se cortó la última palabra.', at: reviewed },
            { takeNumber: takeNumber, status: 'Corrección solicitada', reason: 'Volver a grabar la frase completa.', at: reviewed + 300000 },
            { takeNumber: takeNumber, status: 'Toma reemplazada', at: reviewed + 86400000 },
            { takeNumber: takeNumber, status: 'Correcto', at: reviewed + 90000000 }
          );
          return take;
        }
        if (status === 'Incorrecto') {
          take.correction = {
            reason: speaker === 1 ? 'El ruido ambiente impide distinguir el saludo.' : 'La grabación contiene otra frase.',
            checks: [speaker === 1 ? 'Calidad del audio' : 'Correspondencia con la transcripción']
          };
          history.push(
            { takeNumber: takeNumber, status: 'Incorrecto', reason: take.correction.reason, at: reviewed },
            { takeNumber: takeNumber, status: 'Corrección solicitada', reason: 'Reemplazar únicamente esta toma.', at: reviewed + 300000 }
          );
        } else if (status === 'Correcto') {
          history.push({ takeNumber: takeNumber, status: 'Correcto', at: reviewed });
        }
        return take;
      });
      return {
        id: id, speakerId: 'COL-EJEMPLO-00' + (speaker + 1), created: created,
        nahuatl: 'Kuali tonali, noikni', spanish: 'Buenos días, mi amigo',
        type: 'Frase', variant: 'Sierra de Zongolica', category: 'Saludos', region: 'Zongolica, Veracruz',
        tags: [], takes: takes, history: history.sort(function (left, right) { return left.at - right.at; }),
        simulated: true, notes: 'Caso de demostración con cuatro colaboradores ficticios y dictámenes simulados.'
      };
    });
  }

  function relatedContributions(record) {
    if (!record.speakerId) return [];
    const normalize = function (text) { return text.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('es'); };
    const phrase = normalize(record.nahuatl);
    return activeRecords().filter(function (other) {
      return other.speakerId && other.type === record.type && other.variant === record.variant &&
        normalize(other.nahuatl) === phrase;
    });
  }

  function syncContributions() {
    let changed = false;
    fourSpeakerExample().concat(contributions.list()).forEach(function (item) {
      const existing = recordById(item.id);
      const signature = JSON.stringify(item);
      if (existing && existing.contributionSnapshot === signature) return;
      const takes = item.takes;
      const approved = takes.filter(function (take) { return take.status === 'Correcto'; }).length;
      const correction = takes.some(function (take) { return take.correction; });
      const pending = takes.some(function (take) { return take.status === 'Pendiente'; });
      const status = approved === contributions.requiredTakes ? 'Aprobado'
        : correction ? 'Corrección' : pending ? 'Pendiente' : approved ? 'Parcial' : 'Rechazado';
      const common = {
        nahuatl: item.nahuatl, spanish: item.spanish, type: item.type, variant: item.variant,
        category: item.category, community: item.region, collector: item.speakerId,
        speakerId: item.speakerId, simulated: Boolean(item.simulated), takes: takes, status: status, audio: true, tags: item.tags,
        duration: takes.reduce(function (sum, take) { return sum + take.duration; }, 0),
        contributionSnapshot: signature,
        history: item.history.map(function (event) {
          return { action: 'Toma ' + event.takeNumber + ' · ' + event.status, at: event.at, outcome: event.status,
            detail: [event.reason].concat(event.checks || []).filter(Boolean).join(' · ') };
        })
      };
      if (existing) {
        const newEvents = item.history.slice(existing.history.length);
        newEvents.forEach(function (event) {
          addAudit({
            category: 'Registro', action: 'ACTUALIZAR_TOMA', entity: item.id + ' · Toma ' + event.takeNumber,
            entityType: 'Registro', result: 'Completado', justification: event.reason || event.status,
            after: { toma: event.takeNumber, resultado: event.status, estadoDelConjunto: status }
          });
        });
        Object.assign(existing, common);
        const task = state.tasks.find(function (task) { return task.recordId === item.id; });
        if (task) task.status = status;
      } else {
        state.records.push(Object.assign({
          id: item.id, ipa: '', tags: [], source: item.simulated ? 'Ejemplo de cuatro colaboradores' : 'Aportación de colaborador',
          device: item.simulated ? 'Tomas simuladas' : 'Archivo aportado', license: 'Demo local', reviewerId: null,
          assignedSpecialistId: null, notes: item.notes, archived: false,
          createdAt: new Date(item.created).toISOString()
        }, common));
        state.tasks.push({
          id: 'VAL-' + item.id, recordId: item.id, specialistId: null, status: status,
          ageDays: 0, priority: 'Normal', requestedAt: new Date(item.syncedAt || item.created).toISOString(),
          note: 'Revisión individual de tres tomas.', flag: false
        });
        addAudit({
          category: 'Registro', action: 'RECIBIR_APORTACION', entity: item.id,
          entityType: 'Registro', result: 'Completado',
          justification: 'Ingreso de tres tomas de un colaborador.',
          after: { colaborador: item.speakerId, tomas: takes.length }
        });
      }
      changed = true;
    });
    if (changed) save();
    return changed;
  }

  function addRecord(data) {
    const id = 'REC-2025-' + String(state.nextIds.record++);
    const record = {
      id: id,
      nahuatl: data.nahuatl.trim(),
      ipa: data.ipa ? data.ipa.trim() : '',
      spanish: data.spanish.trim(),
      type: data.type,
      category: data.category,
      variant: data.variant,
      status: 'Pendiente',
      audio: false,
      duration: 0,
      takes: [],
      tags: data.tag ? [data.tag] : [],
      source: 'Registro manual',
      community: data.community || 'Sin comunidad',
      collector: actor().name,
      device: 'Consola administrativa',
      license: 'Demo interna',
      reviewerId: null,
      assignedSpecialistId: null,
      notes: data.notes || 'Registro creado desde la consola.',
      createdAt: now(),
      archived: false,
      history: []
    };
    state.records.push(record);
    const task = {
      id: 'VAL-2025-' + String(state.nextIds.task++),
      recordId: record.id,
      specialistId: null,
      status: 'Pendiente',
      ageDays: 0,
      priority: 'Normal',
      requestedAt: now(),
      note: 'Registro nuevo pendiente de asignación.',
      flag: false
    };
    state.tasks.push(task);
    addAudit({
      category: 'Registro',
      action: 'CREAR_REGISTRO',
      entity: record.id + ' · ' + record.nahuatl,
      entityType: 'Registro',
      result: 'Completado',
      justification: 'Alta manual de registro en el corpus.',
      after: { estado: record.status, variante: record.variant, tipo: record.type }
    });
    save();
    return { ok: true, record: record, task: task };
  }

  function createImport(draft) {
    const count = Number(draft.count);
    const omitted = Number(draft.omitted);
    if (!Number.isInteger(count) || count < 1 || count > 5000 ||
        !Number.isInteger(omitted) || omitted < 0 || omitted >= count) {
      return { ok: false, message: 'Declara entre 1 y 5,000 registros y deja al menos uno válido.' };
    }
    const id = 'IMP-2025-' + String(state.nextIds.batch++).padStart(3, '0');
    const imported = count - omitted;
    const batch = {
      id: id,
      source: draft.source,
      institution: draft.institution,
      license: draft.license,
      content: draft.content,
      variant: draft.variant,
      records: count,
      omitted: omitted,
      imported: imported,
      status: 'Completado',
      date: new Date().toISOString().slice(0, 10),
      current: true,
      createdOrder: -1,
      hash: CNE.helpers.pseudoHash(id + draft.source + Date.now()),
      schema: 'https://nahuatl-corpus.org/schema/import-v2.jsonld',
      anomalies: omitted ? [omitted + ' registros omitidos por validación'] : [],
      mapping: draft.mapping,
      dedupe: Boolean(draft.dedupe),
      normalize: Boolean(draft.normalize)
    };
    state.batches.unshift(batch);
    const created = [];
    const categories = state.categories;
    const words = ['Amoxtli', 'Chantli', 'Kuahuitl', 'Mazatl', 'Tlalli', 'Xochitl', 'Atl', 'Tletl', 'Tototl', 'Calli'];
    for (let i = 0; i < imported; i += 1) {
      const record = {
        id: 'REC-2025-' + String(state.nextIds.record++),
        nahuatl: words[i % words.length] + (i >= words.length ? ' ' + (i + 1) : ''),
        ipa: '',
        spanish: 'Registro importado ' + (i + 1) + ' · ' + draft.source,
        type: i % 5 === 0 ? 'Frase' : 'Palabra',
        category: categories[i % categories.length],
        variant: draft.variant,
        status: 'Pendiente',
        audio: false,
        duration: 0,
        takes: [],
        tags: [],
        source: 'Importación · ' + draft.institution,
        community: draft.variant,
        collector: draft.institution,
        device: 'Paquete importado',
        license: draft.license,
        reviewerId: null,
        assignedSpecialistId: null,
        notes: 'Importación simulada. Las referencias de audio del lote no se incorporan como tomas.',
        createdAt: now(),
        archived: false,
        history: []
      };
      state.records.push(record);
      const task = {
        id: 'VAL-2025-' + String(state.nextIds.task++),
        recordId: record.id,
        specialistId: null,
        status: 'Pendiente',
        ageDays: 0,
        priority: 'Normal',
        requestedAt: now(),
        note: 'Registro importado pendiente de asignación.',
        flag: false
      };
      state.tasks.push(task);
      created.push(record);
    }
    addAudit({
      category: 'Importación',
      action: 'IMPORTAR_LOTE',
      entity: id + ' · ' + draft.source,
      entityType: 'Lote',
      result: 'Completado',
      justification: 'Importación validada y confirmada desde el asistente de ingesta.',
      before: { registros: state.records.length - created.length },
      after: { registros: state.records.length, importados: imported, omitidos: omitted, lote: id, mapeo: batch.mapping, deduplicar: batch.dedupe, normalizar: batch.normalize }
    });
    state.runCounters.imports += 1;
    save();
    return { ok: true, batch: batch, created: created.length, imported: imported, omitted: omitted, id: id };
  }

  function saveConfig(draft) {
    const before = JSON.parse(JSON.stringify({ rbac: state.config.rbac, policies: state.config.policies, notifications: state.config.notifications }));
    state.config.rbac = JSON.parse(JSON.stringify(draft.rbac));
    state.config.policies = JSON.parse(JSON.stringify(draft.policies));
    state.config.notifications = JSON.parse(JSON.stringify(draft.notifications));
    state.config.lastSaved = now();
    addAudit({
      category: 'Configuración',
      action: 'GUARDAR_POLITICA',
      entity: 'Configuración de plataforma · ' + state.config.matrixVersion,
      entityType: 'Configuración',
      result: 'Completado',
      justification: 'Actualización de la matriz RBAC, políticas de preservación o notificaciones.',
      before: before,
      after: { rbac: state.config.rbac, policies: state.config.policies, notifications: state.config.notifications }
    });
    save();
    return { ok: true };
  }

  function addVariant(data) {
    if (!data.name || !data.name.trim()) return { ok: false, message: 'Escribe el nombre de la variante.' };
    if (state.variants.some(function (variant) { return variant.name.toLowerCase() === data.name.trim().toLowerCase(); })) {
      return { ok: false, message: 'La variante ya existe.' };
    }
    const variant = {
      id: 'var-' + state.variants.length,
      name: data.name.trim(),
      short: data.name.trim(),
      color: '#e6eeff',
      target: 0
    };
    state.variants.push(variant);
    addAudit({
      category: 'Configuración',
      action: 'AÑADIR_VARIANTE',
      entity: variant.name,
      entityType: 'Variante',
      result: 'Completado',
      justification: data.reason || 'Alta de variante lingüística en la configuración.',
      after: { variante: variant.name }
    });
    save();
    return { ok: true, variant: variant };
  }

  function refreshServices() {
    state.config.services.forEach(function (service, index) {
      service.latency = 40 + (index * 37 + state.config.services.length * 11) % 310;
      service.status = 'OK';
      service.detail = service.detail || 'Servicio verificado';
    });
    addAudit({
      category: 'Configuración',
      action: 'VERIFICAR_SERVICIOS',
      entity: 'Servicios de plataforma',
      entityType: 'Integración',
      result: 'Completado',
      justification: 'Comprobación manual de servicios e integraciones.'
    });
    save();
    return { ok: true, services: state.config.services };
  }

  function resetDemo() {
    state = fresh();
    save();
    return state;
  }

  function storageInfo() {
    let bytes = 0;
    try { bytes = JSON.stringify(state).length; } catch (error) { bytes = 0; }
    return { key: KEY, bytes: bytes, memoryOnly: memoryOnly };
  }

  load();
  if (!state.metrics) {
    state.metrics = { avgValidationDays: 3.4, weeklyResolved: 142, validationTrend: [86, 102, 118, 96, 124, 142] };
    save();
  }

  CNE.store = {
    get state() { return state; },
    KEY: KEY,
    role: function () { return state.session.role; },
    actor: actor,
    actorSpecialist: actorSpecialist,
    userById: userById,
    specialistById: specialistById,
    recordById: recordById,
    recordTakes: recordTakes,
    relatedContributions: relatedContributions,
    syncContributions: syncContributions,
    taskById: taskById,
    batchById: batchById,
    labelByTag: labelByTag,
    eventById: eventById,
    activeRecords: activeRecords,
    fieldSpecialists: fieldSpecialists,
    accreditedSpecialists: accreditedSpecialists,
    tasksFor: tasksFor,
    taskRecord: taskRecord,
    specialistWorkload: specialistWorkload,
    roleCapability: roleCapability,
    can: can,
    canEdit: canEdit,
    routeAllowed: routeAllowed,
    dashboard: dashboard,
    rosterKpis: rosterKpis,
    validationKpis: validationKpis,
    queueRows: queueRows,
    labelRows: labelRows,
    categoryRows: categoryRows,
    variantRows: variantRows,
    batchKpis: batchKpis,
    auditKpis: auditKpis,
    auditWindow: auditWindow,
    recentAudit: recentAudit,
    monthlyReception: monthlyReception,
    alerts: alerts,
    userPermissions: userPermissions,
    setRole: setRole,
    setFailMode: setFailMode,
    markSync: markSync,
    dismissAlert: dismissAlert,
    reassignTask: reassignTask,
    autoBalance: autoBalance,
    inviteUser: inviteUser,
    inviteSpecialist: inviteSpecialist,
    updateUserRole: updateUserRole,
    updateUserStatus: updateUserStatus,
    updateSpecialistAssignments: updateSpecialistAssignments,
    transferTasks: transferTasks,
    setSpecialistStatus: setSpecialistStatus,
    revokeSpecialist: revokeSpecialist,
    reassignSpecialistPending: reassignSpecialistPending,
    regeneratePin: regeneratePin,
    addLabel: addLabel,
    updateLabel: updateLabel,
    setLabelStatus: setLabelStatus,
    mergeImpact: mergeImpact,
    mergeLabels: mergeLabels,
    undoMerge: undoMerge,
    addRecord: addRecord,
    createImport: createImport,
    saveConfig: saveConfig,
    addVariant: addVariant,
    refreshServices: refreshServices,
    resetDemo: resetDemo,
    storageInfo: storageInfo,
    save: save
  };
})();
