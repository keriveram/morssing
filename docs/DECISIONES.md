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
