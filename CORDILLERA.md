# VADO Cordillera · Dos escenarios jugables

[Descargar Cordillera](https://github.com/blaspinto5/motor-multiplataforma/raw/refs/heads/main/cordillera.html) · [Código](cordillera.html) · [Regresión](verificar-cordillera.cjs) · [Obra](https://github.com/blaspinto5/vado-construccion/blob/main/OBRA-CORDILLERA.md) · [Combate y memoria](https://github.com/blaspinto5/los-sellos-del-vado/blob/main/CORDILLERA.md)

**Laboratorio local · revisión 1.** Descarga el HTML y abre el archivo descargado con Chrome con WebGL 2 habilitado. La página de código de GitHub solo muestra el archivo. No hay instalación de paquetes, cuenta de juego, servidor de simulación ni recursos externos requeridos. El laboratorio anterior [Azahar](azahar.html) permanece disponible.

## Dos recorridos de prueba

**Batalla del Paso.** Desde la portada elige Batalla y luego Entrar en batalla. Avanza con los azules al círculo dorado, ordena defender con 3 y entra al combate. La cámara se gira arrastrando o con las flechas izquierda y derecha. Los golpes apuntan según esa orientación. Prueba J, J, K para rematar en círculo y salto seguido de K para caer atacando. Pulsa V para observar la llegada de refuerzos sin pausar. M permite descansar y revisar controles. Cuando acaba la ronda puedes jugar la revancha.

**El puente de los doce.** Entra a pie y pulsa E cerca del banderín azul. Lleva la carga al naranja, pulsa E de nuevo y llama a la cuadrilla. Observa el techo, pausa la obra, consulta el diario y recarga el archivo en el mismo navegador. Comprueba que las entregas previas sigan instaladas. Abre la reja para llegar a la aldea. Conversa con peatones o pulsa P para entrar al patio de entrenamiento.

## Controles

| Entrada | Efecto |
|---|---|
| WASD, Shift, espacio | Desplazarse, correr, saltar |
| Arrastrar, flechas laterales, rueda | Orientar la cámara y variar distancia |
| J, K, L | Hacha, fuerte y patada |
| Q, B, G, F | Esquiva, defensa, agarre con proyección y piedra |
| V, M | Cambiar de vista y abrir el diario de pausa |
| E, P, R en aldea | Interacción contextual, patio y regreso al puente |
| 1, 2, 3 en batalla | Avance, reunión y defensa |
| Botón táctico en batalla | Rotar órdenes sin teclado |
| Auto, Retrato | Cambiar calidad y observar al personaje |

El móvil muestra palanca y botones de acción. En batalla el botón contextual de defensa sustituye al agarre táctil. Para probar todas las combinaciones se recomienda teclado. El modo aéreo de aldea abre las herramientas de terreno y el plano. La vista táctica de batalla mantiene el tiempo de combate y oculta el editor.

## Parámetros de arranque

- `cordillera.html?s=998` selecciona la aldea de referencia.
- `cordillera.html?s=998&batalla=1` entra a la pantalla militar.
- Cambiar la semilla crea otra distribución. En batalla varía el terreno y se preserva el despliegue para comparar tácticas.
- Las noticias y el inventario de obra se almacenan por semilla. El combate se reinicia al recargar. El parámetro batalla se activa por presencia, incluso con valor cero. Para volver a la aldea usa el selector del menú.

## Decisión de dirección artística y generación

La referencia natural de VADO es exclusivamente chilena. Los mapas son originales. Cada semilla debería privilegiar una zona y transiciones plausibles. La calidad gráfica no debe reemplazar especies funcionales ni alterar recursos.

| Región y referencia de CONAF | Regla de diseño |
|---|---|
| [La Araucanía · Conguillío](https://www.conaf.cl/parque_nacionales/parque-nacional-conguillio/) | Bosque de araucarias, lagunas y coladas volcánicas. Vincular carpintero negro y guiña a cobertura adecuada. |
| [Aysén · Cerro Castillo](https://www.conaf.cl/parque_nacionales/parque-nacional-cerro-castillo/) | Cordillera glaciar, agujas y lagunas. Lengas y coigües de Magallanes, con refugios de huemul. |
| [Patagonia chilena](https://www.conaf.cl/parque_nacionales/parque-nacional-patagonia/) | Estepa de coirón, valles abiertos y transición a ñirre. Corredores para guanacos, zorros y pumas. |
| [Atacama costero · Pan de Azúcar](https://www.conaf.cl/parque_nacionales/parque-nacional-pan-de-azucar/) | Farellones de la cordillera de la Costa y camanchaca. Copiapoa en laderas favorables y fauna marina limitada al litoral. |
| [Atacama andino · Nevado de Tres Cruces](https://www.conaf.cl/parque_nacionales/parque-nacional-nevado-de-tres-cruces/) | Pampas y cuencas cerradas, salares y bofedales. Vicuñas en la puna y flamencos en humedales adecuados. |

Esta revisión ensaya árboles de copa aparasolada en la aldea y pastizales expuestos en el paso. Conserva vegetación estilizada del prototipo. Faltan la selección ecológica por hábitat, fauna nativa simulada, los otros ambientes y la hidrología continental. Los caminos y parcelas utilizan el generador local heredado.

## Arquitectura de ejecución

1. Se interpreta la semilla, se genera la trama de la aldea y se inicializa WebGL 2. La batalla conserva el arranque común pero sustituye la altura y la geometría estática por una arena ondulada, delimitada a 38 m por eje desde el centro para los desplazamientos del jugador.
2. La malla de terreno se construye a partir de muestras. La geometría estática se agrupa en tramos con esfera envolvente. La vista a pie descarta tramos fuera del campo de visión. La cámara elevada dibuja la escena completa.
3. El bucle de presentación acumula hasta 100 ms por imagen. La simulación heredada avanza a 120 Hz. El diario congela la simulación y al salir limpia el acumulador. Los efectos de impacto pueden detener temporalmente el paso. El tiempo de partida y los segundos reales pueden divergir.
4. La función practice actualiza el modo elegido, la defensa, la multitud y los ataques. En combate cada soldado busca su objetivo, ajusta la separación y resuelve el golpe tras una anticipación. El jugador se desplaza con comprobaciones de suelo y obstáculos. La posición del personaje determina tanto la cámara como el área de captura.
5. La función actor recompone la geometría dinámica. En batalla se dibujan cuerpos simplificados, escudos y espadas. A menos de 18 m se añaden piezas de armadura y capa. En la aldea se dibujan cargas y cubierta según estado. Las sombras precalculadas de geometría estática no incorporan la obra dinámica.
6. La simulación civil ejecuta entregas, memoria reciente y difusión por proximidad. El guardado local se separa del laboratorio anterior. Las claves de relieve y red de calles usan prefijos propios y la obra se almacena bajo cordillera1:SEMILLA.

### Límites técnicos

El presupuesto inicial del arreglo temporal es de 10.500.000 valores float32, unos 40 MiB. Puede crecer por tramos de 2.100.000 valores al emitir triángulos. Esto excluye copia en GPU, arreglos de terreno, profundidad y postprocesado. El cálculo de vecinos en combate es cuadrático y la emisión de geometría dinámica consume CPU. Reducir la resolución no corrige ese cuello de botella.

El HTML está separado de la futura autoridad C++20. No implementa WebGPU, Jolt, navegación Recast, red, SDF ni el planificador social íntegro. El guardado es una instantánea parcial sin migración ni protección de escritura simultánea. El motor nativo debe mantener una revisión de región, ID estable de actor, secuencia de operación y recibo persistente antes de aceptar una entrega de red.

## Reproducibilidad y alcance de validación

Ejecutar en una copia confiable con Node 24 desde la raíz.

```sh
node verificar-cordillera.cjs
```

El script extrae el programa del HTML y lo ejecuta con DOM y GPU simulados. Comprueba cinco semillas, puertas, acceso a la villa, cobertura de tramos, ataque, esquiva defensiva, proyección, combos, perfiles, tala, contabilidad de la cubierta, memoria reciente, refuerzo y fin de batalla. Usa el mismo código de la demo. El ensayo militar mueve al personaje cerca de un rival para forzar un impacto. El balance resultante no representa una partida humana.

En la validación inicial se generaron 23, 17, 16, 23 y 25 parcelas para 998, 999, 1000, 511373 y 983765. El ensayo militar llegó a 96 despliegues. Se comprobaron aparte los dos escenarios con sus buffers y shaders principales en GLES fuera de pantalla a 900 × 540. Quedan sin certificar el rendimiento real de Chrome, la interfaz en iPhone, el consumo sostenido y el equilibrio.

### Siguiente ensayo

Registrar p50, p95 y p99 de tiempo de imagen por dispositivo, memoria pico y población activa. Comparar 24, 48 y 72 soldados iniciales con igual cámara. Separar tiempo de búsqueda de vecinos, creación de vértices y renderizado. Probar suspensión, persistencia al volver, derrota durante la vista táctica y navegación táctil. Para integrarse al núcleo nativo, repetir el escenario con 60 pasos autoritativos por segundo y comparar tiempos de contacto antes de cambiar el reloj.
