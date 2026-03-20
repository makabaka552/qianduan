<template>
  <div class="reviews-container">
    <h2 class="page-title">评价晒单</h2>

    <!-- 标签页切换 -->
    <div class="tab-header">
      <div class="tab-item" :class="{ active: activeTab === 'pending' }" @click="activeTab = 'pending'">
        待评价({{ pendingReviews.length }})
      </div>
      <div class="tab-item" :class="{ active: activeTab === 'completed' }" @click="activeTab = 'completed'">
        已评价({{ completedReviews.length }})
      </div>
    </div>

    <!-- 待评价订单列表 -->
    <div v-if="activeTab === 'pending'" class="reviews-list pending-list">
      <div v-if="pendingReviews.length === 0" class="empty-state">
        <div class="empty-icon">📝</div>
        <p class="empty-text">您暂时没有待评价的订单</p>
      </div>
      <div v-else class="review-items">
        <div v-for="order in pendingReviews" :key="order.id" class="review-order-item">
          <div class="order-header">
            <span class="order-time">{{ formatDate(order.completedTime) }}</span>
            <span class="order-number">订单号: {{ order.orderNo }}</span>
          </div>
          <div class="products-list">
            <div v-for="item in order.items" :key="item.id" class="product-item">
              <div class="product-info">
                <img :src="item.imageUrl" :alt="item.productName" class="product-image">
                <div class="product-details">
                  <h3 class="product-name">{{ item.productName }}</h3>
                  <p class="product-spec" v-if="item.specs">{{ item.specs }}</p>
                  <p class="product-price">¥{{ item.price }} <span class="quantity">x{{ item.quantity }}</span></p>
                </div>
              </div>
              <div class="action-area">
                <button class="review-button" @click="showReviewForm(order, item)">评价</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 已评价列表 -->
    <div v-if="activeTab === 'completed'" class="reviews-list completed-list">
      <div v-if="completedReviews.length === 0" class="empty-state">
        <div class="empty-icon">✓</div>
        <p class="empty-text">您还没有评价过商品</p>
      </div>
      <div v-else class="review-items">
        <div v-for="review in completedReviews" :key="review.id" class="review-item">
          <div class="review-product-info">
            <img :src="review.product.image_url" :alt="review.product.name" class="product-image">
            <div class="product-details">
              <h3 class="product-name">{{ review.product.name }}</h3>
              <p class="review-date">评价时间: {{ formatDate(review.createTime) }}</p>
            </div>
          </div>
          <div class="review-content">
            <div class="review-rating">
              <span v-for="i in 5" :key="i" class="star" :class="{ 'filled': i <= review.rating }">★</span>
            </div>
            <p class="review-text">{{ review.content }}</p>
            <div v-if="review.images && review.images.length > 0" class="review-images">
              <img v-for="(img, index) in review.images" :key="index" :src="img" class="review-image"
                @click="previewImage(img)">
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 评价表单弹窗 -->
    <div v-if="showReviewModal" class="review-modal-overlay" @click.self="closeReviewForm">
      <div class="review-modal">
        <h3 class="modal-title">商品评价</h3>
        <div class="review-product-summary">
          <img :src="currentProduct.imageUrl" :alt="currentProduct.productName" class="product-thumbnail">
          <span class="product-name">{{ currentProduct.productName }}</span>
        </div>

        <div class="rating-section">
          <span class="rating-label">商品评分</span>
          <div class="star-rating">
            <span v-for="star in 5" :key="star" class="star" :class="{ 'filled': star <= reviewForm.rating }"
              @click="reviewForm.rating = star">★</span>
          </div>
        </div>

        <div class="content-section">
          <textarea v-model="reviewForm.content" placeholder="请分享您对商品的使用感受，帮助其他小伙伴更好地选择~" class="review-textarea"
            maxlength="500"></textarea>
          <div class="char-count">{{ reviewForm.content.length }}/500</div>
        </div>

        <div class="upload-section">
          <p class="upload-title">上传图片(最多5张)</p>
          <div class="upload-area">
            <div v-for="(img, index) in reviewForm.images" :key="index" class="image-item">
              <img :src="img" class="preview-image">
              <span class="remove-image" @click="removeImage(index)">×</span>
            </div>
            <div v-if="reviewForm.images.length < 5" class="upload-button" @click="triggerUpload">
              <span class="upload-icon">+</span>
              <input type="file" ref="fileInput" accept="image/*" multiple @change="handleFileUpload"
                class="file-input">
            </div>
          </div>
        </div>

        <div class="modal-actions">
          <button class="cancel-button" @click="closeReviewForm">取消</button>
          <button class="submit-button" :disabled="!isFormValid || submitting" @click="submitReview">
            {{ submitting ? '提交中...' : '提交评价' }}
          </button>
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
import { useRouter } from 'vue-router';
import orderService from '../../services/orderService';
import reviewService from '../../services/reviewService';

