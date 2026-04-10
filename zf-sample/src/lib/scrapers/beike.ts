/**
 * 贝壳租房爬虫
 * 使用传统 HTML 爬虫方式
 */

import { BEIKE_CONFIG } from './config';
import { controlledDelay, parsePrice, trimText, generateId, getCurrentTimestamp } from './utils';
import { RentalListing, SearchParams, Orientation, SourcePlatform } from './types';

const PLATFORM: SourcePlatform = 'beike';

// 城市拼音映射
const CITY_PY_MAP: Record<string, string> = {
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

/**
 * 搜索贝壳房源
 */
export async function searchBeikeListings(params: SearchParams): Promise<RentalListing[]> {
  const limit = params.limit || 20;
  const listings: RentalListing[] = [];

  try {
    const cityPy = CITY_PY_MAP[params.city] || 'bj';

    // 构建筛选参数
    const searchParams = new URLSearchParams();

    if (params.priceMin) {
      searchParams.set('minPrice', String(params.priceMin));
    }
    if (params.priceMax) {
      searchParams.set('maxPrice', String(params.priceMax));
    }
    if (params.district) {
      searchParams.set('district', params.district);
    }
    if (params.rentalType === '整租') {
      searchParams.set('rentType', 'whole');
    } else if (params.rentalType === '合租') {
      searchParams.set('rentType', 'shared');
    }
    if (params.orientation && params.orientation !== '不限') {
      searchParams.set('orientation', params.orientation);
    }

    const baseUrl = `https://${cityPy}.ke.com/zufang/`;
    const url = `${baseUrl}?${searchParams.toString()}`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': BEIKE_CONFIG.userAgent,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
      },
    });

    if (!response.ok) {
      throw new Error(`贝壳请求失败: ${response.status}`);
    }

    const html = await response.text();
    const parsedListings = parseBeikeHtml(html, params.city);

    listings.push(...parsedListings);

    await controlledDelay();

  } catch (error) {
    console.error('贝壳爬虫错误:', error);
  }

  return listings.slice(0, limit);
}

/**
 * 解析贝壳 HTML 页面
 */
function parseBeikeHtml(html: string, city: string): RentalListing[] {
  const listings: RentalListing[] = [];

  try {
    // 尝试匹配 JSON 数据
    const jsonMatch = html.match(/window\.__INIT_DATA__\s*=\s*({.+?});/);

    if (jsonMatch) {
      try {
        const jsonData = JSON.parse(jsonMatch[1]);
        const houses = jsonData?.data?.list || jsonData?.houses || [];

        for (const house of houses) {
          listings.push({
            id: generateId(PLATFORM, house.house_id || house.id || ''),
            title: trimText(house.title || house.house_title),
            source: PLATFORM,
            city: city,
            district: trimText(house.district_name || house.area_name),
            community: trimText(house.community_name || house.village_name),
            address: trimText(house.address),
            price: parsePrice(house.price || house.rent_price),
            rentalType: house.rent_type === 1 ? '整租' : '合租',
            orientation: convertOrientation(house.orientation),
            area: house.area,
            roomCount: house.room_type || house.layout,
            floor: house.floor,
            description: trimText(house.description),
            url: house.house_url || `https://${city}.ke.com/zufang/detail/${house.house_id}.html`,
            crawledAt: getCurrentTimestamp(),
          });
        }
      } catch { /* JSON parse failed, try HTML */ }
    }

    // 从 HTML 中提取
    if (listings.length === 0) {
      // 提取标题和URL
      const titleRegex = /class="content__list--item--title"[\s\S]*?href="([^"]+)"[^>]*>[\s\S]*?twoline"[^>]*>([^<]+)<\/a>/g;
      // 提取价格
      const priceRegex = /class="content__list--item--price"[^>]*>[\s\S]*?<em>([^<]+)<\/em>/g;
      // 提取描述（区域信息）
      const desRegex = /class="content__list--item--des"[^>]*>([\s\S]*?)<\/p>/g;

      const titles: { url: string; title: string }[] = [];
      const prices: string[] = [];
      const descriptions: string[] = [];

      let match;
      while ((match = titleRegex.exec(html)) !== null && titles.length < 50) {
        titles.push({ url: match[1], title: match[2].trim() });
      }

      while ((match = priceRegex.exec(html)) !== null && prices.length < 50) {
        prices.push(match[1].trim());
      }

      while ((match = desRegex.exec(html)) !== null && descriptions.length < 50) {
        descriptions.push(match[1].trim());
      }

      // 合并数据
      for (let i = 0; i < Math.min(titles.length, prices.length); i++) {
        const desc = descriptions[i] || '';
        // 从描述中提取区域
        const districtMatch = desc.match(/href="[^"]+">([^<]+)<\/a>/);
        const district = districtMatch ? districtMatch[1] : '';

        // 提取户型和面积
        const roomMatch = desc.match(/(\d+)[室间厅]/);

        listings.push({
          id: generateId(PLATFORM, titles[i].url.match(/(\w+)\.html/)?.[1] || `beike_${i}`),
          title: titles[i].title,
          source: PLATFORM,
          city: city,
          district: district,
          community: '',
          address: desc,
          price: parsePrice(prices[i]),
          rentalType: titles[i].title.includes('整租') ? '整租' : titles[i].title.includes('合租') ? '合租' : '不限',
          orientation: '不限',
          area: 0,
          roomCount: roomMatch ? roomMatch[0] : '',
          floor: '',
          description: '',
          url: titles[i].url.startsWith('http') ? titles[i].url : `https://bj.ke.com${titles[i].url}`,
          crawledAt: getCurrentTimestamp(),
        });
      }
    }

  } catch (error) {
    console.error('解析贝壳 HTML 错误:', error);
  }

  return listings;
}

/**
 * 转换朝向
 */
function convertOrientation(orientation: string | number | undefined): Orientation {
  if (!orientation) return '不限';

  const orientationMap: Record<string, Orientation> = {
    '东': '东',
    '南': '南',
    '西': '西',
    '北': '北',
    '南北': '南北',
    '东西': '东西',
    '东南': '东南',
    '西南': '西南',
    '东北': '东北',
    '西北': '西北',
  };

  return orientationMap[String(orientation)] || '不限';
}
