/**
 * 爬虫通用工具函数
 */

import crypto from 'crypto';
import { RentalListing, SourcePlatform } from './types';
import { SCRAPER_CONFIG } from './config';

// ============== 链家 Token 生成 ==============

/**
 * 生成链家 API 请求 token
 * @param params 请求参数对象
 * @param appSecret app secret
 * @returns Base64 编码的 token
 */
export function generateLianjiaToken(
  params: Record<string, string | number>,
  appSecret: string
): string {
  // 将参数转换为键值对数组
  const entries = Object.entries(params).sort(([a], [b]) => a.localeCompare(b));

  // 拼接字符串
  let token = appSecret;
  for (const [key, value] of entries) {
    token += `${key}=${value}`;
  }

  // SHA1 哈希
  const sha1Hash = crypto.createHash('sha1').update(token).digest('hex');

  // 生成最终 token：appId:hash
  const finalToken = `20161001_android:${sha1Hash}`;

  // Base64 编码
  return Buffer.from(finalToken).toString('base64');
}

// ============== 请求工具 ==============

/**
 * 带重试的 fetch 请求
 */
export async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  retries: number = 3,
  delay: number = 1000
): Promise<Response> {
  let lastError: Error | null = null;

  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(options['timeout' as keyof typeof options] as number || 30000),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return response;
    } catch (error) {
      lastError = error as Error;

      // 如果还有重试次数，等待后重试
      if (i < retries - 1) {
        await sleep(delay * (i + 1)); // 指数退避
      }
    }
  }

  throw lastError || new Error('Request failed after retries');
}

/**
 * 等待指定时间
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 请求间隔控制
 */
let lastRequestTime = 0;
export async function controlledDelay(): Promise<void> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;

  if (elapsed < SCRAPER_CONFIG.requestInterval) {
    await sleep(SCRAPER_CONFIG.requestInterval - elapsed);
  }

  lastRequestTime = Date.now();
}

// ============== 数据处理工具 ==============

/**
 * 清洗价格字符串
 * @param priceStr 如 "3500元/月" 或 "3500" 或数字 3500
 * @returns 数字价格
 */
export function parsePrice(priceStr: string | number): number {
  if (!priceStr) return 0;

  // 如果已经是数字，直接返回
  if (typeof priceStr === 'number') return priceStr;

  // 移除 "元/月"、"元" 等字符
  const cleaned = priceStr.replace(/[^\d.]/g, '');
  const price = parseFloat(cleaned);

  return isNaN(price) ? 0 : price;
}

/**
 * 清洗面积字符串
 * @param areaStr 如 "85㎡" 或 "85"
 * @returns 数字面积
 */
export function parseArea(areaStr: string): number {
  if (!areaStr) return 0;

  const cleaned = areaStr.replace(/[^\d.]/g, '');
  const area = parseFloat(cleaned);

  return isNaN(area) ? 0 : area;
}

/**
 * 去除字符串多余空白
 */
