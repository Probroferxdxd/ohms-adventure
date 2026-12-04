ï»¿# OHM'S ADVENTURE Ã¢â‚¬â€ El viaje del circuito

Videojuego educativo de plataformas hecho con HTML, CSS y JavaScript nativo. Volt recorre circuitos dibujados con Canvas y resuelve desafíos de electrodinÃƒÂ¡mica que activan mecanismos del escenario.

## Ejecutar

Abre la carpeta con Visual Studio Code e inicia un servidor estÃƒÂ¡tico como Live Server desde `index.html`. TambiÃƒÂ©n puedes usar `python -m http.server 8000` y visitar `http://localhost:8000`. Los mÃƒÂ³dulos ES requieren HTTP local; abrir el archivo directamente (`file://`) puede bloquear sus importaciones.

No se requieren paquetes, servicios ni conexiÃ³n a internet para jugar. Las fuentes del sistema mantienen toda la interfaz sin recursos externos.

## Controles

- A / flecha izquierda y D / flecha derecha: movimiento.
- W / flecha arriba / espacio: saltar.
- E: interactuar con un panel cercano.
- ESC: pausar o cerrar un panel.
- R: reiniciar el nivel.

## Arquitectura

- `index.html`, `styles.css`: estructura e interfaz adaptable.
- `js/main.js`: arranque, menÃƒÂºs y conexiones de UI.
- `js/config.js`: resoluciÃƒÂ³n lÃƒÂ³gica, constantes fÃƒÂ­sicas y configuraciÃƒÂ³n de sprites.
- `js/core/`: entrada, fÃƒÂ­sica AABB, cÃƒÂ¡mara, recursos, sprites y bucle.
- `js/entities/`: jugador y objetos del mundo con su propio `draw(ctx)`.
- `js/systems/`: desafíos, niveles, puntuaciÃƒÂ³n, partÃƒÂ­culas e interfaz.
- `js/data/challenges.js`: preguntas, datos, respuestas y explicaciones.
- `js/levels/levels.js`: plataformas, peligros, paneles, checkpoints y salidas como datos.
- `assets/sprites/`: carpeta reservada para grÃƒÂ¡ficos propios.

## Crear un nivel

Agrega un objeto al arreglo `LEVELS` de `js/levels/levels.js`. Define `id`, `name`, `concept`, `theme`, `width`, `height`, `start`, `challenge`, `mechanism`, `exitX`, `objective`, `platforms`, `panel`, `checkpoints` y `collectibles`. Los tipos de plataforma `solid`, `gate` y `hazard` son reconocidos por el motor. Cada nivel nuevo necesitarÃƒÂ¡ tambiÃƒÂ©n conectar su mecanismo en `Game.js` si su regla de activaciÃƒÂ³n es diferente.

## Modificar desafíos

Agrega o edita objetos en `js/data/challenges.js`: `id`, `title`, `concept`, `question`, `values`, `formula`, `unit`, `answer`, `tolerance`, `hints` y `solution`. La validaciÃƒÂ³n admite punto o coma decimal, e ignora campos vacÃƒÂ­os o invÃƒÂ¡lidos sin penalizaciÃƒÂ³n.

## Incorporar sprites

Guarda los archivos PNG en `assets/sprites/`. En `js/config.js`, establece `PLAYER_SPRITE.enabled = true` y configura `src`, dimensiones de fotograma, escala y animaciones. La hoja se interpreta por filas, con los estados `idle`, `run`, `jump`, `fall`, `hurt` y `death`. Si la imagen falla o no existe, Volt sigue dibujÃƒÂ¡ndose con geometrÃƒÂ­a Canvas. El sistema deja la hitbox fÃƒÂ­sica separada de la representaciÃƒÂ³n visual.

## Estado del piloto

Completo: menÃƒÂº, 5 niveles, movimiento con aceleraciÃƒÂ³n, gravedad, salto con coyote time y jump buffer, colisiones AABB, cÃƒÂ¡mara, coleccionables, vidas, invulnerabilidad, puntos de control, pausa, desafíos con pistas y explicaciÃƒÂ³n, mecanismos que persisten al reaparecer, progreso local, pantalla de victoria y fallback grÃƒÂ¡fico.

Pendiente: patrones de enemigos mÃƒÂ¡s variados, plataformas mÃƒÂ³viles y descargas intermitentes con temporizador propio, mezcla final de circuitos con dibujo esquemÃƒÂ¡tico detallado, direcciÃƒÂ³n de arte final y audio. Las entidades y datos estÃƒÂ¡n organizados para ampliar estos elementos.

## Laboratorio académico

El **Laboratorio académico** abre una estación de investigación con panel persistente, navegación por teclado y diseño adaptable. Incluye:

