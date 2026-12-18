---
fecha: 2026-12-18
estado: propuesta_tecnica
autor: Codex
publicable: false
---

# Motor multiplataforma · Arquitectura y plan de validación

**Objetivo.** Crear juegos de distintos géneros con lógica propia, herramientas para producir contenido, animación 2D y 3D y distribución gratuita para el jugador. La compatibilidad se acredita por dispositivo, versión del sistema y compilación probada. Este documento define decisiones de diseño. Todavía no existe un motor nativo validado.

## 1. Qué construir primero

Una pequeña isla explorable al atardecer. El personaje llega a un faro, recoge una llave, abre la puerta y enciende la luz. El viento mueve las telas, los pasos cambian con el suelo, la música reacciona al encendido y la cámara revela un barco. Al reanudar la partida se conserva el estado de la puerta. La misma acción debe funcionar con toque, mando o teclado.

El segundo caso será un convoy de Los Sellos del Vado. Si para abrir la puerta del faro hay que instanciar un ejército, el motor sigue acoplado al primer juego. Si el convoy exige modificar el sistema de ventanas, la separación de plataforma ha fallado.

## 2. Fronteras del motor

| Capa | Qué contiene | Qué debe quedar fuera |
|---|---|---|
| Proyecto de juego | Misiones, personajes, economía, comportamiento y reglas específicas | Llamadas directas a la GPU y rutas del sistema |
| Mundo | Entidades con identificadores estables, componentes, transformaciones, reloj fijo, eventos y consultas espaciales | Facciones, capitanes, sellos y reglas de victoria |
| Animación | Clips, estados, transiciones, mezcla por hueso, eventos y secuencias de cámara | Decidir qué daño recibe un rival |
| Presentación | Cámaras ortográficas y de perspectiva, sprites, mallas, materiales, luces, partículas, UI y audio | Mutar la simulación desde el dibujo |
| Plataforma | Ventana, GPU, entrada, audio, vibración, almacenamiento, pausa y reanudación | Reglas del juego y formatos de autoría |
| Herramientas | Importador, validador, empaquetado, inspector de escenas y métricas | Dependencias obligatorias del editor durante una partida |

El juego entrega acciones al mundo. El mundo avanza por pasos y genera eventos y una vista de lectura para imagen y sonido. Una interfaz de plataforma traduce las operaciones al dispositivo. Los módulos de cada tienda se cargan únicamente en su distribución. El modo local debe funcionar sin cuenta del motor.

## 3. Tecnologías candidatas

| Área | Elección inicial | Motivo y prueba |
|---|---|---|
| Núcleo | C++20 y CMake con perfiles por destino | Compartir código compilable y aislar el SDK de cada destino. Verificar compiladores reales antes de fijar el estándar definitivo. |
| Plataforma | SDL3 detrás de interfaces propias | Ventanas, mandos, tacto y audio. Probar conexión y desconexión de mando, orientación, interrupciones y pérdida de foco. |
| GPU | SDL_GPU como primera implementación | Evaluar Direct3D 12 en Windows, Vulkan en Linux y Android compatible, Metal en Apple. Detectar capacidades en ejecución. Para equipos fuera del perfil medir un camino gráfico reducido o declarar un mínimo explícito. |
| Materiales | HLSL compilado durante el empaquetado y SDL_shadercross como candidato | Generar formatos adecuados por destino. Comparar capturas y detectar materiales incompatibles antes de distribuir. |
| Contenido | Blender, glTF/GLB, texturas KTX2 y escenas con esquema versionado | Separar originales editables y paquetes optimizados. Validar unidades, ejes, esqueletos, referencias y licencias. |
| Lógica | Sistemas propios compilados y datos declarativos | Empezar con eventos, condiciones y acciones. Evaluar Lua integrado para contenido local cuando se conozcan los requisitos de cada destino. |
| Diagnóstico | Pruebas de reglas sin pantalla, perfiles de CPU/GPU y repeticiones con semilla | Medir por separado simulación, dibujo, memoria, carga y temperatura. |

WebAssembly y una presentación web serían destinos adicionales sujetos a prueba. El HTML 0.4.8 sigue siendo una referencia jugable. El motor propuesto no depende de que una consola admita navegador o JavaScript. Evitar mantener dos simulaciones de producción en paralelo.

## 4. Animación, contenido y escalabilidad

- Usar transformaciones tridimensionales y jerarquía de escena desde el principio. Una cámara ortográfica permite empezar con sprites y añadir profundidad sin cambiar el formato de posiciones.
- En el faro, la acción Interactuar solicita abrir la puerta. El mundo comprueba la llave y emite un evento una sola vez. El animador reproduce el gesto, el mezclador reproduce la cerradura y la cámara encuadra el interior. Saltar la secuencia debe dejar la puerta abierta.
- Empezar con transiciones entre reposo, marcha, carrera e interacción. Incorporar después mezcla de torso y piernas, mirada, apoyo de pies, movimiento de raíz y sonido espacial. Elegir una única autoridad de movimiento por estado.
- Dividir el mundo en zonas. Precargar vecinas, reutilizar recursos por identificador y liberar lo que queda atrás. Crear variantes de textura, sombras, partículas y distancia de dibujo. Reducir antes el detalle visual que las reglas del juego.
- Permitir crear una segunda misión cambiando datos, sin recompilar el motor. Añadir formatos de guardado versionados y una prueba de migración antes de distribuir actualizaciones.

