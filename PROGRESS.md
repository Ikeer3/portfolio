# PROGRESS

Seguimiento del portfolio de Iker Santos (interfaz estilo editor de código).
Permite retomar el trabajo en una conversación nueva sin perder el hilo.

## Estado actual

- **Fase actual:** 8 · Terminal y comandos, dividida en 8A (lógica, hecha), 8B (panel visible y atajos) y 8C (Tab, Problems y Output)
- **Fases completadas:** 1, 2, 3, 4, 5, 6, 7
- **Producción:** https://portfolio-iker-santos.vercel.app
- **Repositorio:** https://github.com/Ikeer3/portfolio

## Fases

| Fase                                           | Estado     |
| ---------------------------------------------- | ---------- |
| 1. Plan y configuración del proyecto           | Completada |
| 2. Sistema de diseño y temas                   | Pendiente  |
| 3. Estructura de la interfaz                   | Pendiente  |
| 4. Contenido y páginas                         | Pendiente  |
| 5. Paleta de comandos, atajos, menús y ajustes | Pendiente  |
| 6. Búsqueda real                               | Pendiente  |
| 7. Source control con la API de GitHub         | Pendiente  |
| 8. Terminal y comandos                         | Pendiente  |
| 9. Iker's Assistant                            | Pendiente  |
| 10. Juego, easter egg y cursor                 | Pendiente  |
| 11. Internacionalización (es/en)               | Pendiente  |
| 12. Vista simple                               | Pendiente  |
| 13. Adaptación móvil                           | Pendiente  |
| 14. Accesibilidad, rendimiento y pulido        | Pendiente  |
| 15. Despliegue en Vercel y README              | Pendiente  |

## Decisiones tomadas

- Plan inicial aprobado el 23-oct-2026.
- Stack: Vite + React + TypeScript estricto (SPA), Tailwind con variables CSS, Zustand, Fontsource, ESLint, Prettier y Vitest, despliegue en Vercel.
- ESLint fijado en la versión 9: `eslint-plugin-jsx-a11y` aún no admite la 10.
- Alias `@` apunta a `src/` (en TypeScript y en Vite).
- LinkedIn: se usa el enlace del prompt (`linkedin.com/in/iker-santos-insua/`), no el del CV.
- Paletas ajustadas respecto a los valores orientativos: barra de estado `#005fa3` y acento claro `#0b62b8`, para cumplir contraste ≥ 4.5:1.
- Repositorio del portfolio: `Ikeer3/portfolio`; ese valor va en `VITE_GITHUB_REPO` (formato propietario/repositorio), también configurado en Vercel.
- Los temas tienen una única fuente de verdad en `src/themes/`; `applyTheme()` vuelca los tokens como variables CSS y Tailwind las lee (`bg-bg`, `text-fg`, `text-accent`...).
- El tema se guarda en `localStorage` (clave `iker-portfolio:tema`) con `try/catch`; sin preferencia guardada se respeta el esquema del sistema.
- Fuentes autoalojadas con Fontsource: JetBrains Mono (cuerpo y código) y Bricolage Grotesque (titulares).
- Tamaños fluidos `text-display` y `text-title` con `clamp()`.
- Las pruebas exigen contraste WCAG AA (4.5:1) en 14 pares de color por tema.

- Estructura (fase 3): `TitleBar`, `MenuBar`, `ActivityBar`, `Sidebar` (con `FileTree`), `EditorArea` (`TabBar`, `Breadcrumbs`, `Editor`) y `StatusBar`, montados en `App.tsx`.
- Archivos del editor y carpetas definidos en `src/content/files.ts`; los textos de la interfaz en `src/content/es/ui.ts` (tipados con `UiStrings`, listos para añadir el inglés). Los componentes los leen con `useUi()`.
- Estado de pestañas y barra lateral en `src/store/workspace.ts`. Las pestañas no se recuerdan: arranca siempre con `home.tsx`.
- Al cerrar la pestaña activa se pasa a la vecina de la derecha o, si no hay, a la de la izquierda.
- Los controles cuya función llega más adelante (menús, buscador de la barra de título, Source control, Asistente, Ajustes) están como `aria-disabled` con el texto «Próximamente».
- Accesibilidad: pestañas con patrón WAI-ARIA (flechas, Inicio y Fin), árbol como listas con `aria-expanded`, foco visible global.
- CV en `public/CV_Iker_Santos.pdf`. El repositorio es público, así que el teléfono y el correo del CV quedan visibles en GitHub.

