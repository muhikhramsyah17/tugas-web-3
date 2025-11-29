// Service API untuk mengelola data
const APIService = {
  data: null,

  // Load data dari JSON
  async loadData() {
    try {
      const response = await fetch("data/dataBahanAjar.json")
      this.data = await response.json()
      return this.data
    } catch (error) {
      console.error("Error loading data:", error)
      return null
    }
  },

  // Get semua data
  getData() {
    return this.data
  },

  // Get UPBJJ List
  getUpbjjList() {
    return this.data?.upbjjList || []
  },

  // Get Kategori berdasarkan UPBJJ
  getKategoriByUpbjj(upbjjKode) {
    return this.data?.kategoriList[upbjjKode] || []
  },

  // Get Stok List
  getStokList() {
    return this.data?.stok || []
  },

  // Get Pengiriman List
  getPengirimanList() {
    return this.data?.pengirimanList || []
  },

  // Get Paket List
  getPaketList() {
    return this.data?.paket || []
  },

  // Get Paket by Kode
  getPaketByKode(kode) {
    return this.data?.paket.find((p) => p.kode === kode)
  },

  // Get Tracking (DO List)
  getTrackingList() {
    return this.data?.tracking || []
  },

  // Add Stok baru
  addStok(stokData) {
    const stokList = this.getStokList()
    stokList.push({
      ...stokData,
      catatanHTML: stokData.catatanHTML || "",
    })
    return true
  },

  // Update Stok
  updateStok(kode, updateData) {
    const stokList = this.getStokList()
    const index = stokList.findIndex((s) => s.kode === kode)
    if (index !== -1) {
      stokList[index] = { ...stokList[index], ...updateData }
      return true
    }
    return false
  },

  // Delete Stok
  deleteStok(kode) {
    const stokList = this.getStokList()
    const index = stokList.findIndex((s) => s.kode === kode)
    if (index !== -1) {
      stokList.splice(index, 1)
      return true
    }
    return false
  },

  // Add DO (Delivery Order)
  addDO(doData) {
    const trackingList = this.getTrackingList()
    trackingList.push({
      ...doData,
      status: [],
    })
    return true
  },

  // Get DO by Nomor
  getDOByNomor(nomorDO) {
    const trackingList = this.getTrackingList()
    return trackingList.find((d) => d.nomorDO === nomorDO)
  },

  // Add Status ke DO
  addStatusToDO(nomorDO, status) {
    const doList = this.getTrackingList()
    const doItem = doList.find((d) => d.nomorDO === nomorDO)
    if (doItem) {
      if (!doItem.status) {
        doItem.status = []
      }
      doItem.status.push(status)
      return true
    }
    return false
  },

  // Generate Nomor DO otomatis
  generateNomorDO() {
    const year = new Date().getFullYear()
    const trackingList = this.getTrackingList()
    const doThisYear = trackingList.filter((d) => d.nomorDO.includes(year.toString()))
    const seq = doThisYear.length + 1
    return `DO${year}-${String(seq).padStart(3, "0")}`
  },
}

// Load data saat inisialisasi
APIService.loadData()

window.APIService = APIService
