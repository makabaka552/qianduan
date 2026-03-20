<template>
  <div class="category-page">
    <!-- 顶部分类导航 -->
    <div class="category-nav">
      <div class="category-title">分类：</div>
      <div v-if="categoriesLoading" class="category-loading">
        <div class="mini-spinner"></div>加载中...
      </div>
      <div v-else class="category-tabs">
        <div class="category-tab" :class="{ active: activeCategory === 'all' }" @click="activeCategory = 'all'">全部</div>
        <div v-for="category in categories" :key="category" class="category-tab"
          :class="{ active: activeCategory === category }" @click="activeCategory = category">{{ category }}</div>
      </div>
    </div>

    <!-- 排序和筛选工具栏 -->
    <div class="filter-bar">
      <div class="sort-options">
        <div class="sort-option" :class="{ active: sortBy === 'default' }" @click="changeSortBy('default')">综合</div>
        <div class="sort-option" :class="{ active: sortBy === 'new' }" @click="changeSortBy('new')">新品</div>
        <div class="sort-option" :class="{ active: sortBy === 'sales' }" @click="changeSortBy('sales')">销量</div>
        <div class="sort-option" :class="{ active: sortBy === 'price' }" @click="changeSortBy('price')">
          价格 <i class="sort-arrow" :class="{ up: sortOrder === 'asc', down: sortOrder === 'desc' }"></i>
        </div>
      </div>
      <div class="filter-options">
        <label class="checkbox-item">
          <input type="checkbox" v-model="filters.onlySale" />
          <span>促销</span>
        </label>
        <label class="checkbox-item">
          <input type="checkbox" v-model="filters.inStock" />
          <span>仅看有货</span>
        </label>
      </div>
    </div>

    <!-- 商品列表 -->
    <div class="product-grid">
      <div v-for="product in filteredProducts" :key="product.id" class="product-card"
        @click="viewProductDetail(product.id)">
        <div class="product-image">
          <img :src="getProductImageUrl(product.image_url)" :alt="product.name" />
        </div>
        <div class="product-name">{{ product.name }}</div>
        <PriceDisplay :product="product" />
        <ProductTags :product="product" />
      </div>
    </div>

    <!-- 加载中 -->
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <div>加载中...</div>
    </div>

    <!-- 无数据提示 -->
    <div v-if="!loading && filteredProducts.length === 0" class="no-data">
      没有找到符合条件的商品
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import { useAddressStore } from '../../stores/addressStore';
import PriceDisplay from '../../components/product/PriceDisplay.vue';
import ProductTags from '../../components/product/ProductTags.vue';
import cartService from '../../services/cartService';
import productService from '../../services/productService';
import { hasDiscount, calculateDiscount, isNew, isOnSale, hasMaterial, getProductImageUrl } from '../../utils/productUtils';

export default {
  name: 'CategoryPage',
  components: {
    PriceDisplay,
    ProductTags
  },
  data() {
    return {
      products: [],
      loading: false,
      categoriesLoading: false,
      activeCategory: 'all',
      sortBy: 'default',
      sortOrder: 'asc',
      filters: {
        onlySale: false,
        inStock: true
      },
      categories: ['上衣', '裤子', '鞋帽', '内衣', '配饰'] // 从后端获取
    };
  },
  computed: {
    filteredProducts() {
      // 过滤分类
      let result = this.products;
      if (this.activeCategory !== 'all') {
        result = result.filter(product => product.category === this.activeCategory);
      }

      // 过滤仅看有货
      if (this.filters.inStock) {
        result = result.filter(product => product.stock > 0);
      }

      // 过滤特惠商品
      if (this.filters.onlySale) {
        result = result.filter(product => isOnSale(product));
      }

      // 排序
      result = [...result].sort((a, b) => {
        switch (this.sortBy) {
          case 'new':
            return new Date(b.createdTime) - new Date(a.createdTime);
          case 'sales':
            // 不再使用sales字段，改用stock字段的倒序作为替代
            // 库存少的可能是因为销量好
            return a.stock - b.stock;
          case 'price':
            return this.sortOrder === 'asc'
              ? a.price - b.price
              : b.price - a.price;
          default:
            return 0;
        }
      });

      return result;
    }
  },
  methods: {
    // 导入的工具函数
    hasDiscount,
    calculateDiscount,
    isNew,
    isOnSale,
    hasMaterial,
    getProductImageUrl,

    async fetchProducts() {
      this.loading = true;
      try {
        // 从服务层获取数据
        const response = await productService.getProducts({
          category: this.activeCategory !== 'all' ? this.activeCategory : undefined,
          sort: this.sortBy,
          order: this.sortOrder
        });

        // 处理获取到的数据
        this.products = response.map(item => {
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
        // 获取商品列表失败，设置为空数组
        this.products = [];
      } finally {
        this.loading = false;
      }
    },

    changeSortBy(sort) {
      if (this.sortBy === sort) {
        // 如果点击相同的排序，则切换排序顺序
        this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortBy = sort;
        // 价格默认从低到高，其他默认降序
        this.sortOrder = sort === 'price' ? 'asc' : 'desc';
      }
    },
    // 跳转到商品详情页
    viewProductDetail(productId) {
      this.$router.push(`/product/${productId}`);
    },

    // 添加商品到购物车
    async addToCart(product) {
      try {
        // 查找是否有可用的变体
        if (product.variants && product.variants.length > 0) {
          // 使用第一个可用变体
          const variant = product.variants[0];
          const cartData = {
            productId: product.id,
            variantId: variant.id,
            quantity: 1
          };

          await cartService.addCartItemWithVariant(cartData);
        } else {
          // 如果没有变体，提示用户到详情页选择
          alert('请前往商品详情页选择具体规格');
          this.viewProductDetail(product.id);
          return;
        }

        // 无论返回什么，都认为添加成功
        alert('已成功加入购物车！');
      } catch (error) {
        if (error.response?.status === 401) {
          alert('请先登录');
          this.$router.push('/login');
        } else {
          alert(error.message || '添加购物车失败，请重试');
        }
      }
    },
  },
  mounted() {
    this.fetchProducts();
    // 初始化全局地址
    const addressStore = useAddressStore();
    addressStore.initialize();
  },
  beforeUnmount() {
    // 已移除不必要的代码
  },
  created() {
    // 已移到mounted中
  }
};
</script>

<style scoped>
.category-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Helvetica Neue', Arial, sans-serif;
}

.category-nav {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 15px;
}

.category-title {
  font-size: 14px;
  color: var(--text-light);
  margin-right: 15px;
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
}

.category-tab {
  padding: 6px 16px;
  margin-right: 12px;
  margin-bottom: 8px;
  cursor: pointer;
  font-size: 14px;
  border-radius: var(--radius-full);
  transition: all 0.3s;
  background-color: var(--bg-dark);
  color: var(--text-light);
}

.category-tab:hover {
  color: #fff;
  background-color: var(--primary-color);
}

.category-tab.active {
  color: #fff;
  background-color: var(--primary-color);
  font-weight: 500;
}

.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #e8e8e8;
  margin-bottom: 20px;
}

