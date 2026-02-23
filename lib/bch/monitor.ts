// BCH transaction monitoring using Blockchair API
export interface Transaction {
  txid: string
  amount: number
  timestamp: string
  confirmations: number
}

export async function getAddressTransactions(address: string): Promise<Transaction[]> {
  try {
    // Remove prefix if present
    const cleanAddress = address.replace('bitcoincash:', '')
    
    const response = await fetch(
      `https://api.blockchair.com/bitcoin-cash/dashboards/address/${cleanAddress}`
    )
    
    if (!response.ok) {
      throw new Error('Failed to fetch transactions')
    }
    
    const data = await response.json()
    const addressData = data.data[cleanAddress]
    
    if (!addressData || !addressData.transactions) {
      return []
    }
    
    return addressData.transactions.map((tx: any) => ({
      txid: tx.hash,
      amount: tx.balance_change / 100000000, // Convert satoshis to BCH
      timestamp: tx.time,
      confirmations: data.context.state - tx.block_id + 1,
    })).filter((tx: Transaction) => tx.amount > 0) // Only incoming transactions
  } catch (error) {
    console.error('Error fetching transactions:', error)
    return []
  }
}

export async function getAddressBalance(address: string): Promise<number> {
  try {
    const cleanAddress = address.replace('bitcoincash:', '')
    
    const response = await fetch(
      `https://api.blockchair.com/bitcoin-cash/dashboards/address/${cleanAddress}`
    )
    
    if (!response.ok) {
      throw new Error('Failed to fetch balance')
    }
    
    const data = await response.json()
    const addressData = data.data[cleanAddress]
    
    return addressData?.address?.balance ? addressData.address.balance / 100000000 : 0
  } catch (error) {
    console.error('Error fetching balance:', error)
    return 0
  }
}
