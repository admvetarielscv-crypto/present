# Tengo algo para ti…

Página web interactiva de cumpleaños — experiencia progresiva con cartas selladas, sobre lacrado y sorpresa final.

## Requisitos previos para publicar

Antes de subirla, necesitas **tres cosas**:

### 1. La foto (`assets/photo.jpg`)
Coloca la foto de ella en `assets/photo.jpg`. Se mostrará dentro de una polaroid en la carta #02. Formato recomendado: JPG, orientación vertical, al menos 600px de ancho.

### 2. La canción (`assets/song.mp3`)
Coloca el archivo MP3 en `assets/song.mp3`. Se reproducirá con el reproductor personalizado en la carta #03.

### 3. Personalizar el nombre y los textos
Edita `scripts/config.js`:

```js
const CONFIG = {
  name: 'Ana',  // ← cambia {{NOMBRE}} por el nombre real
  // ...
};
```

Todos los textos de la experiencia están en ese archivo. Puedes modificar cualquier string sin tocar HTML ni CSS.

## Probar localmente

Abre `index.html` directamente en el navegador, o usa un servidor local:

```bash
npx serve .
# o
python3 -m http.server 8000
```

## Publicar en Vercel

### Opción A: GitHub + Vercel
1. Crea un repo con estos archivos
2. Importa el repo en [vercel.com](https://vercel.com)
3. Despliegue automático

### Opción B: Vercel CLI
```bash
npx vercel --prod
```

El `vercel.json` ya está configurado con headers de caché para los assets.

## Estructura

```
├── index.html          ← Shell HTML (secciones/estados)
├── styles/
│   ├── tokens.css      ← Paleta, tipografía, spacing, motion
│   └── main.css        ← Layout, spotlight, tarjetas, polaroid, sobre, luciérnagas
├── scripts/
│   ├── config.js       ← ¡Todos los textos aquí! Edita este para personalizar
│   └── main.js         ← Máquina de estados, localStorage, interacciones
├── assets/
│   ├── photo.jpg       ← La foto (añádela tú)
│   └── song.mp3        ← La canción (añádela tú)
└── vercel.json
```

## Cómo funciona

La experiencia es una máquina de estados lineal:

0. Intro
1. Primera revelación (Feliz cumpleaños)
2. Puente + 3 cartas selladas (se abren en cualquier orden)
3. "Casi todo" + sobre lacrado
4. Carta personal
5. Pantalla final con luciérnagas

El progreso se guarda en `localStorage` del navegador. Si ella recarga, verá el botón **"Continuar donde lo dejaste"** en la pantalla inicial.
