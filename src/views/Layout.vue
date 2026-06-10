<template>
    <div class="layout">
        <!-- 侧边栏 -->
        <div class="sidebar">
            <div class="logo">
                <el-icon><ShoppingCart /></el-icon>
                <span>超市管理系统</span>
            </div>
            <el-menu
                :default-active="activeMenu"
                class="menu"
                @select="handleMenuSelect"
            >
                <el-menu-item index="/dashboard">
                    <el-icon><Odometer /></el-icon>
                    <span>首页</span>
                </el-menu-item>
                <el-menu-item index="/goods">
                    <el-icon><Goods /></el-icon>
                    <span>商品管理</span>
                </el-menu-item>
                <el-menu-item index="/purchase">
                    <el-icon><Upload /></el-icon>
                    <span>进货管理</span>
                </el-menu-item>
                <el-menu-item index="/sale">
                    <el-icon><ShoppingCart /></el-icon>
                    <span>销售管理</span>
                </el-menu-item>
                <el-menu-item index="/low-stock">
                    <el-icon><Warning /></el-icon>
                    <span>库存预警</span>
                </el-menu-item>
                <el-menu-item index="/supplier">
                    <el-icon><OfficeBuilding /></el-icon>
                    <span>供应商管理</span>
                </el-menu-item>
                <el-menu-item index="/type">
                    <el-icon><Collection /></el-icon>
                    <span>类别管理</span>
                </el-menu-item>
                <el-menu-item index="/user">
                    <el-icon><User /></el-icon>
                    <span>用户管理</span>
                </el-menu-item>
            </el-menu>
        </div>

        <!-- 右侧内容区 -->
        <div class="main">
            <div class="header">
                <div class="breadcrumb">
                    <el-breadcrumb separator="/">
                        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
                        <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
                    </el-breadcrumb>
                </div>
                <div class="user-info">
                    <el-dropdown>
                        <span class="user-name">
                            {{ userInfo?.userName || '用户' }}
                            <el-icon><ArrowDown /></el-icon>
                        </span>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
                            </el-dropdown-menu>
                        </template>
                    </el-dropdown>
                </div>
            </div>
            <div class="content">
                <router-view />
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
    ShoppingCart, Odometer, Goods, Upload, Warning, 
    OfficeBuilding, Collection, User, ArrowDown 
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

const activeMenu = computed(() => route.path)
const currentTitle = computed(() => route.meta.title || '超市管理系统')

// 获取用户信息
const userInfo = ref(null)

onMounted(() => {
    const info = localStorage.getItem('userInfo')
    if (info) {
        userInfo.value = JSON.parse(info)
    }
})

const handleMenuSelect = (index) => {
    router.push(index)
}

const handleLogout = () => {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
    }).then(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        router.push('/login')
        ElMessage.success('已退出登录')
    }).catch(() => {})
}
</script>

<style scoped>
.layout {
    display: flex;
    height: 100vh;
    width: 100%;
}

.sidebar {
    width: 240px;
    background-color: #304156;
    color: white;
    display: flex;
    flex-direction: column;
}

.logo {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: 18px;
    font-weight: bold;
    color: white;
    background-color: #263445;
    border-bottom: 1px solid #4a5a6e;
}

.logo .el-icon {
    font-size: 24px;
}

.menu {
    flex: 1;
    border-right: none;
    background-color: #304156;
}

.menu .el-menu-item {
    color: #bfcbd9;
}

.menu .el-menu-item:hover,
.menu .el-menu-item.is-active {
    color: #409eff;
    background-color: #263445;
}

.main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.header {
    height: 60px;
    background-color: white;
    border-bottom: 1px solid #e6e6e6;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
}

.user-info {
    cursor: pointer;
}

.user-name {
    display: flex;
    align-items: center;
    gap: 4px;
    color: #303133;
}

.content {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    background-color: #f5f7fa;
}
</style>