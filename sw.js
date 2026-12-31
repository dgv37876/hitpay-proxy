// Service Worker Proxy for hit-pay.com
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  
  // Only handle /proxy requests
  if (!url.pathname.startsWith('/proxy')) {
    return;
  }
  
  const targetUrl = url.searchParams.get('url');
  if (!targetUrl) {
    event.respondWith(new Response('Missing url parameter', { status: 400 }));
    return;
  }
  
  event.respondWith(handleProxy(event.request, targetUrl));
});

async function handleProxy(request, targetUrl) {
  try {
    const headers = new Headers();
    
    // Copy headers
    for (const [key, value] of request.headers) {
      if (!['host', 'origin', 'referer'].includes(key.toLowerCase())) {
        headers.set(key, value);
      }
    }
    
    headers.set('X-Proxy', 'github-pages');
    headers.set('X-Forwarded-For', 'github-proxy');
    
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
      error: error.message
    }), {
      status: 500,
      headers: { 'content-type': 'application/json' }
    });
  }
}