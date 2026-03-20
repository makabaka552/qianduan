import api, { apiCall } from './base'

export const productApi = {
    // 获取商品列表
    getProductList: (params) => apiCall(
        () => api.get('/products/admin/list', { params }),
        '获取商品列表失败:'
    ),

    // 创建商品
    createProduct: (productData) => apiCall(
        () => api.post('/products/admin/create', productData),
        '创建商品失败:'
    ),

    // 更新商品
    updateProduct: (productId, productData) => apiCall(
        () => api.put(`/products/admin/${productId}/update`, productData),
        '更新商品失败:'
    ),

    // 删除商品
    deleteProduct: (productId) => apiCall(
        () => api.delete(`/products/admin/${productId}/delete`),
        '删除商品失败:'
    ),

    // 更新商品状态
    updateProductStatus: (productId, status) => apiCall(
        () => api.patch(`/products/admin/${productId}/status`, { status }),
        '更新商品状态失败:'
    ),

    // 获取商品分类
    getCategories: () => apiCall(
        () => api.get('/products/admin/categories/list'),
        '获取商品分类失败:'
    ),

    // 获取尺码分类列表
    getSizeCategories: () => apiCall(
        () => api.get('/products/admin/size-categories'),
        '获取尺码分类失败:'
    ),

    // 获取特定分类下的尺码列表
    getSizesByCategory: (categoryId) => apiCall(
        () => api.get(`/products/admin/sizes/category/${categoryId}`),
        '获取尺码列表失败:'
    ),

    // 获取所有颜色列表
    getAllColors: () => apiCall(
        () => api.get('/products/admin/colors'),
        '获取颜色列表失败:'
    ),

    // 获取商品的尺码列表
    getProductSizes: (productId) => apiCall(
        () => api.get(`/products/sizes/${productId}`),
        '获取商品尺码失败:'
    ),

    // 获取商品的颜色列表
    getProductColors: (productId) => apiCall(
        () => api.get(`/products/colors/${productId}`),
        '获取商品颜色失败:'
    ),

    // 获取商品特定颜色下的尺码列表
    getProductSizesByColor: (productId, colorId) => apiCall(
        () => api.get(`/products/sizes/${productId}/${colorId}`),
        '获取商品颜色对应尺码失败:'
    ),

    // 获取商品变体列表
    getProductVariants: (productId) => apiCall(
        () => api.get(`/products/variants/${productId}`),
        '获取商品变体失败:'
    ),

    // 保存商品变体
    saveProductVariants: (productId, variants) => apiCall(
        () => {
            console.log('发送变体数据到后端:', JSON.stringify(variants));
            return api.post(`/products/admin/${productId}/variants`, variants, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });
        },
        '保存商品变体失败:'
    )
} 