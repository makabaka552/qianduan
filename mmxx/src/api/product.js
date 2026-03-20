import api, { apiCall } from './base'

export const productApi = {
    getProducts: (params) => apiCall(
        () => api.get('/products/list', { params }),
        '获取商品列表失败:'
    ),

    getProductById: (id) => apiCall(
        () => api.get(`/products/${id}`),
        '获取商品详情失败:'
    ),

    // 获取商品变体信息（兼容旧版API）

    getProductStock: (productId, colorId) => apiCall(
        () => api.get(`/products/stock/${productId}`, { params: { colorId } }),
        '获取商品库存信息失败:'
    ),


    // 获取商品所有变体
    getProductVariants: (productId) => apiCall(
        () => api.get(`/products/variants/${productId}`),
        '获取商品变体信息失败:'
    ),

    // 获取特定商品变体
    getProductVariant: (productId, colorId, sizeId) => apiCall(
        () => api.get(`/products/variant/${productId}`, { params: { colorId, sizeId } }),
        '获取商品变体详情失败:'
    ),

    // 获取商品所有颜色
    getProductColors: (productId) => apiCall(
        () => api.get(`/products/colors/${productId}`),
        '获取商品颜色信息失败:'
    ),

    // 获取商品所有尺码
    getProductSizes: (productId) => apiCall(
        () => api.get(`/products/sizes/${productId}`),
        '获取商品尺码信息失败:'
    ),

    // 获取商品特定颜色的所有尺码
    getProductSizesByColor: (productId, colorId) => apiCall(
        () => api.get(`/products/sizes/${productId}/${colorId}`),
        '获取商品尺码信息失败:'
    ),

    // 获取商品所有图片
    getProductImages: (productId) => apiCall(
        () => api.get(`/products/images/${productId}`),
        '获取商品图片失败:'
    ),

    // 获取商品特定颜色的所有图片
    getProductImagesByColor: (productId, colorId) => apiCall(
        () => api.get(`/products/images/${productId}/${colorId}`),
        '获取商品图片失败:'
    ),

    // 减少商品库存
    decreaseStock: (productId, colorId, sizeId, quantity) => apiCall(
        () => api.post('/products/decrease-stock', { productId, colorId, sizeId, quantity }),
        '减少商品库存失败:'
    ),

    // 通过变体ID获取变体详情
    getVariantDetail: (variantId) => apiCall(
        () => api.get(`/products/variant-detail/${variantId}`),
        '获取变体详情失败:'
    )
}