<template>
  <BasicLayout>
    <div class="container">
      <!-- 订单统计卡片 -->
      <div class="stats-container">
        <el-row :gutter="20">
          <el-col :xs="12" :sm="8" :md="6" :lg="4" v-for="(item, index) in statsCards" :key="index">
            <el-card shadow="hover" :body-style="{ padding: '20px' }">
              <div class="stat-card">
                <div class="stat-value">{{ item.value }}</div>
                <div class="stat-title">{{ item.title }}</div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <div class="card-container">
        <div class="action-bar">
          <el-form :inline="true" class="demo-form-inline">
            <el-form-item label="订单号">
              <el-input v-model="searchForm.orderNo" placeholder="请输入订单号" clearable style="width: 200px;"></el-input>
            </el-form-item>
            <el-form-item label="用户名">
              <el-input v-model="searchForm.username" placeholder="请输入用户名" clearable style="width: 200px;"></el-input>
            </el-form-item>
            <el-form-item label="订单状态">
              <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 180px;">
                <el-option v-for="(label, value) in statusOptions" :key="value" :label="label"
                  :value="value"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="下单时间">
              <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始日期"
                end-placeholder="结束日期" value-format="YYYY-MM-DD" @change="handleDateChange"
                style="width: 380px;"></el-date-picker>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchOrders">查找</el-button>
              <el-button @click="resetSearch">重置</el-button>
            </el-form-item>
          </el-form>

          <div class="button-group">
            <el-button type="success" @click="exportOrderData">导出订单</el-button>
          </div>
        </div>

        <el-table :data="orderList" border v-loading="loading" style="width: 100%">
          <el-table-column prop="id" label="ID" width="60"></el-table-column>
          <el-table-column prop="orderNo" label="订单号" min-width="180"></el-table-column>
          <el-table-column prop="user.username" label="用户名" min-width="120"></el-table-column>
          <el-table-column label="订单金额" width="120">
            <template #default="scope">
              <span class="price">¥{{ scope.row.totalAmount }}</span>
            </template>
          </el-table-column>
          <el-table-column label="支付方式" min-width="120">
            <template #default="scope">
              {{ getPaymentMethodText(scope.row.paymentMethod) }}
            </template>
          </el-table-column>
          <el-table-column label="订单状态" width="100">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdTime" label="下单时间" min-width="160"></el-table-column>
          <el-table-column label="操作" width="260">
            <template #default="scope">
              <el-button size="small" @click="handleDetail(scope.row)">详情</el-button>
              <el-button v-if="scope.row.status === 'PAID' || scope.row.status === 'PENDING_SHIPMENT'" size="small"
                type="success" @click="handleShipping(scope.row)">发货</el-button>
              <el-button v-if="['UNPAID', 'PAID', 'PENDING_SHIPMENT'].includes(scope.row.status)" size="small"
                type="danger" @click="handleCancel(scope.row)">取消</el-button>
              <el-button size="small" type="info" @click="handleRemark(scope.row)">备注</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination v-model:current-page="pagination.currentPage" v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 30, 50]" layout="total, sizes, prev, pager, next, jumper" :total="pagination.total"
            @size-change="handleSizeChange" @current-change="handleCurrentChange" />
        </div>
      </div>

      <!-- 订单详情对话框 -->
      <el-dialog v-model="detailDialogVisible" title="订单详情" width="800px">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单编号">{{ currentOrder.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="下单时间">{{ currentOrder.createdTime }}</el-descriptions-item>
          <el-descriptions-item label="用户名">{{ currentOrder.user.username }}</el-descriptions-item>
          <el-descriptions-item label="订单状态">
            <el-tag :type="getStatusType(currentOrder.status)">
              {{ getStatusText(currentOrder.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="支付方式">
            {{ getPaymentMethodText(currentOrder.paymentMethod) }}
          </el-descriptions-item>
          <el-descriptions-item label="支付时间">{{ currentOrder.paymentTime || '-' }}</el-descriptions-item>
          <el-descriptions-item label="收货地址" :span="2">{{ currentOrder.receiverAddress }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentOrder.user.phone }}</el-descriptions-item>
          <el-descriptions-item label="订单备注">{{ currentOrder.remark || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div class="order-amount" style="margin: 20px 0;">
          <div class="amount-item">
            <span>商品总额：</span>
            <span class="price">¥{{ currentOrder.totalPrice ? (currentOrder.totalPrice - (currentOrder.shippingFee ||
              0)).toFixed(2) : '0.00' }}</span>
          </div>
          <div class="amount-item">
            <span>运费：</span>
            <span>¥{{ currentOrder.shippingFee ? currentOrder.shippingFee.toFixed(2) : '0.00' }}</span>
          </div>
          <div class="amount-item total">
            <span>订单总额：</span>
            <span class="price">¥{{ currentOrder.totalPrice ? currentOrder.totalPrice.toFixed(2) : '0.00' }}</span>
          </div>
        </div>

        <div class="order-items">
          <h3>订单商品</h3>
          <el-table :data="currentOrder.items || []" border style="width: 100%">
            <el-table-column label="商品图片" width="80">
              <template #default="scope">
                <el-image
                  style="width: 50px; height: 50px; border-radius: 4px; overflow: hidden; border: 1px solid #ebeef5;"
                  :src="scope.row.imageUrl" fit="cover">
                </el-image>
              </template>
            </el-table-column>
            <el-table-column prop="productName" label="商品名称" show-overflow-tooltip></el-table-column>
            <el-table-column prop="price" label="单价">
              <template #default="scope">
                ¥{{ scope.row.price.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="80"></el-table-column>
            <el-table-column label="小计">
              <template #default="scope">
                ¥{{ (scope.row.price * scope.row.quantity).toFixed(2) }}
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="order-timeline" style="margin-top: 20px;">
          <h3>订单进度</h3>
          <el-timeline>
            <el-timeline-item :timestamp="currentOrder.createTime" placement="top" type="primary">
              订单创建
            </el-timeline-item>
            <el-timeline-item v-if="currentOrder.payTime" :timestamp="currentOrder.payTime" placement="top"
              type="success">
              支付完成
            </el-timeline-item>
            <el-timeline-item v-if="currentOrder.shipTime" :timestamp="currentOrder.shipTime" placement="top"
              type="warning">
              商品发货
            </el-timeline-item>
            <el-timeline-item v-if="currentOrder.deliveryTime" :timestamp="currentOrder.deliveryTime" placement="top"
              type="success">
              订单完成
            </el-timeline-item>
          </el-timeline>
        </div>
      </el-dialog>

      <!-- 发货对话框 -->
      <el-dialog v-model="shipDialogVisible" title="订单发货" width="500px">
        <el-form :model="shipForm" ref="shipFormRef" label-width="100px">
          <el-form-item label="订单号">
            <el-input v-model="shipForm.orderNo" disabled></el-input>
          </el-form-item>
          <el-form-item label="发货确认">
            <span>确认后该订单将被标记为已发货状态</span>
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="shipDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitShipForm">确认发货</el-button>
          </div>
        </template>
      </el-dialog>

      <!-- 备注对话框 -->
      <el-dialog v-model="remarkDialogVisible" title="订单备注" width="500px">
        <el-form>
          <el-form-item label="订单号">
            <span>{{ currentOrder.orderNo }}</span>
          </el-form-item>
          <el-form-item label="备注内容">
            <el-input type="textarea" v-model="remarkForm.remark" :rows="4" placeholder="请输入备注内容"></el-input>
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="remarkDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitRemark">确定</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </BasicLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import BasicLayout from "../../components/Layout/BasicLayout.vue";
import { orderApi } from "../../api/order";

// 订单列表数据
const orderList = ref([]);
const loading = ref(false);
const dateRange = ref([]);

// 搜索表单
const searchForm = reactive({
  orderNo: "",
  username: "",
  status: "",
  startDate: "",
  endDate: "",
});

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0,
});

// 订单状态和支付方式映射
const statusOptions = {
  'UNPAID': '待支付',
  'PAYMENT_PROCESSING': '支付处理中',
  'PAID': '已支付',
  'PAYMENT_FAILED': '支付失败',
  'PENDING_SHIPMENT': '待发货',
  'SHIPPED': '已发货',
  'COMPLETED': '已完成',
  'CANCELLED': '已取消',
  'REFUNDED': '已退款',
  'PARTIAL_REFUNDED': '部分退款',
  'REVIEWED': '已评价'
};

const paymentMethodMap = {
  'WECHAT': '微信支付',
  'ALIPAY': '支付宝',
  '1': '支付宝',
  '2': '微信支付'
};

// 订单统计卡片数据
const orderStats = ref({
  total: 0,
  totalAmount: 0,
  statusCounts: {}
});

const statsCards = computed(() => [
  { title: '订单总数', value: orderStats.value.total || 0 },
  { title: '订单总额', value: `¥${orderStats.value.totalAmount || 0}` },
  { title: '待支付', value: orderStats.value.statusCounts?.UNPAID || 0 },
  { title: '已支付', value: orderStats.value.statusCounts?.PAID || 0 },
  { title: '已发货', value: orderStats.value.statusCounts?.SHIPPED || 0 },
  { title: '已完成', value: orderStats.value.statusCounts?.COMPLETED || 0 }
]);

// 获取状态文本
const getStatusText = (status) => {
  return statusOptions[status] || status;
};

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    'UNPAID': 'info',
    'PAYMENT_PROCESSING': 'primary',
    'PAID': 'primary',
    'PAYMENT_FAILED': 'danger',
    'PENDING_SHIPMENT': 'warning',
    'SHIPPED': 'warning',
    'COMPLETED': 'success',
    'CANCELLED': 'danger',
    'REFUNDED': 'info',
    'PARTIAL_REFUNDED': 'info',
    'REVIEWED': 'success'
  };
  return statusMap[status] || '';
};

// 获取支付方式文本
const getPaymentMethodText = (method) => {
  return paymentMethodMap[method] || method;
};

// 处理日期范围变化
const handleDateChange = (val) => {
  if (val) {
    searchForm.startDate = val[0];
    searchForm.endDate = val[1];
  } else {
    searchForm.startDate = '';
    searchForm.endDate = '';
  }
};

// 初始化
onMounted(() => {
  fetchOrderStats();
  fetchOrderList();
});

// 获取订单统计数据
const fetchOrderStats = async () => {
  try {
    const result = await orderApi.getOrderStats();
    orderStats.value = result || {
      total: 0,
      totalAmount: 0,
      statusCounts: {}
    };
  } catch (error) {
    console.error("获取订单统计失败:", error);
  }
};

// 获取订单列表
const fetchOrderList = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      ...searchForm,
    };
    const result = await orderApi.getOrderList(params);
    orderList.value = result.rows || [];
    pagination.total = result.total || 0;
  } catch (error) {
    console.error("获取订单列表失败:", error);
    ElMessage.error("获取订单列表失败");
  } finally {
    loading.value = false;
  }
};

