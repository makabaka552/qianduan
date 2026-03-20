<template>
  <div class="product-detail-container">
    <!-- 商品展示区 -->
    <div class="product-gallery">
      <div class="main-image">
        <img :src="getProductImageUrl(product.imageUrl || defaultImage)" alt="商品主图" />
        <div v-if="product.hasVideo" class="video-play-button">
          <span class="icon">▶</span>
        </div>
      </div>
      <div class="thumbnail-list">
        <div v-for="(thumb, index) in productImages" :key="index" class="thumbnail-item">
          <img :src="getProductImageUrl(thumb)" alt="缩略图" />
        </div>
      </div>

      <!-- 评价区域 -->
      <div class="product-reviews">
        <h3 class="reviews-title">商品评价 ({{ reviews.length }})</h3>
        <div class="reviews-container">
          <div v-if="reviews.length === 0" class="no-reviews">
            暂无评价
          </div>
          <div v-else class="reviews-list">
            <div v-for="(review, index) in reviews" :key="index" class="review-item">
              <div class="review-header">
                <div class="reviewer-info">
                  <img :src="review.avatar || defaultAvatar" alt="用户头像" class="reviewer-avatar" />
                  <span class="reviewer-name">{{ review.username }}</span>
                </div>
                <div class="review-rating">
                  <span v-for="i in 5" :key="i" class="star" :class="{ 'filled': i <= review.rating }">★</span>
                  <span class="review-date">{{ review.date }}</span>
                </div>
              </div>
              <div class="review-content">{{ review.content }}</div>
              <div v-if="review.images && review.images.length > 0" class="review-images">
                <img v-for="(img, imgIndex) in review.images" :key="imgIndex" :src="img" alt="评价图片"
                  class="review-image" />
              </div>
            </div>
          </div>
        </div>
        <div class="view-all-reviews" @click="viewAllReviews">
          查看全部评价 >
        </div>
      </div>
    </div>

    <!-- 商品信息区 -->
    <div class="product-info">
      <!-- 促销标签 -->
      <div v-if="product.isOnSale" class="promo-tag">放价中 又好又便宜</div>

      <!-- 商品标题 -->
      <h1 class="product-title">{{ product.name }}</h1>

      <!-- 收藏按钮 -->
      <div class="favorite-button" @click="toggleFavorite">
        <span class="icon" :class="{ 'is-favorite': isFavorite }">{{ isFavorite ? '★' : '☆' }}</span>
        <span class="text">收藏</span>
      </div>

      <!-- 价格信息 -->
      <div class="price-info">
        <PriceDisplay :product="product" />
        <div class="price-tag">到手价</div>
      </div>

      <!-- 促销活动 -->
      <div class="promotions">
        <div v-for="(promo, index) in promotions" :key="index" class="promo-item">{{ promo }}</div>
        <div v-if="promotions.length > 3" class="more-button">></div>
      </div>

      <!-- 配送信息 -->
      <div class="delivery-section">
        <div class="delivery-title">
          <span class="label">送至</span>
          <UnifiedAddressSelector mode="normal" v-model="selectedAddress" @update:modelValue="handleAddressChange"
            ref="addressSelector" />
        </div>
        <div class="delivery-time" v-if="selectedAddress">
          <span class="estimate">预计 {{ deliveryTime }} 前发货</span>
          <span class="shipping-fee">包邮</span>
        </div>
        <div class="address-warning" v-if="showAddressWarning">
          请选择收货地址
        </div>
      </div>

      <!-- 商品材质标签 -->
      <ProductTags :product="product">
        <span class="material-tag" v-for="material in product.materials" :key="material">{{ material }}</span>
      </ProductTags>

      <!-- 规格选择 -->
      <div class="spec-section">
        <div class="spec-title">{{ product.colorTitle || '颜色' }}</div>
        <div class="spec-options">
          <div v-for="option in colorOptions" :key="option.id" class="spec-option" :class="{
            'active': selectedSpecs.color === option.id,
            'disabled': !option.available
          }" @click="option.available && selectSpec('color', option.id)">
            <img :src="option.thumbnail || defaultImage" alt="规格图" class="spec-thumbnail" />
            <div class="spec-name">{{ option.name }}</div>
            <div v-if="!option.available" class="sold-out-badge">已售罄</div>
          </div>
        </div>

        <!-- 尺码选择 -->
        <div class="spec-title">尺码</div>
        <div class="size-options">
          <div v-for="option in sizeOptions" :key="option.id" class="size-option" :class="{
            'active': selectedSpecs.size === option.id,
            'disabled': !option.available || option.stock === 0
          }" @click="handleSizeClick(option)">
            <div class="size-name">{{ option.name }}</div>
            <div v-if="option.stock > 0 && option.stock <= 5" class="stock-warning">
              仅剩{{ option.stock }}件
            </div>
            <div v-else-if="option.stock === 0" class="sold-out">
              售罄
            </div>
          </div>
        </div>
      </div>

      <!-- 数量选择 -->
      <div class="quantity-section">
        <QuantitySelector v-model="quantity" :max="getMaxQuantity()" />
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <button class="add-to-cart-button" @click="addToCart">加入购物车</button>
        <button class="buy-now-button" @click="buyNow">立即购买</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import productService from '../../services/productService';
