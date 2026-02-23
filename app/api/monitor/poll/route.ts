import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getAddressTransactions } from '@/lib/bch/monitor'
import { getBCHIDRRate } from '@/lib/bch/price'

export async function GET(request: NextRequest) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: 'Missing environment variables' }, { status: 500 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )
  try {
    // Fetch all addresses
    const { data: addresses, error: addressError } = await supabase
      .from('addresses')
      .select('id, address, mosque_id')

    if (addressError) {
      return NextResponse.json({ error: addressError.message }, { status: 500 })
    }

    if (!addresses || addresses.length === 0) {
      return NextResponse.json({ message: 'No addresses to monitor' })
    }

    // Get current exchange rate
    const exchangeRate = await getBCHIDRRate()
    
    let newDonationsCount = 0

    // Check each address for new transactions
    for (const addr of addresses) {
      const transactions = await getAddressTransactions(addr.address)
      
      for (const tx of transactions) {
        // Check if transaction already exists
        const { data: existing } = await supabase
          .from('donations')
          .select('id')
          .eq('txid', tx.txid)
          .single()

        if (!existing) {
          // New donation found
          const amountIDR = tx.amount * exchangeRate
          
          await supabase.from('donations').insert({
            address_id: addr.id,
            txid: tx.txid,
            amount_bch: tx.amount,
            amount_idr: amountIDR,
            exchange_rate: exchangeRate,
            confirmed: tx.confirmations >= 1,
            timestamp: new Date(tx.timestamp).toISOString(),
          })
          
          newDonationsCount++
        } else {
          // Update confirmation status
          if (tx.confirmations >= 1) {
            await supabase
              .from('donations')
              .update({ confirmed: true })
              .eq('txid', tx.txid)
          }
        }
      }
      
      // Rate limiting - wait 1 second between requests
      await new Promise(resolve => setTimeout(resolve, 1000))
    }

    return NextResponse.json({
      message: 'Monitoring complete',
      addressesChecked: addresses.length,
      newDonations: newDonationsCount,
    })
  } catch (error) {
    console.error('Error monitoring donations:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
