<template>
  <BasicLayout>
    <div class="container">
      <!-- 评论统计卡片 -->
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
            <el-form-item label="商品名称">
              <el-input v-model="searchForm.productName" placeholder="请输入商品名称" clearable
                style="width: 200px;"></el-input>
            </el-form-item>
            <el-form-item label="用户名">
              <el-input v-model="searchForm.username" placeholder="请输入用户名" clearable style="width: 200px;"></el-input>
            </el-form-item>
            <el-form-item label="评分">
              <el-select v-model="searchForm.rating" placeholder="请选择评分" clearable style="width: 180px;">
                <el-option v-for="i in 5" :key="i" :label="`${i}星`" :value="i"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="评论时间">
              <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始日期"
                end-placeholder="结束日期" value-format="YYYY-MM-DD" @change="handleDateChange"
                style="width: 380px;"></el-date-picker>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchReviews">查找</el-button>
              <el-button @click="resetSearch">重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <el-table :data="reviewList" border v-loading="loading" style="width: 100%">
          <el-table-column prop="id" label="ID" width="60"></el-table-column>
          <el-table-column label="商品信息" min-width="180">
            <template #default="scope">
              <div class="product-info">
                <el-image
                  style="width: 50px; height: 50px; border-radius: 4px; overflow: hidden; border: 1px solid #ebeef5;"
                  :src="scope.row.product.imageUrl" fit="cover">
                </el-image>
                <span>{{ scope.row.product.name }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="user.username" label="用户名" min-width="120"></el-table-column>
          <el-table-column label="评分" width="120">
            <template #default="scope">
              <el-rate v-model="scope.row.rating" disabled show-score text-color="#ff9900" />
            </template>
          </el-table-column>
          <el-table-column prop="content" label="评论内容" min-width="200" show-overflow-tooltip></el-table-column>
          <el-table-column label="评论图片" width="100">
            <template #default="scope">
              <el-image v-if="scope.row.image_url"
                style="width: 50px; height: 50px; border-radius: 4px; overflow: hidden; border: 1px solid #ebeef5;"
                :src="scope.row.image_url" fit="cover" :preview-src-list="[scope.row.image_url]">
              </el-image>
              <span v-else>无图片</span>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="评论时间" min-width="160"></el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button size="small" @click="handleDetail(scope.row)">详情</el-button>
              <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination v-model:current-page="pagination.currentPage" v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 30, 50]" layout="total, sizes, prev, pager, next, jumper" :total="pagination.total"
            @size-change="handleSizeChange" @current-change="handleCurrentChange" />
        </div>
      </div>

      <!-- 评论详情对话框 -->
      <el-dialog v-model="detailDialogVisible" title="评论详情" width="600px">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="评论ID">{{ currentReview.id }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ currentReview.product?.name }}</el-descriptions-item>
          <el-descriptions-item label="用户名">{{ currentReview.user?.username }}</el-descriptions-item>
          <el-descriptions-item label="评分">
            <el-rate v-model="currentReview.rating" disabled show-score text-color="#ff9900" />
          </el-descriptions-item>
          <el-descriptions-item label="评论内容">{{ currentReview.content }}</el-descriptions-item>
          <el-descriptions-item label="评论时间">{{ currentReview.createTime }}</el-descriptions-item>
          <el-descriptions-item label="订单编号">{{ currentReview.order?.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="评论图片" v-if="currentReview.image_url">
            <el-image
              style="width: 100px; height: 100px; border-radius: 4px; overflow: hidden; border: 1px solid #ebeef5;"
              :src="currentReview.image_url" fit="cover" :preview-src-list="[currentReview.image_url]">
            </el-image>
          </el-descriptions-item>
        </el-descriptions>
      </el-dialog>

      <!-- 删除确认对话框 -->
      <el-dialog v-model="deleteDialogVisible" title="删除评论" width="400px">
        <div>确定要删除该评论吗？此操作不可恢复。</div>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="deleteDialogVisible = false">取消</el-button>
            <el-button type="danger" @click="confirmDelete">确认删除</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </BasicLayout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import BasicLayout from '../../components/Layout/BasicLayout.vue'
import { getAllReviews, deleteReview, getReviewStats } from '../../api/review'

// 评论统计数据
const stats = ref({
  total: 0,
  avgRating: 0,
  fiveStarCount: 0,
  fourStarCount: 0,
  threeStarCount: 0,
  twoStarCount: 0,
  oneStarCount: 0
})

const statsCards = computed(() => [
  { title: '总评论数', value: stats.value.total || 0 },
  { title: '平均评分', value: stats.value.avgRating ? stats.value.avgRating.toFixed(1) : '0.0' },
  { title: '5星评价', value: stats.value.fiveStarCount || 0 },
  { title: '4星评价', value: stats.value.fourStarCount || 0 },
  { title: '3星评价', value: stats.value.threeStarCount || 0 },
  { title: '2星及以下', value: (stats.value.twoStarCount || 0) + (stats.value.oneStarCount || 0) }
])

// 搜索表单
const searchForm = ref({
  productName: '',
  username: '',
  rating: '',
  startDate: '',
  endDate: ''
})

const dateRange = ref([])

// 分页
const pagination = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 评论列表
const reviewList = ref([])
const loading = ref(false)

// 详情对话框
const detailDialogVisible = ref(false)
const currentReview = ref({})

// 删除对话框
const deleteDialogVisible = ref(false)
const reviewToDelete = ref(null)

// 初始化
onMounted(async () => {
  await fetchReviewStats()
  await fetchReviews()
})

// 获取评论统计数据
const fetchReviewStats = async () => {
  try {
    const response = await getReviewStats();
    if (response && response.data) {
      stats.value = response.data;
    } else {
      stats.value = {
        total: 0,
        avgRating: 0,
        fiveStarCount: 0,
        fourStarCount: 0,
        threeStarCount: 0,
        twoStarCount: 0,
        oneStarCount: 0
      };
    }
  } catch (error) {
    console.error('获取评论统计数据失败', error);
    stats.value = {
      total: 0,
      avgRating: 0,
      fiveStarCount: 0,
      fourStarCount: 0,
      threeStarCount: 0,
      twoStarCount: 0,
      oneStarCount: 0
    };
  }
}

// 获取评论列表
const fetchReviews = async () => {
  loading.value = true;
  try {
    const response = await getAllReviews();
    console.log(response);
    if (response ) {
      reviewList.value = Array.isArray(response) ? response : [];
      console.log("reviewList:",reviewList.value);
      pagination.value.total = reviewList.value.length;
    } else {
      reviewList.value = [];
      pagination.value.total = 0;
    }
  } catch (error) {
    console.error('获取评论列表失败', error);
    ElMessage.error('获取评论列表失败');
    reviewList.value = [];
    pagination.value.total = 0;
  } finally {
    loading.value = false;
  }
}

// 日期范围变化处理
const handleDateChange = (val) => {
  if (val) {
    searchForm.value.startDate = val[0]
    searchForm.value.endDate = val[1]
  } else {
    searchForm.value.startDate = ''
    searchForm.value.endDate = ''
  }
}

// 搜索评论
const searchReviews = () => {
  fetchReviews()
}

// 重置搜索
const resetSearch = () => {
  searchForm.value = {
    productName: '',
    username: '',
    rating: '',
    startDate: '',
    endDate: ''
  }
  dateRange.value = []
  fetchReviews()
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.value.pageSize = val
  fetchReviews()
}

const handleCurrentChange = (val) => {
  pagination.value.currentPage = val
  fetchReviews()
}

// 查看详情
const handleDetail = (row) => {
  currentReview.value = row
  detailDialogVisible.value = true
}

// 删除评论
const handleDelete = (row) => {
  reviewToDelete.value = row
  deleteDialogVisible.value = true
}

// 确认删除
const confirmDelete = async () => {
  if (!reviewToDelete.value) return;

  try {
    const response = await deleteReview(reviewToDelete.value.id);
    // 检查响应是否成功
    if (response && response.data) {
      ElMessage.success('删除评论成功');
      deleteDialogVisible.value = false;
      await fetchReviews();
      await fetchReviewStats();
    } else {
      ElMessage.error('删除评论失败：服务器返回异常');
    }
  } catch (error) {
    console.error('删除评论失败', error);
    ElMessage.error('删除评论失败');
  }
};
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
  margin-bottom: 8px;
  color: #409EFF;
}

.stat-title {
  font-size: 14px;
  color: #606266;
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

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>