- Ajustes visuales pedidos tras la fase 3: iconos de la barra de actividad a 24 px; botones de ventana rojo, amarillo y verde con icono al pasar el cursor; selector de tema como ventana emergente (`ThemePicker`, rol `menu` con `menuitemradio`); iconos de tecnología en los archivos.
- Los colores de los botones de ventana son fijos (no dependen del tema).
- Iconos de archivo de Devicon (MIT) copiados en `src/assets/file-icons/`; Markdown recoloreado en gris; los iconos de JSON (llaves ámbar) y PDF son propios, porque el logotipo oficial de JSON (un remolino) no se reconocía como tipo de archivo. Atribución en `THIRD_PARTY_NOTICES.md`.
- CV: se mantiene el original con teléfono y correo en `public/CV_Iker_Santos.pdf` (decisión de Iker).

- Contenido (fase 4): todos los datos viven en `src/content/es/` (perfil, enlaces, proyectos, habilidades, experiencia) con tipos en `src/content/data-types.ts`; los componentes solo los muestran (`useContent()`). El inglés se añadirá en la fase 11.
- Páginas en `src/pages/` (una por archivo) montadas desde `src/pages/index.tsx`.
- Enlaces de contacto en un único array (`src/content/es/links.ts`); home, contacto y README lo leen.
- Habilidades: nivel siempre con etiqueta de texto más icono de barras, sin porcentajes. Multimedia y marketing en sección aparte, todo con soltura. Las tecnologías del portfolio no aparecen (hay una prueba que lo vigila).
- Proyectos: moodboard y blog se previsualizan en un marco de navegador con dirección localhost simulada. El iframe no se carga hasta pulsar «Ver vista previa» y lleva `sandbox` y `referrerPolicy="no-referrer"`; siempre hay enlace para abrir aparte.
- Formulario de contacto: validación visual completa, sin envío. La lógica de envío está aislada en `src/lib/contact/send.ts` (devuelve «no configurado»).
- Home: efecto de escritura en el eslogan (`TypingText`), desactivado con `prefers-reduced-motion`.
- Token de color `danger` añadido a los tres temas (probado con contraste AA).
- Lo del enfoque actual (página «Sobre mí») se ha redactado a partir de los niveles «aprendiendo» de Iker y de su informe de WP Credits.

- Correcciones tras revisar la fase 4: los textos `sr-only` se contienen en el área de scroll (`relative` en el panel del editor) para evitar una segunda barra vertical; cada pestaña monta su propio panel (`key`) y siempre empieza arriba; contenido alineado a la izquierda con menos margen (`max-w-5xl`, `px-6 py-6`); cifras de las estadísticas alineadas arriba.
- Home: tres frases (`profile.eslogans`) que se escriben y se borran en bucle (`src/lib/typing.ts` + `TypingText`). Con `prefers-reduced-motion` se muestra la primera, sin animación. Posible mejora de accesibilidad pendiente de decidir: un control para pausar la animación.
- Las vistas previas de moodboard y blog se abren como pestañas del editor (`preview:<idProyecto>`), a pantalla completa, con dirección `localhost` simulada. `describeTab()` describe cualquier pestaña (archivo o vista previa).

- Etiquetas (`Chip`): borde de acento atenuado que se enciende al pasar el cursor. En Experiencia el orden es formación, experiencia laboral, colaboraciones y certificaciones.
- Certificaciones: cada una es una tarjeta con miniatura en Experiencia que abre un visor en una pestaña (`certificate:<id>`) con la imagen a pantalla completa, descarga del PDF, «Abrir PDF en pestaña nueva», zoom (ajustar al ancho / tamaño real) y, si existe, enlace de verificación (solo Pearson). Datos en `src/content/es/experience.ts`; ficheros en `public/certificates/`.
- Para añadir otro certificado: copiar su PDF a `public/certificates/`, generar la imagen grande (1600 px) y la miniatura (480 px) con `pdftoppm -png -singlefile -scale-to-x 1600 -scale-to-y -1 archivo.pdf salida` y convertirlas a WebP, y añadir una entrada a `certificaciones`. Una prueba comprueba que los ficheros existen.
- Los PDF de los certificados incluyen el nombre completo y, en el de Pearson, un código de credencial; el repositorio es público (decisión de Iker).

