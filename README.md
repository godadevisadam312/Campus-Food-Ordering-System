# CampusEats - Sprint 4 Final Version

The final version of the Campus Food Ordering System. It is a full-stack JavaScript web application. The back end runs on Node.js with Express, pages are rendered with Pug, data is stored in MySQL, and the code is organised using the MVC pattern with object-oriented model classes.

## What this version delivers

- Real account registration and login for three roles (student, staff, admin), with passwords stored as bcrypt hashes and access controlled by role.
- Full CRUD across the application.
  - Create: register an account, place an order, add a menu item.
  - Read: browse the menu, view orders and the order queue, list menu items.
  - Update: change cart quantities, edit a menu item, toggle availability, update an order's status.
  - Delete: remove a cart item, delete a menu item.
- An MVC structure with routes, controllers, OOP models and Pug views kept in separate layers.
- A docker-compose setup that runs the application and the database together, with the database design and data supplied separately as SQL files.

## Technology

- Node.js with Express for the server, routing and controllers
- Pug for the views
- MySQL for storage, through the mysql2 driver
- bcryptjs for password hashing
- express-session for authentication sessions
- Docker and docker-compose for deployment

## Project structure (MVC)

```
campuseats/
  app.js                  Express application setup
  server.js               Start script (waits for the database)
  config/db.js            MySQL connection pool
  models/                 OOP data classes (BaseModel + User, Category, MenuItem, Order)
  services/CartService.js Cart pricing from the database
  controllers/            Request handling for each area
  routes/                 URL to controller mapping
  middleware/auth.js      Login and role access control
  views/                  Pug templates (student, staff, admin)
  public/css/             Stylesheet
  db/schema.sql           Database design
  db/seed.sql             Seed data
  db/campuseats_full.sql  Schema and seed combined in one file
  Dockerfile
  docker-compose.yml
```

## Run with Docker (recommended)

This is the one-command route and matches the deployment requirement. Docker Desktop must be installed and running.

```
docker compose up --build
```

The database starts first, loads the schema and seed data automatically, and the application waits for it before serving. When it is ready, open the application in a browser.

```
http://localhost:3000
```

To stop it, press Ctrl and C, then run `docker compose down`. To reset the data, run `docker compose down -v` to remove the database volume.

## Run locally without Docker

1. Install dependencies.

   ```
   npm install
   ```

2. Copy the environment file and set your MySQL login.

   ```
   cp .env.example .env
   ```

3. Create the database and load the data. Either run the helper script,

   ```
   npm run db:setup
   ```

   or load the combined SQL file in the MySQL client.

   ```
   mysql -u root -p < db/campuseats_full.sql
   ```

4. Start the application.

   ```
   npm start
   ```

## Demo accounts

| Role    | Email                          | Password     |
|---------|--------------------------------|--------------|
| Student | aisha.khan@university.ac.uk    | password123  |
| Staff   | david.okoro@university.ac.uk   | staff123     |
| Admin   | admin@university.ac.uk         | admin123     |

You can also register a new student account from the login page.

## Role journeys

- Student signs in and lands on the menu, builds a cart, chooses a pick-up slot, places an order and tracks its status.
- Staff signs in and lands on the order queue, then moves each order through received, preparing, ready and collected.
- Admin signs in and lands on the menu manager, then creates, edits, toggles availability and deletes menu items.

## Quick render check

```
npm run smoke
```

This renders every page for each role with an in-memory database stub, so it confirms the templates and controllers work without needing MySQL.
