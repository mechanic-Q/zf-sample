/**
 * 链家租房爬虫
 * 使用链家移动端 Web 页面，无需 cookies
 */

import { LIANJIA_CONFIG, CITY_NAME_TO_PY } from './config';
import { controlledDelay, parsePrice, trimText, generateId, getCurrentTimestamp } from './utils';
import { RentalListing, SearchParams, Orientation, SourcePlatform } from './types';

const PLATFORM: SourcePlatform = 'lianjia';

/**
 * 搜索链家房源
 */
export async function searchLianjiaListings(params: SearchParams): Promise<RentalListing[]> {
  const limit = params.limit || 20;
  const listings: RentalListing[] = [];

  try {
    // 获取城市拼音
    const cityPy = CITY_NAME_TO_PY[params.city] || 'bj';

    // 使用移动端 WebView 方式抓取列表页
    const listUrl = `https://m.lianjia.com/chuzu/${cityPy}/zufang/`;

    // 构建筛选参数
    const searchParams = new URLSearchParams();
    if (params.district) {
      // 链家移动端使用区域名称作为筛选参数
      searchParams.set('districtName', params.district);
    }
    if (params.priceMin) {
      searchParams.set('price', `${params.priceMin}`);
    }
    if (params.priceMax) {
      // 链家价格区间格式：min_max
      if (params.priceMin) {
        searchParams.set('price', `${params.priceMin}_${params.priceMax}`);
      } else {
        searchParams.set('price', `0_${params.priceMax}`);
      }
    }
    if (params.rentalType === '整租') {
      searchParams.set('rentType', 'whole');
    } else if (params.rentalType === '合租') {
      searchParams.set('rentType', 'shared');
    }

    const fullUrl = `${listUrl}?${searchParams.toString()}`;

    // 使用 fetch 获取页面
    const response = await fetch(fullUrl, {
      headers: {
        'User-Agent': LIANJIA_CONFIG.userAgent,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9',
      },
    });

    if (!response.ok) {
      throw new Error(`链家请求失败: ${response.status}`);
    }

    const html = await response.text();

    // 解析 HTML 获取房源列表
    // 链家移动端页面结构
    const parsedListings = parseLianjiaHtml(html, params.city);

    listings.push(...parsedListings);

    // 控制请求间隔
    await controlledDelay();

  } catch (error) {
    console.error('链家爬虫错误:', error);
    // 返回空数组而不是抛出错误，让主程序继续
  }

  // 限制返回数量
  return listings.slice(0, limit);
}

/**
 * 解析链家 HTML 页面
 */
function parseLianjiaHtml(html: string, city: string): RentalListing[] {
  const listings: RentalListing[] = [];

  try {
    // 尝试多种模式匹配链家数据
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let houses: any[] = [];

    // 模式1: var listData = JSON.parse(JSON.stringify([...]))
    // 使用更宽松的匹配来捕获整个数组
    const pattern1 = /var listData\s*=\s*JSON\.parse\(JSON\.stringify\(\[(.+)\]\)\)/s;
    const match1 = html.match(pattern1);
    if (match1) {
      try {
        houses = JSON.parse('[' + match1[1] + ']');
      } catch { /* ignore */ }
    }

    // 模式2: window.__INIT_STATE__
    if (houses.length === 0) {
      const match2 = html.match(/window\.__INIT_STATE__\s*=\s*({.+?});/s);
      if (match2) {
        try {
          const jsonData = JSON.parse(match2[1]);
          houses = jsonData?.houses?.list || jsonData?.list || jsonData?.data || [];
        } catch { /* ignore */ }
      }
    }

    // 模式3: 直接查找 house_title 或 house_code 模式
    if (houses.length === 0) {
      const houseMatches = html.matchAll(/"house_title":"([^"]+)".*?"house_code":"([^"]+)"/g);
      for (const m of houseMatches) {
        houses.push({
          house_title: m[1],
          house_code: m[2],
        });
        if (houses.length >= 50) break;
      }
    }

    if (houses.length > 0) {
      for (const house of houses) {
        listings.push({
          id: generateId(PLATFORM, house.house_code || house.house_id || house.id || ''),
          title: trimText(house.house_title || house.title),
          source: PLATFORM,
          city: city,
          district: trimText(house.hdic_district_name || house.district_name),
          community: trimText(house.hdic_resblock_name || house.community_name),
          address: trimText(house.address),
          price: parsePrice(house.rent_price_listing || house.rent_price || house.price),
          rentalType: house.rent_type === '200600000001' ? '整租' : house.rent_type === '200600000002' ? '合租' : '不限',
          orientation: convertOrientation(house.frame_orientation || house.orientation),
          area: parseFloat(house.rent_area || house.area || '0'),
          roomCount: house.house_layout || house.room_type,
          floor: house.floor_level,
          totalFloors: parseInt(house.floor_total || '0', 10),
          description: trimText(house.description),
          url: house.house_url || `https://m.lianjia.com/chuzu/${city}/zufang/${house.house_code || house.house_id}.html`,
          crawledAt: getCurrentTimestamp(),
        });
      }
    }

    // 备选：直接从 HTML 中提取
    if (listings.length === 0) {
      // 尝试匹配房源卡片
      const cardRegex = /class="house-item"[\s\S]*?data-src="([^"]*)"[\s\S]*?class="title">([^<]*)<[\s\S]*?class="price">([^<]*)</g;
      let match;

      while ((match = cardRegex.exec(html)) !== null && listings.length < 50) {
        listings.push({
          id: generateId(PLATFORM, `card_${listings.length}`),
          title: trimText(match[2]),
          source: PLATFORM,
          city: city,
          district: '',
          price: parsePrice(match[3]),
          rentalType: '不限',
          orientation: '不限',
          crawledAt: getCurrentTimestamp(),
        });
      }
    }

  } catch (error) {
    console.error('解析链家 HTML 错误:', error);
  }

  return listings;
}

/**
 * 转换朝向
 */
function convertOrientation(orientation: string | number): Orientation {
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
    '1': '南',
    '2': '北',
    '3': '东',
    '4': '西',
    '5': '南北',
  };

  return orientationMap[String(orientation)] || '不限';
}

/**
 * 获取链家城市列表
 */
export async function getLianjiaCities(): Promise<{ id: string; name: string }[]> {
  // 返回常用城市
  return [
    { id: '110000', name: '北京' },
    { id: '310000', name: '上海' },
    { id: '440100', name: '广州' },
    { id: '440300', name: '深圳' },
    { id: '510100', name: '成都' },
    { id: '420100', name: '武汉' },
    { id: '330100', name: '杭州' },
    { id: '320100', name: '南京' },
    { id: '610100', name: '西安' },
    { id: '500000', name: '重庆' },
  ];
}
