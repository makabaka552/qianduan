<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import {
  login,
  phoneLogin,
  sendVerificationCode as sendCode,
  getRememberedUsername,
  saveRememberedUsername,
  clearRememberedUsername,
  getCaptchaUrl,
  refreshCaptcha,
} from "../../utils/authUtils";

// 导入认证链接组件
import AuthLink from "../../components/auth/AuthLink.vue";

// 初始化路由实例
const router = useRouter();

// 登录表单数据
const loginForm = reactive({
  username: "", // 用户名
  password: "", // 密码
  captcha: "", // 图形验证码
  loginType: "password", // 登录方式：密码登录、手机号登录
  rememberMe: false, // 记住我选项
});

// 手机号登录相关数据
const phoneForm = reactive({
  phoneNumber: "",
  verificationCode: "",
  captcha: "", // 图形验证码
  countdown: 0, // 验证码倒计时
});

// 登录错误信息
const loginError = ref("");

// 验证码相关状态
const captchaUrl = ref("");
const captchaLoading = ref(true);
const captchaError = ref(false);

// 验证码按钮状态
const codeButtonText = computed(() => {
  return phoneForm.countdown > 0
    ? `${phoneForm.countdown}秒后重新获取`
    : "获取验证码";
});

// 验证码按钮禁用状态
const codeButtonDisabled = computed(() => {
  return (
    phoneForm.countdown > 0 ||
    !phoneForm.phoneNumber ||
    phoneForm.phoneNumber.length !== 11 ||
    !phoneForm.captcha // 必须输入图形验证码
  );
});

// 刷新图形验证码
const handleRefreshCaptcha = () => {
  captchaLoading.value = true;
  captchaError.value = false;

  // 直接使用完整的URL，绕过API
  const timestamp = new Date().getTime();
  captchaUrl.value = `http://localhost:8079/auth/captcha?t=${timestamp}`;
};

// 处理图片加载完成
const handleImageLoad = () => {
  captchaLoading.value = false;
  captchaError.value = false;
};

// 处理图片加载错误
const handleImageError = () => {
  captchaLoading.value = false;
  captchaError.value = true;
  // 不再自动重试，而是显示错误状态，让用户手动点击刷新
};

// 组件挂载时获取验证码
onMounted(() => {
  handleRefreshCaptcha();
});

// 处理密码登录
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
    loginError.value = "请输入验证码";
    return;
  }

  try {
    loginError.value = ""; // 清除之前的错误信息

    // 使用authUtils中的login函数
    const response = await login(
      {
        username: loginForm.username,
        password: loginForm.password,
        captcha: loginForm.captcha,
      },
      loginForm.rememberMe
    );
    // 确保 response 和 response.data 都存在
    if (response.data.data) {
      const jwtToken = response.data.data; // 从 data 对象中提取 token
      localStorage.setItem('token', jwtToken); // 将 JWT 存储到本地存储
      router.push("/home");
    } else {
      // 处理响应格式不正确的情况
    }

  } catch (error) {
    loginError.value = error.response?.data?.message || "登录失败，请稍后重试";
    // 登录失败时刷新验证码
    handleRefreshCaptcha();
  }
};

// 处理手机号登录
const handlePhoneLogin = async () => {
  // 表单验证
  if (!phoneForm.phoneNumber) {
    loginError.value = "请输入手机号";
    return;
  }
  if (!/^1\d{10}$/.test(phoneForm.phoneNumber)) {
    loginError.value = "请输入正确的手机号";
    return;
  }
  if (!phoneForm.verificationCode) {
    loginError.value = "请输入验证码";
    return;
  }
  if (!phoneForm.captcha) {
    loginError.value = "请输入图形验证码";
    return;
  }

  try {
    loginError.value = ""; // 清除之前的错误信息

    // 使用authUtils中的phoneLogin函数
    await phoneLogin({
      phoneNumber: phoneForm.phoneNumber,
      verificationCode: phoneForm.verificationCode,
      captcha: phoneForm.captcha,
    });

    // 跳转到首页
    router.push("/");
  } catch (error) {
    loginError.value = error.response?.data?.message || "手机号登录失败";
    // 登录失败时刷新验证码
    handleRefreshCaptcha();
  }
};

