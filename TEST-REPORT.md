# Reporte de Pruebas — Barber Pro

## HU-01 — Registrar Cliente

- Fecha de ejecución: 17 de agosto de 2026.
- Casos ejecutados: 5.
- PASS: 5.
- FAIL: 0.
- BLOCKED: 0.
- Comando: `npm run test:hu01`.

Evidencias:

- `evidence/HU-01/HU-01_registro_cliente_exitoso.png`
- `evidence/HU-01/HU-01_validacion_campos_obligatorios.png`
- `evidence/HU-01/HU-01_cliente_duplicado.png`
- `evidence/HU-01/HU-01_vista_responsive.png`

## HU-02 — Editar Información del Cliente

- Fecha de ejecución: 17 de agosto de 2026.
- Casos ejecutados: 6.
- PASS: 6.
- FAIL: 0.
- BLOCKED: 0.
- Regresión HU-01: 5 PASS.
- Comando: `npm run test:hu02`.

Evidencias:

- `evidence/HU-02/HU-02_edicion_exitosa.png`
- `evidence/HU-02/HU-02_validacion_campos.png`
- `evidence/HU-02/HU-02_telefono_duplicado.png`
- `evidence/HU-02/HU-02_persistencia_cambios.png`
- `evidence/HU-02/HU-02_vista_responsive_edicion.png`

## HU-03 — Consultar Cliente

- Fecha de ejecución: 17 de agosto de 2026.
- Casos ejecutados: 6.
- PASS: 6.
- FAIL: 0.
- BLOCKED: 0.
- Regresión HU-01: 5 PASS.
- Regresión HU-02: 6 PASS.
- Comando: `npm run test:hu03`.

Evidencias:

- `evidence/HU-03/HU-03_listado_clientes.png`
- `evidence/HU-03/HU-03_busqueda_por_nombre.png`
- `evidence/HU-03/HU-03_busqueda_por_telefono.png`
- `evidence/HU-03/HU-03_detalle_cliente.png`
- `evidence/HU-03/HU-03_sin_resultados.png`
- `evidence/HU-03/HU-03_vista_responsive_busqueda.png`

## HU-04 — Registrar Barbero

- Fecha de ejecución: 17 de agosto de 2026.
- Casos ejecutados: 5.
- PASS: 5.
- FAIL: 0.
- BLOCKED: 0.
- Regresión HU-01: 5 PASS.
- Regresión HU-02: 6 PASS.
- Regresión HU-03: 6 PASS.
- Comando: `npm run test:hu04`.

Evidencias:

- `evidence/HU-04/HU-04_registro_barbero_exitoso.png`
- `evidence/HU-04/HU-04_validacion_campos.png`
- `evidence/HU-04/HU-04_barbero_duplicado.png`
- `evidence/HU-04/HU-04_vista_responsive.png`

## HU-05 — Configurar Disponibilidad del Barbero

- Fecha de ejecución: 17 de agosto de 2026.
- Casos ejecutados: 7.
- PASS: 7.
- FAIL: 0.
- BLOCKED: 0.
- Regresión HU-01: 5 PASS.
- Regresión HU-02: 6 PASS.
- Regresión HU-03: 6 PASS.
- Regresión HU-04: 5 PASS.
- Comando: `npm run test:hu05`.

Evidencias:

- `evidence/HU-05/HU-05_jornada_guardada.png`
- `evidence/HU-05/HU-05_validacion_seleccion.png`
- `evidence/HU-05/HU-05_horario_invalido.png`
- `evidence/HU-05/HU-05_jornada_actualizada.png`
- `evidence/HU-05/HU-05_vista_responsive.png`

## HU-06 — Registrar Servicio

- Fecha de ejecución: 17 de agosto de 2026.
- Casos ejecutados: 7.
- PASS: 7.
- FAIL: 0.
- BLOCKED: 0.
- Regresión HU-01: 5 PASS.
- Regresión HU-02: 6 PASS.
- Regresión HU-03: 6 PASS.
- Regresión HU-04: 5 PASS.
- Regresión HU-05: 7 PASS.
- Comando: `npm run test:hu06`.

Evidencias:

- `evidence/HU-06/HU-06_registro_servicio_exitoso.png`
- `evidence/HU-06/HU-06_validacion_campos.png`
- `evidence/HU-06/HU-06_duracion_invalida.png`
- `evidence/HU-06/HU-06_precio_invalido.png`
- `evidence/HU-06/HU-06_persistencia_consulta.png`
- `evidence/HU-06/HU-06_vista_responsive.png`

