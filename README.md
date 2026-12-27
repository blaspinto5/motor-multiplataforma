# Motor multiplataforma

## Qué laboratorio abrir

| Objetivo | Archivo local | Qué comprobar |
|---|---|---|
| Probar controles y armas | [VADO V6](VADO-V6-Local.html) | En Duelo, alterna espada y estoque. Comprueba ataque, cobertura y esquiva antes de pasar a Batalla del Paso. |
| Observar una caída en cadena | [Impacto](VADO-Impacto.html) | Sigue al primer soldado golpeado y al que recibe el impacto secundario. Anota si ambos se recuperan. |
| Comparar el paisaje | [Cordillera](cordillera.html) | Conserva la misma cámara y resolución al comparar dos ejecuciones. |

Descarga los HTML antes de abrirlos. Para registrar una prueba incluye la revisión, el navegador, el dispositivo y el resultado esperado y observado. Separa el tiempo de preparación en CPU de la duración del cuadro en el navegador. El [ensayo de Impacto](verificar-impacto.cjs) simula WebGL y deja pendiente la medición de GPU en hardware real. Consulta los [límites del ensayo](IMPACTO.md).

**VADO V6 · [Descargar el launcher local](https://github.com/blaspinto5/motor-multiplataforma/raw/refs/heads/main/VADO-V6-Local.html)** · [Ver el archivo](VADO-V6-Local.html)

Guarda el HTML y ábrelo en Chrome o Edge. Elige Duelo, Batalla del Paso o Campo 3D. Funciona sin conexión y sin servidor local. Las vistas 3D requieren WebGL 2.

En Duelo, pulsa Azul o Rojo para elegir espada o estoque. Usa las flechas para moverte, J y K para atacar, B para cubrirte y Q para esquivar. En Batalla del Paso, elige el arma de cada bando antes de iniciar.

**Impacto · [Descargar la batalla para Chrome](https://github.com/blaspinto5/motor-multiplataforma/raw/refs/heads/main/VADO-Impacto.html)** · [Manual técnico y límites](IMPACTO.md) · [Regresión y medición](verificar-impacto.cjs)

Laboratorio WebGL 2 con derribos en cadena, recuperación y caché de mallas. La prueba de CPU con 72 soldados se describe en el manual. Queda pendiente medir GPU y arranque en dispositivos reales.

**Cordillera · Versión de comparación** · [Descargar para Chrome](https://github.com/blaspinto5/motor-multiplataforma/raw/refs/heads/main/cordillera.html) · [Manual y paisajes chilenos](CORDILLERA.md) · [Pruebas](verificar-cordillera.cjs)

Abre el HTML descargado con WebGL 2. Elige la obra del puente en La Araucanía o la Batalla del Paso con 72 soldados iniciales y 24 refuerzos. Pulsa M para revisar los controles.

**Azahar HD · 20 de diciembre de 2026** · [Manual técnico y controles](04_AZAHAR_HD.md) · [Demo local](azahar.html) · [Regresión en Node](verificar-azahar.cjs)

Para probar el patio en tercera persona, descarga `azahar.html` y ábrelo con WebGL 2. Ejecuta `node verificar-azahar.cjs` para validar cinco semillas, puertas, combate y perfiles con el navegador simulado. El editor y el atlas anteriores conservan sus propias pruebas.

[Arquitectura de integración y proyecciones](03_INTEGRACION.md) · [Editor](index.html) · [Atlas jugable](mundo.html) · [Pruebas](verificar-vado.cjs)

Ejecuta `node verificar-vado.cjs` con Node 24 desde la raíz para comprobar 84 semillas y cuatro escenarios de correo y construcción. La prueba usa un navegador simulado. El laboratorio WebGL sigue separado del núcleo nativo.

**Diseño técnico · revisión 2 · 18 de diciembre de 2026**  
**Estado del motor** — núcleo en diseño. Ya hay un prototipo independiente y dos experimentos locales. Falta integrar el motor y validar las plataformas. El siguiente trabajo es **M0.1**, una simulación sin ventana.

[Mundo voxel, construcción progresiva y NPC](02_VADO.md) · [Prototipo de construcción en C++20](https://github.com/blaspinto5/vado-construccion/tree/b8de7dd) · [Escenario del convoy y la aldea](https://github.com/blaspinto5/los-sellos-del-vado/blob/main/CONVOY-Y-ALDEA.md)

[Continuar con otra IA](CONTINUIDAD.md) · [Caso de prueba del faro](faro_m0.json) · [Plataformas y fuentes](01_Arquitectura_y_plataformas.md)

Queremos crear juegos gratuitos para el jugador en PC, teléfonos y, cuando tengamos acceso, consolas. Una misma base debe servir para explorar una isla, contar una historia o simular cientos de personajes. La primera prueba de independencia será ejecutar dos juegos distintos sin cambiar el núcleo.

> Para retomar el trabajo, abrir [CONTINUIDAD.md](CONTINUIDAD.md), comprobar el estado real del repositorio y empezar por el primer criterio pendiente. Esta revisión describe capacidades previstas. Ninguna cifra de rendimiento del juego anterior acredita rendimiento del nuevo motor.

## Qué queremos poder crear

**El Faro** será una escena corta de exploración. El jugador llega a una isla, recoge una llave y abre una puerta. Al encender la luz, una cámara muestra un barco entre la niebla. La música incorpora una segunda capa y la tela de una bandera responde al viento. Si el jugador salta la secuencia o el teléfono suspende la aplicación, la luz debe seguir encendida al volver.

**El convoy** será una prueba de estrategia basada en [Los Sellos del Vado 0.4.8](https://github.com/blaspinto5/los-sellos-del-vado/tree/f747d1dae3700ef56ae66516ea4ef5421115840c). El juego anterior usa JavaScript, Canvas 2D y Web Audio. De él conservaremos escenarios, datos de balance y criterios de regresión. El código de marcha, moral y combate pertenecerá al proyecto de estrategia. Una escena del faro debe poder arrancar aunque falte el proyecto del convoy.

## 1. Qué parte construiremos nosotros

El motor propio definirá el mundo, el reloj, el sistema de componentes, las interfaces de dibujo, la gestión de recursos, la animación, los eventos y las herramientas de autoría. Usaremos bibliotecas para acceder al hardware y compilar formatos. La primera decisión que debe poder revertirse es la elección del proveedor gráfico.

```mermaid
flowchart TD
  G["Juego y datos de escena"] --> W["Mundo y reloj fijo"]
  I["Entrada por acciones"] --> W
  W --> S["Estado visible y eventos"]
  W --> P["Guardado y repetición"]
  S --> R["Dibujo 2D y 3D"]
  S --> A["Animación y audio"]
  A --> R
  R --> H["Adaptadores de plataforma"]
  A --> H
```

Las flechas representan datos. El núcleo debe compilarse sin importar cabeceras de SDL, GPU, tiendas, editores ni juegos concretos. La aplicación ensambla las implementaciones necesarias. La primera versión será de un solo hilo para facilitar la reproducción de errores. Se introducirán tareas paralelas cuando exista una medición que las justifique.

| Componente previsto | Responsabilidad | Contrato mínimo |
|---|---|---|
| `engine/core` | Tiempo, identificadores, errores y registros | Una entrada por paso y orden de ejecución definido |
| `engine/world` | Entidades, componentes, jerarquía y eventos | Las entidades se referencian por identificador con generación. Las altas y bajas se aplican al final del paso |
| `engine/render` | Cámaras, visibilidad, materiales y lista de dibujo | Lee una instantánea inmutable. Ignora misiones y reglas de combate |
| `engine/gpu` | Recursos, comandos, sincronización y presentación | El juego usa identificadores opacos. La implementación conoce los objetos nativos |
| `engine/animation` | Esqueleto, clips, mezcla, poses y señales | Una pose por instancia visible y eventos visuales identificables |
| `engine/audio` | Música, ambiente, efectos y espacialización | Un evento sonoro se consume una vez, incluso a distintas tasas de cuadros |
| `engine/assets` | Catálogo, caché, carga por zona y versiones | Identificador estable, tipo, dependencias y alternativa si falta el recurso |
| `platform` | Pantalla, táctil, teclado, mando, pausa y almacenamiento | Comunica capacidades y acciones al juego mediante interfaces |
| `games` | Reglas, contenido, misiones y decisiones de cada género | Puede cambiarse el proyecto sin recompilar el núcleo cuando solo cambian datos |
| `tools` | Importación, validación, empaquetado e inspección | Un juego instalado debe arrancar sin el editor |

Estas rutas son el árbol previsto. Crear cada carpeta cuando tenga código o datos útiles.

## 2. Tecnologías candidatas y decisiones abiertas

| Área | Punto de partida | Cuándo reconsiderarlo |
|---|---|---|
| Núcleo y compilación | C++20, CMake, CTest | Si un compilador objetivo obliga a acotar funciones del lenguaje |
| Ventana, dispositivos y sonido | SDL3 detrás de interfaces propias | Si faltan capacidades en un dispositivo aprobado |
| Gráficos | SDL_GPU, Direct3D 12, Vulkan y Metal según disponibilidad | Si el perfil mínimo excluye demasiados teléfonos, medir otra ruta de dibujo antes de prometer compatibilidad |
| Sombreadores | HLSL y compilación previa con SDL_shadercross como candidato | Comparar los formatos, precisión y resultados de cada destino |
| Contenido | Blender, glTF/GLB, KTX2, escenas y manifiestos JSON versionados | Ajustar el formato empaquetado según memoria, tiempos de carga y compresión |
| Lógica propia | Sistemas C++ y eventos declarativos. Lua integrado en evaluación | Añadir scripting tras validar su coste, depuración y restricciones de cada plataforma |
| Organización del mundo | Entidades y componentes con almacenamiento contiguo para datos frecuentes | Elegir una biblioteca ECS o implementación propia después de medir |
| Distribución | Ejecutables y paquetes nativos. Steam como integración opcional | Validar web y consolas por separado |

M0.1 solo necesita un compilador C++20, CMake y CTest. Los demás nombres son candidatos, no dependencias instaladas. Registrar toda dependencia incorporada con versión, origen, licencia y razón de uso. No se ha elegido licencia de distribución del motor. Que un juego sea gratuito para el público no determina la licencia de su código.

## 3. De una acción a un cuadro

1. La plataforma convierte toque, botón o tecla en una acción lógica. La cola conserva paso, jugador y orden. La interfaz consume primero los toques sobre sus controles.
2. El reloj acumula tiempo real. El mundo avanza en pasos fijos propuestos de 1/60 s. En pruebas se avanza por índice de paso, sin consultar el reloj del equipo. Al reanudar, reiniciar el acumulador para evitar simular todo el tiempo en segundo plano.
3. La lógica valida condiciones y genera cambios y eventos. Simular movimiento y colisiones, aplicar cambios diferidos y publicar el nuevo estado. Una animación omitida no debe cancelar una misión completada.
4. La presentación interpola las dos últimas transformaciones con la fracción de paso restante. Si una entidad aparece o se teletransporta, usar la transformación actual en ambos extremos. La cámara y el sonido leen el mismo instante de presentación.
5. El renderizador filtra lo visible, escoge el nivel de detalle, prepara lotes y envía comandos. El motor conserva métricas separadas de CPU y GPU.

La simulación anterior del Vado avanza a 20 Hz. Para una primera comparación del convoy, ejecutar sus reglas cada tercer paso de 60 Hz y mantener sus temporizadores expresados en segundos. Comparar las diferencias antes de refinar la frecuencia. El determinismo entre CPU distintas requiere pruebas propias.

## 4. Diseño del motor gráfico

### Espacio y cámaras

Usar metros, segundos, radianes y un sistema de mano derecha con Y hacia arriba. La cámara local mira hacia −Z. Cada transformación local contiene traslación, rotación por cuaternión y escala. Calcular la mundial en orden padre antes que hijo. Rechazar ciclos y recalcular solo las ramas modificadas. Para el mapa cenital se proyecta el suelo sobre XZ. El factor entre unidades del Vado y metros queda pendiente de calibrar.

Una cámara ortográfica permitirá dibujar sprites y mallas en la misma escena. Una cámara de perspectiva admitirá exploración y cinemáticas. La selección reconstruirá un rayo a partir de la cámara activa y del punto de pantalla, respetando el área útil del teléfono. Probar la selección del mismo objeto desde ambas cámaras y con distintas relaciones de aspecto.

### Contrato entre mundo y dibujo

```text
RenderSnapshot = tick + cameras + instances + lights + ui
Instance       = entityId + previousPose + currentPose + bounds
                 + meshOrSpriteId + materialId + poseId + visibilityMask
FrameStats     = cpuSimMs + cpuRenderMs + gpuMs + drawCalls
                 + visibleInstances + triangles + residentBytes
```

Las instancias apuntan a recursos por identificador. El proveedor gráfico controla su memoria y pospone la destrucción hasta que la GPU termine de utilizarlos. Un recurso que se está cargando puede mostrar una malla de sustitución. Al perder la superficie de la ventana, conservar el mundo y reconstruir los recursos gráficos necesarios.

### Orden de dibujo previsto

| Etapa | Trabajo | Cómo comprobarlo |
|---|---|---|
| Preparación | Descartar lo que queda fuera de cámara, elegir detalle por tamaño proyectado y agrupar por material y malla | Mostrar cajas y recuentos. Aplicar histéresis para evitar cambios continuos de detalle |
| Sombras | Empezar con una luz direccional y sombras opcionales de alcance acotado | Apagarlas sin alterar colisiones ni interacción |
| Opacos | Profundidad, materiales sencillos e iluminación directa. Usar instancias para objetos repetidos | Comparar el número de llamadas con 1, 100 y 1.000 copias de una malla |
| Transparencia | Ordenar de atrás hacia delante, limitar partículas y medir el coste de superposición | Revisar humo delante y detrás de la puerta |
| Salida | Ajustar exposición, convertir el color de salida y dibujar interfaz a resolución legible | Comparar capturas en móvil y escritorio. La reducción de resolución del mundo no debe degradar el texto |

Primera prueba gráfica mínima: fondo, triángulo, cuadrilátero con textura, cubo con profundidad y dos cámaras. Solo después incorporar modelos, iluminación y efectos. Una prueba de referencia debe cubrir cambio de tamaño, suspensión y cierre sin recursos pendientes.

## 5. Animación, sonido y creación de contenido

La primera secuencia combina reposo, marcha e interacción. Mezclar poses con tiempos de transición y sincronizar pasos con marcas del clip. Para una puerta, el mundo decide si se desbloquea y el animador decide cómo se ve. Asociar cada evento a un paso y un número de secuencia para evitar que un sonido se repita cuando el dibujo corre más rápido que la simulación.

- **Personajes.** Empezar con animación esquelética y una sola autoridad de desplazamiento. Para locomoción normal manda el controlador. Una acción que use desplazamiento del clip pasa su movimiento por colisiones. Añadir mezcla de torso, mirada y ajuste de pies después.
- **Cinemáticas.** Una línea de tiempo coordina cámaras, audio, subtítulos y efectos. Saltar al final aplica los estados persistentes pendientes una vez y descarta sonidos transitorios ya vencidos. Incluir opciones para reducir sacudidas y destellos.
- **Audio.** Separar música, voces, ambiente y efectos. Limitar voces simultáneas y priorizar distancia e importancia. Los cambios de música se sincronizan con el compás cuando la escena lo permite.
- **Autoría.** Importar recursos, validar esqueletos y referencias, generar variantes por calidad y empaquetar por zona. Conservar identificadores estables al renombrar rutas. Cargar recursos de forma gradual y liberar una zona cuando no queden usuarios.
- **Herramientas.** Construir primero un validador de escenas y un inspector de entidades. La prueba de productividad será crear una segunda misión modificando datos sin editar el motor.

## 6. Multiplataforma y precio de lanzamiento

El precio objetivo para el jugador es cero. Separar costes de publicación, dispositivos, pruebas, licencias de contenido y mantenimiento. Las condiciones de las tiendas pueden cambiar. Consultar las [fuentes oficiales y tarifas de referencia](01_Arquitectura_y_plataformas.md) antes de asumir gastos.

| Destino | Condición para considerarlo probado | Estado |
|---|---|---|
| Windows y Linux | Compilación limpia, entrada, guardado y prueba de una escena en cada sistema | Pendiente |
| Android | APK ejecutada en un teléfono ARM64 real, control táctil, pausa, rotación o bloqueo de orientación y prueba térmica | Pendiente |
| Steam y Steam Deck | Paquete de escritorio, mando completo, interfaz legible y reanudación en Deck real | Pendiente |
| iPhone, iPad y macOS | Compilación, firma y pruebas Apple independientes de Android | Pendiente |
| Nintendo Switch y Switch 2 | Verificar acceso para cada modelo, SDK autorizado, hardware, adaptación y revisión | Sin acceso verificado |
| Xbox | Incorporación al programa, herramientas autorizadas, ciclo de usuario y certificación | Sin acceso verificado |
| Web y otras consolas | Evaluar compatibilidad, memoria y herramientas en una prueba separada | En estudio |

La arquitectura reserva interfaces para cada plataforma. La compatibilidad solo se anunciará al verificar una compilación real. Mantener SDK restringidos y material confidencial fuera del repositorio común.

## 7. Hoja de ruta por evidencias

| Hito | Entrega observable | Criterio de salida |
|---|---|---|
| **M0.1** | Mundo y reloj sin pantalla | Repetición exacta de 1.200 pasos, guardado y reanudación según [contrato](CONTINUIDAD.md) |
| M0.2 | Ventana y primer dibujo acelerado | Triángulo, textura y cubo en PC. Cierre y cambio de tamaño estables |
| M0.3 | Primera compilación Android | La misma escena responde a toque y recupera estado al reanudar en teléfono real |
| M0.4 | Escena 2D interactiva | Colisiones, audio, puerta y luz con teclado, mando y tacto |
| M0.5 | Faro tridimensional | Modelo importado, cámara, profundidad, materiales e iluminación con perfiles de calidad |
| M0.6 | Personaje y secuencia | Animación, sonido, salto de cinemática y persistencia coherentes |
| M0.7 | Herramientas de contenido | Segunda misión creada mediante datos y errores de referencias detectados al importar |
| M0.8 | Segundo género y escala | Pruebas de 60, 180 y 1.368 figuras, carga por zonas y mediciones por dispositivo |
| M0.9 | Optimización y distribución de prueba | Presupuestos medidos, controles y paquetes por destino validado |
| M1.0 | Primera versión utilizable | Proyecto de ejemplo reconstruible desde una copia limpia, manual y matriz de compatibilidad real |

**Presupuestos iniciales, todavía sin medir.** Tras calentar la escena, registrar al menos 15 minutos por perfil. Objetivos del percentil 95 del tiempo por cuadro de hasta 33,3 ms en móvil y 16,7 ms en PC. Registrar también p99, memoria máxima, pausas, llamadas de dibujo, temperatura cuando esté disponible, dispositivo, sistema, resolución, calidad, semilla y revisión. Las pruebas de simulación sin dibujo se informan por separado. Nunca trasladar el resultado de un PC a un teléfono.

## 8. Cómo retomar el desarrollo

La [guía de continuidad](CONTINUIDAD.md) contiene el encargo de implementación, los comandos previstos, los resultados esperados y el formato de cierre. Actualizar este README con evidencias cuando un hito se complete. Mantener el videojuego independiente y usar el [historial del Vado](https://github.com/blaspinto5/los-sellos-del-vado/blob/f747d1dae3700ef56ae66516ea4ef5421115840c/CAMBIOS.md) solo como referencia histórica.
