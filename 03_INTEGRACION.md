# VADO · Arquitectura de integración y proyecciones

**Corte del 19 de diciembre de 2026.** Decisión propuesta para la siguiente iteración. Leer junto con [arquitectura nativa](01_Arquitectura_y_plataformas.md), [mundo y agentes](02_VADO.md) y [continuidad](CONTINUIDAD.md). El primer objetivo es construir sobre una ruta del mundo grande, recargar la partida y verificar que el reparto y la navegación sigan siendo válidos.

## 1. Qué se puede ejecutar hoy

| Línea | Evidencia disponible | Frontera actual |
|---|---|---|
| Núcleo nativo | Diseño C++20, caso [faro M0](faro_m0.json), experimentos memoria.cpp y comparar.py | Mantener los hitos M0.1, M0.2 y M0.3. La prueba web no acredita el motor ni el rendimiento de Android. |
| [Construcción](https://github.com/blaspinto5/vado-construccion/blob/main/ESPECIFICACION.md) | Transacciones de celdas, regiones 16³, diferencias BUILD 1 1 y pruebas | Suelo plano, materiales discretos, giros de 90°. No ejecuta la simulación del atlas. |
| Laboratorio WebGL | [Editor](index.html) y [atlas](mundo.html) de la revisión web 75819151048ed15381f6168452b527485ad6e297 | Cada página genera un espacio distinto. Una semilla igual no permite intercambiar posiciones entre ellas. |
| [Juego de estrategia](https://github.com/blaspinto5/los-sellos-del-vado/blob/main/ALDEAS-Y-PROYECCIONES.md) | Cliente Canvas 2D independiente y diseño de convoy | Mantener la referencia 0.4.8 y sus partidas. El correo 3D es un experimento separado. |
| Roblox | Estudio de adaptación a Luau | No hay experiencia publicada ni mediciones en Studio. Requiere una implementación específica. |

### Reproducir el laboratorio

Desde la raíz, ejecutar `python3 -m http.server 8080 --bind 127.0.0.1`. Abrir [correo 997](http://127.0.0.1:8080/mundo.html?s=997&play=1), [vista aérea](http://127.0.0.1:8080/mundo.html?s=997) o [obra 511373](http://127.0.0.1:8080/index.html?s=511373&build=1). Requiere WebGL. El servidor local solo entrega archivos. El navegador genera la geometría y simula el recorrido. Mantener el mismo origen para recuperar localStorage.

El atlas mide 640 × 640 m. Una cuadrícula de 257 × 257 alturas con paso de 2,5 m representa una superficie por X,Z. Muestrea relieve y agua, selecciona plazas, calcula rutas de coste mínimo entre poblados sucesivos, conecta ambas orillas con puentes rectos, reduce desniveles y reserva espacio para las casas. Cada acceso busca la calle más próxima. Los personajes y el minimapa consultan los mismos recorridos. El planificador actual explora una cuadrícula mediante una cola de prioridad. La solución depende de los pesos de pendiente, cruce y reutilización.

El editor trabaja con módulos de 3,2 m, giro libre en pasos de 15°, encaje lateral y techo sostenido por dos bordes. Los cambios de altura emplean una rejilla de 0,5 m y un pincel de 1,6 m. Los edificios especiales se protegen. Retirar una pared puede retirar el techo de forma discreta. No hay fractura física, túneles ni obreros autónomos.

## 2. Diseño de destino

```mermaid
flowchart TD
    A[Semilla y versiones] --> B[Relieve y agua]
    B --> C[Plazas, red y parcelas]
    C --> D[Estado regional]
    E[Órdenes de jugador y NPC] --> F[Validación y reservas]
    F --> D
    D --> G[Diario y partidas]
    D --> H[Colisión y navegación]
    D --> I[Mallas y niveles de detalle]
    H --> J[Planificación de agentes]
    J --> E
```

| Responsable propuesto | Entrada y salida | Invariante |
|---|---|---|
| engine/world | Recibe WorldSpec, produce regiones base y aplica operaciones por tick | Una única autoridad por partida. Las mallas se pueden descartar. |
| engine/assets | Resuelve id, revisión y variante local | Ausencia de un modelo usa sustituto visual sin alterar la huella lógica. |
| Navegación | Publica nodos, aristas, gálibo, pendiente y revisión | Los agentes solo consumen rutas de una revisión compatible con su perfil. |
| Construcción | Concierta reservas, huella, fase, apoyos, recursos y terreno | Jugador, generador y NPC validan los mismos planos. |
| engine/render | Lee instantáneas, prepara mallas y dibuja según cámara | Ningún cambio de distancia altera cosechas, inventarios o bajas. |
| games | Define correo, razas, economía, leva, victoria y facciones | Las reglas dependen de interfaces del mundo. El núcleo no importa datos de campaña. |

### Orden de generación y determinismo

1. Identificar una partida por mundo, semilla, versión del generador, catálogo y reglas. Derivar secuencias aleatorias independientes por sistema y región. Hoy el prototipo usa una secuencia compartida. Añadir una muestra cosmética podría desplazar decisiones posteriores.
2. Resolver primero cuencas y rutas regionales. El propietario de una arista fronteriza es la región de menor clave ordenada. Ambas regiones leen el mismo punto de paso y altura. Los bordes necesitan muestras vecinas.
3. Reservar corredor, accesos y franja de evacuación antes de asignar parcelas. Validar desde cada puerta hasta la plaza con perfiles de peatón, carro y formación. Si una parcela no tiene acceso, descartarla y registrar la causa.
4. Superponer diferencias confirmadas. Al cargar una versión anterior, migrar con copia de respaldo o conservar su generador. Un fallo de catálogo no autoriza regenerar y sobrescribir la partida.
5. Ejecutar simulación con paso fijo de referencia de 60 Hz. Para cotejar un escenario de 20 Hz tomar una muestra cada tres pasos. Ordenar empates por prioridad, actor y secuencia. Comparar decisiones e inventario en instantes equivalentes.

**Portabilidad.** Para reproducir decisiones entre JavaScript, C++ y Luau, especificar aritmética entera, redondeo, orden de vecinos y vectores de prueba para coordenadas negativas. Usar enteros en milímetros para anclajes. No exigir identidad binaria entre resultados trigonométricos o GPU diferentes. Confrontar el grafo, las posiciones cuantizadas y el inventario lógico antes de comparar capturas.

## 3. Integración vertical propuesta

Ejemplo de una orden futura. No se puede importar directamente al editor actual.

```json
{
  "schema": 2,
  "worldId": "atlas-997-a",
  "generator": "atlas-1",
  "seed": 997,
  "catalog": "austral-1",
  "tick": 2400,
  "opId": "p07-0021",
  "actor": "p07",
  "action": "place",
  "prefab": "wood.foundation.3200",
  "anchorMm": [12600, 3200, -6400],
  "yawSteps15": 2,
  "expected": [{"region": [0, -1], "revision": 17}]
}
```

La muestra ilustra el formato. El validador debe calcular todas las regiones tocadas y rechazar precondiciones incompletas. La posición de ejemplo no garantiza un solar libre. La clave de idempotencia es (worldId, opId). Repetición idéntica devuelve el recibo previo. Reutilizar la clave con datos distintos devuelve conflicto.

**Flujo.** Validar permisos, alcance, saldo, revisión, superposición, estabilidad y rutas de salida. Preparar cambios. Confirmar recursos, mundo y recibo en un solo paso lógico. Emitir regiones modificadas y aristas afectadas. Descartar mallas calculadas contra revisiones obsoletas. Una demolición voluntaria del último puente ocupado requiere evacuación. En una rotura forzada, cancelar el tránsito y conservar los encargos pendientes.

**Terreno.** Usar relieve superficial para grandes distancias. Para perforaciones, evaluar páginas de densidad volumétrica dispersas cerca de cortes y cavernas. Probar extracción de isosuperficies con normales compartidas. Mantener una transición común de borde para colisión, geometría y navegación. Los cilindros de paso deben considerar altura y radio por individuo. Comparar el coste con el pincel superficial antes de adoptar volumen generalizado.

**Obra.** Estados propuestos: plano, reserva, nivelación, cimentación, estructura, cubierta y habilitación. Separar trabajo de materiales instalados. Cada recepción consume una reserva solo una vez. La restauración compone de nuevo las capas posteriores al retirar la intervención de la obra. Si subsiste un camino posterior, debe sobrevivir.

**Agentes.** Un hecho compartido identifica el puente y su revisión. Cada agente conserva referencias acotadas con origen, confianza y caducidad. Los compromisos de carga y propiedad son persistentes. Un trabajador lejano puede avanzar entre hitos del grafo si conserva recibos y tiempos. Al volver a detalle, reclamar primero una posición válida y retirar la representación agregada en el mismo paso. Medir la planificación bajo congestión y con cortes de vía.

### Persistencia y recuperación

| Actual | Riesgo | Migración propuesta |
|---|---|---|
| `vado:obra1:<semilla>` almacena módulos, diferencias de altura y vegetación retirada | Índices de árboles dependientes del orden de generación | Congelar la versión anterior y remapear por identificador estable de región y objeto. |
| `vado:posta:1:<semilla>` almacena entregas completadas | El índice pierde sentido si cambia el orden de plazas | Guardar identificadores de encargo y destino. Conservar último punto seguro. |
| BUILD 1 1 almacena diferencias de bloque | Carece de planos, agentes y economía | Mantener lector propio. Exigir conversión explícita y pruebas antes de combinar formatos. |

Para uso local, evaluar instantáneas y diario de operaciones. Escribir nueva instantánea, verificar integridad y actualizar el puntero vigente. Conservar la anterior hasta la siguiente carga correcta. Truncar solamente el prefijo confirmado. Ante cuota agotada mostrar guardado temporal y ofrecer exportación. La demo de correo hoy puede perder progreso si el almacenamiento falla.

## 4. Capacidad y presupuesto

Datos de control del 19 de diciembre. Node 24.24.0 con DOM y WebGL simulados. La geometría se generó en CPU. Los tiempos de simulación no miden GPU ni autonomía.

| Semilla | Plazas | Casas | Puentes | Árboles | Vértices estáticos | Entregas |
|---:|---:|---:|---:|---:|---:|---:|
| 997 | 5 | 39 | 3 | 4 023 | 768 402 | 4 |
| 511373 | 6 | 45 | 5 | 3 817 | 777 000 | 5 |
| 7826 | 6 | 48 | 5 | 4 188 | 804 552 | 5 |
| 983765 | 6 | 41 | 5 | 1 401 | 637 671 | 5 |

Muestreo de 84 semillas, las cuatro de la tabla y 12007 × i para i de 0 a 79. Se recorrió la línea central de cada ruta entre plazas a intervalos de hasta 0,5 m. Cero muestras con suelo transitable inferior a 0,05 m, salto vertical mayor a 0,56 m entre muestras o centro dentro del radio de un obstáculo registrado. El recorrido guiado, su recarga y reinicio se simularon en las cuatro semillas de control. No cubre toda la anchura, cada acceso particular, eventos táctiles reales ni todas las semillas posibles.

- El búfer de construcción reserva 1 610 000 vértices × 6 float32 = 38 640 000 bytes (36,85 MiB). La carga estática de 997 ocupa 18 441 648 bytes (17,59 MiB). Excluir del total estimado el resto de estructuras sería un error. Medir RAM de proceso y GPU por separado.
- Para 1 km² a 2,5 m se requieren 401² muestras frente a 257². Solo el terreno completo sin índices pasaría de 393 216 a 960 000 vértices, antes de agua y objetos. Un escalado proporcional por superficie de la escena 997 rondaría 1,88 millones y superaría la reserva. Es una hipótesis de densidad constante.
- Una celda de 0,25 m en una extensión de 1 000 × 128 × 1 000 m demanda 8 192 000 000 celdas, unos 7,63 GiB a un byte por celda. Probar datos dispersos, mallas por región, índices compartidos e instancias para árboles y piezas.
- Evaluar sectores de 64 m para carga de superficie y páginas volumétricas de 16³ o 32³ para ediciones. Son escalas distintas. Precargar alrededor del jugador y a lo largo de su ruta. Suspender construcción de sectores periféricos si se agota el presupuesto de cuadro.

**Criterios candidatos.** En móvil físico, p95 de cuadro ≤33,3 ms y p99 ≤50 ms durante 15 minutos. En PC, p95 ≤16,7 ms. Medir generación fría y recarga por separado, cola de mallas, latencia de edición, RAM pico y temperatura. Repetir tres veces por dispositivo indicando modelo, sistema, resolución, semilla y revisión. Comparar 10, 50, 100 y 200 NPC con percepción y búsqueda de ruta reales. Un microensayo de memoria no pronostica FPS.

## 5. Adaptación opcional a Roblox

Una implementación Luau reutilizaría reglas, planos y casos de control. Roblox gestiona el servidor de la experiencia y requiere conectividad. Mantener la línea nativa para el requisito de alojamiento local. Evaluar la adaptación únicamente después de validar una aldea y una modificación persistente.

| Componente | Diseño propuesto en Roblox |
|---|---|
| Servidor | Generar el grafo y validar distancia, identidad, inventario, límites de frecuencia y versión antes de aceptar órdenes. Replicar recibos y cambios por interés. |
| Cliente | Vista previa local, cámara táctil, efectos y vegetación decorativa. Prever desaparición y reaparición de instancias por streaming. |
| Mundo | Probar Terrain para relieve y piezas reutilizables para viviendas. Calibrar metros y studs con puerta, escalera y pendiente. Medir el detalle mínimo editable. |
| Datos | DataStoreService por mundo y regiones. Agrupar cambios, reintentar con espera y evitar dos escritores simultáneos. Las claves separadas requieren reconciliación tras fallo parcial. |

Ensayo inicial con 1, 4, 8 y 16 clientes y 10 a 100 agentes. Registrar CPU del servidor, tráfico por jugador, solicitudes de almacenamiento y latencia hasta ver una edición confirmada. Rechazar una acción duplicada o fuera de alcance y comprobar recuperación tras desconexión.

Fuentes oficiales para revisar al adoptar la plataforma: [cliente y servidor](https://create.roblox.com/docs/projects/client-server), [Terrain](https://create.roblox.com/docs/reference/engine/classes/Terrain), [persistencia](https://create.roblox.com/docs/cloud-services/data-stores) y [condiciones de publicación](https://en.help.roblox.com/hc/en-us/articles/203313890-How-to-Publish-Games-on-Roblox). Revisar elegibilidad, público y cuotas en Creator Hub antes de presupuestar.

## 6. Proyección de trabajo

Escenarios acumulados independientes para una adaptación en Luau. Hipótesis de una persona a 20 horas semanales efectivas y tarifa ilustrativa de 15 000 CLP/h. No sumar las filas. No son cotizaciones ni plazos comprometidos.

| Alcance acumulado | Horas | Semanas | Trabajo valorizado en CLP | Condición de salida |
|---|---:|---:|---:|---|
| Prototipo | 100–200 | 5–10 | 1,5–3 millones | Una aldea, una ruta, obra y recarga con el mismo saldo. |
| Alfa | 400–800 | 20–40 | 6–12 millones | Prueba de concurrencia, recuperación y telemetría móvil. |
| Versión avanzada | 1 500–3 000 | 75–150 | 22,5–45 millones | Persistencia regional, progresión, NPC, contenido, QA y operación. |

Desglose del prototipo en horas: terreno y datos 24–48, caminos y poblado 20–40, construcción y persistencia 32–64, interfaz y validación 24–48. Reestimar después de completar una ruta y medir retrabajo. Desarrollar con equipo propio puede evitar desembolsos iniciales de terceros. Arte, difusión, publicación y mantenimiento se presupuestan por separado. No se proyectan ingresos sin datos de retención y conversión.

**Orden recomendado para el proyecto actual.** Primero congelar estas semillas y separar simulación de presentación. Después integrar una obra en el atlas y probar guardado, destrucción y desvío. A continuación medir una región descargable y los trabajadores. Solo ampliar a 1 km² o iniciar la adaptación completa si se cumplen los presupuestos. Cada fase debe dejar un caso reproducible y una ruta de reversión.
