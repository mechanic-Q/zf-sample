'use client';

import { useState, FormEvent } from 'react';

interface SearchFormProps {
  onSearch: (params: SearchParams) => void;
  isLoading: boolean;
}

export interface SearchParams {
  city: string;
  district: string;
  priceMin: string;
  priceMax: string;
  rentalType: string;
  orientation: string;
  limit: string;
}

const CITIES = [
  '北京', '上海', '广州', '深圳', '成都', '武汉', '杭州', '南京',
  '西安', '重庆', '天津', '苏州', '长沙', '郑州', '东莞', '佛山',
];

const RENTAL_TYPES = ['不限', '整租', '合租'];

const ORIENTATIONS = ['不限', '东', '南', '西', '北', '南北', '东西', '东南', '西南', '东北', '西北'];

const LIMITS = [10, 20, 30, 50, 100];

export default function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [params, setParams] = useState<SearchParams>({
    city: '北京',
    district: '',
    priceMin: '',
    priceMax: '',
    rentalType: '不限',
    orientation: '不限',
    limit: '20',
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(params);
  };

  const handleChange = (field: keyof SearchParams, value: string) => {
    setParams((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 城市选择 */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          城市 <span className="text-red-500">*</span>
        </label>
        <select
          value={params.city}
          onChange={(e) => handleChange('city', e.target.value)}
          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        >
          {CITIES.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      {/* 区域输入 */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          区域
        </label>
        <input
          type="text"
          value={params.district}
          onChange={(e) => handleChange('district', e.target.value)}
          placeholder="如：朝阳区、海淀区"
          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* 价格区间 */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          价格区间（元/月）
        </label>
        <div className="flex items-center gap-3">
          <input
            type="number"
            value={params.priceMin}
            onChange={(e) => handleChange('priceMin', e.target.value)}
            placeholder="最低价"
            min="0"
            className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <span className="text-gray-500">-</span>
          <input
            type="number"
            value={params.priceMax}
            onChange={(e) => handleChange('priceMax', e.target.value)}
            placeholder="最高价"
            min="0"
            className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* 租赁类型 */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          租赁类型
        </label>
        <div className="flex gap-3">
          {RENTAL_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleChange('rentalType', type)}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                params.rentalType === type
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-300 border border-gray-700 hover:bg-gray-700'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* 朝向 */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          朝向
        </label>
        <select
          value={params.orientation}
          onChange={(e) => handleChange('orientation', e.target.value)}
          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {ORIENTATIONS.map((orient) => (
            <option key={orient} value={orient}>
              {orient}
            </option>
          ))}
        </select>
      </div>

      {/* 收集数量 */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          收集数量
        </label>
        <select
          value={params.limit}
          onChange={(e) => handleChange('limit', e.target.value)}
          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {LIMITS.map((limit) => (
            <option key={limit} value={limit}>
              {limit} 条
            </option>
          ))}
        </select>
      </div>

      {/* 提交按钮 */}
      <button
        type="submit"
        disabled={isLoading}
        className={`w-full py-4 px-6 rounded-lg font-bold text-lg transition-colors ${
          isLoading
            ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            收集ing...
          </span>
        ) : (
          '开始收集'
        )}
      </button>
    </form>
  );
}
