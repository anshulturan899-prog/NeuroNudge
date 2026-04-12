import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pppeijsdjfwvueurkiaa.supabase.co';
const supabaseAnonKey = 'sb_publishable_nC3pB5CenS9ytYQBXRgSjA_3h1IBE_o';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
