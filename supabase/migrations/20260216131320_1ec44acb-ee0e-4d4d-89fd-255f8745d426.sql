
-- Create storage bucket for company assets
INSERT INTO storage.buckets (id, name, public)
VALUES ('empresa-assets', 'empresa-assets', true);

-- Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload empresa assets"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'empresa-assets' AND auth.role() = 'authenticated');

-- Allow public read access
CREATE POLICY "Public can view empresa assets"
ON storage.objects
FOR SELECT
USING (bucket_id = 'empresa-assets');

-- Allow authenticated users to update their uploads
CREATE POLICY "Authenticated users can update empresa assets"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'empresa-assets' AND auth.role() = 'authenticated');

-- Allow authenticated users to delete their uploads
CREATE POLICY "Authenticated users can delete empresa assets"
ON storage.objects
FOR DELETE
USING (bucket_id = 'empresa-assets' AND auth.role() = 'authenticated');
