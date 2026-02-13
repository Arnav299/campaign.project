# Supabase Backend Setup Guide

## Overview
Your campaign and cohort management dashboard is now connected to Supabase for data persistence, authentication, and analytics tracking.

## What's Been Set Up

### 1. **Authentication**
- Sign up and login pages integrated with Supabase Auth
- Email verification required before account activation
- Secure password storage with bcrypt hashing
- Session management with HTTP-only cookies

### 2. **Database Tables**
The following tables have been created in your Supabase database:

#### `campaigns`
- Stores campaign information
- Fields: name, description, cohort_ids, budget, status, start_date, end_date, timestamps

#### `cohorts`
- Stores cohort definitions and rules
- Fields: name, description, rules (JSON), custom_columns (JSON), timestamps

#### `cohort_rules`
- Stores individual cohort filtering rules
- Fields: field, operator, value, include_exclude, timestamps

#### `contextual_targeting`
- Stores brand safety and contextual keywords
- Fields: campaign_id, keyword_type, keyword, match_type (exact, contains, broad)

#### `a_b_tests`
- Stores A/B test configurations and results
- Fields: campaign_id, variant_a, variant_b, sample_size, confidence_level, status, results (JSON)

#### `multi_armed_bandit`
- Stores MAB optimization data
- Fields: campaign_id, arm_id, impressions, clicks, conversions, performance_score

#### `analytics_data`
- Stores campaign performance metrics
- Fields: campaign_id, impressions, clicks, conversions, ctr, spend, timestamp

### 3. **API Routes**
Created secure API endpoints with user authentication:
- `POST /api/campaigns` - Create campaign
- `GET /api/campaigns` - List user's campaigns
- `POST /api/cohorts` - Create cohort
- `GET /api/cohorts` - List user's cohorts
- `POST /api/analytics` - Log analytics data
- `GET /api/analytics` - Fetch analytics with optional campaign filtering

### 4. **Environment Variables**
All required Supabase environment variables are automatically configured:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Public anonymous key for client-side auth
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key for server-side operations

## How to Use

### Sign Up a New User
1. Go to `/auth/signup`
2. Enter email and password
3. Check email for confirmation link
4. Click confirmation link to activate account
5. Login with credentials

### Creating Campaigns
\`\`\`typescript
const response = await fetch('/api/campaigns', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Summer Campaign',
    description: 'Q3 promotional campaign',
    budget: 50000,
    status: 'active',
    start_date: '2024-06-01',
    end_date: '2024-09-30'
  })
})
\`\`\`

### Creating Cohorts
\`\`\`typescript
const response = await fetch('/api/cohorts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'High-Value Users',
    description: 'Users with high engagement',
    rules: [
      { field: 'engagement_score', operator: 'greater_than', value: 75 },
      { field: 'location', operator: 'contains', value: 'US' }
    ],
    custom_columns: ['lifetime_value', 'purchase_frequency']
  })
})
\`\`\`

### Tracking Analytics
\`\`\`typescript
const response = await fetch('/api/analytics', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    campaign_id: 'campaign-uuid',
    impressions: 50000,
    clicks: 2500,
    conversions: 125,
    ctr: 0.05,
    spend: 5000
  })
})
\`\`\`

## Row Level Security (RLS)

All tables have RLS enabled. This means:
- Users can only see their own data
- Users cannot access other users' campaigns, cohorts, or analytics
- API endpoints automatically filter by `user_id`

## Running the Database Migration

The SQL script `scripts/001_create_tables.sql` contains all table definitions and RLS policies.

To apply the migration:
1. Go to your Supabase dashboard (https://supabase.com)
2. Navigate to SQL Editor
3. Create a new query
4. Copy and paste the contents of `scripts/001_create_tables.sql`
5. Run the query

Or use the Supabase CLI:
\`\`\`bash
supabase db push
\`\`\`

## Troubleshooting

### "Unauthorized" Error
- Check if you're logged in
- Verify the JWT token is included in requests
- Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set

### "Email not confirmed"
- New users must confirm their email before accessing protected routes
- They'll receive a confirmation email after signup
- Click the link in the email to activate the account

### "No data returned"
- Verify the user is logged in
- Check that data exists for the logged-in user
- Ensure user_id matches in the database

### Database Connection Issues
- Verify Supabase project URL is correct
- Check that API keys have proper permissions
- Ensure your IP address isn't blocked by Supabase firewall

## Next Steps

1. **Integrate with Components**: Update your dashboard components to fetch data from the API routes instead of using mock data
2. **Add More API Routes**: Create endpoints for updating/deleting campaigns and cohorts
3. **Implement Real-time**: Use Supabase Realtime for live updates on campaign performance
4. **Add Storage**: Use Supabase Storage for campaign assets and exports
5. **Set Up Webhooks**: Configure webhooks for external integrations

## Documentation Links

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Supabase Postgres](https://supabase.com/docs/guides/database)
- [Supabase RLS](https://supabase.com/docs/guides/auth/row-level-security)