import favoriteService from '../../services/favoriteService';
import addressService from '../../services/addressService';
import cartService from '../../services/cartService';
import { useRoute, useRouter } from 'vue-router';
import UnifiedAddressSelector from '../../components/address/UnifiedAddressSelector.vue';
import PriceDisplay from '../../components/product/PriceDisplay.vue';
import ProductTags from '../../components/product/ProductTags.vue';
import QuantitySelector from '../../components/product/QuantitySelector.vue';
import { getProductImageUrl } from '../../utils/productUtils';
import reviewService from '../../services/reviewService';

const route = useRoute();
const router = useRouter();

// 商品数据
const product = ref({
  id: null,
  name: '',
  price: '',
  originalPrice: '',
  stock: 0,
  imageUrl: '',
  category: '',
  subCategory: '',
  hasVideo: false,
  isOnSale: true,
  materials: []
});

// 默认图片
const defaultImage = '/src/assets/images/10-4.jpg';
// 默认头像
const defaultAvatar = '/src/assets/images/default-avatar.jpg';

// 商品图片
const productImages = ref([]);

// 收藏状态
const isFavorite = ref(false);

// 促销活动
const promotions = ref(['多买优惠', '满300减30', '满500减50', '满800减80']);


// 尺码选项
const sizeOptions = ref([
  { id: 1, name: 'S', available: true, stock: 20 },
  { id: 2, name: 'M', available: true, stock: 15 },
  { id: 3, name: 'L', available: true, stock: 8 },
  { id: 4, name: 'XL', available: true, stock: 0 },
  { id: 5, name: 'XXL', available: false, stock: 0 }
]);

// 颜色选项
const colorOptions = ref([
  { id: 1, name: '经典黑', code: 'BLACK', available: true },
  { id: 2, name: '纯白色', code: 'WHITE', available: true },
  { id: 3, name: '深蓝色', code: 'NAVY', available: true },
  { id: 4, name: '粉红色', code: 'PINK', available: true },
  { id: 5, name: '军绿色', code: 'ARMY_GREEN', available: true }
]);


// 已选规格
const selectedSpecs = reactive({
  color: null,
  size: null
});

// 选中的变体ID
const selectedVariantId = ref(null);

// 选中的变体价格
const selectedVariantPrice = ref(null);

// 购买数量
const quantity = ref(1);

// 收货地址
const selectedAddress = ref(null);

// 预计发货时间
const deliveryTime = ref('5月3日14:00');

// 加载中状态
const loading = ref(false);

// 显示地址警告
const showAddressWarning = ref(false);

// 评价数据
const reviews = ref([]);

// 获取商品详情
const fetchProductDetail = async () => {
  try {
    const productId = route.params.id;
    if (!productId) return;

    const productData = await productService.getProductById(productId);

    // 更新商品数据
    product.value = {
      ...productData,
      imageUrl: productData.imageUrl || defaultImage,
      isOnSale: true, // 这里可以根据实际业务逻辑设置
      hasVideo: false // 这里可以根据实际业务逻辑设置
    };

    // 更新商品图片
    if (productData.imageUrl) {
      productImages.value = [productData.imageUrl];
    }

    // 获取商品图片
    fetchProductImages(productId);

    // 获取商品颜色
    fetchProductColors(productId);

    // 获取商品的库存
    if (!productData.stock) {
      const error = '暂无库存';
      alert(error); // 提示用户暂无库存
      return; // 终止后续操作
    }

  } catch (error) {
    console.error('获取商品详情失败:', error);
    alert('获取商品信息失败，请重试');
  }
};