## 5. Ruta de plataformas

| Destino | Primera evidencia exigida | Dependencia de publicación |
|---|---|---|
| Windows y Linux | Compilación limpia, ventana, mando, guardado y carga en ambos | Distribución directa opcional. Steam es una tienda y sus funciones deben quedar separadas. |
| Android | Ejecución en teléfono físico ARM64, entrada táctil, memoria, suspensión y prueba térmica | Google Play publica una tarifa de registro de USD 25 una vez. Verificar requisitos de cuenta y pruebas. |
| iPhone y iPad | Compilación y firma con herramientas de Apple, ejecución en dispositivo y reanudación | Apple Developer Program estándar de USD 99 anuales para distribución en App Store. |
| Steam y Steam Deck | Ejecutable probado con mando, interfaz legible y suspensión en el dispositivo objetivo | Steam Direct indica USD 100 por producto. Se puede configurar como gratuito. |
| Nintendo | Solicitar acceso para el modelo concreto y después validar controles, suspensión, SDK y hardware | Registro, autorizaciones, acuerdos y revisión según la plataforma. Switch y Switch 2 requieren evaluación separada. |
| Xbox | Probar integración autorizada de plataforma, usuarios, mandos y guardado | Incorporación al programa correspondiente, herramientas oficiales y certificación. |
| macOS, web y otras consolas | Decidir con una prueba de compilación, entrada y rendimiento por destino | Verificar requisitos particulares antes de anunciar soporte. |

Las tarifas son referencias en USD, no un presupuesto cerrado. No incluyen impuestos, hardware, equipos de prueba, adaptaciones ni clasificación por edades. El objetivo de precio cero se refiere al jugador. No hace falta distribuir el código del motor para plantear ese objetivo. No se han solicitado cuentas, aceptado acuerdos ni efectuado pagos.

## 6. Hitos y criterios de salida

1. **Núcleo sin pantalla.** Dos proyectos cargan escenas con el mismo formato. Una repetición de 1.200 pasos con la misma compilación y semilla produce el mismo estado lógico. Comprobar explícitamente los resultados entre arquitecturas antes de afirmar determinismo multiplataforma.
2. **Primera escena en PC y Android.** Completar el faro en ambos dispositivos. Las acciones se definen por intención. Guardar, cerrar y reanudar sin duplicar eventos. Probar 15 minutos con registro de tiempos y memoria. Metas iniciales de tiempo por cuadro en percentil 95 de 33,3 ms en móvil y 16,7 ms en PC, con dispositivos y resolución registrados. Son objetivos pendientes.
3. **Escena 3D.** Importar un personaje animado, alternar cámaras, reproducir la secuencia, cambiar calidad y comprobar que la interacción sigue funcionando. Medir llamadas de dibujo, memoria de texturas y carga de zonas.
4. **Segundo género.** Portar un convoy como módulo independiente y comparar sus reglas con la prueba convoy60.cjs de 0.4.8. Probar progresivamente 60, 180 y 1.368 figuras. La cifra del juego actual no garantiza capacidad en teléfonos.
5. **Distribución.** Priorizar una demo gratuita para PC y Android. Validar por separado Linux, Steam Deck e iOS. Preparar el material de solicitud para consolas cuando exista una demo representativa. Mantener los SDK y materiales restringidos fuera del código común.

## 7. Relación con el proyecto actual

Conservar Los Sellos del Vado 0.4.8 y su historial. Usar sus escenarios, trazas, datos de balance y pruebas de regresión como referencia. Se deberán adaptar el código JavaScript, Canvas, Web Audio, las entradas y el almacenamiento. El nuevo motor tendrá identidad y versiones independientes. La primera entrega propuesta es una demostración mínima reproducible, no una migración completa del juego.

## Fuentes oficiales consultadas

- [SDL3 y plataformas](https://wiki.libsdl.org/SDL3/FrontPage) y [capacidades de SDL_GPU](https://wiki.libsdl.org/SDL3/CategoryGPU).
- [Nintendo Developer Portal](https://developer.nintendo.com/register) y [proceso de publicación](https://developer.nintendo.com/web/development/the-process).
- [Publicación y certificación Xbox](https://learn.microsoft.com/en-us/gaming/game-publishing/publishing-processes/managed-creators/overview).
- [Steam Direct](https://partner.steamgames.com/steamdirect/) y [juegos gratuitos](https://partner.steamgames.com/doc/store/freetoplay).
- [Registro de Google Play](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) y [Apple Developer Program](https://developer.apple.com/programs/).
