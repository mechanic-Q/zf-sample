/**
 * 爬虫配置文件
 */

// 链家 API 配置
export const LIANJIA_CONFIG = {
  // API 基础地址
  baseUrl: 'https://app.api.lianjia.com',

  // 移动端配置
  appId: '20161001_android',
  appSecret: process.env.LIANJIA_APP_SECRET || '7df91ff794c67caee14c3dacd5549b35',

  // User-Agent
  userAgent: process.env.LIANJIA_USER_AGENT || 'HomeLink7.7.6; Android 7.0',

  // API 端点
  endpoints: {
    // 城市列表
    cities: '/config/config/initData',
    // 房源列表
    houses: '/house/list',
    // 房源详情
    houseDetail: '/house/detail',
  },

  // 请求配置
  requestTimeout: 30000, // 30秒超时
  retryAttempts: 3,
  retryDelay: 1000, // 重试间隔（毫秒）
};

// 贝壳 API 配置（暂定，可能需要调整）
export const BEIKE_CONFIG = {
  baseUrl: 'https://app.ke.com',

  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',

  requestTimeout: 30000,
  retryAttempts: 3,
  retryDelay: 1000,
};

// 安居客配置（HTML 爬虫）
export const ANJUKE_CONFIG = {
  baseUrl: 'https://www.anjuke.com',

  userAgent: 'Mozilla/5.0 (Linux; Android 10; SM-G9600) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36',

  // 城市URL映射
  cityUrls: {
    北京: 'https://bj.zu.anjuke.com',
    上海: 'https://sh.zu.anjuke.com',
    广州: 'https://gz.zu.anjuke.com',
    深圳: 'https://sz.zu.anjuke.com',
    成都: 'https://cd.zu.anjuke.com',
    武汉: 'https://wh.zu.anjuke.com',
    杭州: 'https://hz.zu.anjuke.com',
    南京: 'https://nj.zu.anjuke.com',
    西安: 'https://xa.zu.anjuke.com',
    重庆: 'https://cq.zu.anjuke.com',
    天津: 'https://tj.zu.anjuke.com',
    苏州: 'https://su.zu.anjuke.com',
    长沙: 'https://cs.zu.anjuke.com',
    沈阳: 'https://sy.zu.anjuke.com',
    青岛: 'https://qd.zu.anjuke.com',
    济南: 'https://jn.zu.anjuke.com',
    大连: 'https://dl.zu.anjuke.com',
    哈尔滨: 'https://hrb.zu.anjuke.com',
    长春: 'https://cc.zu.anjuke.com',
    昆明: 'https://km.zu.anjuke.com',
    郑州: 'https://zz.zu.anjuke.com',
    福州: 'https://fz.zu.anjuke.com',
    厦门: 'https://xm.zu.anjuke.com',
    石家庄: 'https://sjz.zu.anjuke.com',
    合肥: 'https://hf.zu.anjuke.com',
    南昌: 'https://nc.zu.anjuke.com',
    贵阳: 'https://gy.zu.anjuke.com',
    太原: 'https://ty.zu.anjuke.com',
    海口: 'https://hk.zu.anjuke.com',
    兰州: 'https://lz.zu.anjuke.com',
    呼和浩特: 'https://hhht.zu.anjuke.com',
    银川: 'https://yc.zu.anjuke.com',
    西宁: 'https://xn.zu.anjuke.com',
    乌鲁木齐: 'https://wlmq.zu.anjuke.com',
    拉萨: 'https://ls.zu.anjuke.com',
    南宁: 'https://nn.zu.anjuke.com',
  },

  requestTimeout: 30000,
  retryAttempts: 3,
  retryDelay: 2000, // 安居客可能需要更长的延迟
};

// 通用爬虫配置
export const SCRAPER_CONFIG = {
  // 请求间隔（毫秒）
  requestInterval: 1000,

  // 最大并发请求数
  maxConcurrentRequests: 3,

  // 默认收集数量
  defaultLimit: 20,

  // 列表页最多抓取页数
  maxPages: 10,

  // 每个平台超时时间（毫秒）
  platformTimeout: 60000, // 60秒
};

// 城市名称映射（中文到拼音）
export const CITY_NAME_TO_PY: Record<string, string> = {
  北京: 'bj',
  上海: 'sh',
  广州: 'gz',
  深圳: 'sz',
  成都: 'cd',
  武汉: 'wh',
  杭州: 'hz',
  南京: 'nj',
  西安: 'xa',
  重庆: 'cq',
  天津: 'tj',
  苏州: 'su',
  长沙: 'cs',
  沈阳: 'sy',
  青岛: 'qd',
  济南: 'jn',
  大连: 'dl',
  哈尔滨: 'hrb',
  长春: 'cc',
  昆明: 'km',
  郑州: 'zz',
  福州: 'fz',
  厦门: 'xm',
  石家庄: 'sjz',
  合肥: 'hf',
  南昌: 'nc',
  贵阳: 'gy',
  太原: 'ty',
  海口: 'hk',
  兰州: 'lz',
  呼和浩特: 'hhht',
  银川: 'yc',
  西宁: 'xn',
  乌鲁木齐: 'wlmq',
  拉萨: 'ls',
  南宁: 'nn',
};

// 城市 ID 映射（链家使用）
export const LIANJIA_CITY_IDS: Record<string, number> = {
  北京: 110000,
  上海: 310000,
  广州: 440100,
  深圳: 440300,
  成都: 510100,
  武汉: 420100,
  杭州: 330100,
  南京: 320100,
  西安: 610100,
  重庆: 500000,
  天津: 120000,
};
