import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ihhzaivlbldlptpmxjdu.supabase.co';
// Note: In a production environment, ensure your RLS policies are set up correctly
// as this key is exposed on the client side.
const SUPABASE_ANON_KEY = 'sb_publishable_w6uXJfLUP2Rz9_ZGqFQdsQ_p2eIoPiC';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);