// 发送验证码
const handleSendVerificationCode = async () => {
  // 表单验证
  if (!phoneForm.phoneNumber) {
    loginError.value = "请输入手机号";
    return;
  }
  if (!/^1\d{10}$/.test(phoneForm.phoneNumber)) {
    loginError.value = "请输入正确的手机号";
    return;
  }
  if (!phoneForm.captcha) {
    loginError.value = "请输入图形验证码";
    return;
  }

  try {
    loginError.value = ""; // 清除之前的错误信息

    // 使用authUtils中的sendVerificationCode函数
    await sendCode(phoneForm.phoneNumber);

    // 开始倒计时
    phoneForm.countdown = 60;
    const timer = setInterval(() => {
      phoneForm.countdown--;
      if (phoneForm.countdown <= 0) {
        clearInterval(timer);
      }
    }, 1000);
  } catch (error) {
    loginError.value = error.response?.data?.message || "验证码发送失败";
    // 发送失败时刷新验证码
    handleRefreshCaptcha();
  }
};

// 处理第三方登录
const handleThirdPartyLogin = (platform) => {
  // 这里可以根据不同平台跳转到相应的第三方登录页面
};

// 页面加载时检查是否有记住的用户名
if (getRememberedUsername()) {
  loginForm.username = getRememberedUsername();
  loginForm.rememberMe = true;
}
</script>

<template>
  <!-- 登录页面容器 -->
  <div class="login-container">
    <div class="login-box">
      <h2>用户登录</h2>

      <!-- 登录方式切换按钮组 -->
      <div class="login-type-switch">
        <button :class="[
          'switch-btn',
          loginForm.loginType === 'password' ? 'active' : '',
        ]" @click="loginForm.loginType = 'password'">
          密码登录
        </button>
        <button :class="[
          'switch-btn',
          loginForm.loginType === 'phone' ? 'active' : '',
        ]" @click="loginForm.loginType = 'phone'">
          手机号登录
        </button>
      </div>

      <!-- 错误提示信息 -->
      <p v-if="loginError" class="error-message">{{ loginError }}</p>

      <!-- 密码登录表单 -->
      <form v-if="loginForm.loginType === 'password'" @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <input v-model="loginForm.username" type="text" placeholder="用户名/手机号/邮箱" autocomplete="username" />
        </div>
        <div class="form-group">
          <input v-model="loginForm.password" type="password" placeholder="密码" autocomplete="current-password" />
        </div>
        <!-- 图形验证码 -->
        <div class="form-group verification-code">
          <input v-model="loginForm.captcha" type="text" placeholder="请输入验证码" maxlength="4" />
          <div class="captcha-img-container" @click="handleRefreshCaptcha">
            <template v-if="!captchaError">
              <img :src="captchaUrl" alt="验证码" class="captcha-img" @load="handleImageLoad" @error="handleImageError" />
              <div v-if="captchaLoading" class="captcha-loading">加载中...</div>
            </template>
            <div v-else class="captcha-error">加载失败<br>点击刷新</div>
          </div>
        </div>
        <div class="form-actions">
          <label class="remember-me">
            <input type="checkbox" v-model="loginForm.rememberMe" /> 记住我
          </label>
          <router-link to="/forgot-password" class="forgot-password">忘记密码？</router-link>
        </div>
        <button type="submit" class="login-button">登录</button>
      </form>

      <!-- 手机号登录表单 -->
      <form v-if="loginForm.loginType === 'phone'" @submit.prevent="handlePhoneLogin" class="login-form">
        <div class="form-group">
          <input v-model="phoneForm.phoneNumber" type="tel" placeholder="请输入手机号" maxlength="11" autocomplete="tel" />
        </div>
        <!-- 图形验证码 -->
        <div class="form-group verification-code">
          <input v-model="phoneForm.captcha" type="text" placeholder="请输入图形验证码" maxlength="4" />
          <div class="captcha-img-container" @click="handleRefreshCaptcha">
            <template v-if="!captchaError">
              <img :src="captchaUrl" alt="验证码" class="captcha-img" @load="handleImageLoad" @error="handleImageError" />
              <div v-if="captchaLoading" class="captcha-loading">加载中...</div>
            </template>
            <div v-else class="captcha-error">加载失败<br>点击刷新</div>
          </div>
        </div>
        <div class="form-group verification-code">
          <input v-model="phoneForm.verificationCode" type="text" placeholder="验证码" maxlength="6" />
          <button type="button" @click="handleSendVerificationCode" class="send-code-btn"
            :disabled="codeButtonDisabled">
            {{ codeButtonText }}
          </button>
        </div>
        <button type="submit" class="login-button">登录</button>
      </form>

      <!-- 第三方登录选项 -->
      <div class="third-party-login">
        <p>其他登录方式</p>
        <div class="third-party-buttons">
          <button @click="handleThirdPartyLogin('wechat')" class="third-party-btn wechat">
            <i class="iconfont">微信</i>
          </button>
          <button @click="handleThirdPartyLogin('alipay')" class="third-party-btn alipay">
            <i class="iconfont">支付宝</i>
          </button>
          <button @click="handleThirdPartyLogin('apple')" class="third-party-btn apple">
            <i class="iconfont">Apple</i>
          </button>
        </div>
      </div>

      <!-- 注册链接 -->
      <AuthLink text="还没有账号？" linkText="立即注册" to="/register" />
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

