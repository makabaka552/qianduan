<template>
    <div class="refund-form">
        <h3 class="form-title">申请退款</h3>

        <div class="order-info">
            <div class="info-item">
                <span class="label">订单号：</span>
                <span class="value">{{ orderNo }}</span>
            </div>
            <div class="info-item">
                <span class="label">订单金额：</span>
                <span class="value payment-amount">￥{{ paymentAmount }}</span>
            </div>
        </div>

        <div class="form-group">
            <label for="refundAmount">退款金额</label>
            <div class="input-wrapper">
                <span class="currency-symbol">￥</span>
                <input id="refundAmount" v-model="refundAmount" type="number" step="0.01" min="0.01"
                    :max="maxRefundAmount" placeholder="请输入退款金额" @input="validateAmount" />
            </div>
            <div v-if="amountError" class="error-message">{{ amountError }}</div>
        </div>

        <div class="form-group">
            <label for="refundReason">退款原因</label>
            <select id="refundReason" v-model="selectedReason">
                <option value="">请选择退款原因</option>
                <option value="商品质量问题">商品质量问题</option>
                <option value="商品与描述不符">商品与描述不符</option>
                <option value="发货太慢">发货太慢</option>
                <option value="商品损坏">商品损坏</option>
                <option value="多拍/拍错/不想要">多拍/拍错/不想要</option>
                <option value="其他原因">其他原因</option>
            </select>
            <div v-if="reasonError" class="error-message">{{ reasonError }}</div>
        </div>

        <div v-if="selectedReason === '其他原因'" class="form-group">
            <label for="customReason">具体原因</label>
            <textarea id="customReason" v-model="customReason" placeholder="请描述具体的退款原因" maxlength="200"></textarea>
            <div class="char-count">{{ customReason.length }}/200</div>
        </div>

        <div class="form-actions">
            <button class="cancel-button" @click="handleCancel">取消</button>
            <button class="submit-button" :disabled="submitting || !isFormValid" @click="handleSubmit">
                {{ submitting ? '提交中...' : '提交申请' }}
            </button>
        </div>
    </div>
</template>

<script>
import { ref, computed, watch } from 'vue'
import { usePaymentStore } from '@/stores/payment'

export default {
    name: 'RefundForm',
    props: {
        // 订单号
        orderNo: {
            type: String,
            required: true
        },
        // 支付金额
        paymentAmount: {
            type: [Number, String],
            required: true
        }
    },

    setup(props, { emit }) {
        const paymentStore = usePaymentStore()
        const refundAmount = ref('')
        const selectedReason = ref('')
        const customReason = ref('')
        const amountError = ref('')
        const reasonError = ref('')
        const submitting = ref(false)

        // 最大可退款金额
        const maxRefundAmount = computed(() => Number(props.paymentAmount))

        // 验证退款金额
        const validateAmount = () => {
            const amount = Number(refundAmount.value)

            if (!refundAmount.value) {
                amountError.value = '请输入退款金额'
                return false
            }

            if (isNaN(amount) || amount <= 0) {
                amountError.value = '请输入有效的退款金额'
                return false
            }

            if (amount > maxRefundAmount.value) {
                amountError.value = `退款金额不能超过订单金额 ￥${maxRefundAmount.value}`
                refundAmount.value = maxRefundAmount.value
                return false
            }

            amountError.value = ''
            return true
        }

        // 验证退款原因
        const validateReason = () => {
            if (!selectedReason.value) {
                reasonError.value = '请选择退款原因'
                return false
            }

            if (selectedReason.value === '其他原因' && !customReason.value.trim()) {
                reasonError.value = '请填写具体的退款原因'
                return false
            }

            reasonError.value = ''
            return true
        }

        // 表单是否有效
        const isFormValid = computed(() => {
            return !amountError.value && !reasonError.value &&
                refundAmount.value && selectedReason.value &&
                (selectedReason.value !== '其他原因' || customReason.value.trim())
        })

        // 监听退款金额变化
        watch(refundAmount, validateAmount)

        // 监听退款原因变化
        watch(selectedReason, validateReason)

        // 取消
        const handleCancel = () => {
            emit('cancel')
        }

        // 提交
        const handleSubmit = async () => {
            if (!validateAmount() || !validateReason() || submitting.value) {
                return
            }

            submitting.value = true

            try {
                // 构建退款请求数据
                const refundData = {
                    orderNo: props.orderNo,
                    refundAmount: Number(refundAmount.value),
                    reason: selectedReason.value === '其他原因' ? customReason.value : selectedReason.value
                }

                // 申请退款
                await paymentStore.refundPayment(refundData)

                // 退款成功
                emit('success', refundData)
            } catch (error) {
                console.error('申请退款失败:', error)
                emit('error', error)
            } finally {
                submitting.value = false
            }
        }

        return {
            refundAmount,
            selectedReason,
            customReason,
            amountError,
            reasonError,
            submitting,
            maxRefundAmount,
            isFormValid,
            handleCancel,
            handleSubmit,
            validateAmount
        }
    }
}
</script>

<style scoped>
.refund-form {
    background-color: #fff;
    border-radius: 8px;
    padding: 24px;
    max-width: 500px;
    margin: 0 auto;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.form-title {
    margin-top: 0;
    margin-bottom: 24px;
    font-size: 18px;
    text-align: center;
    color: #333;
    font-weight: 600;
}

.order-info {
    background-color: #f9f9f9;
    border-radius: 4px;
    padding: 12px 16px;
    margin-bottom: 24px;
}

.info-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
}

.info-item:last-child {
    margin-bottom: 0;
}

.label {
    color: #666;
}

.value {
    font-weight: 500;
    color: #333;
}

.payment-amount {
    color: #ff4d4f;
    font-weight: 600;
}

.form-group {
    margin-bottom: 16px;
}

.form-group label {
    display: block;
    margin-bottom: 8px;
    font-size: 14px;
    color: #333;
}

.input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
}

.currency-symbol {
    position: absolute;
    left: 12px;
    color: #666;
}

input[type="number"],
select,
textarea {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    font-size: 14px;
    color: #333;
    transition: all 0.3s;
}

input[type="number"] {
    padding-left: 24px;
    /* 为货币符号留出空间 */
}

input:focus,
select:focus,
textarea:focus {
    outline: none;
    border-color: #1890ff;
    box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

textarea {
    min-height: 80px;
    resize: vertical;
}

.char-count {
    text-align: right;
    font-size: 12px;
    color: #999;
    margin-top: 4px;
}

.error-message {
    color: #ff4d4f;
    font-size: 12px;
    margin-top: 4px;
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 24px;
}

.cancel-button,
.submit-button {
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
    border: none;
    transition: all 0.3s;
}

.cancel-button {
    background-color: #f5f5f5;
    color: #666;
    border: 1px solid #d9d9d9;
}

.submit-button {
    background-color: #1890ff;
    color: white;
}

.cancel-button:hover {
    background-color: #e8e8e8;
}

.submit-button:hover {
    background-color: #40a9ff;
}

.submit-button:disabled {
    background-color: #91d5ff;
    cursor: not-allowed;
}
</style>