# Smart University Parking Management System

Software Engineering Lab – course project (Track B: Web Application).

A web app that shows which campus parking slots are free in real time, lets students and staff occupy and release a slot, and lets administrators manage slots and see how full each area is.

## Live site
Website: https://university-parking-hcnw.onrender.com

API documentation (Swagger): https://university-parking-hcnw.onrender.com/api/docs/

The free hosting sleeps after 15 minutes without visitors, so the first visit can take a minute or two.

## Team
| Member | Role |
|---|---|
| Omar Almuhtaseb | Team leader, Product Owner, Developer |
| Hammam Salameh | Scrum Master, Developer |
| Obada Jabri | Developer |

## Project structure
```
frontend/   React + TypeScript app
backend/    Node.js + Express REST API, with the Prisma schema and seed data
database/   Notes on the database
docs/       SRS and diagrams
```

## Run it
Start Docker Desktop, then in this folder:
```
docker compose up --build
```
This starts MySQL, the API and the website, and adds sample data.

- Website: http://localhost:8080
- API documentation (Swagger): http://localhost:3000/api/docs
- Administrator login: `admin@example.edu` / `change-me-please`
- To register, use `name@student.example.edu` (student) or `name@example.edu` (staff). The domains are set in `docker-compose.yml`.

`docker compose down` stops it. Add `-v` to also delete the data.

## Run the tests
The integration tests need the database, so start it first:
```
docker compose up -d db
cd backend
cp .env.example .env
npm ci
npx prisma generate
npm run db:migrate
npm run lint
npm test
```

## Planning
Jira board: https://obadajabari.atlassian.net/jira/software/projects/OOH/boards/2

## How we work with Git
- Never push directly to `main`.
- One branch per Jira ticket, with the name of its owner: `hammam/OOH-43-user-registration`
- Start every commit message with the ticket key: `OOH-43 Add registration form validation`
- Open a pull request and get it reviewed by another member before merging.
- Everyone commits from their own GitHub account.
