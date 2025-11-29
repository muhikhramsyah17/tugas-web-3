// Akses Vue dari window global yang sudah di-load dari CDN

const Vue = window.Vue

// Component: Status Badge
Vue.component("status-badge", {
  template: "#tpl-status",
  props: {
    status: {
      type: String,
      required: true,
    },
  },
})
