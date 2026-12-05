import React from 'react';

export const SmartStockLogo = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <rect width="64" height="64" rx="16" fill="#1D4ED8" />
    <path d="M32 12L50 22.5L32 33L14 22.5L32 12Z" fill="#FFFFFF" />
    <path d="M14 22.5L32 33V52L14 41.5V22.5Z" fill="#93C5FD" />
    <path d="M50 22.5L32 33V52L50 41.5V22.5Z" fill="#60A5FA" />
    <path d="M24 22.5L29.5 27.5L40.5 18" stroke="#10B981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const T = {
  zh: {
    appName: 'SmartStock 智仓进销存', subtitle: '仓库物料管理系统',
    navDash: '看板', navItems: '物料', navOps: '出入库', navRecords: '流水', navSettings: '设置',
    totalValue: '库存总估值 (¥)', lowStockAlert: '低库存预警', todayIn: '今日入库', todayOut: '今日出库',
    lowStockList: '急需补货清单', searchPlaceholder: '搜索名称/SKU/库位...', addMaterial: '新增',
    allCategories: '全部分类', lowStockOnly: '仅预警', stock: '库存', minStock: '安全线',
    price: '单价', location: '库位', supplier: '供应商', unit: '单位', category: '分类',
    sku: 'SKU编码', name: '物料名称', uploadPhoto: '拍照/云盘', syncCloud: '同步云盘',
    synced: '已同步', pending: '待同步', inbound: '入库', outbound: '出库', stocktake: '盘点',
    selectMaterial: '选择物料', qty: '数量', operator: '经办/备注', submitOp: '提交单据',
    exportCsv: '导出表格(CSV)', sendEmail: '邮件发报表', emailTarget: '收件邮箱',
    emailSubject: '仓库进销存报表', cloudConfig: '云盘同步配置', webdavUrl: 'WebDAV直传地址',
    aboutTitle: '版权声明', copyright: 'Design by Desen Gao', version: 'Android v2.4.0',
    save: '保存', cancel: '取消', edit: '编辑', noData: '暂无数据',
    opSuccess: '操作成功！', syncSuccess: '已同步至云盘！', exportSuccess: '表格已导出！'
  },
  en: {
    appName: 'SmartStock WMS', subtitle: 'Warehouse Inventory',
    navDash: 'Dash', navItems: 'Items', navOps: 'In/Out', navRecords: 'Logs', navSettings: 'Set',
    totalValue: 'Total Value (¥)', lowStockAlert: 'Low Stock', todayIn: 'Today In', todayOut: 'Today Out',
    lowStockList: 'Restock List', searchPlaceholder: 'Search Name/SKU/Bin...', addMaterial: 'Add',
    allCategories: 'All', lowStockOnly: 'Low Only', stock: 'Stock', minStock: 'Min',
    price: 'Price', location: 'Bin', supplier: 'Supplier', unit: 'Unit', category: 'Category',
    sku: 'SKU', name: 'Name', uploadPhoto: 'Photo/Cloud', syncCloud: 'Sync Cloud',
    synced: 'Synced', pending: 'Pending', inbound: 'Inbound', outbound: 'Outbound', stocktake: 'Stocktake',
    selectMaterial: 'Material', qty: 'Qty', operator: 'Note', submitOp: 'Submit',
    exportCsv: 'Export CSV', sendEmail: 'Email Report', emailTarget: 'Recipient Email',
    emailSubject: 'Warehouse Inventory Report', cloudConfig: 'Cloud Drive Sync', webdavUrl: 'WebDAV URL',
    aboutTitle: 'Copyright', copyright: 'Design by Desen Gao', version: 'Android v2.4.0',
    save: 'Save', cancel: 'Cancel', edit: 'Edit', noData: 'No Data',
    opSuccess: 'Success!', syncSuccess: 'Synced to Cloud!', exportSuccess: 'CSV Exported!'
  }
};

export const INIT_MATS = [
  { id: '1', sku: 'MAT-1001', name: '304不锈钢螺栓 M8×30', category: '五金件', unit: '盒', stock: 145, minStock: 50, price: 28.5, location: 'A-01', supplier: '华东标准件', photos: [], cloudStatus: 'synced' },
  { id: '2', sku: 'MAT-1002', name: '伺服电机 750W', category: '电气件', unit: '台', stock: 8, minStock: 15, price: 680, location: 'B-03', supplier: '汇川工控', photos: [], cloudStatus: 'pending' },
  { id: '3', sku: 'MAT-1003', name: '防静电输送带 2mm', category: '耗材', unit: '卷', stock: 22, minStock: 10, price: 320, location: 'C-02', supplier: '永利皮带', photos: [], cloudStatus: 'synced' },
  { id: '4', sku: 'MAT-1004', name: '深沟球轴承 6205', category: '传动件', unit: '套', stock: 12, minStock: 30, price: 18, location: 'A-04', supplier: '哈轴经销', photos: [], cloudStatus: 'pending' }
];

export const INIT_LOGS = [
  { id: 'L1', time: '2026-12-05 08:15', type: 'IN', subType: '采购入库', sku: 'MAT-1001', name: '304不锈钢螺栓 M8×30', qty: 50, afterStock: 145, note: 'PO-1205' },
  { id: 'L2', time: '2026-12-05 07:40', type: 'OUT', subType: '生产领料', sku: 'MAT-1002', name: '伺服电机 750W', qty: 4, afterStock: 8, note: '二号产线' }
];

export const CLOUDS = [
  { id: 'aliyun', name: '阿里云盘 (Aliyun Drive)', desc: '/SmartStock/Photos' },
  { id: 'baidu', name: '百度网盘 (Baidu Netdisk)', desc: '/我的应用数据/SmartStock' },
  { id: 'gdrive', name: 'Google Drive', desc: '/SmartStock_Backup' },
  { id: 'onedrive', name: 'Microsoft OneDrive', desc: '/Apps/SmartStock' },
  { id: 'dropbox', name: 'Dropbox', desc: '/SmartStock_Media' },
  { id: 'webdav', name: '私有 NAS / WebDAV', desc: 'HTTP PUT 直传' }
];
