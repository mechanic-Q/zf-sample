<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="租房信息收集器：聚合链家、贝壳、安居客在租房源，按价格、租赁类型、朝向筛选，一键导出 JSON 与 CSV">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/框架-Next.js_·_TypeScript-4a9eff" alt="Next.js + TypeScript">
  &nbsp;
  <img src="https://img.shields.io/badge/平台-链家_·_贝壳_·_安居客-4a9eff" alt="数据来源：链家、贝壳、安居客">
  &nbsp;
  <img src="https://img.shields.io/badge/导出-JSON_/_CSV-3ddc97" alt="导出 JSON/CSV">
</p>

# 租房信息收集器

从安居客、贝壳、链家收集租房信息并导出 JSON/CSV 的学习项目。核心是链家移动端 API 的接入：token 生成（SHA1 + Base64 签名）、城市与区域查询、房源列表（支持价格、租赁类型、朝向筛选）与房源详情，统一封装为 Next.js API 路由。

## 功能

- **多平台聚合**：链家（移动端 API 签名接入）、贝壳、安居客
- **筛选**：城市 / 区域 / 价格区间 / 租赁类型 / 朝向
- **导出**：JSON 与 CSV，统一数据清洗
- **请求礼貌性**：请求延迟与错误处理内建（`lib/scrapers/utils.ts`）

## 快速开始

```bash
./init.sh                 # 初始化环境
npm install
npm run dev
```

## 项目结构

```
lib/scrapers/
├── types.ts      # 租房信息类型定义
├── config.ts     # 爬虫配置（UA、端点、签名密钥占位）
├── utils.ts      # 请求延迟、错误处理、数据清洗、导出
└── ...           # 各平台爬虫实现
app/api/rental/   # Next.js API 路由
```

> 仅供学习与技术演示，请遵守各平台服务条款，勿用于商业用途或高频抓取。