// 搜索订单
const searchOrders = () => {
  pagination.currentPage = 1;
  fetchOrderList();
};

// 重置搜索
const resetSearch = () => {
  searchForm.orderNo = "";
  searchForm.username = "";
  searchForm.status = "";
  searchForm.startDate = "";
  searchForm.endDate = "";
  dateRange.value = [];
  pagination.currentPage = 1;
  fetchOrderList();
};

// 查看订单详情
const handleDetail = (row) => {
  currentOrder.value = row;
  detailDialogVisible.value = true;
};

// 导出订单数据
const exportOrderData = () => {
  ElMessage.success('订单数据导出成功');
};

// 分页大小变化
const handleSizeChange = (val) => {
  pagination.pageSize = val;
  fetchOrderList();
};

// 页码变化
const handleCurrentChange = (val) => {
  pagination.currentPage = val;
  fetchOrderList();
};

// 处理发货
const handleShipping = (row) => {
  currentOrder.value = row;
  shipForm.orderNo = row.orderNo;
  shipDialogVisible.value = true;
};

// 处理取消订单
const handleCancel = (row) => {
  ElMessageBox.prompt('请输入取消原因', '取消订单', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    inputPattern: /\S+/,
    inputErrorMessage: '取消原因不能为空'
  }).then(({ value }) => {
    cancelOrder(row.orderNo, value);
  }).catch(() => { });
};

