-- Create a table for construction budget sessions
CREATE TABLE IF NOT EXISTS budget_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  filename TEXT NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, processing, completed, error
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for items extracted from the Excel file
CREATE TABLE IF NOT EXISTS budget_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  search_id UUID REFERENCES budget_searches(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity NUMERIC,
  unit TEXT,
  original_price NUMERIC,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for scraping results (best prices found)
CREATE TABLE IF NOT EXISTS scraping_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID REFERENCES budget_items(id) ON DELETE CASCADE,
  store_name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  store_contact TEXT,
  product_url TEXT,
  is_cheapest BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies (example setup, needs user auth to be functional)
ALTER TABLE budget_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE scraping_results ENABLE ROW LEVEL SECURITY;

-- Simple policy for authenticated users (can be refined later)
CREATE POLICY "Users can manage their own searches" 
  ON budget_searches FOR ALL 
  TO authenticated 
  USING (auth.uid() = user_id);
