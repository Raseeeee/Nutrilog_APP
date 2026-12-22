import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_KEY } from '../config'

// El enlace del correo vuelve con el error en la dirección si ha caducado
export const linkFailed = window.location.hash.includes('error_code=')

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
