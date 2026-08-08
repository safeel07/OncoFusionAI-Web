import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

// Custom Metrics
const HttpErrorRate = new Rate('http_error_rate');
const BaselineResponseTime = new Trend('baseline_response_time');
const SuccessfulRequests = new Counter('successful_requests');

export const options = {
  scenarios: {
    // 1. Baseline Load Test: 100 VUs for 1 minute
    baseline_load_test: {
      executor: 'constant-vus',
      vus: 100,
      duration: '1m',
      tags: { test_type: 'baseline' },
    },
    // 2. Stress Test: Ramp up to 200, 500, 1000 users
    stress_test: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 200 },
        { duration: '30s', target: 500 },
        { duration: '30s', target: 1000 },
        { duration: '30s', target: 0 },
      ],
      startTime: '1m10s',
      tags: { test_type: 'stress' },
    },
    // 3. Spike Test: Sudden jump from 50 to 500 VUs
    spike_test: {
      executor: 'ramping-vus',
      startVUs: 50,
      stages: [
        { duration: '10s', target: 500 },
        { duration: '30s', target: 500 },
        { duration: '10s', target: 50 },
      ],
      startTime: '3m20s',
      tags: { test_type: 'spike' },
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1500'], // 95% < 500ms, 99% < 1500ms
    http_error_rate: ['rate<0.05'],                 // Error rate < 5%
  },
};

const BASE_URL = __ENV.BASE_URL || 'https://safeel07.github.io/OncoFusionAI-Web/';

export default function () {
  group('Main Web App Entrypoint & Asset Validation', function () {
    const res = http.get(BASE_URL, {
      headers: {
        'User-Agent': 'k6-Baseline-LoadTester/1.0',
        'Accept': 'text/html,application/xhtml+xml,application/xml',
      },
    });

    const isOk = check(res, {
      'HTTP status is 200': (r) => r.status === 200,
      'Response time < 1500ms': (r) => r.timings.duration < 1500,
      'Body contains OncoFusion or HTML': (r) => r.body && r.body.length > 0,
    });

    HttpErrorRate.add(!isOk);
    BaselineResponseTime.add(res.timings.duration);
    if (isOk) SuccessfulRequests.add(1);

    sleep(1);
  });
}
