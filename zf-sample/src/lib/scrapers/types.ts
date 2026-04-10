/**
 * 租房信息收集器 - 类型定义
 */

// 租赁类型
export type RentalType = '合租' | '整租' | '不限';

// 朝向
export type Orientation = '东' | '南' | '西' | '北' | '南北' | '东西' | '东南' | '西南' | '东北' | '西北' | '不限';

// 来源平台
export type SourcePlatform = 'lianjia' | 'beike' | 'anjuke';

// 城市信息
export interface City {
  id: string;
  name: string;
  py: string; // 拼音缩写，如 bj, sh, gz
}

// 区域信息
export interface District {
  id: string;
  name: string;
  city_id: string;
}

// 房源信息
export interface RentalListing {
  // 基础信息
  id: string;
  title: string;
  source: SourcePlatform;

  // 位置信息
  city: string;
  district: string;
  community?: string; // 小区名称
  address?: string;

  // 价格信息
  price: number; // 月租金（元）
  priceUnit?: string; // 价格单位

  // 房屋信息
  rentalType: RentalType; // 合租/整租
  orientation: Orientation;
  area?: number; // 面积（平方米）
  roomCount?: string; // 户型，如 "2室1厅"
  floor?: string; // 楼层
  totalFloors?: number; // 总楼层

  // 详细信息
  description?: string;
  images?: string[];

  // 其他
  url?: string; // 原始链接
  publishedAt?: string; // 发布时间
  contact?: string; // 联系方式
  contactName?: string; // 联系人

  // 元数据
  crawledAt: string; // 爬取时间
}

// 搜索请求参数
export interface SearchParams {
  city: string; // 城市名称，如 "北京"
  district?: string; // 区域，如 "朝阳区"
  priceMin?: number; // 最低价格
  priceMax?: number; // 最高价格
  rentalType?: RentalType;
  orientation?: Orientation;
  limit?: number; // 收集数量，默认 20
  sources?: SourcePlatform[]; // 来源平台，默认全部
}

// 搜索响应
export interface SearchResponse {
  success: boolean;
  data: RentalListing[];
  errors: {
    platform: SourcePlatform;
    message: string;
  }[];
  total: number;
  searchedAt: string;
}

// API 错误响应
export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}
