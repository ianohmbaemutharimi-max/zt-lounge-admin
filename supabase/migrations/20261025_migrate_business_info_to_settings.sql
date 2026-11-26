-- Migrate business_info data to business_settings opening_hours column
-- This consolidates CMS-managed business info into the singleton business_settings table
-- Only runs if business_settings row with id=1 exists
--\n-- RECONCILED: Maps business_info.info_type → business_settings fields\n\n-- Update the singleton business_settings row with data from business_info
UPDATE business_settings SET
  -- Map hours info_type to opening_hours JSONB
  opening_hours = CASE
    WHEN (SELECT COUNT(*) FROM business_info WHERE info_type = 'hours') > 0 THEN
      (SELECT metadata::jsonb FROM business_info WHERE info_type = 'hours')
    ELSE
      opening_hours -- Keep existing value if no hours row exists
  END,
  -- Map location info_type to address (if address is currently empty)
  address = CASE
    WHEN (SELECT COUNT(*) FROM business_info WHERE info_type = 'location') > 0 THEN
      COALESCE(address, (SELECT content FROM business_info WHERE info_type = 'location'))
    ELSE
      address -- Keep existing value
  END,
  -- Map phone info_type to phone (if phone is currently empty)
  phone = CASE
    WHEN (SELECT COUNT(*) FROM business_info WHERE info_type = 'phone') > 0 THEN
      COALESCE(phone, (SELECT content FROM business_info WHERE info_type = 'phone'))
    ELSE
      phone -- Keep existing value
  END,
  -- Map whatsapp info_type to whatsapp (if whatsapp is currently empty)
  whatsapp = CASE
    WHEN (SELECT COUNT(*) FROM business_info WHERE info_type = 'whatsapp') > 0 THEN
      COALESCE(whatsapp, (SELECT content FROM business_info WHERE info_type = 'whatsapp'))
    ELSE
      whatsapp -- Keep existing value
  END
WHERE id = 1;