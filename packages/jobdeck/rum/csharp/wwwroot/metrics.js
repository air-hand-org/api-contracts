// Generated from openapi/jobdeck/rum/v1/metrics.yaml; do not edit.

function serializeAssetTiming(value) {
  if (value == null) return undefined;
  return {
    ['durationMs']: value['durationMs'],
    ['transferBytes']: value['transferBytes'],
    ['classifiableCount']: value['classifiableCount'],
    ['cachedCount']: value['cachedCount'],
  };
}

function serializeBrowserMetrics(value) {
  if (value == null) return undefined;
  return {
    ['page']: value['page'],
    ['ttfbMs']: value['ttfbMs'],
    ['fcpMs']: value['fcpMs'],
    ['domContentLoadedMs']: value['domContentLoadedMs'],
    ['lcpMs']: value['lcpMs'],
    ['inpMs']: value['inpMs'],
    ['cls']: value['cls'],
    ['assets']: serializeAssetTiming(value['assets']),
    ['wasm']: serializeWasmTiming(value['wasm']),
  };
}

function serializeWasmTiming(value) {
  if (value == null) return undefined;
  return {
    ['durationMs']: value['durationMs'],
    ['framework']: serializeAssetTiming(value['framework']),
  };
}

export function reportBrowserMetrics(metrics, csrfToken) {
  if (typeof csrfToken !== 'string' || !csrfToken.trim()) throw new TypeError('Missing CSRF token');
  return fetch('/rum/v1/metrics', {
    method: 'HttpPost'.slice(4).toUpperCase(),
    mode: 'same-origin',
    credentials: 'same-origin',
    keepalive: true,
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-TOKEN': csrfToken,
    },
    body: JSON.stringify(serializeBrowserMetrics(metrics)),
  });
}
