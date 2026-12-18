# Morssing

[![CI](https://github.com/keriveram/morssing/actions/workflows/ci.yml/badge.svg)](https://github.com/keriveram/morssing/actions/workflows/ci.yml)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-c9a23f.svg)](LICENSE)

Aprende código Morse jugando. La app dibuja el árbol del Morse como una placa negra con grabados
de latón: cada letra que dominas se enciende, hasta que la placa entera brilla.

**Demo web:** https://keriveram.github.io/morssing/ · **APK para Android:**
[Releases](https://github.com/keriveram/morssing/releases)

<p align="center">
  <img src="docs/img/placa.png" alt="Placa de Morssing con las primeras letras encendidas" width="360" />
  <img src="docs/img/placa-completa.png" alt="Placa completa encendida" width="360" />
</p>

[English below](#english)

## Cómo se juega

- **La placa es el mapa.** Desde la antena, a la derecha los puntos siguen hacia la derecha
  (E → I → S → H) y las rayas bajan; a la izquierda las rayas siguen hacia la izquierda
  (T → M → O) y los puntos bajan. Para llegar a una letra recorres su código.
- **Lecciones** de 1 o 2 letras nuevas, de las más cortas a las más largas, con el camino
  resaltado, el sonido y la vibración.
- **Tres ejercicios:**
  - _Reconocer:_ escuchas una letra y eliges cuál es.
  - _Transmitir:_ la envías con el manipulador (toque corto = punto, largo = raya).
  - _Camino:_ tocas en la placa el nodo donde está la letra.
- **Jefes** cada 5 niveles: una frase corta en español contra el reloj, más rápida a medida que
  avanzas.
- **Recompensas:** hasta 3 estrellas por nivel (aciertos y tiempo), racha de días, 12
  insignias y, como premio final, la placa completa encendida.
- **Práctica libre:** traductor texto ↔ Morse con sonido y manipulador libre.
- **Ajustes:** velocidad (WPM), tono, volumen, vibración, calibración del manipulador y
  reiniciar progreso.

Funciona sin internet y no tiene servidor: el progreso se guarda solo en el teléfono.

## Instalar en Android

1. En el teléfono, abre [Releases](https://github.com/keriveram/morssing/releases) y descarga el
   archivo `morssing-vX.Y.Z.apk` de la versión más reciente.
2. Ábrelo desde las descargas. Android va a decir que el navegador no tiene permiso para
   instalar apps de **origen desconocido**: toca **Configuración**, activa **Permitir de esta
   fuente** y vuelve.
3. Toca **Instalar**. Si Play Protect muestra un aviso porque la app no viene de Play Store, toca
   **Más detalles → Instalar de todas formas**.

Ese aviso aparece con cualquier APK que no venga de Play Store. Las versiones nuevas se instalan
encima de la anterior y conservan el progreso, porque todas van firmadas con la misma llave.

Requiere Android 8.0 o superior.

## Tecnología

- [Vite](https://vite.dev) + TypeScript + [Preact](https://preactjs.com) con
  [@preact/signals](https://github.com/preactjs/signals).
- [Capacitor](https://capacitorjs.com) para Android, con Haptics y Preferences.
- Web Audio: los tonos se programan sobre el reloj del `AudioContext`, con rampas de 5 ms para que
  no chasqueen; la vibración va sincronizada con el sonido.
- Tipografía [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed) (OFL), incluida
  en la app.
- [Vitest](https://vitest.dev), ESLint y Prettier.

La placa es un SVG cuyas posiciones salen del propio árbol del Morse, así que se adapta de 360 px
a pantallas anchas.

## Arquitectura

```
src/alphabets/morse   tabla, árbol, tiempos, manipulador, frases (TypeScript puro)
src/core              motor genérico: niveles, ejercicios, estrellas, progreso, jefes, insignias
src/io                Web Audio, vibración, almacenamiento
src/ui                pantallas y componentes en Preact
```

El motor solo conoce la interfaz `AlphabetModule`, de modo que otro sistema (por ejemplo el
alfabeto dactilológico de una lengua de señas) podría enchufarse sin tocarlo. Detalles en
[docs/ARQUITECTURA.md](docs/ARQUITECTURA.md); las decisiones de diseño, en
[docs/DECISIONES.md](docs/DECISIONES.md).

## Desarrollo

Requiere Node 24 (ver `.nvmrc`).

```bash
npm install
npm run dev          # servidor local
npm test             # pruebas con Vitest
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm run build        # demo web en dist/
npm run cap:sync     # build para Android y copia a android/
npm run android      # abre el proyecto en Android Studio
npm run assets       # regenera ícono y splash desde assets/
```

### Publicar una versión

- **Demo web:** cada push a `main` la publica en GitHub Pages (Action `pages.yml`).
- **APK:** al subir un tag `vX.Y.Z`, la Action `release.yml` compila el APK, lo firma y lo sube a
  Releases. La firma necesita cuatro secrets del repositorio; cómo crearlos está en
  [docs/FIRMA.md](docs/FIRMA.md).

## Licencia

[MIT](LICENSE). Barlow Condensed se distribuye bajo la SIL Open Font License.

---

## English

**Morssing** is an Android app (and web demo) for learning Morse code by playing. The Morse tree
is drawn as a matte black plate with brass engravings, like a printed circuit board: dots are
round pads, dashes are rectangular pads, joined by traces. Every letter you master lights up,
until the whole plate glows.

- **Lessons** introduce one or two letters at a time, shortest codes first, with the path on the
  plate highlighted, sound and vibration.
- **Exercises:** _Recognize_ (hear a letter, pick it), _Transmit_ (send it with an on-screen
  straight key: short press = dot, long press = dash) and _Path_ (tap the node where the letter
  lives on the plate).
- **Boss levels** every five levels: a short Spanish phrase against the clock, with the target
  speed rising as you progress.
- **Rewards:** up to three stars per level, a daily streak, 12 badges and the fully lit plate as
  the final prize.
- **Free practice:** text ↔ Morse translator with sound, plus free keying.
- Fully offline, no backend; progress is stored on the device.

**Install:** download `morssing-vX.Y.Z.apk` from
[Releases](https://github.com/keriveram/morssing/releases), open it, and allow installs from
this source when Android warns about _unknown sources_. Android 8.0+.

**Stack:** Vite, TypeScript, Preact + signals, Capacitor (Haptics, Preferences), Web Audio,
Vitest. The learning engine in `src/core` is pure TypeScript and only talks to an
`AlphabetModule` interface, so another writing system could plug in without changes to the
engine — see [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) (in Spanish).

**Develop:** Node 24, then `npm install`, `npm run dev`, `npm test`. Releases are built and
signed by GitHub Actions when a `vX.Y.Z` tag is pushed; see [docs/FIRMA.md](docs/FIRMA.md).

Licensed under [MIT](LICENSE).
