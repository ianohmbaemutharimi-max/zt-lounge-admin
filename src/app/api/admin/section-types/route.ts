import { NextRequest, NextResponse } from 'next/server';
import { withContentAccess } from '@/lib/auth/server';
import { getSupabaseServer } from '@/lib/supabase/server';

export const GET = withContentAccess(async (req: NextRequest) => {
  const supabase = await getSupabaseServer();
  
  const { searchParams } = new URL(req.url);
  const includeInactive = searchParams.get('include_inactive') === 'true';
  
  let query = supabase
    .from('section_types')
    .select('*');
    
  if (!includeInactive) {
    query = query.eq('is_active', true);
  }
  
  const { data, error } = await query.order('display_order');
  
  if (error) {
    console.error('Error fetching section types:', error);
    return NextResponse.json({ error: 'Failed to fetch section types' }, { status: 500 });
  }
  
  return NextResponse.json(data);
});