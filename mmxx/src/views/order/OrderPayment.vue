<!--支付页面-->
<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import OrderStatus from '../../components/order/OrderStatus.vue'
import { formatTimeLeft } from '../../utils/dateUtils'
import { formatCurrency } from '../../utils/numberUtils'
import { createAlipayOrder } from '@/api/payment'
import { openPaymentPage } from '@/utils/payment'

const route = useRoute()
const router = useRouter()

// 支付信息
const paymentInfo = ref({
  orderNo: '', // 订单编号
  totalAmount: 0, // 支付金额
  qrcode: null, // 支付二维码
  paymentStatus: 'pending', // 支付状态：pending-待支付，success-支付成功，failed-支付失败
  timeLeft: 900, // 支付剩余时间（秒）
})

const paymentMethod = ref('')
const loading = ref(false)
const error = ref('')

// 获取订单支付信息
const getPaymentInfo = () => {
  try {
    // 从localStorage获取完整的支付方式信息
    const paymentMethodStr = localStorage.getItem('selectedPayment')
    const paymentMethod = paymentMethodStr ? JSON.parse(paymentMethodStr) : null

    paymentInfo.value = {
      orderNo: route.query.orderNo,
      totalAmount: parseFloat(localStorage.getItem('orderAmount') || '0'),
      paymentMethod: paymentMethod,
      paymentStatus: 'pending',
      timeLeft: 900
    }
  } catch (error) {
    console.error('获取支付信息失败:', error)
  }
}

// 倒计时定时器
let timer = null

// 更新倒计时
const updateTimer = () => {
  if (paymentInfo.value.timeLeft > 0) {
    paymentInfo.value.timeLeft--
  } else {
    clearInterval(timer)
    // 支付超时处理
    paymentInfo.value.paymentStatus = 'failed'
  }
}

// 格式化剩余时间的包装函数
const getFormattedTimeLeft = () => {
  return formatTimeLeft(paymentInfo.value.timeLeft)
}

// 使用支付宝沙箱支付
const handleAlipayPayment = async () => {
  if (loading.value) return

  try {
    loading.value = true
    error.value = ''

    const params = {
      orderNo: paymentInfo.value.orderNo,
      subject: `订单${paymentInfo.value.orderNo}`,
      amount: paymentInfo.value.totalAmount,
      userId: localStorage.getItem('userId') || '1' // 从localStorage获取用户ID，如果没有则使用默认值
    }

    const res = await createAlipayOrder(params)

    // 使用工具函数打开支付页面
    openPaymentPage(res.data, params.orderNo, {
      onSuccess: () => {
        paymentInfo.value.paymentStatus = 'success'
        clearInterval(timer)
        // 延迟跳转到订单列表页面
        setTimeout(() => {
          router.push('/orderlist')
        }, 1500)
      },
      onFail: () => {
        paymentInfo.value.paymentStatus = 'failed'
        error.value = '支付失败，请重试'
      },
      onCancel: () => {
        error.value = '支付已取消'
      }
    })
  } catch (err) {
    error.value = err.message || '创建支付订单失败'
    console.error('支付失败:', err)
  } finally {
    loading.value = false
  }
}

// 取消支付
const cancelPayment = () => {
  clearInterval(timer)
  router.push('/orderlist')  // 修改为正确的订单列表路径
}

onMounted(() => {
  getPaymentInfo()
  // 启动倒计时
  timer = setInterval(updateTimer, 1000)
  // 获取选择的支付方式
  const selectedPayment = localStorage.getItem('selectedPayment')
  paymentMethod.value = selectedPayment
})
</script>

<template>
  <div class="payment-page">
    <div class="payment-container">
      <h2>订单支付</h2>

      <!-- 使用订单状态组件 -->
      <OrderStatus :status="paymentInfo.paymentStatus">
        <template v-if="paymentInfo.paymentStatus === 'pending'">
          <p class="timer">支付剩余时间：{{ getFormattedTimeLeft() }}</p>
        </template>
        <template v-else-if="paymentInfo.paymentStatus === 'success'">
          <p>订单支付已完成，正在跳转...</p>
        </template>
        <template v-else>
          <p>支付已超时，请重新下单</p>
        </template>
      </OrderStatus>

      <!-- 订单信息 -->
      <section class="order-info">
        <div class="info-item">
          <span>订单编号：</span>
          <span>{{ paymentInfo.orderNo }}</span>
        </div>
        <div class="info-item">
          <span>支付方式：</span>
          <span>{{ paymentInfo.paymentMethod?.name || '支付宝' }}</span>
        </div>
        <div class="info-item amount">
          <span>支付金额：</span>
          <span class="price">{{ formatCurrency(paymentInfo.totalAmount) }}</span>
        </div>
      </section>

      <!-- 错误提示 -->
      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <!-- 按钮区域 -->
      <div class="button-group">
        <button v-if="paymentInfo.paymentStatus === 'pending'" class="cancel-btn" @click="cancelPayment">
          取消支付
        </button>
        <!-- 支付宝沙箱支付按钮 -->
        <button v-if="paymentInfo.paymentStatus === 'pending'" class="alipay-btn" @click="handleAlipayPayment"
          :disabled="loading">
          {{ loading ? '处理中...' : '支付宝支付' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.payment-page {
  min-height: 100vh;
  padding: 20px;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.payment-container {
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  padding: 40px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease;
}

.payment-container:hover {
  transform: translateY(-2px);
}

h2 {
  text-align: center;
  margin-bottom: 40px;
  color: #333;
  font-size: 28px;
  font-weight: 600;
}

/* 支付状态样式 - 现在由OrderStatus组件提供 */

.timer {
  color: #f56c6c;
  font-size: 18px;
  margin-top: 15px;
  font-weight: 500;
}

/* 订单信息样式 */
.order-info {
  background: #f8f9fa;
  padding: 30px;
  border-radius: 12px;
  margin-bottom: 40px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  font-size: 16px;
  color: #606266;
}

.info-item.amount {
  margin-top: 25px;
  padding-top: 25px;
  border-top: 1px solid #e4e7ed;
}

.price {
  color: #f56c6c;
  font-size: 24px;
  font-weight: 600;
}

/* 错误提示 */
.error-message {
  text-align: center;
  color: #f56c6c;
  margin: 20px 0;
  padding: 10px;
  background-color: #fff2f0;
  border-radius: 4px;
  border: 1px solid #ffccc7;
}

/* 按钮样式 */
.button-group {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 30px;
}

.cancel-btn,
.alipay-btn {
  padding: 14px 36px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 160px;
}

.cancel-btn {
  background: white;
  border: 1px solid #dcdfe6;
  color: #606266;
}

.cancel-btn:hover {
  border-color: #409eff;
  color: #409eff;
  background: #ecf5ff;
}

.alipay-btn {
  background: #1677FF;
  border: none;
  color: white;
}

.alipay-btn:hover {
  background: #4096ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(22, 119, 255, 0.2);
}

.alipay-btn:disabled {
  background: #a0cfff;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* 动画 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .payment-container {
    padding: 20px;
    margin: 10px;
  }

  .button-group {
    flex-direction: column;
    gap: 16px;
  }

  .cancel-btn,
  .alipay-btn {
    width: 100%;
  }

  h2 {
    font-size: 24px;
    margin-bottom: 30px;
  }
}
</style>