.sort-options {
  display: flex;
  align-items: center;
}

.sort-option {
  padding: 0 15px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  position: relative;
  border-right: 1px solid #e8e8e8;
}

.sort-option:last-child {
  border-right: none;
}

.sort-option.active {
  color: #ff6000;
}

.sort-arrow {
  display: inline-block;
  width: 0;
  height: 0;
  margin-left: 5px;
  vertical-align: middle;
}

.sort-arrow.up {
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-bottom: 4px solid #ff6000;
}

.sort-arrow.down {
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 4px solid #ff6000;
}

.filter-options {
  display: flex;
  align-items: center;
}

.location-wrapper {
  display: flex;
  align-items: center;
  margin-right: 20px;
}

.location-label {
  color: #666;
  margin-right: 5px;
  font-size: 14px;
}

.checkbox-item {
  display: flex;
  align-items: center;
  margin-right: 15px;
  cursor: pointer;
  font-size: 14px;
  color: #666;
}

.checkbox-item input[type="checkbox"] {
  margin-right: 5px;
}

.checkbox-item:last-child {
  margin-right: 0;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

@media (max-width: 1024px) {
  .product-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .filter-bar {
    flex-direction: column;
    align-items: flex-start;
  }

  .sort-options {
    margin-bottom: 10px;
  }
}

.product-card {
  background-color: #fff;
  border-radius: var(--radius-lg);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: transform 0.3s, box-shadow 0.3s;
  position: relative;
  cursor: pointer;
}

.product-content {
  cursor: pointer;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.product-tip {
  text-align: center;
  color: #666;
  margin-bottom: 15px;
  font-size: 14px;
  background-color: #f5f5f5;
  padding: 8px;
  border-radius: var(--radius-md);
}

.product-tip {
  text-align: center;
  color: #666;
  margin-bottom: 15px;
  font-size: 14px;
  background-color: #f5f5f5;
  padding: 8px;
  border-radius: var(--radius-md);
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

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 0;
  color: var(--text-light);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--bg-dark);
  border-top: 3px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

.no-data {
  text-align: center;
  padding: 50px 0;
  color: var(--text-lighter);
  font-size: 16px;
}

.address-selector {
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  width: 300px;
  background-color: var(--bg-color);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  padding: 0;
  z-index: 1000;
  overflow: hidden;
}

.address-selector-header {
  font-size: 14px;
  font-weight: 500;
  padding: 12px 15px;
  background-color: var(--bg-light);
  border-bottom: 1px solid var(--border-color);
  color: var(--text-color);
}

.address-list {
  max-height: 250px;
  overflow-y: auto;
}

.address-item {
  padding: 12px 15px;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  transition: background-color 0.2s;
  position: relative;
}

.address-item:hover {
  background-color: var(--bg-light);
}

.address-item.is-default {
  background-color: var(--primary-light);
}

.address-item.is-selected {
  background-color: var(--primary-light);
}

.address-name {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 5px;
  color: var(--text-color);
}

.address-detail {
  font-size: 13px;
  color: var(--text-light);
  line-height: 1.4;
}

.default-tag {
  position: absolute;
  right: 15px;
  top: 12px;
  background-color: var(--primary-color);
  color: white;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  font-size: 12px;
}

.empty-address {
  text-align: center;
  padding: 20px;
  color: var(--text-lighter);
}

.add-address {
  text-align: center;
  padding: 12px;
  border-top: 1px solid var(--border-color);
  cursor: pointer;
  transition: all 0.2s;
  color: var(--primary-color);
  font-size: 14px;
}

.add-address:hover {
  background-color: var(--primary-light);
}

.add-icon {
  font-size: 16px;
  margin-right: 5px;
}

.category-loading,
.address-loading {
  display: flex;
  align-items: center;
  color: var(--text-lighter);
  font-size: 14px;
  padding: 10px;
}

.mini-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid var(--bg-dark);
  border-top: 2px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-right: 8px;
}
</style>