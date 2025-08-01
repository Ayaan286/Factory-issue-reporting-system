-- Drop existing tables with CASCADE
DROP TABLE IF EXISTS issue_attachments CASCADE;
DROP TABLE IF EXISTS issue_comments CASCADE;
DROP TABLE IF EXISTS issues CASCADE;

-- Recreate issues table with correct column name
CREATE TABLE issues (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  reported_by UUID REFERENCES auth.users ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL,
  urgency TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  location TEXT,
  media_urls TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create issue_attachments table
CREATE TABLE issue_attachments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  issue_id UUID REFERENCES issues ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create issue_comments table
CREATE TABLE issue_comments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  issue_id UUID REFERENCES issues ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Set up RLS policies for issues
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Workers can view their own issues" ON issues;
DROP POLICY IF EXISTS "Managers can view all issues" ON issues;
DROP POLICY IF EXISTS "Users can create their own issues" ON issues;
DROP POLICY IF EXISTS "Users can update their own issues" ON issues;

-- Allow workers to view their own issues
CREATE POLICY "Workers can view their own issues"
  ON issues FOR SELECT
  USING (
    auth.uid() = reported_by AND 
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'worker'
    )
  );

-- Allow managers to view all issues
CREATE POLICY "Managers can view all issues"
  ON issues FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'manager'
    )
  );

-- Allow users to create their own issues
CREATE POLICY "Users can create their own issues"
  ON issues FOR INSERT
  WITH CHECK (auth.uid() = reported_by);

-- Allow users to update their own issues
CREATE POLICY "Users can update their own issues"
  ON issues FOR UPDATE
  USING (auth.uid() = reported_by);

-- Set up RLS policies for issue_attachments
ALTER TABLE issue_attachments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view issue attachments" ON issue_attachments;
DROP POLICY IF EXISTS "Users can add attachments to their issues" ON issue_attachments;

CREATE POLICY "Users can view issue attachments"
  ON issue_attachments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM issues
      WHERE issues.id = issue_attachments.issue_id
      AND (
        issues.reported_by = auth.uid() OR
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE profiles.id = auth.uid() 
          AND profiles.role = 'manager'
        )
      )
    )
  );

CREATE POLICY "Users can add attachments to their issues"
  ON issue_attachments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM issues
      WHERE issues.id = issue_attachments.issue_id
      AND issues.reported_by = auth.uid()
    )
  );

-- Set up RLS policies for issue_comments
ALTER TABLE issue_comments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view issue comments" ON issue_comments;
DROP POLICY IF EXISTS "Users can add comments to issues" ON issue_comments;

CREATE POLICY "Users can view issue comments"
  ON issue_comments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM issues
      WHERE issues.id = issue_comments.issue_id
      AND (
        issues.reported_by = auth.uid() OR
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE profiles.id = auth.uid() 
          AND profiles.role = 'manager'
        )
      )
    )
  );

CREATE POLICY "Users can add comments to issues"
  ON issue_comments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM issues
      WHERE issues.id = issue_comments.issue_id
      AND issues.reported_by = auth.uid()
    )
  ); 