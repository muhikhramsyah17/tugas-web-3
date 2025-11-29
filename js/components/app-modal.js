const Vue = window.Vue

// Component: Modal Konfirmasi
Vue.component("app-modal", {
  template: "#tpl-modal",
  data() {
    return {
      show: false,
      title: "",
      message: "",
      actionLabel: "Hapus",
      action: null,
    }
  },
  methods: {
    open(title, message, actionLabel, callback) {
      this.title = title
      this.message = message
      this.actionLabel = actionLabel
      this.action = callback
      this.show = true
    },
    close() {
      this.show = false
      this.action = null
    },
    executeAction() {
      if (this.action) {
        this.action()
      }
      this.close()
    },
  },
  mounted() {
    // Expose modal ke global untuk diakses dari komponen lain
    window.appModal = this
  },
})
