# Firma del APK y primer release

El APK de Android se compila y se firma en GitHub Actions (`.github/workflows/release.yml`)
cada vez que se sube un tag `vX.Y.Z`. La firma necesita un **keystore**: un archivo con la llave
privada de la app. Ese archivo y su contraseña **nunca** van al repositorio (el `.gitignore` ya
excluye `*.jks`, `*.keystore` y `key.properties`); viven solo en tu computador, en tu copia de
respaldo y en los _secrets_ del repositorio.

> **Guarda una copia del keystore y de la contraseña en un lugar seguro** (por ejemplo, un gestor
> de contraseñas o una memoria USB que no pierdas). Android solo acepta actualizaciones firmadas
> con la misma llave: si la pierdes, no podrás actualizar la app en los celulares donde ya está
> instalada y habrá que desinstalarla para poner una versión nueva.

Datos del keystore:

| Campo      | Valor                                                            |
| ---------- | ---------------------------------------------------------------- |
| Formato    | PKCS12                                                           |
| Alias      | `morse`                                                          |
| Algoritmo  | RSA 2048                                                         |
| Validez    | 10000 días (unos 27 años)                                        |
| Contraseña | la eliges tú (mínimo 6 caracteres; mejor 20 o más, sin espacios) |

En PKCS12 la contraseña de la llave es la misma del almacén, así que usarás la misma en los dos
secrets de contraseña.

## Opción A: en tu computador con `keytool`

`keytool` viene con cualquier JDK (Java 17 o 21). Si tienes Android Studio, ya lo tienes:

- **Windows:** `C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe`
- **Linux:** `~/android-studio/jbr/bin/keytool` (o `sudo apt install openjdk-21-jre-headless`)

1. Abre una terminal en una carpeta **fuera** del repositorio (por ejemplo `Documentos/llaves`).
2. Ejecuta (en Windows, si `keytool` no está en el PATH, pon la ruta completa de arriba entre comillas):

   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore morssing-release.keystore -alias morse -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Morssing, O=keriveram, C=CO"
   ```

   Te pedirá la contraseña dos veces. No se ve mientras la escribes; es normal.

3. Pásalo a base64 (una sola línea de texto que cabe en un secret):

   - **Linux:**

     ```bash
     base64 -w 0 morssing-release.keystore > keystore.b64
     ```

   - **Windows (PowerShell):**

     ```powershell
     [Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\morssing-release.keystore")) | Set-Content -NoNewline keystore.b64
     ```

4. Abre `keystore.b64` con un editor de texto: su contenido es el valor de
   `ANDROID_KEYSTORE_BASE64`. Borra `keystore.b64` cuando hayas creado el secret (el
   `.keystore` sí lo guardas).

## Opción B: en Google Colab, sin instalar nada

1. Entra a <https://colab.research.google.com>, crea un cuaderno nuevo y pega esta celda:

   ```python
   import base64, getpass, subprocess
   from google.colab import files

   subprocess.run("apt-get -qq install -y openjdk-17-jre-headless > /dev/null", shell=True, check=True)
   pw = getpass.getpass("Contraseña del keystore (mínimo 6 caracteres): ")
   subprocess.run([
       "keytool", "-genkeypair", "-storetype", "PKCS12",
       "-keystore", "morssing-release.keystore", "-alias", "morse",
       "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000",
       "-dname", "CN=Morssing, O=keriveram, C=CO",
       "-storepass", pw, "-keypass", pw,
   ], check=True)
   with open("morssing-release.keystore", "rb") as src, open("keystore.b64", "w") as dst:
       dst.write(base64.b64encode(src.read()).decode())
   del pw
   files.download("morssing-release.keystore")
   files.download("keystore.b64")
   ```

2. Ejecútala. Escribe la contraseña en la casilla que aparece (no queda guardada en el
   cuaderno). Se descargan los dos archivos.
3. Al terminar, en el menú **Entorno de ejecución → Desconectar y borrar el entorno de
   ejecución**, para que no quede copia en Colab. No compartas ese cuaderno.

## Crear los secrets en GitHub (desde el navegador)

En <https://github.com/keriveram/morssing>: **Settings → Secrets and variables → Actions →
New repository secret**. Crea estos cuatro, con estos nombres exactos:

| Nombre                      | Valor                               |
| --------------------------- | ----------------------------------- |
| `ANDROID_KEYSTORE_BASE64`   | todo el contenido de `keystore.b64` |
| `ANDROID_KEYSTORE_PASSWORD` | la contraseña que elegiste          |
| `ANDROID_KEY_ALIAS`         | `morse`                             |
| `ANDROID_KEY_PASSWORD`      | la misma contraseña                 |

GitHub los cifra y nadie (ni tú) puede volver a leerlos; solo la Action los usa. Por eso la
copia de respaldo del keystore es la que importa.

## Lanzar el primer release (v0.1.0)

Cuando existan los cuatro secrets, crea el tag `v0.1.0` de cualquiera de estas formas:

- **Terminal:**

  ```bash
  git pull
  git tag v0.1.0
  git push origin v0.1.0
  ```

- **Navegador:** **Releases → Draft a new release → Choose a tag**, escribe `v0.1.0`, elige
  **Create new tag on publish**, ponle título y pulsa **Publish release**. La Action adjunta el
  APK a ese release cuando termina.

En la pestaña **Actions** verás correr "Release APK" (tarda unos minutos). Al terminar, el
archivo `morssing-v0.1.0.apk` queda en **Releases**. Si el tag ya existía antes de crear los
secrets, puedes repetir la compilación en **Actions → Release APK → Run workflow** escribiendo
el tag.

Para versiones siguientes basta con otro tag (`v0.2.0`, `v1.0.0`…). El `versionCode` de Android
se calcula solo a partir del tag (`v1.2.3` → `10203`), así que cada tag nuevo debe ser mayor que
el anterior.
