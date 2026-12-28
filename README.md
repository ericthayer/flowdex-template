# Feature request intake

> **Starting the Flowdex course [Build with Codex](https://flowdex.works/courses/build-with-codex)?**
>
> 1. Select **Use this template**, then **Create a new repository**. Work in your copy, not in this one.
> 2. See the starting point: the [request form](https://flowdex-template.netlify.app) and the [design baseline](https://flowdex-template.netlify.app/baseline/).
> 3. The four sections below are empty on purpose. Each one has a hidden prompt you can see when you edit this file. You fill them in, and delete this note, in the last mission.

<!--
  Replace each prompt below in your own words before you share the link.
  Keep all four headings: someone picking up this project reads them in this order.
-->

A prototype form that lets a team member request a feature, check the request, and see the requests they have sent.

Live prototype: <!-- paste your https://<name>.netlify.app address -->

## What it does

<!-- Describe the flow a person can try today, one line per state: input, review, confirmation, request list. -->

## Limitations

<!--
  Say what this prototype does not do, so nobody mistakes it for a product. For example:
  - Requests are saved only in the browser that sent them. Clearing site data deletes them.
  - There is no sign-in, so anyone with the link can use it.
-->

## What production would need

<!--
  List what a real version needs that a prototype skips. For example: a database and an API,
  sign-in, notifications to the product team, privacy review, monitoring, and tests in CI.
-->

## Next steps

<!-- Name the next one to three changes you would make, and the evidence that would show they worked. -->

---

## Working in this repository

The design system is locked. Build every screen from what is already here:

| Path                     | What it is                                                              |
| ------------------------ | ----------------------------------------------------------------------- |
| `src/tokens.css`         | Every design value: color, size, space, type, radius and motion         |
| `src/components/`        | One CSS file per component, all loaded by `components/index.css`        |
| `src/index.html`         | The intake flow: input, review, confirmation and the request list       |
| `src/intake/validate.js` | The rules a request must meet before review                             |
| `src/intake/store.js`    | Saves requests in this browser only                                     |
| `src/baseline/`          | The `/baseline` page: every token and component, for before/after shots |

Run it on your computer with Node.js 22.14 or newer:

```sh
npm install
npm start          # http://127.0.0.1:4321 and http://127.0.0.1:4321/baseline/
npm run check      # fails if a design value appears outside src/tokens.css
npm test           # the check, then the browser smoke test
```

The first `npm test` may ask you to run `npx playwright install chromium`.

Netlify builds with `npm run build` and publishes `dist/`. The build writes the deployed commit into each page's `flowdex-commit` meta tag and the page footer, so you can match a live URL to the change you reviewed.

## License

[MIT](LICENSE). You can use, change and share this project, including for paid work. Keep the `LICENSE` file with it.
