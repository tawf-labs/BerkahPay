'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { formatIDR, formatBCH } from '@/lib/bch/price'

interface Mosque {
  name: string
  location: string
}

interface Donation {
  amount_bch: number
  amount_idr: number
  timestamp: string
}

export default function TransparencyPage() {
  const params = useParams()
  const mosqueId = params.mosqueId as string
  
  const [mosque, setMosque] = useState<Mosque | null>(null)
  const [donations, setDonations] = useState<Donation[]>([])
  const [totalBCH, setTotalBCH] = useState(0)
  const [totalIDR, setTotalIDR] = useState(0)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function loadData() {
      // Fetch mosque info
      const { data: mosqueData } = await supabase
        .from('mosques')
        .select('name, location')
        .eq('id', mosqueId)
        .single()

      if (mosqueData) {
        setMosque(mosqueData)
      }

      // Fetch donations (anonymized)
      const { data: donationsData } = await supabase
        .from('donations')
        .select(`
          amount_bch,
          amount_idr,
          timestamp,
          addresses!inner(mosque_id)
        `)
        .eq('addresses.mosque_id', mosqueId)
        .eq('confirmed', true)
        .order('timestamp', { ascending: false })
        .limit(20)

      if (donationsData) {
        setDonations(donationsData as any)
        
        // Calculate totals
        const bchTotal = donationsData.reduce((sum, d) => sum + parseFloat(d.amount_bch as any), 0)
        const idrTotal = donationsData.reduce((sum, d) => sum + parseFloat(d.amount_idr as any), 0)
        
        setTotalBCH(bchTotal)
        setTotalIDR(idrTotal)
      }

      setLoading(false)
    }

    loadData()
  }, [mosqueId])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50">
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <svg className="text-4xl text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg</span>
            </div>
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold">{mosque?.name}</h1>
              {mosque?.location && (
                <p className="text-green-100 text-lg mt-1">{mosque.location}</p>
              )}
            </div>
          </div>
          <p className="text-green-50 text-lg">Dashboard Transparansi Donasi</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {/* Total Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <p className="text-gray-600 text-sm font-medium">Total Donasi Terkonfirmasi</p>
            </div>
            <p className="text-4xl font-bold text-green-600 mb-2">{formatIDR(totalIDR)}</p>
            <p className="text-gray-500 text-sm">{formatBCH(totalBCH)}</p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
              </div>
              <p className="text-gray-600 text-sm font-medium">Jumlah Donasi</p>
            </div>
            <p className="text-4xl font-bold text-blue-600 mb-2">{donations.length}</p>
            <p className="text-gray-500 text-sm">Transaksi terkonfirmasi</p>
          </div>
        </div>

        {/* Recent Donations */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="px-6 sm:px-8 py-6 border-b border-gray-100">
            <h2 className="text-2xl font-bold text-green-900">Donasi Terbaru</h2>
            <p className="text-sm text-gray-500 mt-1">20 donasi terakhir (anonim untuk privasi)</p>
          </div>
          <div className="divide-y divide-gray-100">
            {donations.length === 0 ? (
              <div className="px-6 sm:px-8 py-12 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" /></svg>
                </div>
                <p className="text-gray-500 font-medium">Belum ada donasi terkonfirmasi</p>
                <p className="text-gray-400 text-sm mt-1">Donasi akan muncul di sini setelah terkonfirmasi</p>
              </div>
            ) : (
              donations.map((donation, index) => (
                <div key={index} className="px-6 sm:px-8 py-5 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xl font-bold text-green-900">{formatIDR(donation.amount_idr)}</p>
                      <p className="text-sm text-gray-600 mt-1">{formatBCH(donation.amount_bch)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-700">
                        {new Date(donation.timestamp).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(donation.timestamp).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Info */}
        <div className="mt-12 text-center">
          <div className="inline-block bg-white rounded-2xl shadow-lg border border-gray-100 px-8 py-6">
            <p className="text-gray-600 mb-2">🔒 Semua donasi ditampilkan secara anonim untuk privasi donatur</p>
            <p className="text-gray-500 text-sm">Powered by Bitcoin Cash Blockchain</p>
          </div>
        </div>
      </div>
    </div>
  )
}
