<<<<<<< HEAD
# Customer Management Mini ERP

A beginner friendly customer master page built with React, Express and MongoDB. When `MONGODB_URI` is not configured, the API runs in demo mode with in-memory records. Demo records reset whenever the server restarts. MongoDB mode persists records.

## Run locally

1. Install Node.js (18 or newer).
2. In this project folder run `npm install`.
3. Copy `.env.example` to `.env`. For a persistent database, set `MONGODB_URI` to a local MongoDB or Atlas connection string. Without it, demo mode starts automatically.
4. Run `npm run dev`.
5. Open `http://localhost:5173`. The API listens on `http://localhost:5010`; check `/api/health` to see whether it is in `mongodb` or `demo` mode.

## Folder guide

- `src/main.jsx`: loads the React app into the page.
- `src/App.jsx`: customer form state, API communication, filters, table, and save/update/delete/branch actions.
- `src/App.css`: colors, spacing, table, and responsive layout.
- `server/server.js`: starts Express, loads environment variables, and mounts routes.
- `server/config/database.js`: connects to MongoDB when a URI is provided.
- `server/models/Customer.js`: customer fields and the unique GST index.
- `server/routes/customerRoutes.js`: maps HTTP methods and URLs to controller functions.
- `server/controllers/customerController.js`: CRUD, GST checks, and the demo store.

## How the pieces communicate

The React page calls the Express API with `fetch`. Vite runs the page on port 5173 and the API on port 5010. The API responds with JSON. In MongoDB mode the controller uses the Mongoose `Customer` model. In demo mode it uses an in-memory array so the page is usable without MongoDB.

## MongoDB and duplicate GST logic

The form converts GST to uppercase and trims spaces before sending. The server repeats this normalization, then checks for a matching GST before create and update. The Mongoose schema has a unique index on `gstNumber`, which also protects against two requests arriving at once. MongoDB duplicate-key error `11000` is returned as HTTP 409 with `GST number already exists.` The same normalized comparison is used in demo mode. Do not use this demo store for important data; it is temporary and not a database.

## Save, update, delete, and branches

- Save validates required form fields in the browser, posts the form to `POST /api/customers`, and shows success or the API error.
- Click the pencil icon on a row to load it into the form. Update sends the edited values to `PUT /api/customers/:id`.
- The trash icon asks for confirmation, then calls `DELETE /api/customers/:id` and reloads the table.
- Select a saved customer, enter a branch name, and click Add Branch. This appends the branch to that customer’s `branches` list. The main branch field shown in the table remains the customer’s primary branch.
- Cancel resets the form and clears the selected row.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API and database mode |
| GET | `/api/customers` | List customers |
| POST | `/api/customers` | Create a customer |
| PUT | `/api/customers/:id` | Update a customer |
| DELETE | `/api/customers/:id` | Delete a customer |
| POST | `/api/customers/:id/branches` | Add a branch to a customer |

## Postman examples

Set `baseUrl` to `http://localhost:5010`.

**Create:** `POST {{baseUrl}}/api/customers`, Body → raw → JSON:

```json
{
  "branchName": "CHENNAI",
  "customerName": "RND AUTOMATION PVT LTD",
  "customerCountry": "INDIA",
  "customerCode": "RND",
  "customerState": "TAMILNADU",
  "city": "CHENNAI",
  "companyName": "RND AUTOMATION",
  "gstNumber": "33AAAFAX1365WERW",
  "username": "RND",
  "password": "demo-pass",
  "paymentMode": "CREDIT"
}
```

Repeat with a GST value that differs only by letter case to see HTTP `409` and `GST number already exists.` The customer name, branch, country, code, state, city, company name, GST, username and password are required.

- **List:** `GET {{baseUrl}}/api/customers`
- **Update:** `PUT {{baseUrl}}/api/customers/CUSTOMER_ID` with the same JSON body and changed values.
- **Delete:** `DELETE {{baseUrl}}/api/customers/CUSTOMER_ID`
- **Add branch:** `POST {{baseUrl}}/api/customers/CUSTOMER_ID/branches` with `{"branchName":"BENGALURU"}`.

IDs are returned by the create/list requests. In demo mode IDs reset on server restart.

## Internship demo questions and answers

1. **What is React used for?** It renders the form and table and tracks the values the user changes.
2. **What does Express do?** It provides HTTP API routes for customer operations.
3. **How does the frontend call the backend?** With `fetch`, sending JSON and reading JSON responses.
4. **Where are records stored?** In MongoDB when `MONGODB_URI` is configured; otherwise temporarily in a server-side array for demo purposes.
5. **How is GST uniqueness protected?** Client and server normalize case and whitespace, the API checks for duplicates, and a MongoDB unique index is the final guard.
6. **How does editing work?** The row’s edit action fills the form, then PUT updates that record by ID.
7. **Why are passwords missing from the table?** The table intentionally renders only the customer fields needed for list view.
8. **What is a REST endpoint?** A URL and HTTP method that describe an operation on a resource, such as `GET /api/customers`.

## Small project scope

This is a learning project, not a production login system. Password values are stored as provided and should not be used with real accounts. A production system must hash passwords and add authentication/authorization, stricter validation, and secure deployment settings.
=======

