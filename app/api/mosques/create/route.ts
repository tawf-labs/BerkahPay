import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateWallet, deriveAddress } from '@/lib/bch/wallet'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, location, contact } = body

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    // Generate HD wallet
    const { xpub, mnemonic } = generateWallet()
    
    // Create mosque record
    const { data: mosque, error: mosqueError } = await supabase
      .from('mosques')
      .insert({
        user_id: user.id,
        name,
        xpub,
        location,
        contact,
      })
      .select()
      .single()

    if (mosqueError) {
      return NextResponse.json({ error: mosqueError.message }, { status: 500 })
    }

    // Derive first address
    const { address, index } = deriveAddress(xpub, 0)
    
    // Store address
    const { data: addressData, error: addressError } = await supabase
      .from('addresses')
      .insert({
        mosque_id: mosque.id,
        address,
        derivation_index: index,
      })
      .select()
      .single()

    if (addressError) {
      return NextResponse.json({ error: addressError.message }, { status: 500 })
    }

    return NextResponse.json({
      mosque,
      address: addressData,
      mnemonic, // Return for demo purposes only - in production, never expose this
    })
  } catch (error) {
    console.error('Error creating mosque:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