const router = useRouter();

// 页面状态
const activeTab = ref('pending');
const pendingReviews = ref([]);
const completedReviews = ref([]);
const showReviewModal = ref(false);
const showImagePreview = ref(false);
const previewedImage = ref('');
const submitting = ref(false);

// 当前选中的订单和商品
const currentOrder = ref(null);
const currentProduct = ref({});

// 评价表单
const reviewForm = ref({
  rating: 5,
  content: '',
  images: []
});

// 文件上传相关
const fileInput = ref(null);

// 表单验证
const isFormValid = computed(() => {
  return reviewForm.value.rating > 0 && reviewForm.value.content.trim().length > 0;
});

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// 获取待评价订单
const fetchPendingReviews = async () => {
  try {
    // 使用评价服务获取待评价订单
    try {
      const pendingData = await reviewService.getPendingReviews();
      if (pendingData && pendingData.length > 0) {
        pendingReviews.value = pendingData;
        return;
      }
    } catch (error) {
      console.error('调用待评价API失败，使用订单API:', error);
    }

    // 备选方案：从订单API获取数据
    const orders = await orderService.getOrders();
    // 筛选出已完成或已发货但未评价的订单
    pendingReviews.value = orders.filter(order =>
      (order.status === 'COMPLETED') && !order.isReviewed
    );
  } catch (error) {
    console.error('获取待评价订单失败:', error);
  }
};

// 获取已评价订单
const fetchCompletedReviews = async () => {
  try {
    // 使用评价服务获取用户评价
    try {
      const reviewsData = await reviewService.getUserReviews();
      if (reviewsData && reviewsData.length > 0) {
        completedReviews.value = reviewsData;
        return;
      }
    } catch (error) {
      console.error('调用评价API失败:', error);
    }

    // API请求失败时使用空数组
    completedReviews.value = [];
  } catch (error) {
    console.error('获取已评价列表失败:', error);
    completedReviews.value = [];
  }
};

// 显示评价表单
const showReviewForm = (order, product) => {
  currentOrder.value = order;
  currentProduct.value = product;
  reviewForm.value = {
    rating: 5,
    content: '',
    images: ''
  };
  showReviewModal.value = true;
};

// 关闭评价表单
const closeReviewForm = () => {
  showReviewModal.value = false;
};

// 触发文件选择
const triggerUpload = () => {
  fileInput.value.click();
};

// 处理文件上传
const handleFileUpload = (event) => {
  const files = event.target.files;

  if (!files.length) return;

  // 限制最多上传5张图片
  const remainingSlots = 5 - reviewForm.value.images.length;
  const filesToProcess = Array.from(files).slice(0, remainingSlots);

  filesToProcess.forEach(file => {
    const reader = new FileReader();
    reader.onload = (e) => {
      reviewForm.value.images.push(e.target.result);
    };
    reader.readAsDataURL(file);
  });

  // 清空文件输入，以便下次上传同一文件
  event.target.value = '';
};

// 移除已上传图片
const removeImage = (index) => {
  reviewForm.value.images.splice(index, 1);
};

// 预览图片
const previewImage = (image) => {
  previewedImage.value = image;
  showImagePreview.value = true;
};

// 关闭图片预览
const closeImagePreview = () => {
  showImagePreview.value = false;
};

// 提交评价
const submitReview = async () => {
  if (!isFormValid.value || submitting.value) return;

  submitting.value = true;

  try {
    // 构建评价数据
    const reviewData = {
      orderId: currentOrder.value.id,
      productId: currentProduct.value.productId || currentProduct.value.id,
      rating: reviewForm.value.rating,
      content: reviewForm.value.content,
      images: reviewForm.value.images
    };

    // 调用评价服务提交评价
    try {
      await reviewService.submitProductReview(reviewData);
    } catch (error) {
      console.error('调用评价API失败:', error);
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
    }



    // 从待评价列表中移除
    const orderIndex = pendingReviews.value.findIndex(o => o.id === currentOrder.value.id);
    if (orderIndex !== -1) {
      // 如果订单中的所有商品都已评价，移除整个订单
      const itemsLeft = pendingReviews.value[orderIndex].items.filter(
        item => item.id !== currentProduct.value.id
      );

      if (itemsLeft.length === 0) {
        pendingReviews.value.splice(orderIndex, 1);
      } else {
        // 否则只移除已评价的商品
        pendingReviews.value[orderIndex].items = itemsLeft;
      }
    }
    // 在这里添加刷新已评价订单数据的调用
    await fetchCompletedReviews();

    alert('评价提交成功！感谢您的反馈。');
    closeReviewForm();
    activeTab.value = 'completed';
  } catch (error) {
    console.error('提交评价失败:', error);
    alert('评价提交失败，请稍后重试');
  } finally {
    submitting.value = false;
  }

};

