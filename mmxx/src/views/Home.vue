<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import productService from '../services/productService'
import { hasDiscount, calculateDiscount, isNew, isOnSale, hasMaterial, getProductImageUrl } from '../utils/productUtils'

const router = useRouter()

// 轮播图数据
const banners = ref([
  { id: 1, image: '/src/assets/images/lunbo1.png' },
  { id: 2, image: '/src/assets/images/lunbo2.png' },
  { id: 3, image: '/src/assets/images/lunbo3.png' }
])

// 当前轮播图索引
const currentBannerIndex = ref(0)

// 自动轮播定时器
let autoPlayTimer = null

// 自动轮播方法
const startAutoPlay = () => {
  autoPlayTimer = setInterval(() => {
    nextBanner()
  }, 3000)
}

// 停止自动轮播
const stopAutoPlay = () => {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer)
    autoPlayTimer = null
  }
}

// 切换到下一张图片
const nextBanner = () => {
  currentBannerIndex.value = (currentBannerIndex.value + 1) % banners.value.length
}

// 切换到上一张图片
const prevBanner = () => {
  currentBannerIndex.value = (currentBannerIndex.value - 1 + banners.value.length) % banners.value.length
}

// 切换到指定图片
const goToBanner = (index) => {
  currentBannerIndex.value = index
  stopAutoPlay()
  startAutoPlay()
}

// 热门商品数据
const hotProducts = ref([])

// 搜索关键词
const searchKeyword = ref('')

// 搜索结果
const searchResults = ref([])

// 是否显示搜索结果
const showSearchResults = ref(false)

// 搜索方法
const handleSearch = () => {
  if (!searchKeyword.value.trim()) {
    showSearchResults.value = false
    return
  }

  const keyword = searchKeyword.value.toLowerCase()
  searchResults.value = hotProducts.value.filter(product =>
    product.name.toLowerCase().includes(keyword)
  )
  showSearchResults.value = true
}

// 清除搜索
const clearSearch = () => {
  searchKeyword.value = ''
  showSearchResults.value = false
}

// 使用从productUtils.js导入的函数

// 组件挂载时启动自动轮播并获取商品数据
onMounted(async () => {
  startAutoPlay()
  try {
    const products = await productService.getProducts()
    hotProducts.value = products.map(item => {
      // 只有特惠商品才有折扣
      let originalPrice = item.originalPrice;

      // 如果是特惠商品并且没有原价，则设置一个固定的原价
      if (isOnSale(item) && (!originalPrice || originalPrice <= item.price)) {
        originalPrice = (item.price * 1.2).toFixed(1); // 设置为当前价格的1.2倍
      }

      return {
        ...item,
        originalPrice
      };
    });
  } catch (error) {
    // 获取商品数据失败
  }
})

// 组件卸载时清除定时器
onUnmounted(() => {
  stopAutoPlay()
})

</script>

