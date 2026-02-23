export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <nav className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-emerald-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-xl">🕌</span>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">BerkahPay</h1>
          </div>
          <div className="flex items-center gap-3">
            <a href="/login" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">Masuk</a>
            <a href="/signup" className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:shadow-lg hover:scale-105 transition-all font-medium">
              Daftar
            </a>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-20">
          <div className="inline-block mb-4 px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
            Platform Donasi Digital Terpercaya
          </div>
          <h2 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Donasi Masjid dengan<br/>
            <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">Bitcoin Cash</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Platform donasi digital yang transparan dan mudah untuk masjid di Indonesia. 
            Terima donasi Bitcoin Cash dengan QR code, pantau secara real-time, dan tunjukkan transparansi kepada jamaah.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/signup" className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-xl hover:scale-105 transition-all font-semibold text-lg">
              Mulai Sekarang →
            </a>
            <a href="#features" className="px-8 py-4 bg-white text-gray-700 rounded-xl border-2 border-gray-200 hover:border-green-600 hover:text-green-600 transition-all font-semibold text-lg">
              Pelajari Lebih Lanjut
            </a>
          </div>
        </div>

        <div id="features" className="grid md:grid-cols-3 gap-8 mb-20">
          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 border border-gray-100">
            <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl flex items-center justify-center text-4xl mb-6">📱</div>
            <h3 className="text-2xl font-bold mb-3 text-gray-900">Mudah Digunakan</h3>
            <p className="text-gray-600 leading-relaxed">
              Jamaah cukup scan QR code dengan wallet Bitcoin Cash mereka. Tidak perlu registrasi atau aplikasi khusus.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 border border-gray-100">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl flex items-center justify-center text-4xl mb-6">🔍</div>
            <h3 className="text-2xl font-bold mb-3 text-gray-900">Transparan</h3>
            <p className="text-gray-600 leading-relaxed">
              Semua donasi tercatat di blockchain dan dapat dilihat publik melalui dashboard transparansi.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 border border-gray-100">
            <div className="w-16 h-16 bg-gradient-to-br from-yellow-100 to-orange-100 rounded-2xl flex items-center justify-center text-4xl mb-6">⚡</div>
            <h3 className="text-2xl font-bold mb-3 text-gray-900">Cepat & Murah</h3>
            <p className="text-gray-600 leading-relaxed">
              Bitcoin Cash memiliki biaya transaksi rendah dan konfirmasi cepat, cocok untuk donasi.
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-3xl p-12 sm:p-16 text-center shadow-2xl mb-20">
          <h3 className="text-4xl font-bold mb-4">Siap Menerima Donasi Digital?</h3>
          <p className="text-xl mb-10 text-green-50 max-w-2xl mx-auto">
            Daftarkan masjid Anda sekarang dan mulai terima donasi Bitcoin Cash dengan mudah dan transparan
          </p>
          <a
            href="/signup"
            className="inline-block px-10 py-5 bg-white text-green-600 rounded-xl font-bold text-lg hover:bg-green-50 hover:scale-105 transition-all shadow-xl"
          >
            Daftar Sekarang - Gratis
          </a>
        </div>

        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold mb-8">Fitur Utama</h3>
          <div className="grid md:grid-cols-2 gap-6 text-left">
            <div className="flex items-start space-x-4">
              <div className="text-2xl">✅</div>
              <div>
                <h4 className="font-bold mb-1">Mode Jumat</h4>
                <p className="text-gray-600">QR code full-screen dengan preset jumlah donasi untuk shalat Jumat</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="text-2xl">✅</div>
              <div>
                <h4 className="font-bold mb-1">Dashboard Real-time</h4>
                <p className="text-gray-600">Pantau donasi masuk secara langsung dengan notifikasi otomatis</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="text-2xl">✅</div>
              <div>
                <h4 className="font-bold mb-1">Konversi IDR Otomatis</h4>
                <p className="text-gray-600">Tampilkan nilai donasi dalam Rupiah berdasarkan kurs saat transaksi</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="text-2xl">✅</div>
              <div>
                <h4 className="font-bold mb-1">Halaman Transparansi Publik</h4>
                <p className="text-gray-600">Bagikan link transparansi ke jamaah untuk melihat riwayat donasi</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>© 2026 BerkahPay - Powered by Bitcoin Cash</p>
        </div>
      </footer>
    </div>
  )
}
