# ApexYard run sandbox web

A small public test app for ApexYard hosted runs on staging. It holds no real data. This repository is the web page. The service is in `apexyard-demo-test/apexyard-run-sandbox`.

## Start both
You need Node 22 or later. There is nothing to install.
1. In the service repository, run `npm start`. The service listens on port 3000.
2. In this repository, run `npm start`. The page listens on port 3001.
3. Open `http://localhost:3001`.

Set `PORT` to change the port of the page. Set `SERVICE_URL` if the service is at a different address. The default is `http://localhost:3000`.

## Calls of the service
The page uses one call: `GET /api/sum?a=<n>&b=<n>`. It returns `{ "result": a + b }`, or status 400 with `{ "error": "..." }`. The server of the page sends each `GET` below `/api/` on to the service. It waits at most 5 seconds. When the service does not answer, it returns status 502.

Use **Clear** to empty both fields and the message.

## Test
Run `npm test`. The tests use a stand-in of the service on a free port. They do not need the service or the internet.