// 页面加载时获取数据
onMounted(() => {
  fetchPendingReviews();
  fetchCompletedReviews();
});
</script>

<style scoped>
.reviews-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 24px;
  text-align: center;
}

.tab-header {
  display: flex;
  border-bottom: 1px solid #e8e8e8;
  margin-bottom: 24px;
}

.tab-item {
  padding: 12px 24px;
  font-size: 16px;
  cursor: pointer;
  color: #666;
  border-bottom: 2px solid transparent;
}

.tab-item.active {
  color: #ff4d4f;
  border-bottom-color: #ff4d4f;
  font-weight: 500;
}

.empty-state {
  text-align: center;
  padding: 60px 0;
  color: #999;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
}

.review-order-item {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-bottom: 24px;
  overflow: hidden;
}

.order-header {
  display: flex;
  justify-content: space-between;
  padding: 12px 16px;
  background-color: #f8f8f8;
  border-bottom: 1px solid #eee;
}

.order-time {
  color: #666;
  font-size: 14px;
}

.order-number {
  color: #333;
  font-size: 14px;
  font-weight: 500;
}

.product-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.product-item:last-child {
  border-bottom: none;
}

.product-info {
  display: flex;
  align-items: center;
  flex: 1;
}

.product-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
  margin-right: 16px;
}

.product-details {
  flex: 1;
}

.product-name {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.product-spec {
  font-size: 14px;
  color: #999;
  margin-bottom: 8px;
}

.product-price {
  font-size: 14px;
  color: #ff4d4f;
  font-weight: 500;
}

.quantity {
  color: #999;
  margin-left: 4px;
}

.action-area {
  margin-left: 16px;
}

.review-button {
  padding: 8px 16px;
  background-color: #ff4d4f;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.review-button:hover {
  background-color: #ff7875;
}

/* 已评价列表样式 */
.review-item {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-bottom: 24px;
  padding: 16px;
}

.review-product-info {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.review-date {
  font-size: 13px;
  color: #999;
  margin-top: 4px;
}

.review-content {
  padding-top: 16px;
  border-top: 1px dashed #eee;
}

.review-rating {
  margin-bottom: 12px;
}

.star {
  color: #ddd;
  font-size: 20px;
  margin-right: 2px;
  cursor: pointer;
}

.star.filled {
  color: #ff8800;
}

.review-text {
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

/* 评价表单弹窗 */
.review-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.review-modal {
  width: 90%;
  max-width: 600px;
  background-color: #fff;
  border-radius: 8px;
  padding: 24px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-title {
  font-size: 20px;
  color: #333;
  margin-bottom: 20px;
  text-align: center;
}

.review-product-summary {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #eee;
}

.product-thumbnail {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
  margin-right: 12px;
}

.rating-section,
.content-section,
.upload-section {
  margin-bottom: 24px;
}

.rating-label {
  display: block;
  margin-bottom: 12px;
  color: #333;
  font-size: 16px;
}

.review-textarea {
  width: 100%;
  height: 120px;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: none;
  font-size: 14px;
  line-height: 1.5;
}

.char-count {
  text-align: right;
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.upload-title {
  margin-bottom: 12px;
  color: #333;
  font-size: 16px;
}

.upload-area {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.upload-button {
  width: 100px;
  height: 100px;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 1px dashed #ddd;
  border-radius: 4px;
  cursor: pointer;
  position: relative;
}

.upload-icon {
  font-size: 24px;
  color: #999;
}

.file-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.image-item {
  position: relative;
  width: 100px;
  height: 100px;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.remove-image {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 20px;
  height: 20px;
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  font-size: 14px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.cancel-button,
.submit-button {
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}

.cancel-button {
  border: 1px solid #ddd;
  background-color: #fff;
  color: #666;
}

.submit-button {
  border: none;
  background-color: #ff4d4f;
  color: white;
}

.submit-button:disabled {
  background-color: #ffbfc0;
  cursor: not-allowed;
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
  z-index: 1100;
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