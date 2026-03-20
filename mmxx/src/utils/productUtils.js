/**
 * 商品相关工具函数
 */

/**
 * 判断商品是否有折扣
 * @param {Object} product 商品对象
 * @returns {boolean} 是否有折扣
 */
export const hasDiscount = (product) => {
    return isOnSale(product) && product.originalPrice && parseFloat(product.originalPrice) > product.price;
};

/**
 * 计算折扣百分比
 * @param {Object} product 商品对象
 * @returns {string} 折扣百分比，如"8.5"
 */
export const calculateDiscount = (product) => {
    if (!hasDiscount(product)) return 10;
    const discount = (product.price / parseFloat(product.originalPrice) * 10).toFixed(1);
    return discount;
};

/**
 * 判断商品是否为新品（创建时间在30天内）
 * @param {Object} product 商品对象
 * @returns {boolean} 是否为新品
 */
export const isNew = (product) => {
    if (!product.createdTime) return false;
    const now = new Date();
    const createDate = new Date(product.createdTime);
    const diffTime = Math.abs(now - createDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30;
};

/**
 * 判断商品是否为特惠商品
 * @param {Object} product 商品对象
 * @returns {boolean} 是否为特惠商品
 */
export const isOnSale = (product) => {
    // 这里可以根据实际业务逻辑修改判断条件
    // 目前使用id判断是临时方案，实际应该根据商品属性判断
    return product.isOnSale || [1, 5, 9].includes(product.id);
};

/**
 * 判断商品是否含有特定材质
 * @param {Object} product 商品对象
 * @param {string} material 材质名称
 * @returns {boolean} 是否含有该材质
 */
export const hasMaterial = (product, material) => {
    // 如果商品有materials属性且是数组，则检查是否包含指定材质
    if (product.materials && Array.isArray(product.materials)) {
        return product.materials.includes(material);
    }

    // 兼容旧的判断逻辑（临时方案）
    if (material === 'cotton') {
        return [1, 4, 6, 7].includes(product.id); // 简单模拟部分商品是棉质的
    }
    if (material === 'linen') {
        return [2, 3, 8].includes(product.id); // 简单模拟部分商品是亚麻的
    }
    return false;
};

/**
 * 获取商品图片URL
 * @param {string} imagePath 图片路径
 * @returns {string} 完整的图片URL
 */
export const getProductImageUrl = (imagePath) => {
    if (!imagePath) {
        return '/images/default-product.jpg';
    }
    if (imagePath.startsWith('http')) {
        return imagePath;
    }
    if (imagePath.startsWith('/assets')) {
        return '/src' + imagePath;
    }
    return imagePath;
};