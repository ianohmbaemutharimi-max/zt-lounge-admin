import { NextRequest, NextResponse } from 'next/server';
import { withContentAccess } from '@/lib/auth/server';
import { getSupabaseServer } from '@/lib/supabase/server';

export const GET = withContentAccess(async (req: NextRequest) => {
  const supabase = await getSupabaseServer();

  const { searchParams } = new URL(req.url);
  const includeInactive = searchParams.get('include_inactive') === 'true';

  let query = supabase.from('service_card_types').select('*');

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  query = query.order('display_order');

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching service card types:', error);
    return NextResponse.json({ error: 'Failed to fetch service card types' }, { status: 500 });
  }

  return NextResponse.json(data);
});

export const POST = withContentAccess(async (req: NextRequest) => {
  const supabase = await getSupabaseServer();

  try {
    const body = await req.json();
    const { name } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const { data, error } = await supabase.from('service_card_types').insert({
      name,
      is_active: true,
      display_order: 0,
    }).select();

    if (error) {
      console.error('Error creating service card type:', error);
      return NextResponse.json({ error: 'Failed to create service card type' }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
});