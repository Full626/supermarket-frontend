<template>
    <div class="page-container">
        <h2 class="page-title">商品详情</h2>

        <div class="card" v-loading="loading">
            <el-descriptions :column="2" border>
                <el-descriptions-item label="商品号">{{ goodsInfo.goodsId }}</el-descriptions-item>
                <el-descriptions-item label="商品名称">{{ goodsInfo.goodsName }}</el-descriptions-item>
                <el-descriptions-item label="类别编号">{{ goodsInfo.typeId }}</el-descriptions-item>
                <el-descriptions-item label="供应商号">{{ goodsInfo.supplyId }}</el-descriptions-item>
                <el-descriptions-item label="售价">¥{{ goodsInfo.salePrice }}</el-descriptions-item>
                <el-descriptions-item label="库存数量">{{ goodsInfo.stockNum }}</el-descriptions-item>
                <el-descriptions-item label="预警数量">{{ goodsInfo.warnNum }}</el-descriptions-item>
                <el-descriptions-item label="库存状态">
                    <el-tag v-if="goodsInfo.stockNum <= goodsInfo.warnNum" type="danger">库存不足</el-tag>
                    <el-tag v-else type="success">正常</el-tag>
                </el-descriptions-item>
            </el-descriptions>
        </div>

        <!-- Tab 切换 -->
        <el-tabs v-model="activeTab" class="card">
            <el-tab-pane label="进货记录" name="inStock">
                <el-table :data="inStockRecords" stripe>
                    <el-table-column prop="inId" label="进货单号" width="180" />
                    <el-table-column prop="supplyId" label="供应商号" width="120" />
                    <el-table-column prop="inNum" label="进货数量" width="100" />
                    <el-table-column prop="inPrice" label="进价" width="100">
                        <template #default="{ row }">¥{{ row.inPrice }}</template>
                    </el-table-column>
                    <el-table-column prop="inTime" label="进货时间" min-width="160" />
                </el-table>
            </el-tab-pane>

            <el-tab-pane label="销售记录" name="sale">
                <el-table :data="saleRecords" stripe>
                    <el-table-column prop="saleId" label="销售单号" width="180" />
                    <el-table-column prop="saleNum" label="销售数量" width="100" />
                    <el-table-column prop="salePrice" label="售价" width="100">
                        <template #default="{ row }">¥{{ row.salePrice }}</template>
                    </el-table-column>
                    <el-table-column prop="saleTime" label="销售时间" min-width="160" />
                    <el-table-column prop="userId" label="操作员" width="120" />
                </el-table>
            </el-tab-pane>
        </el-tabs>

        <div class="action-buttons">
            <el-button @click="$router.back()">返回</el-button>
            <el-button type="primary" @click="router.push('/purchase')">进货</el-button>
            <el-button type="success" @click="router.push('/sale')">销售</el-button>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getGoodsDetail, getInStockRecords, getSaleRecords } from '../api'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const activeTab = ref('inStock')

const goodsInfo = ref({})
const inStockRecords = ref([])
const saleRecords = ref([])

const goodsId = route.params.goodsId

// 加载商品详情
const loadGoodsDetail = async () => {
    loading.value = true
    try {
        const res = await getGoodsDetail(goodsId)
        goodsInfo.value = res.data || {}
    } catch (error) {
        console.error('加载商品详情失败', error)
    } finally {
        loading.value = false
    }
}

// 加载进货记录
const loadInStockRecords = async () => {
    try {
        const res = await getInStockRecords(goodsId)
        inStockRecords.value = res.data || []
    } catch (error) {
        console.error('加载进货记录失败', error)
    }
}

// 加载销售记录
const loadSaleRecords = async () => {
    try {
        const res = await getSaleRecords(goodsId)
        saleRecords.value = res.data || []
    } catch (error) {
        console.error('加载销售记录失败', error)
    }
}

onMounted(() => {
    loadGoodsDetail()
    loadInStockRecords()
    loadSaleRecords()
})
</script>

<style scoped>
.action-buttons {
    display: flex;
    gap: 12px;
    justify-content: center;
    margin-top: 20px;
}
</style>