-- Add media_urls column to issues table
ALTER TABLE issues 
ADD COLUMN IF NOT EXISTS media_urls TEXT[] DEFAULT '{}';

-- Add media_urls column to drafts table
ALTER TABLE drafts 
ADD COLUMN IF NOT EXISTS media_urls TEXT[] DEFAULT '{}'; 