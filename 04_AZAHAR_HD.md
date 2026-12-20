# Azahar HD · Manual de desarrollo y verificación

Corte del 20 de diciembre de 2026. Azahar es el laboratorio jugable de VADO para explorar una aldea a escala humana. Esta guía documenta la implementación que está en [azahar.html](azahar.html) y complementa [03_INTEGRACION.md](03_INTEGRACION.md). El motor nativo, la construcción transaccional y el juego de estrategia conservan sus propios alcances.

## 1. Arranque en tres minutos

Descarga el archivo HTML sin procesar y ábrelo con un navegador compatible con WebGL 2. La vista de código de GitHub solo muestra el texto. La versión del repositorio usa un fondo degradado durante el arranque para poder ejecutarse sin imágenes auxiliares. El [sitio privado](https://vado-azahar-998.solidtortoise8.chatgpt.site) usa una captura y puede pedir iniciar sesión. La simulación corre en el dispositivo.

Para probar con un origen estable desde la raíz del repositorio, ejecuta lo siguiente.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Abre [la semilla 998](http://127.0.0.1:8080/azahar.html?s=998). En un iPhone, 127.0.0.1 apunta al teléfono. Para esa prueba usa el sitio privado en Safari o sirve el HTML en una red propia de confianza. La demo no requiere un servidor de juego. Para probar otra disposición cambia el parámetro s a 999 o 1000.

| Objetivo | Archivo | Qué comprueba |
|---|---|---|
| Recorrer la aldea, editar y combatir | [azahar.html](azahar.html) | WebGL, interacción y simulación de proximidad |
| Ejecutar regresiones sin interfaz | [verificar-azahar.cjs](verificar-azahar.cjs) | Reglas y estado interno de Azahar |
| Retomar el editor y el atlas anteriores | [index.html](index.html) y [mundo.html](mundo.html) | Laboratorios de la revisión anterior con su propia prueba |
| Revisar el destino nativo | [01_Arquitectura_y_plataformas.md](01_Arquitectura_y_plataformas.md) | Hitos de plataforma y decisiones pendientes |

## 2. Recorrido de aceptación

1. Al aparecer, mira al muñeco. A la izquierda hay un compañero de práctica. Pulsa G sin mover la cámara. En la semilla 998 debe salir proyectado, romper una caja, levantarse y volver. Pulsa P entre pruebas.
2. Pulsa K y observa el aviso. Al cambiar a dorado, pulsa B y después J. La defensa correcta abre el contraataque. Si pulsas B al principio del aviso, el golpe aún puede alcanzarte.
3. Encadena J, J y K durante las recuperaciones. Observa el barrido, los objetos afectados y la cámara. Repite con salto y K en el aire. El impacto de caída espera el contacto con el suelo.
4. Pulsa R. Avanza por el puente, usa E frente a la reja, cruza y abre una puerta. Comprueba que la misma entrada cerrada bloquee el paso. Gira y lanza una piedra al río.
5. Abre V, selecciona Terreno y modifica una zona libre. Deshaz la pincelada. Alterna las vistas y vuelve a pie. Prueba una calle adicional desde el plano y recarga con la misma semilla.
6. Pulsa C, gira el retrato y vuelve con Escape. Cambia de perfil gráfico mientras repites el mismo paseo. Comprueba las costuras de la capa, el contorno del pelo y las juntas del pavimento al desplazarte.

| Acción | Teclado y ratón | Pantalla táctil |
|---|---|---|
| Marcha y carrera | WASD y Mayús | Palanca virtual, carrera cerca del borde |
| Cámara y distancia | Arrastrar y rueda, flechas horizontales | Arrastrar y pellizcar |
| Uso cercano | E | Botón contextual junto a puerta, reja o árbol |
| Ataque, fuerte, patada | J, K, L | Hacha, Fuerte, Patada |
| Agarre y defensa | G y B | Un botón cambia entre Agarrar y Desviar durante el aviso |
| Esquivar, saltar y lanzar | Q, espacio, F | Esquiva, Saltar y Piedra |
| Volver al ejercicio | P | Tocar el indicador Patio |
| Cámara aérea y retrato | V y C | Vista aérea y Retrato |
| Reiniciar en el puente | R | Sin acceso táctil directo en este corte |

## 3. Arquitectura efectiva

El HTML contiene interfaz, generador, simulación, recursos procedurales y programas GLSL. Los nombres de función son puntos de entrada para mantenimiento. Las responsabilidades de la tabla son lógicas y aún comparten estado en un mismo hilo.

| Responsabilidad | Puntos de entrada | Salida y dependencia |
|---|---|---|
| Trazado urbano | planTown, generate, rutaConvoy | Nodos, calles, plazas, solares, accesos y trayecto del plano |
| Relieve | upland, lockLand, H, floorY | Muestras, zonas protegidas, superficie bajo los pies |
| Mallas estáticas | crearTerreno, surface, strip, renderPlot, festival, build | Terreno, pavimento, fachadas, árboles y grupos de dibujo |
| Simulación | tick, step, practice, duel, crowd, simulate | Transformaciones, contactos, temporizadores y reacciones |
| Presentación | actor, people, visage, mantle, life, drawPractice | Geometría dinámica de cada cuadro |
| Envío gráfico | frame, visibleVillage, finishFrame | Profundidad de luz, color, tratamiento de bordes y presentación |

### De la semilla a la puerta

La semilla se convierte a entero sin signo de 32 bits. El trazado parte del río, puerta y plaza principal. Hay tres familias de red, con anillo, mercados enlazados o bifurcaciones. La calle determina la orientación del solar. El filtro de admisión rechaza parcelas demasiado cercanas a plazas, calles, río, otras viviendas o accesos. El campo f orienta la fachada, door identifica el umbral y access conecta con la calle. Las zonas asignan mercado, huerta, taller o vivienda.

El relieve evalúa primero la altura de referencia de plazas y solares. Después nivela localmente su huella y mezcla las alturas hacia el exterior. La pendiente de una calle se reparte entre sus extremos descontando el radio de las plazas. Cinco pasadas de suavizado reducen saltos sin mover las muestras fijadas. El terreno cubre de −100 a 100 en X y Z, con límites de movimiento más conservadores. Cada celda tiene dos triángulos. floorY interpola la misma diagonal que usa la malla y contempla la cubierta del puente. surface recorta la huella del adoquinado contra esos triángulos.

Un fallo típico es elevar solo la casa. Si una puerta flota, revisar rise, el suelo local, el marco, la puerta móvil y la colisión en ese orden. La prueba compara la cota del umbral con rise + 1,855 y tolera 0,02 unidades. Las casas generadas son conjuntos de dibujo con colisiones aproximadas. Todavía falta convertirlas en planos constructivos por piezas.

### Determinismo y límites

Para repetir una prueba deben coincidir el archivo, la semilla, las acciones del plano, los cambios de terreno y las entradas. Una semilla común entre este laboratorio, el atlas y C++ no define un sistema de coordenadas compartido. Las animaciones dependientes del reloj, la presentación y el sonido requieren medición separada. El proyecto todavía no garantiza reproducción binaria entre plataformas.

## 4. Movimiento, contacto y combate

La simulación consume pasos de 1/120 s. tick limita el delta de presentación a 0,1 s y acumula tiempo para ejecutar los pasos. Una pausa larga descarta tiempo y la simulación puede avanzar más lentamente bajo carga. La frecuencia del paso no equivale a 120 cuadros visibles por segundo.

Las velocidades de referencia son 3,85 y 6,7 unidades por segundo. El movimiento usa la orientación de la cámara, normalización de diagonales, aceleración exponencial y ajustes por pendiente y agua. El salto arranca con velocidad vertical 5,7 y gravedad 18. La solicitud queda almacenada 150 ms y se toleran aproximadamente 110 ms al abandonar el borde. La cámara prueba el espacio hacia atrás y recupera distancia gradualmente.

| Regla | Valor inicial | Efecto observable |
|---|---|---|
| Corte y fuerte | Contacto a 145 y 360 ms | Preparación y recuperación distintas |
| Cadena | 1,05 s de continuidad y una orden pendiente de 490 ms | El tercer golpe elegible activa el barrido. Una entrada posterior puede sustituir la pendiente |
| Esquiva | 320 ms, reutilización a los 580 ms | Desplazamiento dirigido, hacia atrás si falta dirección |
| Defensa | 265 ms activos, reutilización a los 520 ms | Requiere orientación y cercanía al muñeco. El aviso dura 880 ms |
| Contraataque | Ventana de 950 ms y contacto a 118 ms | La siguiente acción elegible consume la ventaja |
| Agarre | Selección frontal hasta 2,31 unidades, liberación a 620 ms | La dirección de cámara decide la proyección. Vuelo visual de 440 ms |

El muñeco integra un péndulo amortiguado. Los peatones siguen segmentos acotados y mantienen desplazamiento, impulso, aturdimiento, caída y recuperación. El golpe busca blancos por alcance, ángulo, altura y línea libre. La proyección puede romper cajas y la tala elimina el tramo visual del árbol. Los fragmentos son efectos de duración limitada. Los aldeanos no tienen todavía planificación económica, navegación global ni consecuencias sociales persistentes. La caída combina desplazamiento y rotación programados, sin articulaciones físicas independientes.

Como referencia de diseño se estudiaron [defensa](https://www.youtube.com/watch?v=HNEtSQKZxC8&t=27s) y [agarres](https://www.youtube.com/watch?v=HNEtSQKZxC8&t=149s) de la guía de Fextralife. Los tiempos, los controles y las pruebas anteriores pertenecen a VADO.

## 5. Renderizado y calidad

Los vértices contienen siete valores float de 32 bits, posición XYZ, RGB y material. El paso de sombra usa una textura de profundidad 1024 × 1024. El sombreador aplica cuatro muestras de comparación. La caché de sombras se renueva al marcar dirty. El pase estático omite los personajes en movimiento. La sombra de proximidad del jugador se aproxima sobre terreno y pavimento.

El terreno y la aldea usan búferes separados. mark calcula esferas conservadoras sobre tramos consecutivos. visibleVillage rechaza los tramos fuera del campo visual y agrupa los contiguos. Conserva los desplazamientos que utiliza dropTree. La vista aérea dibuja toda la aldea. El descarte reduce envíos de la vista a pie, sin descargar el mundo de memoria ni eliminar geometría tapada por edificios.

El programa de bordes lee centro y cuatro vecinos. En un borde contrastado toma dos muestras más a lo largo de la tangente. Limita el realce al intervalo local. Los patrones de ladrillo y madera atenúan las frecuencias finas según la huella del píxel. Es un filtro espacial, por lo que pueden quedar parpadeos en follaje y líneas subpíxel.

| Perfil | Tope de píxeles | Escala máxima | Filtro |
|---|---:|---:|---|
| Auto | Inicia en 1,32 millones y se mueve entre 0,64 y 1,65 millones | 2 | Si el programa y el framebuffer son válidos |
| HD | 2,10 millones | 2,5 | Misma condición |
| Ahorro | 0,69 millones | 1,35 | Desactivado |

La escala efectiva toma el mínimo entre densidad del equipo, límite de perfil y raíz cuadrada de píxeles permitidos sobre área CSS. HD expresa un presupuesto. La resolución final puede ser menor. Auto observa ventanas de unos 1,65 segundos. Por debajo de 36 FPS baja 0,22 millones de píxeles. Tres ventanas superiores a 55 FPS permiten subir 0,14 millones. Vista aérea y retrato suspenden ese ajuste. En Ahorro se omite el filtro, pero cambiar de perfil no libera automáticamente las texturas ya creadas.

### Medidas de referencia y límites de interpretación

En la vista inicial 998, el arnés contó 629 016 de 1 048 893 vértices estáticos de aldea en horizontal 900 × 540 y 397 623 en vertical 390 × 844. Excluye terreno, avatar y profundidad de luz. En una prueba aislada de GLES fuera de pantalla a 900 × 540, las dos medianas anteriores fueron 63,65 y 58,35 ms. Con los cambios fueron 52,45 y 52,50 ms. Cada serie usó diez cuadros y descartó dos de calentamiento. El arnés gráfico de esa medición queda fuera de la prueba Node. No extrapolar sus resultados a Safari, Android ni a la latencia completa del juego.

Para comparar dispositivos, usar la misma semilla y cámara, anotar modelo, navegador, perfil, resolución real y estado de batería. Calentar 30 s, medir 60 s en plaza, puente y combate y repetir tres veces. Registrar mediana y percentil 95 de los tiempos de cuadro, tirones máximos y temperatura si está disponible. Conservar una segunda medición tras diez minutos para detectar reducción térmica. Una media de FPS aislada no decide la aceptación.

## 6. Almacenamiento y recuperación

| Clave local | Contenido | Alcance |
|---|---|---|
| vado-pie-red-v1-SEMILLA | Acciones de calles y zonas | Por semilla y origen |
| vado-pie-parcela-1-SEMILLA | Diferencias de altura por coordenada X,Z | Por semilla y origen |
| vado-graphics-v1 | Perfil 0, 1 o 2 | Compartido entre semillas del mismo origen |

Antes de depurar una partida, copiar estas claves desde las herramientas del navegador. Para repetir desde cero, usar un perfil de navegador de prueba. Evitar borrar todo el almacenamiento del dominio. El historial de pinceladas conserva hasta 24 instantáneas en memoria. Restaurar elimina modificaciones de altura dentro del radio permitido. Las zonas reservadas quedan protegidas. La tala, inventario, puertas abiertas, postura, combate y cajas no se guardan. El HTML local y el sitio alojado pueden usar almacenes distintos.

## 7. Regresión y siguiente integración

```sh
node verificar-azahar.cjs
node verificar-vado.cjs
```

La primera prueba se verificó con Node 24.24.0. Usa el script real del HTML con DOM, reloj de presentación y llamadas WebGL simuladas. Comprueba cinco semillas, continuidad de accesos, colocación, puente, cobertura de sectores y, en 998, agarre, defensa correcta y anticipada, cadena, caída, perfiles y tala. Si cambia el arranque del HTML, actualizar la cadena de entrada del arnés. La segunda orden corresponde a la suite histórica. Mantener ambas para separar regresiones.

| Problema | Diagnóstico inicial |
|---|---|
| Solo aparece el plano | Comprobar creación del contexto WebGL 2 y abrir el HTML fuera del visor de archivos |
| El borde sigue dentado | Confirmar perfil, resolución calculada y estado del programa de bordes |
| Un árbol desaparece al girar | Revisar límites de mark, orientación de cámara y márgenes para vértices animados |
| Una puerta aparece enterrada | Anotar semilla, acciones, parcela y altura en cada lado del umbral |
| Baja fluidez con pocos píxeles | Separar tiempo de generación de personajes, llamadas de dibujo y espera de GPU |

Próximo hito propuesto. Separar planTown, comandos de simulación y presentación manteniendo la prueba 998. Después introducir identidades estables de entidades y un registro versionado de cambios. Validar una obra que altera un camino y se restaura sin duplicar recursos. Consultar [construcción](https://github.com/blaspinto5/vado-construccion/blob/main/AZAHAR.md) y [escenario estratégico](https://github.com/blaspinto5/los-sellos-del-vado/blob/main/AZAHAR.md). La integración se considera terminada cuando se puede guardar en mitad de la obra, cargar, completar o cancelar y comparar el estado lógico con una ejecución continua.
