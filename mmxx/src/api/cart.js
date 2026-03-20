import api, { apiCall, apiCall2 } from './base'

export const cartApi = {
    getCart: () => apiCall(
        () => api.get('/cart/list'),
        '获取购物车失败:'
    ),

    // 添加商品变体到购物车（新版API，使用variantId）
    addCartItemWithVariant: (cartData) => apiCall(
        () => api.post('/cart/add-variant', cartData),
        '添加购物车失败:'
    ),

    updateCartItem: (itemId, data) => apiCall(
        () => api.put(`/cart/items/${itemId}`, data),
        '更新购物车商品失败:'
    ),

    removeCartItem: (itemId) => apiCall(
        () => api.delete(`/cart/items/${itemId}`),
        '删除购物车商品失败:'
    ),

    checkStock: () => apiCall2(
        () => api.post('/cart/check-stock'),
        '检查库存失败:'
    ),

    clearCart: (itemIds) => apiCall(
        () => api.delete('/cart/clear', { data: { itemIds } }),
        '清空购物车失败:'
    )
}