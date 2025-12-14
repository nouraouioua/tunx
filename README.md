# TUNX - Virtual Currency Exchange

A Coinbase-inspired virtual currency exchange web app for paper trading cryptocurrencies. Built with Next.js 14, TypeScript, Tailwind CSS, and Supabase.

![TUNX Screenshot](./docs/screenshot.png)

## Features

- 🔐 **Authentication** - Secure sign up/sign in with Supabase Auth
- 📊 **Portfolio Tracking** - Real-time portfolio value and P&L tracking
- 📈 **Markets** - Browse cryptocurrencies with search, filtering, and sorting
- 💹 **Paper Trading** - Buy/sell crypto with virtual funds (no real money)
- 💰 **Wallet** - Manage virtual deposits and withdrawals
- 📋 **Transactions** - Complete trading history with filters
- 🌙 **Dark Mode** - Beautiful light and dark themes
- 📱 **Responsive** - Fully responsive design for all devices

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, CSS Variables for theming
- **UI Components**: Radix UI primitives (shadcn/ui patterns)
- **Backend**: Supabase (PostgreSQL, Auth, Row Level Security)
- **Deployment**: Vercel (recommended)

## Getting Started

### Prerequisites

- Node.js 18.17+ 
- npm or yarn
- A Supabase account (free tier works)

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd tunx
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **Settings > API** and copy your project URL and anon key

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 5. Run Database Migrations

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of `supabase/migrations/001_initial_schema.sql`
4. Paste and run the SQL in the editor

This will:
- Create all necessary tables (profiles, markets, watchlists, holdings, orders, transfers, balances)
- Set up Row Level Security policies
- Create the trigger for auto-creating user profiles
- Seed the markets table with 15 cryptocurrencies

### 6. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
tunx/
├── app/
│   ├── (auth)/           # Auth pages (signin, signup)
│   ├── app/              # Protected app routes
│   │   ├── markets/      # Markets listing
│   │   ├── portfolio/    # Portfolio dashboard
│   │   ├── trade/        # Trading interface
│   │   ├── wallet/       # Wallet management
│   │   ├── transactions/ # Transaction history
│   │   └── settings/     # User settings
│   ├── globals.css       # Global styles & CSS variables
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Marketing landing page
├── components/
│   ├── markets/          # Markets-related components
│   ├── portfolio/        # Portfolio components
│   ├── providers/        # React context providers
│   ├── settings/         # Settings components
│   ├── shell/            # App shell (TopNav, SubTabs)
│   ├── trade/            # Trading components
│   ├── transactions/     # Transaction components
│   ├── ui/               # Reusable UI primitives
│   └── wallet/           # Wallet components
├── lib/
│   ├── supabase/         # Supabase client utilities
│   ├── types/            # TypeScript types
│   └── utils.ts          # Utility functions
├── supabase/
│   └── migrations/       # SQL migrations
└── middleware.ts         # Auth middleware
```

## Database Schema

### Tables

| Table | Description |
|-------|-------------|
| `profiles` | User profile data (display name, avatar) |
| `markets` | Cryptocurrency market data (prices, 24h change) |
| `watchlists` | User watchlist items |
| `holdings` | User crypto holdings |
| `orders` | Trade orders (buy/sell history) |
| `transfers` | Deposit/withdrawal history |
| `balances` | User cash balances |

### Row Level Security

All user-owned data is protected by RLS policies:
- Users can only read/write their own data
- Markets are read-only for authenticated users
- New users automatically get a profile and $10,000 USD balance

## Available Scripts

```bash
# Development
npm run dev       # Start dev server
npm run build     # Build for production
npm run start     # Start production server
npm run lint      # Run ESLint
```

## Customization

### Theme

The app uses CSS variables for theming. Edit `app/globals.css` to customize:

```css
:root {
  --primary: 221 83% 53%;        /* Primary brand color */
  --tunx-green: 142 71% 45%;     /* Positive/success color */
  --tunx-red: 0 84% 60%;         /* Negative/destructive color */
  /* ... more variables */
}
```

### Adding Markets

To add more cryptocurrencies, run this SQL in Supabase:

```sql
INSERT INTO public.markets (symbol, name, base, quote, price, change_24h, market_cap, volume_24h)
VALUES ('SYMBOL-USD', 'Name', 'SYMBOL', 'USD', 100.00, 1.5, 1000000000, 50000000);
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- AWS Amplify
- Self-hosted

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for learning or as a starting point for your own projects.

## Disclaimer

This is a **paper trading** platform for educational purposes only. No real money or cryptocurrencies are involved. The prices shown are static seed data and do not reflect real market prices.

---

Built with ❤️ using Next.js and Supabase
