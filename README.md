# API contracts

Shared API definitions and generated client/server contract packages.

## RUM C# contracts

Edit [`metrics.yaml`](openapi/jobdeck/rum/v1/metrics.yaml) and run
`mise exec -- make openapi-generate` to regenerate the versioned C# client,
DTOs, and MVC controller. This uses the pinned OpenAPI Generator without npm
for RUM generation.

Browser clients reference `Jobdeck.Rum.Contracts`. Pass a same-origin
`HttpClient` to `Jobdeck.Rum.V1.Client.BrowserMetricsClient` and call
`ReportBrowserMetricsAsync(metrics, csrfToken, cancellationToken)`. An HTTP
error is surfaced as `HttpRequestException`. The browser package does not
reference ASP.NET Core.

Server hosts reference `Jobdeck.Rum.Server.Contracts`, inherit
`Jobdeck.Rum.V1.Controllers.DefaultApiController`, and override
`ReportBrowserMetrics`. Register MVC with `AddControllers()` and map it with
`MapControllers()`. The host supplies antiforgery validation, request and rate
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
