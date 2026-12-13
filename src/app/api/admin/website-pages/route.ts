import { NextRequest, NextResponse } from 'next/server';
import { withContentAccess } from '@/lib/auth/server';
import { getSupabaseServer } from '@/lib/supabase/server';

export const GET = withContentAccess(async (req: NextRequest) => {
  const supabase = await getSupabaseServer();
  
  const { searchParams } = new URL(req.url);
  const includeInactive = searchParams.get('include_inactive') === 'true';
  
  let query = supabase
    .from('website_pages')
    .select('*');
    
  if (!includeInactive) {
    query = query.eq('is_active', true);
  }
  
  const { data, error } = await query.order('display_order');
  
  if (error) {
    console.error('Error fetching website pages:', error);
    return NextResponse.json({ error: 'Failed to fetch pages' }, { status: 500 });
  }
  
  return NextResponse.json(data);
});

export const POST = withContentAccess(async (req: NextRequest) => {
  const supabase = await getSupabaseServer();
  
  try {
    const body = await req.json();
    const { name, slug, description, is_active = true } = body;
    
    // Validate required fields
    if (!name || !slug) {
      return NextResponse.json({ error: 'Name and slug are required' }, { status: 400 });
    }
    
    // Check if slug already exists
    const { data: existingPage } = await supabase
      .from('website_pages')
      .select('id')
      .eq('slug', slug)
      .single();
      
    if (existingPage) {
      return NextResponse.json({ error: 'Page with this slug already exists' }, { status: 400 });
    }
    
    const { data, error } = await supabase
      .from('website_pages')
      .insert({
        name,
        slug,
        description,
        is_active,
        display_order: 0 // Default order, can be updated later
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error creating website page:', error);
      return NextResponse.json({ error: 'Failed to create page' }, { status: 500 });
    }
    
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('Error creating website page:', error);
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
});