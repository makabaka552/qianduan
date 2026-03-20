<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { register, getCaptchaUrl } from '../../utils/authUtils'

// 导入公共组件
import AuthLink from '../../components/auth/AuthLink.vue'

// 初始化路由实例
const router = useRouter()

// 注册表单数据，包含用户基本信息
const registerForm = reactive({
  username: '', // 用户名
  password: '', // 密码
  confirmPassword: '', // 确认密码
  captcha: '', // 图形验证码
  agreeTerms: false // 同意条款
})

// 注册错误信息
const registerError = ref('')
const formErrors = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  captcha: ''
})

// 验证码URL
const captchaUrl = ref('')
const captchaLoading = ref(true)
const captchaError = ref(false)

// 刷新图形验证码
const handleRefreshCaptcha = () => {
  // 直接使用完整的URL，绕过API
  const timestamp = new Date().getTime();
  captchaUrl.value = `http://localhost:8081/auth/captcha?t=${timestamp}`;

  console.log("注册页验证码URL:", captchaUrl.value); // 添加调试信息
}

// 处理图片加载错误
const handleImageError = () => {
  console.error("验证码图片加载失败");
  // 不再自动重试，而是显示错误状态，让用户手动点击刷新
  captchaError.value = true;
  captchaLoading.value = false;
}

// 处理图片加载完成
const handleImageLoad = () => {
  captchaLoading.value = false;
  captchaError.value = false;
};

// 组件挂载时获取验证码
onMounted(() => {
  handleRefreshCaptcha()
})

// 密码强度计算
const passwordStrength = computed(() => {
  const password = registerForm.password;
  if (!password) return 0;

  let strength = 0;
  // 长度检查
  if (password.length >= 8) strength += 1;
  // 包含数字
  if (/\d/.test(password)) strength += 1;
  // 包含小写字母
  if (/[a-z]/.test(password)) strength += 1;
  // 包含大写字母
  if (/[A-Z]/.test(password)) strength += 1;
  // 包含特殊字符
  if (/[^A-Za-z0-9]/.test(password)) strength += 1;

  return strength;
});

const passwordStrengthText = computed(() => {
  const strength = passwordStrength.value;
  if (strength === 0) return '';
  if (strength <= 2) return '弱';
  if (strength <= 4) return '中';
  return '强';
});

const passwordStrengthClass = computed(() => {
  const strength = passwordStrength.value;
  if (strength === 0) return '';
  if (strength <= 2) return 'weak';
  if (strength <= 4) return 'medium';
  return 'strong';
});

// 表单验证
const validateForm = () => {
  let isValid = true;

  // 重置错误信息
  Object.keys(formErrors).forEach(key => formErrors[key] = '');

  // 用户名验证
  if (!registerForm.username) {
    formErrors.username = '请输入用户名';
    isValid = false;
  } else if (registerForm.username.length < 3) {
    formErrors.username = '用户名至少需要3个字符';
    isValid = false;
  }

  // 密码验证
  if (!registerForm.password) {
    formErrors.password = '请输入密码';
    isValid = false;
  } else if (registerForm.password.length < 8) {
    formErrors.password = '密码至少需要8个字符';
    isValid = false;
  } else if (passwordStrength.value < 3) {
    formErrors.password = '密码强度不足，请包含数字、大小写字母和特殊字符';
    isValid = false;
  }

  // 确认密码验证
  if (!registerForm.confirmPassword) {
    formErrors.confirmPassword = '请确认密码';
    isValid = false;
  } else if (registerForm.password !== registerForm.confirmPassword) {
    formErrors.confirmPassword = '两次输入的密码不一致';
    isValid = false;
  }

  // 验证码验证
  if (!registerForm.captcha) {
    formErrors.captcha = '请输入验证码';
    isValid = false;
  }

  // 服务条款验证
  if (!registerForm.agreeTerms) {
    registerError.value = '请同意服务条款和隐私政策';
    isValid = false;
  } else {
    registerError.value = '';
  }

  return isValid;
};