## HU-07 — Consultar Horarios Disponibles

- Fecha de ejecución: 17 de agosto de 2026.
- Casos ejecutados: 6.
- PASS: 6.
- FAIL: 0.
- BLOCKED: 0.
- Regresión HU-01: 5 PASS.
- Regresión HU-02: 6 PASS.
- Regresión HU-03: 6 PASS.
- Regresión HU-04: 5 PASS.
- Regresión HU-05: 7 PASS.
- Regresión HU-06: 7 PASS.
- Total acumulado: 42 PASS.
- Comando: `npm run test:hu07`.

Evidencias:

- `evidence/HU-07/HU-07_horarios_disponibles.png`
- `evidence/HU-07/HU-07_exclusion_conflictos.png`
- `evidence/HU-07/HU-07_sin_disponibilidad.png`
- `evidence/HU-07/HU-07_vista_responsive.png`

## HU-08 — Agendar una Cita

- Fecha de ejecución: 17 de agosto de 2026.
- Casos ejecutados: 7.
- PASS: 7.
- FAIL: 0.
- BLOCKED: 0.
- Regresión HU-01 a HU-07: 42 PASS.
- Total acumulado: 49 PASS.
- Comandos: `npm run test:hu08` y `npm test`.

Evidencias:

- `evidence/HU-08/HU-08_cita_creada.png`
- `evidence/HU-08/HU-08_validacion_datos.png`
- `evidence/HU-08/HU-08_prevencion_conflicto.png`
- `evidence/HU-08/HU-08_vista_responsive.png`

## HU-09 — Reprogramar una Cita

- Fecha de ejecución: 17 de agosto de 2026.
- Casos ejecutados: 6.
- PASS: 6.
- FAIL: 0.
- BLOCKED: 0.
- Regresión HU-01 a HU-08: 49 PASS.
- Total acumulado: 55 PASS.
- Comandos: `npm run test:hu09` y `npm test`.

Evidencias:

- `evidence/HU-09/HU-09_reprogramacion_exitosa.png`
- `evidence/HU-09/HU-09_nueva_disponibilidad.png`
- `evidence/HU-09/HU-09_prevencion_conflicto.png`
- `evidence/HU-09/HU-09_vista_responsive.png`

## HU-10 — Cancelar una Cita

- Fecha de ejecución: 17 de agosto de 2026.
- Casos ejecutados: 6.
- PASS: 6.
- FAIL: 0.
- BLOCKED: 0.
- Regresión HU-01 a HU-09: 55 PASS.
- Total acumulado: 61 PASS.
- Comandos: `npm run test:hu10` y `npm test`.

Evidencias:

- `evidence/HU-10/HU-10_cancelacion_exitosa.png`
- `evidence/HU-10/HU-10_confirmacion_cancelacion.png`
- `evidence/HU-10/HU-10_horario_liberado.png`
- `evidence/HU-10/HU-10_vista_responsive.png`

## HU-11 — Consultar Historial del Cliente

- Fecha de ejecución: 17 de agosto de 2026.
- Casos ejecutados: 7.
- PASS: 7.
- FAIL: 0.
- BLOCKED: 0.
- Regresión HU-01 a HU-10: 61 PASS.
- Total acumulado: 68 PASS.
- Comandos: `npm run test:hu11` y `npm test`.

Evidencias:

- `evidence/HU-11/HU-11_historial_cliente.png`
- `evidence/HU-11/HU-11_estados_historial.png`
- `evidence/HU-11/HU-11_cliente_sin_historial.png`
- `evidence/HU-11/HU-11_vista_responsive.png`

## HU-12 — Identificar Cliente Frecuente

- Fecha de ejecución: 17 de agosto de 2026.
- Casos ejecutados: 8.
- PASS: 8.
- FAIL: 0.
- BLOCKED: 0.
- Regresión HU-01 a HU-11: 68 PASS.
- Total acumulado: 76 PASS.
- Comandos: `npm run test:hu12` y `npm test`.

Evidencias:

- `evidence/HU-12/HU-12_cliente_frecuente.png`
- `evidence/HU-12/HU-12_cliente_no_frecuente.png`
- `evidence/HU-12/HU-12_actualizacion_automatica.png`
- `evidence/HU-12/HU-12_vista_responsive.png`
