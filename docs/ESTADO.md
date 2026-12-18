# Estado del proyecto

Resumen al cierre de la sesión de construcción del 18 de diciembre de 2026.

## Fases

| Fase | Contenido                                                                                                                                             | Estado    |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| 0    | Vite + TS + Preact, ESLint, Prettier, Vitest, MIT, `.gitignore`, CI, README base                                                                      | Completa  |
| 1    | Módulo Morse con pruebas, placa SVG, audio y vibración, motor de niveles, Lección, Reconocer, progreso guardado, Capacitor, Actions de APK y de Pages | Completa¹ |
| 2    | Transmitir (con pruebas de tiempos), Camino, ajustes y calibración                                                                                    | Completa  |
| 3    | Jefes contra el reloj, racha de días, 12 insignias, placa encendida como premio final                                                                 | Completa  |
| 4    | Práctica libre, ícono y splash, accesibilidad, README final en español e inglés                                                                       | Completa² |

¹ El código está listo, pero la demo web y el APK necesitan los pasos de la última sección.
² Sin capturas reales ni GIF: aquí no se pudo abrir un navegador. El README usa imágenes de la
placa generadas desde el mismo componente de la app.

69 pruebas de Vitest pasan; CI (lint, formato, tipos, pruebas y build) está en verde.

## Lo que no se pudo probar

- **El APK nunca se compiló.** En este entorno no hay Android SDK. La Action `release.yml` está
  escrita, pero su primera ejecución real será la del primer tag. Si falla, el log de la Action
  dice en qué paso.
- **La app no se abrió en un navegador ni en un teléfono.** Las pantallas solo se probaron con
  pruebas automáticas (jsdom). Conviene revisar en el teléfono el sonido, la vibración y la
  sensación del manipulador.
- **La demo web no se ha publicado** porque GitHub Pages no está activado (el build sí funciona).

## Decisiones propias

Todas están en [DECISIONES.md](DECISIONES.md). Las principales:

- F va a la derecha de U (no debajo) para respetar la regla de la placa: en el lado derecho los
  puntos siguen a la derecha.
- 13 lecciones de 2 letras y 4 jefes (niveles 5, 10, 15 y uno final): 17 niveles.
- Estrellas: 60 % de aciertos para pasar, 80 % para 2, 95 % y dentro del tiempo para 3.
- Una letra se "graba" al pasar su lección y se "enciende" con 7 aciertos de sus últimos 8.
- Valores por defecto: 12 WPM, 650 Hz, raya si la pulsación pasa de 2 unidades, letra cerrada
  tras 3 unidades de silencio (las dos cosas ajustables).
- Jefes: de 5 a 20 WPM, frases de 6 a 16 letras, tiempo límite de 2,5 veces la duración más 4 s.
- La carpeta `android/` está en el repo; la firma se configura solo con variables de entorno.
- No se generó el keystore (ver abajo).

## Lo que te toca hacer

1. **Crear la llave de firma y los 4 secrets.** Sigue [FIRMA.md](FIRMA.md) (con `keytool` o con
   Google Colab). Los secrets se llaman `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`,
   `ANDROID_KEY_ALIAS` y `ANDROID_KEY_PASSWORD`. Guarda una copia del archivo `.jks` y de su
   contraseña en un lugar tuyo y seguro (un gestor de contraseñas): si se pierde, las
   actualizaciones del APK ya no se podrán instalar encima de la versión anterior.
2. **Activar GitHub Pages.** En el repo: Settings → Pages → Source: **GitHub Actions**. Luego en
   Actions → **Deploy web demo** → **Re-run all jobs**. La demo queda en
   https://keriveram.github.io/morssing/.
3. **Crear el tag `v0.1.0`.** Después del paso 1: en Releases → **Draft a new release** → tag
   `v0.1.0` sobre `main` → **Publish**; o en Actions → **Release APK** → **Run workflow** con
   `v0.1.0`. La Action compila, firma y adjunta `morssing-v0.1.0.apk` a la release.
4. **Probar en el teléfono** e instalar el APK como dice el README.
5. Opcional: tomar capturas o un GIF en el teléfono y agregarlos al README.