<template>
  <div class="home">
    <div class="main-content">
      <!-- 主要内容区域 -->
      <main class="content">
        <!-- 轮播图区域 -->
        <div class="banner" @mouseenter="stopAutoPlay" @mouseleave="startAutoPlay">
          <div class="banner-container" :style="{ transform: `translateX(-${currentBannerIndex * 100}%)` }">
            <img v-for="banner in banners" :key="banner.id" :src="banner.image" :alt="banner.title"
              class="banner-image">
          </div>
          <!-- 轮播图指示器 -->
          <div class="banner-indicators">
            <span v-for="(banner, index) in banners" :key="banner.id"
              :class="['indicator', { active: index === currentBannerIndex }]" @click="goToBanner(index)">
            </span>
          </div>
          <!-- 轮播图切换按钮 -->
          <button class="banner-btn prev" @click="prevBanner">&lt;</button>
          <button class="banner-btn next" @click="nextBanner">&gt;</button>
        </div>

        <!-- 分类推荐区域 -->
        <div class="category-showcase">
          <h2 class="section-heading">商品分类</h2>
          <div class="category-cards">
            <div class="category-card" @click="router.push('/products?category=上衣')">
              <div class="category-icon tops"></div>
              <div class="category-name">上衣</div>
            </div>
            <div class="category-card" @click="router.push('/products?category=裤子')">
              <div class="category-icon pants"></div>
              <div class="category-name">裤子</div>
            </div>
            <div class="category-card" @click="router.push('/products?category=鞋帽')">
              <div class="category-icon shoes"></div>
              <div class="category-name">鞋帽</div>
            </div>
            <div class="category-card" @click="router.push('/products?category=内衣')">
              <div class="category-icon underwear"></div>
              <div class="category-name">内衣</div>
            </div>
            <div class="category-card" @click="router.push('/products?category=配饰')">
              <div class="category-icon accessories"></div>
              <div class="category-name">配饰</div>
            </div>
          </div>
        </div>

        <!-- 搜索结果区域 -->
        <section v-if="showSearchResults" class="product-section">
          <div class="section-header">
            <h2 class="section-title">搜索结果 ({{ searchResults.length }})</h2>
            <div class="search-box">
              <input type="text" v-model="searchKeyword" placeholder="搜索商品..." @keyup.enter="handleSearch">
              <button @click="handleSearch" class="search-btn">搜索</button>
              <button @click="clearSearch" class="clear-btn">清除</button>
            </div>
          </div>
          <div class="product-grid">
            <div v-if="searchResults.length === 0" class="no-results">
              未找到相关商品
            </div>
            <div v-else v-for="product in searchResults" :key="product.id" class="product-card"
              @click="router.push(`/product/${product.id}`)">
              <div class="product-image">
                <img :src="getProductImageUrl(product.image_url)" :alt="product.name">
              </div>
              <div class="product-name">{{ product.name }}</div>
              <div class="product-price">{{ product.price }}元</div>
              <div v-if="hasDiscount(product)" class="original-price">
                {{ product.originalPrice }}元
                <span class="discount-tag">{{ calculateDiscount(product) }}折</span>
              </div>
              <div class="product-tags">
                <span v-if="isOnSale(product)" class="tag sale">特惠</span>
                <span v-if="isNew(product)" class="tag new">新品</span>
                <span v-if="hasMaterial(product, 'cotton')" class="tag cotton">棉质</span>
                <span v-if="hasMaterial(product, 'linen')" class="tag linen">亚麻</span>
              </div>
            </div>
          </div>
        </section>

        <!-- 商品展示区 -->
        <section v-else class="product-section">
          <div class="section-header">
            <h2 class="section-title">热门商品</h2>
            <div class="search-box">
              <input type="text" v-model="searchKeyword" placeholder="搜索商品..." @keyup.enter="handleSearch">
              <button @click="handleSearch" class="search-btn">搜索</button>
            </div>
          </div>
          <div class="product-grid">
            <div v-for="product in hotProducts" :key="product.id" class="product-card"
              @click="router.push(`/product/${product.id}`)">
              <div class="product-image">
                <img :src="getProductImageUrl(product.image_url)" :alt="product.name">
              </div>
              <div class="product-name">{{ product.name }}</div>
              <div class="product-price">{{ product.price }}元</div>
              <div v-if="hasDiscount(product)" class="original-price">
                {{ product.originalPrice }}元
                <span class="discount-tag">{{ calculateDiscount(product) }}折</span>
              </div>
              <div class="product-tags">
                <span v-if="isOnSale(product)" class="tag sale">特惠</span>
                <span v-if="isNew(product)" class="tag new">新品</span>
                <span v-if="hasMaterial(product, 'cotton')" class="tag cotton">棉质</span>
                <span v-if="hasMaterial(product, 'linen')" class="tag linen">亚麻</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<style scoped>
.home {
  min-height: 100vh;
  background-color: var(--bg-light);
}

.header {
  background-color: var(--bg-color);
  box-shadow: var(--shadow-sm);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: 40px;
}

.header-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 10px 20px;
  display: flex;
  align-items: center;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.logo-image {
  height: 40px;
  margin-right: 30px;
}

.main-nav {
  display: flex;
  gap: 20px;
  margin-right: auto;
}

.nav-item {
  text-decoration: none;
  color: #333;
  font-size: 16px;
  transition: color 0.2s;
  padding: 8px 12px;
  border-radius: 4px;
}

.nav-item:hover {
  color: #ff6700;
  background-color: rgba(255, 103, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
}

.search-box {
  display: flex;
  gap: 10px;
}

.search-box input {
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  width: 200px;
  font-size: 14px;
}

.search-box input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(26, 115, 232, 0.1);
}

.search-btn {
  padding: 8px 16px;
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background-color 0.3s;
}

.search-btn:hover {
  background-color: var(--primary-dark);
}

.clear-btn {
  padding: 8px 16px;
  background-color: var(--text-lighter);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background-color 0.3s;
}

.clear-btn:hover {
  background-color: var(--text-light);
}

.no-results {
  width: 100%;
  text-align: center;
  padding: 40px;
  font-size: 16px;
  color: var(--text-light);
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.menu-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.menu-item {
  padding: 12px 24px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.menu-item:hover {
  background-color: #ff6700;
  color: #fff;
}

.content {
  flex: 1;
}

.banner {
  margin-bottom: 40px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  position: relative;
  box-shadow: var(--shadow-md);
}

.banner-container {
  display: flex;
  transition: transform 0.5s ease;
}

.banner-image {
  width: 100%;
  height: auto;
  display: block;
  flex-shrink: 0;
}

.banner-indicators {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
}

.indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: background-color 0.3s;
}

.indicator.active {
  background-color: #fff;
}

.banner-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background-color: rgba(0, 0, 0, 0.2);
  color: #fff;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  outline: none;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
}

