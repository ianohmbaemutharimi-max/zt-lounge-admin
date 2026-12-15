import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServer } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await getSupabaseServer();
    const { data, error, count } = await supabase
      .from('sections')
      .select('*', { count: 'exact' })
      .eq('id', id)
      .single();

    if (error) {
      console.error('Database read error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch section', details: error.message },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: 'Section not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ data, count: count || 1 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await getSupabaseServer();
    const body = await request.json();
    
    // Never allow updating slug or route - these are locked fields
    const { slug, route, ...updateData } = body;
    
    const { data: existingSection, error: fetchError } = await supabase
      .from('sections')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) {
      console.error('Database read error:', fetchError);
      return NextResponse.json(
        { error: 'Failed to fetch section', details: fetchError.message },
        { status: 500 }
      );
    }

    if (!existingSection) {
      return NextResponse.json(
        { error: 'Section not found' },
        { status: 404 }
      );
    }

    // Check if user has permission to update this section
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Check if user can update this section: super_admin, admin, content_manager
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (
      profileError ||
      !profile ||
      !['super_admin', 'admin', 'content_manager'].includes(profile.role)
    ) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const { data: updatedSection, error: updateError } = await supabase
      .from('sections')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      console.error('Database update error:', updateError);
      return NextResponse.json(
        { error: 'Failed to update section', details: updateError.message },
        { status: 500 }
      );
    }

    if (!updatedSection) {
      return NextResponse.json(
        { error: 'Failed to update section - no data returned' },
        { status: 500 }
      );
    }

    revalidatePath('/admin/sections');
    return NextResponse.json({ data: updatedSection });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await getSupabaseServer();
    
    // Check if user has permission to delete this section
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Check if user can delete this section: super_admin only
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !profile || profile.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const { error: deleteError } = await supabase
      .from('sections')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('Database delete error:', deleteError);
      return NextResponse.json(
        { error: 'Failed to delete section', details: deleteError.message },
        { status: 500 }
      );
    }

    revalidatePath('/admin/sections');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}