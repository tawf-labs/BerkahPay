# BerkahPay: Mosque Edition

Bitcoin Cash-based donation system for Indonesian mosques with transparent, traceable digital donations through QR codes.

## Features

- 🕌 **Mosque-First Design**: QR generation, donation receiving, and dashboard
- 📱 **Friday Mode**: Full-screen QR display with preset donation amounts
- 💰 **Dual Currency**: BCH amount + IDR equivalent at donation time
- 🔍 **Transparency**: Public dashboard with anonymized transactions
- ⚡ **Real-time Monitoring**: Live donation updates via Supabase subscriptions
- 🔐 **Watch-Only**: HD wallet with deterministic address generation (no custody)

## Tech Stack

- **Frontend**: Next.js 14+ with React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **BCH Integration**: @psf/bch-js for wallet generation
- **Transaction Monitoring**: Blockchair API
- **Price Data**: Coinbase API

## Setup Instructions

### 1. Clone and Install

```bash
git clone <repository-url>
cd tawf-donate
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the schema from `supabase/schema.sql`
3. Get your project URL and keys from Settings > API

### 3. Configure Environment Variables

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Usage Flow

### For Mosques

1. **Sign Up**: Create account at `/signup`
2. **Onboarding**: Complete mosque information at `/onboarding`
   - System auto-generates HD wallet and BCH address
   - Mnemonic displayed (save securely for demo)
3. **Dashboard**: View donations at `/dashboard`
4. **Friday Mode**: Display QR at `/friday/[mosqueId]`
   - Select preset amounts (50k, 100k, 250k, 500k IDR)
   - QR updates with BIP21 payment URI

### For Donors

1. Open BCH wallet app (Bitcoin.com, Electron Cash, etc.)
2. Scan QR code from Friday Mode display
3. Confirm transaction
4. Donation appears in mosque dashboard within minutes

### Public Transparency

- Anyone can view donations at `/transparency/[mosqueId]`
- Shows total donations, count, and recent transactions (anonymized)

## API Endpoints

- `POST /api/mosques/create` - Create mosque with HD wallet
- `GET /api/mosques/[mosqueId]/address` - Get mosque BCH address
- `GET /api/monitor/poll` - Poll BCH network for new transactions

## Transaction Monitoring

The system uses Blockchair API to monitor BCH addresses:

- Polls addresses for new transactions
- Stores transaction data with BCH/IDR conversion
- Updates confirmation status
- Triggers real-time updates via Supabase

To manually trigger monitoring:

```bash
curl http://localhost:3000/api/monitor/poll
```

For production, set up a cron job or use Vercel Cron to call this endpoint every 1-2 minutes.

## Database Schema

### Tables

- **mosques**: Mosque information and xpub
- **addresses**: Derived BCH addresses per mosque
- **donations**: Transaction records with BCH/IDR amounts

### Row Level Security

- Mosques can only view their own data
- Public can view addresses and donations (for transparency)
- Service role can insert addresses and donations

## Development Notes

### BCH Address Generation

- Uses BIP44 path: `m/44'/145'/0'/0/n`
- Generates xpub per mosque (watch-only)
- Derives addresses deterministically from xpub
- CashAddr format: `bitcoincash:qq...`

### Price Conversion

- Fetches BCH/USD from Coinbase
- Fetches USD/IDR from Coinbase
- Calculates BCH/IDR rate
- Snapshots rate at donation time

### Testing with Testnet

To test with BCH testnet:

1. Modify `lib/bch/wallet.ts` to use testnet
2. Get testnet BCH from faucet
3. Update Blockchair API to use testnet endpoint

## Production Deployment

### Vercel Deployment

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Cron Job Setup

Add `vercel.json`:

```json
{
  "crons": [{
    "path": "/api/monitor/poll",
    "schedule": "*/2 * * * *"
  }]
}
```

This polls for new donations every 2 minutes.

## Security Considerations

- **Watch-Only**: System never holds private keys
- **Mnemonic Display**: Only shown once during onboarding (demo purposes)
- **RLS Policies**: Database access controlled per mosque
- **Service Role**: Only used for monitoring service

## Future Enhancements

- Campaign management (fundraising goals)
- Multiple addresses per mosque
- Donor receipts via email
- SMS notifications for new donations
- Multi-language support
- Advanced analytics and charts
- Export donation reports

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