- Simulador ideal con SVG dinámico, circuitos simple/serie/paralelo, controles de voltaje, resistencias y tiempo, interruptor, magnitudes calculadas y fórmulas actualizadas.
- Biblioteca con diez conceptos, unidades, ejemplos y enlaces de referencia a OpenStax y PhET.
- Zona de experimentos con método científico, hipótesis, observaciones y conclusiones, además de tarjetas de clasificación sin penalización.
- Cuaderno local con resultados de simulación claramente identificados, exportación CSV/JSON y taller de plantillas con inventario virtual.

El laboratorio no consume recursos del juego. Los resultados son de un modelo ideal y no son mediciones de hardware ni notas oficiales. El registro se almacena en `localStorage` de este navegador y puede borrarse al limpiar los datos; no se sincroniza entre equipos.

### Pruebas y límites

Revisión estática de integración y fórmulas; no se han ejecutado pruebas automatizadas ni una inspección visual en navegador. El circuito mixto y la construcción libre con componentes gráficos aún no están implementados. Las referencias se incluyen como fuentes generales y los conceptos no tienen diagramas individuales ni citas de página. El registro es local y no consolida el recorrido de plataformas ni evidencias docentes.
## Alcance académico pendiente

La ampliación añade ejercicios reutilizables fuera de los niveles Canvas existentes. Aún no incorpora el modo Hot Seat de 2 a 6 participantes ni la alternancia y desglose individual de puntajes; tampoco convierte los paneles numéricos de los niveles en entregas obligatorias de datos, incógnita, sustitución, unidad e interpretación. Las seis actividades académicas no se distribuyen como desafíos jugables por los cinco mapas. El registro recoge actividades del laboratorio y no consolida todavía el historial completo del recorrido de plataformas. No se han añadido pruebas automatizadas.

## IconografÃƒÂ­a

La interfaz utiliza iconos sÃƒÂ³lidos de Font Awesome Free 6.7.2 para el logotipo, las acciones, los indicadores y los niveles bloqueados. La hoja de estilos se carga desde jsDelivr; hace falta conexiÃƒÂ³n a internet para que aparezcan los iconos. Si la biblioteca no carga, el texto y los controles siguen disponibles.

## Audio de introducciÃƒÂ³n

`audio/intro-audio.mp3` se reproduce en bucle en la pantalla inicial y se pausa al iniciar un nivel. Al volver al menÃƒÂº principal, intenta reanudarse. El botÃƒÂ³n **ACTIVAR MUSICA** permite iniciarlo si el navegador bloquea la reproducciÃƒÂ³n automÃƒÂ¡tica; el mismo botÃƒÂ³n permite silenciarlo.

## Progreso de niveles

El progreso temporal de un nivel (posiciÃƒÂ³n, objetos recogidos y mecanismo activado) se reconstruye al salir y volver a entrar. La clase `LevelManager` conserva `completedLevels`, un arreglo de booleanos persistido en `localStorage`; `hasPassed(index)` permite consultar si el nivel fue superado y `markCompleted(index)` registra la victoria. La lista de niveles muestra el estado SUPERADO.

## DiÃƒÂ¡logo reutilizable de desafíos

Los terminales abren `js/ui/ChallengeDialog.js`, que recibe el desafÃƒÂ­o activo de `js/data/challenges.js`. El mismo diÃƒÂ¡logo sirve para los cinco mapas y las tres fases del guardiÃƒÂ¡n. `js/renderers/CircuitDiagram.js` dibuja diagramas SVG, mantiene visible la fÃƒÂ³rmula de referencia y conserva los campos y ayudas mientras el desafÃƒÂ­o siga activo.

El diÃƒÂ¡logo se cierra con **Ãƒâ€”** o **Escape**; al cerrarlo, Volt recupera el control. La respuesta admite coma o punto decimal y usa la tolerancia del desafÃƒÂ­o. Los errores restan una vida, salvo que el escudo estÃƒÂ© activado. Las ayudas usan un consumible compatible cuando estÃƒÂ¡ disponible; de lo contrario gastan energÃƒÂ­a. Ninguna ayuda completa el desafÃƒÂ­o. Las acciones se guardan localmente en `ohm-challenge-records`.

Para crear un desafÃƒÂ­o, aÃƒÂ±ade un objeto a `js/data/challenges.js` con `id`, `title`, `concept`, `question`, `values`, `formula`, `unit`, `answer`, `tolerance`, `hints` y `solution`. `unknown`, `solveHint`, `dataHint`, `evidence` e `interpretation` son opcionales. Para una topologÃƒÂ­a nueva, agrega su dibujo SVG en `CircuitDiagram.js`. Los estilos responsivos estÃƒÂ¡n en `css/challenge-dialog.css`, enlazados desde `index.html`.





