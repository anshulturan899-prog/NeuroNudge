import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://pppeijsdjfwvueurkiaa.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_nC3pB5CenS9ytYQBXRgSjA_3h1IBE_o';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
