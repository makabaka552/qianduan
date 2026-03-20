<script setup>
import { ref, reactive, onMounted } from "vue";
import { useRouter } from "vue-router";
import { authApi } from "../../api/auth";
import Captcha from "../../components/Captcha.vue";

// 初始化路由实例
const router = useRouter();

// 登录表单数据
const loginForm = reactive({
  username: "admin", // 默认用户名
  password: "123456", // 默认密码
  rememberMe: false, // 记住我选项
  captcha: "", // 验证码
});

// 验证码组件引用
const captchaRef = ref(null);

// 登录错误信息
const loginError = ref("");
const captchaError = ref("");
const loading = ref(false);

// 处理登录
const handleLogin = async () => {
  // 表单验证
  if (!loginForm.username) {
    loginError.value = "请输入用户名";
    return;
  }
  if (!loginForm.password) {
    loginError.value = "请输入密码";
    return;
  }
  if (!loginForm.captcha) {
    captchaError.value = "请输入验证码";
    return;
  }

  try {
    loading.value = true;
    loginError.value = ""; // 清除之前的错误信息
    captchaError.value = ""; // 清除验证码错误信息

    // 调用登录API，添加验证码参数
    const response = await authApi.adminlogin({
      username: loginForm.username,
      password: loginForm.password,
      captcha: loginForm.captcha
    });

    // 登录成功处理
    if (response.data.code === 200 && response.data.data) {
      // 保存token
      localStorage.setItem('token', response.data.data);

      // 如果勾选了记住我
      if (loginForm.rememberMe) {
        localStorage.setItem('rememberedUsername', loginForm.username);
      } else {
        localStorage.removeItem('rememberedUsername');
      }

      // 跳转到用户管理页面
      router.push("/user");
    } else {
      // 处理不同类型的错误
      const errorMsg = response.data.message || "登录失败";

      // 如果是验证码错误
      if (errorMsg.includes("验证码")) {
        captchaError.value = errorMsg;
        loginForm.captcha = ""; // 清空验证码输入
        captchaRef.value.refreshCaptcha(); // 刷新验证码
      } else {
        loginError.value = errorMsg;
        captchaRef.value.refreshCaptcha(); // 刷新验证码
      }
    }
  } catch (error) {
    console.error("登录失败:", error);
    loginError.value = "登录失败，请检查用户名和密码";
    captchaRef.value.refreshCaptcha(); // 刷新验证码
  } finally {
    loading.value = false;
  }
};

// 验证码刷新处理
const handleCaptchaRefresh = () => {
  loginForm.captcha = ""; // 清空验证码输入
  captchaError.value = ""; // 清空验证码错误信息
};

// 页面加载时检查是否有记住的用户名
const rememberedUsername = localStorage.getItem('rememberedUsername');
if (rememberedUsername) {
  loginForm.username = rememberedUsername;
  loginForm.rememberMe = true;
}
</script>

<template>
  <!-- 登录页面容器 -->
  <div class="login-container">
    <div class="login-box">
      <h2>管理员登录</h2>
      <!-- 错误提示信息 -->
      <p v-if="loginError" class="error-message">{{ loginError }}</p>

      <!-- 登录表单 -->
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <input v-model="loginForm.username" type="text" placeholder="管理员名" autocomplete="username" />
        </div>
        <div class="form-group">
          <input v-model="loginForm.password" type="password" placeholder="密码" autocomplete="current-password" />
        </div>
        <!-- 使用验证码组件 -->
        <div class="form-group">
          <Captcha ref="captchaRef" v-model="loginForm.captcha" :error="captchaError" @refresh="handleCaptchaRefresh" />
        </div>
        <div class="form-actions">
          <label class="remember-me">
            <input type="checkbox" v-model="loginForm.rememberMe" /> 记住我
          </label>
        </div>
        <button type="submit" class="login-button" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
/* 登录页面容器样式 */
.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f5f5;
}

/* 登录框样式 */
.login-box {
  width: 400px;
  padding: 40px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

/* 标题样式 */
.login-box h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

/* 错误信息样式 */
.error-message {
  color: #f56c6c;
  text-align: center;
  margin-bottom: 15px;
}

/* 登录表单样式 */
.login-form {
  margin-top: 20px;
}

/* 表单项组样式 */
.form-group {
  margin-bottom: 20px;
}

/* 输入框样式 */
.form-group input[type="text"],
.form-group input[type="password"] {
  width: 100%;
  padding: 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  transition: all 0.3s;
}

/* 输入框焦点样式 */
.form-group input:focus {
  border-color: #409eff;
  outline: none;
}

/* 表单操作区样式 */
.form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

/* 记住我选项样式 */
.remember-me {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #606266;
  font-size: 14px;
}

/* 登录按钮样式 */
.login-button {
  width: 100%;
  padding: 12px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

/* 登录按钮悬停样式 */
.login-button:hover {
  background-color: #66b1ff;
}

/* 登录按钮禁用样式 */
.login-button:disabled {
  background-color: #a0cfff;
  cursor: not-allowed;
}
</style>
