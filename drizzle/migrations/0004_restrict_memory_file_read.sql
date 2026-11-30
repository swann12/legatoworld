DROP POLICY IF EXISTS garden_file_read ON storage.objects;
CREATE POLICY garden_file_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'memory-files' AND EXISTS (
  SELECT 1 FROM public.garden_memories m
  WHERE m.file_path = objects.name
    AND (public.is_circle_owner((select auth.uid()), m.circle_id)
         OR m.author_id = (select auth.uid())
         OR (m.status = 'approved' AND m.shared AND public.is_circle_member((select auth.uid()), m.circle_id)))
));