.banner-btn:focus {
  outline: none;
}

.banner-btn:hover {
  background-color: rgba(0, 0, 0, 0.4);
}

.banner-btn.prev {
  left: 20px;
}

.banner-btn.next {
  right: 20px;
}

/* 分类展示区 */
.category-showcase {
  margin-bottom: 40px;
  padding: 20px;
  background-color: var(--bg-color);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.section-heading {
  font-size: 24px;
  font-weight: 500;
  color: var(--text-color);
  margin-bottom: 30px;
  position: relative;
  padding-bottom: 10px;
  text-align: center;
}

.section-heading:after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 60px;
  height: 3px;
  background-color: var(--primary-color);
  transform: translateX(-50%);
}

.category-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 30px;
  padding: 20px 0;
}

.category-card {
  background-color: #fff;
  border-radius: var(--radius-lg);
  padding: 25px 15px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.category-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 15px;
  border-radius: 50%;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  transition: all 0.3s ease;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.category-icon.tops {
  background-image: url('/src/assets/images/1-1.jpg');
}

.category-icon.pants {
  background-image: url('/src/assets/images/1-2.jpg');
}

.category-icon.shoes {
  background-image: url('/src/assets/images/1-3.jpg');
}

.category-icon.underwear {
  background-image: url('/src/assets/images/1-4.jpg');
}

.category-icon.accessories {
  background-image: url('/src/assets/images/1-5.jpg');
}

.category-card:hover .category-icon {
  transform: scale(1.1);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
}

.category-name {
  font-weight: 500;
  color: var(--text-color);
  font-size: 16px;
  margin-top: 10px;
  transition: all 0.3s ease;
}

.category-card:hover .category-name {
  color: var(--primary-color);
}

.product-section {
  background-color: var(--bg-color);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  width: 100%;
  min-height: calc(100vh - 300px);
  margin-bottom: 40px;
}

.section-title {
  text-align: left;
  margin-bottom: 0;
  font-size: 20px;
  color: var(--text-color);
  font-weight: 500;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  padding: 20px;
  width: 100%;
  max-height: 600px;
  /* 添加固定高度 */
  overflow-y: auto;
  /* 添加垂直滚动 */
  scrollbar-width: thin;
  /* Firefox */
  scrollbar-color: var(--primary-color) #f1f1f1;
  /* Firefox */
}

/* 自定义滚动条样式 - Webkit浏览器 */
.product-grid::-webkit-scrollbar {
  width: 8px;
}

.product-grid::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.product-grid::-webkit-scrollbar-thumb {
  background: var(--primary-color);
  border-radius: 4px;
}

.product-grid::-webkit-scrollbar-thumb:hover {
  background: var(--primary-dark);
}

@media (max-width: 1024px) {
  .product-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .category-cards {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .category-cards {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }

  .category-icon {
    width: 70px;
    height: 70px;
  }
}

@media (max-width: 480px) {
  .category-cards {
    grid-template-columns: 1fr;
  }
}

.product-card {
  background-color: var(--bg-color);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: all 0.3s;
  cursor: pointer;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-md);
}

.product-image {
  height: 200px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.product-card:hover .product-image img {
  transform: scale(1.05);
}

.product-name {
  padding: 10px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-price {
  padding: 0 10px;
  font-size: 16px;
  font-weight: bold;
  color: var(--primary-color);
}

.original-price {
  padding: 0 10px;
  font-size: 13px;
  color: var(--text-lighter);
  text-decoration: line-through;
  margin-top: 2px;
  display: flex;
  align-items: center;
}

.discount-tag {
  background-color: var(--accent-color);
  color: white;
  padding: 1px 4px;
  border-radius: var(--radius-sm);
  margin-left: 5px;
  font-size: 12px;
  text-decoration: none;
  display: inline-block;
}

.product-tags {
  padding: 0 10px 10px;
  display: flex;
  gap: 5px;
  margin-top: 5px;
  flex-wrap: wrap;
}

.tag {
  display: inline-block;
  padding: 2px 6px;
  font-size: 12px;
  border-radius: var(--radius-sm);
  margin-bottom: 3px;
}

.tag.sale {
  background-color: var(--accent-color);
  color: white;
}

.tag.new {
  background-color: var(--primary-color);
  color: white;
}

.tag.cotton {
  background-color: var(--success-color);
  color: white;
}

.tag.linen {
  background-color: var(--info-color);
  color: white;
}
</style>
