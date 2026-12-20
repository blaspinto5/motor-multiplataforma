# Villas del Vado · Prueba en Chrome

[Descargar vado.html](https://github.com/blaspinto5/motor-multiplataforma/raw/refs/heads/main/vado.html) o abrir el [archivo fuente](vado.html) y pulsar Download raw file. Abrir el HTML con Chrome. Todo el código de este prototipo está incluido en el archivo. La vista 3D necesita WebGL 2 y el plano funciona sin él.

Para conservar una dirección estable, ejecutar `python -m http.server 8080 --bind 127.0.0.1` desde la raíz y abrir http://127.0.0.1:8080/vado.html?s=998. La semilla 996 da un trazado radial, 997 fluvial y 998 bifurcado. Los cambios se guardan en el navegador por origen y semilla. Las partidas del atlas y del editor anterior son independientes.

## Recorrido de prueba

1. Abrir 998 sin modificaciones. En Plano deben aparecer 13 tramos, 3 plazas y 23 parcelas.
2. Cerrar el puente. El marcador de la ruta se detiene en la orilla. Abrirlo para recalcular la conexión a la plaza. Es un indicador de conectividad que se reinicia al cambiar el estado del puente, sin inventario ni entrega persistente.
3. Elegir Calle, tocar el centro de la plaza principal y extender la calle al norte. El generador vuelve a adjudicar parcelas, lo que puede mover o retirar casas. Zonas permite reasignar usos en un radio de 11,5 m. Deshacer en el plano revierte estas intervenciones.
4. Volver a 3D, alejar la cámara y elegir Terreno. Probar en una ladera libre fuera de caminos y edificios. Deshacer en esta vista revierte el relieve.

## Implementación y alcance

La red vial precede a los solares. Cada acceso toma la normal de su tramo. El render y el plano leen la misma lista. Al pintar, el suelo agrupa muestras contiguas por fila e incluye el margen de sombreado en X antes de enviar los datos con bufferSubData. Al soltar se regenera el lote de vegetación y construcciones. Al recalcular la planificación se reconstruye toda la malla. El ahorro de datos del suelo no equivale a una mejora medida de FPS.

- [Ensayo de convoy](https://github.com/blaspinto5/los-sellos-del-vado/blob/main/convoy-villas.js). Ejecutar `node convoy-villas.js` en el repositorio del juego. Comprueba conexión, interrupción, ancho y recarga. La búsqueda minimiza tramos y no simula consumo de mercancías.
- [Ensayo de construcción](https://github.com/blaspinto5/vado-construccion/blob/main/prueba-parcela.cpp). Compilar con `g++ -std=c++20 prueba-parcela.cpp -o parcela` y ejecutar el binario. Valida cuatro giros, límite regional, hueco de entrada, conflicto y desmontaje. El núcleo todavía rechaza un dintel sin apoyo inferior.

El prototipo web no modifica el ejecutable de estrategia ni reemplaza el módulo C++20.
