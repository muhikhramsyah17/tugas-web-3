const Vue = window.Vue

// Vue App Main Instance
const app = Vue.createApp({
  data() {
    return {
      currentTab: "stok",
    }
  },
  mounted() {
    console.log("✅ Vue.js Application berhasil dimuat!")
    console.log("📚 Tugas Praktik 3 - Manajemen Stok Bahan Ajar UT")
  },
})

app.mount("#app")
