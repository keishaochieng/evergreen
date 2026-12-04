# Evergreen

**Less food waste, less hunger.** Evergreen is a small marketplace where food vendors list produce that looks imperfect but is still safe to eat (cheap, collected and paid for at pickup), and scraps that are only good for compost. Built for **UN Sustainable Development Goal 2: Zero Hunger**.

## Live demo

| | Link |
|---|---|
| Video demo|https://youtu.be/XAPtd0af6A0 |
| Website | https://evergreen-chi-lake.vercel.app |
| API | https://evergreen-e5cx.onrender.com |  
| Code | https://github.com/keishaochieng/evergreen | 
| System design document | System design document | [docs/system-design.pdf](docs/system-design.pdf) |
The API runs on a free plan and sleeps when idle, so the first page load can take up to a minute.

## Demo logins

| Role | Email | Password |
|---|---|---|
| Buyer | buyer@evergreen.test | Password123! |
| Vendor | vendor@evergreen.test | Password123! |
| Admin | admin@evergreen.test | Password123! |

## Features

- Anyone can browse and filter listings by type, category and area, without an account.
- Vendors register, post listings (edible food must have a best-before date), and confirm or complete reservations.
- Buyers reserve a quantity, see the vendor's phone number, cancel (stock goes back) and pay at pickup.
- **Advanced feature: vendor ratings.** After pickup a buyer rates the vendor from 1 to 5 stars; the average shows on every listing.
- Admins see every listing and reservation and can remove a listing.
- Two buyers can never reserve the same last items: stock is checked and taken in one database step.

## Tech stack

- **Client:** React 19, Vite, React Router (hosted on Vercel)
- **API:** NestJS 11, Prisma 6, JWT login, bcrypt (hosted on Render)
- **Database:** PostgreSQL on Neon
- **Tests:** Jest and Supertest

## Screenshots

![Browse listings](docs/screenshots/browse.png)
![A listing](docs/screenshots/listing.png)
![Buyer reservations](docs/screenshots/reservations.png)
![Vendor shop](docs/screenshots/vendor-shop.png)
![Vendor reservations](docs/screenshots/vendor-listings.png)
![Admin](docs/screenshots/admin.png)

## Run it locally

You need Node 20 or newer and a PostgreSQL database (a free Neon project works).

```bash
# API
cd api
npm install
cp .env.example .env        # then fill in DATABASE_URL and JWT_SECRET
npx prisma migrate dev
npm run seed                # adds the demo accounts and listings
npm run start:dev           # http://localhost:3001

# Website (new terminal)
cd client
npm install
cp .env.example .env
npm run dev                 # http://localhost:5173
```

## Tests

```bash
cd api
npm test            # 24 unit tests (rules and services, database mocked)
npm run test:e2e    # 12 end-to-end tests against a real database
```

## More

- [DEPLOYMENT.md](DEPLOYMENT.md): how it is deployed
- [CONTRIBUTIONS.md](CONTRIBUTIONS.md): who did what
- [System design document (PDF)](docs/system-design.pdf)