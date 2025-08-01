-- Add name column to profiles table
ALTER TABLE profiles ADD COLUMN name TEXT;

-- Update existing profiles to use email as name if name is null
UPDATE profiles SET name = email WHERE name IS NULL; 