# Healthcare Management System

A comprehensive healthcare management system built with Next.js and Supabase, featuring appointments, diagnostics, patient records, and AI-based recommendations.

## 🚀 Features

### For Patients
- ✅ Register and book appointments with preferred doctors
- ✅ Access test results online
- ✅ View medical history
- ✅ Multiple login methods (Email/Password, OTP, OAuth)

### For Doctors
- ✅ View patient medical histories
- ✅ Receive AI-based recommendations for potential diagnoses
- ✅ Manage appointments
- ✅ Access patient records

### For Admins
- ✅ Manage doctor availability
- ✅ Handle lab test data
- ✅ Process billing
- ✅ View system statistics

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth (Email/Password, OAuth, OTP)
- **UI Components**: Custom components with Tailwind CSS
- **Icons**: Lucide React

## 📋 Quick Start

See [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md) for detailed setup instructions.

### Basic Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Supabase**
   - Create a project at [supabase.com](https://supabase.com)
   - Run the SQL schema from `supabase/schema.sql`
   - Get your credentials from Settings > API

3. **Configure Environment Variables**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```

4. **Run the Application**
   ```bash
   npm run dev
   ```

For OAuth setup, see [OAUTH_SETUP.md](./OAUTH_SETUP.md)

## 🔐 Authentication Methods

### Email/Password Login
Standard email and password authentication through Supabase Auth.

### OTP (One-Time Password) Login
1. User enters email
2. System sends OTP to email
3. User enters OTP code
4. System verifies and logs in

### OAuth Login
- **Google OAuth**: Sign in with Google account
- **GitHub OAuth**: Sign in with GitHub account

See [OAUTH_SETUP.md](./OAUTH_SETUP.md) for detailed OAuth configuration steps.

## Database Schema

The system includes the following main tables:
- `patients` - Patient information
- `doctors` - Doctor profiles
- `appointments` - Appointment scheduling
- `medical_records` - Patient medical history
- `diagnostic_tests` - Lab test results
- `billing` - Billing information
- `user_roles` - User role management

## 📁 Project Structure

```
├── app/
│   ├── auth/
│   │   ├── login/              # Login page (OTP, OAuth, Password)
│   │   ├── register/           # Registration page
│   │   └── callback/           # OAuth callback handler
│   ├── dashboard/
│   │   ├── appointments/       # Appointment management
│   │   ├── test-results/       # Test results (patients)
│   │   ├── medical-history/    # Medical history (patients)
│   │   ├── patients/           # Patient list (doctors)
│   │   ├── ai-recommendations/ # AI recommendations (doctors)
│   │   ├── doctors/            # Doctor management (admin)
│   │   ├── lab-tests/          # Lab test management (admin)
│   │   └── billing/            # Billing management (admin)
│   ├── globals.css             # Global styles
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Landing page
├── components/
│   └── DashboardLayout.tsx     # Main dashboard layout
├── lib/
│   ├── supabase.ts             # Supabase client & types
│   └── auth.ts                 # Auth utilities
├── supabase/
│   └── schema.sql              # Database schema
├── OAUTH_SETUP.md              # OAuth configuration guide
├── SETUP_INSTRUCTIONS.md       # Detailed setup guide
└── README.md                   # This file
```

## Security

- Row Level Security (RLS) enabled on all tables
- Role-based access control
- Secure authentication with Supabase Auth
- Protected API routes

## License

MIT