// 获取商品图片
const fetchProductImages = async (productId) => {
  try {
    const images = await productService.getProductImages(productId);
    if (images && images.length > 0) {
      productImages.value = images.map(img => img.imageUrl);
    }
  } catch (error) {
    console.error('获取商品图片失败:', error);
  }
};

// 获取商品颜色
const fetchProductColors = async (productId) => {
  try {
    const colors = await productService.getProductColors(productId);
    if (colors && colors.length > 0) {
      colorOptions.value = colors.map(color => ({
        id: color.id,
        name: color.name,
        code: color.code,
        available: true
      }));

      // 默认选择第一个颜色
      if (colorOptions.value.length > 0) {
        selectSpec('color', colorOptions.value[0].id);
      }
    }
  } catch (error) {
    console.error('获取商品颜色失败:', error);
  }
};

// 获取颜色对应的尺码
const fetchSizesByColor = async (productId, colorId) => {
  try {
    // 先获取该颜色对应的尺码
    const sizes = await productService.getProductSizesByColor(productId, colorId);

    // 获取所有可能的尺码（针对当前商品类别）
    const allSizes = await productService.getProductSizes(productId);

    // 合并尺码列表，确保所有尺码都显示
    const mergedSizes = [];
    const sizeMap = new Map();

    // 先添加API返回的尺码
    if (sizes && sizes.length > 0) {
      sizes.forEach(size => {
        sizeMap.set(size.sizeId, {
          id: size.sizeId,
          name: size.sizeName,
          code: size.sizeCode,
          value: size.sizeValue,
          order: size.sizeOrder,
          available: true,
          stock: 0 // 初始化库存为0，后续通过变体信息更新
        });
      });
    }

    // 添加所有可能的尺码，如果已存在则跳过
    if (allSizes && allSizes.length > 0) {
      allSizes.forEach(size => {
        if (!sizeMap.has(size.sizeId)) {
          sizeMap.set(size.sizeId, {
            id: size.sizeId,
            name: size.sizeName,
            code: size.sizeCode,
            value: size.sizeValue,
            order: size.sizeOrder,
            available: false, // 这些尺码在当前颜色下没有库存
            stock: 0
          });
        }
      });
    }

    // 转换为数组并按尺码顺序排序
    sizeOptions.value = Array.from(sizeMap.values()).sort((a, b) => a.order - b.order);

    // 获取该颜色下的所有变体
    fetchVariantsByColor(productId, colorId);
  } catch (error) {
    console.error('获取尺码失败:', error);
  }
};

// 获取颜色对应的所有变体
const fetchVariantsByColor = async (productId, colorId) => {
  try {
    const variants = await productService.getProductStock(productId, colorId);
    if (variants && variants.length > 0) {
      // 更新尺码库存信息
      variants.forEach(variant => {
        const sizeOption = sizeOptions.value.find(s => s.id === variant.sizeId);
        if (sizeOption) {
          sizeOption.stock = variant.stockQuantity;
          // 只有库存大于0且状态为1的才是可用的
          sizeOption.available = variant.stockQuantity > 0 && variant.status === 1;
          sizeOption.variantId = variant.variantId; // 保存变体ID，用于加入购物车
          sizeOption.price = variant.price; // 保存变体价格
        }
      });
    }
  } catch (error) {
    console.error('获取变体信息失败:', error);
  }
};

// 获取颜色对应的图片
const fetchImagesByColor = async (productId, colorId) => {
  try {
    const images = await productService.getProductImagesByColor(productId, colorId);
    if (images && images.length > 0) {
      productImages.value = images.map(img => img.imageUrl);
    }
  } catch (error) {
    console.error('获取商品图片失败:', error);
  }
};

// 选择规格
const selectSpec = async (type, value) => {
  // 如果点击的是当前已选中的值，则取消选择
  if (selectedSpecs[type] === value) {
    selectedSpecs[type] = null;
    return;
  }

  selectedSpecs[type] = value;

  // 如果选择了颜色，更新尺码库存
  if (type === 'color') {
    try {
      loading.value = true;

      // 获取该颜色对应的图片
      fetchImagesByColor(product.value.id, value);

      // 获取该颜色对应的尺码
      fetchSizesByColor(product.value.id, value);

    } catch (error) {
      console.error('获取尺码库存失败:', error);
      alert('获取库存信息失败，请重试');
    } finally {
      loading.value = false;
    }
  }
};

