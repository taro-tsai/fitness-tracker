import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://eakktnvirvkpizyepehl.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_pwiZuuVVUQY7dkS4NGJT6A_eu066uEG';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
