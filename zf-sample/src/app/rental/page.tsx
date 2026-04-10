'use client';

import { useState } from 'react';
import SearchForm, { SearchParams } from '@/components/rental/SearchForm';
import ResultsList from '@/components/rental/ResultsList';
import { RentalListing } from '@/lib/scrapers/types';

interface SearchError {
  platform: string;
  message: string;
}

export default function RentalPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<RentalListing[]>([]);
  const [errors, setErrors] = useState<SearchError[]>([]);
  const [searchedAt, setSearchedAt] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (params: SearchParams) => {
    setIsLoading(true);
    setErrors([]);
    setHasSearched(true);

    try {
      // 构建请求参数
      const requestParams: Record<string, string | number | undefined> = {
        city: params.city,
        limit: parseInt(params.limit, 10),
      };

      if (params.district) requestParams.district = params.district;
      if (params.priceMin) requestParams.priceMin = parseInt(params.priceMin, 10);
      if (params.priceMax) requestParams.priceMax = parseInt(params.priceMax, 10);
      if (params.rentalType !== '不限') requestParams.rentalType = params.rentalType;
      if (params.orientation !== '不限') requestParams.orientation = params.orientation;

      const response = await fetch('/api/rental/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestParams),
      });

      const data = await response.json();

      if (data.success) {
        setResults(data.data || []);
        setErrors(data.errors || []);
        setSearchedAt(data.searchedAt || new Date().toISOString());
      } else {
        setErrors([{ platform: 'API', message: data.message || '搜索失败' }]);
        setResults([]);
        setSearchedAt(new Date().toISOString());
      }
    } catch (error) {
      console.error('搜索错误:', error);
      setErrors([{ platform: '网络', message: String(error) }]);
      setResults([]);
      setSearchedAt(new Date().toISOString());
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchAgain = () => {
    setResults([]);
    setErrors([]);
    setHasSearched(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* 头部 */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-white">租房信息收集器</h1>
          <p className="text-gray-400 mt-1">
            从链家、贝壳、安居客自动收集租房信息
          </p>
        </div>
      </header>

      {/* 主内容 */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* 搜索表单 */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 sticky top-8">
              <h2 className="text-lg font-semibold text-white mb-4">搜索条件</h2>
              <SearchForm onSearch={handleSearch} isLoading={isLoading} />
            </div>
          </div>

          {/* 结果区域 */}
          <div className="lg:col-span-2">
            {hasSearched ? (
              <ResultsList
                listings={results}
                errors={errors}
                searchedAt={searchedAt}
                onSearchAgain={handleSearchAgain}
              />
            ) : (
              <div className="bg-gray-800 rounded-xl p-12 border border-gray-700 text-center">
                <div className="max-w-md mx-auto">
                  <h2 className="text-xl font-semibold text-white mb-4">
                    准备收集租房信息
                  </h2>
                  <p className="text-gray-400 mb-8">
                    填写左侧搜索条件，点击「开始收集」按钮获取租房信息
                  </p>

                  {/* 平台说明 */}
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="bg-gray-700/50 rounded-lg p-4">
                      <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                        <span className="text-white font-bold text-xs">L</span>
                      </div>
                      <p className="text-gray-300 font-medium">链家</p>
                      <p className="text-gray-500 text-xs mt-1">真实房源</p>
                    </div>
                    <div className="bg-gray-700/50 rounded-lg p-4">
                      <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                        <span className="text-white font-bold text-xs">B</span>
                      </div>
                      <p className="text-gray-300 font-medium">贝壳</p>
                      <p className="text-gray-500 text-xs mt-1">海量选择</p>
                    </div>
                    <div className="bg-gray-700/50 rounded-lg p-4">
                      <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                        <span className="text-white font-bold text-xs">A</span>
                      </div>
                      <p className="text-gray-300 font-medium">安居客</p>
                      <p className="text-gray-500 text-xs mt-1">分类全面</p>
                    </div>
                  </div>

                  {/* 功能说明 */}
                  <div className="mt-8 text-left">
                    <h3 className="text-gray-300 font-medium mb-3">支持的功能：</h3>
                    <ul className="space-y-2 text-sm text-gray-400">
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-0.5">✓</span>
                        按城市、区域、价格筛选
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-0.5">✓</span>
                        支持合租/整租筛选
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-0.5">✓</span>
                        支持房屋朝向筛选
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-0.5">✓</span>
                        自动去重，合并结果
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-0.5">✓</span>
                        导出 JSON/CSV 文件
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* 底部 */}
      <footer className="border-t border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-500 text-sm">
          <p>租房信息收集器 | 仅供学习研究使用</p>
        </div>
      </footer>
    </div>
  );
}
