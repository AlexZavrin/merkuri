
CREATE TABLE public.admin_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  login TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_accounts ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read admin accounts (needed for login verification)
CREATE POLICY "Anyone can read admin accounts"
  ON public.admin_accounts FOR SELECT
  USING (true);

-- Allow anyone to insert admin accounts (managed via creator mode in-app)
CREATE POLICY "Anyone can insert admin accounts"
  ON public.admin_accounts FOR INSERT
  WITH CHECK (true);

-- Allow anyone to delete admin accounts (managed via creator mode in-app)
CREATE POLICY "Anyone can delete admin accounts"
  ON public.admin_accounts FOR DELETE
  USING (true);
