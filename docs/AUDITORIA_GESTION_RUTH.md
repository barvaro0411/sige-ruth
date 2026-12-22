# Gestión Ruth · Revisión técnica y funcional

**22 de diciembre de 2026** · Base [be8fa6b](https://github.com/barvaro0411/sige-ruth/commit/be8fa6b51da79ad247878ebea4b5d13ecc785fe6) · Rama `rediseno/auditoria-gestion-ruth`

## Decisión para dirección

La rama está preparada para revisión con datos ficticios. Antes de usar las fichas con estudiantes reales, dirección debe confirmar por separado el RBD y la capacidad de cada establecimiento. El equipo técnico debe probar los permisos, las descargas y las notificaciones en un proyecto Supabase de ensayo aislado. La rama conserva las 14 rutas protegidas, los nueve roles y la estructura de datos de origen. No incluye migraciones ni cambios de infraestructura.

### Vista del panel con información simulada

![Panel de dirección con datos de prueba](panel-ruth.webp)

[Inicio de sesión](acceso-ruth.webp) · [Matrículas en celular](matricula-movil.webp)

## Correcciones incluidas

| Área | Problema observado | Cambio y comprobación |
| --- | --- | --- |
| Acceso | Tipografía remota y jerarquía visual poco clara en celular | Composición adaptable, fuente local con licencia, controles etiquetados y estado del botón para ver la contraseña. Se conservan Supabase Auth, el cambio inicial de clave y el cierre por inactividad. |
| Selección de sede | El menú podía tapar el selector a 1024 px. Los estados locales podían sobrevivir al cambio de escuela | Se inicia el menú móvil cerrado. Cambiar de sede vuelve a montar el contenido y descarta formularios sin guardar y filtros. El selector sigue limitado a las asignaciones del perfil. |
| Dirección y barra lateral | Consultas independientes con estados obsoletos como `enviada` y `autorizada`. Un error podía leerse como cero pendientes | Ambas superficies consumen la misma consulta por sede, usuario y rol. Se reutiliza `panel_operaciones_vista` para revisión, compra, entrega, mantenciones sin cerrar y stock bajo o agotado activo, incluida la bodega compartida. Los pedidos observados requieren corrección del solicitante y quedan fuera de esas tres colas. Botón de actualización y aviso con reintento si falla la consulta. |
| Permisos de visualización | El panel consultaba niveles sin distinguir funciones | La consulta de estudiantes, la distribución y los accesos académicos dependen de permisos. Se mantienen las políticas de PostgreSQL como autoridad. Ocultar enlaces por sí solo sería insuficiente. |
| Matrículas | Búsqueda sensible a tildes y formato del RUN. Lecturas de detalle y mutaciones por ID sin filtro explícito de sede | Búsqueda normalizada, filtros combinables, resumen de resultados y tarjetas por defecto en móvil. Cursos separados en caché por sede. Consulta, edición y desactivación exigen ID y sede. El formulario comprueba el curso, permite fecha vacía y actualiza el resumen después de guardar. |
| PDF y fechas | RBD de respaldo fijo, posible desfase de nacimiento y dos descargas de fuentes externas | La ficha señala RBD faltantes o duplicados en el catálogo recibido. Se preserva el día civil de nacimiento, se usa la hora de Santiago al emitir y se generan los textos con fuentes estándar del PDF. |
| Dependencias | El informe inicial de npm indicaba 25 alertas, incluidas dos de producción | Actualización compatible del archivo de bloqueo. Quedan cuatro avisos moderados en herramientas de construcción y cero en dependencias de producción según la consulta realizada. |

## Prioridades que siguen abiertas

| Prioridad | Evidencia en el repositorio o ensayo | Riesgo y próximo control |
| --- | --- | --- |
| Alta · identificación | Las dos filas de `supabase/migrations/20260829000000_esquema_base.sql` comparten un RBD. La configuración desplegada puede haber cambiado. `src/constants.ts` conserva una referencia histórica de 98 por sede frente al objetivo de 50 comunicado para cada una. | Comparar el catálogo real con las fichas institucionales y documentar la capacidad por sede y año. El aviso de duplicación solo cubre el catálogo recibido. El porcentaje del panel indica referencia histórica y no debe usarse para asignar cupos. |
| Alta · historial | La tabla `estudiantes` usa RUN único global y un indicador de actividad. | Para el registro anual hacen falta una entidad de matrícula por estudiante, sede y período, correlativo, historial de retiros y traslados, y reglas de reingreso. Validar la migración con copia anonimizada y conciliación de totales. |
| Alta · trazabilidad | Hay auditoría de cambios y RPC de consulta clínica. En `src/services/fonoService.ts` el registro de lectura se trata como una operación que puede fallar sin interrumpir la consulta. | Revisar con dirección qué aperturas, exportaciones e impresiones deben quedar registradas y la política ante fallos. Ensayar cobertura con cada rol y revisar accesos a documentos de Storage. Las pruebas locales no acreditan inmutabilidad externa ni retención. |
| Alta · continuidad | El repositorio no permite comprobar políticas efectivas de respaldo, retención, restauración ni configuración real del proveedor. | Solicitar evidencia de respaldos y una restauración de prueba antes de depender de estas fichas. Verificar credenciales, variables y dominios del entorno de ensayo. La política de conexiones de `vercel.json` señala un proyecto específico. |
| Media · actualizaciones | Tras aplicar las migraciones locales, la publicación `supabase_realtime` solo contiene `auditoria`. `src/auth/useRealtimeSync.ts` escucha notificaciones, mantenciones, permisos, materiales y préstamos. | Comparar con la publicación desplegada y probar con dos sesiones autorizadas. Revisar RLS y filtros antes de habilitar tablas adicionales. Mientras tanto, usar Actualizar en el panel. |
| Media · notificaciones | `src/components/Header.tsx` cuenta avisos sin leer de los últimos 20. Marcar todas opera sobre el conjunto del usuario. | Probar más de 20 avisos, decidir si el contador debe ser global y comprobar los enlaces al cambiar de sede. |
| Media · mantenimiento | Los cuatro avisos de npm alcanzan `minimatch`, `glob`, `workbox-build` y `vite-plugin-pwa`. El remedio automático forzado ofrecía cambiar a una versión anterior del complemento PWA. | Probar una actualización compatible de la cadena completa en una rama separada con instalación limpia, actualización del service worker y carga sin conexión. |
| Media · rendimiento | El visor de PDF sigue siendo el módulo más pesado, aproximadamente 1,56 MB antes de compresión. El precaché de la interfaz creció al alojar localmente tipografía e ilustración. | Mantener carga diferida de PDF y gráficos. Medir primera apertura en red móvil y en dispositivos físicos. El modo instalado no garantiza escrituras sin conexión. |

## Alcance por módulo

| Flujo | Cobertura realizada | Verificación adicional en ensayo |
| --- | --- | --- |
| Acceso, perfiles y usuarios | Revisión de Auth, selección de sede, permisos, función administrativa y pruebas de alta, sesión y perfiles | Probar invitación, cambio inicial, expiración, revocación y cierre con cuentas independientes |
| Dirección y Operaciones | Revisión de la vista con permisos del invocador, indicadores compartidos y consultas locales con los nueve roles | Conciliar con una jornada conocida y permisos efectivos. El catálogo de sedes está visible para usuarios autenticados. El selector limita la elección y las políticas de las tablas subyacentes controlan los registros |
| Matrículas y expedientes | Consulta por sede, búsqueda, filtros, formulario, Excel, impresión y manejo de errores | Alta, edición, retiro, reingreso y adjuntos reales en proyecto de pruebas, incluidas dos sesiones simultáneas |
| Fonoaudiología y auditoría | Pruebas de consulta clínica y auditoría, revisión de las rutas protegidas y carga diferida | Verificar bitácora de lectura, permisos de detalle y cobertura de las descargas |
| Permisos administrativos | Revisión de roles, vista de pendientes y actualizaciones | Solicitar y resolver permisos simultáneos y revisar feriados y saldos |
| Materiales, pedido de insumos e inventario | Revisión de estados, bodega común y pruebas SQL de integridad, envases y pedidos | Ensayar entrega parcial, reversa y stock compartido entre escuelas |
| Mantenciones, preventivas y préstamos | Pruebas SQL de transición e integridad y revisión de acceso por rol y enlace de detalle | Probar responsables, cierres, adjuntos, vencimientos y alertas desde dos sesiones |
| Reportes y PWA | Pruebas existentes de formatos, rutas y compilación. Revisión del precaché | Comparar filas por sede, instalación móvil, actualización, cierre de sesión y apertura sin red |

## Límites del producto

La rama evoluciona el sistema de gestión existente. La firma Mineduc, asistencia formal, leccionario, exportación EDE y certificación del Libro de Clases Digital quedan fuera de este cambio. La revisión se limita al repositorio y a ensayos locales con datos sintéticos. No constituye una validación normativa ni una comprobación de la configuración de las escuelas en producción.

## Registro de pruebas

| Prueba | Resultado y condiciones |
| --- | --- |
| Base original | Instalación con `npm ci`, 130 pruebas en 13 archivos, revisión de tipos, lint, privacidad, secretos y compilación correctos. El ensayo previo de interfaz reprodujo el bloqueo del selector a 1024 px. |
| Rama de trabajo | 139 pruebas en 15 archivos. Nueve casos nuevos en `src/services/dashboardService.test.ts` y `src/features/estudiantes/buscar.test.ts`. TypeScript, ESLint, compilación y generación PWA correctos. El aviso de tamaño del visor PDF persiste. |
| Base local | PostgreSQL 17 con roles, esquemas de Auth y Storage y declaraciones de sesión simulados. Se aplicaron 33 migraciones y datos sintéticos, con 31 de 31 tablas públicas con RLS y 97 políticas. Los ocho archivos SQL de `supabase/tests` terminaron sin excepciones. Se comprobó además la lectura de la vista de Operaciones con cada rol. El número de políticas por sí solo no acredita aislamiento completo. |
| Navegador | Chromium con respuestas simuladas, sin conectarse al proyecto real. Dirección a 320, 390, 1024 y 1440 px, incluido modo oscuro a 1024. Inicio de sesión, cambio de sede, búsqueda y apertura de alta. Bodega a 1280 px sin acceso académico en el menú. Sin errores de ejecución detectados en esos recorridos. |
| Cambio de escuela | El total ficticio pasó de 48 a 35 y volvió a 48. Se verificó la solicitud de alta simulada con la sede seleccionada, nivel del curso y fecha opcional nula. Se limpió el filtro al cambiar. Esto no prueba la persistencia con un servidor real. |
| Descargas | Se reabrió el XLSX con nueve columnas y cinco filas de prueba del apellido buscado, todas de Vascongados. El lector aplicó estilo predeterminado al libro. El PDF de prueba ocupó una página A4 y conservó el día de nacimiento. No se verificó impresión física. |

### Cómo repetir los controles

En un clon limpio, usar las variables de una instancia de ensayo. Ejecutar los siguientes comandos desde la raíz. El código de salida de la última consulta de npm puede ser distinto de cero mientras persistan los avisos de desarrollo.

```sh
npm ci
npm run security:privacy
npm run security:secrets
npm run type-check
npm test
npm run lint
npm run build
npm audit --omit=dev
npm audit
```

Para SQL, usar un proyecto desechable con el esquema y el seed del repositorio. Seguir [las instrucciones de pruebas](../supabase/tests/README.md). Para repetir el recorrido visual, usar los perfiles del seed con información ficticia, abrir las rutas del panel y matrícula, alternar sedes con dirección y confirmar que la búsqueda y las descargas coincidan. La comparación visual y la simulación de red fueron ensayos locales adicionales, fuera de la CI.

La revisión no incluyó acceso a datos de alumnos, ejecución de la función administrativa alojada, pruebas con cuentas reales, entrega de correos ni despliegue en producción. El flujo de GitHub Actions existente se activa en la rama principal o mediante solicitud de incorporación a ella.