/* 登录方式切换按钮组样式 */
.login-type-switch {
  display: flex;
  margin-bottom: 20px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #dcdfe6;
}

/* 切换按钮样式 */
.switch-btn {
  flex: 1;
  padding: 10px;
  border: none;
  background: white;
  cursor: pointer;
  transition: all 0.3s;
  color: #606266;
  /* 添加默认文字颜色 */
}

/* 激活状态的切换按钮样式 */
.switch-btn.active {
  background: #409eff;
  color: white;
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
.form-group input {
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

/* 验证码区域样式 */
.verification-code {
  display: flex;
  gap: 10px;
}

/* 验证码输入框样式 */
.verification-code input {
  flex: 1;
}

/* 发送验证码按钮样式 */
.send-code-btn {
  padding: 0 15px;
  background: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  white-space: nowrap;
}

/* 验证码图片容器样式 */
.captcha-img-container {
  width: 120px;
  height: 40px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  position: relative;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 验证码图片样式 */
.captcha-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 验证码加载状态 */
.captcha-loading {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  color: #909399;
}

/* 验证码错误状态 */
.captcha-error {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #f56c6c;
  text-align: center;
  line-height: 1.2;
  background-color: #fef0f0;
}

/* 验证码图片容器悬停效果 */
.captcha-img-container:hover {
  border-color: #409eff;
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
}

/* 忘记密码链接样式 */
.forgot-password {
  color: #409eff;
  text-decoration: none;
}

/* 登录按钮样式 */
.login-button {
  width: 100%;
  padding: 12px;
  background: #409eff;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  transition: background 0.3s;
}

/* 登录按钮悬停样式 */
.login-button:hover {
  background: #66b1ff;
}

/* 错误信息样式 */
.error-message {
  color: #f56c6c;
  text-align: center;
  margin-top: 10px;
}

/* 第三方登录区域样式 */
.third-party-login {
  margin-top: 30px;
  text-align: center;
}

/* 第三方登录标题样式 */
.third-party-login p {
  color: #909399;
  margin-bottom: 15px;
}

/* 第三方登录按钮容器样式 */
.third-party-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

/* 第三方登录按钮样式 */
.third-party-btn {
  padding: 10px 20px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  color: #606266;
  /* 添加文字颜色 */
  background-color: #fff;
  /* 确保背景色 */
  background: white;
  cursor: pointer;
  transition: all 0.3s;
}

/* 第三方登录按钮悬停样式 */
.third-party-btn:hover {
  background: #f5f7fa;
}
</style>
