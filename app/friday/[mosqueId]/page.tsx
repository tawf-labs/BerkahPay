'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { QRCodeSVG } from 'qrcode.react'
import { getBCHIDRRate, idrToBCH, formatIDR, formatBCH } from '@/lib/bch/price'
import { generatePaymentURI } from '@/lib/bch/wallet'

const PRESET_AMOUNTS = [50000, 100000, 250000, 500000]

export default function FridayModePage() {
  const params = useParams()
  const mosqueId = params.mosqueId as string
  
  const [address, setAddress] = useState('')
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null)
  const [bchRate, setBchRate] = useState(0)
  const [loading, setLoading] = useState(true)
  const [paymentURI, setPaymentURI] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch mosque address
        const response = await fetch(`/api/mosques/${mosqueId}/address`)
        const data = await response.json()
        setAddress(data.address)
        
        // Fetch exchange rate
        const rate = await getBCHIDRRate()
        setBchRate(rate)
        
        setPaymentURI(data.address)
      } catch (error) {
        console.error('Error loading data:', error)
      } finally {
        setLoading(false)
      }
    }
    
    loadData()
  }, [mosqueId])

  const handleAmountSelect = (idrAmount: number) => {
    setSelectedAmount(idrAmount)
    const bchAmount = idrToBCH(idrAmount, bchRate)
    const uri = generatePaymentURI(address, bchAmount)
    setPaymentURI(uri)
  }

  const handleClear = () => {
    setSelectedAmount(null)
    setPaymentURI(address)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-600 to-emerald-800">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl text-white">Memuat...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-600 via-emerald-600 to-green-800 text-white p-4 sm:p-6">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-block w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mb-4">
            <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-3">Donasi Jumat</h1>
          <p className="text-green-50 text-lg">Scan QR untuk berdonasi dengan Bitcoin Cash</p>
        </div>

        {/* QR Code Display */}
        <div className="bg-white p-6 sm:p-10 rounded-3xl shadow-2xl mb-8">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-gray-50 rounded-2xl">
              <QRCodeSVG
                value={paymentURI}
                size={280}
                level="M"
                includeMargin={true}
              />
            </div>
          </div>
          
          {selectedAmount && (
            <div className="text-center border-t border-gray-200 pt-6">
              <p className="text-gray-500 text-sm font-medium mb-2">Jumlah Donasi</p>
              <p className="text-4xl font-bold text-green-600 mb-2">{formatIDR(selectedAmount)}</p>
              <p className="text-gray-500 text-sm">
                ≈ {formatBCH(idrToBCH(selectedAmount, bchRate))}
              </p>
            </div>
          )}
        </div>

        {/* Preset Amount Buttons */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {PRESET_AMOUNTS.map((amount) => (
            <button
              key={amount}
              onClick={() => handleAmountSelect(amount)}
              className={`py-6 px-4 rounded-2xl text-xl font-bold transition-all ${
                selectedAmount === amount
                  ? 'bg-white text-green-600 shadow-2xl scale-105'
                  : 'bg-white/20 backdrop-blur-sm hover:bg-white/30 active:scale-95'
              }`}
              style={{ minHeight: '90px' }}
            >
              {formatIDR(amount)}
            </button>
          ))}
        </div>

        {/* Clear Button */}
        {selectedAmount && (
          <button
            onClick={handleClear}
            className="w-full py-4 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-2xl font-semibold transition-all mb-6"
          >
            Hapus Jumlah
          </button>
        )}

        {/* Address Display */}
        <div className="text-center bg-white/10 backdrop-blur-sm rounded-2xl p-4">
          <p className="text-green-100 text-xs mb-2 font-medium">Alamat BCH:</p>
          <p className="text-white/90 text-xs font-mono break-all">{address}</p>
        </div>
      </div>
    </div>
  )
}
