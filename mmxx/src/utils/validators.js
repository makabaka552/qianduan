/**
 * 地址表单验证工具函数
 */

/**
 * 验证地址表单数据
 * @param {Object} formData - 地址表单数据
 * @param {string} formData.name - 收货人姓名
 * @param {string} formData.phone - 手机号码
 * @param {string} formData.address - 详细地址
 * @returns {Object} 验证结果，包含 isValid 和 message
 */
export const validateAddressForm = (formData) => {
    // 验证姓名
    if (!formData.name || !formData.name.trim()) {
        return {
            isValid: false,
            message: '请输入收货人姓名'
        };
    }

    // 验证手机号
    if (!formData.phone || !formData.phone.trim()) {
        return {
            isValid: false,
            message: '请输入手机号码'
        };
    }

    // 验证手机号格式
    if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
        return {
            isValid: false,
            message: '请输入正确的手机号码'
        };
    }

    // 验证地址
    if (!formData.address || !formData.address.trim()) {
        return {
            isValid: false,
            message: '请输入详细地址'
        };
    }

    // 验证通过
    return {
        isValid: true,
        message: ''
    };
};