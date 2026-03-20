import { defineStore } from 'pinia'
import { createAlipayOrder, getPaymentStatus, cancelPayment, refundPayment, getUserPaymentRecords, getOrderRefundRecords } from '@/api/payment'
import { openPaymentPage } from '@/utils/payment'

export const usePaymentStore = defineStore('payment', {
    state: () => ({
        // 当前正在处理的支付订单
        currentOrder: null,
        // 支付状态
        paymentStatus: '',
        // 支付记录列表
        paymentRecords: [],
        // 退款记录列表
        refundRecords: [],
        // 加载状态
        loading: false,
        // 错误信息
        error: null
    }),

    getters: {
        // 是否有正在处理的订单
        hasActiveOrder: (state) => !!state.currentOrder,
        // 获取特定订单的支付记录
        getRecordByOrderNo: (state) => (orderNo) => {
            return state.paymentRecords.find(record => record.orderNo === orderNo)
        }
    },

    actions: {
        /**
         * 创建支付宝支付订单
         * @param {Object} orderInfo 订单信息
         * @returns {Promise}
         */
        async createAlipayPayment(orderInfo) {
            this.loading = true
            this.error = null

            try {
                const { orderNo, subject, amount, userId } = orderInfo
                const res = await createAlipayOrder({ orderNo, subject, amount, userId })

                // 保存当前订单信息
                this.currentOrder = orderInfo
                this.paymentStatus = 'PROCESSING'

                // 打开支付页面并处理支付结果
                openPaymentPage(res.data, orderNo, {
                    onSuccess: (paymentRecord) => {
                        this.paymentStatus = 'SUCCESS'
                        this.fetchPaymentRecords(userId)
                    },
                    onFail: (paymentRecord) => {
                        this.paymentStatus = 'FAILED'
                        this.error = '支付失败，请重试'
                    },
                    onCancel: (paymentRecord) => {
                        this.paymentStatus = 'CANCELLED'
                    }
                })

                return res.data
            } catch (error) {
                this.error = error.message || '创建支付订单失败'
                throw error
            } finally {
                this.loading = false
            }
        },

        /**
         * 查询支付状态
         * @param {string} orderNo 订单编号
         * @returns {Promise}
         */
        async checkPaymentStatus(orderNo) {
            this.loading = true

            try {
                const res = await getPaymentStatus(orderNo)
                this.paymentStatus = res.data.paymentStatus
                return res.data
            } catch (error) {
                this.error = error.message || '查询支付状态失败'
                throw error
            } finally {
                this.loading = false
            }
        },

        /**
         * 取消支付
         * @param {string} orderNo 订单编号
         * @returns {Promise}
         */
        async cancelPayment(orderNo) {
            this.loading = true

            try {
                const res = await cancelPayment(orderNo)
                this.paymentStatus = 'CANCELLED'
                return res.data
            } catch (error) {
                this.error = error.message || '取消支付失败'
                throw error
            } finally {
                this.loading = false
            }
        },

        /**
         * 申请退款
         * @param {Object} refundInfo 退款信息
         * @returns {Promise}
         */
        async refundPayment(refundInfo) {
            this.loading = true

            try {
                const res = await refundPayment(refundInfo)
                return res.success
            } catch (error) {
                this.error = error.message || '申请退款失败'
                throw error
            } finally {
                this.loading = false
            }
        },

        /**
         * 获取用户支付记录
         * @param {number} userId 用户ID
         * @returns {Promise}
         */
        async fetchPaymentRecords(userId) {
            this.loading = true

            try {
                const res = await getUserPaymentRecords(userId)
                this.paymentRecords = res.data
                return res.data
            } catch (error) {
                this.error = error.message || '获取支付记录失败'
                throw error
            } finally {
                this.loading = false
            }
        },

        /**
         * 获取订单退款记录
         * @param {string} orderNo 订单编号
         * @returns {Promise}
         */
        async fetchRefundRecords(orderNo) {
            this.loading = true

            try {
                const res = await getOrderRefundRecords(orderNo)
                this.refundRecords = res.data
                return res.data
            } catch (error) {
                this.error = error.message || '获取退款记录失败'
                throw error
            } finally {
                this.loading = false
            }
        },

        // 重置状态
        resetState() {
            this.currentOrder = null
            this.paymentStatus = ''
            this.error = null
        }
    }
}) 