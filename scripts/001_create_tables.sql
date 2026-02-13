-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  company TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- Create campaigns table
CREATE TABLE IF NOT EXISTS public.campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed')),
  budget DECIMAL(12, 2),
  spent DECIMAL(12, 2) DEFAULT 0,
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  impressions INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  ctr DECIMAL(5, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "campaigns_select_own" ON public.campaigns FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "campaigns_insert_own" ON public.campaigns FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "campaigns_update_own" ON public.campaigns FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "campaigns_delete_own" ON public.campaigns FOR DELETE USING (auth.uid() = user_id);

-- Create cohorts table
CREATE TABLE IF NOT EXISTS public.cohorts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  filters JSONB DEFAULT '[]',
  custom_columns JSONB DEFAULT '[]',
  size INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE public.cohorts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "cohorts_select_own" ON public.cohorts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "cohorts_insert_own" ON public.cohorts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "cohorts_update_own" ON public.cohorts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "cohorts_delete_own" ON public.cohorts FOR DELETE USING (auth.uid() = user_id);

-- Create contextual targeting table
CREATE TABLE IF NOT EXISTS public.contextual_targeting (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('brand_safety', 'contextual_keyword')),
  keywords TEXT[] DEFAULT '{}',
  match_type TEXT DEFAULT 'broad' CHECK (match_type IN ('exact', 'contains', 'broad')),
  include BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE public.contextual_targeting ENABLE ROW LEVEL SECURITY;

CREATE POLICY "contextual_targeting_select_own" ON public.contextual_targeting FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "contextual_targeting_insert_own" ON public.contextual_targeting FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "contextual_targeting_update_own" ON public.contextual_targeting FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "contextual_targeting_delete_own" ON public.contextual_targeting FOR DELETE USING (auth.uid() = user_id);

-- Create A/B tests table
CREATE TABLE IF NOT EXISTS public.ab_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  variant_a_name TEXT NOT NULL,
  variant_b_name TEXT NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'running', 'paused', 'completed')),
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  confidence_level DECIMAL(5, 2) DEFAULT 0,
  winner TEXT CHECK (winner IN ('A', 'B', NULL)),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE public.ab_tests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ab_tests_select_own" ON public.ab_tests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "ab_tests_insert_own" ON public.ab_tests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "ab_tests_update_own" ON public.ab_tests FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "ab_tests_delete_own" ON public.ab_tests FOR DELETE USING (auth.uid() = user_id);

-- Create A/B test results table
CREATE TABLE IF NOT EXISTS public.ab_test_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.ab_tests(id) ON DELETE CASCADE,
  variant TEXT NOT NULL CHECK (variant IN ('A', 'B')),
  impressions INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  ctr DECIMAL(5, 2) DEFAULT 0,
  conversion_rate DECIMAL(5, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE public.ab_test_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ab_test_results_select_own" ON public.ab_test_results FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.ab_tests WHERE id = test_id AND user_id = auth.uid()));

-- Create multi-armed bandit table
CREATE TABLE IF NOT EXISTS public.bandit_arms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  arm_name TEXT NOT NULL,
  arm_config JSONB DEFAULT '{}',
  impressions INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  ctr DECIMAL(5, 2) DEFAULT 0,
  conversion_rate DECIMAL(5, 2) DEFAULT 0,
  confidence_score DECIMAL(5, 2) DEFAULT 0,
  is_winner BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE public.bandit_arms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bandit_arms_select_own" ON public.bandit_arms FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "bandit_arms_insert_own" ON public.bandit_arms FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "bandit_arms_update_own" ON public.bandit_arms FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "bandit_arms_delete_own" ON public.bandit_arms FOR DELETE USING (auth.uid() = user_id);

-- Create campaign performance tracking table
CREATE TABLE IF NOT EXISTS public.campaign_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  impressions INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  spend DECIMAL(12, 2) DEFAULT 0,
  ctr DECIMAL(5, 2) DEFAULT 0,
  conversion_rate DECIMAL(5, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(campaign_id, date)
);

ALTER TABLE public.campaign_performance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "campaign_performance_select_own" ON public.campaign_performance FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.campaigns WHERE id = campaign_id AND user_id = auth.uid()));

-- Create trigger for auto-creating profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data ->> 'full_name', NULL)
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
