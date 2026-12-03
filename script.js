/* ===== Centro Cultural Horizonte · Prototipo HCI (Escenario 12) =====
   Todo funciona en el navegador. Los datos son FICTICIOS y se guardan
   en localStorage solo para la demostración. */
(() => {
  'use strict';

  /* ---------- Datos base ---------- */
  const KEY = 'horizonte_proto_v1';
  const SESIONES = 12;
  const INICIO = new Date(2027, 0, 11); // lunes 11 de enero de 2027 (ficticio)

  const TALLERES = [
    { id: 't1', nombre: 'Danza Contemporánea', instructor: 'Lucía Mamani', ambiente: 'Sala A', cupo: 18, precio: 240,
      horarios: ['Lun y Mié 18:00–19:30', 'Sáb 09:00–11:00'] },
    { id: 't2', nombre: 'Teatro Juvenil', instructor: 'Marcos Quispe', ambiente: 'Auditorio', cupo: 15, precio: 260,
      horarios: ['Mar y Jue 17:00–18:30', 'Vie 16:00–18:00'] },
    { id: 't3', nombre: 'Pintura y Dibujo', instructor: 'Elena Rojas', ambiente: 'Taller de Arte', cupo: 14, precio: 220,
      horarios: ['Mié 15:00–17:00', 'Vie 18:00–20:00'] },
    { id: 't4', nombre: 'Guitarra Popular', instructor: 'Diego Flores', ambiente: 'Sala B', cupo: 4, precio: 200,
      horarios: ['Lun y Jue 19:00–20:30', 'Sáb 11:30–13:00'] },
    { id: 't5', nombre: 'Canto Coral', instructor: 'Rosa Choque', ambiente: 'Sala B', cupo: 20, precio: 180,
      horarios: ['Mar 19:00–21:00', 'Sáb 14:00–16:00'] }
  ];

  const ACTIVOS = ['Confirmada', 'Pendiente'];
  const ESTADOS = ['Confirmada', 'Pendiente', 'Lista de espera', 'Retirado'];

  /* ---------- Utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const taller = (id) => TALLERES.find((t) => t.id === id);
  const bs = (n) => 'Bs ' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const fechaSesion = (n) => {
    const d = new Date(INICIO);
    d.setDate(d.getDate() + (n - 1) * 7);
    return d.toLocaleDateString('es-BO', { day: '2-digit', month: 'short' });
  };
  const hoy = () => new Date().toLocaleDateString('es-BO');
  const nombreCompleto = (p) => `${p.nombre} ${p.apellidos}`;

  /* ---------- Estado ---------- */
  let state = { participantes: [], nextId: 1, nextTs: 1 };
  const ui = { view: 'inicio', tallerAsis: 't1', sesion: 4, periodo: 'all' };

  function seed() {
    let id = 0;
    let ts = 0;
    const mk = (nombre, apellidos, tel, tid, h, tipo, cT, cP, beca, estado, obs, att, hist) => {
      const asistencia = {};
      att.split('').forEach((c, i) => { if (c !== '-') asistencia[i + 1] = c; });
      return {
        id: ++id, nombre, apellidos, telefono: tel, tallerId: tid, horario: taller(tid).horarios[h],
        tipo, cuotasTotal: cT, cuotasPagadas: cP, becaPct: beca, becaMotivo: beca ? 'Autorizada por coordinación' : '',
        estado, obs, asistencia, historial: (hist || []).map((t) => ({ ts: ++ts, texto: t }))
      };
    };
    const list = [
      mk('Camila', 'Rivera Soto', '70010001', 't1', 0, 'Nuevo', 3, 2, 0, 'Confirmada', '', 'PPP', ['Cuota 2 de 3 registrada.']),
      mk('Mateo', 'Vargas León', '70010002', 't1', 0, 'Continuo', 1, 1, 0, 'Confirmada', '', 'PAP'),
      mk('Sofía', 'Mendoza Cruz', '70010003', 't1', 0, 'Nuevo', 3, 1, 50, 'Confirmada', 'Beca parcial: revisar cuotas con coordinación.', 'AAJ', ['Primera cuota registrada con beca del 50 %.']),
      mk('Lucas', 'Herrera Paz', '70010004', 't1', 1, 'Trasladado', 2, 1, 0, 'Confirmada', '', 'PPP', ['Cambio de horario: Lun y Mié 18:00–19:30 → Sáb 09:00–11:00. Motivo: trabajo en la tarde.']),
      mk('Valeria', 'Ortiz Gil', '70010005', 't2', 0, 'Nuevo', 3, 0, 0, 'Pendiente', 'Avisó por mensaje que pagará el viernes.', 'PA-'),
      mk('Daniel', 'Castro Rojas', '70010006', 't2', 0, 'Nuevo', 1, 1, 25, 'Confirmada', '', 'PPP'),
      mk('Paula', 'Bustos Reyes', '70010015', 't2', 1, 'Nuevo', 3, 1, 0, 'Confirmada', '', 'PPA'),
      mk('Isabela', 'Campos Ríos', '70010007', 't3', 0, 'Continuo', 3, 3, 0, 'Confirmada', '', 'PPP'),
      mk('Tomás', 'Navarro Vega', '70010008', 't3', 1, 'Nuevo', 2, 1, 50, 'Confirmada', 'Beca parcial aprobada por coordinación.', 'PJP'),
      mk('Renata', 'Salazar Ibáñez', '70010009', 't4', 0, 'Nuevo', 3, 1, 0, 'Confirmada', 'Comparte teléfono con un familiar.', 'PPA'),
      mk('Joaquín', 'Peña Lara', '70010010', 't4', 1, 'Nuevo', 1, 1, 0, 'Confirmada', '', 'PPP'),
      mk('Hugo', 'Zeballos Mora', '70010016', 't4', 0, 'Nuevo', 3, 1, 0, 'Confirmada', '', 'PAA'),
      mk('Elisa', 'Montaño Ruiz', '70010017', 't4', 0, 'Continuo', 3, 2, 25, 'Confirmada', '', 'PPP'),
      mk('Emilia', 'Durán Soria', '70010011', 't4', 0, 'Nuevo', 3, 0, 0, 'Lista de espera', 'Tenía cupo verbal sin confirmar.', ''),
      mk('Gabriel', 'Aguilar Mora', '70010012', 't5', 0, 'Continuo', 3, 3, 0, 'Confirmada', '', 'PPP'),
      mk('Luna', 'Medina Arce', '70010013', 't5', 0, 'Nuevo', 3, 1, 25, 'Confirmada', '', 'PAP'),
      mk('Andrés', 'Villca Rocha', '70010014', 't5', 1, 'Nuevo', 2, 1, 0, 'Retirado', 'Retiro voluntario por horario.', 'PA', ['Retiro voluntario registrado.'])
    ];
    state = { participantes: list, nextId: id + 1, nextTs: ts + 1 };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && Array.isArray(data.participantes)) { state = data; return; }
      }
    } catch (e) { /* sin almacenamiento: se usa memoria */ }
    seed();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignorar */ }
  }

  /* ---------- Cálculos ---------- */
  const activosDe = (tid) => state.participantes.filter((p) => p.tallerId === tid && ACTIVOS.includes(p.estado));
  const libres = (tid) => taller(tid).cupo - activosDe(tid).length;
  const totalPagar = (p) => taller(p.tallerId).precio * (1 - p.becaPct / 100);
  const valorCuota = (p) => totalPagar(p) / p.cuotasTotal;
  const saldo = (p) => totalPagar(p) - valorCuota(p) * p.cuotasPagadas;
  const alDia = (p) => p.cuotasPagadas >= p.cuotasTotal;

  function conteoAsistencia(p, desde = 1, hasta = SESIONES) {
    const c = { P: 0, A: 0, J: 0 };
    for (let s = desde; s <= hasta; s++) { const v = p.asistencia[s]; if (v && c[v] !== undefined) c[v]++; }
    return c;
  }
  const porcentaje = (c) => { const t = c.P + c.A + c.J; return t ? Math.round((c.P / t) * 100) : null; };
  function rango(periodo) {
    if (periodo === 'all') return [1, SESIONES];
    const m = Number(periodo);
    return [(m - 1) * 4 + 1, m * 4];
  }

  /* ---------- Avisos (retroalimentación) ---------- */
  function toast(msg, tipo = 'ok') {
    const el = document.createElement('div');
    el.className = 't-' + tipo + ' toast';
    el.setAttribute('role', tipo === 'err' ? 'alert' : 'status');
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), tipo === 'err' ? 7000 : 4500);
  }

  function confirmar(titulo, mensaje, okLabel = 'Confirmar') {
    return new Promise((resolve) => {
      const d = $('#dlg-confirm');
      $('#dc-title').textContent = titulo;
      $('#dc-msg').textContent = mensaje;
      $('#dc-ok').textContent = okLabel;
      d.returnValue = 'cancel';
      const fin = () => { d.removeEventListener('close', fin); resolve(d.returnValue === 'ok'); };
      d.addEventListener('close', fin);
      d.showModal();
    });
  }

  /* ---------- Navegación ---------- */
  const VISTAS = ['inicio', 'inscripciones', 'asistencia'];
  let irA = '';

  function mostrar(view, foco = true) {
    if (!VISTAS.includes(view)) view = 'inicio';
    ui.view = view;
    VISTAS.forEach((v) => { $('#vista-' + v).hidden = v !== view; });
    $$('.nav-list a').forEach((a) => {
      if (a.dataset.view === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    renderTodo();
    document.title = ({ inicio: 'Panel principal', inscripciones: 'Inscripciones', asistencia: 'Asistencia y pagos' })[view] + ' · Centro Cultural Horizonte';
    window.scrollTo(0, 0);
    if (foco) {
      const destino = { nueva: '#f-nombre', lista: '#buscar', pagos: '#tabla-asist' }[irA];
      const el = destino ? $(destino) : $('#vista-' + view + ' h1');
      if (el) { if (!destino) el.focus({ preventScroll: true }); else { el.focus && el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center' }); } }
    }
    irA = '';
  }

  function ruta() { mostrar(location.hash.replace('#', '') || 'inicio'); }

  /* ---------- Render: Pantalla 1 ---------- */
  function renderInicio() {
    const P = state.participantes;
    const activas = P.filter((p) => ACTIVOS.includes(p.estado));
    const conf = P.filter((p) => p.estado === 'Confirmada').length;
    const pend = P.filter((p) => p.estado === 'Pendiente').length;
    const espera = P.filter((p) => p.estado === 'Lista de espera').length;
    const retirados = P.filter((p) => p.estado === 'Retirado').length;
    const personas = new Set(activas.map((p) => p.telefono + '|' + norm(p.nombre))).size;
    const conCupo = TALLERES.filter((t) => libres(t.id) > 0).length;
    let pr = 0, tot = 0;
    activas.forEach((p) => { const c = conteoAsistencia(p); pr += c.P; tot += c.P + c.A + c.J; });
    const asisGen = tot ? Math.round((pr / tot) * 100) : 0;
    const conSaldo = activas.filter((p) => !alDia(p)).length;

    $('#kpis').innerHTML = `
      <div class="kpi"><div class="k-label">Inscripciones activas</div><div class="k-value">${activas.length}</div><div class="k-sub">${conf} confirmadas · ${pend} pendientes</div></div>
      <div class="kpi k-info"><div class="k-label">Participantes registrados</div><div class="k-value">${personas}</div><div class="k-sub">${retirados} retirado(s) en el ciclo</div></div>
      <div class="kpi k-accent"><div class="k-label">Talleres disponibles</div><div class="k-value">${conCupo} de ${TALLERES.length}</div><div class="k-sub">con cupos libres</div></div>
      <div class="kpi k-info"><div class="k-label">Lista de espera</div><div class="k-value">${espera}</div><div class="k-sub">personas esperando cupo</div></div>
      <div class="kpi k-ok"><div class="k-label">Asistencia general</div><div class="k-value">${asisGen}%</div><div class="k-sub">presentes / sesiones registradas</div></div>
      <div class="kpi k-accent"><div class="k-label">Pagos con saldo</div><div class="k-value">${conSaldo}</div><div class="k-sub">inscripciones con cuotas por cobrar</div></div>`;

    $('#tabla-talleres').innerHTML = TALLERES.map((t) => {
      const oc = activosDe(t.id).length;
      const pct = Math.min(100, Math.round((oc / t.cupo) * 100));
      const lib = t.cupo - oc;
      const cls = lib <= 0 ? 'full' : lib <= 2 ? 'low' : '';
      const badge = lib <= 0 ? '<span class="badge b-err">Lleno</span>' : lib <= 2 ? '<span class="badge b-warn">Pocos cupos</span>' : '<span class="badge b-ok">Disponible</span>';
      return `<tr>
        <td class="name-cell"><strong>${esc(t.nombre)}</strong><small>Instr. ${esc(t.instructor)}</small></td>
        <td>${esc(t.ambiente)}</td>
        <td>${t.horarios.map((h) => `<small style="color:inherit">${esc(h)}</small>`).join('')}</td>
        <td><div>${oc} / ${t.cupo} ${badge}</div><div class="bar ${cls}" role="img" aria-label="${pct}% de cupos ocupados"><span style="width:${pct}%"></span></div></td>
        <td><div class="actions-cell">
          <button type="button" class="btn btn-secondary btn-small" data-action="insc-taller" data-id="${t.id}" aria-label="Inscribir en ${esc(t.nombre)}">Inscribir</button>
          <button type="button" class="btn btn-ghost btn-small" data-action="asis-taller" data-id="${t.id}" aria-label="Ver asistencia de ${esc(t.nombre)}">Asistencia</button>
        </div></td></tr>`;
    }).join('');

    $('#resumen-asistencia').innerHTML = TALLERES.map((t) => {
      let p1 = 0, t1 = 0;
      activosDe(t.id).forEach((p) => { const c = conteoAsistencia(p); p1 += c.P; t1 += c.P + c.A + c.J; });
      const pct = t1 ? Math.round((p1 / t1) * 100) : 0;
      const cls = !t1 ? '' : pct >= 80 ? 'good' : pct < 70 ? 'low' : '';
      return `<div class="att-row"><div class="top"><span>${esc(t.nombre)}</span><strong>${t1 ? pct + '%' : 'Sin datos'}</strong></div>
        <div class="bar ${cls}" role="img" aria-label="Asistencia de ${esc(t.nombre)}: ${t1 ? pct + '%' : 'sin datos'}"><span style="width:${pct}%"></span></div></div>`;
    }).join('');

    const alertas = [];
    TALLERES.forEach((t) => { if (libres(t.id) <= 0) alertas.push(['a-err', `<strong>${esc(t.nombre)}</strong> no tiene cupos libres.`]); });
    if (espera) alertas.push(['a-info', `${espera} persona(s) en lista de espera.`]);
    if (pend) alertas.push(['a-warn', `${pend} inscripción(es) pendiente(s) de primer pago o ficha.`]);
    const riesgo = activas.filter((p) => { const x = porcentaje(conteoAsistencia(p)); return x !== null && x < 70; }).length;
    if (riesgo) alertas.push(['a-warn', `${riesgo} participante(s) con asistencia menor a 70 % (riesgo de deserción).`]);
    if (!alertas.length) alertas.push(['a-ok', 'No hay alertas pendientes.']);
    $('#alertas').innerHTML = alertas.map(([c, t]) => `<li class="${c}">${t}</li>`).join('');
  }

  /* ---------- Render: Pantalla 2 ---------- */
  function llenarSelectTalleres(sel, conTodos, valor) {
    sel.innerHTML = (conTodos ? '<option value="">Todos los talleres</option>' : '<option value="">Seleccione…</option>') +
      TALLERES.map((t) => `<option value="${t.id}">${esc(t.nombre)}</option>`).join('');
    if (valor !== undefined) sel.value = valor;
  }

  function badgeEstado(e) {
    const c = { Confirmada: 'b-ok', Pendiente: 'b-warn', 'Lista de espera': 'b-info', Retirado: 'b-neutral' }[e];
    return `<span class="badge ${c}">${esc(e)}</span>`;
  }

  function renderInscripciones() {
    const q = norm($('#buscar').value);
    const ft = $('#filtro-taller').value;
    const fe = $('#filtro-estado').value;
    const lista = state.participantes.filter((p) => {
      if (ft && p.tallerId !== ft) return false;
      if (fe && p.estado !== fe) return false;
      if (q && !(norm(nombreCompleto(p)).includes(q) || p.telefono.includes(q))) return false;
      return true;
    }).sort((a, b) => b.id - a.id);

    $('#contador-insc').textContent = `Mostrando ${lista.length} de ${state.participantes.length} inscripciones.`;
    $('#tabla-insc').innerHTML = lista.length ? lista.map((p) => `<tr>
      <td class="name-cell"><strong>${esc(nombreCompleto(p))}</strong><small>Tel. ${esc(p.telefono)} · ${esc(p.tipo)}</small></td>
      <td>${esc(taller(p.tallerId).nombre)}<small>${esc(p.horario)}</small></td>
      <td>${alDia(p) ? '<span class="badge b-ok">Pagado</span>' : `<span class="badge b-warn">${p.cuotasPagadas}/${p.cuotasTotal} cuotas</span>`}
        ${p.becaPct ? `<div class="badges"><span class="badge b-info">Beca ${p.becaPct}%</span></div>` : ''}</td>
      <td>${badgeEstado(p.estado)}
        <label class="sr-only" for="est-${p.id}">Cambiar estado de ${esc(nombreCompleto(p))}</label>
        <select id="est-${p.id}" data-action="estado" data-id="${p.id}" style="margin-top:.35rem;min-height:38px;font-size:.88rem">
          ${ESTADOS.map((e) => `<option${e === p.estado ? ' selected' : ''}>${e}</option>`).join('')}
        </select></td>
      <td><button type="button" class="btn btn-ghost btn-small" data-action="ver-asis" data-id="${p.id}" aria-label="Ver asistencia y pagos de ${esc(nombreCompleto(p))}">Asistencia y pagos</button></td>
    </tr>`).join('') : '<tr><td colspan="5" class="empty">No hay inscripciones que coincidan con la búsqueda.</td></tr>';
  }

  /* Formulario */
  const campos = ['nombre', 'apellidos', 'telefono', 'taller', 'horario', 'tipo', 'cuotas', 'becapct', 'becamotivo', 'estado'];
  const fEl = (n) => $('#f-' + n);

  function setError(nombre, msg) {
    const input = fEl(nombre);
    const err = $('#e-' + nombre);
    if (!input || !err) return;
    err.textContent = msg || '';
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  }

  const RE_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]{2,40}$/;

  function validarCampo(n) {
    const v = fEl(n).value.trim();
    let m = '';
    if (n === 'nombre' || n === 'apellidos') {
      const et = n === 'nombre' ? 'el nombre' : 'los apellidos';
      if (!v) m = `Escriba ${et} del participante.`;
      else if (!RE_NOMBRE.test(v)) m = `Use solo letras (mínimo 2) en ${et}.`;
    } else if (n === 'telefono') {
      const t = v.replace(/\s+/g, '');
      if (!t) m = 'Escriba un número de contacto.';
      else if (!/^[67]\d{7}$/.test(t)) m = 'El número debe tener 8 dígitos y empezar con 6 o 7.';
    } else if (n === 'taller') {
      if (!v) m = 'Seleccione un taller.';
    } else if (n === 'horario') {
      if (!v) m = 'Seleccione un horario.';
    } else if (n === 'tipo') {
      if (!v) m = 'Seleccione el tipo de inscripción.';
    } else if (n === 'cuotas') {
      if (fEl('pago').value === 'cuotas') {
        const c = Number(v);
        if (!Number.isInteger(c) || c < 2 || c > 4) m = 'Indique entre 2 y 4 cuotas.';
      }
    } else if (n === 'becapct') {
      if (fEl('beca').checked) {
        const c = Number(v);
        if (!v || isNaN(c) || c < 10 || c > 90) m = 'El porcentaje debe estar entre 10 y 90.';
      }
    } else if (n === 'becamotivo') {
      if (fEl('beca').checked && v.length < 5) m = 'Indique quién autorizó la beca (mínimo 5 caracteres).';
    } else if (n === 'estado') {
      if (v === 'Confirmada' && !fEl('primerpago').checked) m = 'Para confirmar se necesita la ficha y el primer pago. Marque la casilla o elija "Pendiente".';
    }
    setError(n, m);
    return m;
  }

  function actualizarHorarios() {
    const t = taller(fEl('taller').value);
    const sel = fEl('horario');
    if (!t) { sel.innerHTML = '<option value="">Primero elija un taller</option>'; sel.disabled = true; }
    else { sel.disabled = false; sel.innerHTML = '<option value="">Seleccione…</option>' + t.horarios.map((h) => `<option>${esc(h)}</option>`).join(''); }
    actualizarCupo();
    actualizarPrecio();
  }

  function actualizarCupo() {
    const info = $('#cupo-info');
    const t = taller(fEl('taller').value);
    info.className = 'hint';
    if (!t) { info.textContent = 'Seleccione un taller para ver los cupos disponibles.'; return; }
    const l = libres(t.id);
    if (l <= 0) { info.textContent = `${t.nombre} (${t.ambiente}) no tiene cupos. La persona pasará a la lista de espera.`; info.classList.add('is-full'); }
    else if (l <= 2) { info.textContent = `Quedan solo ${l} cupo(s) de ${t.cupo} en ${t.nombre} (${t.ambiente}).`; info.classList.add('is-low'); }
    else info.textContent = `Cupos disponibles: ${l} de ${t.cupo} en ${t.nombre} (${t.ambiente}).`;
  }

  function actualizarPrecio() {
    const t = taller(fEl('taller').value);
    const box = $('#precio-info');
    if (!t) { box.textContent = 'Total a pagar: —'; return; }
    const beca = fEl('beca').checked ? Math.min(90, Math.max(0, Number(fEl('becapct').value) || 0)) : 0;
    const total = t.precio * (1 - beca / 100);
    const n = fEl('pago').value === 'cuotas' ? Math.min(4, Math.max(2, Number(fEl('cuotas').value) || 2)) : 1;
    box.textContent = `Total a pagar: ${bs(total)}` + (beca ? ` (precio ${bs(t.precio)} con beca del ${beca} %)` : '') + (n > 1 ? ` · ${n} cuotas de ${bs(total / n)}` : ' · pago único');
  }

  function limpiarForm() {
    $('#form-insc').reset();
    campos.forEach((n) => setError(n, ''));
    $('#resumen-errores').hidden = true;
    $('#box-cuotas').hidden = true;
    $('#box-beca').hidden = true;
    actualizarHorarios();
  }

  async function enviarForm(e) {
    e.preventDefault();
    const errores = [];
    campos.forEach((n) => { const m = validarCampo(n); if (m) errores.push([n, m]); });
    const caja = $('#resumen-errores');
    if (errores.length) {
      caja.hidden = false;
      caja.innerHTML = `<strong>No se pudo registrar. Corrija ${errores.length} campo(s):</strong><ul>${errores.map(([n, m]) => `<li><a href="#f-${n}" data-focus="f-${n}">${esc(m)}</a></li>`).join('')}</ul>`;
      caja.focus();
      toast('Hay campos por corregir antes de registrar.', 'err');
      return;
    }
    caja.hidden = true;

    const tid = fEl('taller').value;
    const nombre = fEl('nombre').value.trim();
    const apellidos = fEl('apellidos').value.trim();
    const tel = fEl('telefono').value.replace(/\s+/g, '');
    let estado = fEl('estado').value;

    // Duplicado en el mismo taller
    const dup = state.participantes.find((p) => p.tallerId === tid && p.telefono === tel && norm(p.nombre) === norm(nombre) && p.estado !== 'Retirado');
    if (dup) {
      setError('nombre', 'Esta persona ya está inscrita en este taller.');
      caja.hidden = false;
      caja.innerHTML = `<strong>Inscripción duplicada:</strong> ${esc(nombreCompleto(dup))} ya figura en ${esc(taller(tid).nombre)} (${esc(dup.estado)}). Use el cambio de horario en la pantalla de asistencia si desea modificarla.`;
      caja.focus();
      toast('Registro duplicado: no se guardó.', 'err');
      return;
    }
    // Ya inscrita en otro taller (evita que figure en dos listas por cambio de taller)
    const otra = state.participantes.find((p) => p.tallerId !== tid && p.telefono === tel && norm(p.nombre) === norm(nombre) && ACTIVOS.includes(p.estado));
    if (otra) {
      const ok = await confirmar('La persona ya está inscrita en otro taller',
        `${nombreCompleto(otra)} figura en ${taller(otra.tallerId).nombre}. Si solo cambia de taller, use "Cambio" en Asistencia y pagos para no duplicar listas. ¿Desea inscribirla además en ${taller(tid).nombre}?`,
        'Sí, inscribir también');
      if (!ok) { toast('Registro cancelado. Puede usar el cambio de taller.', 'info'); return; }
    }

    let aviso = '';
    if (ACTIVOS.includes(estado) && libres(tid) <= 0) { estado = 'Lista de espera'; aviso = ' No hay cupos: quedó en lista de espera.'; }

    const cT = fEl('pago').value === 'cuotas' ? Number(fEl('cuotas').value) : 1;
    const beca = fEl('beca').checked ? Number(fEl('becapct').value) : 0;
    const p = {
      id: state.nextId++, nombre, apellidos, telefono: tel, tallerId: tid, horario: fEl('horario').value,
      tipo: fEl('tipo').value, cuotasTotal: cT, cuotasPagadas: fEl('primerpago').checked ? 1 : 0,
      becaPct: beca, becaMotivo: beca ? fEl('becamotivo').value.trim() : '', estado,
      obs: fEl('obs').value.trim(), asistencia: {},
      historial: [{ ts: state.nextTs++, texto: `Inscripción registrada el ${hoy()} (${estado}).` }]
    };
    state.participantes.push(p);
    save();

    const c = $('#confirmacion');
    c.hidden = false;
    c.innerHTML = `<strong>✔ Inscripción registrada.</strong> ${esc(nombreCompleto(p))} · ${esc(taller(tid).nombre)} · ${esc(p.horario)} · Estado: ${esc(estado)}.${esc(aviso)}
      <div class="banner-actions">
        <button type="button" class="btn btn-primary btn-small" data-action="ir-asis" data-id="${tid}">Ir a la asistencia de este taller</button>
        <button type="button" class="btn btn-ghost btn-small" data-action="ocultar-conf">Registrar otra persona</button>
      </div>`;
    toast(`Inscripción de ${nombreCompleto(p)} registrada.${aviso}`, aviso ? 'warn' : 'ok');
    limpiarForm();
    renderInscripciones();
    c.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- Render: Pantalla 3 ---------- */
  function renderAsistencia() {
    const selT = $('#sel-taller');
    if (!selT.options.length) {
      llenarSelectTalleres(selT, false);
      $('#sel-sesion').innerHTML = Array.from({ length: SESIONES }, (_, i) => `<option value="${i + 1}">Sesión ${i + 1} · ${fechaSesion(i + 1)}</option>`).join('');
    }
    selT.value = ui.tallerAsis;
    $('#sel-sesion').value = String(ui.sesion);
    $('#sel-periodo').value = ui.periodo;

    const t = taller(ui.tallerAsis);
    const act = activosDe(t.id).sort((a, b) => a.apellidos.localeCompare(b.apellidos, 'es'));
    $('#info-taller').textContent = `${t.nombre} · Instr. ${t.instructor} · ${t.ambiente} · Horarios: ${t.horarios.join(' / ')} · ${act.length} de ${t.cupo} cupos ocupados.`;

    $('#tabla-asist').innerHTML = act.length ? act.map((p) => {
      const v = p.asistencia[ui.sesion] || '';
      const btn = (val, txt) => `<button type="button" data-action="marca" data-id="${p.id}" data-val="${val}" aria-pressed="${v === val}" aria-label="${txt} — ${esc(nombreCompleto(p))}">${txt}</button>`;
      return `<tr>
        <td class="name-cell"><strong>${esc(nombreCompleto(p))}</strong><small>${esc(p.horario)} · ${esc(p.tipo)}</small>
          <div class="badges">${badgeEstado(p.estado)}${p.becaPct ? `<span class="badge b-info">Beca ${p.becaPct}%</span>` : ''}</div>
          ${p.obs ? `<p class="obs-text">📝 ${esc(p.obs)}</p>` : ''}</td>
        <td>${alDia(p) ? '<span class="badge b-ok">Pagado</span>' : `<span class="badge b-warn">${p.cuotasPagadas}/${p.cuotasTotal} cuotas</span>`}
          <small>Total ${bs(totalPagar(p))} · Saldo ${bs(saldo(p))}</small>
          <button type="button" class="btn btn-secondary btn-small" style="margin-top:.35rem" data-action="pagar" data-id="${p.id}" ${alDia(p) ? 'disabled' : ''} aria-label="Registrar cuota de ${esc(nombreCompleto(p))}">Registrar cuota ${bs(valorCuota(p))}</button></td>
        <td><div class="seg" role="group" aria-label="Asistencia de ${esc(nombreCompleto(p))}">${btn('P', 'Presente')}${btn('A', 'Ausente')}${btn('J', 'Justif.')}</div></td>
        <td><div class="actions-cell">
          <button type="button" class="btn btn-ghost btn-small" data-action="cambio" data-id="${p.id}" aria-label="Cambio de taller u horario de ${esc(nombreCompleto(p))}">Cambio</button>
          <button type="button" class="btn btn-ghost btn-small" data-action="obs" data-id="${p.id}" aria-label="Observación de ${esc(nombreCompleto(p))}">Observación</button>
        </div></td></tr>`;
    }).join('') : '<tr><td colspan="4" class="empty">Este taller no tiene participantes activos.</td></tr>';

    const cs = { P: 0, A: 0, J: 0 };
    act.forEach((p) => { const x = p.asistencia[ui.sesion]; if (x) cs[x]++; });
    const sin = act.length - cs.P - cs.A - cs.J;
    $('#resumen-sesion').textContent = `Sesión ${ui.sesion} (${fechaSesion(ui.sesion)}): ${cs.P} presentes · ${cs.A} ausentes · ${cs.J} justificados · ${sin} sin registrar.`;

    const [d, h] = rango(ui.periodo);
    $('#tabla-resumen').innerHTML = act.length ? act.map((p) => {
      const c = conteoAsistencia(p, d, h);
      const pc = porcentaje(c);
      const riesgo = pc !== null && pc < 70;
      return `<tr><td>${esc(nombreCompleto(p))}</td><td>${c.P}</td><td>${c.A}</td><td>${c.J}</td>
        <td>${pc === null ? '<span class="badge b-neutral">Sin datos</span>' : `<span class="badge ${riesgo ? 'b-err' : 'b-ok'}">${pc}%${riesgo ? ' · Riesgo' : ''}</span>`}</td></tr>`;
    }).join('') : '<tr><td colspan="5" class="empty">Sin participantes.</td></tr>';

    const espera = state.participantes.filter((p) => p.tallerId === t.id && p.estado === 'Lista de espera');
    $('#lista-espera').innerHTML = espera.length ? espera.map((p) => `<li><div class="li-row"><span><strong>${esc(nombreCompleto(p))}</strong><small>Tel. ${esc(p.telefono)} · ${esc(p.horario)}</small></span>
      <button type="button" class="btn btn-secondary btn-small" data-action="promover" data-id="${p.id}" ${libres(t.id) > 0 ? '' : 'disabled'}>Asignar cupo</button></div></li>`).join('')
      : '<li>No hay personas en lista de espera para este taller.</li>';

    const cambios = [];
    state.participantes.filter((p) => p.tallerId === t.id).forEach((p) => p.historial.forEach((hh) => cambios.push({ ts: hh.ts, quien: nombreCompleto(p), texto: hh.texto })));
    cambios.sort((a, b) => b.ts - a.ts);
    $('#registro-cambios').innerHTML = cambios.length ? cambios.slice(0, 6).map((c) => `<li><strong>${esc(c.quien)}</strong><small>${esc(c.texto)}</small></li>`).join('')
      : '<li>Todavía no hay cambios registrados.</li>';
  }

  /* ---------- Acciones de la pantalla 3 ---------- */
  const porId = (id) => state.participantes.find((p) => p.id === Number(id));
  const guardarYRender = () => { save(); renderTodo(); };

  function marcar(id, val) {
    const p = porId(id);
    if (!p) return;
    if (p.asistencia[ui.sesion] === val) delete p.asistencia[ui.sesion]; else p.asistencia[ui.sesion] = val;
    guardarYRender();
    const b = $(`[data-action="marca"][data-id="${id}"][data-val="${val}"]`);
    if (b) b.focus();
    const txt = { P: 'presente', A: 'ausente', J: 'justificado' }[val];
    toast(p.asistencia[ui.sesion] ? `${nombreCompleto(p)}: ${txt} en la sesión ${ui.sesion}.` : `Se quitó la marca de ${nombreCompleto(p)}.`, 'ok');
  }

  async function pagar(id) {
    const p = porId(id);
    if (!p || alDia(p)) return;
    const ok = await confirmar('Registrar cuota', `¿Registrar la cuota ${p.cuotasPagadas + 1} de ${p.cuotasTotal} de ${nombreCompleto(p)} por ${bs(valorCuota(p))}?`, 'Registrar pago');
    if (!ok) return;
    p.cuotasPagadas++;
    p.historial.push({ ts: state.nextTs++, texto: `${hoy()} · Cuota ${p.cuotasPagadas} de ${p.cuotasTotal} registrada (${bs(valorCuota(p))}).` });
    let extra = '';
    if (p.estado === 'Pendiente') { p.estado = 'Confirmada'; extra = ' La inscripción quedó confirmada.'; }
    guardarYRender();
    const b = $(`[data-action="pagar"][data-id="${id}"]`);
    if (b && !b.disabled) b.focus();
    toast(`Pago registrado para ${nombreCompleto(p)}.${extra}`, 'ok');
  }

  let editando = null;
  function abrirCambio(id) {
    const p = porId(id);
    if (!p) return;
    editando = p.id;
    $('#dcam-who').textContent = `${nombreCompleto(p)} · actualmente en ${taller(p.tallerId).nombre} (${p.horario}). Se actualiza el mismo registro: no queda duplicado en dos listas.`;
    llenarSelectTalleres($('#c-taller'), false, p.tallerId);
    $('#c-taller').firstElementChild.remove();
    $('#c-taller').value = p.tallerId;
    cargarHorariosCambio(p.horario);
    $('#c-motivo').value = '';
    $('#e-cmotivo').textContent = '';
    $('#e-cambio').textContent = '';
    $('#c-motivo').removeAttribute('aria-invalid');
    $('#dlg-cambio').showModal();
  }
  function cargarHorariosCambio(sel) {
    const t = taller($('#c-taller').value);
    $('#c-horario').innerHTML = t.horarios.map((h) => `<option${h === sel ? ' selected' : ''}>${esc(h)}</option>`).join('');
  }
  function guardarCambio(e) {
    e.preventDefault();
    const p = porId(editando);
    if (!p) return;
    const nuevoT = $('#c-taller').value;
    const nuevoH = $('#c-horario').value;
    const motivo = $('#c-motivo').value.trim();
    $('#e-cmotivo').textContent = '';
    $('#e-cambio').textContent = '';
    $('#c-motivo').removeAttribute('aria-invalid');
    if (nuevoT === p.tallerId && nuevoH === p.horario) { $('#e-cambio').textContent = 'No hay cambios: elija otro taller u otro horario.'; return; }
    if (motivo.length < 5) { $('#e-cmotivo').textContent = 'Escriba el motivo del cambio (mínimo 5 caracteres).'; $('#c-motivo').setAttribute('aria-invalid', 'true'); $('#c-motivo').focus(); return; }
    if (nuevoT !== p.tallerId && ACTIVOS.includes(p.estado) && libres(nuevoT) <= 0) { $('#e-cambio').textContent = `${taller(nuevoT).nombre} no tiene cupos libres. Puede registrarla en su lista de espera desde Inscripciones.`; return; }
    const antes = `${taller(p.tallerId).nombre} (${p.horario})`;
    p.tallerId = nuevoT;
    p.horario = nuevoH;
    p.historial.push({ ts: state.nextTs++, texto: `${hoy()} · Cambio: ${antes} → ${taller(nuevoT).nombre} (${nuevoH}). Motivo: ${motivo}.` });
    $('#dlg-cambio').close();
    ui.tallerAsis = nuevoT;
    guardarYRender();
    toast(`Cambio registrado para ${nombreCompleto(p)}. Ahora figura en ${taller(nuevoT).nombre}.`, 'ok');
  }

  function abrirObs(id) {
    const p = porId(id);
    if (!p) return;
    editando = p.id;
    $('#dobs-who').textContent = nombreCompleto(p);
    $('#o-texto').value = p.obs;
    $('#dlg-obs').showModal();
    $('#o-texto').focus();
  }
  function guardarObs(e) {
    e.preventDefault();
    const p = porId(editando);
    if (!p) return;
    p.obs = $('#o-texto').value.trim();
    $('#dlg-obs').close();
    guardarYRender();
    toast('Observación guardada.', 'ok');
  }

  async function cambiarEstado(sel) {
    const p = porId(sel.dataset.id);
    const nuevo = sel.value;
    if (!p || nuevo === p.estado) return;
    const revertir = (m) => { sel.value = p.estado; toast(m, 'err'); };
    if (nuevo === 'Confirmada' && p.cuotasPagadas < 1) return revertir('No se puede confirmar sin ficha y primer pago. Registre la cuota primero.');
    if (ACTIVOS.includes(nuevo) && !ACTIVOS.includes(p.estado) && libres(p.tallerId) <= 0) return revertir(`${taller(p.tallerId).nombre} no tiene cupos libres.`);
    if (nuevo === 'Retirado') {
      const ok = await confirmar('Registrar retiro', `¿Marcar a ${nombreCompleto(p)} como retirado? Se libera su cupo y se conserva el historial de asistencia y pagos.`, 'Sí, registrar retiro');
      if (!ok) { sel.value = p.estado; return; }
    }
    p.historial.push({ ts: state.nextTs++, texto: `${hoy()} · Estado: ${p.estado} → ${nuevo}.` });
    p.estado = nuevo;
    guardarYRender();
    toast(`Estado de ${nombreCompleto(p)}: ${nuevo}.`, 'ok');
  }

  /* ---------- Render general ---------- */
  function renderTodo() {
    if (ui.view === 'inicio') renderInicio();
    if (ui.view === 'inscripciones') { actualizarCupo(); renderInscripciones(); }
    if (ui.view === 'asistencia') renderAsistencia();
  }

  /* ---------- Eventos ---------- */
  function eventos() {
    window.addEventListener('hashchange', ruta);

    document.addEventListener('click', async (e) => {
      const go = e.target.closest('[data-go]');
      if (go) irA = go.dataset.go;
      const foc = e.target.closest('[data-focus]');
      if (foc) { e.preventDefault(); const el = document.getElementById(foc.dataset.focus); if (el) el.focus(); return; }
      const cierra = e.target.closest('[data-close]');
      if (cierra) { cierra.closest('dialog').close(); return; }
      const b = e.target.closest('[data-action]');
      if (!b || b.tagName === 'SELECT') return;
      const a = b.dataset.action;
      const id = b.dataset.id;
      if (a === 'marca') marcar(id, b.dataset.val);
      else if (a === 'pagar') pagar(id);
      else if (a === 'cambio') abrirCambio(id);
      else if (a === 'obs') abrirObs(id);
      else if (a === 'promover') {
        const p = porId(id);
        if (p && libres(p.tallerId) > 0) {
          p.estado = 'Pendiente';
          p.historial.push({ ts: state.nextTs++, texto: `${hoy()} · Cupo asignado desde la lista de espera (Pendiente de pago).` });
          guardarYRender();
          toast(`${nombreCompleto(p)} pasó a Pendiente. Falta confirmar el primer pago.`, 'ok');
        } else toast('No hay cupos libres en este taller.', 'err');
      } else if (a === 'insc-taller') {
        irA = 'nueva';
        location.hash = '#inscripciones';
        if (ui.view === 'inscripciones') mostrar('inscripciones');
        fEl('taller').value = id;
        actualizarHorarios();
      } else if (a === 'asis-taller') {
        ui.tallerAsis = id;
        location.hash = '#asistencia';
        if (ui.view === 'asistencia') mostrar('asistencia');
      } else if (a === 'ver-asis') {
        const p = porId(id);
        if (p) { ui.tallerAsis = p.tallerId; irA = 'pagos'; location.hash = '#asistencia'; if (ui.view === 'asistencia') mostrar('asistencia'); }
      } else if (a === 'ir-asis') {
        ui.tallerAsis = id; location.hash = '#asistencia';
      } else if (a === 'ocultar-conf') {
        $('#confirmacion').hidden = true; fEl('nombre').focus();
      }
    });

    document.addEventListener('change', (e) => {
      if (e.target.matches('select[data-action="estado"]')) cambiarEstado(e.target);
    });

    /* Formulario de inscripción */
    $('#form-insc').addEventListener('submit', enviarForm);
    $('#btn-limpiar').addEventListener('click', () => { limpiarForm(); toast('Formulario limpio.', 'info'); fEl('nombre').focus(); });
    fEl('taller').addEventListener('change', () => { actualizarHorarios(); validarCampo('taller'); });
    fEl('pago').addEventListener('change', () => { $('#box-cuotas').hidden = fEl('pago').value !== 'cuotas'; setError('cuotas', ''); actualizarPrecio(); });
    fEl('cuotas').addEventListener('input', actualizarPrecio);
    fEl('beca').addEventListener('change', () => { $('#box-beca').hidden = !fEl('beca').checked; setError('becapct', ''); setError('becamotivo', ''); actualizarPrecio(); });
    fEl('becapct').addEventListener('input', actualizarPrecio);
    fEl('primerpago').addEventListener('change', () => { if (fEl('estado').getAttribute('aria-invalid')) validarCampo('estado'); });
    ['nombre', 'apellidos', 'telefono', 'horario', 'tipo', 'cuotas', 'becapct', 'becamotivo', 'estado'].forEach((n) => {
      fEl(n).addEventListener('blur', () => { if (fEl(n).value !== '' || fEl(n).getAttribute('aria-invalid')) validarCampo(n); });
    });

    ['#buscar', '#filtro-taller', '#filtro-estado'].forEach((s) => $(s).addEventListener('input', renderInscripciones));

    /* Pantalla 3 */
    $('#sel-taller').addEventListener('change', (e) => { ui.tallerAsis = e.target.value; renderAsistencia(); });
    $('#sel-sesion').addEventListener('change', (e) => { ui.sesion = Number(e.target.value); renderAsistencia(); });
    $('#sel-periodo').addEventListener('change', (e) => { ui.periodo = e.target.value; renderAsistencia(); });
    $('#btn-todos').addEventListener('click', async () => {
      const act = activosDe(ui.tallerAsis);
      if (!act.length) { toast('No hay participantes en este taller.', 'warn'); return; }
      const ok = await confirmar('Marcar todos presentes', `Se marcará "Presente" a ${act.length} participante(s) en la sesión ${ui.sesion}. Podrá corregir cada caso después.`, 'Marcar presentes');
      if (!ok) return;
      act.forEach((p) => { p.asistencia[ui.sesion] = 'P'; });
      guardarYRender();
      toast(`Asistencia de la sesión ${ui.sesion} registrada para ${act.length} participante(s).`, 'ok');
    });

    /* Diálogos */
    $('#c-taller').addEventListener('change', () => cargarHorariosCambio());
    $('#form-cambio').addEventListener('submit', guardarCambio);
    $('#form-obs').addEventListener('submit', guardarObs);

    $('#btn-reset').addEventListener('click', async () => {
      const ok = await confirmar('Restablecer datos', 'Se borrarán los cambios hechos en esta demostración y se cargarán de nuevo los datos ficticios iniciales.', 'Restablecer');
      if (!ok) return;
      seed(); save(); limpiarForm(); renderTodo();
      toast('Datos de demostración restablecidos.', 'info');
    });
  }

  /* ---------- Inicio ---------- */
  function iniciar() {
    load();
    llenarSelectTalleres(fEl('taller'), false);
    llenarSelectTalleres($('#filtro-taller'), true);
    actualizarHorarios();
    eventos();
    ruta();
  }
  document.addEventListener('DOMContentLoaded', iniciar);
})();