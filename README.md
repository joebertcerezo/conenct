## Connect 4 (Nuxt 3 + Node WebSocket)

Real-time two-player Connect 4. Nuxt 3 frontend + Node ws authoritative server. Monorepo managed with pnpm workspaces.

### Folders

```
client/ - Nuxt 3 app (Pinia, Tailwind)
server/ - WebSocket server (TypeScript, ws)
types/  - Shared protocol & state definitions
```

### Install

```
pnpm install
```

### Develop (run both)

```
pnpm dev
```

Client: http://localhost:3000 Server: ws://localhost:8080

### Environment

Copy `.env.example` to `.env` and adjust `WS_URL` or `SERVER_PORT`.

### Build

```
pnpm build
```

### Generate static client (Netlify)

```
pnpm generate
```

Output: `client/.output/public`

### Server start (prod)

```
pnpm --filter server start
```

### Tests

Server unit tests:

```
pnpm --filter server test
```

Playwright E2E test: `e2e/two-players.spec.ts` (launches two browsers, plays to a win).

### Docker (server)

```
cd server
docker build -t connect4-server .
docker run -p 8080:8080 connect4-server
```

### Deployment

Client: Netlify (see `netlify.toml`).
Server: Render/Fly/Heroku - run build then `node dist/server.js` with `SERVER_PORT`.

### Protocol

Envelope: `{ type, requestId?, payload?, token? }`
Types: see `types/shared.ts`.
Messages: create, join, assigned, move, state, error, ping, pong, player_left.

### Future Improvements

- Additional unit tests (diagonals, draw scenarios)
- Better disc drop animation & accessibility hints
- Spectator mode & persistent storage

### License

MIT
