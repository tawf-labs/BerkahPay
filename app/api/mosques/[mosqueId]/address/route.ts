import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ mosqueId: string }> }
) {
  try {
    const { mosqueId } = await params
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('addresses')
      .select('address')
      .eq('mosque_id', mosqueId)
      .order('derivation_index', { ascending: true })
      .limit(1)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }

    return NextResponse.json({ address: data.address })
  } catch (error) {
    console.error('Error fetching address:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
