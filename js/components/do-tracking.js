const Vue = window.Vue
const APIService = window.APIService

// Component: DO Tracking
Vue.component("do-tracking", {
  template: "#tpl-tracking",
  data() {
    return {
      trackingTab: "form",
      pengirimanList: [],
      paket: [],
      doList: [],
      filteredDOList: [],
      searchQuery: "",
      doForm: {
        nomorDO: "",
        nim: "",
        nama: "",
        ekspedisi: "",
        paket: "",
        totalHarga: "Rp 0",
      },
      currentPackageItems: [],
      statusForm: {},
    }
  },
  computed: {
    // Data paket dengan label harga
    paketWithHarga() {
      return this.paket.map((p) => ({
        ...p,
        label: `${p.nama} (${this.formatRupiah(p.harga)})`,
      }))
    },
  },
  methods: {
    // Format Rupiah
    formatRupiah(value) {
      return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(value)
    },

    // Format Date
    formatDate(dateString) {
      const date = new Date(dateString)
      const options = { year: "numeric", month: "long", day: "numeric" }
      return date.toLocaleDateString("id-ID", options)
    },

    // Format DateTime
    formatDateTime(dateString) {
      const date = new Date(dateString)
      const time = date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
      const dateStr = date.toLocaleDateString("id-ID", { year: "numeric", month: "short", day: "numeric" })
      return `${dateStr} ${time}`
    },

    // Update Paket Info
    updatePaketInfo() {
      if (!this.doForm.paket) {
        this.currentPackageItems = []
        this.doForm.totalHarga = "Rp 0"
        return
      }

      const selectedPaket = this.paket.find((p) => p.kode === this.doForm.paket)
      if (selectedPaket) {
        this.currentPackageItems = selectedPaket.items
        this.doForm.totalHarga = this.formatRupiah(selectedPaket.harga)
      }
    },

    // Generate Nomor DO Otomatis
    generateNomorDO() {
      return APIService.generateNomorDO()
    },

    // Reset DO Form
    resetDOForm() {
      this.doForm = {
        nomorDO: "",
        nim: "",
        nama: "",
        ekspedisi: "",
        paket: "",
        totalHarga: "Rp 0",
      }
      this.currentPackageItems = []
      this.doForm.nomorDO = this.generateNomorDO()
    },

    // Submit DO
    submitDO() {
      // Validasi
      if (!this.doForm.nim || !this.doForm.nama || !this.doForm.ekspedisi || !this.doForm.paket) {
        alert("Semua field wajib diisi!")
        return
      }

      const selectedPaket = this.paket.find((p) => p.kode === this.doForm.paket)
      const doData = {
        nomorDO: this.doForm.nomorDO,
        nim: this.doForm.nim,
        nama: this.doForm.nama,
        ekspedisi: this.doForm.ekspedisi,
        paket: this.doForm.paket,
        totalHarga: selectedPaket.harga,
        tglKirim: this.doForm.tglKirim,
        status: [
          {
            waktu: new Date().toISOString(),
            keterangan: "Delivery Order dibuat",
          },
        ],
      }

      APIService.addDO(doData)
      this.doList = APIService.getTrackingList()
      this.filteredDOList = [...this.doList]
      this.resetDOForm()
      alert("Delivery Order berhasil dibuat!")
      this.trackingTab = "list"
    },

    // Search DO
    searchDO() {
      if (!this.searchQuery.trim()) {
        this.filteredDOList = [...this.doList]
        return
      }

      const query = this.searchQuery.toLowerCase()
      this.filteredDOList = this.doList.filter(
        (do_item) => do_item.nomorDO.toLowerCase().includes(query) || do_item.nim.toLowerCase().includes(query),
      )
    },

    // Reset Search
    resetSearch() {
      this.searchQuery = ""
      this.filteredDOList = [...this.doList]
    },

    // Add Status ke DO
    addStatus(nomorDO) {
      const keterangan = this.statusForm[nomorDO]
      if (!keterangan || !keterangan.trim()) {
        alert("Keterangan status tidak boleh kosong!")
        return
      }

      const status = {
        waktu: new Date().toISOString(),
        keterangan: keterangan.trim(),
      }

      APIService.addStatusToDO(nomorDO, status)
      this.doList = APIService.getTrackingList()
      this.filteredDOList = [...this.doList]
      this.statusForm[nomorDO] = ""
    },
  },
  watch: {
    // Watcher: Perubahan tab tracking
    trackingTab(newVal) {
      console.log("[Watcher] Tab tracking berubah ke:", newVal)
      if (newVal === "list") {
        this.filteredDOList = [...this.doList]
      }
    },
  },
  mounted() {
    // Load data
    this.pengirimanList = APIService.getPengirimanList()
    this.paket = APIService.getPaketList()
    this.doList = APIService.getTrackingList()
    this.filteredDOList = [...this.doList]

    // Generate nomor DO pertama kali
    this.doForm.nomorDO = this.generateNomorDO()

    // Initialize status form
    this.doList.forEach((do_item) => {
      this.$set(this.statusForm, do_item.nomorDO, "")
    })
  },
})
