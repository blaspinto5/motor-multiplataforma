# Continuidad de Rengar Studio

## Revisión del 1 de enero de 2027

Comienza por el [README](README.md) y reproduce las pruebas desde la raíz. Aplica el [parche de Foundation](Foundation-0.8.7.patch) una vez en una copia limpia siguiendo el README. Foundation 0.8.7 ya contiene el núcleo y el ejecutable rs. Conserva el formato de las trazas existentes. El [verificador del Faro](verificar-faro.py) cubre repetición, restauración y orden. Para cerrar M0.1 falta demostrar el contrato completo de lotes y guardados inválidos y registrar la evidencia.

Antes de integrar la GPU, convierte el [ensayo de vistas](Foundation-0.8.7.patch#L38) en una interfaz de lectura estable. Comprueba los identificadores y la orientación tras una restauración. Repite las comparaciones de 240 pasos a las tres frecuencias y registra cualquier divergencia.

## Archivo histórico

El encargo, los comandos y las casillas que siguen corresponden a diciembre. Se conservan para consultar los criterios originales.

**Corte del 18 de diciembre de 2026.** Fase de especificación. El primer hito está pendiente. Esta guía corresponde al motor independiente, no al repositorio de Los Sellos del Vado.

[Mundo voxel, construcción progresiva y NPC](02_VADO.md) · [Prototipo de construcción en C++20](https://github.com/blaspinto5/vado-construccion/tree/b8de7dd) · [Escenario del convoy y la aldea](https://github.com/blaspinto5/los-sellos-del-vado/blob/main/CONVOY-Y-ALDEA.md)

El módulo externo pasó 28 comprobaciones en Linux con GCC 14.2, con y sin optimización. Para reproducirlas, pasar una ruta nueva de guardado al ejecutable de pruebas. Los ensayos [memoria.cpp](memoria.cpp) y [comparar.py](comparar.py) miden estructuras y despacho por separado. Los resultados de referencia están en 02_VADO.md. Ninguno completa M0.1 ni demuestra rendimiento de la IA integrada.

## Encargo listo para copiar

> Lee README.md, CONTINUIDAD.md, faro_m0.json, 01_Arquitectura_y_plataformas.md y 02_VADO.md en la revisión actual. Compara el árbol y las pruebas con lo documentado. Si M0.1 sigue pendiente, implementa el núcleo C++20 sin ventana y el caso del faro definidos aquí. Usa CMake y CTest, conserva el juego 0.4.8, trabaja sin SDK privados y entrega instrucciones reproducibles, resultados reales, cambios, limitaciones y siguiente hito. Si M0.1 ya existe, reproduce sus pruebas antes de decidir qué falta. Evita sustituir trabajo más reciente por esta fotografía inicial.

## 1. Situación que recibe la siguiente IA

| Elemento | Estado documentado |
|---|---|
| Motor | Diseño. Sin sistema de compilación ni ejecutables propios en esta revisión inicial |
| Ejemplo de entrada y salida | [faro_m0.json](faro_m0.json) define acciones y resultados esperados. Es un caso de prueba, no un guardado producido por el motor |
| Juego de referencia | [Los Sellos del Vado, revisión f747d1d](https://github.com/blaspinto5/los-sellos-del-vado/tree/f747d1dae3700ef56ae66516ea4ef5421115840c). Requiere acceso independiente. No se necesita para construir M0.1 |
| Comparaciones futuras | En el juego anterior, consultar src/sim.js, tests/commander.cjs, tests/convoy60.cjs y tests/legionPerf.cjs. Las cifras corresponden al juego anterior |
| Alcance | Motor general, contenido creado por el equipo, precio cero para jugadores, prioridad a PC y Android. Consolas sujetas a acceso real |
| Decisiones pendientes | Nombre comercial, licencia de código y recursos, equipos móviles mínimos, compatibilidad por modelo, motor de scripts y SDK de tiendas |

Al comenzar ejecutar `git status --short --branch`, `git rev-parse HEAD` y `git log -5 --oneline`. Trabajar sobre el historial de este motor. No mezclar la historia Git del juego ni forzar actualizaciones. Revisar las instrucciones vigentes de la carpeta. Si hay modificaciones de otra persona, conservarlas y distinguirlas en el informe.

## 2. Primer cambio propuesto · M0.1

**Pregunta verificable.** ¿Puede un juego ejecutar las mismas acciones, guardar a mitad de camino y recuperar el mismo estado sin depender de gráficos ni tiempo real?

### Archivos sugeridos

| Ruta nueva | Responsabilidad |
|---|---|
| `CMakeLists.txt` | Requerir C++20, habilitar CTest y separar biblioteca, ejemplo y pruebas |
| `engine/core/FixedClock.hpp` | Paso entero de 64 bits, frecuencia y avance exacto por número de pasos |
| `engine/core/Command.hpp` | Identificador de acción, paso de destino y orden de entrada |
| `engine/world/World.hpp` y `World.cpp` | Ciclo de actualización, aplicación de órdenes, eventos e instantánea lógica |
| `games/faro/FaroRules.cpp` | Reglas de llave, puerta y luz. Ninguno de esos nombres entra en el núcleo |
| `games/faro/main.cpp` | Ejecutable de consola que acepta el caso de entrada y produce el resultado observado |
| `tests/replay.cpp` | Pruebas de ejecución continua, restauración y orden estable |
| `tests/invalid_save.cpp` | Errores de versión, estado inconsistente y archivo truncado |
| `docs/validacion/M0.1.md` | Entorno, comandos, salida resumida, discrepancias y revisión probada |

Si se quiere evitar una dependencia JSON en M0.1, usar un adaptador de prueba externo con la biblioteca estándar de Python 3 que lea el JSON, entregue al ejecutable solo frecuencia, entradas, estado inicial y punto de control y compare su salida. Documentar Python como requisito de esa prueba si se elige. Otra opción es incorporar un lector JSON versionado con su licencia. No escribir un analizador improvisado para datos arbitrarios. No pasar las claves expected_* al código que calcula los resultados.

### Reglas exactas de la prueba

- Empezar en el paso 0 con las tres banderas en falso. Procesar los pasos 1 a 1.200 inclusive. Mantener el orden del archivo para acciones del mismo paso. El índice next_input empieza en cero y apunta a la primera acción sin consumir.
- La acción open sin llave emite locked. Con llave abre la puerta y emite door_opened. La llave se conserva. Repetir open con la puerta abierta no produce evento.
- take_key adquiere la llave y emite key_taken solo la primera vez. ignite requiere la puerta abierta y emite light_on una sola vez. Una petición anticipada de encendido no cambia el estado ni emite evento.
- Al terminar el paso 600 guardar versión del esquema, identificador del escenario, paso, índice de entrada y banderas. Usar valores explícitos en orden definido. No persistir direcciones, objetos de GPU ni datos de presentación.
- Restaurar en una instancia nueva y continuar por el paso 601. No volver a emitir eventos anteriores. Un fallo de carga debe dejar intacto el mundo activo.
- Los resultados esperados del JSON contienen la parte lógica del guardado. Validar por separado la envoltura que incluye versión e identificador. Comparar campos y lista de eventos en orden, sin depender del orden de propiedades JSON.

| Punto de control | Resultado esperado |
|---|---|
| Paso 1 | Un intento bloqueado. Ninguna bandera activa |
| Paso 60 | Primero obtiene la llave y después abre la puerta en el mismo paso |
| Paso 600 | Llave y puerta activas, luz apagada, cuatro entradas consumidas |
| Paso 601 | Un solo evento de encendido |
| Paso 1.200 | Tres banderas activas, seis entradas consumidas y cuatro eventos totales |

### Comandos previstos después de implementar

```sh
cmake --version
cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug
cmake --build build --config Debug
ctest --test-dir build -C Debug --output-on-failure
cmake -S . -B build-release -DCMAKE_BUILD_TYPE=Release
cmake --build build-release --config Release
ctest --test-dir build-release -C Release --output-on-failure
```

Son instrucciones objetivo. No se han ejecutado para el motor y no funcionarán hasta añadir CMakeLists.txt. Comprobar que CTest descubra pruebas y que el número ejecutado sea mayor que cero en ambas configuraciones. No usar exclusivamente assert de C++ para validar Release porque puede estar deshabilitado.

### Criterios de aceptación

- [ ] El núcleo compila sin bibliotecas gráficas, ventanas, acceso a internet durante la ejecución ni contenido del Vado.
- [ ] Dos ejecuciones completas producen el mismo estado y los cuatro eventos del caso. El registro continuo coincide con la concatenación de eventos antes y después de restaurar.
- [ ] Invertir el orden de las dos acciones del paso 60 en un caso separado cambia el resultado intermedio. La puerta queda cerrada en el paso 60 y se abre en el 61. Esto detecta soluciones con resultados fijos.
- [ ] El mismo flujo de 1.200 pasos, agrupado en lotes de 1, 2, 5 y 10 pasos por llamada, conserva resultados. No leer la hora de pared dentro de las reglas.
- [ ] Rechazar guardado truncado, versión desconocida, cursor fuera de rango, escenario incompatible y luz encendida con puerta cerrada. Mantener el estado previo ante cada fallo.
- [ ] Registrar entorno, compilador, versiones, comandos, recuento de pruebas y errores reales en docs/validacion/M0.1.md. Actualizar el estado del README y de esta guía.

## 3. Qué sigue si M0.1 pasa

**M0.2.** Construir un adaptador de ventana y otro de GPU en PC. Medir primero el coste de presentar una pantalla vacía. Añadir triángulo, textura y cubo con prueba de profundidad. Probar dos cámaras, cambio de tamaño, minimizar, restaurar y cierre. Ejecutar la simulación sin GPU en paralelo como referencia de comportamiento. Documentar qué adaptador y dispositivo se usaron.

**M0.3.** Repetir en Android físico con toque, pérdida de foco y reanudación. No atribuir al móvil los resultados del escritorio. Mantener la interfaz independiente de los botones propios de un solo mando.

**Fuera de M0.1.** Editor visual completo, Lua, red, tiendas, modelos animados, miles de entidades, migración masiva del juego y acuerdos de consolas. No son prerrequisitos para probar el reloj y el guardado.

## 4. Registro de cierre para cada sesión

Copiar este cuadro al informe del hito. Conservar informes antiguos. Actualizar el enlace al último informe desde esta guía.

| Campo | Información requerida |
|---|---|
| Base y alcance | Fecha, rama, commit de partida, objetivo y cambios ajenos preexistentes |
| Cambios | Archivos afectados, decisiones, motivos y alternativas descartadas |
| Pruebas | Comandos reproducibles, versión de herramientas, resultados, fallos y pruebas omitidas |
| Medición | Equipo, escena, carga, resolución, duración, percentiles y memoria cuando correspondan |
| Compatibilidad | Destinos demostrados, simulados y pendientes por separado |
| Continuación | Primer criterio pendiente, archivos que abrir, riesgo y forma de verificarlo |

**Regla de continuidad.** Si el código, los registros y este documento difieren, registrar la discrepancia y reproducir el comportamiento antes de actualizar el estado. Un plan, una compilación, una prueba de hardware y una certificación son evidencias distintas.