- Fase 5: todas las acciones viven en un único registro (`src/lib/commands/definitions.ts`). Menús (`src/lib/menus.ts`), paleta (`src/lib/palette.ts`), ajustes y atajos leen de él, así que cualquier acción con atajo se puede lanzar también desde menú o paleta.
- Los comandos de fases futuras (`toggleTerminal`, `newTerminal`, `clearTerminal`, `openAssistant`, `simpleView`, `playSnake`) ya están registrados con `disponible: false`: se muestran como «Próximamente». Al implementar cada fase basta con poner `disponible: true` y conectar su `run`.
- Atajos (`src/lib/shortcuts/`): Ctrl/Cmd+P, B, K y acento grave (por `event.code === 'Backquote'`, que en teclado español es la tecla de º). Un atajo cuyo comando aún no existe NO se intercepta, para dejar al navegador su comportamiento. No se usan F11 ni Ctrl+Mayús+C porque no se pueden interceptar; F11 sale solo como referencia en el menú.
- Paneles superpuestos con `Overlay` (diálogo modal con foco atrapado, Escape y retorno del foco). Solo hay uno abierto a la vez (`src/store/overlays.ts`).
- Zoom: escala el tamaño de letra base de la página (70–150 %); todo el diseño está en `rem` (no usar `px` para tamaños de texto).
- Archivos recientes del menú Archivo: se guardan solo en memoria de la sesión (máximo cinco).
- Pantalla completa con la Fullscreen API; el estado se sincroniza con el navegador (`useFullscreenSync`).
- Excepciones de accesibilidad documentadas en el código: `Overlay` (clic en el fondo y teclado del diálogo) y las opciones de la paleta (patrón combobox).

- Botones de ventana: el verde alterna la pantalla completa (`toggleFullscreen`); el rojo muestra, en el hueco a su derecha, un mensaje gracioso por pulsación (`ui.titleBar.closeJokes`, en orden y en bucle, desaparece a los 4,5 s); el amarillo activa el modo zen.
- Atajos de zoom: Ctrl/Cmd + `+` (también `=`), `-` y `0`. Solo se interceptan mientras el zoom propio (70–150 %) puede moverse (`habilitado` en cada comando); en los límites actúa el zoom del navegador, para no quitar la ampliación necesaria por accesibilidad. Responden con un panel abierto.

- Modo zen (`toggleZen`, estado `zen` en `src/store/view.ts`): oculta la barra de menús, la de actividad y la lateral sin tocar su estado guardado; se conservan la barra de título, las pestañas y la barra de estado. Se activa con el botón amarillo, Ver → Modo zen o la paleta; sale con el botón, el comando o Esc (si no hay un panel abierto, que usa Esc primero). El foco pasa al botón amarillo al cambiar de modo.
- Las regiones `complementary` (barra lateral y «Enfoque actual») tienen nombre accesible.

- Búsqueda (fase 6): `src/lib/search/index.ts` construye el índice desde los DATOS de contenido (no el DOM) y `src/lib/search/engine.ts` busca (todas las palabras, sin mayúsculas ni tildes, también en el nombre de la sección) y devuelve fragmentos con rangos resaltados exactos sobre el texto original (`normalizeWithMap` en `src/lib/text.ts`). Resultados agrupados por archivo en el orden del explorador, cinco por archivo y «Mostrar más».
- Cada fragmento indexado lleva un `ancla` (id de un elemento de su página). Una prueba (`anchors.test.tsx`) comprueba que todas existen y no se repiten: **al añadir contenido nuevo al índice hay que poner su id en la página**.
- Elegir un resultado abre la pestaña, desplaza al elemento (centrado), lo resalta ~2,6 s (`[data-resultado]`) y le da el foco (`useScrollToTarget`). Con «reducir movimiento» el desplazamiento no es suave.
- Panel (`SearchPanel`): retardo de 200 ms, mínimo 2 letras, Esc limpia, flecha abajo entra en los resultados. La búsqueda se conserva durante la sesión. Editar → «Buscar en el portfolio» lleva el foco al campo.
- Al construir el índice por idioma (fase 11) habrá que reconstruirlo al cambiar de idioma (ahora se crea una vez con `getContent()` y `getUi()`).

