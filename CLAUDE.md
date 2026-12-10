# CLAUDE.md — Rústico FC
- Qué es: web del equipo de amigos de Gastón (16 miembros; negro, rojo, blanco). Estática, sin dependencias.
- Repo: gammaautomatizaciones-rc/landing-rustico-fc (token: ~/.claude/credenciales/key_github_gammaautomatizaciones-rc.md)
- URL: https://gammaautomatizaciones-rc.github.io/landing-rustico-fc/
- Estructura (v2, app tipo red social, 5 pestañas por hash #/inicio #/partidos #/jugadores #/fotos #/vestuario): core.js (identidad, API, helpers), outer.js, main.js, una vista por archivo -*.js, 	hread.js (comentarios), eacts.js, sheet.js (hoja/visor), 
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
