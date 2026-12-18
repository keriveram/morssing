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
