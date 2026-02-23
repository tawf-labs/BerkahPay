import BCHJS from '@psf/bch-js'
const bchjs = new BCHJS()

export interface WalletInfo {
  xpub: string
  mnemonic: string
}

export interface DerivedAddress {
  address: string
  index: number
}

// Generate new HD wallet (for demo/testing only - in production, mosque would provide their own xpub)
export function generateWallet(): WalletInfo {
  const mnemonic = bchjs.Mnemonic.generate(128)
  const rootSeed = bchjs.Mnemonic.toSeed(mnemonic)
  const masterHDNode = bchjs.HDNode.fromSeed(rootSeed)
  
  // BIP44 path for BCH: m/44'/145'/0'/0
  const account = bchjs.HDNode.derivePath(masterHDNode, "m/44'/145'/0'/0")
  const xpub = bchjs.HDNode.toXPub(account)
  
  return { xpub, mnemonic }
}

// Derive address from xpub at specific index
export function deriveAddress(xpub: string, index: number): DerivedAddress {
  const node = bchjs.HDNode.fromXPub(xpub)
  const child = bchjs.HDNode.derive(node, index)
  const address = bchjs.HDNode.toCashAddress(child)
  
  return { address, index }
}

// Generate BIP21 payment URI with amount
export function generatePaymentURI(address: string, amountBCH?: number): string {
  if (!amountBCH) return address
  return `${address}?amount=${amountBCH.toFixed(8)}`
}
