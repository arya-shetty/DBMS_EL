# Healthcare Management System - Setup Instructions

## Quick Start Guide

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Wait for the project to be fully provisioned

2. **Set Up Database Schema**
   - In Supabase Dashboard, go to **SQL Editor**
   - Copy the contents of `supabase/schema.sql`
   - Paste and run the SQL script
   - This will create all necessary tables, indexes, and RLS policies

3. **Get Your Supabase Credentials**
   - Go to **Settings** > **API**
   - Copy your **Project URL** and **anon/public key**

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

**Important**: Never commit `.env.local` to version control!

### 4. Configure Email (for OTP)

1. Go to **Authentication** > **Settings** in Supabase Dashboard
2. Configure email settings:
   - For development: Use Supabase's built-in email service
   - For production: Set up custom SMTP in **Project Settings** > **Auth**

### 5. Set Up OAuth (Optional but Recommended)

Follow the detailed guide in `OAUTH_SETUP.md` to set up:
- Google OAuth
- GitHub OAuth

### 6. Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## First-Time Setup

### Create Your First Admin User

1. Register a new account at `/auth/register`
2. Select "Admin" as your role
3. After registration, you'll need to manually verify the user in Supabase:
   - Go to **Authentication** > **Users** in Supabase Dashboard
   - Find your user and click to verify their email

### Create Test Data

You can create test data through the UI:
- **As Admin**: Add doctors, create lab tests, manage billing
- **As Patient**: Register, book appointments
- **As Doctor**: View patients, generate AI recommendations

## Features Overview

### Patient Features
- ✅ Register and login (Email/Password, OTP, OAuth)
- ✅ Book appointments with doctors
- ✅ View test results online
- ✅ Access medical history

### Doctor Features
- ✅ View patient medical histories
- ✅ AI-based diagnosis recommendations
- ✅ Manage appointments

### Admin Features
- ✅ Manage doctor availability
- ✅ Handle lab test data
- ✅ Process billing
- ✅ View system statistics

## Database Structure

The system uses the following main tables:
- `patients` - Patient profiles
- `doctors` - Doctor profiles
- `appointments` - Appointment scheduling
- `medical_records` - Patient medical history
- `diagnostic_tests` - Lab test results
- `billing` - Billing information
- `user_roles` - User role management

All tables have Row Level Security (RLS) enabled for data protection.

## Troubleshooting

### "Invalid API key" error
- Check your `.env.local` file
- Verify your Supabase credentials are correct
- Make sure you're using the `anon` key, not the `service_role` key

### OTP not sending
- Check Supabase email settings
- Verify email templates are configured
- Check Supabase logs for errors

### OAuth not working
- Verify OAuth providers are enabled in Supabase
- Check redirect URLs match exactly
- See `OAUTH_SETUP.md` for detailed troubleshooting

### Database errors
- Ensure schema.sql was run successfully
- Check RLS policies are enabled
- Verify user roles are set correctly

## Production Deployment

### Before Deploying

1. **Update Environment Variables**
   - Use production Supabase project
   - Set production URLs in OAuth providers
   - Configure production email/SMTP

2. **Security Checklist**
   - ✅ RLS policies are enabled
   - ✅ Environment variables are secure
   - ✅ OAuth redirect URLs are correct
   - ✅ Email verification is enabled
   - ✅ HTTPS is enabled

3. **Build the Application**
   ```bash
   npm run build
   npm start
   ```

### Recommended Hosting Platforms

- **Vercel** (Recommended for Next.js)
- **Netlify**
- **AWS Amplify**
- **Railway**

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review Supabase documentation
3. Check Next.js documentation
4. Review the code comments

## Next Steps

- Set up OAuth providers (see `OAUTH_SETUP.md`)
- Configure custom email templates
- Add more AI recommendation features
- Integrate with diagnostic devices
- Set up automated backups

