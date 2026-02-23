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
              <span className="text-4xl">🕌</span>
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
                <span className="text-2xl">💰</span>
              </div>
              <p className="text-gray-600 text-sm font-medium">Total Donasi Terkonfirmasi</p>
            </div>
            <p className="text-4xl font-bold text-green-600 mb-2">{formatIDR(totalIDR)}</p>
            <p className="text-gray-500 text-sm">{formatBCH(totalBCH)}</p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📊</span>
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
            <h2 className="text-2xl font-bold text-gray-900">Donasi Terbaru</h2>
            <p className="text-sm text-gray-500 mt-1">20 donasi terakhir (anonim untuk privasi)</p>
          </div>
          <div className="divide-y divide-gray-100">
            {donations.length === 0 ? (
              <div className="px-6 sm:px-8 py-12 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">🎁</span>
                </div>
                <p className="text-gray-500 font-medium">Belum ada donasi terkonfirmasi</p>
                <p className="text-gray-400 text-sm mt-1">Donasi akan muncul di sini setelah terkonfirmasi</p>
              </div>
            ) : (
              donations.map((donation, index) => (
                <div key={index} className="px-6 sm:px-8 py-5 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xl font-bold text-gray-900">{formatIDR(donation.amount_idr)}</p>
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
