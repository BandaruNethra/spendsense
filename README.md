# SpendSense

I built SpendSense to help people keep track of their monthly expenses and budgets. It also compares this month’s spending with last month’s so users can see whether their spending has gone up or down.

## Problem Statement

It can be hard to remember where money goes or notice changes in spending from one month to another. SpendSense lets users record expenses, set budgets for different categories, and review their monthly spending in one place.

## Features

- Add an expense with an amount, category, date, and optional note.
- View expenses for a selected month.
- Edit and delete expenses.
- Set or update a monthly budget for a category.
- View total monthly spending, budget, and remaining budget.
- Compare this month’s spending with the previous month.
- See a spending insight when spending in a category increases.
- Validate expense and budget information and show errors.

## Technologies Used

- React.js and Vite for the frontend.
- Node.js and Express.js for the backend.
- MongoDB for storing expenses and budgets.
- Mongoose for working with MongoDB.
- CSS for styling.

## Application Structure

```text
spendsense/
├── client/                 # React and Vite frontend
│   └── src/
│       ├── components/     # Expense, budget, and summary components
│       └── services/       # Calls to the backend API
└── server/                 # Express backend
    ├── config/             # MongoDB connection
    ├── controllers/        # Expense, budget, and dashboard logic
    ├── middleware/         # Error handling and unknown routes
    ├── models/             # Expense and Budget models
    └── routes/              # API route definitions
```

The frontend sends requests to the backend through `/api`. The backend uses Mongoose to read and save information in MongoDB. During local development, Vite forwards `/api` requests to the server on port `5000`.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Check that the server is running |
| `GET` | `/api/expenses?month=YYYY-MM` | View expenses for a month |
| `POST` | `/api/expenses` | Add an expense |
| `PUT` | `/api/expenses/:id` | Update an expense |
| `DELETE` | `/api/expenses/:id` | Delete an expense |
| `GET` | `/api/budgets?month=YYYY-MM` | View budgets for a month |
| `PUT` | `/api/budgets` | Create or update a category budget |
| `GET` | `/api/dashboard?month=YYYY-MM` | Get monthly totals and the comparison with the previous month |

## Setup and Installation

### Prerequisites

- Node.js and npm
- MongoDB running locally

### 1. Clone the repository

```bash
git clone https://github.com/BandaruNethra/spendsense.git
cd spendsense
```

### 2. Install and configure the server

```bash
cd server
npm install
```

Create a `server/.env` file with your MongoDB connection information:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/spendsense
```

Do not add your real database password or `.env` file to GitHub.

Start the server from the `server` folder:

```bash
node index.js
```

### 3. Install and start the frontend

Open a second terminal at the project folder:

```bash
cd client
npm install
npm run dev
```

Open the local address printed by Vite in your browser.

## Validation and Error Handling

The server checks that expense amounts and budget limits are greater than zero. It also checks expense categories, dates, notes, and the month format used for budgets. If a request is invalid or a route does not exist, the server returns an error response.

## Manual Testing

I manually tested the expense create, read, update, and delete operations. I also added expenses and budgets for November and December, then checked the December dashboard to make sure it showed November’s spending comparison. The comparison worked successfully.

## How I Used Code0

| Activity | How Code0 helped | What I checked myself |
|---|---|---|
| File-by-file task plan | Code0 helped me break the project into files and tasks. | I compared the plan with the project files and used it to organize my work. |
| Project structure review | I asked Code0 to check whether my file structure looked right. | I checked the `client` and `server` folders in VS Code. |
| Git initialization | Code0 helped me initialize the inner project as a Git repository. | I checked the repository and confirmed that the project files were pushed to GitHub. |
| Routing explanation | I asked Code0 to explain how routing works in the project. | I checked the route files and used the app to verify its expense operations and dashboard comparison. |

## Known Limitations

- The app does not have user accounts or authentication.
- Expenses and budgets are not separated by user.
- I manually tested the main workflows; an automated test suite is not included.

## Screenshots

### Dashboard overview

![SpendSense dashboard overview](docs/screenshots/dashboard_overview.png)

### Expenses and budgets

![SpendSense expenses and budgets](docs/screenshots/Adding_expenses_and_budgets.png)

### List of expenses this month

![SpendSense list of expenses](docs/screenshots/list_of_expenses.png)

## Demo
https://spendsense-psi-eight.vercel.app/

### Deployment
- Frontend : [Vercel](https://spendsense-psi-eight.vercel.app/)
- Backend : Render (server/)
- Database : MongoDB Atlas

