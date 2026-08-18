# Barber Pro

Barber Pro es un MVP académico para gestionar clientes, barberos, servicios, citas y clientes frecuentes de una barbería. El desarrollo avanza una historia de usuario a la vez y utiliza los archivos de épica como fuente funcional de requisitos.

## Tecnologías

- HTML5.
- CSS3.
- JavaScript Vanilla.
- `localStorage` para persistencia local.
- Playwright para pruebas funcionales y screenshots.

## Ejecutar la aplicación

```bash
npm install
npm start
```

Después abre `http://127.0.0.1:4173`.

## Ejecutar las pruebas

La primera vez instala Chromium para Playwright:

```bash
npx playwright install chromium
npm run test:hu01
```

## Estructura

```text
index.html                 Gestión de clientes
barbers.html               Registro y bandeja de barberos
availability.html          Configuración de jornada semanal
services.html              Registro y tarifa de servicios
appointments.html          Gestión completa de disponibilidad y citas
history.html               Consulta cronológica del historial del cliente
css/styles.css             Sistema visual responsive
assets/fonts/              Tipografías locales para ejecución sin internet
js/storage.js              Acceso a localStorage
js/clients.js              Modelo, validaciones y repositorio de clientes
js/app.js                  Integración de interfaz
js/barbers.js              Modelo, validaciones y repositorio de barberos
js/barbers-ui.js           Integración de la interfaz de barberos
js/availability.js         Dominio y repositorio de disponibilidad
js/availability-ui.js      Integración de la jornada semanal
js/services.js             Dominio y repositorio de servicios
js/services-ui.js          Integración de la tarifa de servicios
js/appointments.js         Disponibilidad, alta, actualización, cancelación y conflictos
js/appointments-ui.js      Consulta, agendamiento, reprogramación y cancelación
js/history.js              Historial y regla de cliente frecuente (5 completadas)
js/history-ui.js           Historial, conteo y condición automática de frecuencia
tests/                     Casos documentados y automatizados
evidence/HU-01/            Screenshots de aceptación
TEST-REPORT.md              Resultados consolidados
TRACEABILITY.md             Relación HU → CA → prueba → evidencia
```

## Historias implementadas

- HU-01 — Registrar Cliente: DONE.
- HU-02 — Editar Información del Cliente: DONE.
- HU-03 — Consultar Cliente: DONE.
- HU-04 — Registrar Barbero: DONE.
- HU-05 — Configurar Disponibilidad del Barbero: DONE.
- HU-06 — Registrar Servicio: DONE.
- HU-07 — Consultar Horarios Disponibles: DONE.
- HU-08 — Agendar una Cita: DONE.
- HU-09 — Reprogramar una Cita: DONE.
- HU-10 — Cancelar una Cita: DONE.
- HU-11 — Consultar Historial del Cliente: DONE.
- HU-12 — Identificar Cliente Frecuente: DONE.

Las 5 épicas y las 12 historias previstas para Barber Pro MVP v1.0 están implementadas.

## Evidencias

Las evidencias se organizan por historia en `evidence/HU-XX/`. El resultado y la relación con cada criterio pueden consultarse en `TEST-REPORT.md` y `TRACEABILITY.md`.