// 取消订单
const cancelOrder = async (orderNo, reason) => {
  try {
    await orderApi.cancelOrder(orderNo, reason);
    ElMessage.success('订单取消成功');
    fetchOrderList();
    fetchOrderStats();
  } catch (error) {
    console.error('取消订单失败:', error);
    ElMessage.error('取消订单失败');
  }
};

// 处理备注
const handleRemark = (row) => {
  currentOrder.value = row;
  remarkForm.remark = row.remark || '';
  remarkDialogVisible.value = true;
};

// 提交备注
const submitRemark = async () => {
  if (!remarkForm.remark.trim()) {
    ElMessage.warning('备注内容不能为空');
    return;
  }

  try {
    await orderApi.addOrderRemark(currentOrder.value.orderNo, remarkForm.remark);
    ElMessage.success('备注添加成功');
    remarkDialogVisible.value = false;
    fetchOrderList();
  } catch (error) {
    console.error('添加备注失败:', error);
    ElMessage.error('添加备注失败');
  }
};

// 提交发货信息
const submitShipForm = async () => {
  try {
    loading.value = true;
    await orderApi.shipOrder(currentOrder.value.orderNo);
    ElMessage.success('订单发货成功');
    shipDialogVisible.value = false;
    fetchOrderList();
    fetchOrderStats();
  } catch (error) {
    console.error('订单发货失败:', error);
    ElMessage.error('订单发货失败');
  } finally {
    loading.value = false;
  }
};

