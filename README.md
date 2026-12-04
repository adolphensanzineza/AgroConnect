<<<<<<< HEAD


# AgroConnect


AgroConnect is a web-based agricultural management application built with React, Vite, Node.js, Express, and MySQL.


## Run locally


1. Create the database and tables by running [`database/schema.sql`](./database/schema.sql) in MySQL.
2. Set `PORT`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `JWT_SECRET` in `.env`. Use a long, private value for `JWT_SECRET`.
3. Install dependencies with `npm install`.
4. Bootstrap the first administrator in PowerShell. Replace these placeholders with your administrator's email and a private password:

   ```powershell
   $env:ADMIN_EMAIL = "admin@example.com"
   $env:ADMIN_PASSWORD = "replace-with-a-private-password"
   npm run seed:admin
   Remove-Item Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD
   ```

   `npm run seed:admin` creates the administrator if it does not exist. If the email already belongs to an administrator, it replaces that account's password with a bcrypt hash and keeps the current account status. It refuses to promote an existing non-admin account. Do not use the example password outside local testing.

5. Run `npm start`. This builds the React frontend and starts Express on the configured `PORT` (use `3000` for the local setup). Open `http://localhost:3000`; the UI and API are served through this one port.

Run the automated unit tests with `npm test`. They use Node's built-in test runner and do not require a MySQL connection.

For frontend hot reloading during development, use `npm run client:dev` in a second terminal and open `http://localhost:5173`. Vite proxies `/api` requests to port `3000`. Old `/login.html` links redirect to `/`.

Administrators can create administrator, officer, and farmer accounts from the **Users** page. Farmer accounts also require a phone number and location. Passwords are hashed before storage; only administrators can use the user-management API.

Farmers can update their farm profile and create, edit, or delete their own crop, activity, and harvest records. Administrators and officers can review farmer profiles and manage community crop, activity, production, and resource records. Farmers can view resource inventory but cannot change it; record APIs enforce role and farmer ownership on the server.

After signing in, administrators see the community overview and user-management tools, farmers see their own crops and farm records, and agricultural officers see the community-wide field overview. Dashboard figures and recent records are loaded from MySQL; they are not sample values. JWT sessions are stored automatically in the browser; users sign in with their email and password and never need to paste a token.
=======

# AgroConnect

>>>>>>> 712fc22270e632112bf6ee70f293e4a29d59d882
