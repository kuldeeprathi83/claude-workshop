import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "30s", target: 50 },   // ramp up to 50 users
    { duration: "1m",  target: 50 },   // hold
    { duration: "30s", target: 200 },  // spike to 200 users
    { duration: "1m",  target: 200 },  // hold spike
    { duration: "30s", target: 0 },    // ramp down
  ],
  thresholds: {
    http_req_duration: ["p(95)<500"],  // 95% of requests under 500ms
    http_req_failed:   ["rate<0.01"],  // error rate < 1%
  },
};

const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";
const TOKEN    = __ENV.AUTH_TOKEN || "test-jwt-token";

export default function () {
  const headers = {
    Authorization: `Bearer ${TOKEN}`,
    "Content-Type": "application/json",
  };

  // List permits
  const listRes = http.get(`${BASE_URL}/api/permits?page=1`, { headers });
  check(listRes, { "list permits 200": (r) => r.status === 200 });

  // Get single permit (use a known test ID)
  const getRes = http.get(`${BASE_URL}/api/permits/00000000-0000-0000-0000-000000000099`, { headers });
  check(getRes, { "get permit 200 or 404": (r) => [200, 404].includes(r.status) });

  sleep(1);
}
