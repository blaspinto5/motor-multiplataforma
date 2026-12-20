# VADO Impacto · Choque de escudos

[Descargar HTML](https://github.com/blaspinto5/motor-multiplataforma/raw/refs/heads/main/VADO-Impacto.html) · [Código](VADO-Impacto.html) · [Pruebas](verificar-impacto.cjs) · [Base Cordillera](CORDILLERA.md) · [Táctica y NPC](https://github.com/blaspinto5/los-sellos-del-vado/blob/main/IMPACTO.md) · [Construcción](https://github.com/blaspinto5/vado-construccion/blob/main/IMPACTO.md)

**20 de diciembre de 2026 · Laboratorio JavaScript y WebGL 2.** La pregunta de esta revisión es si podemos representar el choque entre dos filas sin reconstruir cada soldado desde cero en cada fotograma. El resultado local favorece reutilizar geometría. Quedan pendientes la medición de arranque en frío, el rendimiento GPU y la independencia entre detalle físico y reglas de captura.

## Cómo probarlo

Descarga el HTML y ábrelo en Chrome con WebGL 2. No requiere paquetes ni servidor. Entra en la batalla de la estepa patagónica. La semilla por defecto es 998. Añade `?s=998&aldea=1` al URL si quieres entrar directamente al escenario del puente de La Araucanía. Ambos escenarios son estilizaciones. Esta revisión conserva los paisajes de Cordillera.

1. Observa las dos formaciones iniciales de 36. Entra al círculo dorado con WASD y Shift. Gira arrastrando o con las flechas. Las teclas 1, 2 y 3 ordenan avanzar, seguir y defender.
2. Alinea dos rivales. Usa G a corta distancia y orienta la cámara hacia la segunda fila antes de soltar automáticamente al primero. Repite con L. Un choque secundario válido incrementa el contador aunque el segundo soldado solo tropiece.
3. Prueba J, J, K, salto con K, esquiva con Q y desvío frontal con B. Compara la patada con un golpe ligero. Observa si el derribado vuelve a levantarse o causó baja.
4. Al segundo 22 llegan 24 refuerzos si la ronda continúa. V alterna la vista táctica y M abre la pausa. El máximo acumulado de despliegues es 96. El héroe se cuenta aparte.
5. Para una comparación limpia recarga la página entre rondas. Prueba [Cordillera](cordillera.html) con la misma semilla y escenario. Las diferencias físicas pueden cambiar el desenlace.

## Qué mide el HUD

| Indicador | Definición | Lectura correcta |
|---|---|---|
| p95 | Intervalo entre callbacks de animación en ms, hasta 600 muestras, actualizado cada 30 | En batalla a pie. Se excluyen menú y vista táctica. Un pico aislado puede desaparecer del percentil |
| Caídas | Altas acumuladas en collapse | Incluye bajas articuladas. Omite las respuestas simplificadas |
| Choques | Transferencias del pecho de un cuerpo a un soldado elegible | No cuenta cada contacto con el suelo ni cada pasada del solucionador |

A 60 Hz hay unos 16,67 ms por imagen y a 30 Hz unos 33,33 ms. El p95 combina espera, trabajo de la página y programación del navegador. No identifica por sí solo un cuello de botella GPU. Los contadores son locales y la demo no transmite telemetría.

## Preparación de geometría

En Cordillera cada llamada a soldier reconstruía primitivas y colores. En Impacto, soldier usa la clave `2 * bando + cercanía`. La primera aparición de cada variante ejecuta bake en espacio local y copia su intervalo de vértices. Hay dos bandos y dos niveles separados a 15 m. En cada imagen se copia la plantilla y se aplican giro, traslación, balanceo, inclinación, movimiento aproximado de espada y tinte. drawRig sustituye esa ruta durante caída y recuperación.

El ahorro procede de evitar la construcción repetida. Todavía se recorren vértices en CPU y se envía un búfer dinámico. La primera aparición de una variante aún paga su creación. La comparación incluye cambios de detalle y animación, por lo que no aísla el coste de una sola optimización. Un siguiente experimento debería mantener iguales las mallas y contrastar este camino con instancias en GPU. Medir bytes enviados por imagen, tiempo del hilo principal y coste GPU por separado.

## Física de los soldados

### De la intención a la caída

contact comprueba alcance, frente o área, diferencia de altura y línea libre. shove asigna dirección, aturdimiento y potencia. En batalla intenta crear un cuerpo si hay lanzamiento, potencia de al menos 7 o un último punto de salud. Un lanzamiento directo descuenta tres puntos y un golpe normal uno. Los soldados empiezan con cuatro. El combate entre NPC también intenta activar un cuerpo al causar una baja.

collapse exige un soldado sin simulación articulada, a un máximo de 23 m del jugador y menos de ocho cuerpos activos. La distancia se comprueba al entrar. El héroe conserva su controlador. Si falta cupo sigue la reacción simplificada. La representación articulada es temporal y no se serializa.

### Datos e integración

- bodyPoints define 15 puntos en metros. Pelvis, esternón, cabeza, hombros, codos, manos, caderas, rodillas y pies. Cada punto almacena posición actual y anterior. drawRig envía solo XYZ al generador de geometría.
- links contiene 28 distancias de reposo. Las últimas cinco tienen peso 0,09 y el resto 1. Restringen longitudes y algunas diagonales. Faltan ejes anatómicos y límites de giro.
- A 120 pasos por segundo, rigidStep aproxima el desplazamiento mediante Verlet. Multiplica la diferencia de posiciones por 0,995 y la limita a ±0,14 m por eje y paso. Resta 19 veces el cuadrado del paso a la altura. El impulso inicial es mayor en el torso que en las piernas.
- Cuatro pasadas corrigen cada enlace repartiendo el error entre extremos. Para dos cuerpos próximos se comprueban nueve pares entre pelvis, pecho y cabeza. bump busca una separación de 0,39 m. El suelo usa radios de 0,18 y 0,088 m con amortiguación horizontal.
- Con ocho cuerpos son 896 correcciones de enlace y como máximo 1.008 comprobaciones entre puntos centrales por paso antes de descartar pares lejanos. También hay consultas de suelo, búsqueda de otros soldados y dibujo. Estas cifras son cotas de trabajo, no tiempos medidos.

### Transferencia y salida

El pecho debe avanzar a más de 3,2 m/s, superar el suelo por más de 0,38 m y encontrar un soldado delantero a 0,61 m horizontales como máximo. Se omiten el propio cuerpo, muertos, otros cuerpos activos, el sujeto agarrado y destinos ya registrados por esa caída. Se transfiere movimiento y se interrumpe al receptor. Si la rapidez supera 6,2 m/s se intenta derribarlo con un factor 0,43. El emisor conserva aproximadamente el 45 % de su desplazamiento horizontal previo. Se procesa como máximo un receptor por cuerpo y paso. El nuevo cuerpo entra en la lista del siguiente paso.

Cada caída recuerda sus contactos. Una cadena entera aún carece de identificador común y presupuesto físico de energía. La propagación usa heurísticas y puede incluir aliados. El choque secundario no aplica daño extra. Tras unos 1,18 s un superviviente inicia 0,48 s de mezcla hacia la postura de pie. Un muerto termina la representación articulada alrededor de 1,55 s. No hay comprobación de espacio para levantarse ni clasificación entre boca arriba y boca abajo.

## Cómo repetir las mediciones

Coloca los dos HTML y el script en el mismo directorio. Ejecuta solo copias de confianza. El script ejecuta el JavaScript de la página con DOM y WebGL simulados. Se probó con Node 24.24.0 sin dependencias externas.

```sh
node verificar-impacto.cjs
node verificar-impacto.cjs --medir --base
node verificar-impacto.cjs --medir
```

El primer comando cubre dos objetivos alineados, doce candidatos a caída, la obra, memoria, patio, órdenes, refuerzos y fin de ronda. Con semilla 998 se observaron dos caídas y una transferencia sin daño secundario en 34 pasos. El grupo alcanzó ocho cuerpos simultáneos y cinco transferencias en 220 pasos, con coordenadas finitas en el rango comprobado. La aldea generó 23 parcelas. La ronda automatizada terminó en derrota a los 34,61 s. Ese resultado describe la ejecución de prueba, no una condición para ganar.

Los otros comandos toman el valor central superior de 18 muestras de actor y 24 de dos pasos, después de tres calentamientos por bloque. Se recorta la lista en el orden 72, 36, 12. Con 36 quedan solo azules, por lo que los grupos pequeños son comparaciones de preparación geométrica, no combates equivalentes. El caso de 72 es el más representativo del despliegue.

| Soldados | Cordillera, actor ms | Impacto, actor ms |
|---:|---:|---:|
| 72 | 50,73 | 5,13 |
| 36 | 32,88 | 4,68 |
| 12 | 14,11 | 4,61 |

En esta repetición la reducción para 72 fue del 89,9 %. Dos pasos de simulación tardaron 0,26 y 0,25 ms respectivamente. Una corrida exploratoria previa dio 55,40 y 4,98 ms para actor. El tiempo varía entre ejecuciones. Ninguna corrida mide un fotograma completo, compilación de shaders, inicio en frío o la GPU del jugador.

### Protocolo pendiente para el tirón de inicio

Hacer cinco aperturas en frío y cinco recargas por versión y equipo. Mantener resolución, perfil, semilla, cámara y órdenes. Registrar navegador, SO, CPU, GPU y frecuencia de pantalla. Capturar desde antes de recargar hasta el segundo 30 en el panel de rendimiento. Separar tiempo hasta primera imagen, entrada a batalla, segundos 0–5, primer choque, refuerzos y recuperación. Informar el peor intervalo, número de intervalos mayores de 50 ms, p50, p95, p99 y memoria. En móvil repetir tras 20 minutos. No extrapolar del laboratorio a Safari.

## Decisión para el núcleo nativo

**Primero desacoplar la caída lógica del cupo visual.** Hoy la pelvis modifica la posición, los cuerpos transfieren empuje y dejan de puntuar. Variar el cupo puede alterar la victoria. Mantener el límite fijo en este prototipo. Antes de permitir perfiles distintos, resolver derribo, duración, colisión funcional y recuperación con una representación común de autoridad. Probar la misma secuencia con 0, 2 y 8 cuerpos visuales y exigir igual salud, marcador, bajas y custodia por tick.

Después, comparar la solución actual con un esqueleto de cuerpos rígidos con masas, límites articulares, motores hacia una pose objetivo y fuerza máxima por articulación. Mezclar por zona, relajar el control tras un impacto y recuperarlo al detectar apoyo estable. Probar escalones, paredes, suelo inclinado y techo bajo antes de habilitar daño por entorno. El modelo actual carece de motores musculares, agarre por hueso, Jolt y arbitraje de red.

Para la siguiente prueba se proponen [Position Based Dynamics](https://matthias-research.github.io/pages/publications/posBasedDyn.pdf) y [API de ragdoll de Jolt](https://github.com/jrouwe/JoltPhysics/blob/master/Jolt/Physics/Ragdoll/Ragdoll.h). Crimson Desert sirve como referencia de sensación para agarres y peso. Se desconoce su implementación interna.
