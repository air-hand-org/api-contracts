import { Configuration, DefaultApi, ResponseError, type BrowserMetrics } from '../../../../packages/jobdeck/rum/typescript-fetch/index';

const api = new DefaultApi(new Configuration({ basePath: '' }));

export async function reportBrowserMetrics(metrics: BrowserMetrics, csrfToken: string): Promise<Response> {
  if (typeof csrfToken !== 'string' || !csrfToken.trim()) {
    throw new TypeError('A CSRF token is required');
  }

  try {
    const result = await api.reportBrowserMetricsRaw(
      { browserMetrics: metrics, xCSRFTOKEN: csrfToken },
      { mode: 'same-origin', credentials: 'same-origin', keepalive: true },
    );
    return result.raw;
  } catch (error) {
    // Preserve fetch semantics: HTTP errors are responses, not rejections.
    if (error instanceof ResponseError) {
      return error.response;
    }
    throw error;
  }
}
