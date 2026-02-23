// Database types
export interface Mosque {
  id: string
  user_id: string
  name: string
  xpub: string
  location?: string
  contact?: string
  created_at: string
}

export interface Address {
  id: string
  mosque_id: string
  address: string
  derivation_index: number
  created_at: string
}

export interface Donation {
  id: string
  address_id: string
  txid: string
  amount_bch: number
  amount_idr: number
  exchange_rate: number
  donor_anonymous: boolean
  confirmed: boolean
  timestamp: string
  created_at: string
}

// API response types
export interface CreateMosqueResponse {
  mosque: Mosque
  address: Address
  mnemonic: string
}

export interface AddressResponse {
  address: string
}

export interface MonitorResponse {
  message: string
  addressesChecked: number
  newDonations: number
}

// BCH types
export interface WalletInfo {
  xpub: string
  mnemonic: string
}

export interface DerivedAddress {
  address: string
  index: number
}

export interface Transaction {
  txid: string
  amount: number
  timestamp: string
  confirmations: number
}
