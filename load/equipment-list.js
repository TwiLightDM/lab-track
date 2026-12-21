import http from 'k6/http';

const rate = 50;
const warmupSeconds = 30;
const measurementSeconds = 180;
const expectedEquipmentCount = 10000;
const baseUrl = (__ENV.BASE_URL || 'http://localhost:9080').replace(/\/+$/, '');
const url = `${baseUrl}/api/v1/equipments?page=1&limit=${expectedEquipmentCount}`;
const successStatus = http.expectedStatuses(200);

function requestParams() {
    return {
        headers: { Authorization: `Bearer ${__ENV.ACCESS_TOKEN}` },
        responseCallback: successStatus,
        redirects: 0,
        timeout: '5s',
    };
}

export const options = {
    discardResponseBodies: true,
    summaryTrendStats: ['p(50)', 'p(95)', 'p(99)'],
    scenarios: {
        warmup: {
            executor: 'constant-arrival-rate',
            rate,
            timeUnit: '1s',
            duration: `${warmupSeconds}s`,
            preAllocatedVUs: 50,
            maxVUs: 250,
            gracefulStop: '0s',
        },
        measurement: {
            executor: 'constant-arrival-rate',
            rate,
            timeUnit: '1s',
            startTime: `${warmupSeconds}s`,
            duration: `${measurementSeconds}s`,
            preAllocatedVUs: 50,
            maxVUs: 250,
            gracefulStop: '5s',
        },
    },
    thresholds: {
        'http_req_duration{scenario:measurement}': ['p(95)<=300'],
        // Include measurement-only waiting and receiving percentiles in the k6 summary.
        'http_req_waiting{scenario:measurement}': ['p(95)>=0'],
        'http_req_receiving{scenario:measurement}': ['p(95)>=0'],
        'http_req_failed{scenario:measurement}': ['rate<0.01'],
        'http_reqs{scenario:measurement}': [`count>=${rate * measurementSeconds}`],
        'dropped_iterations{scenario:measurement}': ['count==0'],
    },
};

export function setup() {
    if (!__ENV.ACCESS_TOKEN) {
        throw new Error('Set ACCESS_TOKEN to a valid API access token.');
    }

    const response = http.get(url, { ...requestParams(), responseType: 'text' });
    if (response.status !== 200) {
        throw new Error(`Equipment preflight returned HTTP ${response.status}.`);
    }
    const { items: equipment, total } = response.json();
    if (!Array.isArray(equipment) || equipment.length !== expectedEquipmentCount || total !== expectedEquipmentCount) {
        throw new Error(`Equipment preflight expected ${expectedEquipmentCount} records.`);
    }
}

export default function () {
    http.get(url, requestParams());
}
