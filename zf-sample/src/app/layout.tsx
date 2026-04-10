import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '租房信息收集器',
  description: '从链家、贝壳、安居客收集租房信息',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="bg-gray-900 text-white">{children}</body>
    </html>
  )
}
