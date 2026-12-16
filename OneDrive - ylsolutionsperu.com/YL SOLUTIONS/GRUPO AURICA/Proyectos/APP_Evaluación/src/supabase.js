import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://yjxtdfzhfbarjtctpdvn.supabase.co'
const supabaseKey = 'sb_publishable_BRyjN4F00ONJD2Z90mhj_Q_Ho6fuxvX'

export const supabase = createClient(supabaseUrl, supabaseKey)
