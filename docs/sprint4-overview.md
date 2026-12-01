# Sprint 4 Overview

This document maps the Sprint 4 submission requirements to the work in this project.

## CRUD functionality

The brief asks for examples of each CRUD operation, with READ and CREATE as the minimum. All four are present.

- Create. A visitor can register a new account, which inserts a user. A signed in student can place an order, which inserts an order, its line items and a payment inside a transaction. An admin can add a new menu item.
- Read. The menu, the student order history, a single order confirmation, the staff order queue and the admin menu list are all read from the database.
- Update. A student changes cart quantities and the pick-up slot. Staff update an order's status. An admin edits a menu item and toggles its availability.
- Delete. A student removes a cart line. An admin deletes a menu item. Items that already appear in an order are protected by a foreign key and the interface explains this.

## Code quality, OOP and MVC

The application is organised with the MVC pattern. Routes map URLs to controllers, controllers hold the request logic, model classes own the data access, and Pug templates are the views. The models are object oriented. A BaseModel class provides shared data access behaviour, and the concrete models (User, Category, MenuItem, Order) inherit from it and add their own domain methods. This demonstrates inheritance, encapsulation and reuse.

## Deployment with docker-compose

The application is deployable with a single command through docker-compose. The compose file defines two services, the MySQL database and the Node application. The application waits for the database to become healthy before serving. The database design and the seed data are provided separately as SQL files and are loaded into the database container automatically on first start, which satisfies the requirement that data can be provided separately.

## Database

The database keeps the six-entity design from the earlier sprints, covering users, categories, menu items, orders, order items and payments. Passwords are stored as bcrypt hashes rather than plain text.

## Final task board and requirements

The features planned across the sprints are now implemented. The student ordering journey, the staff order management and the admin menu management are all working, which moves the remaining task board items from the earlier sprints into the done column.
