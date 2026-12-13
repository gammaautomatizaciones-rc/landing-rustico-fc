# CLAUDE.md — Rústico FC
- Qué es: web del equipo de amigos de Gastón (16 miembros; negro, rojo, blanco). Estática, sin dependencias.
- Repo: gammaautomatizaciones-rc/landing-rustico-fc (token: ~/.claude/credenciales/key_github_gammaautomatizaciones-rc.md)
- URL: https://gammaautomatizaciones-rc.github.io/landing-rustico-fc/
- Estructura (v2, app tipo red social, 6 pestañas por hash #/inicio #/partidos #/equipos #/jugadores #/fotos #/vestuario + #/perfil desde el avatar de arriba): core.js (identidad, API, helpers), outer.js, main.js, una vista por archivo -*.js, 	hread.js (comentarios), eacts.js, sheet.js (hoja/visor), 
ombre.js (cartel de apodo), upload.js; estilos ase.css, eed.css, sheet.css.
- Actualizar: editar `data.js` (PLANTEL / PARTIDOS), `git add` de los archivos nombrados, commit y push a main; Pages republica solo (~1 min).
- Logo/favicons/OG: poner el escudo en `logo.png` y correr `python -I assets-origen/gen_assets.py`.
- Regla: no nombrar tecnología/plataformas en lo visible. Máx 150 líneas por archivo.

## Backend (comentarios, reacciones, fotos) — carpeta `api/`
- Worker `rustico-fc-api` → https://rustico-fc-api.gammasg.workers.dev (cuenta GAMMA, id a3fbe6aca8010097d801b792cfa86794; token en `credenciales\key_cloudflare_gamma.soporteoficial@gmail.com.md`, el que tiene R2). Sin custom domain. CORS solo al origen de la web.
- D1 `rustico-fc-db` (id 2e01aa5d-d1d7-43cc-af44-bed020079775): tablas comments, reactions, photos, apodos (`api/schema.sql`). R2 bucket `rustico-fc-fotos`: fotos y miniaturas con nombre aleatorio (32 hex), JPEG/PNG/WebP, 8 MB, tope 300 fotos.
- Deploy: en `api/`, con `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` en el entorno: `npx wrangler@3 deploy`. Rollback: `npx wrangler@3 rollback <version>`; versiones: `61669b8b` antes de admin, `4d080cd8` solo comentarios (sin fotos).
- Límites: apodo 30, comentario 500, epígrafe 120; 10 comentarios/10 min y 5 fotos/10 min por dispositivo.
- Admin (clave en `~/.claude/credenciales/key_rustico-fc_admin.md`, el Worker solo guarda el hash): borrar comentario `DELETE /c/<id>` (borra respuestas), borrar foto `DELETE /p/<id>`, ambos con header `x-admin-key`. Gastón abre una vez su link privado (con `#admin=`, está en ese .md) y ve botones Borrar.
- Apodos (validados en el Worker, `api/nick.js`): se normaliza (minúsculas, sin tildes, des-leet 0345@$7 y 1=i/l, sin separadores, letras repetidas colapsadas). Contiene `gasto` → prohibido para todos. Milei y sinónimos (lista `MILEI` en `nick.js`: milei, javier milei, javi milei, javo, peluca, el peluca, el loco, presidente, libertario, leon, el leon) → solo con token admin. Resto: único por dispositivo (tabla apodos); cambiar de apodo libera el anterior. Para ampliar sinónimos, sumarlos a `MILEI` y redeployar.
- Ruta POST /n {nick,device}: valida y reserva un apodo sin crear contenido (cartel de bienvenida). Versión Worker con /n: 7e587bc0; rollback a la anterior: a984cd8-25f2-4a50-87f9-401d72a43a85.

## v3 (Perfil, Equipos, app instalable, reclamos) — rutas del Worker
- Front: v-perfil.js (+frases.js, instalar.js, fotos-perfil.js, admin-panel.js), v-equipos.js + equipos-admin.js (consulta cada 4 s solo con la pestaña visible y envía `v`), reclamar.js ("Este soy yo" + ficha del dueño), manifest.webmanifest + sw.js + img/icon-*.png. Claves locales: rfc_dev, rfc_nick, rfc_adm, rfc_frase, rfc_rcs.
- Equipos: GET/POST/DELETE `/e`; admin `POST /ea` (mover | sacar | reiniciar | partido). Tope 11 por equipo (`TOPE` en `api/equipos.js`). Tablas equipos, partido_proximo.
- Fotos de perfil: GET/POST `/pf` (400 px, una por dispositivo, tabla perfiles). Se usan como avatar en toda la web por apodo.
- Reclamos: GET `/j?device=`, POST `/rc` (pedido), POST `/jf` (ficha: puesto, número, frase ≤120) y `/jfoto` (solo el dueño aprobado, validado por device_id); admin `GET/POST /ja` (aprobar | rechazar | quitar), con x-admin. Tablas reclamos, fichas, perfiles; un solo dueño aprobado por jugador (índice único).
- Versiones del Worker: 0a1f03da (actual: reclamos + fotos de perfil), 48bdce8f (equipos con contador de versión), 7e587bc0 (v2 con /n, rollback del bloque equipos). Rollback: `npx wrangler@3 rollback <version>`.
- El repo local no tiene remote configurado: el push se hace a la URL con token, sin guardarlo en la config (token en la credencial de GitHub).
## v4 (10/12)
- Equipos: nombres y tope en partido_proximo (n1, n2, tope; default Enzo/Elías/5), editables por el admin desde el encabezado. Cancha con lugares (equipos.pos, equipos.slot; indice unico equipo+pos+slot): se anota tocando el + y quien llega primero se queda el lugar; formacion sugerida segun el tope (form() en api/equipos.js).
- Resultados: tabla resultados, rutas GET/POST /rs (alta, edicion y baja solo con x-admin); la semilla son los 3 partidos de data.js. Front: v-partidos.js y partidos-admin.js.
- Worker v4 6a7d3fc1 (rollback: 29da7d87 y antes 0a1f03da). Plantel de 17 (Elias y Mini separados).
## v5 (10/12): avisos, portada, menu lateral, admin
- Avisos push estandar (sin servicios de terceros): api/webpush.js (VAPID + cifrado con WebCrypto), api/push.js (rutas POST /ps suscribir, POST /pu desuscribir; tablas push_subs y push_log; tope 30 avisos/dia por dispositivo, 60 s sin repetir mismo autor+post; endpoints solo de los servicios de Chrome, Firefox, Safari y Edge), api/avisos.js (a quien y que). Clave privada = secret VAPID_JWK del Worker (puesta por la API REST de Cloudflare); par completo en credenciales\key_rustico-fc_vapid.md. La publica esta en push.js.
- Front: push.js (boton en Perfil; iPhone solo con la app instalada), sw-push.js (lo carga sw.js, rfc-v5), deep.js (enlaces #/vista?c=&f=&j= que abren el post exacto).
- Inicio: portada (inicio-tarjetas.js, responder.js, v-inicio.js). Menu lateral en compu >= 900 px: sidebar.css + main.js (misma lista de items). Perfil > Soy admin: admin-clave.js (valida contra GET /ja).
- Worker f72ba0cd (actual); rollback: 25b7283b (antes de los avisos), antes 6a7d3fc1.

## v6 (10/12/2026): sin scroll en Equipos/Jugadores
Layout en compacto.css (carga despues de sidebar.css). Equipos: celular = botones Equipo de X · n/tope + cancha (container query); todo lo demas en Editar partido (hoja). Compu: cancha izq + panel anotados der. Jugadores: grilla densa, ficha en hoja/panel. Partidos y Perfil en grilla en compu. Rollback front: git revert de 29a46dc..HEAD (previo 29a46dc). Worker sin cambios (f72ba0cd, rollback 25b7283b).

## v7 (10/12/2026): puntajes por partido
- Solo el admin y el estadistico (jugador con ficha reclamada, autorizado por el admin desde Perfil > Panel admin; tabla estadisticos) cargan resultados y puntajes 1-10 (pasos de 0,5); todos los ven. Tabla puntos(partido_id, slug, pt), resultados.figura (manual; si no, el de mayor puntaje). Permiso validado en el Worker (puede() en api/lib.js; header x-dev). Rutas GET/POST /pt. Front: stats.js, planilla.js, imagen.js (PNG 1080x1350 para el grupo, solo estadistico/admin), stats.css.
- Worker b704bd32 (rollback f72ba0cd; las tablas nuevas quedan inertes). Front: git revert de f84ff6f.
- Goles/asistencias/tarjetas: no implementados (pedidos como opcionales, fuera de la pantalla principal).

## v8 (10/12/2026): solo quienes jugaron + puntaje por chips
- Nomina por partido en D1 (esultados.nomina, JSON slug->equipo) y al cerrar Equipos (einiciar) se guarda la formacion en partido_proximo.ult; si coincide con los equipos del partido, 
omina.js la precarga. Planilla: chips 1-10 + ,5, solo los de la nomina; sacar a alguien borra su puntaje (aviso antes).
- Rollback: Worker 5a7ee659 -> b704bd32; front: revertir commits ba78de5 y el siguiente.

## Convocados del proximo partido (13/12/2026)
- Solo datos: const PROXIMO en data.js (titulo, cuando, lugar, n titulares, nuestros, suyos; los que pasan de n son suplentes). Lo muestra convocados.js (+ convocados.css) arriba de Partidos y en la tarjeta Proximo partido de Inicio; boton Descargar imagen (PNG 1080x1350). Worker sin cambios (f72ba0cd... actual 5a7ee659). Para quitarlo: borrar el bloque PROXIMO de data.js. Rollback: git revert e1730af.
