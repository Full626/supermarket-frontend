<template>
    <div class="page-container">
        <h2 class="page-title">库存预警</h2>

        <div class="card">
            <div class="warning-header">
                <el-alert 
                    :title="`共有 ${lowStockList.length} 种商品库存不足`" 
                    type="warning" 
                    :closable="false"
                    show-icon
                />
            </div>

            <el-table :data="lowStockList" stripe v-loading="loading">
                <el-table-column prop="goodsId" label="商品号" width="150" />
                <el-table-column prop="goodsName" label="商品名称" min-width="150" />
                <el-table-column prop="salePrice" label="售价" width="120">
                    <template #default="{ row }">¥{{ row.salePrice }}</template>
                </el-table-column>
                <el-table-column prop="stockNum" label="当前库存" width="100">
                    <template #default="{ row }">
                        <span class="stock-number">{{ row.stockNum }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="warnNum" label="预警数量" width="100" />
                <el-table-column label="缺口" width="100">
                    <template #default="{ row }">
                        <span class="gap-number">{{ row.warnNum - row.stockNum }}</span>
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="180" fixed="right">
                    <template #default="{ row }">
                        <el-button link type="primary" @click="viewDetail(row.goodsId)">
                            查看详情
                        </el-button>
                        <el-button link type="success" @click="goPurchase(row.goodsId)">
                            去进货
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>

            <el-empty v-if="!loading && lowStockList.length === 0" description="暂无低库存商品" />
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getLowStockGoods } from '../api'

const router = useRouter()
const loading = ref(false)
const lowStockList = ref([])

// 加载低库存商品
const loadLowStockGoods = async () => {
    loading.value = true
    try {
        const res = await getLowStockGoods()
        lowStockList.value = res.data || []
    } catch (error) {
        console.error('加载低库存商品失败', error)
    } finally {
        loading.value = false
    }
}

// 查看详情
const viewDetail = (goodsId) => {
    router.push(`/goods/${goodsId}`)
}

// 去进货
const goPurchase = (goodsId) => {
    router.push('/purchase')
    // 可以在进货表单中预填商品号
    setTimeout(() => {
        const purchaseForm = document.querySelector('[placeholder="请输入商品号"]')
        if (purchaseForm) {
            purchaseForm.value = goodsId
            purchaseForm.dispatchEvent(new Event('input'))
        }
    }, 100)
}

onMounted(() => {
    loadLowStockGoods()
})
</script>

<style scoped>
.warning-header {
    margin-bottom: 20px;
}

.stock-number {
    color: #f56c6c;
    font-weight: bold;
}

.gap-number {
    color: #e6a23c;
    font-weight: bold;
}
</style>