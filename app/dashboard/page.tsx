'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { formatIDR, formatBCH } from '@/lib/bch/price'

interface Mosque {
  id: string
  name: string
}

interface Donation {
  id: string
  amount_bch: number
  amount_idr: number
  confirmed: boolean
  timestamp: string
  txid: string
}

interface Stats {
  totalBCH: number
  totalIDR: number
  count: number
}

export default function DashboardPage() {
  const [mosque, setMosque] = useState<Mosque | null>(null)
  const [donations, setDonations] = useState<Donation[]>([])
  const [stats, setStats] = useState<Stats>({ totalBCH: 0, totalIDR: 0, count: 0 })
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/login')
        return
      }

      // Fetch mosque
      const { data: mosqueData } = await supabase
        .from('mosques')
        .select('id, name')
        .eq('user_id', user.id)
        .single()

      if (!mosqueData) {
        router.push('/onboarding')
        return
      }

      setMosque(mosqueData)

      // Fetch donations
      const { data: donationsData } = await supabase
        .from('donations')
        .select(`
          id,
          amount_bch,
          amount_idr,
          confirmed,
          timestamp,
          txid,
          addresses!inner(mosque_id)
        `)
        .eq('addresses.mosque_id', mosqueData.id)
        .order('timestamp', { ascending: false })

      if (donationsData) {
        setDonations(donationsData as any)
        
        // Calculate stats
        const totalBCH = donationsData.reduce((sum, d) => sum + parseFloat(d.amount_bch as any), 0)
        const totalIDR = donationsData.reduce((sum, d) => sum + parseFloat(d.amount_idr as any), 0)
        
        setStats({
          totalBCH,
          totalIDR,
          count: donationsData.length,
        })
      }

      setLoading(false)

      // Subscribe to real-time updates
      const channel = supabase
        .channel('donations')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'donations',
          },
          () => {
            // Reload data on new donation
            loadData()
          }
        )
        .subscribe()

      return () => {
        supabase.removeChannel(channel)
      }
    }

    loadData()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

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
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-green-900">{mosque?.name}</h1>
              <p className="text-sm text-gray-500">Dashboard Masjid</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm text-gray-600 hover:text-green-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Keluar
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-6 rounded-2xl shadow-lg text-white">
            <p className="text-green-100 text-sm font-medium mb-2">Total Donasi (BCH)</p>
            <p className="text-4xl font-bold">{stats.totalBCH.toFixed(4)}</p>
            <p className="text-green-100 text-xs mt-1">Bitcoin Cash</p>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-cyan-600 p-6 rounded-2xl shadow-lg text-white">
            <p className="text-blue-100 text-sm font-medium mb-2">Total Donasi (IDR)</p>
            <p className="text-4xl font-bold">{formatIDR(stats.totalIDR)}</p>
            <p className="text-blue-100 text-xs mt-1">Rupiah</p>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-6 rounded-2xl shadow-lg text-white">
            <p className="text-purple-100 text-sm font-medium mb-2">Jumlah Donasi</p>
            <p className="text-4xl font-bold">{stats.count}</p>
            <p className="text-purple-100 text-xs mt-1">Transaksi</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 flex flex-wrap gap-4">
          <a
            href={`/friday/${mosque?.id}`}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all font-semibold"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
            Buka Mode Jumat
          </a>
          <a
            href={`/transparency/${mosque?.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-700 rounded-xl border-2 border-gray-200 hover:border-green-600 hover:text-green-600 transition-all font-semibold"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            Lihat Transparansi
          </a>
        </div>

        {/* Donations List */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="px-6 py-5 border-b border-gray-100">
            <h2 className="text-2xl font-bold text-green-900">Riwayat Donasi</h2>
            <p className="text-sm text-gray-500 mt-1">Semua transaksi donasi masuk</p>
          </div>
          <div className="divide-y divide-gray-100">
            {donations.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <p className="text-gray-500 font-medium">Belum ada donasi</p>
                <p className="text-gray-400 text-sm mt-1">Donasi akan muncul di sini setelah terkonfirmasi</p>
              </div>
            ) : (
              donations.map((donation) => (
                <div key={donation.id} className="px-6 py-5 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="text-xl font-bold text-green-900">{formatIDR(donation.amount_idr)}</p>
                      <p className="text-sm text-gray-600 mt-1">{formatBCH(donation.amount_bch)}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(donation.timestamp).toLocaleString('id-ID', {
                          dateStyle: 'long',
                          timeStyle: 'short'
                        })}
                      </p>
                    </div>
                    <div className="text-right ml-4">
                      <span
                        className={`inline-block px-3 py-1.5 text-xs font-semibold rounded-lg ${
                          donation.confirmed
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {donation.confirmed ? '✓ Terkonfirmasi' : '⏳ Pending'}
                      </span>
                      <p className="text-xs text-gray-400 mt-2 font-mono">
                        {donation.txid.substring(0, 10)}...
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
