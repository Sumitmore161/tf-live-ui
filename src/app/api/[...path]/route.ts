import { NextRequest, NextResponse } from 'next/server';

// Dynamic API proxy to backend - uses runtime environment variable
// This avoids build-time rewrite issues with Docker Compose service names

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';

async function proxy(request: NextRequest, path: string[]) {
  const url = `${BACKEND_URL}/api/${path.join('/')}${request.nextUrl.search}`;

  const response = await fetch(url, {
    method: request.method,
    headers: {
      'Content-Type': 'application/json',
      // Forward relevant headers
      ...Object.fromEntries(
        Array.from(request.headers.entries()).filter(([key]) =>
          !['host', 'connection', 'content-length'].includes(key.toLowerCase())
        )
      ),
    },
    body: request.method !== 'GET' && request.method !== 'HEAD' ? await request.arrayBuffer() : undefined,
    // Don't cache proxy responses
    cache: 'no-store',
  });

  const data = await response.arrayBuffer();

  return new NextResponse(data, { 
    status: response.status,
    statusText: response.statusText,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'application/json',
    },
  });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxy(request, path);
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxy(request, path);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxy(request, path);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxy(request, path);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxy(request, path);
}