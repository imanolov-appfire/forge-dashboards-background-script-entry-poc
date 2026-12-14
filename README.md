# Forge: `dashboards:backgroundScript` can't use a multi-entry resource

Minimal reproduction. Every other background script module, and every Custom UI module we use, accepts a `resource: <key>/<entry>` reference to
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

`manifest.yml` declares all five background script modules with the same `app/hub` reference;
only `dashboards:backgroundScript` fails. Actual (`@forge/manifest` 13.10.0, latest):

```
error: dashboards:backgroundScript property resource 'app/hub' must match pattern "^[a-zA-Z0-9_\-]+$"
```

## Schema comparison (`@forge/manifest` 13.10.0, `out/schema/manifest-schema.json`)

| Module | `resource` pattern |
| --- | --- |
| `dashboards:backgroundScript` | `^[a-zA-Z0-9_\-]+$` |
| `jira:dashboardBackgroundScript` | `^[a-zA-Z0-9_\-]{1,23}(/[a-zA-Z0-9_\-]{1,23})?$` |
| `jira:issueViewBackgroundScript` | `^[a-zA-Z0-9_\-]{1,23}(/[a-zA-Z0-9_\-]{1,23})?$` |
| `jira:globalBackgroundScript` | `^[a-zA-Z0-9_\-]{1,23}(/[a-zA-Z0-9_\-]{1,23})?$` |
| `confluence:backgroundScript` | `^[a-zA-Z0-9_\-]{1,23}(/[a-zA-Z0-9_\-]{1,23})?$` |
| `dashboards:widget` | `^[a-zA-Z0-9_\-]{1,23}(/[a-zA-Z0-9_\-]{1,23})?$` |
| `jira:dashboardGadget` | `^[a-zA-Z0-9_\-]{1,23}(/[a-zA-Z0-9_\-]{1,23})?$` |

## Workaround and its cost

`workaround/` gives the background script its own resource (`static/hub`, which must contain an
`index.html`). Its `shared.js` is a copy of `static/app/shared.js`; in a real app that means building
and uploading the whole bundle twice, and the browser can't reuse cached chunks between the widgets
and the background script.

## Request

Let `dashboards:backgroundScript.resource` accept `<key>/<entry>`, like the other background script
modules already do in the manifest schema, and confirm that deploy and runtime honour the entry for
all background script modules (this repo only checks the schema).
