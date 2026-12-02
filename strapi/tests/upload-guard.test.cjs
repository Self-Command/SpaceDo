const assert = require('node:assert/strict');
const http = require('node:http');
const test = require('node:test');

const extension = require('../dist/src/extensions/upload/strapi-server.js').default;

function createPlugin(onRemove) {
  return {
    services: {
      upload: () => ({
        remove: onRemove,
        marker: 'preserved',
      }),
    },
  };
}

async function withGuardServer(status, fn) {
  const server = http.createServer((request, response) => {
    let body = '';
    request.on('data', (chunk) => {
      body += chunk;
    });
    request.on('end', () => {
      assert.equal(request.url, '/api/internal/media/strapi/guard-delete');
      assert.equal(request.headers['x-spacedo-media-bridge'], 'test-secret');
      assert.equal(JSON.parse(body).documentId, 'doc-1');
      response.writeHead(status, { 'content-type': 'application/json' });
      response.end(JSON.stringify({ ok: status < 400 }));
    });
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  process.env.STRAPI_MEDIA_SITE_URL = `http://127.0.0.1:${address.port}`;
  process.env.STRAPI_MEDIA_INTERNAL_SECRET = 'test-secret';

  try {
    await fn();
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('rejects deletion before the provider remove runs', async () => {
  let removed = false;

  await withGuardServer(409, async () => {
    const plugin = createPlugin(async () => {
      removed = true;
    });
    const wrapped = extension(plugin);
    const service = wrapped.services.upload({ strapi: {} });

    await assert.rejects(
      service.remove({ id: 1, documentId: 'doc-1' }),
      /Media sync request failed \(409\)/
    );
    assert.equal(removed, false);
    assert.equal(service.marker, 'preserved');
  });
});

test('runs the original remove only after the guard allows deletion', async () => {
  let removed = false;

  await withGuardServer(204, async () => {
    const plugin = createPlugin(async () => {
      removed = true;
    });
    const wrapped = extension(plugin);
    const service = wrapped.services.upload({ strapi: {} });

    await service.remove({ id: 1, documentId: 'doc-1' });
    assert.equal(removed, true);
  });
});
