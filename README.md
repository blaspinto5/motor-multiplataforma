# Rengar Studio · Motor multiplataforma

**Foundation 0.8.7 · Revisión del 1 de enero de 2027**

Rengar Studio combina un núcleo de simulación en C++20 con laboratorios web de combate, construcción y paisaje. El objetivo inmediato es estabilizar los contactos y conseguir que distintas frecuencias de dibujo reproduzcan la misma simulación.

## Legiones II · Prueba de rendimiento y cámara de cine

[Descargar Legiones II para Windows](https://github.com/blaspinto5/motor-multiplataforma/raw/refs/heads/main/VADO-Legiones-II.html) · [Ver código](VADO-Legiones-II.html) · [Verificador](verificar-legiones-II.cjs)

Abre el HTML descargado en Chrome o Edge. Pulsa **T** o **Cine** para iniciar un recorrido automático. Usa **C** para salir del recorrido y seleccionar una vista. El modo **Auto** busca mantener 60 FPS ajustando la resolución interna entre el 56 % y el 100 % por eje. El resultado depende del equipo.

El renderizador descarta soldados fuera del campo visual, elige entre tres mallas según la distancia y evita redibujar la escena inmóvil en pausa. El terreno usa texturas procedurales, iluminación direccional y niebla. La infantería cercana tiene escudos redondos, capas, detalles de armadura y partículas en los derribos. Las reglas de combate siguen en JavaScript.

### Comparar con la primera versión

Usa 4.096 soldados, la misma ventana, resolución **Normal**, velocidad 1× y cámara General en ambas versiones. Mantén la pestaña activa y guarda el CSV después de 15 segundos. La versión II añade el número de soldados dentro de la cámara y el último tiempo de GPU disponible en milisegundos, muestreado cada diez cuadros cuando WebGL 2 proporciona temporización. Un campo vacío indica que falta la medida. La cámara Cine usa el número 4. Prueba Auto por separado.

| Ensayo con 4.096 soldados | Legiones | Legiones II |
|---|---:|---:|
| Triángulos enviados, cámara General, paso 1 | 435.713 | 127.138 |
| Triángulos enviados, cámara Soldado, paso 226 | 598.163 | 75.616 |
| Mediana de dibujo en software, General | 42,55 ms | 23,70 ms |
| Mediana de dibujo en software, Soldado | 27,69 ms | 14,85 ms |

Las medianas corresponden a un ensayo local en Linux con Mesa y OpenGL ES a 1.100 × 620. Se reprodujeron las mallas y shaders del paso 226, incluyendo carga de buffers y sincronización, en nueve pasadas tras dos de calentamiento. Estos tiempos excluyen la simulación, la interfaz y el navegador. El rendimiento de Windows debe medirse en el equipo de destino.

Ejecuta `node verificar-legiones-II.cjs` con Node 24 para comprobar las cuatro cargas, la pausa, el recorrido automático y la respuesta de Auto ante intervalos de cuadro simulados. Los resultados finales de las cuatro batallas coincidieron con los de la versión original.

## VADO 3D · Legiones del Estuario

[Descargar la batalla para Windows](https://github.com/blaspinto5/motor-multiplataforma/raw/refs/heads/main/VADO-Legiones.html) · [Código de la demo](VADO-Legiones.html) · [Prueba automática](verificar-legiones.cjs)

Guarda el HTML y ábrelo directamente en Chrome o Edge con WebGL 2. Funciona sin servidor, instalación ni parche. Empieza con **1.024 soldados**, resolución Normal y cámara General. Pulsa **Iniciar batalla**. Los dos ejércitos combaten automáticamente. El primer contacto llega aproximadamente a los tres segundos simulados.

| Control | Acción |
|---|---|
| C | Cambia entre General, Frente, Soldado y Táctica |
| Arrastrar y rueda | Girar y acercar la cámara |
| WASD | Desplazar la cámara libre. En Soldado se sigue a una unidad |
| Espacio, R | Pausar o continuar, reiniciar |
| H, F | Abrir la ayuda, ocultar o recuperar la interfaz |
| Botón de velocidad | Alternar 1×, 2×, 0,25× y 0,5× |
| CSV | Descargar las muestras antes de reiniciar o cambiar el total |

### Qué mide esta escena

La demo prueba dibujo por instancias, dos niveles de detalle de la infantería, animación por vértices, estandartes y partículas. Una cuadrícula localiza vecinos para separar tropas y elegir objetivos. La simulación JavaScript avanza en pasos de 1/60 s y limita la recuperación de tiempo a 12 pasos por cuadro. Los impactos aplican retroceso y algunos provocan derribos temporales. El combate emplea reglas simplificadas. La validación del solucionador nativo de Foundation sigue siendo independiente.

Para comparar cargas, conserva la ventana, cámara, resolución y velocidad. Repite con 256, 1.024, 2.048 y 4.096 tropas. Descarga cada CSV antes de cambiar la carga. Compara los primeros diez segundos simulados (hasta el paso 600) y registra GPU, navegador y resolución. Los archivos incluyen el paso al final de cada muestra, los supervivientes, la cámara (0 a 3 en el orden de la tabla), los triángulos enviados y los conteos acumulados de impactos y derribos.

- **FPS y P95** resumen intervalos entre cuadros en ventanas de aproximadamente un segundo real. El 95 % de los intervalos queda en el P95 o por debajo. Menos milisegundos indican mayor fluidez.
- **Sim.** es el coste medio de CPU de los pasos por cuadro. El panel no mide directamente el tiempo de GPU. Si el reloj simulado se atrasa a 1×, baja la carga o la resolución.
- **Repetición**. Cada reinicio restaura la semilla 17. Gana el último ejército en pie o el que conserve más unidades al cumplirse 120 segundos simulados.

Ejecuta `node verificar-legiones.cjs` desde la raíz con Node 24. El ensayo simula el navegador y las llamadas gráficas, comprueba posiciones finitas y supervivientes, y repite el paso 400 para comparar contadores. Resultados de referencia de la simulación en Linux, sin medición de rendimiento en Windows.

| Tropas | Pasos hasta terminar | Impactos | Derribos temporales | Fiordo / Brasa al final |
|---:|---:|---:|---:|---:|
| 256 | 879 | 967 | 160 | 0 / 24 |
| 1.024 | 1.700 | 4.077 | 612 | 7 / 0 |
| 2.048 | 1.696 | 7.949 | 1.159 | 80 / 0 |
| 4.096 | 2.471 | 16.242 | 2.465 | 44 / 0 |

## Ver Valle y los laboratorios anteriores

1. Extrae el ZIP completo. Abre [Rengar87.html](Rengar87.html) desde el disco en Chrome o Edge. En GitHub descarga el archivo antes de abrirlo.
2. Reproduce **Valle del Molino**. Es una grabación incluida en el HTML, generada a partir de la simulación C++. Pulsa el botón de reproducción para iniciar el video.
3. Entra en **Duelo** y compara espada y estoque. El duelo usa respuestas de impacto exportadas para cuatro alturas. **Batalla** y **Campo 3D** conservan su lógica web. La integración de la física nativa en tiempo real sigue pendiente.
4. Si la vista 3D queda en blanco, comprueba WebGL 2 y la aceleración gráfica. Prueba el laboratorio individual de abajo y registra navegador, dispositivo y pasos para reproducir el fallo.

## Preparar las fuentes de Foundation

La demo funciona directamente. Para compilar, descarga el repositorio completo o clónalo y entra en su raíz. El [parche de fuentes](Foundation-0.8.7.patch) contiene los 99 archivos de Foundation y un archivo de exclusiones de Git. Los enlaces al código nativo apuntan al inicio de cada archivo dentro del parche.

```bash
git clone https://github.com/blaspinto5/motor-multiplataforma.git
cd motor-multiplataforma
git apply --check Foundation-0.8.7.patch
git apply Foundation-0.8.7.patch
```

Ejecuta los dos últimos comandos una sola vez por copia. Si ya tienes `Foundation/CMakeLists.txt`, pasa directamente a la compilación. Si la comprobación detecta conflictos, usa otra carpeta limpia para conservar tus cambios.

## Compilar y comprobar el núcleo

Ejecuta desde la raíz del proyecto en Linux. Se usaron GCC 14.2, C++20, CMake 3.20 o superior, Python 3 y Bash. Node 24 se usa para las pruebas web. FFmpeg con libx264 solo se necesita al generar el video.

```bash
cmake -S Foundation -B build -DCMAKE_BUILD_TYPE=Release -DBUILD_TESTING=ON
cmake --build build --parallel 4
ctest --test-dir build --output-on-failure -j 3
python3 verificar-faro.py build
bash Foundation/04_Validacion/Revision87/probar.sh
```

Si hay varias copias de `rs` en la carpeta de compilación, pasa al verificador la ruta del ejecutable. Para aislar los 22 casos de física mixta ejecuta `ctest --test-dir build -R '^mixed086_' --output-on-failure`. Los nombres de destino con sufijo 086 se mantienen por compatibilidad.

**Windows x64** · Desde PowerShell de desarrollo de Visual Studio 2022 con C++, CMake y Python 3, ejecuta `.\Foundation\Verificar-Windows.ps1`. El script cubre la física mixta y deja el informe en `Foundation/build87-win/ctest87.txt`. Falta ejecutarlo en Windows real.

## Auditoría y pruebas reproducibles

Base revisada [aabb2e9](https://github.com/blaspinto5/motor-multiplataforma/tree/aabb2e9837cc1b9b0c8aae5837e51ad7fdb19acd). Los 23 archivos originales incluían los laboratorios y la especificación del Faro. Esta revisión incorpora las fuentes de Foundation y conserva el [diseño original](DISENO.md) como referencia.

| Comprobación | Resultado en Linux | Qué demuestra |
|---|---|---|
| CTest Release | 154 de 154 | Regresiones del núcleo y la física, incluidos los 22 casos mixtos |
| [Faro](verificar-faro.py) | 1.200 pasos, 4 eventos | Repetición, guardado y recuperación en el paso 600, orden de acciones |
| [Vistas](Foundation-0.8.7.patch#L38) | 240 de 240 estados iguales a 30, 60 y 120 Hz | Leer e interpolar las vistas del ensayo conserva la trayectoria |
| Laboratorios web | 4 scripts correctos en Node 24 | Lógica en entorno simulado. Quedan pendientes la imagen, el rendimiento de GPU y la interacción en dispositivos reales |

El [contrato del Faro](faro_m0.json) avanza a 60 pasos por segundo. El intento inicial de abrir produce `locked`. En el paso 60 se obtiene la llave y se abre la puerta, en ese orden. En el 601 se enciende la luz. Al invertir las acciones del 60, la puerta se abre en el 61. Una desviación hace fallar el verificador.

```bash
node verificar-azahar.cjs
node verificar-cordillera.cjs
node verificar-impacto.cjs
node verificar-vado.cjs
```

Para probar manualmente el lanzador, repite un duelo con cada arma, comprueba que la cobertura y la esquiva se recuperan y reinicia la batalla después de un derribo. Registra si queda alguna unidad bloqueada. Estos casos interactivos requieren una sesión gráfica.

## Colisiones e impactos

La [escena](Foundation-0.8.7.patch#L9172) contiene los cuerpos. Las [formas](Foundation-0.8.7.patch#L9237) describen su geometría. El [solucionador](Foundation-0.8.7.patch#L9370) calcula contactos, fricción e impulsos y reutiliza los de contactos compatibles. En giros rápidos limita el avance según la aproximación normal y la rotación. Si agota los 512 subpasos, revierte el avance. El límite de 192 iteraciones corresponde al cálculo dentro de un subpaso.

| Escenario | 0.8.6 | 0.8.7 |
|---|---:|---:|
| Deriva máxima de seis cajas en 5 s | 2,897 mm | 0,291 mm |
| Subpasos al límite en la cadena | 345 / 4.590 | 188 / 4.208 |
| Solapamiento máximo de la cadena | 2,023 mm | 2,301 mm |
| Solapamiento máximo del derrumbe | 1,859 mm | 1,657 mm |

**Regresión abierta** · El peor solapamiento en cadena aumentó 0,278 mm. Antes de ajustar la fricción o la relajación, identifica el par de cuerpos y el paso del máximo. Repite el caso con y sin caché y comprueba que se conserva la estabilidad de la pila. Las cifras proceden de ensayos concretos y los coeficientes son empíricos.

[Métricas 0.8.7](Foundation-0.8.7.patch#L9625) · [Tiempos de referencia](Foundation-0.8.7.patch#L9639) · [Respuestas de Duelo](Foundation-0.8.7.patch#L9615). Los tiempos incluyen ejecución y comprobaciones sin dibujo. No equivalen a FPS.

Para regenerar el video ejecuta `(cd Foundation && bash 18_Foundation/video.sh ../build/18_Foundation/valle086)`. El script reemplaza `Foundation/18_Foundation/Valle87.mp4`. El HTML mantiene su copia incrustada.

## Orden de trabajo

1. **Cerrar M0.1**. Comprobar lotes de 1, 2, 5 y 10 pasos y cubrir todos los guardados inválidos del [contrato histórico](CONTINUIDAD.md). Registrar entorno y resultados antes de marcarlo completo.
2. **Estabilizar impactos**. Reproducir la regresión de la cadena y añadir un caso independiente del escenario empleado para ajustar los coeficientes.
3. **Separar simulación y dibujo**. Extraer una vista de solo lectura con identificador, posición y orientación. Descartar la interpolación al restaurar o reutilizar una entidad. Mantener la igualdad de los 240 pasos antes de conectar la GPU.
4. **Medir en hardware**. Verificar Windows, navegador de escritorio y móvil. Registrar tiempos de CPU y GPU por separado, resolución, escena y versión.

[Plataformas](01_Arquitectura_y_plataformas.md) · [Mundo y NPC](02_VADO.md) · [Integración](03_INTEGRACION.md) · [Villas](04_VILLAS.md) · [Laboratorio de villas](vado.html)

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
