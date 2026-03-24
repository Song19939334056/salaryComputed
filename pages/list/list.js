// pages/list/list.js
Page({
  data: {
    searchText: '',
    listData: [],
    loading: false,
    hasMore: true,
    page: 1
  },

  onLoad() {
    this.loadData()
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({
      page: 1,
      listData: []
    })
    this.loadData()
  },

  // 搜索输入
  onSearchInput(e) {
    this.setData({
      searchText: e.detail.value
    })
  },

  // 搜索
  onSearch() {
    console.log('搜索:', this.data.searchText)
    this.setData({
      page: 1,
      listData: []
    })
    this.loadData()
  },

  // 加载数据
  loadData() {
    this.setData({ loading: true })

    // 模拟网络请求
    setTimeout(() => {
      const newData = this.generateData(this.data.page)
      
      this.setData({
        listData: this.data.page === 1 ? newData : this.data.listData.concat(newData),
        loading: false,
        hasMore: this.data.page < 3
      })

      if (this.data.page === 1) {
        wx.stopPullDownRefresh()
      }
    }, 1000)
  },

  // 生成模拟数据
  generateData(page) {
    const data = []
    const tags = ['推荐', '热门', '最新']
    
    for (let i = 0; i < 10; i++) {
      data.push({
        id: `${page}-${i}`,
        title: `列表项标题 ${page}-${i + 1}`,
        desc: `这是一段描述文字，用于展示列表项的详细信息`,
        image: '/images/item.png',
        time: '2小时前',
        tag: tags[i % 3]
      })
    }
    
    return data
  },

  // 点击列表项
  onItemTap(e) {
    const id = e.currentTarget.dataset.id
    wx.showToast({
      title: `点击了: ${id}`,
      icon: 'none'
    })
  },

  // 加载更多
  loadMore() {
    if (this.data.loading) return
    
    this.setData({
      page: this.data.page + 1
    })
    this.loadData()
  }
})