// 当前选中的订单
const currentOrder = ref({});

// 订单详情对话框
const detailDialogVisible = ref(false);

// 发货表单对话框
const shipDialogVisible = ref(false);
const shipFormRef = ref(null);
const shipForm = reactive({
  orderNo: ''
});

// 备注对话框
const remarkDialogVisible = ref(false);
const remarkForm = reactive({
  remark: ''
});
</script>

<style scoped>
.container {
  padding: 20px;
}

.stats-container {
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: var(--primary-color);
  margin-bottom: 8px;
}

.stat-title {
  font-size: 14px;
  color: var(--text-secondary);
}

.price {
  color: #f56c6c;
  font-weight: bold;
}

.order-amount {
  background-color: #f8f8f8;
  padding: 15px;
  border-radius: 4px;
}

.amount-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.amount-item.total {
  font-size: 16px;
  font-weight: bold;
  border-top: 1px dashed #ddd;
  padding-top: 10px;
  margin-top: 10px;
}

.order-items h3,
.order-timeline h3 {
  font-size: 16px;
  margin-bottom: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.card-container {
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.button-group {
  display: flex;
  align-items: flex-end;
  margin-left: 10px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式样式 */
@media screen and (max-width: 768px) {
  .action-bar {
    flex-direction: column;
  }

  .button-group {
    margin-top: 10px;
    margin-left: 0;
  }

  .demo-form-inline {
    width: 100%;
  }

  .el-form-item {
    margin-right: 0;
    width: 100%;
  }
}

.order-detail-dialog .el-dialog__body {
  padding: 20px;
}

.order-detail-dialog .el-descriptions {
  margin-bottom: 20px;
}

/* 图片容器统一样式 */
:deep(.el-image) {
  display: block;
  object-fit: cover;
}

/* 图片加载出错时的样式 */
:deep(.el-image__error) {
  font-size: 12px;
  color: #909399;
}

/* 图片加载中的样式 */
:deep(.el-image__placeholder) {
  background: #f5f7fa;
}
</style>