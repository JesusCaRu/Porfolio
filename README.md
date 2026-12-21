# Porfolio de Jesús Canicio Ruiz

[Web publicada](https://porfolio-omega-puce.vercel.app/) · [Perfil de GitHub](https://github.com/JesusCaRu)

Porfolio bilingüe en React, TypeScript y Tailwind CSS. La portada incluye Sierra Shift, un juego de carreras con cinco circuitos. La consola muestra una imagen WebP estática. Al pulsar «Jugar» se descarga el juego y «Despegar» inicia la animación. Perder el foco pausa la partida. Cerrar el diálogo detiene el juego y libera el audio.

## Sierra Shift

Usa las flechas laterales o A y D para cambiar de carril, espacio para saltar y P para pausar. En móvil puedes deslizar el dedo o usar los botones. El sonido es opcional. Cada cinco cristales se carga un escudo que absorbe un golpe.

Cada circuito concede una estrella al llegar, otra por alcanzar el objetivo de cristales y otra por terminar con las tres vidas. El navegador guarda la mejor puntuación de cada circuito en `sierra-shift-v1`. Los recorridos y las reglas están en `components/sierra/race.ts`. Con Node.js 24 puedes ejecutar las pruebas con `pnpm test`.

## Desarrollo

El proyecto usa Node.js y pnpm. La versión de desarrollo se abre en [127.0.0.1:3000](http://127.0.0.1:3000).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Verificación

```sh
pnpm typecheck
pnpm build
pnpm preview --host 127.0.0.1
```

La compilación comprueba los tipos y genera los archivos estáticos en `dist`. Vite muestra la URL de la vista previa en la terminal. Para revisar el SEO utiliza la compilación de producción con `pnpm preview`.

## SEO e idiomas

El idioma lo determina la URL. La raíz sirve la versión española y `/en/` la inglesa. El selector conserva el ancla de la sección. Durante `pnpm build`, `prerender.tsx` genera ambas páginas con su contenido, metadatos, enlaces entre idiomas y datos estructurados. También genera `robots.txt` y `sitemap.xml`. Si cambia el dominio público, actualiza `site` en ese archivo.

El favicon vectorial está en `public/favicon.svg`. Las versiones PNG e ICO y el icono para iOS están en `public/`. Las imágenes para compartir en redes se encuentran en `public/images/jesus-canicio-{es,en}.png`.

Antes de publicar, revisa el menú móvil, ambos idiomas y temas, los filtros, el certificado y la descarga del CV. La paleta de comandos se abre con Ctrl + K o ⌘ + K. Se puede recorrer con las flechas y cerrar con Escape.

## Contenido

- `constants.tsx` contiene la información de contacto, la experiencia, los estudios y los textos en español e inglés.
- `projects.ts` define los proyectos, las tecnologías, los detalles técnicos y los enlaces a sus repositorios.
- `skills.ts` agrupa competencias y ejemplos en los dos idiomas. La propiedad `featured` selecciona las que se muestran al entrar.
- `public/` contiene el CV en español, las imágenes y el certificado.
- `styles.css` define los temas, la tipografía local y las adaptaciones para pantallas pequeñas y movimiento reducido.

El formulario envía los datos a FormSubmit. Para probarlo sin enviar correo, intercepta la petición POST y simula respuestas con `success` a `true` y `false`. Vercel Analytics se activa en producción fuera de localhost y 127.0.0.1.
