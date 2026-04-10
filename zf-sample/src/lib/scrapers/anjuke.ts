/**
 * 安居客租房爬虫
 * 使用传统 HTML 爬虫方式
 */

import { ANJUKE_CONFIG } from './config';
import { controlledDelay, parsePrice, trimText, generateId, getCurrentTimestamp } from './utils';
import { RentalListing, SearchParams, Orientation, SourcePlatform } from './types';

const PLATFORM: SourcePlatform = 'anjuke';

/**
 * 搜索安居客房源
 */
export async function searchAnjukeListings(params: SearchParams): Promise<RentalListing[]> {
  const limit = params.limit || 20;
  const listings: RentalListing[] = [];

  try {
    // 获取城市 URL
    const cityUrl = ANJUKE_CONFIG.cityUrls[params.city as keyof typeof ANJUKE_CONFIG.cityUrls];

    if (!cityUrl) {
      console.error('不支持的城市:', params.city);
      return listings;
    }

    // 构建筛选参数
    const searchParams = new URLSearchParams();

    // 价格筛选
    if (params.priceMin || params.priceMax) {
      const priceRange = `${params.priceMin || 0}-${params.priceMax || ''}`;
      searchParams.set('price', priceRange);
    }

    // 租赁类型
    if (params.rentalType === '整租') {
      searchParams.set('rent_type', 'whole');
    } else if (params.rentalType === '合租') {
      searchParams.set('rent_type', 'shared');
    }

    // 朝向
    if (params.orientation && params.orientation !== '不限') {
      const orientationMap: Record<string, string> = {
        '东': 'east',
        '南': 'south',
        '西': 'west',
        '北': 'north',
        '南北': 'south_north',
        '东西': 'east_west',
        '东南': 'southeast',
        '西南': 'southwest',
        '东北': 'northeast',
        '西北': 'northwest',
      };
      const orient = orientationMap[params.orientation];
      if (orient) {
        searchParams.set('orientation', orient);
      }
    }

    // 区域
    if (params.district) {
      searchParams.set('area', params.district);
    }

    const baseUrl = cityUrl;
    const url = `${baseUrl}/?${searchParams.toString()}`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': ANJUKE_CONFIG.userAgent,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Cache-Control': 'no-cache',
      },
    });

    if (!response.ok) {
      throw new Error(`安居客请求失败: ${response.status}`);
    }

    const html = await response.text();
    const parsedListings = parseAnjukeHtml(html, params.city);

    listings.push(...parsedListings);

    // 安居客可能需要更长的延迟
    await controlledDelay();
    await controlledDelay();

  } catch (error) {
    console.error('安居客爬虫错误:', error);
  }

  return listings.slice(0, limit);
}

/**
 * 解析安居客 HTML 页面
 */
function parseAnjukeHtml(html: string, city: string): RentalListing[] {
  const listings: RentalListing[] = [];

  try {
    // 尝试匹配 JSON 数据
    const jsonMatch = html.match(/window\.envConfig\s*=\s*({.+?});/);

    if (jsonMatch) {
      try {
        const jsonData = JSON.parse(jsonMatch[1]);
        const houses = jsonData?.listing?.list || jsonData?.houses || [];

        for (const house of houses) {
          listings.push({
            id: generateId(PLATFORM, house.id || house.house_id || ''),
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
            url: house.house_url || `https://www.anjuke.com/prop/view/${house.id}.html`,
            contactName: trimText(house.broker_name || house.contact_name),
            crawledAt: getCurrentTimestamp(),
          });
        }
      } catch {
        // JSON 解析失败，尝试 HTML 解析
      }
    }

    // 备选：从 HTML 中提取
    if (listings.length === 0) {
      // 匹配安居客房源卡片
      const cardPatterns = [
        // 新版安居客
        /class="property-wrapper"[\s\S]*?class="property-title">([^<]*)<[\s\S]*?class="property-price">([^<]*)<[\s\S]*?class="property-info">([^<]*)</g,
        // 旧版安居客
        /class="zu-itemmod"[\s\S]*?class="zu-info"[\s\S]*?class="pri"[^>]*>([^<]*)<[\s\S]*?class="tit"[^>]*>([^<]*)<[\s\S]*?class="loc"[^>]*>([^<]*)</g,
        // 通用卡片
        /class="listing-item"[\s\S]*?class="title">([^<]*)<[\s\S]*?class="price">([^<]*)<[\s\S]*?class="desc">([^<]*)</g,
      ];

      for (const pattern of cardPatterns) {
        let match;
        while ((match = pattern.exec(html)) !== null && listings.length < 50) {
          const title = trimText(match[1] || match[2]);
          const price = parsePrice(match[2] || match[1]);

          if (title && price > 0) {
            listings.push({
              id: generateId(PLATFORM, `anjuke_${listings.length}`),
              title: title,
              source: PLATFORM,
              city: city,
              district: '',
              price: price,
              rentalType: '不限',
              orientation: '不限',
              crawledAt: getCurrentTimestamp(),
            });
          }
        }
      }
    }

  } catch (error) {
    console.error('解析安居客 HTML 错误:', error);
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
    'east': '东',
    'south': '南',
    'west': '西',
    'north': '北',
    'south_north': '南北',
    'east_west': '东西',
    'southeast': '东南',
    'southwest': '西南',
    'northeast': '东北',
    'northwest': '西北',
  };

  return orientationMap[String(orientation).toLowerCase()] || '不限';
}
