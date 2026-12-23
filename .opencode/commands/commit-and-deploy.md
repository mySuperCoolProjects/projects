---
description: Commitea, pushea a origin/main y ejecuta pnpm run deploy
---

Commitea todo el trabajo pendiente, haz `git push origin main` y, tras un push
correcto, ejecuta `pnpm run deploy` para publicar sin depender de GitHub Actions.

## Fase 0 — Cuenta de GitHub según `astro.config.mjs`

Antes de tocar git, resuelve la cuenta dueña del repo leyendo `site` (y `base`) en `astro.config.mjs`:

- contiene `dominicnikolai` → `{OWNER}=DominicNikolai` (cuenta personal / `project-*`).
- contiene `mysupercoolprojects` → `{OWNER}=mySuperCoolProjects` (cuenta secundaria / `repo-*`).
- Si no aparece ninguna de las dos, detente y pregunta al usuario qué cuenta usar.

Cambia la sesión activa de `gh` a `{OWNER}` para que el push y la API usen el token correcto:

```sh
gh auth status
gh auth switch --user {OWNER}
gh auth setup-git
gh api user --jq .login
```

- Si `gh auth status` ya muestra `{OWNER}` como activa, omite el `switch`.
- Si `gh auth switch --user mySuperCoolProjects` falla porque es una organización, no sigas sin confirmar acceso con `gh api user`.
- `gh api user --jq .login` debe devolver exactamente `{OWNER}`; si no, corrige la sesión antes de commitear o pushear.
- Deja `gh auth setup-git` para que el remote HTTPS use el token de la cuenta activa. Si el repo usa remoto SSH (`git@github.com:` / `git@github-secundaria:`), comprueba que la clave corresponda a `{OWNER}` (`ssh -T git@github-secundaria` para `mySuperCoolProjects`); si no, cambia el remote a HTTPS (`git remote set-url origin https://github.com/{OWNER}/{repo}.git`).

## Fase 1 — Commits

1. `git status` + `git diff` (staged y unstaged) + `git log --oneline -10` para entender qué cambió y el estilo vigente.
2. Ignora archivos con contenido sensible (`.env`, keys, tokens). Si aparecen, ni los stagees: avisa de una vez y detente.
3. Si hay trabajo ya staged, commítalo primero tal cual está.
4. Agrupa el resto en **commits lógicos** por unidad de cambio (feature, bugfix, refactor…). Cada commit debe poder compilarse/funcionar por sí solo. Los archivos sueltos que apuntan al mismo cambio van juntos; no hagas un commit gigante con todo.
5. Stagea los archivos de cada grupo, revisa `git diff --cached` y commitea uno por uno, sin atajos y sin mezclar pasos.

### Estilo de los mensajes (Conventional Commits)

Formato: `type(scope): descripción`

- `type` uno de: `feat`, `fix`, `perf`, `refactor`, `test`, `docs`, `chore`, `ci`, `build`, `style`.
- `scope` (opcional) = el área tocada, kebab-case corto y en singular: `cart`, `events`, `donations`, `dining`, `blog`, `nav`, `analytics`. Sin scope si es global (`chore: update dependencies`).
- Descripción: **inglés**, lowercase, imperativo de positiva ("add", "avoid", "align", "fix"), sin punto final, ≤ 72 caracteres.
- Si el cambio toca varios scopes para una misma unidad (p. ej. feat + su test), un solo commit: `feat(cart): add quantity stepper to cart line items` — los tests van dentro del mismo commit, no separados.
- Preferir 1 commit cohesivo por unidad antes que 5 commits granulares del mismo cambio.

### Cuerpo del commit (opcional)

Solo cuando el commit no se explica en una línea: línea en blanco tras el subject, wrapped ~72 cols, explica el **por qué** (gotcha de API, decisión de diseño), no el qué. Nunca narres la acción ("esto cambia el archivo X").

### Reglas duras de commits

- Nada de `git commit -i`, force-push, ni enmendar commits fallidos: si un hook rechaza, arregla y crea un commit nuevo.
- Antes de commitear revisa el diff efectivo que vas a stageear (`git diff --cached`): no commitees archivos ajenos al grupo ni touches accidentales (`package-lock.json` por `patch-package` solo entra si el grupo toca deps).
- NO commitear nunca: `.wix/`, `.tmp/`, `node_modules/`, nada en `.gitignore`.

## Fase 2 — Push a origin/main

6. `git fetch origin` y, si `main` está adelantada respecto a `origin/main`, haz `git push origin main`.
7. Si el push es rechazado (remoto adelantado), NO hagas force-push: avisa y pregunta cómo proceder (pull/rebase) y no ejecutes el deploy.
8. Solo si el push a `origin/main` tuvo éxito, ejecuta `pnpm run deploy` para publicar la web.

Al terminar, muestra: hashes de los commits creados (uno por línea), hash del último commit pusheado, resultado del deploy y estado de la rama.
