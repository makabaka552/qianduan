<template>
    <div class="captcha-container">
        <div class="captcha-input-group">
            <input :value="modelValue" @input="$emit('update:modelValue', $event.target.value)" type="text"
                class="captcha-input" placeholder="请输入验证码" autocomplete="off" />
            <div class="captcha-img-wrapper" @click="refreshCaptcha">
                <img v-if="captchaUrl" :src="captchaUrl" alt="验证码" class="captcha-img" />
                <div v-else class="captcha-loading">加载中...</div>
            </div>
        </div>
        <div v-if="error" class="captcha-error">{{ error }}</div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { authApi } from '../api/auth';

// 定义组件属性
const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    },
    error: {
        type: String,
        default: ''
    }
});

// 定义事件
const emit = defineEmits(['update:modelValue', 'refresh']);

// 验证码URL
const captchaUrl = ref('');

// 刷新验证码
const refreshCaptcha = () => {
    captchaUrl.value = authApi.getCaptchaUrl();
    emit('refresh');
};

// 组件挂载时获取验证码
onMounted(() => {
    refreshCaptcha();
});

// 暴露方法给父组件
defineExpose({
    refreshCaptcha
});
</script>

<style scoped>
.captcha-container {
    width: 100%;
}

.captcha-input-group {
    display: flex;
    gap: 10px;
}

.captcha-input {
    flex: 1;
    padding: 12px;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    transition: all 0.3s;
}

.captcha-input:focus {
    border-color: #409eff;
    outline: none;
}

.captcha-img-wrapper {
    width: 120px;
    height: 42px;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
}

.captcha-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.captcha-loading {
    color: #909399;
    font-size: 14px;
}

.captcha-error {
    color: #f56c6c;
    font-size: 12px;
    margin-top: 5px;
}
</style>