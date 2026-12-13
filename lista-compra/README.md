# Lista de la Compra

Lista de la compra compartida que se sincroniza al momento entre Android e iPhone. Se instala en la pantalla de inicio como una app, funciona sin conexión (los cambios se guardan y se envían al recuperarla), ordena los productos por secciones del súper, pone un emoji a cada producto y debajo del buscador muestra lo que más añadís.

Todo es gratis: GitHub Pages aloja la app y Firebase (plan gratuito Spark) guarda la lista.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La pantalla de la app |
| `app.js` | Lógica: añadir, marcar, borrar, sincronizar, compartir |
| `emoji.js` | Diccionario de productos → emoji y sección (se puede ampliar) |
| `config.js` | **Lo único que tienes que editar**: la configuración de Firebase |
| `sw.js`, `manifest.webmanifest`, `icons/` | Lo que la hace instalable y usable sin conexión |
| `firestore.rules` | Reglas de seguridad para pegar en Firebase |

## 1. Firebase (unos 10 minutos)

1. Entra en <https://console.firebase.google.com> con tu cuenta de Google y pulsa **Crear proyecto**. Llámalo, por ejemplo, `lista-compra`. Google Analytics no hace falta.
2. En la portada del proyecto, pulsa el icono **Web `</>`**, ponle un nombre (`lista`) y **no** marques Firebase Hosting. Pulsa **Registrar app**.
3. Te enseñará un bloque `const firebaseConfig = { apiKey: ..., ... }`. Copia esos valores dentro de `config.js` (respetando el formato del archivo).
4. Menú lateral **Compilación → Authentication → Comenzar → Método de acceso → Anónimo → Habilitar → Guardar**.
5. Menú lateral **Compilación → Firestore Database → Crear base de datos**. Elige una ubicación europea (por ejemplo `europe-southwest1`, Madrid) y **modo de producción**.
6. En Firestore, pestaña **Reglas**: borra lo que haya, pega el contenido de `firestore.rules` y pulsa **Publicar**.

## 2. GitHub Pages (unos 5 minutos)

1. En <https://github.com> pulsa **New repository**. Nombre: `lista-compra`. Visibilidad: **Public** (GitHub Pages gratis lo exige). **Create repository**.
2. Pulsa **uploading an existing file** y arrastra todos los archivos y la carpeta `icons` (con `config.js` ya editado). **Commit changes**.
3. **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. En uno o dos minutos la app estará en `https://TU-USUARIO.github.io/lista-compra/`.
5. De vuelta en Firebase: **Authentication → Configuración → Dominios autorizados → Agregar dominio** → `TU-USUARIO.github.io`.

## 3. Instalarla en los móviles

**Tú (Android, Chrome)**
1. Abre `https://TU-USUARIO.github.io/lista-compra/` → **Crear lista nueva**.
2. Pulsa **Enviar enlace** y mándaselo a tu novia (WhatsApp, etc.).
3. Menú **⋮ → Instalar aplicación** (o **Añadir a pantalla de inicio**).

**Tu novia (iPhone, Safari)**
1. Abre el enlace en **Safari** (no dentro de WhatsApp: pulsa «Abrir en Safari» si hace falta).
2. Botón **Compartir → Añadir a pantalla de inicio**.
3. Abre la app desde el icono. Si le pide unirse a una lista, que pegue el mismo enlace y pulse **Unirme**: en iPhone la app instalada guarda sus datos aparte de Safari, así que a veces hay que hacerlo una vez.

La primera vez que se abre necesita conexión; después funciona también sin ella.

## Cómo se usa

- Escribe y pulsa **Añadir**. Puedes poner cantidad: `2 kg patatas`, `huevos x12`, `3 latas atún`.
- El emoji y la sección se ponen solos; si la sección no es la que quieres, cámbiala en el desplegable antes de añadir.
- Toca el círculo para marcarlo como comprado, el nombre para editarlo y la **×** para borrarlo (con **Deshacer**).
- **Vaciar comprados** al terminar la compra.
- Los botones bajo el buscador son lo que más añadís, ordenado por frecuencia (los primeros días salen unos básicos hasta que haya historial). Si escribes, se filtran.

## Seguridad

Cada lista tiene un código largo y aleatorio. Quien tenga el enlace puede ver y editar esa lista, así que pásaselo solo a quien quieras. Las reglas de Firestore impiden ver qué otras listas existen.

## Cambiar algo más adelante

- **Añadir emojis o productos**: edita `emoji.js` (cada línea es emoji, sección y palabras clave).
- Tras subir cambios, abre `sw.js` y sube la versión (`compra-v1` → `compra-v2`) para que los móviles se actualicen.
