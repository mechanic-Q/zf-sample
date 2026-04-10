/**
 * 租房搜索 API
 * 统一入口，调用三个平台爬虫
 */

import { NextRequest, NextResponse } from 'next/server';
import { searchLianjiaListings } from '@/lib/scrapers/lianjia';
import { searchBeikeListings } from '@/lib/scrapers/beike';
import { searchAnjukeListings } from '@/lib/scrapers/anjuke';
import { deduplicateListings, getCurrentTimestamp } from '@/lib/scrapers/utils';
import { SearchParams, SearchResponse, SourcePlatform, RentalListing } from '@/lib/scrapers/types';

const PLATFORM_TIMEOUT = 30000; // 30秒超时

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 解析搜索参数
    const searchParams: SearchParams = {
      city: body.city || '北京',
      district: body.district,
      priceMin: body.priceMin ? parseInt(body.priceMin, 10) : undefined,
      priceMax: body.priceMax ? parseInt(body.priceMax, 10) : undefined,
      rentalType: body.rentalType || '不限',
      orientation: body.orientation || '不限',
      limit: body.limit ? parseInt(body.limit, 10) : 20,
      sources: body.sources || ['lianjia', 'beike', 'anjuke'],
    };

    // 验证必填参数
    if (!searchParams.city) {
      return NextResponse.json(
        { error: '缺少必填参数: city' },
        { status: 400 }
      );
    }

    // 并行调用三个平台爬虫
    const promises: Promise<{ platform: SourcePlatform; listings: RentalListing[]; error?: string }>[] = [];

    if (!searchParams.sources || searchParams.sources.includes('lianjia')) {
      promises.push(
        Promise.resolve().then(async () => {
          try {
            const listings = await Promise.race([
              searchLianjiaListings(searchParams),
              new Promise<RentalListing[]>((_, reject) =>
                setTimeout(() => reject(new Error('链家请求超时')), PLATFORM_TIMEOUT)
              ),
            ]);
            return { platform: 'lianjia' as SourcePlatform, listings };
          } catch (error) {
            return { platform: 'lianjia' as SourcePlatform, listings: [], error: String(error) };
          }
        })
      );
    }

    if (!searchParams.sources || searchParams.sources.includes('beike')) {
      promises.push(
        Promise.resolve().then(async () => {
          try {
            const listings = await Promise.race([
              searchBeikeListings(searchParams),
              new Promise<RentalListing[]>((_, reject) =>
                setTimeout(() => reject(new Error('贝壳请求超时')), PLATFORM_TIMEOUT)
              ),
            ]);
            return { platform: 'beike' as SourcePlatform, listings };
          } catch (error) {
            return { platform: 'beike' as SourcePlatform, listings: [], error: String(error) };
          }
        })
      );
    }

    if (!searchParams.sources || searchParams.sources.includes('anjuke')) {
      promises.push(
        Promise.resolve().then(async () => {
          try {
            const listings = await Promise.race([
              searchAnjukeListings(searchParams),
              new Promise<RentalListing[]>((_, reject) =>
                setTimeout(() => reject(new Error('安居客请求超时')), PLATFORM_TIMEOUT)
              ),
            ]);
            return { platform: 'anjuke' as SourcePlatform, listings };
          } catch (error) {
            return { platform: 'anjuke' as SourcePlatform, listings: [], error: String(error) };
          }
        })
      );
    }

    // 等待所有爬虫完成
    const results = await Promise.all(promises);

    // 收集结果和错误
    const allListings: RentalListing[] = [];
    const errors: SearchResponse['errors'] = [];

    for (const result of results) {
      allListings.push(...result.listings);
      if (result.error) {
        errors.push({
          platform: result.platform,
          message: result.error,
        });
      }
    }

    // 去重
    const uniqueListings = deduplicateListings(allListings);

    // 限制数量
    const limitedListings = uniqueListings.slice(0, searchParams.limit || 20);

    const response: SearchResponse = {
      success: true,
      data: limitedListings,
      errors,
      total: limitedListings.length,
      searchedAt: getCurrentTimestamp(),
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('搜索 API 错误:', error);
    return NextResponse.json(
      {
        success: false,
        error: '搜索失败',
        message: String(error),
        statusCode: 500,
      },
      { status: 500 }
    );
  }
}

// GET 请求返回支持的参数说明
export async function GET() {
  return NextResponse.json({
    description: '租房信息搜索 API',
    method: 'POST',
    params: {
      city: '城市名称（必填），如"北京"、"上海"',
      district: '区域名称（可选），如"朝阳区"',
      priceMin: '最低价格（可选），单位元',
      priceMax: '最高价格（可选），单位元',
      rentalType: '租赁类型（可选）："合租"、"整租"、"不限"',
      orientation: '朝向（可选）："东"、"南"、"西"、"北"、"南北"、"东西"、"东南"、"西南"、"东北"、"西北"、"不限"',
      limit: '收集数量（可选），默认 20',
      sources: '来源平台（可选）：["lianjia", "beike", "anjuke"]，默认全部',
    },
    cities: ['北京', '上海', '广州', '深圳', '成都', '武汉', '杭州', '南京', '西安', '重庆'],
  });
}
