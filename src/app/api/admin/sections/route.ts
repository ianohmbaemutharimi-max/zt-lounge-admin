import { NextRequest, NextResponse } from 'next/server';
import { withContentAccess } from '@/lib/auth/server';
import { getSupabaseServer } from '@/lib/supabase/server';

export const GET = withContentAccess(async (req: NextRequest) => {
  const supabase = await getSupabaseServer();

  const { searchParams } = new URL(req.url);
  const pageId = searchParams.get('page_id');
  const includeInactive = searchParams.get('include_inactive') === 'true';

  let query = supabase.from('sections').select('*', { count: 'exact' });

  if (pageId) {
    query = query.eq('page_id', pageId);
  }

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query.order('display_order');

  if (error) {
    console.error('Error fetching sections:', error);
    return NextResponse.json({ error: 'Failed to fetch sections' }, { status: 500 });
  }

  return NextResponse.json(data);
});

export const POST = withContentAccess(async (req: NextRequest) => {
  const supabase = await getSupabaseServer();

  try {
    const body = await req.json();
    const { page_id, section_type, title, content, display_order = 0, is_active = true, anchor, config, service_category_id, service_card_type_id, display_all_service_categories = false, service_display_mode = 'categorized', section_type_id } = body;

    if (!page_id || !section_type) {
      return NextResponse.json({ error: 'Page ID and section type are required' }, { status: 400 });
    }

    const { data: existingPage } = await supabase.from('website_pages').select('id').eq('id', page_id).single();

    if (!existingPage) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    let sectionTypeCheck;
    if (section_type_id) {
      sectionTypeCheck = await supabase.from('section_types').select('key, name, description').eq('id', section_type_id).eq('is_active', true).single();
    } else {
      sectionTypeCheck = await supabase.from('section_types').select('key, name, description').eq('key', section_type).eq('is_active', true).single();
    }

    if (sectionTypeCheck.error) {
      return NextResponse.json({ error: `Invalid section type: ${section_type}${section_type_id ? ' (ID: ' + section_type_id + ')' : ''}` }, { status: 400 });
    }

    const finalAnchor = anchor || `${section_type.toLowerCase().replace(/\s+/g, '-')}-${display_order}`;

    const { data, error } = await supabase.from('sections').insert({
      page_id,
      section_type,
      title,
      content,
      display_order: display_order === 0 ? null : display_order,
      is_active,
      anchor: finalAnchor,
      config,
    });

    if (error) {
      console.error('Error creating section:', error);
      return NextResponse.json({ error: 'Failed to create section' }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    console.error('Error creating section:', error);
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
});