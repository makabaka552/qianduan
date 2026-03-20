import { addressApi } from '../api/address'

const addressService = {
    // 获取地址列表
    getAddresses() {
        return addressApi.getAddresses()
    },

    // 获取单个地址详情
    getAddressById(id) {
        return addressApi.getAddressById(id)
    },

    // 创建新地址
    createAddress(addressData) {
        return addressApi.createAddress(addressData)
    },

    // 更新地址
    updateAddress(id, addressData) {
        return addressApi.updateAddress(id, addressData)
    },

    // 删除地址
    deleteAddress(id) {
        return addressApi.deleteAddress(id)
    },

    // 设置默认地址
    setDefaultAddress(id) {
        return addressApi.setDefaultAddress(id)
    },

    // 获取默认地址
    getDefaultAddress() {
        return addressApi.getDefaultAddress()
    }
}

export default addressService