# VADO · Mundo voxel, construcción y simulación local

Revisión de diseño del 18 de diciembre de 2026. Complementa la arquitectura general, CONTINUIDAD.md y el caso faro_m0.json. VADO es el nombre de trabajo. Se mantiene M0.1 como primer hito del núcleo, M0.2 para la primera presentación en PC y M0.3 para Android físico. El módulo voxel avanza en paralelo y no acredita esos hitos.

## Qué está disponible

- [Prototipo independiente de construcción](https://github.com/blaspinto5/vado-construccion). C++20, sin GPU. Vóxeles de suelo plano con subsuelo determinista, edición por lotes, giro por cuartos de vuelta, validación de apoyo inferior y estado esperado, persistencia diferencial y notificación de regiones vecinas por cara. En Linux con GCC 14.2 se comprobaron 26 condiciones en memoria y dos más con ruta de guardado. El prototipo admite quitar un apoyo sin resolver derrumbes. No hay simulación de NPC integrada.
- Diseño para implementar y medir en este repositorio. No hay todavía renderizador voxel, motor nativo completo, integración móvil, validación térmica ni prueba de capacidad para miles de agentes.
- El juego de estrategia 0.4.8 conserva su ejecución independiente. Sus compañías, economía y reglas de victoria pertenecen al juego. El núcleo desconoce razas, edificios concretos y rangos militares.

## Decisiones de mundo y presentación

Una instalación debe poder ejecutar, construir y guardar sin cuenta, servidor propio ni red. Los paquetes locales resuelven referencias estables a mallas, materiales y sonidos. Separar el mundo lógico de la cámara y de las variantes gráficas. El alojamiento opcional por jugadores es futuro.

La escena artística de referencia es una aldea de la Patagonia con araucarias, lago, volcán, puente y trabajadores. Geometría cúbica con siluetas legibles, variaciones de color por cara, niebla de distancia, luz solar y sombras escalables. Un segundo encuadre debe permitir distinguir columnas en el puente, arqueros, patrullas, estandartes y mandos montados. Las ilustraciones conceptuales no son capturas del motor.

| Parámetro | Criterio de implementación |
|---|---|
| Espacio | Metros, Y vertical. Referencia de 0,25 m por celda de terreno. Coordenadas enteras globales y posición relativa a cámara para el dibujo |
| Regiones | El módulo usa 16³. Comparar con 32³ a igual superficie, visibilidad y número de ediciones. Versionar el tamaño y usar división hacia menos infinito para coordenadas negativas |
| Personajes | Altura humana de ejemplo de 1,75 m. Dimensiones, postura, alcance, giro, equipo y carga por perfil. Mallas de mayor detalle independientes de la cuadrícula física |
| Cuerpos y edificios | Validar puertas, techos, pasillos, escalones y puntos de uso según los habitantes previstos. Para edificios compartidos comprobar todos los perfiles admitidos |

### Generación y edición

1. Derivar cada región de semilla, versión del generador, coordenadas y capa. Calcular primero relieve continental, cordilleras y cuencas a escala regional. Compartir bordes y conexiones fluviales. El orden de carga no puede cambiar un río.
2. Combinar altura, humedad, clima y pendiente. Probar ruido fractal, crestas y deformación de dominio. Generar después recursos, parcelas, caminos, puentes, módulos de edificios y vegetación. Las bibliotecas son candidatas, sujetas a pruebas de reproducibilidad entre CPU y licencias.
3. Una estructura tiene ID estable, origen, plano versionado, rotación y volumen. Resolver conflictos por prioridades y desempate estable. Registrar todas las regiones intersectadas. Cada región materializa su parte sin duplicar cofres o trabajadores.
4. Superponer cambios al estado original. Aire explícito conserva excavaciones. Volver al valor original elimina el cambio de celda. Persistir aparte contenido de cofres, identidad de objetos, intervenciones y obra parcial. Conservar el generador anterior o migrar partidas antes de cambiarlo.
5. Dibujar caras expuestas y fusionar solo caras compatibles en orientación, material, luz y oclusión. Usar instancias para elementos repetidos. Conservar mallas por región y reconstruir las afectadas. Incluir vecinos diagonales si se muestrean esquinas. El cambio de cámara puede variar visibilidad y detalle sin mutar el mundo.
6. Comparar regiones cargadas por demanda y niveles de detalle lejanos sobre el mismo recorrido. Verificar costuras, tiempos p95 y p99, RAM, VRAM y bytes enviados por edición. No inferir FPS de la cantidad de celdas.

### Micronivelación

Previsualizar una altura candidata a partir de la mediana bajo el plano. Cuantizar de forma determinista. Probar una transición de cuatro celdas con peso 1 − smoothstep de la distancia normalizada al borde. Limitar altura de corte, relleno y volumen total. Para desniveles mayores ofrecer terrazas o apoyos. Respetar cauces, cuevas, caminos, recursos protegidos y obras vecinas. Registrar cada intervención por parcela y autor. Validar por lote antes de excavar, incluyendo la salida del trabajador. Una cancelación no puede consumir recursos de una etapa que no se ejecutó.

## Escala y comportamiento

Separar habitante lógico, simulación y representación visual. Un cambio de cámara no autoriza a crear materiales, saltar una entrega ni duplicar agentes. Para decidir la activación priorizar interacción, conflictos, compromisos y seguridad antes de la distancia. Usar umbrales distintos de entrada y salida para reducir cambios continuos.

| Grupo experimental | Habitantes | Trabajo permitido |
|---|---:|---|
| Completo | 50 | Cuerpo y carga, navegación local, interacción y reacción inmediata |
| Simplificado | 150 | Tramos de ruta, puestos y tareas con decisiones espaciadas |
| Básico | 800 | Órdenes y cambios de estado programados |
| Estadístico | 4.000 | Producción y consumo por cohorte con límites de recursos y personal |
| Total de prueba | 5.000 | Hipótesis para medir, sin garantía de simultaneidad física |

Probar inicialmente un presupuesto de CPU de 4,5 ms por cuadro para gestión de NPC, indicando plataforma y frecuencia. Registrar también coste por paso fijo. Si se supera, diferir búsquedas de baja prioridad por presupuesto de nodos, sin saltar colisiones ni modificar resultados por FPS. Empezar con 10, 50 y 200 agentes. Comparar los mismos pasos de simulación con 30, 60 y 120 FPS. Medir memoria completa, cola de rutas, tareas terminadas, espera p95, bloqueos y discrepancias de inventario.

Al transformar agentes en grupos y viceversa transferir identidad, tiempo, saldos, carga y propietario de la simulación en un paso único. Excluir de la agregación indistinta al portador de un encargo único y al personaje con historia pendiente. En una leva, retirar al habitante de su oficio civil antes de asignarlo a la compañía. Al volver, restituirlo una sola vez y resolver su tarea suspendida. Contabilizar bajas, heridos, suministros y pérdida de producción por separado. La economía militar es una hipótesis del juego de estrategia.

## Primer corte verificable

1. Mantener la prueba de El Faro sin ventana y su restauración después del paso 600. Conservar los cuatro eventos de referencia.
2. Compilar el módulo de construcción aparte. Al integrarlo fijar una revisión verificada, disponible sin red. Unificar reloj y órdenes sin introducir las reglas de la misión en el módulo.
3. Montar un almacén, un puente, dos alturas de puerta y un muro de seis troncos a caballo entre regiones. Implementar primero N01–N04, N06, N08 y N13. Repetir con cancelación y restauración.
4. Comparar activación por regiones y transferencia de trabajadores entre obra y compañía. La suma de habitantes y el registro de materiales deben coincidir antes y después de guardar.
5. Usar las siguientes especificaciones como criterios. Los programas de planificación y memoria son ensayos aislados, sin navegación voxel ni coste de presentación.


## VADO Engine · Construcción progresiva

**Requisito de diseño · Pendiente de implementación**

El jugador y los NPC pueden iniciar, abastecer, ejecutar y retomar la misma obra. La obra conserva el progreso aunque cambien los trabajadores. Los materiales, tiempos, oficios y permisos se configuran por juego.

### Experiencia propuesta

Al apuntar al plano se ven la pieza seleccionada, materiales entregados y en camino, trabajo pendiente, trabajadores asignados y motivo de bloqueo. Se puede entregar material, trabajar, asignar tareas, pausar o cancelar. El jugador puede construir solo, delegar todo o colaborar.

| Etapa | Cambio visible | Condición para avanzar |
|---|---|---|
| Plano | Silueta y estacas | Validar parcela, acceso y altura. Confirmar reserva sin excavar |
| Preparación | Recorte y relleno por sectores | Completar la micronivelación de cada apoyo |
| Cimientos | Bases de piedra o pilotes | Verificar apoyo y materiales de cada tramo |
| Estructura | Postes, vigas y paredes por sección | Exigir los apoyos de cada pieza |
| Cubierta y acabados | Tejado, puertas y objetos funcionales | Habilitar cada uso al cumplir sus requisitos |

Las dependencias son locales. Se puede levantar un muro sobre cimientos listos mientras otro trabajador termina el lado opuesto. La silueta pendiente no bloquea el paso. Las piezas instaladas actualizan colisiones, navegación y mallas de las regiones afectadas. Comprobar ocupación antes de cerrar un acceso para no encerrar trabajadores.

### Reglas de simulación

- Una obra tiene ID estable, versión de plano, posición, giro, zonas reservadas y piezas con requisitos, dependencias, materiales y trabajo acumulado en unidades enteras.
- Unificar las órdenes de jugadores y NPC. Procesarlas por paso y orden estable. Reservar cantidades y puestos de trabajo. Para cada recurso, pedidos pendientes = máximo entre cero y requerido menos instalado, acopiado y reservado en tránsito, contando cada unidad una vez.
- Si el jugador cubre una entrega en tránsito, reasignar el excedente al almacén. Si un NPC abandona la tarea, liberar su puesto y conservar la ubicación real de la carga. Revalidar reservas al reanudar.
- Instalar una pieza únicamente al cumplir sus requisitos. Validar de nuevo, consumir materiales y aplicar el cambio en una operación indivisible. Un reintento no puede duplicar piezas ni gastos.
- Guardar el avance parcial, inventarios, reservas, cargas, intervenciones topográficas y piezas instaladas. Al descargar una región, conservar la obra independientemente del renderizado. La simulación remota solo avanza con suministros y trabajo acreditados.
- Al pausar, conservar lo ejecutado. Al cancelar, detener encargos y liberar reservas. Recuperar suministros sin usar. Las piezas instaladas se demuelen por separado según las reglas del juego. La explanada permanece hasta usar Restaurar terreno, respetando apoyos y ediciones ajenas.

### Primera prueba jugable propuesta

Marcar una cabaña sobre una pendiente entre dos regiones. Un NPC prepara el terreno, otro acarrea madera y el jugador arma un muro. Para un tramo de seis troncos, entregar dos y reservar cuatro en tránsito. El jugador aporta uno más. Aceptar solo tres del envío y devolver uno. Comprobar que se instalan seis y no hay pérdida ni duplicación.

Guardar a mitad del trabajo, cargar y completar con otro NPC. Comparar piezas, materiales y terreno con una ejecución continua. Repetir cancelando, demoler lo instalado y restaurar la parcela sin alterar el camino vecino.

### Paso técnico inicial

Envolver la operación de colocación de cada pieza en una orden de obra. Mantener el plano separado de los vóxeles ya instalados. Probar primero un tramo con entregas y trabajo simulados antes de conectar navegación, animaciones y herramientas.

## VADO Engine · Construcción → Demolición → Restaurar terreno

**Requisito registrado el 18 de diciembre de 2026. Pendiente de implementación.**

El menú de demolición debe incluir una herramienta independiente llamada **Restaurar terreno**. Demoler una estructura conserva la micronivelación. El jugador decide si quiere recuperar el relieve original.

### Comportamiento propuesto

1. Seleccionar la zona y previsualizar qué tierra se retirará o repondrá, incluidos los bordes suavizados.
2. Comparar las celdas con el terreno original de la misma semilla y versión del generador. Proteger construcciones, sus apoyos y ediciones independientes. Si hay un conflicto, señalarlo antes de aplicar cambios.
3. Al confirmar, retirar solo las modificaciones topográficas seleccionadas. Actualizar las mallas y colisiones afectadas y conservar el resultado al guardar y recargar.

### Prueba de aceptación

Construir una cabaña en pendiente junto a un camino. Demolerla y verificar que la explanada siga disponible. Restaurar la parcela y comprobar que vuelve la pendiente original, que el camino queda intacto y que ambos resultados persisten al recargar.

### Dependencia técnica

Registrar el origen de los cambios de nivelación, incluido el borde de transición, y conservar su vínculo con la parcela tras demoler. Si varias obras modifican una misma celda, evitar que la restauración borre cambios ajenos.

## VADO Engine · NPC y mundo voxel
**Propuesta técnica 0.1 · 18 de diciembre de 2026 · Pendiente de implementación**

### 1. Objetivo observable

Un trabajador recibe un pedido de madera, cruza un puente y encuentra cerrada la puerta del taller. Si tiene permiso y puede maniobrar con la carga, abre y entra. Si el paso es demasiado bajo, busca otra entrega habilitada. Si pierde toda ruta, conserva la madera, despeja el paso y explica qué necesita. Al abrir un acceso compatible, retoma el encargo una sola vez.

La primera versión cubre desplazamiento terrestre, uso de objetos, recolección, transporte, construcción, demolición y restauración. Nadar, volar, trepar, combatir y conversar quedan como capacidades posteriores. El juego configura especies, oficios, prioridades, propiedad y permisos. El motor resuelve espacio, turnos, cambios y recuperación.

### 2. Reglas que nunca deben romperse

1. El mundo lógico decide qué existe, qué está ocupado y qué acción resultó válida. La cámara, la animación y el nivel de detalle visual no conceden acceso ni generan objetos.
2. Cada unidad de material tiene una ubicación física única. Una reserva limita su uso y no aumenta el inventario. Al instalarla se registra su destino. Toda pérdida o transformación requiere una causa explícita.
3. Jugadores y NPC pasan por las mismas validaciones. Ningún trabajo se acredita por estar cerca, por terminar una animación ni por transcurrir tiempo sin un trabajador habilitado.
4. Un objeto desaparecido o sustituido invalida las órdenes antiguas aunque otro ocupe sus coordenadas.
5. Toda espera tiene motivo, evento de reactivación y revisión programada. Ningún agente busca ruta en cada cuadro ni conserva indefinidamente un puesto que no usa.
6. Los cambios voluntarios de terreno y estructuras protegen cuerpos, cargas, apoyos y salidas. Si la seguridad no se puede comprobar, se aplaza la operación sin gastar materiales.

### 3. Datos mínimos y responsabilidades

| Registro | Datos persistentes o reconstruibles |
|---|---|
| Agente | ID estable y generación, posición, postura, perfil corporal, habilidades, permisos, herramientas, carga y tarea activa |
| Cuerpo efectivo | Volumen de colisión por postura, alcance, escalón, pendiente, giro y volumen transportado. Usar metros y convertir a celdas al consultar la cuadrícula |
| Objeto | ID y generación, revisión, estado, acciones disponibles y puntos de uso relativos a su orientación |
| Punto de uso | Acción, posición de pies, orientación, espacio libre, zona de maniobra, alcance, cupo, condición de salida y permiso |
| Encargo | ID, emisor, destino, requisitos, fase, prioridad, progreso, responsable, motivo de pausa y próximo paso de revisión |
| Reserva | ID, dueño, encargo, destino, cantidad o puesto, vencimiento en pasos y generación de la asignación |
| Orden | ID único de operación, paso, emisor, secuencia, objetivo con generación, revisiones relevantes y parámetros |
| Resultado | Aplicada, duplicada, aplazada o rechazada, con causa, cambios confirmados y evento para interfaz |
| Región | Coordenada, revisión de terreno y ocupación, revisión de navegación, conexiones y cambios persistentes |

Guardar identificadores estables. Reconstruir rutas y cachés al cargar. El tamaño de vóxel y de región son parámetros del mundo versionados. No suponer una altura humana ni un número fijo de celdas por región.

### 4. Ciclo de una tarea

| Fase | Acción y salida |
|---|---|
| Elegir | Descartar tareas sin permiso o capacidad. Priorizar seguridad, urgencia, antigüedad y coste de viaje. Desempatar por ID estable. Mantener el trabajo actual salvo impedimento o prioridad superior justificada |
| Planificar | Resolver un punto de uso, aproximación y salida. Para transportar, comprobar la ida sin carga y el tramo cargado antes de recoger |
| Reservar | Tomar recursos compatibles en una sola operación o liberar el intento. Reservar el puesto físico al acercarse. Esperar fuera de los accesos |
| Desplazarse | Verificar cada segmento con el cuerpo efectivo. Si cambia el trayecto, frenar antes de invadir el obstáculo y reparar la ruta |
| Interactuar | Verificar distancia, orientación, herramienta, permiso, apoyo y espacio de maniobra. Aplicar unidades enteras de trabajo por paso válido |
| Confirmar | Revalidar al ejecutar. Aplicar movimiento de inventario, cambios físicos y progreso juntos. Publicar resultado y liberar reservas consumidas |
| Recuperar | Clasificar el fallo, probar alternativas acotadas, esperar un evento o reasignar. El trabajo parcial pertenece a la obra |
| Cerrar | Registrar resultado, liberar puestos y resolver cada carga pendiente, incluso tras interrupción o cancelación |

#### Orden de simulación

En cada paso fijo, vencer reservas, incorporar cambios programados, recoger intenciones y resolverlas en un orden estable. Para la primera versión, usar paso, prioridad de seguridad, antigüedad de solicitud, ID de emisor y secuencia. Aplicar cada orden contra el último estado confirmado. Publicar eventos y regiones modificadas al cierre. Si el movimiento y la colocación coinciden, la segunda operación debe respetar el resultado de la primera.

Para evitar duplicados, asignar un ID persistente a cada entrega, retiro e instalación. Repetir el mismo ID devuelve el resultado registrado sin consumir otra vez. Rechazar el mismo ID con parámetros distintos. Una orden aplazada puede generar un nuevo intento tras revalidación. No acreditar dos veces el mismo tramo de trabajo de un agente en un paso.

### 5. Navegación y uso del mundo

- Construir un grafo de conexiones entre regiones y buscar localmente sobre superficies transitables. Incluir la altura del piso para distinguir túneles, puentes y pisos superpuestos. Validar soporte continuo, hueco vertical, ancho, pendiente y transiciones. Prohibir cortar esquinas sólidas en diagonal.
- Consultar la envolvente del cuerpo y su carga durante todo el movimiento, incluidos giros. Agacharse solo si el perfil y la carga lo permiten y hay espacio para volver a levantarse. Una especie puede cruzar una puerta que otra no puede usar.
- Cada objeto publica posiciones válidas. Un árbol ofrece laterales, un cofre su frente, una puerta ambos lados y el espacio de apertura, una obra puestos por tramo. Comprobar línea de interacción sin atravesar una pared. Al talar, reservar también el área de caída si existe esa mecánica.
- Puertas y pasos angostos usan turnos. No cerrar con cuerpos o carga en el recorrido. En un puente de un carril, permitir un sentido por turno, limitar el lote y alternar si hay espera contraria. Conservar una salida despejada antes de admitir al siguiente.
- Distinguir obstáculos pasajeros de cambios de terreno. Ante otro agente, esperar brevemente o ceder hacia un punto libre. Ante cambios persistentes, invalidar los tramos afectados y sus conexiones vecinas. Hasta disponer de navegación actualizada, comprobar la ocupación lógica directamente o detener el avance.
- Si desaparece el apoyo por un evento no controlado, interrumpir el trabajo y resolver la caída con físicas. Para demoliciones voluntarias, evacuar antes de retirar el apoyo. No atravesar un muro para corregir un atasco.

### 6. Obra progresiva y terreno

El plano reserva espacio de obra y mantiene libres los caminos hasta instalar piezas. Cada tramo declara tareas previas, suministros, puestos y acceso provisional. El planificador debe reservar un camino de retirada antes de cerrar paredes o quitar andamios.

Antes de micronivelar, instalar, demoler o restaurar, evaluar una copia local del cambio junto con el borde de transición. Comprobar cuerpos, objetos protegidos, continuidad de soportes y salida de los afectados hacia un punto seguro externo según su perfil. Si falta información de otra región, aplazar. Si se bloquearía la última salida, pedir evacuación y revalidar. Confirmar el conjunto afectado de una vez. Una previsualización puede caducar.

Al cancelar, invalidar pedidos y liberar puestos. La carga sigue con su portador hasta devolución, transferencia o depósito físico válido. Conservar obra ejecutada y explanada. Demoler retira piezas. Restaurar terreno es una orden aparte que respeta intervenciones ajenas y debe esperar a que salgan los agentes del área.

#### Ejemplo contable

Un muro requiere seis troncos. Hay dos acopiados y cuatro en camino. Si el jugador entrega otro, quedan tres por recibir. El transportista entrega tres y conserva uno para devolución. Tras construir, seis quedan instalados y uno devuelto. Repetir la entrega por una recarga conserva esas cifras.

### 7. Recuperación y diagnóstico

| Motivo | Respuesta | Reactivación |
|---|---|---|
| Puesto ocupado | Esperar fuera del paso, buscar otro puesto compatible | Liberación o turno |
| Sin ruta | Probar otro acceso, soltar el puesto lejano y conservar la carga | Cambio de conectividad o revisión |
| No cabe con carga | Probar otra ruta o un relevo con entrega física | Cambio de carga, perfil o acceso |
| Objeto eliminado | Cancelar el uso y seleccionar sustituto válido | Nuevo encargo |
| Falta herramienta o permiso | Solicitar herramienta o reasignar | Cambio de inventario o permiso |
| Sin progreso | Ceder, retroceder a punto libre y recalcular | Movimiento comprobado o nueva ruta |
| Riesgo de encierro | Aplazar modificación y evacuar | Confirmación de salida |
| Región desconocida | Esperar datos o transferir a simulación regional | Región disponible |
| Trabajador incapacitado | Liberar asignaciones. Mantener la carga en el portador o dejar un contenedor local registrado | Rescate o reasignación |

Parámetros iniciales para probar a 60 pasos por segundo. Medir avance sobre el recorrido durante 120 pasos de movimiento solicitado. Excluir espera autorizada, animación y trabajo estacionario. Tras tres intentos fallidos para el mismo bloqueo, pasar a espera y revisar a los 300 pasos o antes ante un evento relevante. Usar reservas de puesto de 600 pasos renovables con progreso real. Una reserva vencida no borra la carga. Ajustar a partir de mediciones.

El inspector muestra tarea, fase, objetivo, punto de uso, ruta, última posición válida, causa de bloqueo, recursos, vencimiento y próxima revisión. El jugador debería leer mensajes concretos como «La viga no cabe por la puerta norte. Buscando otro acceso».

### 8. Persistencia y coste

Guardar al final del paso. Incluir progreso, cambios del mundo, asignaciones, reservas, inventarios, cargas y registro de operaciones confirmadas. Al cargar, validar referencias y saldos antes de reactivar agentes. No reproducir consumos ni eventos ya emitidos.

La simulación cercana y la regional se transfieren en un paso definido con un único responsable. Fuera de cámara, avanzar entregas solo con trayecto regional conocido, tiempo de viaje, recursos y trabajador acreditados. Si cambia un puente o falta información, detener la entrega en el último punto válido. Para el primer prototipo se permite pausar las tareas remotas no verificables.

Repartir búsquedas por presupuesto de nodos por paso. Medir tiempo de CPU p95 y p99, cola de rutas, tiempo de bloqueo, regiones recalculadas y discrepancias de inventario. Comparar 10, 50 y 200 agentes con semilla y carga reproducibles. Son escenarios de prueba, no cifras de rendimiento garantizadas.

### 9. Pruebas de aceptación propuestas

Ejecutar con semilla fija y registrar órdenes por paso. Cuando el cambio sea voluntario, aplicar la misma validación para jugador y NPC.

| ID | Escenario | Resultado exigido |
|---|---|---|
| N01 | Paso de 2 m de alto, agentes de 1,5 y 2,5 m sin agacharse | Solo entra el primero. El segundo busca alternativa sin atascarse |
| N02 | El agente cabe solo, pero la viga no supera el giro | Elegir acceso alternativo antes de recoger o explicar el bloqueo |
| N03 | Dos trabajadores intentan retirar el último tronco | Una sola retirada, almacén en cero y un solo portador |
| N04 | El jugador completa parte del pedido en tránsito | Seis troncos instalados y uno devuelto según el ejemplo |
| N05 | Dos agentes intentan cruzar un paso estrecho en sentidos opuestos | Ambos cruzan por turnos sin solaparse ni bloquear la salida |
| N06 | Se elimina un puente antes de que llegue el transportista | Se detiene en suelo válido y conserva la carga. Retoma al reparar el puente |
| N07 | Se pide demoler el puente con un agente encima | Demolición aplazada hasta evacuar |
| N08 | Una pared cerraría la única salida de un trabajador | La pieza espera sin consumo. Se completa tras evacuar |
| N09 | Un NPC intenta utilizar un cofre detrás de una pared | Busca el frente accesible. Inventario intacto hasta llegar |
| N10 | Se reemplaza el cofre en las mismas coordenadas | La orden anterior no afecta al nuevo cofre |
| N11 | Se cancela una obra con un envío en curso | Puesto liberado, sin entregas fantasma, carga localizada y devolución trazable |
| N12 | Se restaura una parcela con un trabajador dentro y un camino vecino | Espera la salida y mantiene el camino y sus apoyos |
| N13 | Guardar tras retirar y antes de entregar. Repetir la orden de entrega | Saldo y progreso iguales a la ejecución continua |
| N14 | El agente cruza el límite de una región durante la descarga | Un responsable, un agente, una sola carga y ningún avance doble |
| N15 | Un objeto dinámico inmoviliza al agente y luego se retira | Reintentos acotados, diagnóstico visible y recuperación al despejarse |
| N16 | Dos agentes comparten X y Z, uno en túnel y otro sobre el puente | Cada uno conserva su piso y solo usa objetos alcanzables |
| N17 | Pausar obra y reasignar el puesto tras vencer una reserva | La orden vieja se rechaza y el nuevo trabajador retoma el avance exacto |
| N18 | Repetir con dibujo a 30, 60 y 120 FPS y las mismas órdenes por paso | Mismos inventarios, piezas, encargos y eventos lógicos en orden |

### 10. Primer hito recomendado

Probar sin gráficos un almacén, un puente, dos accesos de distinta altura y un muro de seis troncos. Usar dos trabajadores de distinta talla y órdenes de jugador reproducibles. Implementar primero N01–N04, N06, N08 y N13. Después integrar el tránsito por turnos, la carga regional y las herramientas de inspección. No considerar aprobada una prueba hasta registrar la ejecución y el resultado.

## VADO · Memoria individual y reparto de tareas
Propuesta 0.2 para complementar las reglas de interacción anteriores. Dos experimentos aislados. Integración en el motor pendiente.

### Qué sabe cada personaje

1. Personal persistente. Identidad, hogar, oficio, tarea y aldea. No olvidar un compromiso porque expire una percepción.
2. Memoria de trabajo. Reservar 16 entradas solo al activar un agente. Cada entrada asocia sujeto, clase de hecho, momento, confianza e importancia. El ejemplo usa tipos de hecho como «puente bloqueado» y «almacén observado vacío». Un ID debe resolver una referencia estable con generación. Guardar el lugar observado por separado si interesa la última posición de un objeto móvil. Nunca consultarla a través de su posición actual para simular recuerdo.
3. Historia personal significativa. Al salir de actividad, consolidar hechos que afecten decisiones futuras, como una deuda, una promesa o una amenaza. Guardarlos aparte con sus participantes. Mantener relaciones solo entre conocidos. No reservar una tabla de todos contra todos. Separar compromisos sin caducidad de rumores, que se resumen o expiran.
4. Conocimiento común. Una sola ficha por aviso de aldea con fuente, zona, revisión y fecha. Difundir mediante un tablón, mensajero o conversación. Un NPC aislado puede desconocer una caída de puente aunque el sistema físico ya impida cruzarlo. Las comprobaciones físicas prevalecen al actuar.

Actualizar un hecho por clave de sujeto y tipo. Corregir al observar de nuevo y dar preferencia a observación directa reciente frente a informes antiguos. Para insertar, reutilizar primero entradas caducadas y después la de menor prioridad, confianza y antigüedad de observación (más vieja primero), con desempate por índice. Los compromisos, relaciones y pertenencias nunca dependen de estas 16 ranuras. Usar el reloj de simulación. Guardar hechos aún relevantes al serializar y restaurar con sus fechas originales. No duplicar datos de mundo en recuerdos.

### Cómo elegir y ejecutar

- Cada obra publica encargos pendientes por zona y oficio. Bloquear los que carecen de insumos, apoyo o acceso. Suscribirse a cambios concretos. Mantener una revisión esporádica para eventos perdidos.
- Reaccionar primero a peligros y restricciones físicas. Para el resto, puntuar una lista corta de opciones por necesidad, urgencia, espera, viaje y coste de interrumpir. Mantener el trabajo actual salvo ventaja suficiente. Probar umbral de 10 puntos sobre 100 y revisar si retrasa necesidades críticas. Desempatar por espera y luego ID. Evitar que una tarea lejana espere indefinidamente ampliando la búsqueda por antigüedad.
- La aldea propone un trabajador por llegada estimada. Comparar tiempo restante y recorrido desde su posición al terminar. Para una entrega sumar recogida, trayecto cargado y esperas previsibles. El agente puede rechazar si cambian sus necesidades. Una tarea futura provisional no ocupa un puesto físico. Reservar el pedido una sola vez y aplicar las reglas de carga y caducidad del documento de interacción.
- Empezar con una tarea activa y una prevista. Si la demanda sostenida aumenta, comparar lotes regionales o colas más largas. Cancelar compromisos previstos obsoletos antes de pedir nuevas rutas.
- Usar recetas jerárquicas sencillas para transportar, construir y reparar. Si falla una precondición, reparar la rama afectada. Limitar alternativas por paso. Adoptar un planificador general solo si las recetas se vuelven difíciles de mantener.
- Evaluar decisiones al cambiar hechos pertinentes. La detección inmediata de obstáculos y la validación física siguen activas. El inspector debe mostrar la opción elegida, alternativa rechazada, hecho recordado, fuente y próxima revisión.

### Experimentos reproducibles

Desde la raíz del repositorio, con GCC 14.2 y Python 3.12.16 en Linux.

```sh
g++ -std=c++20 -O2 -Wall -Wextra -Werror memoria.cpp -o memoria
./memoria
python3 comparar.py
```

Resultados de referencia al final de este documento. El tiempo medido cambia según el equipo.

#### Memoria

sizeof verifica 32 bytes de ficha, 16 por hecho y 256 por conjunto activo. Fórmula en bytes = 32 × habitantes + 256 × activos. Para 100 000 habitantes y 2 000 activos da 3 712 000 bytes. Con todos activos da 28 800 000. Excluye relaciones, historia persistente, índices, rutas, colisiones, inventario, asignador y representación visual. El programa solo recorre los hechos sintéticos en un vector, filtra por confianza y fecha, y acumula una suma. Cinco pasadas de calentamiento y 50 medidas. No mide la IA completa, FPS ni concurrencia viable.

#### Despacho

11 trabajadores idénticos en una recta de 100 unidades. 200 pedidos por semilla, 30 semillas de 0 a 29 por intervalo, servicio de 2 a 15 pasos. Mismos pedidos para cada política y orden de llegada estricto. El despacho libre espera al próximo disponible. ETA limitada admite un compromiso futuro por agente mientras ejecuta otro, incluido el desplazamiento. ETA permite tantos como quiera. Cuando todos están completos se adelanta el reloj hasta la primera vacante.

Columnas de salida por intervalo y política: media de espera hasta empezar el servicio (incluye viaje), media de los p95 de espera por semilla, recorrido total medio y paso medio de fin. En el contraejemplo se muestran las mismas métricas para 20 pedidos con intervalo 3. Las comparaciones miden el efecto conjunto de anticipar y elegir por llegada. No aíslan causalmente cada componente. Sin obstáculos, habilidades distintas, anulaciones ni costes de buscar caminos.

| Intervalo | Solo libres | Un encargo futuro | Cola sin límite |
|---|---:|---:|---:|
| 1 | 257,07 | 204,32 | 47,36 |
| 3 | 15,19 | 4,65 | 4,62 |
| 10 | 3,21 | 3,01 | 3,01 |

Esperas medias en pasos. Con intervalo 3 y 20 pedidos de la semilla 8, el promedio sube de 3,55 a 4,05 al anticipar una tarea. Una cola larga gana bajo alta demanda estable en esta maqueta. Falta medir encargos cancelados y agentes que cambian de objetivo.

### Validación pendiente en el mundo voxel

- M01. El personaje que vio el puente roto busca un desvío. Su compañero aislado no recibe el dato hasta percibirlo o recibir el aviso. Ninguno cruza el vacío.
- M02. Introducir 17 percepciones distintas y comprobar sustitución reproducible. La deuda y la carga sobreviven a descargar y recargar.
- M03. Reparar el puente y comunicarlo. Una observación posterior corrige el recuerdo. Un rumor más antiguo no revierte el cambio.
- M04. Un trabajador con hambre interrumpe de forma segura, conserva el material y libera el puesto. Otro reanuda sin duplicar trabajo.
- M05. Con 10, 50 y 200 trabajadores y navegación real, comparar espera p95, trabajo útil terminado, planes anulados, bloqueos, CPU p95, memoria máxima y consultas de ruta. Repetir al retirar puentes y cancelar obras. Exigir cero entregas duplicadas, accesos imposibles y saldos negativos.
- M06. Cargar la misma partida variando la cámara y FPS. Comparar compromisos, memoria relevante e inventarios al mismo paso. Evitar que activar la representación visual altere el conocimiento.

### Referencias de diseño

- [Jeff Orkin, Agent Architecture Considerations for Real-Time Planning in Games](https://cs.uky.edu/~sgware/reading/papers/orkin2005agent.pdf) · sensores, memoria de trabajo y reevaluación.
- [Game Developer, agosto de 2012](https://media.gdcvault.com/GD_Mag_Archives/GDM_August_2012.pdf#page=13) · utilidad y necesidades en The Sims.
- [Factorio, Friday Facts 374](https://cf-www.factorio.com/blog/post/fff-374) · asignación por llegada estimada.
- [Guerrilla, HTN Planning in Decima](https://www.guerrilla-games.com/read/htn-planning-in-decima) · descomposición y diagnóstico de planes.
- [Epic, Smart Objects](https://dev.epicgames.com/documentation/unreal-engine/smart-objects-in-unreal-engine-overview) · puestos reservables y búsquedas locales.
- [Epic, Behavior Trees](https://dev.epicgames.com/documentation/en-us/unreal-engine/behavior-tree-in-unreal-engine---overview) · reacción a eventos.

### Registro de referencia de los dos experimentos

```text
personal, fact, active cache (bytes): 32 16 256
200 active, cache bytes 51200 median ms 0.001533 p95 ms 0.002744 checksum 141414677
2000 active, cache bytes 512000 median ms 0.014312 p95 ms 0.018488 checksum 13996093025
10000 active, cache bytes 2560000 median ms 0.068695 p95 ms 0.084048 checksum 349709544509
100000 active, cache bytes 25600000 median ms 0.74465 p95 ms 1.13013 checksum 34962713621596
1 libres 257.07 503.1 6231.33 761.73
1 ETA-limitada 204.32 444.4 5535.17 721.57
1 ETA 47.36 91.73 1423.23 312.6
3 libres 15.19 44.7 2238.03 652.63
3 ETA-limitada 4.65 11.97 749.17 613.5
3 ETA 4.62 11.87 744.2 613.4
10 libres 3.21 8.23 642.07 2002.83
10 ETA-limitada 3.01 7.3 577.13 2002.6
10 ETA 3.01 7.3 577.13 2002.6
contraejemplo 8 (3.55, 9, 71, 77) (4.05, 9, 75, 77)
```
