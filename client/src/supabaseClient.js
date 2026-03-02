import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://xoveahpmihflblunudrn.supabase.co';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhvdmVhaHBtaWhmbGJsdW51ZHJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzNTk1NTEsImV4cCI6MjA4NzkzNTU1MX0.yJ8TbGfvEXt0b6HFmSOd-6E4PJV28OjJaYE31dyf0T4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
