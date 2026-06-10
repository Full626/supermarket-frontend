import { createRouter, createWebHistory } from 'vue-router'
import Layout from '../views/Layout.vue'
import { ElMessage } from 'element-plus'

const routes = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('../views/Login.vue'),
        meta: { title: '登录', requiresAuth: false }
    },
    {
        path: '/',
        component: Layout,
        redirect: '/dashboard',
        children: [
            {
                path: 'dashboard',
                name: 'Dashboard',
                component: () => import('../views/Dashboard.vue'),
                meta: { title: '首页', requiresAuth: true }
            },
            {
                path: 'goods',
                name: 'GoodsList',
                component: () => import('../views/GoodsList.vue'),
                meta: { title: '商品管理', requiresAuth: true }
            },
            {
                path: 'goods/:goodsId',
                name: 'GoodsDetail',
                component: () => import('../views/GoodsDetail.vue'),
                meta: { title: '商品详情', requiresAuth: true }
            },
            {
                path: 'purchase',
                name: 'Purchase',
                component: () => import('../views/Purchase.vue'),
                meta: { title: '进货管理', requiresAuth: true }
            },
            {
                path: 'sale',
                name: 'Sale',
                component: () => import('../views/Sale.vue'),
                meta: { title: '销售管理', requiresAuth: true }
            },
            {
                path: 'low-stock',
                name: 'LowStock',
                component: () => import('../views/LowStock.vue'),
                meta: { title: '库存预警', requiresAuth: true }
            },
            {
                path: 'supplier',
                name: 'SupplierList',
                component: () => import('../views/SupplierList.vue'),
                meta: { title: '供应商管理', requiresAuth: true }
            },
            {
                path: 'type',
                name: 'TypeList',
                component: () => import('../views/TypeList.vue'),
                meta: { title: '类别管理', requiresAuth: true }
            },
            {
                path: 'user',
                name: 'UserList',
                component: () => import('../views/UserList.vue'),
                meta: { title: '用户管理', requiresAuth: true, role: 'admin' }
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('token')
    
    // 登录页面
    if (to.path === '/login') {
        if (token) {
            next('/dashboard')
        } else {
            next()
        }
        return
    }
    
    // 需要登录的页面
    if (!token) {
        next('/login')
        return
    }
    
    // 检查角色权限
    const requiredRole = to.meta.role
    if (requiredRole) {
        const userInfo = localStorage.getItem('userInfo')
        if (userInfo) {
            const userRole = JSON.parse(userInfo).role
            if (userRole !== requiredRole && userRole !== 'admin') {
                ElMessage.warning('权限不足，无法访问该页面')
                next('/dashboard')
                return
            }
        }
    }
    
    next()
})

export default router