<template>
  <div class="product-reviews-page">
    <div class="page-header">
      <button class="back-button" @click="goBack">
        <span class="back-icon">←</span> 返回
      </button>
      <h1 class="page-title">商品评价</h1>
    </div>

    <div class="product-summary" v-if="product">
      <div class="product-image-container">
        <img :src="product.image_url" :alt="product.name" class="product-image">
      </div>
      <div class="product-info">
        <h2 class="product-name">{{ product.name }}</h2>
        <div class="product-rating">
          <div class="rating-score">
            <span class="score">{{ averageRating }}</span>
            <span class="max-score">/5</span>
          </div>
          <div class="rating-stars">
            <span class="star-container">
              <span class="stars-filled" :style="{ width: `${(averageRating / 5) * 100}%` }">★★★★★</span>
              <span class="stars-empty">★★★★★</span>
            </span>
          </div>
          <div class="rating-count">{{ reviews.length }}条评价</div>
        </div>
      </div>
    </div>

    <div class="filters-bar">
      <div class="filters-title">评价分类</div>
      <div class="filter-options">
        <div class="filter-option" :class="{ active: activeFilter === 'all' }" @click="setFilter('all')">
          全部({{ reviews.length }})
        </div>
        <div class="filter-option" :class="{ active: activeFilter === 'good' }" @click="setFilter('good')">
          好评({{ goodReviews.length }})
        </div>
        <div class="filter-option" :class="{ active: activeFilter === 'medium' }" @click="setFilter('medium')">
          中评({{ mediumReviews.length }})
        </div>
        <div class="filter-option" :class="{ active: activeFilter === 'bad' }" @click="setFilter('bad')">
          差评({{ badReviews.length }})
        </div>
        <div class="filter-option" :class="{ active: activeFilter === 'hasImage' }" @click="setFilter('hasImage')">
          有图({{ imageReviews.length }})
        </div>
      </div>
    </div>

    <div class="reviews-list">
      <div v-if="filteredReviews.length === 0" class="empty-reviews">
        <p>暂无相关评价</p>
      </div>
      <div v-else class="review-items">
        <div v-for="review in filteredReviews" :key="review.id" class="review-item">
          <div class="review-header">
            <div class="reviewer-info">
              <img :src="review.avatar || defaultAvatar" alt="用户头像" class="reviewer-avatar">
              <span class="reviewer-name">{{ review.username }}</span>
            </div>
            <div class="review-rating">
              <span v-for="i in 5" :key="i" class="star" :class="{ 'filled': i <= review.rating }">★</span>
              <span class="review-date">{{ formatDate(review.date) }}</span>
            </div>
          </div>
          <div class="review-content">{{ review.content }}</div>
          <div v-if="review.images && review.images.length > 0" class="review-images">
            <img v-for="(img, index) in review.images" :key="index" :src="img" alt="评价图片" class="review-image"
              @click="openImagePreview(img)">
          </div>
        </div>
      </div>
    </div>

    <!-- 图片预览弹窗 -->
    <div v-if="showImagePreview" class="image-preview-overlay" @click="closeImagePreview">
      <div class="image-preview-container">
        <img :src="previewedImage" class="preview-large-image">
        <span class="close-preview" @click="closeImagePreview">×</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import productService from '../../services/productService';
import reviewService from '../../services/reviewService';

const route = useRoute();
const router = useRouter();

const product = ref(null);
const reviews = ref([]);
const activeFilter = ref('all');
const defaultAvatar = '/src/assets/images/default-avatar.jpg';

// 图片预览
const showImagePreview = ref(false);
const previewedImage = ref('');

// 计算平均评分
const averageRating = computed(() => {
  if (!reviews.value.length) return 0;
  const sum = reviews.value.reduce((total, review) => total + review.rating, 0);
  return (sum / reviews.value.length).toFixed(1);
});

// 根据评分筛选评价
const goodReviews = computed(() => reviews.value.filter(review => review.rating >= 4));
const mediumReviews = computed(() => reviews.value.filter(review => review.rating === 3));
const badReviews = computed(() => reviews.value.filter(review => review.rating < 3));
const imageReviews = computed(() => reviews.value.filter(review => review.images && review.images.length > 0));

