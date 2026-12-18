# Decisiones

Registro de decisiones tomadas durante la construcción que no estaban fijadas en el encargo original.
Cada entrada dice qué se decidió y por qué.

## Herramientas

- **ESLint con configuración plana** (`eslint.config.js`) y `typescript-eslint`. Una regla impide que
  `src/core/` y `src/alphabets/` importen Preact, Capacitor, `io/` o `ui/`, para que el núcleo siga
  siendo TypeScript puro.
- **Vitest** usa el entorno `node`; el núcleo no necesita DOM.
- **`base` de Vite:** `/morssing/` para la demo web y `./` con `--mode android` para Capacitor.
- **Licencia:** MIT a nombre de `keriveram` (el usuario de GitHub), sin nombre completo.

## Módulo Morse y placa

- **Posición de F.** El encargo dice "bajo U, F", pero F (`..-.`) es U más un punto, y en el lado
  derecho todo punto sigue a la derecha. Se dejó F a la derecha de U para que la regla de la placa
  ("cada punto avanza, cada raya baja") se cumpla sin excepciones: es lo que el ejercicio Camino
  enseña. Todas las demás posiciones coinciden con la descripción.
- **Cálculo del árbol.** Cada nodo ocupa una celda de una cuadrícula. El hijo que "sigue" (punto a
  la derecha, raya a la izquierda) se coloca en la misma fila; el que "baja" se coloca debajo de
  todas las filas que usa su hermano, así ninguna pista vertical cruza otra letra (hay un test).
- **Orden de las letras.** De la más corta a la más larga, de a dos por lección: E T · I A · N M ·
  S U · R W · D K · G O · H V · F L · P J · B X · C Y · Z Q (13 lecciones).
- **Jefes.** Un jefe en cada nivel múltiplo de 5 (5, 10, 15) y un jefe final después de la
  última lección: 17 niveles en total. El intervalo se cambia en Ajustes.
- **Estrellas.** 1 estrella con 60 % de aciertos (abre el siguiente nivel), 2 con 80 %, 3 con 95 %
  dentro del tiempo objetivo (suma de un tiempo base por ejercicio).
- **Placa como mapa de progreso.** Una letra se "graba" (dorado tenue) al pasar su lección y se
  "enciende" (dorado brillante) al dominarla: 7 aciertos en sus últimos 8 intentos.
- **Frases.** Ya normalizadas (sin tildes, ñ → n). El jefe usa una frase cuyas letras ya conoces;
  si ninguna sirve, arma una con palabras de la lista.

## Audio, háptica y manipulador

- **Velocidad por defecto:** 12 WPM; tono 650 Hz.
- **Cierre de letra:** la pausa que cierra una letra (3 unidades por defecto) también se puede
  ajustar, porque a 12 WPM son solo 300 ms y al principio cuesta.
- **Calibración:** se toman 5 puntos y 5 rayas del usuario; el umbral queda en la media
  geométrica de sus medianas (equidistante en escala de proporción, porque una raya dura ~3
  veces un punto), limitado entre 1,2 y 6 unidades.

## Android y despliegue

- **Proyecto nativo versionado.** La carpeta `android/` se sube al repo (práctica recomendada de
  Capacitor) para poder ajustar la firma y el ícono. Los assets web copiados a `android/` no se
  suben: la Action los genera con `cap sync`.
- **Firma por variables de entorno.** `android/app/build.gradle` lee la ruta del keystore y las
  contraseñas de variables de entorno que solo existen dentro de la Action.
- **Versión desde el tag.** `v1.2.3` da `versionName 1.2.3` y `versionCode 10203`.
- **Node 24.** El CLI de Capacitor 9 exige Node 24, así que todo el proyecto usa Node 24 (`.nvmrc`).
- **Keystore.** No se generó en esta sesión: una llave de firma con su contraseña no se manda por
  mensajes ni correo. `docs/FIRMA.md` explica cómo crearla.

## Jefes, rachas e insignias

- **Frase del jefe.** Se elige una frase cuyas letras ya están aprendidas y que no pase de un
  máximo de letras que crece con cada jefe (6, 9, 12… hasta 16). Si ninguna frase sirve, se arma
  con palabras de la lista; si tampoco, con grupos de letras conocidas.
- **Velocidad objetivo del jefe.** 5 WPM en el primero y 2 más en cada jefe siguiente, hasta 20.
- **Tiempo límite.** La duración de la frase a la velocidad objetivo, por 2,5, más 4 s de margen.
  Para 3 estrellas hay que terminar en el 70 % del límite.
- **Errores en el jefe.** Una letra mal enviada no termina el nivel: se repite. Tras dos fallos
  seguidos en la misma letra se muestra su patrón como pista. Cuenta para la precisión.
- **Racha.** Un día cuenta si se pasa al menos un nivel (1 estrella o más), según la fecha local
  del teléfono. Saltarse un día la reinicia.
- **Insignias (12):** primer contacto, señal limpia (nivel con 3 estrellas), perfeccionista,
  primer jefe, operador de radio, telegrafista, rachas de 3, 7 y 30 días, media placa, placa grabada y
  placa encendida (el premio final, con las 26 letras dominadas).

## Fase 4

- **Práctica libre.** Tres modos: texto → Morse, Morse → texto (con botones para punto, raya,
  fin de letra y fin de palabra) y manipulador libre, que separa palabras tras una pausa de unas 7
  unidades.
- **Ícono y splash.** Dibujados en SVG (`assets/*.svg`): la placa con su agujero de llavero y la
  letra A (punto, pista, raya). Los PNG y los recursos de Android se generan con
  `@capacitor/assets` (`npm run assets`). El mismo SVG es el favicon de la demo web.
- **Accesibilidad.** Al cambiar de pantalla el foco pasa al título, para que los lectores de
  pantalla lo anuncien. Los nodos de la placa se pueden elegir con teclado, el manipulador
  responde a la barra espaciadora y las animaciones se apagan con `prefers-reduced-motion`.
- **Capturas.** En este entorno no se pudo abrir un navegador, así que no hay capturas de la app
  ni GIF. El README muestra la placa renderizada desde el mismo componente SVG de la app
  (`docs/img/`). Queda pendiente agregar capturas reales del teléfono.
