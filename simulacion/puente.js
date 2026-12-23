(function (window) {
  'use strict';

  const edicion = 'PF-10-Unity-7';
  const requerido = window.PF10SCO === true;
  const finales = new Set(['passed', 'failed', 'completed']);
  const mensajes = {
    libre: 'Práctica web. La partida se guarda en este navegador.',
    inicio: 'Conectando con el campus…',
    sinCampus: 'Abre la actividad desde el campus SCORM 1.2.',
    errorInicio: 'El campus no pudo iniciar el intento. Reintenta la conexión.',
    otroNavegador: 'Retoma en el navegador y perfil donde comenzaste o solicita un intento nuevo.',
    listo: 'Campus conectado.',
    pendiente: 'Envío al campus pendiente. Reintenta antes de salir.',
    sinGuardado: 'No se pudo guardar el envío pendiente en este navegador. Reintenta antes de salir.',
    reporteInvalido: 'El resultado tiene un formato inválido.',
    cerrado: 'Sesión del campus cerrada.',
    errorCierre: 'No se pudo confirmar el cierre del campus. Reintenta.',
  };
  let mensaje = requerido ? mensajes.inicio : mensajes.libre;
  let api, alumno, identidad, clave;
  let activo = false;
  let cerrado = false;
  let pendiente = null;

  function buscarAPI(inicio) {
    let marco = inicio;
    for (let nivel = 0; marco && nivel < 20; nivel++) {
      try {
        if (marco.API) return marco.API;
      } catch { /* Un marco de otro origen puede tener un padre accesible. */ }
      try {
        if (marco.parent === marco) break;
        marco = marco.parent;
      } catch { break; }
    }
    return null;
  }

  function llamar(operacion, ...args) {
    if (String(api[`LMS${operacion}`](...args)) !== 'true') throw Error(operacion);
  }

  function leer(campo) {
    const valor = api.LMSGetValue(campo);
    if (String(api.LMSGetLastError()) !== '0' || typeof valor !== 'string') throw Error(campo);
    return valor;
  }

  function escribir(campo, valor) {
    llamar('SetValue', campo, String(valor));
  }

  function rutaLocal(token) {
    return `pf10.campus.${edicion}.${token}`;
  }

  function valido(dato) {
    return dato && typeof dato.id === 'string' && dato.id.length > 0 &&
      Number.isSafeInteger(dato.revision) && dato.revision >= 0 &&
      Number.isFinite(dato.nota) && dato.nota >= 0 && dato.nota <= 100 &&
      typeof dato.aprobado === 'boolean' && typeof dato.completo === 'boolean';
  }

  function cargar(token) {
    const dato = JSON.parse(window.localStorage.getItem(rutaLocal(token)));
    if (dato && (dato.pendiente === null || valido(dato.pendiente)) &&
        (dato.confirmado === null || valido(dato.confirmado))) return dato;
    return null;
  }

  function guardar(token, dato) {
    window.localStorage.setItem(rutaLocal(token), JSON.stringify(dato));
  }

  function leerIdentidad() {
    const raw = leer('cmi.suspend_data');
    if (!raw) return null;
    const dato = JSON.parse(raw);
    if (dato?.edicion !== edicion || typeof dato.clave !== 'string' ||
        !/^[0-9a-f]{32}$/.test(dato.clave)) throw Error('Identidad');
    return dato.clave;
  }

  function comprobarAlumno() {
    const actual = leer('cmi.core.student_id');
    if (!actual.trim() || (alumno !== undefined && actual !== alumno)) throw Error('Cuenta');
    alumno = actual;
  }

  function iniciar() {
    if (!requerido) return 'libre';
    if (cerrado) return null;
    try {
      if (!activo) {
        api = buscarAPI(window) || buscarAPI(window.opener);
        if (!api) {
          mensaje = mensajes.sinCampus;
          return null;
        }
        llamar('Initialize', '');
        activo = true;
      }
      comprobarAlumno();
      const guardada = leerIdentidad();
      if (clave) {
        if (guardada !== clave) throw Error('Identidad');
        return clave;
      }
      if (!identidad) {
        if (!guardada && finales.has(leer('cmi.core.lesson_status'))) {
          mensaje = mensajes.otroNavegador;
          return null;
        }
        identidad = guardada || Array.from(window.crypto.getRandomValues(new Uint8Array(16)),
          byte => byte.toString(16).padStart(2, '0')).join('');
      }
      if (guardada && guardada !== identidad) throw Error('Identidad');
      let local = cargar(identidad);
      if (!local) {
        if (guardada) {
          mensaje = mensajes.otroNavegador;
          return null;
        }
        local = { pendiente: null, confirmado: null };
        guardar(identidad, local);
      }
      // Una partida solo puede comenzar después de reservar su clave en el campus.
      if (!guardada) escribir('cmi.suspend_data', JSON.stringify({ edicion, clave: identidad }));
      llamar('Commit', '');
      clave = identidad;
      pendiente = local.pendiente;
      mensaje = mensajes.listo;
      if (pendiente) enviar();
      return clave;
    } catch {
      mensaje = mensajes.errorInicio;
      return null;
    }
  }

  function enviar() {
    let local;
    try {
      local = cargar(clave);
      if (!local) throw Error('Almacenamiento');
      if (pendiente) guardar(clave, { ...local, pendiente });
    } catch {
      mensaje = mensajes.sinGuardado;
      return false;
    }
    pendiente ||= local.pendiente;
    try {
      comprobarAlumno();
      if (leerIdentidad() !== clave) throw Error('Identidad');
      if (!pendiente) {
        mensaje = mensajes.listo;
        return true;
      }
      const { completo, aprobado, nota } = pendiente;
      let estadoLMS = leer('cmi.core.lesson_status');
      if (completo) {
        estadoLMS = aprobado ? 'passed' : 'failed';
        escribir('cmi.core.score.min', 0);
        escribir('cmi.core.score.max', 100);
        escribir('cmi.core.score.raw', nota);
        escribir('cmi.core.lesson_status', estadoLMS);
      } else if (!finales.has(estadoLMS) && estadoLMS !== 'incomplete') {
        estadoLMS = 'incomplete';
        escribir('cmi.core.lesson_status', estadoLMS);
      }
      escribir('cmi.core.exit', estadoLMS === 'passed' ? '' : 'suspend');
      llamar('Commit', '');
    } catch {
      mensaje = mensajes.pendiente;
      return false;
    }
    try {
      guardar(clave, { pendiente: null, confirmado: pendiente });
      pendiente = null;
      mensaje = mensajes.listo;
      return true;
    } catch {
      mensaje = mensajes.sinGuardado;
      return false;
    }
  }

  function informar(dato) {
    if (!requerido) return true;
    if (cerrado || !clave) return false;
    if (!valido(dato)) {
      mensaje = mensajes.reporteInvalido;
      return false;
    }
    let local;
    try { local = cargar(clave); } catch { /* enviar conserva el dato en memoria. */ }
    const anterior = pendiente || local?.pendiente;
    const repetido = [anterior, local?.confirmado].some(resultado =>
      resultado?.id === dato.id && resultado.revision >= dato.revision);
    if (!repetido && (dato.completo || !anterior?.completo)) {
      const { id, revision, nota, aprobado, completo } = dato;
      pendiente = { id, revision, nota, aprobado, completo };
    }
    return enviar();
  }

  function reintentar() {
    if (!requerido) return true;
    if (cerrado) return false;
    return clave ? enviar() : iniciar() !== null;
  }

  function cerrar() {
    if (!requerido || cerrado || !activo) return true;
    const enviado = !clave || enviar();
    try {
      comprobarAlumno();
      if (clave && leerIdentidad() !== clave) throw Error('Identidad');
      llamar('Finish', '');
      cerrado = true;
      activo = false;
      if (enviado) mensaje = mensajes.cerrado;
      return enviado;
    } catch {
      if (enviado) mensaje = mensajes.errorCierre;
      return false;
    }
  }

  window.PF10Campus = { iniciar, estado: () => mensaje, informar, reintentar, cerrar };
  window.addEventListener('pagehide', evento => {
    if (!evento.persisted) cerrar();
  });
})(window);