- Source control (fase 7): el icono de la rama de la barra de actividad abre un popover (`SourceControlPopover`, sobre `AnchoredPopover`) con la rama, el último commit con fecha relativa, los commits de los últimos 30 días y «Ver en GitHub». También se abre con Ver → «Control de código fuente» y desde la paleta (`git`, `commits`...). En modo zen el comando sale del zen primero.
- Datos (`src/lib/github/`): `repo.ts` valida `VITE_GITHUB_REPO` (`usuario/repositorio`), `api.ts` llama a la API pública con 2 peticiones en paralelo y errores tipados (`rate-limit`, `not-found`, `network`, `invalid`), `cache.ts` guarda 10 minutos en `sessionStorage`, `activity.ts` orquesta (configuración → caché → API → respaldo) y NUNCA lanza errores. Los datos se piden al abrir el panel, no al arrancar la web.
- El respaldo (`fallback.ts`) es una instantánea estática (2-nov-2026, `main`, 100+ commits): **conviene actualizarla de vez en cuando**. Se indica siempre como «de respaldo» y los fallos no se guardan en la caché. El límite sin autenticar es de 60 peticiones por hora y por IP (cada apertura sin caché gasta 2).
- Selector de repositorio (a petición de Iker): el desplegable «Repositorio» del panel ofrece `portfolio` y los repositorios de los proyectos (`getRepoOptions` los deriva de los enlaces de tipo `repo` de `src/content/es/projects.ts`: añadir un proyecto con su repositorio lo añade al selector). Solo el del portfolio tiene instantánea de respaldo; los demás muestran «No hay datos que mostrar» si la consulta falla. Cada repositorio tiene su caché de 10 minutos y las respuestas atrasadas se descartan (`useRepoActivity`). El último commit muestra su autor, porque en `competicionCochesDAM` y `hundirFlota` (trabajos de grupo) puede ser de un compañero.
- `AnchoredPopover` es la base común de los paneles flotantes de la barra de actividad (Ajustes y Source control).
- `.env.example` documenta `VITE_GITHUB_REPO`; también conviene definirla en Vercel (ya figura `Ikeer3/portfolio`).

- Terminal, parte 8A (`src/lib/terminal/`): analizador de líneas con comillas (`parser.ts`), historial ↑/↓ inmutable con borrador (`history.ts`), motor (`run.ts`: busca el comando por nombre o alias sin distinguir mayúsculas, sugiere «¿quisiste decir…?» y nunca lanza errores) y 12 comandos como módulos independientes en `commands/` (`help`, `about`, `skills`, `projects`, `contact`, `cv`, `theme`, `ls`, `open`, `cat`, `play`, `clear`). Para añadir uno: crear el módulo, registrarlo en `commands/index.ts` y escribir su descripción en `ui.terminal.comandos`. `about`, `skills`, `projects`, `contact` y `cat` leen de los mismos datos que las páginas (`cat` usa el índice de la búsqueda).
- Los comandos de la terminal no importan el registro de comandos de la interfaz (`src/lib/commands`) para evitar dependencias circulares; `cv` usa `src/lib/cv.ts`.
- `play snake` responde «Próximamente» hasta la fase 10.
- Pendiente de 8B: estado (`src/store/terminal.ts`), panel inferior, activar `toggleTerminal`/`newTerminal`/`clearTerminal` (`disponible: true`) y actualizar las pruebas que dan esas opciones como «Próximamente». 8C: autocompletado con Tab, pestañas Problems y Output.
- Lección operativa: guardar una copia del avance (zip) en cada hito y subir a GitHub con frecuencia.

## Pendientes

- [PENDIENTE] Confirmar el estado actual del pull request nº 237 de WordPress/blueprints (no se ha podido verificar; la descripción no afirma su estado).
- [PENDIENTE] Confirmar cuál es la URL de LinkedIn correcta: el prompt usa `/in/iker-santos-insua/`, el CV y el moodboard `/in/iker-santos-insua-80bbb3299/`.
- Comprobar que el blog (WordPress.com) y el moodboard (Cloudflare Pages) se muestran dentro del marco; si alguno lo bloquea, el enlace «Abrir en pestaña nueva» sigue funcionando.

## Scripts

`npm run dev` · `npm run build` · `npm run lint` · `npm run format` · `npm test`

## Notas para la fase 8

- Los comandos `toggleTerminal`, `newTerminal` y `clearTerminal` ya están registrados en `src/lib/commands/definitions.ts` con `disponible: false`; al implementar la terminal basta con poner `disponible: true` y conectar su `run`. Los atajos `Ctrl+`` (tecla de º en teclado español) e historial con flechas ya están definidos en `src/lib/shortcuts/definitions.ts`.
- El panel inferior (terminal) se alterna con ese atajo, el menú Ver/Terminal y la paleta.
- Móvil (fase 13): la barra de menús no admite desbordamiento horizontal; hará falta el menú hamburguesa. La barra lateral ocupa 240 px fijos.
- Comprobar a mano en navegadores reales: Ctrl+P (sin diálogo de impresión), Ctrl+B (sin marcadores en Firefox), Ctrl+K y el acento grave.