// 处理尺码点击
const handleSizeClick = (option) => {
  if (!option.available || option.stock === 0) {
    // 如果尺码不可用或库存为0，提示用户
    if (option.stock === 0) {
      alert(`抱歉，${option.name}码已售罄`);
    }
    return;
  }

  selectedSpecs.size = option.id;
  selectedVariantId.value = option.variantId;

  // 如果变体有特定价格，更新显示价格
  if (option.price) {
    selectedVariantPrice.value = option.price;
  }
};

// 添加到购物车前的验证
const validateBeforeAddToCart = () => {
  const token = localStorage.getItem('token');
  if (!token) {
    alert('请先登录');
    router.push('/login');
    return false;
  }

  if (!selectedSpecs.color) {
    alert('请选择颜色');
    return false;
  }

  if (!selectedSpecs.size) {
    alert('请选择尺码');
    return false;
  }

  const stock = getCurrentSizeStock.value;
  if (stock === 0) {
    alert(`抱歉，${selectedSize.value.name}码已售罄，请选择其他尺码`);
    return false;
  }

  if (stock < quantity.value) {
    alert(`抱歉，${selectedSize.value.name}码库存不足，当前库存${stock}件`);
    quantity.value = stock;
    return false;
  }

  return true;
};

// 添加到购物车
const addToCart = async () => {
  try {
    if (!validateBeforeAddToCart()) return;

    // 使用新的API添加商品变体到购物车
    if (selectedVariantId.value) {
      const cartData = {
        productId: Number(product.value.id),
        variantId: selectedVariantId.value,
        quantity: Number(quantity.value)
      };

      const response = await cartService.addCartItemWithVariant(cartData);
      alert('已成功加入购物车！');
      return true;
    } else {
      alert('请选择商品规格');
      return false;
    }
  } catch (error) {
    console.error('添加购物车失败:', error);
    if (error.response?.status === 401) {
      alert('请先登录');
      router.push('/login');
    } else {
      alert(error.message || '添加购物车失败，请重试');
    }
    return false;
  }
};

// 获取默认地址
const fetchDefaultAddress = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return;

    const response = await addressService.getDefaultAddress();

    if (response) {
      selectedAddress.value = response;
    }
  } catch (error) {
    console.error('获取默认地址失败:', error);
  }
};

//获取收藏状态
const fetchFavorites = async () => {
  try {
    const productId = route.params.id;
    if (productId) {
      const favoriteStatus = await favoriteService.getFavoriteStatus(productId);
      if (favoriteStatus && typeof favoriteStatus.isFavorite !== 'undefined') {
        isFavorite.value = favoriteStatus.isFavorite;
      } else {
        isFavorite.value = false;
      }
    }
  } catch (error) {
    console.error('获取收藏状态失败:', error);
    isFavorite.value = false;
  }
}

// 切换收藏状态
const toggleFavorite = async () => {
  try {
    const productId = Number(product.value.id);
    if (!productId) return;

    // 根据当前收藏状态调用不同的API
    if (isFavorite.value) {
      await favoriteService.removeFromFavorites(productId);
    } else {
      await favoriteService.addToFavorites(productId);
    }

    // 切换收藏状态
    isFavorite.value = !isFavorite.value;

    // 提示用户操作结果
    const message = isFavorite.value ? '已收藏该商品' : '已取消收藏';
    alert(message);

  } catch (error) {
    console.error('收藏操作失败:', error);
    if (error.response?.status === 401) {
      alert('请先登录');
      router.push('/login');
    } else {
      alert(error.message || '收藏操作失败，请重试');
    }
  }
};

// 使用computed属性优化计算逻辑
const selectedColor = computed(() => {
  if (!selectedSpecs.color) return null;
  return colorOptions.value.find(option => option.id === selectedSpecs.color);
});

const selectedSize = computed(() => {
  if (!selectedSpecs.size) return null;
  return sizeOptions.value.find(option => option.id === selectedSpecs.size);
});

// 库存状态计算属性
const stockStatus = computed(() => {
  if (!selectedSize.value) return { hasStock: false, message: '请选择尺码' };
  const stock = selectedSize.value.stock;
  if (stock === 0) return { hasStock: false, message: '已售罄' };
  if (stock <= 5) return { hasStock: true, message: `仅剩${stock}件` };
  return { hasStock: true, message: '库存充足' };
});

