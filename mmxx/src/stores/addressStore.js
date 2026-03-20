import { defineStore } from 'pinia'
import addressService from '../services/addressService'

export const useAddressStore = defineStore('address', {
    state: () => ({
        selectedAddress: null,
        addressList: [],
        loading: false,
        initialized: false
    }),

    actions: {
        // 设置选中的地址
        setSelectedAddress(address) {
            if (!address) return
            this.selectedAddress = address
        },

        // 获取地址列表
        async fetchAddressList() {
            this.loading = true
            try {
                const data = await addressService.getAddresses()
                this.addressList = data

                // 如果没有选中的地址，尝试选择默认地址或第一个地址
                if (!this.selectedAddress && this.addressList.length > 0) {
                    const defaultAddress = this.addressList.find(addr => addr.isDefault)
                    this.setSelectedAddress(defaultAddress || this.addressList[0])
                }
            } catch (error) {
                console.error('获取地址列表失败:', error)
                this.addressList = []
            } finally {
                this.loading = false
            }
        },

        // 初始化地址状态
        async initialize() {
            if (this.initialized) return

            try {
                await this.fetchAddressList()
                this.initialized = true
            } catch (error) {
                console.error('初始化地址状态失败:', error)
            }
        },

        // 重置状态
        reset() {
            this.selectedAddress = null
            this.addressList = []
            this.loading = false
            this.initialized = false
        }
    }
})