'use client';

import { RentalListing } from '@/lib/scrapers/types';
import { downloadJson, downloadCsv, downloadMd } from '@/lib/scrapers/utils';

interface ResultsListProps {
  listings: RentalListing[];
  errors: { platform: string; message: string }[];
  searchedAt: string;
  onSearchAgain: () => void;
}

const SOURCE_LABELS: Record<string, { label: string; color: string }> = {
  lianjia: { label: '链家', color: 'bg-red-600' },
  beike: { label: '贝壳', color: 'bg-green-600' },
  anjuke: { label: '安居客', color: 'bg-orange-500' },
};

export default function ResultsList({ listings, errors, searchedAt, onSearchAgain }: ResultsListProps) {
  const handleExportJson = () => {
    downloadJson(listings);
  };

  const handleExportCsv = () => {
    downloadCsv(listings);
  };

  const handleExportMd = () => {
    downloadMd(listings);
  };

  const getFullUrl = (listing: RentalListing): string => {
    if (!listing.url) return '#';
    if (listing.url.startsWith('http')) return listing.url;
    if (listing.source === 'lianjia') {
      return `https://m.lianjia.com${listing.url}`;
    }
    if (listing.source === 'beike') {
      return `https://bj.ke.com${listing.url}`;
    }
    if (listing.source === 'anjuke') {
      return `https://bj.zu.anjuke.com${listing.url}`;
    }
    return listing.url;
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* 结果统计和操作栏 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            搜索结果
            <span className="ml-2 text-gray-400">（{listings.length} 条）</span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            搜索时间: {new Date(searchedAt).toLocaleString('zh-CN')}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleExportJson}
            disabled={listings.length === 0}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              listings.length === 0
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            导出 JSON
          </button>
          <button
            onClick={handleExportCsv}
            disabled={listings.length === 0}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              listings.length === 0
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            导出 CSV
          </button>
          <button
            onClick={handleExportMd}
            disabled={listings.length === 0}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              listings.length === 0
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                : 'bg-purple-600 text-white hover:bg-purple-700'
            }`}
          >
            导出 MD
          </button>
          <button
            onClick={onSearchAgain}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg font-medium hover:bg-gray-600 transition-colors"
          >
            重新搜索
          </button>
        </div>
      </div>

      {/* 错误信息 */}
      {errors.length > 0 && (
        <div className="bg-yellow-900/30 border border-yellow-700 rounded-lg p-4">
          <h3 className="font-medium text-yellow-400 mb-2">部分平台获取失败：</h3>
          <ul className="space-y-1">
            {errors.map((err, i) => (
              <li key={i} className="text-sm text-yellow-300">
                <span className="font-medium">{err.platform}:</span> {err.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 结果列表 */}
      {listings.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">未找到符合条件的房源</p>
          <p className="text-gray-500 text-sm mt-2">请尝试调整搜索条件</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-800 text-gray-300">
                <th className="px-4 py-3 text-left font-medium">来源</th>
                <th className="px-4 py-3 text-left font-medium">标题</th>
                <th className="px-4 py-3 text-left font-medium">城市</th>
                <th className="px-4 py-3 text-left font-medium">区域</th>
                <th className="px-4 py-3 text-right font-medium">价格</th>
                <th className="px-4 py-3 text-center font-medium">类型</th>
                <th className="px-4 py-3 text-center font-medium">朝向</th>
                <th className="px-4 py-3 text-left font-medium">小区</th>
                <th className="px-4 py-3 text-center font-medium">链接</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {listings.map((listing, index) => (
                <tr
                  key={listing.id}
                  className={`${index % 2 === 0 ? 'bg-gray-900' : 'bg-gray-900/50'} hover:bg-gray-800`}
                >
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium text-white ${
                        SOURCE_LABELS[listing.source]?.color || 'bg-gray-600'
                      }`}
                    >
                      {SOURCE_LABELS[listing.source]?.label || listing.source}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white">
                    <a
                      href={getFullUrl(listing)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-blue-400 hover:underline"
                      title={listing.title}
                    >
                      <div className="max-w-xs truncate">{listing.title}</div>
                    </a>
                  </td>
                  <td className="px-4 py-3 text-gray-300">{listing.city}</td>
                  <td className="px-4 py-3 text-gray-300">{listing.district || '-'}</td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-green-400 font-medium">
                      ¥{formatPrice(listing.price)}
                    </span>
                    <span className="text-gray-500 text-xs">/月</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        listing.rentalType === '整租'
                          ? 'bg-purple-900/50 text-purple-300'
                          : listing.rentalType === '合租'
                          ? 'bg-blue-900/50 text-blue-300'
                          : 'bg-gray-700 text-gray-300'
                      }`}
                    >
                      {listing.rentalType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-gray-300">
                    {listing.orientation}
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    <div className="max-w-xs truncate" title={listing.community}>
                      {listing.community || '-'}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <a
                      href={getFullUrl(listing)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300"
                      title="在新窗口打开"
                    >
                      🔗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 底部操作栏 */}
      {listings.length > 0 && (
        <div className="flex justify-center gap-4 pt-4 border-t border-gray-700">
          <button
            onClick={handleExportJson}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            导出 JSON（{listings.length} 条）
          </button>
          <button
            onClick={handleExportCsv}
            className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            导出 CSV（{listings.length} 条）
          </button>
          <button
            onClick={handleExportMd}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors"
          >
            导出 MD（{listings.length} 条）
          </button>
        </div>
      )}
    </div>
  );
}
