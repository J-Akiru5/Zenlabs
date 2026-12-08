import { NextRequest, NextResponse } from 'next/server';
import { getMedia } from '@/lib/media';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface RouteContext {
  params: Promise<{ id: string }>;
}

function notFound() {
  return new NextResponse('Not found', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

/**
 * Public read path for uploaded images. No auth: these are public site assets.
 * Response bodies are immutable because a media row is never updated in place;
 * replacing an image creates a new row with a new id.
 */
export async function GET(_req: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  // Reject malformed ids before they reach the `$1::uuid` cast, which would
  // otherwise raise and surface as a 503.
  if (!UUID.test(id)) return notFound();

  try {
    const asset = await getMedia(id);
    if (!asset) return notFound();

    const body = new Uint8Array(asset.data);

    return new NextResponse(body, {
      status: 200,
      headers: {
        'Content-Type': asset.mime,
        // Next 15's Node adapter streams route-handler bodies and its
        // sendResponse drops this header (FORBIDDEN_HEADERS), so the wire
        // response is chunked. Keep it here for correctness if that changes.
        'Content-Length': String(body.byteLength),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new NextResponse('Media is temporarily unavailable', {
      status: 503,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }
}
