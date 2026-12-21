# API contracts

Shared API definitions and generated client/server contract packages.

## RUM contracts

Edit [`metrics.yaml`](openapi/jobdeck/rum/v1/metrics.yaml) and run
`mise exec -- make openapi-generate` to regenerate the C# DTOs, MVC controller,
and browser ES module. RUM uses separate `aspnetcore` and stock `typescript-fetch`
OpenAPI Generator configurations. The build bundles the browser client with pinned
esbuild via Go, without npm.

Server hosts reference the `Jobdeck.Rum.Contracts` Razor Class Library, inherit
`Jobdeck.Rum.V1.Controllers.DefaultApiController`, and override
`ReportBrowserMetrics`. Register MVC with `AddControllers()` and map it with
`MapControllers()`. Use `MapStaticAssets()` to serve the module:

```js
import { reportBrowserMetrics } from '/_content/Jobdeck.Rum.Contracts/metrics.js';

const response = await reportBrowserMetrics({ page: 'home', lcpMs: 850.5 }, csrfToken);
```

The module returns a `Promise<Response>`, including HTTP error responses;
callers can check `response.ok`. It uses same-origin credentials and `keepalive`
(not a delivery guarantee). The host supplies antiforgery validation, request and rate
limits, numeric and cross-field validation (including at least one measurement),
and metrics collection. The generated contract is not a full OpenAPI validator.

## Licensing

Original project code is licensed under MIT; see [LICENSE](LICENSE).
`make buf-generate` exports available LICENSE/NOTICE files for imported BSR
modules to each package's versioned `third_party/` directory. These files and
the project `LICENSE` are included in the C# NuGet packages (`MIT AND Apache-2.0`).

## Versioning

Go modules stay on the v1 release line; schema/API versions live in generated
package paths. Released package paths are retained within the same module major
and deprecated when superseded.

See [ADR 0001: Contract versioning](docs/adr/0001-contract-versioning.md) for the
versioning and compatibility policy, including the Conventional Commit PR title
requirements enforced by CI.
