<template>
    <div class="page-container">
        <h2 class="page-title">首页</h2>
        
        <!-- 统计卡片 -->
        <div class="stats-grid">
            <div class="stat-card" v-for="stat in stats" :key="stat.title">
                <div class="stat-icon" :style="{ backgroundColor: stat.color }">
                    <el-icon :size="32"><component :is="stat.icon" /></el-icon>
                </div>
                <div class="stat-info">
                    <div class="stat-value">{{ stat.value }}</div>
                    <div class="stat-title">{{ stat.title }}</div>
                    <div v-if="stat.subValue" class="stat-sub">{{ stat.subValue }}</div>
                </div>
            </div>
        </div>

        <!-- 今日销售/进货明细卡片 -->
        <el-row :gutter="20">
            <el-col :span="12">
                <div class="detail-card">
                    <div class="detail-header">
                        <el-icon><ShoppingCart /></el-icon>
                        <span>今日销售明细</span>
                    </div>
                    <div class="detail-content">
                        <div class="detail-item">
                            <span class="label">销售笔数：</span>
                            <span class="value">{{ todaySale.count }} 笔</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">销售数量：</span>
                            <span class="value">{{ todaySale.num }} 件</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">销售金额：</span>
                            <span class="value highlight">¥{{ formatMoney(todaySale.amount) }}</span>
                        </div>
                    </div>
                </div>
            </el-col>
            <el-col :span="12">
                <div class="detail-card">
                    <div class="detail-header">
                        <el-icon><Upload /></el-icon>
                        <span>今日进货明细</span>
                    </div>
                    <div class="detail-content">
                        <div class="detail-item">
                            <span class="label">进货笔数：</span>
                            <span class="value">{{ todayInStock.count }} 笔</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">进货数量：</span>
                            <span class="value">{{ todayInStock.num }} 件</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">进货金额：</span>
                            <span class="value">¥{{ formatMoney(todayInStock.amount) }}</span>
                        </div>
                    </div>
                </div>
            </el-col>
        </el-row>

        <!-- 月度销售统计 -->
        <div class="card">
            <h3>月度销售统计</h3>
            <el-table :data="monthlySales" stripe v-loading="monthlyLoading">
                <el-table-column prop="month" label="月份" width="120" />
                <el-table-column prop="totalSales" label="销售笔数" width="120" />
                <el-table-column prop="totalQuantity" label="销售数量" width="120" />
                <el-table-column prop="totalAmount" label="销售金额" min-width="150">
                    <template #default="{ row }">
                        ¥{{ formatMoney(row.totalAmount) }}
                    </template>
                </el-table-column>
            </el-table>
            <el-empty v-if="!monthlyLoading && monthlySales.length === 0" description="暂无销售数据" />
        </div>

        <!-- 功能导航 -->
        <div class="card">
            <h3>功能导航</h3>
            <div class="nav-buttons">
                <el-button type="primary" size="large" @click="$router.push('/goods')">
                    <el-icon><Goods /></el-icon>
                    商品管理
                </el-button>
                <el-button type="success" size="large" @click="$router.push('/purchase')">
                    <el-icon><Upload /></el-icon>
                    进货管理
                </el-button>
                <el-button type="warning" size="large" @click="$router.push('/sale')">
                    <el-icon><ShoppingCart /></el-icon>
                    销售管理
                </el-button>
                <el-button type="danger" size="large" @click="$router.push('/low-stock')">
                    <el-icon><Warning /></el-icon>
                    库存预警
                </el-button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getDashboardStat, getMonthlySaleStat } from '../api'

// 统计数据
const stats = ref([
    { title: '商品总数', value: '--', icon: 'Goods', color: '#409eff', subValue: '' },
    { title: '低库存商品', value: '--', icon: 'Warning', color: '#f56c6c', subValue: '' },
    { title: '今日销售', value: '--', icon: 'ShoppingCart', color: '#67c23a', subValue: '' },
    { title: '今日进货', value: '--', icon: 'Upload', color: '#e6a23c', subValue: '' }
])

// 今日销售明细
const todaySale = ref({
    count: 0,
    num: 0,
    amount: 0
})

