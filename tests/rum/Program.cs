using Jobdeck.Rum.V1.Controllers;
using Jobdeck.Rum.V1.Models;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapStaticAssets();
app.MapControllers();
app.Run();

public sealed class MetricsController : DefaultApiController
{
    public override Task<IActionResult> ReportBrowserMetrics(string X_CSRF_TOKEN, BrowserMetrics browserMetrics)
    {
        IActionResult result = X_CSRF_TOKEN == "test-token" && browserMetrics.Page == "home" &&
            browserMetrics.LcpMs == 0 && browserMetrics.Wasm?.DurationMs == 5
            ? NoContent()
            : BadRequest();
        return Task.FromResult(result);
    }
}
