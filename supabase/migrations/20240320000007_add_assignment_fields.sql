-- Add assignment-related columns to issues table
ALTER TABLE issues
ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS assignment_comment TEXT,
ADD COLUMN IF NOT EXISTS deadline TIMESTAMP WITH TIME ZONE;

-- Add RLS policy for workers to view assigned issues
CREATE POLICY "Workers can view assigned issues"
ON issues
FOR SELECT
TO authenticated
USING (
  auth.uid() = assigned_to
);

-- Add RLS policy for managers to assign issues
CREATE POLICY "Managers can assign issues"
ON issues
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'manager'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'manager'
  )
); 