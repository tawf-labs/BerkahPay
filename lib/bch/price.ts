// Fetch BCH/IDR exchange rate from Coinbase
export async function getBCHIDRRate(): Promise<number> {
  try {
    // Get BCH/USD rate
    const usdResponse = await fetch('https://api.coinbase.com/v2/exchange-rates?currency=BCH')
    const usdData = await usdResponse.json()
    const bchUsdRate = parseFloat(usdData.data.rates.USD)
    
    // Get USD/IDR rate
    const idrResponse = await fetch('https://api.coinbase.com/v2/exchange-rates?currency=USD')
    const idrData = await idrResponse.json()
    const usdIdrRate = parseFloat(idrData.data.rates.IDR)
    
    // Calculate BCH/IDR
    return bchUsdRate * usdIdrRate
  } catch (error) {
    console.error('Error fetching exchange rate:', error)
    // Fallback rate (approximate)
    return 5000000 // 1 BCH ≈ 5,000,000 IDR
  }
}

// Convert IDR to BCH
export function idrToBCH(idr: number, rate: number): number {
  return idr / rate
}

// Format IDR currency
export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount)
}

// Format BCH amount
export function formatBCH(amount: number): string {
  return `${amount.toFixed(8)} BCH`
}
