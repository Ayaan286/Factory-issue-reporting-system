-- Add location_address column to issues table
ALTER TABLE issues
ADD COLUMN location_address TEXT;

-- Add location_address column to drafts table
ALTER TABLE drafts
ADD COLUMN location_address TEXT; 