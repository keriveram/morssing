# Arquitectura

Morssing está dividido en cuatro capas. Cada una solo depende de las que están debajo:

```
src/ui          Preact + @preact/signals: pantallas, placa SVG, manipulador
  │
src/io          Navegador y Capacitor: Web Audio, vibración, almacenamiento
  │
src/core        Motor de aprendizaje genérico, TypeScript puro
  │
src/alphabets   Sistemas de escritura concretos (hoy: morse), TypeScript puro
```

- **`src/alphabets/morse`** tiene todo lo que es propio del Morse: la tabla de códigos y la
  normalización de texto (`code.ts`), el árbol que dibuja la placa (`tree.ts`), los tiempos PARIS
  y el calendario de tonos (`timing.ts`), el detector de puntos y rayas (`keyer.ts`), las frases
  de los jefes (`phrases.ts`) y el módulo `morseAlphabet`, que implementa `AlphabetModule`.
- **`src/core`** no sabe nada del Morse. Construye niveles (`levels.ts`), arma ejercicios
  (`exercises.ts`), puntúa con estrellas (`scoring.ts`), guarda el progreso (`progress.ts`) y
  calcula jefes, rachas e insignias (`boss.ts`, `streak.ts`, `badges.ts`). Todo lo que necesita
  de un sistema de escritura lo pide a través de `AlphabetModule`.
- **`src/io`** envuelve lo que depende de la plataforma: `audio.ts` (tonos programados sobre el
  reloj de `AudioContext`, con rampas de 5 ms), `haptics.ts` (Capacitor Haptics en Android,
  Vibration API en la web) y `storage.ts` (Capacitor Preferences, que en la web usa
  `localStorage`).
- **`src/ui`** son las pantallas. El estado global vive en signals (`state.ts`) y se guarda solo
  cuando cambia.

ESLint hace cumplir la separación: dentro de `src/core` y `src/alphabets` está prohibido importar
Preact, Capacitor, `src/ui` o `src/io` (regla `no-restricted-imports` en `eslint.config.js`).
Por eso el motor se prueba con Vitest sin navegador.

## `AlphabetModule`: el punto de enchufe

`src/core/alphabet.ts` define el contrato entre el motor y un sistema de escritura:

| Miembro            | Para qué lo usa el motor                                        | En Morse                      |
| ------------------ | --------------------------------------------------------------- | ----------------------------- |
| `id`, `name`       | Identificar el módulo y separar el progreso guardado            | `morse`, `Código Morse`       |
| `glyphs`           | Lista de lo que se enseña: `{ id, label, code }`                | 26 letras, `code` = `".-"`    |
| `lessons`          | Orden de enseñanza, 1–2 glifos nuevos por lección               | E T · I A · N M · …           |
| `phrases`, `words` | Material para los niveles jefe                                  | Frases cortas en español      |
| `glyph(id)`        | Buscar un glifo                                                 |                               |
| `normalize(text)`  | Reducir texto libre a lo que el sistema puede representar       | Quita tildes, ñ → n, solo A–Z |
| `matches(id, x)`   | Decidir si lo que produjo el usuario corresponde al glifo       | `x === ".-"`                  |
| `path(id)`         | Camino en el mapa hasta el glifo (ejercicio Camino, resaltados) | Prefijos en el árbol          |
| `duration(id)`     | Tamaño relativo del glifo, para dimensionar tiempos y jefes     | Unidades PARIS + pausa        |

Con eso el motor arma niveles, intercala repasos, coloca jefes, puntúa, guarda qué glifos están
aprendidos o dominados y decide las insignias, sin saber qué es un punto o una raya.

### Cómo se enchufaría otro sistema

Ejemplo: el alfabeto dactilológico de una lengua de señas (deletrear con la mano). **No está
implementado**; esto describe qué haría falta.

1. **Módulo** en `src/alphabets/dactilologico/` que exporte un `AlphabetModule`:
   - `glyphs`: una entrada por letra; `code` sería el identificador de la configuración de mano
     (por ejemplo `"A"`, `"B"`, `"LL"`), y el `label` la letra.
   - `lessons`: el orden de enseñanza que proponga quien diseñe el curso (por ejemplo, de las
     configuraciones estáticas a las que tienen movimiento).
   - `normalize`: las reglas propias de esa lengua (si la ñ o la ll son letras propias, no se
     reducen como en Morse).
   - `matches`: compara lo que produjo el método de entrada con `code`.
   - `path`: si el sistema no tiene un árbol, puede devolver `[id]`; el ejercicio Camino se
     desactiva para ese módulo.
   - `duration`: 1 para cada letra estática, más para las que tienen movimiento.
2. **Entrada y salida** en `src/io`: en lugar de tonos y vibración, imágenes o videos de cada
   configuración; como entrada, elegir entre opciones (el ejercicio Reconocer ya funciona así).
3. **Componentes** en `src/ui`: la placa y el manipulador son propios del Morse. Un sistema nuevo
   necesita su propio "mapa" de progreso y su componente de respuesta; las pantallas de nivel,
   resultados, insignias y ajustes se pueden reutilizar.
4. **Progreso**: se guarda por id de glifo; para varios módulos a la vez, la clave de guardado
   llevaría el `id` del módulo.

Lo que no cambia: `levels.ts`, `exercises.ts`, `scoring.ts`, `progress.ts`, `boss.ts`,
`streak.ts` y `badges.ts`, y sus pruebas.

## Flujo de un nivel

1. `buildLevels(alphabet, { bossEvery })` arma la lista de niveles (lecciones y jefes).
2. En la pantalla **Lección** se presentan los glifos nuevos con su camino resaltado, sonido y
   vibración.
3. `buildExercises(level, rng, { kinds })` mezcla ejercicios Reconocer, Transmitir y Camino,
   sobre todo de los glifos nuevos y con repaso de los anteriores.
4. Cada respuesta llama `recordAttempt`; al final `recordLevel` guarda estrellas y tiempo, y
   `awardBadges` y `registerActivity` actualizan insignias y racha.
5. La placa del inicio se pinta con `glyphState` de cada letra: apagada, grabada o encendida.

## Tiempos del Morse

- Unidad = 1200 / WPM ms (palabra PARIS).
- Punto 1 unidad, raya 3, pausa entre símbolos 1, entre letras 3, entre palabras 7.
- El manipulador (`Keyer`) clasifica cada pulsación: raya si dura más de `dashThreshold`
  unidades (2 por defecto, ajustable o calibrable), y cierra la letra tras `letterGap` unidades
  de silencio (3 por defecto).
- La calibración toma 5 puntos y 5 rayas y pone el umbral en la media geométrica de sus medianas.

## Android

Capacitor envuelve el build de Vite (`vite build --mode android`, con rutas relativas). La
carpeta `android/` está en el repo; la firma la hace la Action `release.yml` con un keystore que
solo existe en los secrets del repositorio. Ver [`FIRMA.md`](FIRMA.md).
