-- Migration: Update requests table status constraint
-- Run this in your Supabase SQL Editor to update the status values

-- Step 1: Drop the old check constraint
ALTER TABLE requests DROP CONSTRAINT IF EXISTS requests_status_check;

-- Step 2: Add the new check constraint with updated status values
ALTER TABLE requests ADD CONSTRAINT requests_status_check 
CHECK (status IN ('pending', 'approved', 'under-negotiation', 'rejected'));

-- Step 3: (Optional) Update any existing records with old status values
-- Uncomment and run these if you have existing data:

-- UPDATE requests SET status = 'approved' WHERE status = 'responded';
-- UPDATE requests SET status = 'under-negotiation' WHERE status = 'in-review';
-- UPDATE requests SET status = 'rejected' WHERE status = 'declined';
-- UPDATE requests SET status = 'rejected' WHERE status = 'closed';

-- Verify the changes
SELECT status, COUNT(*) as count 
FROM requests 
GROUP BY status;