// 获取最大可购买数量
const getMaxQuantity = () => {
  if (!selectedSize.value) return 10; // 默认最大数量
  return Math.max(1, selectedSize.value.stock); // 确保至少为1
};

// 商品规格是否选择完整
const isSpecComplete = computed(() => {
  return selectedColor.value && selectedSize.value;
});

// 获取当前选中尺码的库存量
const getCurrentSizeStock = computed(() => {
  return selectedSize.value?.stock || 0;
});

// 立即购买
const buyNow = async () => {
  if (!validateBeforeAddToCart()) return;

  // 验证地址
  if (!selectedAddress.value) {
    showAddressWarning.value = true;
    alert('请选择收货地址');
    return;
  }

  // 确保有变体ID
  if (!selectedVariantId.value) {
    alert('请选择商品规格');
    return;
  }

  const orderData = {
    productId: Number(product.value.id),
    colorId: selectedSpecs.color,
    quantity: Number(quantity.value),
    size: selectedSize.value.name,
    style: selectedColor.value.name,
    addressId: selectedAddress.value.id,
    name: product.value.name,
    price: product.value.price,
    imageUrl: product.value.imageUrl,
    variantId: selectedVariantId.value // 添加变体ID
  };
  localStorage.setItem('buyNowProduct', JSON.stringify(orderData));
  router.push('/orderconfirm');
};

// 监听尺码变化，调整数量
watch(() => selectedSpecs.size, (newSizeId) => {
  if (newSizeId) {
    const selectedSize = sizeOptions.value.find(option => option.id === newSizeId);
    if (selectedSize && quantity.value > selectedSize.stock) {
      quantity.value = selectedSize.stock > 0 ? selectedSize.stock : 1;
    }
  }
});

// 处理地址变化
const handleAddressChange = (address) => {
  selectedAddress.value = address;
  if (address) {
    showAddressWarning.value = false;
  }
};

// 查看全部评价
const viewAllReviews = () => {
  router.push(`/product/${route.params.id}/reviews`);
};

