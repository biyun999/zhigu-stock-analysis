// 智股分析 Service Worker - PWA离线缓存 v4.4 P30
// 注意：CACHE_NAME 每次发布都必须递增（包括只改了 app.js 内容的构建）。
// 静态资源是 cache-first，若 CACHE_NAME 不变、sw.js 字节也不变，浏览器不会重装 SW，
// 已安装的 PWA 会继续命中旧 app.js，用户需要多开一次才能拿到新版本。
// 命名规则：主版本与 CONFIG.VERSION 保持一致，'.N' 为同版本内的构建序号。
const CACHE_NAME = 'zhigu-v5.23.3';
const STATIC_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './echarts.min.js',
  './manifest.json'
];

// API缓存TTL（毫秒）
const API_TTL = {
  'qt.gtimg.cn': 15 * 1000,        // 行情15秒
  'push2.eastmoney.com': 30 * 1000, // 东财数据30秒
  'push2his.eastmoney.com': 60 * 1000, // K线60秒
  '82.push2.eastmoney.com': 30 * 1000,
  'web.ifzq.gtimg.cn': 60 * 1000,   // K线60秒
  'searchapi.eastmoney.com': 120 * 1000, // 搜索2分钟
  'np-anotice-stock.eastmoney.com': 120 * 1000, // 新闻2分钟
  'smartbox.gtimg.cn': 120 * 1000,
  // v5.13: 新增域名TTL（原先未登记，落到默认60秒；proxy/sina此前甚至被误判为非API）
  'proxy.finance.qq.com': 60 * 1000,   // 腾讯K线proxy 60秒
  'finance.qq.com': 60 * 1000,         // 腾讯财经 60秒
  'sinajs.cn': 120 * 1000,             // 新浪JSONP 2分钟
  'sina.com.cn': 120 * 1000            // 新浪财经JSONP 2分钟
};

// 安装时缓存所有静态资源（含本地化ECharts）
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// v4.4 P29: 监听SKIP_WAITING消息，立即激活新SW
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// 激活时清理旧缓存
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// 判断是否为API请求
// v5.13: 补全 proxy.finance.qq.com / sinajs.cn / sina.com.cn / finance.qq.com
// 修复：proxy.finance.qq.com 不含 gtimg.cn，此前被判为非API → 走静态cache-first → K线永久缓存不更新
function isAPI(url) {
  return url.includes('gtimg.cn')
    || url.includes('eastmoney.com')
    || url.includes('push2')
    || url.includes('proxy.finance.qq.com')
    || url.includes('sinajs.cn')
    || url.includes('sina.com.cn')
    || url.includes('finance.qq.com');
}

// 获取API的TTL
function getTTL(url) {
  for (const domain in API_TTL) {
    if (url.includes(domain)) return API_TTL[domain];
  }
  return 60 * 1000; // 默认60秒
}

// stale-while-revalidate策略：
// 1. 有缓存且未过期 → 立即返回缓存，同时后台更新
// 2. 有缓存但已过期 → 返回缓存（标注stale），同时后台更新
// 3. 无缓存 → 走网络，成功后缓存
// 4. 网络失败且无缓存 → 返回离线提示
self.addEventListener('fetch', event => {
  const url = event.request.url;
  
  // 只处理GET请求
  if (event.request.method !== 'GET') return;
  
  // 静态资源：cache-first（ECharts/HTML/CSS/JS）
  // v5.13: 去掉 `|| url.startsWith('http')`，只缓存同源静态资源。
  // 跨域非API请求（如新浪JSONP脚本）不拦截、不缓存，交给浏览器原生处理。
  if (!isAPI(url) && url.startsWith(self.location.origin)) {
    event.respondWith(
      caches.match(event.request).then(cached => {
        if (cached) {
          // 后台更新
          fetch(event.request).then(response => {
            if (response.ok) {
              caches.open(CACHE_NAME).then(cache => cache.put(event.request, response));
            }
          }).catch(() => {});
          return cached;
        }
        return fetch(event.request).then(response => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        }).catch(() => {
          // 离线fallback
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('Offline', { status: 503 });
        });
      })
    );
    return;
  }
  
  // API请求：stale-while-revalidate
  if (isAPI(url)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async cache => {
        let cachedResponse = await cache.match(event.request);
        const now = Date.now();
        const ttl = getTTL(url);
        
        // 后台更新函数
        const fetchAndCache = async () => {
          try {
            const response = await fetch(event.request);
            if (response.ok) {
              // 存储时附带时间戳
              const cloned = response.clone();
              const headers = new Headers(cloned.headers);
              headers.append('x-sw-cache-time', now.toString());
              headers.append('x-sw-cache-ttl', ttl.toString());
              const cachedWithTime = new Response(cloned.body, {
                status: cloned.status,
                statusText: cloned.statusText,
                headers: headers
              });
              cache.put(event.request, cachedWithTime);
            }
            return response;
          } catch (e) {
            return null;
          }
        };
        
        // v5.13: 缓存状态校验——缓存里若存过 503/异常响应，直接删掉走网络，不再返回坏数据
        if (cachedResponse && cachedResponse.status !== 200) {
          try { await cache.delete(event.request); } catch (eDel) {}
          cachedResponse = null;
        }

        if (cachedResponse) {
          const cacheTime = parseInt(cachedResponse.headers.get('x-sw-cache-time') || '0');
          const age = now - cacheTime;
          const isStale = age > ttl;
          
          // 后台静默更新（不阻塞响应）
          fetchAndCache();
          
          // 返回缓存数据（即使过期也返回，总比没有好）
          if (isStale) {
            // 在响应头标注数据已过期，前端可据此提示
            const headers = new Headers(cachedResponse.headers);
            headers.append('x-sw-stale', 'true');
            headers.append('x-sw-cache-age', age.toString());
            return new Response(cachedResponse.body, {
              status: cachedResponse.status,
              statusText: cachedResponse.statusText,
              headers: headers
            });
          }
          return cachedResponse;
        }
        
        // 无缓存，走网络
        const networkResponse = await fetchAndCache();
        if (networkResponse) return networkResponse;
        
        // 完全离线且无缓存
        return new Response(JSON.stringify({
          rc: 0,
          offline: true,
          message: '当前网络不可用，且无本地缓存数据'
        }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' }
        });
      })
    );
  }
});