// 根据筛选条件获取评价
const filteredReviews = computed(() => {
  switch (activeFilter.value) {
    case 'good':
      return goodReviews.value;
    case 'medium':
      return mediumReviews.value;
    case 'bad':
      return badReviews.value;
    case 'hasImage':
      return imageReviews.value;
    default:
      return reviews.value;
  }
});

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

// 设置筛选条件
const setFilter = (filter) => {
  activeFilter.value = filter;
};

// 返回上一页
const goBack = () => {
  router.back();
};

// 打开图片预览
const openImagePreview = (image) => {
  previewedImage.value = image;
  showImagePreview.value = true;
};

// 关闭图片预览
const closeImagePreview = () => {
  showImagePreview.value = false;
};

// 获取商品详情
const fetchProductDetail = async () => {
  try {
    const productId = route.params.id;
    if (!productId) return;

    const productData = await productService.getProductById(productId);
    product.value = productData;
  } catch (error) {
    console.error('获取商品详情失败:', error);
  }
};

// 获取商品评价
const fetchReviews = async () => {
  try {
    const productId = route.params.id;
    if (!productId) return;

    // 使用评价服务获取商品评价
    try {
      const reviewsData = await reviewService.getProductReviews(productId);
      if (reviewsData && reviewsData.length > 0) {
        reviews.value = reviewsData;
        return;
      }
    } catch (error) {
      console.error('调用评价API失败:', error);
    }

    // API请求失败时使用空数组
    reviews.value = [];
  } catch (error) {
    console.error('获取评价数据失败:', error);
    reviews.value = [];
  }
};

onMounted(() => {
  fetchProductDetail();
  fetchReviews();

});
</script>

<style scoped>
.product-reviews-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}

.page-header {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
}

.back-button {
  display: flex;
  align-items: center;
  background: none;
  border: none;
  color: #666;
  font-size: 14px;
  cursor: pointer;
  padding: 8px 12px;
  margin-right: 16px;
}

.back-icon {
  margin-right: 4px;
  font-size: 16px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.product-summary {
  display: flex;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 16px;
  margin-bottom: 24px;
}

.product-image-container {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  margin-right: 16px;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin: 0 0 16px 0;
}

.product-rating {
  display: flex;
  align-items: center;
}

.rating-score {
  margin-right: 16px;
}

.score {
  font-size: 24px;
  font-weight: 600;
  color: #ff8800;
}

.max-score {
  font-size: 14px;
  color: #999;
}

.rating-stars {
  margin-right: 16px;
}

.star-container {
  position: relative;
  display: inline-block;
  font-size: 18px;
}

.stars-empty {
  color: #eee;
}

.stars-filled {
  position: absolute;
  top: 0;
  left: 0;
  color: #ff8800;
  overflow: hidden;
  white-space: nowrap;
}

.rating-count {
  font-size: 14px;
  color: #666;
}

.filters-bar {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 16px;
  margin-bottom: 24px;
}

.filters-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 12px;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.filter-option {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 100px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-option.active {
  background-color: #ff4d4f;
  color: white;
  border-color: #ff4d4f;
}

.filter-option:hover:not(.active) {
  border-color: #ff4d4f;
  color: #ff4d4f;
}

.reviews-list {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 16px;
}

.empty-reviews {
  text-align: center;
  padding: 40px 0;
  color: #999;
}

.review-item {
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
}

.review-item:last-child {
  border-bottom: none;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.reviewer-info {
  display: flex;
  align-items: center;
}

.reviewer-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 12px;
}

.reviewer-name {
  font-size: 14px;
  color: #333;
}

.review-rating {
  display: flex;
  align-items: center;
}

.star {
  color: #ddd;
  font-size: 16px;
  margin-right: 2px;
}

.star.filled {
  color: #ff8800;
}

.review-date {
  font-size: 12px;
  color: #999;
  margin-left: 8px;
}

.review-content {
  font-size: 14px;
  line-height: 1.6;
  color: #333;
  margin-bottom: 12px;
}

.review-images {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.review-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
}

/* 图片预览弹窗 */
.image-preview-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.image-preview-container {
  position: relative;
  max-width: 90%;
  max-height: 90%;
}

.preview-large-image {
  max-width: 100%;
  max-height: 90vh;
  object-fit: contain;
}

.close-preview {
  position: absolute;
  top: -40px;
  right: 0;
  color: white;
  font-size: 30px;
  cursor: pointer;
}
</style>