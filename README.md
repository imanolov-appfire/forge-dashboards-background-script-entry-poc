# Forge: `dashboards:backgroundScript` can't use a multi-entry resource

Minimal reproduction. Every Custom UI module we use accepts a `resource: <key>/<entry>` reference to
one shared multi-entry resource, but `dashboards:backgroundScript` accepts only a plain `<key>`. A
background script therefore can't share the bundle (framework, request layer, chunks) that the
dashboard widgets already load, and the app has to ship a second copy of it.

## Reproduce

```sh
npm install
npm run validate             # manifest.yml: shared resource → fails
npm run validate:workaround  # workaround/manifest.yml: separate resource → passes
```

`validate.js` runs `validate()` from `@forge/manifest` (the package the Forge CLI uses), so no app
registration is needed. `forge lint` / `forge deploy` on a registered app reports the same error.

Actual (`@forge/manifest` 13.9.1):

```
error: dashboards:backgroundScript property resource 'app/hub' must match pattern "^[a-zA-Z0-9_\-]+$"
```

## Schema comparison (`@forge/manifest` 13.9.1, `out/schema/manifest-schema.json`)

| Module | `resource` pattern |
| --- | --- |
| `dashboards:widget` | `^[a-zA-Z0-9_\-]{1,23}(/[a-zA-Z0-9_\-]{1,23})?$` |
| `jira:dashboardGadget` | `^[a-zA-Z0-9_\-]{1,23}(/[a-zA-Z0-9_\-]{1,23})?$` |
| `confluence:backgroundScript` | `^[a-zA-Z0-9_\-]{1,23}(/[a-zA-Z0-9_\-]{1,23})?$` |
| `dashboards:backgroundScript` | `^[a-zA-Z0-9_\-]+$` |

## Workaround and its cost

`workaround/` gives the background script its own resource (`static/hub`, which must contain an
`index.html`). Its `shared.js` is a copy of `static/app/shared.js`; in a real app that means building
and uploading the whole bundle twice, and the browser can't reuse cached chunks between the widgets
and the background script.

## Request

Let `dashboards:backgroundScript.resource` accept `<key>/<entry>`, like `dashboards:widget` and
`confluence:backgroundScript` already do.
