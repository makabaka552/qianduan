<template>
  <BasicLayout>
    <div class="container">


      <div class="card-container">
        <div class="action-bar">
          <el-form :inline="true" class="demo-form-inline">
            <el-form-item label="用户名">
              <el-input v-model="searchForm.username" placeholder="请输入用户名"></el-input>
            </el-form-item>
            <el-form-item label="电话号码">
              <el-input v-model="searchForm.phone" placeholder="请输入电话号码"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchUsers">查找</el-button>
              <el-button @click="resetSearch">重置</el-button>
            </el-form-item>
          </el-form>

          <div class="button-group">
            <el-button type="success" @click="openAddDialog">添加用户</el-button>
          </div>
        </div>

        <el-table :data="userList" border v-loading="loading" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80"></el-table-column>
          <el-table-column prop="username" label="用户名"></el-table-column>
          <el-table-column prop="phone" label="电话"></el-table-column>
          <el-table-column prop="role" label="角色">
            <template #default="scope">
              <el-tag :type="scope.row.role === 'admin' ? 'danger' : 'success'">
                {{ scope.row.role === 'admin' ? '管理员' : '普通用户' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间"></el-table-column>
          <el-table-column label="操作" width="250">
            <template #default="scope">
              <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
              <el-button size="small" type="warning" @click="handleResetPassword(scope.row.id)">重置密码</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination v-model:current-page="pagination.currentPage" v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 30, 50]" layout="total, sizes, prev, pager, next, jumper" :total="pagination.total"
            @size-change="handleSizeChange" @current-change="handleCurrentChange" />
        </div>
      </div>

      <!-- 用户表单对话框 -->
      <el-dialog v-model="dialogVisible" :title="dialogType === 'add' ? '添加用户' : '编辑用户'" width="500px">
        <el-form :model="userForm" :rules="userFormRules" ref="userFormRef" label-width="100px">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="userForm.username" placeholder="请输入用户名"></el-input>
          </el-form-item>
          <el-form-item label="电话" prop="phone">
            <el-input v-model="userForm.phone" placeholder="请输入电话号码"></el-input>
          </el-form-item>
          <el-form-item label="角色" prop="role">
            <el-select v-model="userForm.role" placeholder="请选择角色" style="width: 100%">
              <el-option label="管理员" value="admin"></el-option>
              <el-option label="普通用户" value="user"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item v-if="dialogType === 'add'" label="密码" prop="password">
            <el-input v-model="userForm.password" type="password" placeholder="请输入密码"></el-input>
          </el-form-item>
          <el-form-item v-if="dialogType === 'add'" label="验证码" prop="captcha">
            <CaptchaVerifier ref="captchaRef" v-model="userForm.captcha" :error="captchaError"
              @error="handleCaptchaError" />
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitUserForm">确定</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </BasicLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import BasicLayout from "../../components/Layout/BasicLayout.vue";
import { userApi } from "../../api/user";
import CaptchaVerifier from "../../components/CaptchaVerifier.vue";

// 用户列表数据
const userList = ref([]);
const loading = ref(false);

// 搜索表单
const searchForm = reactive({
  username: "",
  phone: "",
});

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0,
});

// 对话框相关
const dialogVisible = ref(false);
const dialogType = ref("add"); // add或edit
const userFormRef = ref(null);
const captchaRef = ref(null);
const userForm = reactive({
  id: "",
  username: "",
  phone: "",
  role: "",
  password: "",
  captcha: "",
});
const captchaError = ref("");

// 表单验证规则
const userFormRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    { min: 3, max: 20, message: "长度在 3 到 20 个字符", trigger: "blur" },
  ],
  phone: [
    { required: true, message: "请输入手机号", trigger: "blur" },
    { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号", trigger: "blur" },
  ],
  role: [{ required: true, message: "请选择角色", trigger: "change" }],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, max: 20, message: "长度在 6 到 20 个字符", trigger: "blur" },
  ],
  captcha: [
    { required: true, message: "请输入验证码", trigger: "blur" },
  ],
};

// 初始化获取用户列表
onMounted(() => {
  fetchUserList();
});

// 获取用户列表
const fetchUserList = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      ...searchForm,
    };
    const result = await userApi.getUserList(params);
    userList.value = result.rows || [];
    pagination.total = result.total || 0;
  } catch (error) {
    console.error("获取用户列表失败:", error);
    ElMessage.error("获取用户列表失败");
  } finally {
    loading.value = false;
  }
};

// 搜索用户
const searchUsers = () => {
  pagination.currentPage = 1;
  fetchUserList();
};

// 重置搜索
const resetSearch = () => {
  searchForm.username = "";
  searchForm.phone = "";
  pagination.currentPage = 1;
  fetchUserList();
};

// 处理验证码错误
const handleCaptchaError = (error) => {
  captchaError.value = error;
};

// 打开添加用户对话框
const openAddDialog = () => {
  dialogType.value = "add";
  resetUserForm();
  dialogVisible.value = true;
  // 重置验证码
  if (captchaRef.value) {
    setTimeout(() => {
      captchaRef.value.refreshCaptcha();
    }, 100);
  }
};

// 打开编辑用户对话框
const handleEdit = (row) => {
  dialogType.value = "edit";
  resetUserForm();
  Object.assign(userForm, row);
  dialogVisible.value = true;
};

// 重置用户表单
const resetUserForm = () => {
  userForm.id = "";
  userForm.username = "";
  userForm.phone = "";
  userForm.role = "user"; // 默认为普通用户
  userForm.password = "";
  userForm.captcha = "";
  captchaError.value = "";
};

// 提交用户表单
const submitUserForm = async () => {
  if (!userFormRef.value) return;

  try {
    await userFormRef.value.validate();

    // 验证验证码
    if (dialogType.value === 'add' && captchaRef.value) {
      const isValid = await captchaRef.value.verifyCaptcha();
      if (!isValid) return;
    }

    const formData = { ...userForm };

    if (dialogType.value === "add") {
      await userApi.createUser(formData);
      ElMessage.success("添加用户成功");
    } else {
      const { id, ...updateData } = formData;
      await userApi.updateUser(id, updateData);
      ElMessage.success("更新用户成功");
    }

    dialogVisible.value = false;
    fetchUserList();
  } catch (error) {
    console.error("表单验证失败:", error);
  }
};

// 删除用户
const handleDelete = (id) => {
  ElMessageBox.confirm("确定要删除该用户吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      try {
        await userApi.deleteUser(id);
        ElMessage.success("删除用户成功");
        fetchUserList();
      } catch (error) {
        console.error("删除用户失败:", error);
        ElMessage.error("删除用户失败");
      }
    })
    .catch(() => { });
};

// 重置密码
const handleResetPassword = (id) => {
  ElMessageBox.confirm("确定要重置该用户的密码吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      try {
        await userApi.resetUserPassword(id);
        ElMessage.success("重置密码成功，新密码已发送至用户邮箱");
      } catch (error) {
        console.error("重置密码失败:", error);
        ElMessage.error("重置密码失败");
      }
    })
    .catch(() => { });
};

// 分页大小变化
const handleSizeChange = (val) => {
  pagination.pageSize = val;
  fetchUserList();
};

// 页码变化
const handleCurrentChange = (val) => {
  pagination.currentPage = val;
  fetchUserList();
};
</script>

<style scoped>
/* 使用了全局样式，这里只需要添加特定于该组件的样式 */
.el-tag {
  margin-right: 5px;
}
</style>