// 处理注册逻辑
const handleRegister = async () => {
  // 表单验证
  if (!validateForm()) {
    return;
  }

  try {
    // 使用authUtils中的register函数
    await register({
      username: registerForm.username,
      password: registerForm.password,
      captcha: registerForm.captcha
    })
    // 注册成功后跳转到登录页
    router.push('/login')
  } catch (error) {
    registerError.value = error.response?.data?.message || '注册失败，请稍后重试'
    // 注册失败时刷新验证码
    handleRefreshCaptcha()
  }
}

// 处理第三方登录
const handleThirdPartyLogin = (platform) => {
  console.log('第三方登录：', platform)

  // 这里应该实现第三方登录的逻辑
  switch (platform) {
    case 'wechat':
      // 微信注册逻辑
      break;
    case 'qq':
      // QQ注册逻辑
      break;
    case 'weibo':
      // 微博注册逻辑
      break;
    default:
      registerError.value = '不支持的第三方平台';
  }
}
</script>

<template>
  <div class="register-container">
    <div class="register-box">
      <h2>用户注册</h2>

      <!-- 错误提示信息 -->
      <div v-if="registerError" class="error-message">
        {{ registerError }}
      </div>

      <form @submit.prevent="handleRegister" class="register-form">
        <div class="form-group">
          <input type="text" v-model="registerForm.username" placeholder="请输入用户名" autocomplete="username">
          <p v-if="formErrors.username" class="field-error">{{ formErrors.username }}</p>
        </div>

        <div class="form-group">
          <input type="password" v-model="registerForm.password" placeholder="请输入密码" autocomplete="new-password">
          <div v-if="registerForm.password" class="password-strength">
            <div class="strength-bar">
              <div class="strength-indicator" :class="passwordStrengthClass"
                :style="{ width: (passwordStrength * 20) + '%' }"></div>
            </div>
            <span class="strength-text" :class="passwordStrengthClass">{{ passwordStrengthText }}</span>
          </div>
          <p v-if="formErrors.password" class="field-error">{{ formErrors.password }}</p>
        </div>

        <div class="form-group">
          <input type="password" v-model="registerForm.confirmPassword" placeholder="请确认密码" autocomplete="new-password">
          <p v-if="formErrors.confirmPassword" class="field-error">{{ formErrors.confirmPassword }}</p>
        </div>

        <!-- 图形验证码 -->
        <div class="form-group verification-code">
          <input type="text" v-model="registerForm.captcha" placeholder="请输入验证码" maxlength="4">
          <div class="captcha-img-container" @click="handleRefreshCaptcha">
            <template v-if="!captchaError">
              <img :src="captchaUrl" alt="验证码" class="captcha-img" @load="handleImageLoad" @error="handleImageError">
              <div v-if="captchaLoading" class="captcha-loading">加载中...</div>
            </template>
            <div v-else class="captcha-error">加载失败<br>点击刷新</div>
          </div>
          <p v-if="formErrors.captcha" class="field-error">{{ formErrors.captcha }}</p>
        </div>

        <div class="form-group terms">
          <label>
            <input type="checkbox" v-model="registerForm.agreeTerms">
            我已阅读并同意 <router-link to="/terms">服务条款</router-link> 和 <router-link to="/privacy">隐私政策</router-link>
          </label>
        </div>

        <button type="submit" class="register-btn">注册</button>

        <!-- 第三方登录选项 -->
        <div class="third-party-login">
          <div class="divider">
            <span>其他登录方式</span>
          </div>
          <div class="third-party-buttons">
            <button @click="handleThirdPartyLogin('wechat')" class="third-party-btn wechat" type="button">
              <i class="iconfont">&#xe6ea;</i>
              <span>微信</span>
            </button>
            <button @click="handleThirdPartyLogin('qq')" class="third-party-btn qq" type="button">
              <i class="iconfont">&#xe66a;</i>
              <span>QQ</span>
            </button>
            <button @click="handleThirdPartyLogin('weibo')" class="third-party-btn weibo" type="button">
              <i class="iconfont">&#xe6f5;</i>
              <span>微博</span>
            </button>
          </div>
        </div>

        <!-- 使用认证链接组件 -->
        <AuthLink text="已有账号？" linkText="立即登录" to="/login" />
      </form>
    </div>
  </div>
