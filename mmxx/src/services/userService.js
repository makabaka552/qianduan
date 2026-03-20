import { userApi } from '../api/user'

const userService = {
    // 获取当前用户信息
    getCurrentUser() {
        return userApi.getCurrentUser()
    }
}

export default userService