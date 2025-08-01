-- Drop existing policies
DROP POLICY IF EXISTS "Managers can view all issues" ON issues;
DROP POLICY IF EXISTS "Users can view issue attachments" ON issue_attachments;
DROP POLICY IF EXISTS "Users can view issue comments" ON issue_comments;

-- Create new policy for managers to view all issues
CREATE POLICY "Managers can view all issues"
  ON issues FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'manager'
    )
  );

-- Create new policy for managers to view all attachments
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

-- Create new policy for managers to view all comments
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