export function trimText(text: string | undefined | null): string {
  if (!text) return '';
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * 生成唯一 ID
 */
export function generateId(platform: SourcePlatform, originalId: string): string {
  return `${platform}_${originalId}`;
}

/**
 * 根据平台生成 URL
 */
export function getPlatformUrl(platform: SourcePlatform): string {
  switch (platform) {
    case 'lianjia':
      return '链家';
    case 'beike':
      return '贝壳';
    case 'anjuke':
      return '安居客';
    default:
      return '未知';
  }
}

// ============== 导出工具 ==============

/**
 * 将租房列表导出为 JSON
 */
export function exportToJson(listings: RentalListing[]): string {
  return JSON.stringify(listings, null, 2);
}

/**
 * 将租房列表导出为 CSV
 */
export function exportToCsv(listings: RentalListing[]): string {
  if (listings.length === 0) return '';

  const headers = [
    '编号',
    '标题',
    '来源',
    '城市',
    '区域',
    '小区',
    '地址',
    '月租金(元)',
    '租赁类型',
    '朝向',
    '面积(㎡)',
    '户型',
    '楼层',
    '描述',
    '链接',
    '发布时间',
    '联系人',
    '爬取时间',
  ];

  const escapeCsv = (value: string | number | undefined | null): string => {
    if (value === undefined || value === null) return '';
    const str = String(value);
    // 如果包含逗号、引号或换行，需要用引号包裹并转义内部引号
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = listings.map((listing) => [
    escapeCsv(listing.id),
    escapeCsv(listing.title),
    escapeCsv(getPlatformUrl(listing.source)),
    escapeCsv(listing.city),
    escapeCsv(listing.district),
    escapeCsv(listing.community),
    escapeCsv(listing.address),
    escapeCsv(listing.price),
    escapeCsv(listing.rentalType),
    escapeCsv(listing.orientation),
    escapeCsv(listing.area),
    escapeCsv(listing.roomCount),
    escapeCsv(listing.floor),
    escapeCsv(listing.description),
    escapeCsv(listing.url),
    escapeCsv(listing.publishedAt),
    escapeCsv(listing.contactName),
    escapeCsv(listing.crawledAt),
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

/**
 * 下载文件
 */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * 触发 JSON 下载
 */
export function downloadJson(listings: RentalListing[]): void {
  const content = exportToJson(listings);
  const timestamp = new Date().toISOString().slice(0, 10);
  downloadFile(content, `rental_${timestamp}.json`, 'application/json');
}

/**
 * 触发 CSV 下载
 */
export function downloadCsv(listings: RentalListing[]): void {
  const content = exportToCsv(listings);
  const timestamp = new Date().toISOString().slice(0, 10);
  downloadFile(content, `rental_${timestamp}.csv`, 'text/csv;charset=utf-8');
}

/**
 * 导出为 Markdown 格式
 */
export function exportToMd(listings: RentalListing[]): string {
  const getFullUrl = (listing: RentalListing): string => {
    if (!listing.url) return '#';
    if (listing.url.startsWith('http')) return listing.url;
    if (listing.source === 'lianjia') {
      return `https://m.lianjia.com${listing.url}`;
    }
    return listing.url;
  };

  const lines: string[] = [
    '# 租房信息收集结果',
    '',
    `**收集时间**: ${new Date().toLocaleString('zh-CN')}`,
    `**房源数量**: ${listings.length} 条`,
    '',
    '## 房源列表',
    '',
    '| # | 标题 | 城市 | 区域 | 小区 | 价格 | 类型 | 朝向 | 链接 |',
    '|---|------|------|------|------|------|------|------|------|',
  ];

  listings.forEach((listing, index) => {
    const url = getFullUrl(listing);
    const title = listing.title || '';
    const city = listing.city || '';
    const district = listing.district || '-';
    const community = listing.community || '-';
    const price = listing.price ? `¥${listing.price.toLocaleString()}/月` : '-';
    const rentalType = listing.rentalType || '不限';
    const orientation = listing.orientation || '-';
    const link = `[查看](${url})`;

    lines.push(`| ${index + 1} | ${title} | ${city} | ${district} | ${community} | ${price} | ${rentalType} | ${orientation} | ${link} |`);
  });

  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 详细数据');

  listings.forEach((listing, index) => {
    const url = getFullUrl(listing);
    lines.push('');
    lines.push(`### ${index + 1}. ${listing.title || '无标题'}`);
    lines.push('');
    lines.push(`- **来源**: ${listing.source}`);
    lines.push(`- **城市**: ${listing.city || '-'}`);
    lines.push(`- **区域**: ${listing.district || '-'}`);
    lines.push(`- **小区**: ${listing.community || '-'}`);
    lines.push(`- **地址**: ${listing.address || '-'}`);
    lines.push(`- **价格**: ${listing.price ? `¥${listing.price.toLocaleString()}/月` : '-'}`);
    lines.push(`- **租赁类型**: ${listing.rentalType || '不限'}`);
    lines.push(`- **朝向**: ${listing.orientation || '-'}`);
    lines.push(`- **面积**: ${listing.area ? `${listing.area}㎡` : '-'}`);
    lines.push(`- **户型**: ${listing.roomCount || '-'}`);
    lines.push(`- **楼层**: ${listing.floor || '-'}`);
    if (listing.description) {
      lines.push(`- **描述**: ${listing.description}`);
    }
    lines.push(`- **链接**: [${url}](${url})`);
    lines.push(`- **爬取时间**: ${listing.crawledAt || '-'}`);
  });

  return lines.join('\n');
}

/**
 * 触发 Markdown 下载
 */
export function downloadMd(listings: RentalListing[]): void {
  const content = exportToMd(listings);
  const timestamp = new Date().toISOString().slice(0, 10);
  downloadFile(content, `rental_${timestamp}.md`, 'text/markdown;charset=utf-8');
}

// ============== 去重工具 ==============

/**
 * 根据房源标题和价格去重
 */
export function deduplicateListings(listings: RentalListing[]): RentalListing[] {
  const seen = new Set<string>();

  return listings.filter((listing) => {
    // 使用标题+价格+城市+区域作为唯一键
    const key = `${listing.title}_${listing.price}_${listing.city}_${listing.district}`;

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

// ============== 时间工具 ==============

/**
 * 获取当前时间 ISO 字符串
 */
export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}
