import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://qglyfzvynngbdfipspjj.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFnbHlmenZ5bm5nYmRmaXBzcGpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4MDIxMTQsImV4cCI6MjA5MTM3ODExNH0.OM-uumuWNiTxkilUuQn96-NQ06bUWpuQr3Z5ptEsex0';

export const supabase = createClient(supabaseUrl, supabaseKey);
