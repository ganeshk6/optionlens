# OptionLens

OptionLens is an options strategy analysis application that helps users create option strategies, understand their potential payoff and analyse important risk metrics.

Users can create strategies using different option legs, view strategy analysis and get AI-generated explanations in simple language.

## 1. Features

- User authentication and protected routes.
- Create and manage options strategies.
- Add option legs with CALL/PUT and BUY/SELL positions.
- Strategy presets for common options strategies.
- Option chain data and CSV upload support.
- Strategy payoff and P&L analysis.
- Option Greeks and implied volatility analysis.
- AI-powered explanations of options strategies.
- Real AI provider and mock provider support.
- Markdown-based AI explanation display.

## 2. Tech Stack

### Frontend
- Next.js
- TypeScript
- Tailwind CSS
- Redux Toolkit
- Recharts

### Backend
- Node.js
- Express.js
- TypeScript
- Prisma ORM

### Databases
- PostgreSQL – Used for relational data such as users, strategies and strategy legs.
- MongoDB – Used for option-chain snapshots and analysis-related data.

### AI Integration
- LangChain
- Groq provider
- Mock AI provider
- Custom system prompt for strategy explanations

## 3. Project Architecture

OptionLens follows a frontend-backend architecture.

### Frontend

The frontend is responsible for the user interface, authentication flow, strategy creation, option-chain display and analysis results.

Redux Toolkit is used to manage application state and API-related data.

### Backend

The backend provides REST APIs for authentication, strategies, option-chain data and strategy analysis.

It handles request validation, business logic, database operations and AI provider integration.

### PostgreSQL

PostgreSQL stores structured application data, including:

- Users
- Strategies
- Strategy legs

Prisma is used to communicate with PostgreSQL.

### MongoDB

MongoDB stores option-chain snapshots and analysis-related documents that do not require the same relational structure.

### AI Flow

The AI explanation feature receives strategy details and calculated analysis from the backend.

A custom system prompt instructs the AI to explain the strategy using only the supplied values. It also prevents the AI from inventing financial values or giving investment advice.

The application supports a real AI provider and a mock provider.

## 4. Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL
- MongoDB

### Clone the Repository

```bash
git clone https://github.com/ganeshk6/optionlens.git
cd optionlens
```

### Install Dependencies

Install dependencies in the frontend and backend directories.

```bash
cd frontend
npm install
```

```bash
cd ../backend
npm install
```

Use your actual frontend and backend directory names if they are different.

### Environment Variables

Create `.env` files using the provided `.env.example` files.

Configure the required values for:

- PostgreSQL database connection
- MongoDB connection
- JWT authentication
- AI provider selection
- AI provider API key
- Frontend and backend URLs

Example AI configuration:

```env
AI_PROVIDER=mock
GROQ_API_KEY=your_groq_api_key
```

Use `mock` when testing without a real AI API key. Configure the real provider and its API key when you want AI-generated explanations.

Never commit actual API keys or secrets to GitHub.

### Database Setup

Make sure PostgreSQL and MongoDB are running.

Configure the database connection strings in the backend environment file.

Generate the Prisma client:

```bash
npx prisma generate
```

Run database migrations:

```bash
npx prisma migrate dev
```

Run these Prisma commands from the backend directory containing the Prisma schema.

### Start the Application

Start the backend using the development script configured in its `package.json`:

```bash
npm run dev
```

Start the frontend using its development script:

```bash
npm run dev
```

Check the respective `package.json` files for the available scripts and run the frontend and backend in separate terminals.

## Demo Login Credentials

You can use the following credentials to test the application:

- **Email:** ganesh620671@gmail.com
- **Password:** Ganesh@12345
- **Live URL:** https://optionlens-eight.vercel.app/dashboard

## Sample Data

A sample option chain CSV file is provided for testing the CSV upload functionality.

## 5. How the Engine Works

The options strategy engine analyses option legs and calculates the potential profit and loss at expiry.

Here is a simple example of a **Bull Call Spread**.

### Example Strategy

Suppose the trader creates the following strategy:

| Action | Option | Strike | Premium |
|---|---|---:|---:|
| BUY | CALL | ₹100 | ₹10 |
| SELL | CALL | ₹110 | ₹4 |

Both options have the same expiry and quantity.

### Step 1: Net Premium

The trader pays ₹10 for the bought call and receives ₹4 from the sold call.

Net Premium = Buy Premium − Sell Premium

Net Premium = ₹10 − ₹4 = **₹6 debit per unit**

### Step 2: Maximum Loss

The maximum loss is limited to the net premium paid.

Maximum Loss = Net Premium

Maximum Loss = **₹6 per unit**

This happens when the underlying price expires at or below ₹100.

### Step 3: Maximum Profit

The difference between the two strike prices is ₹10.

Maximum Profit = Strike Difference − Net Premium

Maximum Profit = (₹110 − ₹100) − ₹6

Maximum Profit = **₹4 per unit**

This happens when the underlying price expires at or above ₹110.

### Step 4: Breakeven Point

Breakeven is the lower strike price plus the net premium paid.

Breakeven = Lower Strike + Net Premium

Breakeven = ₹100 + ₹6

Breakeven = **₹106**

### Final Result

| Metric | Value |
|---|---:|
| Net Premium | ₹6 debit per unit |
| Maximum Profit | ₹4 per unit |
| Maximum Loss | ₹6 per unit |
| Breakeven | ₹106 |

These values are per unit. For the actual contract, multiply the per-unit profit or loss by the total number of units traded, including the applicable lot size and quantity.

This is an illustrative example to explain the calculation. Brokerage, taxes and other trading charges are not included.

## 6. Testing

The Part B position calculation test can be executed using Node.js's built-in test runner:

```bash
node --test part-b/tests/positions.test.ts
```

The test checks the original position calculation code and demonstrates an incorrect average-price calculation.

The original code is intentionally kept unchanged for the code review exercise, so the test is expected to identify the existing bug rather than pass.

## 7. Known Limitations

- The backend currently uses Express.js with TypeScript instead of NestJS.
- The Part B original position calculation code contains identified bugs and is preserved unchanged for review.
- The Part B test uses Node.js's built-in test runner instead of Jest.
- AI-generated explanations depend on the quality and availability of the supplied strategy analysis data.
- The mock AI provider is intended for development and testing, not real AI-generated responses.
- Market data and analysis accuracy depend on the quality and freshness of the available option-chain data.
- Brokerage, taxes and other trading charges may not be included in illustrative payoff calculations.

## 8. AI Usage

ChatGPT was used during development to understand options concepts, review code, discuss system design, identify possible bugs and improve the AI explanation prompt.

The AI usage, useful prompts and development approach are documented in [AI_USAGE.md](./AI_USAGE.md).

## 9. Assignment Documentation

- [Part B – Code Review](./part-b/REVIEW.md)
- [Part C – Written Answers](./ANSWERS.md)
- [AI Usage](./AI_USAGE.md)

## 10. Disclaimer

OptionLens is an educational and analytical project. It is not a financial advisory platform and does not provide investment recommendations.

All calculations and strategy outcomes should be independently verified before making any trading decisions.