// 今日进货明细
const todayInStock = ref({
    count: 0,
    num: 0,
    amount: 0
})

// 月度销售统计
const monthlySales = ref([])
const monthlyLoading = ref(false)

// 格式化金额
const formatMoney = (value) => {
    if (value === undefined || value === null) return '0.00'
    return parseFloat(value).toFixed(2)
}

// 加载首页统计数据
const loadDashboardStat = async () => {
    try {
        const res = await getDashboardStat()
        const data = res.data
        
        if (data) {
            // 更新统计卡片
            stats.value[0].value = data.totalGoods ?? '--'
            stats.value[1].value = data.lowStockCount ?? '--'
            stats.value[2].value = data.todaySaleCount ?? '--'
            stats.value[3].value = data.todayInStockCount ?? '--'
            
            // 设置明细数据
            todaySale.value = {
                count: data.todaySaleCount ?? 0,
                num: data.todaySaleNum ?? 0,
                amount: data.todaySaleAmount ?? 0
            }
            
            todayInStock.value = {
                count: data.todayInStockCount ?? 0,
                num: data.todayInStockNum ?? 0,
                amount: data.todayInStockAmount ?? 0
            }
            
            // 为统计卡片添加副标题
            stats.value[2].subValue = `共${todaySale.value.num}件 ¥${formatMoney(todaySale.value.amount)}`
            stats.value[3].subValue = `共${todayInStock.value.num}件 ¥${formatMoney(todayInStock.value.amount)}`
        }
    } catch (error) {
        console.error('加载统计数据失败', error)
    }
}

// 加载月度销售统计
const loadMonthlySaleStat = async () => {
    monthlyLoading.value = true
    try {
        const res = await getMonthlySaleStat()
        monthlySales.value = res.data || []
    } catch (error) {
        console.error('加载月度销售统计失败', error)
    } finally {
        monthlyLoading.value = false
    }
}

onMounted(() => {
    loadDashboardStat()
    loadMonthlySaleStat()
})
</script>

<style scoped>
.stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 20px;
}

.stat-card {
    background: white;
    border-radius: 8px;
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 15px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
    transition: transform 0.3s;
}

.stat-card:hover {
    transform: translateY(-5px);
}

.stat-icon {
    width: 60px;
    height: 60px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
}

.stat-info {
    flex: 1;
}

.stat-value {
    font-size: 28px;
    font-weight: bold;
    color: #303133;
}

.stat-title {
    font-size: 14px;
    color: #909399;
    margin-top: 5px;
}

.stat-sub {
    font-size: 12px;
    color: #c0c4cc;
    margin-top: 4px;
}

.detail-card {
    background: white;
    border-radius: 8px;
    padding: 0;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
    margin-bottom: 20px;
    overflow: hidden;
}

.detail-header {
    background: #f5f7fa;
    padding: 12px 20px;
    font-weight: 600;
    color: #303133;
    border-bottom: 1px solid #ebeef5;
    display: flex;
    align-items: center;
    gap: 8px;
}

.detail-content {
    padding: 15px 20px;
}

.detail-item {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px dashed #ebeef5;
}

.detail-item:last-child {
    border-bottom: none;
}

.detail-item .label {
    color: #909399;
}

.detail-item .value {
    color: #303133;
    font-weight: 500;
}

.detail-item .value.highlight {
    color: #f56c6c;
    font-size: 18px;
}

.nav-buttons {
    display: flex;
    gap: 15px;
    margin-top: 15px;
}

.nav-buttons .el-button {
    flex: 1;
    height: 80px;
    font-size: 16px;
    display: flex;
    gap: 8px;
}

.nav-buttons .el-icon {
    font-size: 24px;
}

.card {
    background: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
    margin-bottom: 20px;
}

.card h3 {
    margin-bottom: 20px;
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    border-left: 3px solid #409eff;
    padding-left: 12px;
}

@media (max-width: 768px) {
    .stats-grid {
        grid-template-columns: repeat(2, 1fr);
    }
    
    .nav-buttons {
        flex-direction: column;
    }
}
</style>