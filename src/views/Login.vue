<template>
    <div class="login-container">
        <div class="login-card">
            <div class="login-header">
                <el-icon :size="48"><ShoppingCart /></el-icon>
                <h2>超市管理系统</h2>
                <p>Supermarket Management System</p>
            </div>
            <el-form :model="loginForm" :rules="rules" ref="formRef">
                <el-form-item prop="userId">
                    <el-input 
                        v-model="loginForm.userId" 
                        placeholder="请输入用户名"
                        :prefix-icon="User"
                        size="large"
                    />
                </el-form-item>
                <el-form-item prop="pwd">
                    <el-input 
                        v-model="loginForm.pwd" 
                        type="password" 
                        placeholder="请输入密码"
                        :prefix-icon="Lock"
                        size="large"
                        show-password
                        @keyup.enter="handleLogin"
                    />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" size="large" @click="handleLogin" :loading="loading" style="width: 100%">
                        登录
                    </el-button>
                </el-form-item>
            </el-form>
            <div class="demo-tips">
                <p>演示账号：</p>
                <p>管理员：admin / admin</p>
                <p>经理：manager01 / admin</p>
                <p>收银员：cashier01 / 123456</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, ShoppingCart } from '@element-plus/icons-vue'
import { login } from '../api'

const router = useRouter()
const formRef = ref()
const loading = ref(false)

const loginForm = ref({
    userId: 'admin',
    pwd: 'admin'
})

const rules = {
    userId: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
    pwd: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
    try {
        await formRef.value.validate()
        loading.value = true
        
        const res = await login({
            userId: loginForm.value.userId,
            pwd: loginForm.value.pwd
        })
        
        if (res.code === 200) {
            // 保存 token 和用户信息
            localStorage.setItem('token', res.data.token)
            localStorage.setItem('userInfo', JSON.stringify({
                userId: res.data.userId,
                userName: res.data.userName,
                role: res.data.role
            }))
            ElMessage.success('登录成功')
            router.push('/dashboard')
        } else {
            ElMessage.error(res.message || '登录失败')
        }
    } catch (error) {
        console.error('登录失败:', error)
        if (error.response?.data?.message) {
            ElMessage.error(error.response.data.message)
        } else if (error.message) {
            ElMessage.error(error.message)
        }
    } finally {
        loading.value = false
    }
}
</script>

<style scoped>
.login-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
    width: 420px;
    padding: 40px;
    background: white;
    border-radius: 16px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-header {
    text-align: center;
    margin-bottom: 32px;
}

.login-header .el-icon {
    color: #409eff;
    margin-bottom: 16px;
}

.login-header h2 {
    margin: 0 0 8px;
    color: #303133;
}

.login-header p {
    margin: 0;
    color: #909399;
    font-size: 14px;
}

.demo-tips {
    margin-top: 24px;
    padding: 12px;
    background: #f5f7fa;
    border-radius: 8px;
    font-size: 12px;
    color: #909399;
}

.demo-tips p {
    margin: 4px 0;
}
</style>