// 获取评价数据
const fetchReviews = async () => {
  try {
    const productId = route.params.id;
    if (!productId) return;

    // 使用评价服务获取评价数据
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

// 页面加载时获取商品详情和地址信息
onMounted(() => {
  fetchProductDetail();
  fetchDefaultAddress();
  fetchFavorites();
  fetchReviews();
});
</script>

<style scoped>
.product-detail-container {
  display: flex;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background-color: #fff;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}

.product-gallery {
  width: 40%;
  padding-right: 20px;
}

.main-image {
  position: relative;
  width: 100%;
  height: 0;
  padding-bottom: 100%;
  margin-bottom: 10px;
  border-radius: 4px;
  overflow: hidden;
}

.main-image img {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.video-play-button {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.video-play-button .icon {
  color: white;
  font-size: 24px;
}

.thumbnail-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.thumbnail-item {
  width: calc(20% - 8px);
  height: 0;
  padding-bottom: calc(20% - 8px);
  position: relative;
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
}

.thumbnail-item img {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  width: 60%;
  position: relative;
}

.promo-tag {
  display: inline-block;
  background-color: #ff8800;
  color: white;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 14px;
  margin-bottom: 10px;
}

.product-title {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 15px;
  line-height: 1.5;
  color: #333;
}

.favorite-button {
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #999;
  cursor: pointer;
}

.favorite-button .icon {
  font-size: 24px;
}

.favorite-button .icon.is-favorite {
  color: #ff8800;
}

.favorite-button .text {
  font-size: 12px;
}

.price-info {
  display: flex;
  align-items: baseline;
  margin-bottom: 15px;
}

.current-price {
  color: #f10;
  font-size: 24px;
  font-weight: bold;
  margin-right: 10px;
}

.currency {
  font-size: 16px;
}

.original-price {
  color: #999;
  text-decoration: line-through;
  font-size: 14px;
  margin-right: 10px;
}

.price-tag {
  display: inline-block;
  background-color: #f1f1f1;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #666;
}

.promotions {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.promo-item {
  background-color: #ffeeee;
  color: #f10;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  margin-right: 10px;
}

.more-button {
  color: #999;
  cursor: pointer;
}

.delivery-section {
  margin: 20px 0;
  padding: 15px;
  background: #f8f8f8;
  border-radius: 8px;
}

.delivery-title {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.label {
  color: #666;
  margin-right: 10px;
}

.delivery-time {
  font-size: 14px;
  color: #666;
}

.estimate {
  margin-right: 15px;
}

.shipping-fee {
  color: #52c41a;
}

.address-warning {
  color: #f5222d;
  font-size: 14px;
  margin-top: 8px;
}

.material-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 15px;
}

.material-tag {
  display: inline-block;
  background-color: #f5f5f5;
  color: #666;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  border: 1px solid #e8e8e8;
}

.spec-section {
  margin: 20px 0;
}

.spec-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 12px;
}

.spec-options {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
}

.spec-option {
  position: relative;
  width: 80px;
  border: 2px solid #eee;
  border-radius: 8px;
  padding: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.spec-option:hover:not(.disabled) {
  border-color: #ff4d4f;
}

.spec-option.active {
  border-color: #ff4d4f;
  background-color: #fff1f0;
}

.spec-option.disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.spec-thumbnail {
  width: 100%;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.spec-name {
  text-align: center;
  margin-top: 8px;
  font-size: 14px;
  color: #333;
}

.sold-out-badge {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.size-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.size-option {
  position: relative;
  min-width: 60px;
  height: 40px;
  border: 2px solid #eee;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.size-option:hover:not(.disabled) {
  border-color: #ff4d4f;
}

.size-option.active {
  border-color: #ff4d4f;
  background-color: #fff1f0;
}

.size-option.disabled {
  cursor: not-allowed;
  opacity: 0.6;
  background-color: #f5f5f5;
}

.size-name {
  font-size: 14px;
  color: #333;
}

.stock-warning {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  background: #ff4d4f;
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
}

.sold-out {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #999;
  font-size: 12px;
}

.quantity-section {
  margin-bottom: 30px;
}

.quantity-control {
  display: flex;
  align-items: center;
  width: 120px;
}

.quantity-button {
  width: 30px;
  height: 30px;
  background-color: #f1f1f1;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
}

.quantity-input {
  flex: 1;
  height: 30px;
  text-align: center;
  border: 1px solid #ddd;
  margin: 0 5px;
}

.action-buttons {
  display: flex;
  gap: 20px;
}

.add-to-cart-button,
.buy-now-button {
  flex: 1;
  height: 48px;
  border: none;
  border-radius: 24px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
}

.add-to-cart-button {
  background-color: #ffeeee;
  color: #f10;
}

.buy-now-button {
  background-color: #f10;
  color: white;
}

.add-to-cart-button:hover {
  background-color: #ffe0e0;
}

.buy-now-button:hover {
  background-color: #e50000;
}

.size-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 15px 0;
  color: #999;
  font-size: 14px;
}

.loading-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid #f5f5f5;
  border-top-color: #ff8800;
  border-radius: 50%;
  margin-right: 8px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* 提示弹窗 */
.toast-message {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.75);
  color: white;
  padding: 15px 30px;
  border-radius: 8px;
  z-index: 9999;
  font-size: 16px;
  pointer-events: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: fadeInOut 1.5s;
}

@keyframes fadeInOut {
  0% {
    opacity: 0;
  }

  20% {
    opacity: 1;
  }

  80% {
    opacity: 1;
  }

  100% {
    opacity: 0;
  }
}

/* 评价区域样式 */
.product-reviews {
  margin-top: 20px;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 15px;
  background-color: #fff;
}

.reviews-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.reviews-container {
  max-height: 300px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.reviews-container::-webkit-scrollbar {
  width: 4px;
}

.reviews-container::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.reviews-container::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 4px;
}

.reviews-container::-webkit-scrollbar-thumb:hover {
  background: #999;
}

.no-reviews {
  color: #999;
  text-align: center;
  padding: 20px 0;
}

.review-item {
  border-bottom: 1px solid #f0f0f0;
  padding: 15px 0;
}

.review-item:last-child {
  border-bottom: none;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.reviewer-info {
  display: flex;
  align-items: center;
}

.reviewer-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 10px;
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
  font-size: 14px;
}

.star.filled {
  color: #ff8800;
}

.review-date {
  font-size: 12px;
  color: #999;
  margin-left: 10px;
}

.review-content {
  font-size: 14px;
  line-height: 1.5;
  color: #333;
  margin-bottom: 10px;
}

.review-images {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.review-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
}

.view-all-reviews {
  text-align: center;
  color: #666;
  font-size: 14px;
  padding: 10px 0;
  cursor: pointer;
  margin-top: 10px;
}

.view-all-reviews:hover {
  color: #ff4d4f;
}
</style>