<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import favoriteService from '../../services/favoriteService'
import productService from '../../services/productService'

const router = useRouter()
const favoriteProducts = ref([])
const loading = ref(false)

// 获取收藏列表
const fetchFavorites = async () => {
    try {
        loading.value = true
        const token = localStorage.getItem('token')
        if (!token) {
            router.push('/login')
            return
        }

        const products = await favoriteService.getFavoriteProducts()
        favoriteProducts.value = products.map(product => ({
            ...product,
            imageUrl: product.imageUrl || '/src/assets/images/10-4.jpg'
        }))
    } catch (error) {
        console.error('获取收藏列表失败:', error)
    } finally {
        loading.value = false
    }
}

// 取消收藏
const removeFavorite = async (productId) => {
    try {
        await favoriteService.removeFromFavorites(productId)
        // 从列表中移除
        favoriteProducts.value = favoriteProducts.value.filter(item => item.id !== productId)
    } catch (error) {
        console.error('取消收藏失败:', error)
    }
}

// 跳转到商品详情
const goToProductDetail = (productId) => {
    router.push(`/product/${productId}`)
}

onMounted(() => {
    fetchFavorites()
})
</script>

<template>
    <div class="favorites-container">
        <!-- 面包屑导航 -->
        <div class="breadcrumb">
            <router-link to="/" class="breadcrumb-link">首页</router-link>
            <span class="breadcrumb-separator">/</span>
            <router-link to="/profile" class="breadcrumb-link">个人中心</router-link>
            <span class="breadcrumb-separator">/</span>
            <span class="breadcrumb-current">我的收藏</span>
        </div>

        <div class="favorites-content">
            <h2 class="page-title">我的收藏</h2>

            <div v-if="loading" class="loading-state">
                <p>加载中...</p>
            </div>

            <div v-else-if="favoriteProducts.length === 0" class="empty-state">
                <p>您还没有收藏任何商品</p>
                <router-link to="/products" class="go-shopping-btn">去逛逛</router-link>
            </div>

            <div v-else class="favorites-list">
                <div v-for="product in favoriteProducts" :key="product.id" class="favorite-item">
                    <div class="product-image" @click="goToProductDetail(product.id)">
                        <img :src="product.imageUrl" :alt="product.name" />
                    </div>
                    <div class="product-info" @click="goToProductDetail(product.id)">
                        <h3 class="product-name">{{ product.name }}</h3>
                        <div class="product-price">¥{{ product.price }}</div>
                        <div v-if="product.originalPrice && product.originalPrice > product.price"
                            class="product-original-price">
                            ¥{{ product.originalPrice }}
                        </div>
                    </div>
                    <div class="product-actions">
                        <button class="remove-btn" @click="removeFavorite(product.id)">
                            <span class="icon">✕</span> 取消收藏
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.favorites-container {
    max-width: 1200px;
    margin: 20px auto;
    padding: 0 20px;
    display: flex;
    flex-direction: column;
    gap: 15px;
    background-color: #f5f5f5;
    min-height: 100vh;
}

/* 面包屑导航 */
.breadcrumb {
    padding: 10px 0;
    font-size: 14px;
    color: #666;
    background-color: #f5f5f5;
}

.breadcrumb-link {
    color: #666;
    text-decoration: none;
    transition: color 0.2s;
}

.breadcrumb-link:hover {
    color: #1a73e8;
}

.breadcrumb-separator {
    margin: 0 8px;
    color: #999;
}

.breadcrumb-current {
    color: #333;
}

.favorites-content {
    background: #fff;
    border-radius: 8px;
    padding: 25px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.page-title {
    font-size: 22px;
    font-weight: 500;
    color: #333;
    margin: 0 0 25px;
    padding-bottom: 15px;
    border-bottom: 1px solid #f0f0f0;
}

.loading-state,
.empty-state {
    text-align: center;
    padding: 30px;
    color: #909399;
    font-size: 14px;
    background: #f8f9fa;
    border-radius: 8px;
    border: 1px dashed #e4e7ed;
    margin: 10px 0;
}

.go-shopping-btn {
    display: inline-block;
    margin-top: 15px;
    padding: 8px 20px;
    background-color: #1a73e8;
    color: white;
    border-radius: 4px;
    text-decoration: none;
    transition: background-color 0.3s;
}

.go-shopping-btn:hover {
    background-color: #1557b0;
}

.favorites-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
}

.favorite-item {
    border: 1px solid #eaeaea;
    border-radius: 8px;
    overflow: hidden;
    transition: all 0.3s;
    background-color: #fff;
}

.favorite-item:hover {
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
}

.product-image {
    height: 200px;
    overflow: hidden;
    cursor: pointer;
}

.product-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s;
}

.product-image:hover img {
    transform: scale(1.05);
}

.product-info {
    padding: 15px;
    cursor: pointer;
}

.product-name {
    font-size: 16px;
    font-weight: 500;
    color: #333;
    margin: 0 0 10px;
    line-height: 1.4;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
}

.product-price {
    font-size: 18px;
    font-weight: bold;
    color: #f10;
}

.product-original-price {
    font-size: 14px;
    color: #999;
    text-decoration: line-through;
    margin-top: 5px;
}

.product-actions {
    padding: 0 15px 15px;
    display: flex;
    justify-content: flex-end;
}

.remove-btn {
    background: none;
    border: none;
    color: #666;
    font-size: 14px;
    cursor: pointer;
    display: flex;
    align-items: center;
    padding: 5px 10px;
    border-radius: 4px;
    transition: all 0.2s;
}

.remove-btn:hover {
    background-color: #f5f5f5;
    color: #f10;
}

.remove-btn .icon {
    margin-right: 5px;
    font-size: 12px;
}
</style>