# Porfolio de Jesús Canicio Ruiz

[Web publicada](https://porfolio-omega-puce.vercel.app/) · [Perfil de GitHub](https://github.com/JesusCaRu)

Porfolio bilingüe en React, TypeScript y Tailwind CSS. La portada incluye Pinoso Run, un minijuego de pixel art dibujado en Canvas. Toca la pantalla o pulsa espacio con el juego enfocado para saltar. La partida se pausa al salir de la vista y el récord se guarda en el navegador.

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

La compilación comprueba los tipos y genera los archivos estáticos en `dist`. Vite muestra la URL de la vista previa en la terminal.

Antes de publicar, revisa el menú móvil, ambos idiomas y temas, los filtros, el certificado y la descarga del CV. La paleta de comandos se abre con Ctrl + K o ⌘ + K. Se puede recorrer con las flechas y cerrar con Escape.

## Contenido

- `constants.tsx` contiene la información de contacto, la experiencia, los estudios y los textos en español e inglés.
- `projects.ts` define los proyectos, las tecnologías, los detalles técnicos y los enlaces a sus repositorios.
- `skills.ts` agrupa competencias y ejemplos en los dos idiomas. La propiedad `featured` selecciona las que se muestran al entrar.
- `public/` contiene el CV en español, las imágenes y el certificado.
- `styles.css` define los temas, la tipografía local y las adaptaciones para pantallas pequeñas y movimiento reducido.

El formulario envía los datos a FormSubmit. Para probarlo sin enviar correo, intercepta la petición POST y simula respuestas con `success` a `true` y `false`. Vercel Analytics se activa en producción fuera de localhost y 127.0.0.1.
