import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
    baseURL: '/api',
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json'
    }
})

// 请求拦截器 - 添加 token
request.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    error => {
        return Promise.reject(error)
    }
)

// 响应拦截器
request.interceptors.response.use(
    response => {
        const res = response.data
        if (res.code === 200) {
            return res
        } else if (res.code === 401) {
            localStorage.removeItem('token')
            localStorage.removeItem('userInfo')
            if (window.location.pathname !== '/login') {
                ElMessage.error('登录已过期，请重新登录')
                window.location.href = '/login'
            }
            return Promise.reject(new Error(res.message || '请重新登录'))
        } else {
            ElMessage.error(res.message || '请求失败')
            return Promise.reject(new Error(res.message || '请求失败'))
        }
    },
    error => {
        console.error('请求错误:', error)
        if (error.response?.status === 401) {
            localStorage.removeItem('token')
            localStorage.removeItem('userInfo')
            window.location.href = '/login'
        } else {
            ElMessage.error(error.message || '网络错误')
        }
        return Promise.reject(error)
    }
)

// ========== 用户认证接口 ==========
export const login = (data) => {
    return request.post('/user/login', data)
}

export const getUserList = () => {
    return request.get('/user/list')
}

export const addUser = (data) => {
    return request.post('/user/add', data)
}

export const updateUser = (userId, data) => {
    return request.put(`/user/update/${userId}`, data)
}

export const deleteUser = (userId) => {
    return request.delete(`/user/${userId}`)
}

// ========== 商品接口 ==========
export const getGoodsList = (params) => {
    return request.get('/goods/list', { params })
}

export const getGoodsDetail = (goodsId) => {
    return request.get(`/goods/${goodsId}`)
}

// ========== 新增：自动填充接口 ==========
export const queryGoodsById = (goodsId) => {
    return request.get('/goods/query/byId', { params: { goodsId } })
}

export const queryGoodsByName = (goodsName) => {
    return request.get('/goods/query/byName', { params: { goodsName } })
}

export const updateSalePrice = (goodsId, salePrice) => {
    return request.put(`/goods/${goodsId}/salePrice`, { salePrice })
}

export const updateInPrice = (goodsId, inPrice) => {
    return request.put(`/goods/${goodsId}/inPrice`, null, { params: { inPrice } })
}

export const updateInPriceAndSalePrice = (goodsId, inPrice) => {
    return request.put(`/goods/${goodsId}/inPriceAndSalePrice`, null, { params: { inPrice } })
}

export const updateWarnNum = (goodsId, warnNum) => {
    return request.put(`/goods/${goodsId}/warnNum`, null, { params: { warnNum } })
}

export const getLowStockGoods = () => {
    return request.get('/goods/lowStock')
}

export const addGoods = (data) => {
    return request.post('/goods/add', data)
}

export const deleteGoods = (goodsId) => {
    return request.delete(`/goods/${goodsId}`)
}

// ========== 进货接口 ==========
export const purchase = (data) => {
    return request.post('/inStock/purchase', data)
}

export const getInStockRecords = (goodsId) => {
    return request.get(`/inStock/records/${goodsId}`)
}

// ========== 销售接口 ==========
export const getGoodsSaleInfo = (goodsId) => {
    return request.get(`/sale/price/${goodsId}`)
}

export const sell = (data) => {
    return request.post('/sale/sell', data)
}

export const batchSell = (data) => {
    return request.post('/sale/batchSell', data)
}

export const getSaleRecords = (goodsId) => {
    return request.get(`/sale/records/${goodsId}`)
}

// ========== 统计接口 ==========
export const getDashboardStat = () => {
    return request.get('/statistics/dashboard')
}

export const getMonthlySaleStat = () => {
    return request.get('/statistics/monthlySale')
}

export const getSaleRecordsByPage = (params) => {
    return request.get('/statistics/saleRecords', { params })
}

export const getInStockRecordsByPage = (params) => {
    return request.get('/statistics/inStockRecords', { params })
}

// ========== 供应商接口 ==========
export const getSupplierList = (params) => {
    return request.get('/supplier/page', { params })
}

export const getAllSuppliers = () => {
    return request.get('/supplier/list')
}

export const addSupplier = (data) => {
    return request.post('/supplier/add', data)
}

export const updateSupplier = (data) => {
    return request.put('/supplier/update', data)
}

export const deleteSupplier = (supplyId) => {
    return request.delete(`/supplier/${supplyId}`)
}

// ========== 类别接口 ==========
export const getTypeList = () => {
    return request.get('/type/list')
}

export const addType = (data) => {
    return request.post('/type/add', data)
}

export const deleteType = (typeId) => {
    return request.delete(`/type/${typeId}`)
}

export default request