</template>

<style scoped>
/* 注册页面容器样式 */
.register-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f5f5;
}

/* 注册框样式 */
.register-box {
  width: 400px;
  padding: 40px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

/* 标题样式 */
.register-box h2 {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
  font-size: 24px;
  font-weight: normal;
}

/* 表单组样式 */
.form-group {
  margin-bottom: 20px;
  position: relative;
}

.form-group.terms {
  display: flex;
  align-items: center;
  margin: 20px 0;
}

.form-group.terms label {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #666;
}

.form-group.terms input[type="checkbox"] {
  margin-right: 8px;
  width: auto;
  height: auto;
}

/* 输入框样式 */
.form-group input {
  width: 100%;
  height: 40px;
  padding: 0 15px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.3s;
}

.form-group input:focus {
  border-color: #ff6700;
  outline: none;
  box-shadow: 0 0 0 2px rgba(255, 103, 0, 0.1);
}

/* 验证码区域样式 */
.verification-code {
  display: flex;
  gap: 10px;
  align-items: center;
}

/* 验证码输入框样式 */
.verification-code input {
  flex: 1;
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

/* 验证码图片容器悬停效果 */
.captcha-img-container:hover {
  border-color: #ff6700;
}

/* 字段错误提示样式 */
.field-error {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 5px;
  margin-bottom: 0;
}

/* 密码强度样式 */
.password-strength {
  margin-top: 5px;
  display: flex;
  align-items: center;
}

.strength-bar {
  flex-grow: 1;
  height: 4px;
  background-color: #eee;
  border-radius: 2px;
  margin-right: 10px;
  overflow: hidden;
}

.strength-indicator {
  height: 100%;
  transition: width 0.3s;
}

.strength-indicator.weak {
  background-color: #f56c6c;
}

.strength-indicator.medium {
  background-color: #e6a23c;
}

.strength-indicator.strong {
  background-color: #67c23a;
}

.strength-text {
  font-size: 12px;
}

.strength-text.weak {
  color: #f56c6c;
}

.strength-text.medium {
  color: #e6a23c;
}

.strength-text.strong {
  color: #67c23a;
}

/* 错误提示样式 */
.error-message {
  color: #f56c6c;
  font-size: 12px;
  margin-bottom: 15px;
  padding: 8px;
  background-color: #fef0f0;
  border-radius: 4px;
  text-align: center;
}

/* 注册按钮样式 */
.register-btn {
  width: 100%;
  height: 45px;
  background-color: #ff6700;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s, transform 0.1s;
}

.register-btn:hover {
  background-color: #f25807;
}

.register-btn:active {
  transform: scale(0.98);
}

/* 分割线样式 */
.divider {
  display: flex;
  align-items: center;
  margin: 20px 0;
  color: #999;
  font-size: 12px;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e0e0e0;
}

.divider span {
  padding: 0 15px;
}

/* 第三方登录区域样式 */
.third-party-login {
  margin-top: 20px;
}

.third-party-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 15px;
}

.third-party-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  font-size: 12px;
  transition: color 0.3s, transform 0.2s;
}

.third-party-btn i {
  font-size: 24px;
  margin-bottom: 5px;
}

.third-party-btn:hover {
  color: #ff6700;
  transform: translateY(-2px);
}

.wechat i {
  color: #07c160;
}

.qq i {
  color: #12b7f5;
}

.weibo i {
  color: #e6162d;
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
</style>