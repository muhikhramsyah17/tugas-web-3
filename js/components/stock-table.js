const Vue = window.Vue
const APIService = window.APIService

Vue.component("stock-table", {
  template: "#tpl-stock",
  data() {
    return {
      stokList: [],
      upbjjList: [],
      kategoriList: {},
      showForm: false,
      formMode: "add",
      formData: {
        kode: "",
        judul: "",
        upbjj: "",
        kategori: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: "",
      },
      filters: {
        upbjj: "",
        kategori: "",
        status: "",
      },
      sortBy: "judul",
      hoveredRow: null,
      editingKode: null,
    }
  },
  computed: {
    // Kategori yang difilter berdasarkan UPBJJ yang dipilih
    filteredKategori() {
      if (!this.formData.upbjj) return []
      return this.kategoriList[this.formData.upbjj] || []
    },

    // Kategori list untuk filter
    filteredKategoriList() {
      if (!this.filters.upbjj) return []
      return this.kategoriList[this.filters.upbjj] || []
    },

    // Filter dan Sort data
    filteredAndSortedData() {
      let result = [...this.stokList]

      // Apply filter UPBJJ
      if (this.filters.upbjj) {
        result = result.filter((item) => item.upbjj === this.filters.upbjj)
      }

      // Apply filter Kategori
      if (this.filters.kategori) {
        result = result.filter((item) => item.kategori === this.filters.kategori)
      }

      // Apply filter Status
      if (this.filters.status === "menipis") {
        result = result.filter((item) => item.qty < item.safety && item.qty > 0)
      } else if (this.filters.status === "kosong") {
        result = result.filter((item) => item.qty === 0)
      } else if (this.filters.status === "aman") {
        result = result.filter((item) => item.qty >= item.safety)
      }

      // Apply sorting
      result.sort((a, b) => {
        if (this.sortBy === "judul") {
          return a.judul.localeCompare(b.judul)
        } else if (this.sortBy === "harga") {
          return a.harga - b.harga
        } else if (this.sortBy === "qty") {
          return b.qty - a.qty
        }
        return 0
      })

      return result
    },

    // Total Qty
    totalQty() {
      return this.filteredAndSortedData.reduce((sum, item) => sum + item.qty, 0)
    },

    // Total Harga
    totalHarga() {
      return this.filteredAndSortedData.reduce((sum, item) => sum + item.harga * item.qty, 0)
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

    // Strip HTML
    stripHTML(html) {
      const temp = document.createElement("div")
      temp.innerHTML = html
      return temp.textContent || temp.innerText || ""
    },

    // Get status stok
    getStockStatus(item) {
      if (item.qty === 0) return "Kosong"
      if (item.qty < item.safety) return "Menipis"
      return "Aman"
    },

    // Open Add Form
    openAddForm() {
      this.formMode = "add"
      this.resetForm()
      this.showForm = true
    },

    // Close Form
    closeForm() {
      this.showForm = false
      this.resetForm()
    },

    // Reset Form
    resetForm() {
      this.formData = {
        kode: "",
        judul: "",
        upbjj: "",
        kategori: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: "",
      }
      this.editingKode = null
    },

    // Reset Kategori
    resetKategori() {
      this.formData.kategori = ""
    },

    // Submit Form (Add/Edit)
    submitForm() {
      // Validasi
      if (!this.formData.kode || !this.formData.judul || !this.formData.upbjj || !this.formData.kategori) {
        alert("Semua field wajib diisi!")
        return
      }

      if (this.formMode === "add") {
        // Check kode duplicate
        if (this.stokList.some((s) => s.kode === this.formData.kode)) {
          alert("Kode stok sudah ada!")
          return
        }
        APIService.addStok({ ...this.formData })
      } else {
        APIService.updateStok(this.editingKode, { ...this.formData })
      }

      this.stokList = APIService.getStokList()
      this.closeForm()
    },

    // Edit Stok
    editStok(item) {
      this.formMode = "edit"
      this.editingKode = item.kode
      this.formData = { ...item }
      this.showForm = true
    },

    // Delete Stok
    deleteStok(item) {
      window.appModal.open(
        "Konfirmasi Hapus",
        `Apakah Anda yakin ingin menghapus stok "${item.judul}"?`,
        "Hapus",
        () => {
          APIService.deleteStok(item.kode)
          this.stokList = APIService.getStokList()
        },
      )
    },

    // Reset Filters
    resetFilters() {
      this.filters = {
        upbjj: "",
        kategori: "",
        status: "",
      }
      this.sortBy = "judul"
    },
  },
  watch: {
    // Watcher: Perubahan filter
    filters: {
      handler(newVal) {
        console.log("[Watcher] Filter berubah:", newVal)
      },
      deep: true,
    },
    // Watcher: Perubahan form data
    formData: {
      handler(newVal) {
        console.log("[Watcher] Form data berubah")
      },
      deep: true,
    },
  },
  mounted() {
    // Load data
    this.upbjjList = APIService.getUpbjjList()
    this.kategoriList = APIService.data.kategoriList
    this.stokList = APIService.getStokList()
  },
})
