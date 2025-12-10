# OAuth Setup Guide

This guide will walk you through setting up OAuth authentication (Google and GitHub) for the Healthcare Management System.

## Prerequisites

- A Supabase account and project
- A Google Cloud account (for Google OAuth)
- A GitHub account (for GitHub OAuth)

## Step 1: Configure Supabase Redirect URLs

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** > **URL Configuration**
3. Add the following redirect URLs:
   - `http://localhost:3000/auth/callback` (for local development)
   - `https://yourdomain.com/auth/callback` (for production)

## Step 2: Google OAuth Setup

### 2.1 Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google+ API**:
   - Go to **APIs & Services** > **Library**
   - Search for "Google+ API"
   - Click **Enable**

### 2.2 Create OAuth 2.0 Client ID

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth 2.0 Client ID**
3. If prompted, configure the OAuth consent screen:
   - User Type: **External** (or Internal if using Google Workspace)
   - App name: Your Healthcare System name
   - User support email: Your email
   - Developer contact: Your email
   - Click **Save and Continue**
   - Scopes: Click **Save and Continue** (default scopes are fine)
   - Test users: Add your email, then **Save and Continue**

4. Back to creating OAuth Client ID:
   - Application type: **Web application**
   - Name: Healthcare System OAuth
   - Authorized redirect URIs: Add the following:
     ```
     https://[your-project-ref].supabase.co/auth/v1/callback
     ```
     Replace `[your-project-ref]` with your Supabase project reference (found in your Supabase project URL)

5. Click **Create**
6. Copy the **Client ID** and **Client Secret**

### 2.3 Configure Google OAuth in Supabase

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** > **Providers**
3. Find **Google** in the list
4. Click to expand Google settings
5. Toggle **Enable Google provider** to ON
6. Paste your **Client ID** and **Client Secret**
7. Click **Save**

## Step 3: GitHub OAuth Setup

### 3.1 Create GitHub OAuth App

1. Go to [GitHub Settings](https://github.com/settings/developers)
2. Click **OAuth Apps** in the left sidebar
3. Click **New OAuth App**
4. Fill in the form:
   - **Application name**: Healthcare Management System
   - **Homepage URL**: `http://localhost:3000` (or your production URL)
   - **Authorization callback URL**: 
     ```
     https://[your-project-ref].supabase.co/auth/v1/callback
     ```
     Replace `[your-project-ref]` with your Supabase project reference
5. Click **Register application**
6. Copy the **Client ID**
7. Click **Generate a new client secret**
8. Copy the **Client secret** (you won't be able to see it again!)

### 3.2 Configure GitHub OAuth in Supabase

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** > **Providers**
3. Find **GitHub** in the list
4. Click to expand GitHub settings
5. Toggle **Enable GitHub provider** to ON
6. Paste your **Client ID** and **Client Secret**
7. Click **Save**

## Step 4: Test OAuth Login

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to `http://localhost:3000/auth/login`

3. Click the **Google** or **GitHub** button

4. Complete the OAuth flow:
   - You'll be redirected to Google/GitHub
   - Sign in and authorize the application
   - You'll be redirected back to your app

5. You should be logged in and redirected to `/dashboard`

## Troubleshooting

### OAuth redirect fails

- **Check redirect URLs**: Make sure the redirect URL in your OAuth provider matches exactly with the one in Supabase
- **Check Supabase URL Configuration**: Ensure your local/production URLs are added in Supabase Dashboard

### "Redirect URI mismatch" error

- The redirect URI in your OAuth provider must exactly match: `https://[your-project-ref].supabase.co/auth/v1/callback`
- Check for trailing slashes or typos

### OAuth button doesn't work

- Check browser console for errors
- Verify your Supabase environment variables are set correctly
- Make sure the OAuth provider is enabled in Supabase Dashboard

### User not created in database

- Check that the user role is being set correctly after OAuth login
- Verify the database schema is set up correctly
- Check Supabase logs for any errors

## Production Deployment

When deploying to production:

1. Update redirect URLs in:
   - Google Cloud Console OAuth credentials
   - GitHub OAuth App settings
   - Supabase URL Configuration

2. Update your environment variables:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_production_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_anon_key
   ```

3. Test OAuth flow in production environment

## Security Notes

- Never commit OAuth client secrets to version control
- Use environment variables for all sensitive data
- Regularly rotate OAuth client secrets
- Monitor OAuth usage in your Supabase dashboard
- Set up proper CORS policies in production

## Additional Resources

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [GitHub OAuth Documentation](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps)

