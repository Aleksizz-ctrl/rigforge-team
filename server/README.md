# RigForge

RigForge lets people search PC components, choose one part per category and see the total build price in tenge. The Express 5 server serves the browser client and the API. Restarting the server resets the in-memory catalog. Refreshing the page clears the current selection.

## Getting started

Use Node.js 24 LTS and npm. From the root of the repository:

```sh
cd server
npm ci
npm run dev
```

Open http://localhost:3000 in your browser. The development server restarts after file changes. Run `npm start` for normal startup or `PORT=4000 npm start` to switch ports on macOS or Linux. From the server directory, run `npm test` to check the API and client assets on a temporary port.

## API

Send POST and PUT requests with `Content-Type: application/json`. Both require the complete component object, for example `{"name":"Ryzen 5 7600","category":"cpu","price":85000}`.

- `name` must be a string with at least one non-space character. The server trims it.
- `category` must be one of `cpu`, `gpu`, `motherboard`, `ram`, `storage`, `psu`, `cooler`, `case`.
- `price` must be a finite number greater than or equal to zero, in tenge.
- The server assigns IDs. PUT retains the ID from the URL. An ID must be a positive safe integer.

| Method | Path | Request body | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/components` | None | 200, array | 400, 500 |
| GET | `/api/components/:id` | None | 200, component | 400, 404, 500 |
| POST | `/api/components` | name, category, price | 201, created component | 400, 500 |
| PUT | `/api/components/:id` | name, category, price | 200, updated component | 400, 404, 500 |
| DELETE | `/api/components/:id` | None | 204, empty body | 400, 404, 500 |

The list accepts optional filters, e.g. `?search=ryzen&category=cpu`. Search matches a case-insensitive substring of the name. Category matches the exact category key. Error responses contain a JSON `message`. Field validation failures also include an `errors` array.

### Example with the initial catalog

```sh
curl -i http://localhost:3000/api/components/1
```

The response has status 200 OK and this JSON body:

```json
{"id":1,"name":"AMD Ryzen 5 7600","category":"cpu","price":85000}
```

## Structure

- `client/` contains the page, styles and browser code that calls the server with fetch.
- `server/src/` contains the Express application and its entry point.
- `server/src/app.js` configures Express, static files, API routes and JSON error handlers.
- `server/src/server.js` reads PORT and starts listening.
- `server/src/routes/` connects each HTTP method and path to its middleware and controller.
- `server/src/controllers/` filters and retrieves components, handles writes and sends HTTP responses.
- `server/src/models/` stores the component array and implements catalog operations.
- `server/src/middleware/` logs requests and validates IDs and request bodies.
- `server/test/` covers filters, ID checks, writes, JSON errors and static file serving.

## Request flow

When a user saves an edit, the browser sends `PUT /api/components/1`. The logger starts timing the request, the JSON parser reads the body, and the router selects the ID and body validators. The controller calls the model with the validated data. The model replaces the part in the array and the controller returns the updated record. The browser then refreshes the list.

To reproduce a 400, enter a negative price and save the part. To reproduce a 404, open the catalog in two tabs, delete a part in the first tab and click Edit on the same part in the second tab without refreshing. Both messages appear above the list.

## Team

- Aleksizz-ctrl — browser client and initial server setup
- asadigamr132 — original component model, request validation and API routes
- dancho-55 (Git name: Java) — write controllers, model refactoring, validation checks and API tests (AI-assisted)
