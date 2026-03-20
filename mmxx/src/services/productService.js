import { productApi } from '../api/product'


const productService = {
    // 获取商品列表
    getProducts(params) {
        return productApi.getProducts(params)
    },

    // 获取单个商品详情
    getProductById(id) {
        return productApi.getProductById(id)
    },

    // 获取商品分类
    getCategories() {
        return productApi.getCategories()
    },

    // 获取商品图片
    getProductImageUrl(imagePath) {
        if (!imagePath) {
            return '/images/default-product.jpg'
        }
        if (imagePath.startsWith('http')) {
            return imagePath
        }
        if (imagePath.startsWith('/assets')) {
            return '/src' + imagePath
        }
        return imagePath
    },

    // 获取商品库存信息（兼容旧版API）
    getProductStock(productId, colorId) {
        return productApi.getProductStock(productId, colorId)
    },

    // 获取商品所有变体
    getProductVariants(productId) {
        return productApi.getProductVariants(productId)
    },

    // 获取特定商品变体
    getProductVariant(productId, colorId, sizeId) {
        return productApi.getProductVariant(productId, colorId, sizeId)
    },

    // 获取商品所有颜色
    getProductColors(productId) {
        return productApi.getProductColors(productId)
    },

    // 获取商品所有尺码
    getProductSizes(productId) {
        return productApi.getProductSizes(productId)
    },

    // 获取商品特定颜色的所有尺码
    getProductSizesByColor(productId, colorId) {
        return productApi.getProductSizesByColor(productId, colorId)
    },

    // 获取商品所有图片
    getProductImages(productId) {
        return productApi.getProductImages(productId)
    },

    // 获取商品特定颜色的所有图片
    getProductImagesByColor(productId, colorId) {
        return productApi.getProductImagesByColor(productId, colorId)
    },

    // 减少商品库存
    decreaseStock(productId, colorId, sizeId, quantity) {
        return productApi.decreaseStock(productId, colorId, sizeId, quantity)
    },

    // 通过变体ID获取变体详情
    getVariantDetail(variantId) {
        return productApi.getVariantDetail(variantId)
    }
}

export default productService