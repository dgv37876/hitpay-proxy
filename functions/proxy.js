export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  
  // Get target URL from query parameter
  const targetUrl = url.searchParams.get('url');
  
  if (!targetUrl) {
    return new Response(JSON.stringify({
      error: 'Missing url parameter',
      usage: '/proxy?url=https://dashboard.hit-pay.com/auth'
    }), {
      status: 400,
      headers: { 'content-type': 'application/json' }
    });
  }
  
  try {
    const headers = new Headers();
    
    // Forward headers
    const accept = request.headers.get('accept');
    if (accept) headers.set('accept', accept);
    
    const contentType = request.headers.get('content-type');
    if (contentType) headers.set('content-type', contentType);
    
    headers.set('X-Proxy', 'cloudflare-pages');
    headers.set('X-Forwarded-For', 'cf-pages-proxy');
    
    const body = request.method !== 'GET' && request.method !== 'HEAD'
      ? await request.text()
      : undefined;
    
    const response = await fetch(targetUrl, {
      method: request.method,
      headers,
      body
    });
    
    const responseBody = await response.text();
    
    return new Response(JSON.stringify({
      status: response.status,
      headers: Object.fromEntries(response.headers),
      body: responseBody.substring(0, 50000)
    }), {
      status: 200,
      headers: { 'content-type': 'application/json' }
    });
    
  } catch (error) {
    return new Response(JSON.stringify({
      error: error.message,
      stack: error.stack
    }), {
      status: 500,
      headers: { 'content-type': 'application/json' }
    });
  }
}