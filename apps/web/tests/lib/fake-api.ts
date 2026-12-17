export function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function session(accessToken: string, role = 'ADMIN') {
  return {
    accessToken,
    expiresInSeconds: 900,
    user: {
      id: '01a284f6-184d-7458-ae35-dae5e183b6d7',
      email: 'admin@stock.local',
      displayName: 'Administrateur',
      role,
      isActive: true,
      lastLoginAt: null,
      createdAt: '2026-12-17T17:04:10.317Z',
    },
  };
}
