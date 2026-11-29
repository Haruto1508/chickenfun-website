/**
 * ==============================================================================
 * 🍗 CHICKENFUN - LIGHTWEIGHT NODE.JS API LOAD & PERFORMANCE RUNNER
 * ==============================================================================
 * Chạy kiểm thử hiệu năng API tức thì trên môi trường Local / CI mà không cần cài thêm tool.
 * Hỗ trợ đo lường:
 * - Thông lượng (Throughput - Requests per second / RPS)
 * - Độ trễ phản hồi (Latency: Min, Max, Avg, p50, p90, p95, p99)
 * - Tỷ lệ lỗi (Error Rate) và phân bố HTTP Status Code
 * ==============================================================================
 */

const BASE_URL = process.env.API_GATEWAY_URL || 'http://localhost:8080';
const CONCURRENCY = parseInt(process.env.CONCURRENCY || '20', 10);
const DURATION_SECONDS = parseInt(process.env.DURATION || '10', 10);

const ENDPOINTS = [
  {
    name: 'Get All Products (Unpaged)',
    url: `${BASE_URL}/api/v1/products`,
    method: 'GET',
    headers: { 'X-User-Role': 'CUSTOMER' }
  },
  {
    name: 'Get Products Paged (page=0, size=10)',
    url: `${BASE_URL}/api/v1/products/paged?page=0&size=10`,
    method: 'GET',
    headers: { 'X-User-Role': 'CUSTOMER' }
  },
  {
    name: 'Get Active Vouchers',
    url: `${BASE_URL}/api/v1/vouchers`,
    method: 'GET',
    headers: { 'X-User-Role': 'CUSTOMER' }
  }
];

function calculatePercentile(sortedArray, percentile) {
  if (sortedArray.length === 0) return 0;
  const index = Math.ceil((percentile / 100) * sortedArray.length) - 1;
  return sortedArray[Math.max(0, Math.min(index, sortedArray.length - 1))];
}

async function runBenchmarkForEndpoint(endpoint) {
  console.log(`\n--------------------------------------------------------------`);
  console.log(`🚀 Bắt đầu Benchmark: [${endpoint.method}] ${endpoint.name}`);
  console.log(`🎯 URL:         ${endpoint.url}`);
  console.log(`👥 Concurrency: ${CONCURRENCY} virtual users`);
  console.log(`⏱️ Thời lượng:  ${DURATION_SECONDS} giây`);
  console.log(`--------------------------------------------------------------`);

  const latencies = [];
  const statusCounts = {};
  let successCount = 0;
  let failCount = 0;

  const endTime = Date.now() + DURATION_SECONDS * 1000;
  let running = true;

  async function worker() {
    while (running && Date.now() < endTime) {
      const start = performance.now();
      try {
        const res = await fetch(endpoint.url, {
          method: endpoint.method,
          headers: endpoint.headers,
          body: endpoint.body ? JSON.stringify(endpoint.body) : undefined
        });

        const duration = performance.now() - start;
        latencies.push(duration);

        statusCounts[res.status] = (statusCounts[res.status] || 0) + 1;
        if (res.ok) {
          successCount++;
        } else {
          failCount++;
        }
      } catch (err) {
        const duration = performance.now() - start;
        latencies.push(duration);
        failCount++;
        statusCounts['CONN_ERROR'] = (statusCounts['CONN_ERROR'] || 0) + 1;
      }
    }
  }

  // Khởi động đồng thời các workers giả lập người dùng ảo (VUs)
  const workers = Array.from({ length: CONCURRENCY }, () => worker());
  await Promise.all(workers);
  running = false;

  latencies.sort((a, b) => a - b);
  const totalRequests = latencies.length;
  const rps = (totalRequests / DURATION_SECONDS).toFixed(2);
  const avgLatency = latencies.length > 0
    ? (latencies.reduce((a, b) => a + b, 0) / latencies.length).toFixed(2)
    : 0;

  const minLatency = latencies.length > 0 ? latencies[0].toFixed(2) : 0;
  const maxLatency = latencies.length > 0 ? latencies[latencies.length - 1].toFixed(2) : 0;
  const p50 = calculatePercentile(latencies, 50).toFixed(2);
  const p90 = calculatePercentile(latencies, 90).toFixed(2);
  const p95 = calculatePercentile(latencies, 95).toFixed(2);
  const p99 = calculatePercentile(latencies, 99).toFixed(2);
  const errorRate = totalRequests > 0 ? ((failCount / totalRequests) * 100).toFixed(2) : 0;

  console.log(`\n📊 KẾT QUẢ HIỆU NĂNG:`);
  console.log(`  • Tổng số requests:    ${totalRequests}`);
  console.log(`  • Requests thành công: ${successCount} ✅`);
  console.log(`  • Requests thất bại:   ${failCount} ${failCount > 0 ? '❌' : ''}`);
  console.log(`  • Tỷ lệ lỗi:           ${errorRate}%`);
  console.log(`  • Thông lượng (RPS):   ${rps} req/sec`);
  console.log(`\n⏱️ THỐNG KÊ ĐỘ TRỄ (LATENCY):`);
  console.log(`  • Nhanh nhất (Min):    ${minLatency} ms`);
  console.log(`  • Trung bình (Avg):    ${avgLatency} ms`);
  console.log(`  • 50% người dùng (p50): ${p50} ms`);
  console.log(`  • 90% người dùng (p90): ${p90} ms`);
  console.log(`  • 95% người dùng (p95): ${p95} ms (Chỉ số SLA chính)`);
  console.log(`  • 99% người dùng (p99): ${p99} ms (Trường hợp tải đỉnh)`);
  console.log(`  • Chậm nhất (Max):     ${maxLatency} ms`);

  console.log(`\n🏷️ PHÂN BỐ HTTP STATUS CODES:`);
  for (const [status, count] of Object.entries(statusCounts)) {
    console.log(`    [${status}]: ${count} requests (${((count / totalRequests) * 100).toFixed(1)}%)`);
  }
}

async function main() {
  console.log(`==============================================================`);
  console.log(`🍗 CHICKENFUN - PERFORMANCE & LOAD TESTING SUITE`);
  console.log(`==============================================================`);
  console.log(`Mục tiêu Backend: ${BASE_URL}`);

  // Thử ping kiểm tra backend có đang online không
  try {
    const probe = await fetch(`${BASE_URL}/api/v1/products`, { signal: AbortSignal.timeout(2000) });
    console.log(`✅ Backend Gateway đang hoạt động (HTTP ${probe.status})!`);
  } catch (e) {
    console.warn(`⚠️ Cảnh báo: Không thể kết nối tới ${BASE_URL}. Backend có thể chưa khởi động.`);
    console.warn(`👉 Hãy đảm bảo Docker Compose hoặc Backend Gateway (:8080) đang chạy.`);
    console.warn(`   (Ví dụ: docker compose up -d)\n`);
  }

  for (const ep of ENDPOINTS) {
    await runBenchmarkForEndpoint(ep);
  }

  console.log(`\n==============================================================`);
  console.log(`✅ HOÀN THÀNH TẤT CẢ KỊCH BẢN LOAD TEST`);
  console.log(`==============================================================\n`);
}

main();
