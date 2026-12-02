// Simulates signed-in students browsing Make Michigan, to find how many can use the site at once.
// Read-only: it never pins, wishlists or edits anything.
//
// Run on the EC2 host, inside the Docker network so it can reach the backend directly. Run it once per user count (VUS),
// raising it each time (10, 25, 50, 100, 200) and comparing the results:
//   docker run --rm -i --network <compose-network> -e REMOTE_USER=<existing uniqname> -e VUS=25 grafana/k6 run - < loadtest/k6-browse.js
//
// REMOTE_USER must be an existing profile: the backend creates a new profile for any username it hasn't seen.

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = __ENV.BASE_URL || 'http://backend:80/api';
const USER = __ENV.REMOTE_USER;

export const options = {
    vus: Number(__ENV.VUS || 10),
    duration: __ENV.DURATION || '2m',
    thresholds: {
        http_req_failed: ['rate<0.01'], // under 1% errors
        http_req_duration: ['p(95)<1000'], // 95% of requests under 1 second
        // A threshold per page makes k6 print each page's timings separately, so a slow one stands out.
        ...Object.fromEntries(
            ['setup', 'me', 'equipment catalog', 'pins', 'equipment search', 'equipment detail', 'makerspace catalog', 'makerspace detail', 'credential detail', 'credential prereqs']
                .map((name) => [`http_req_duration{name:${name}}`, ['max>=0']]),
        ),
    },
};

const params = (name) => ({ headers: { 'X-Remote-User': USER }, tags: { name } });

// Lists come back either paginated ({ results: [...] }) or as a plain array.
const rows = (res) => {
    const body = res.json();
    return Array.isArray(body) ? body : body.results || [];
};

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Like a person reading the page before clicking again.
const think = () => sleep(2 + Math.random() * 3);

export function setup() {
    if (!USER) throw new Error('Set REMOTE_USER to an existing uniqname.');

    const me = http.get(`${BASE}/me/`, params('setup'));
    if (me.status !== 200) throw new Error(`/me/ returned ${me.status}; check REMOTE_USER and BASE_URL.`);

    const equipment = rows(http.get(`${BASE}/view-equipment-cards/?limit=100`, params('setup')));
    const makerspaces = rows(http.get(`${BASE}/view-makerspace-cards/`, params('setup')));
    const credentialModels = rows(http.get(`${BASE}/credential-models/`, params('setup')));

    return {
        userId: me.json().user_id,
        equipmentIds: equipment.map((e) => e.equipment_id),
        makerspaceIds: makerspaces.map((m) => m.makerspace_id),
        credentialModelIds: credentialModels.map((c) => c.credential_model_id),
    };
}

const SEARCHES = ['laser', 'printer', 'mill', 'saw', 'lathe', 'drill', 'weld', 'cnc'];

// One iteration is one short visit: open the site, browse the catalogs, search, and open a few detail pages.
export default function (data) {
    const ok = (res) => check(res, { 'status 2xx': (r) => r.status >= 200 && r.status < 300 });

    ok(http.get(`${BASE}/me/`, params('me')));
    think();

    // Equipment catalog: the card list plus the user's pins.
    ok(http.get(`${BASE}/view-equipment-cards/?ordering=equipment_type&limit=12`, params('equipment catalog')));
    ok(http.get(`${BASE}/profiles/${data.userId}/pinned-equipment/`, params('pins')));
    think();

    // A search, as sent after the user stops typing.
    ok(http.get(`${BASE}/view-equipment-cards/?search=${pick(SEARCHES)}&ordering=equipment_type&limit=12`, params('equipment search')));
    think();

    if (data.equipmentIds.length) {
        ok(http.get(`${BASE}/view-equipment-detail-pages/${pick(data.equipmentIds)}/`, params('equipment detail')));
        think();
    }

    ok(http.get(`${BASE}/view-makerspace-cards/`, params('makerspace catalog')));
    think();

    if (data.makerspaceIds.length) {
        ok(http.get(`${BASE}/view-makerspace-detail-pages/${pick(data.makerspaceIds)}/`, params('makerspace detail')));
        think();
    }

    if (data.credentialModelIds.length) {
        const id = pick(data.credentialModelIds);
        ok(http.get(`${BASE}/credential-models/${id}/`, params('credential detail')));
        ok(http.get(`${BASE}/credential-model-prereqs/`, params('credential prereqs')));
        think();
    }
}
