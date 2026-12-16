export const DEMO_STORAGE_KEY = 'civictrace_demo_v4';
export const CATEGORIES_STORAGE_KEY = 'civictrace_categories_v1';
export const DEFAULT_CATEGORIES = [
    'Jalan',
    'Jembatan',
    'Drainase',
    'Lampu Jalan',
    'Trotoar',
];
export const BANJAR_BOUNDS = {
    minLat: -7.435,
    maxLat: -7.315,
    minLng: 108.485,
    maxLng: 108.62,
};
export const BANJAR_DISTRICTS = [
    'Kecamatan Banjar',
    'Kecamatan Pataruman',
    'Kecamatan Purwaharja',
    'Kecamatan Langensari',
];
export function isWithinBanjarBounds(lat, lng) {
    return (Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= BANJAR_BOUNDS.minLat &&
        lat <= BANJAR_BOUNDS.maxLat &&
        lng >= BANJAR_BOUNDS.minLng &&
        lng <= BANJAR_BOUNDS.maxLng);
}
/**
 * Transparent rule for recurring infrastructure issues:
 * A location is flagged as "Berulang" when it has >= 2 incidents
 * with type === 'Kerusakan' recorded at the same location.
 */
export function getDamageIncidentCount(item) {
    return item.incidents.filter((inc) => inc.type === 'Kerusakan').length;
}
export function isRecurringLocation(item) {
    return getDamageIncidentCount(item) >= 2;
}
/**
 * Active recurring rule:
 * Returns true only when a location has >= 2 damage incidents AND
 * has not yet been resolved (condition !== 'Baik' && resolutionStatus !== 'Selesai').
 */
export function isActiveRecurringLocation(item) {
    return (getDamageIncidentCount(item) >= 2 &&
        item.condition !== 'Baik' &&
        item.resolutionStatus !== 'Selesai');
}

export const SEED_INFRASTRUCTURES = [
    {
        id: 'infra-jalan-nasional',
        name: 'Jalan Raya Nasional KM 14',
        category: 'Jalan',
        address: 'Jl. Raya Nasional KM 14',
        district: 'Kecamatan Purwaharja',
        lat: -7.3595,
        lng: 108.5236,
        condition: 'Rusak Berat',
        resolutionStatus: 'Dilaporkan',
        lastUpdated: '2026-03-21',
        thumbnailUrl: '/images/road-before.jpg',
        beforePhotoUrl: '/images/road-before.jpg',
        afterPhotoUrl: '',
        beforeCaption: 'Lubang beruntun pada jalur arteri utama KM 14 dengan genangan air',
        afterCaption: '',
        summary: 'Ruas arteri penghubung antarkota yang mengalami kerusakan lapis permukaan akibat drainase bahu jalan tersumbat dan tonase tinggi.',
        incidents: [
            {
                id: 'inc-jrn-01',
                date: '2026-03-21',
                title: 'Lubang Dalam Jalur Arteri Arah Timur',
                description: 'Terdapat lubang berdiameter sekitar 50 cm di lajur kanan yang membahayakan pengendara sepeda motor pada malam hari dan saat hujan.',
                type: 'Kerusakan',
                condition: 'Rusak Berat',
                resolutionStatus: 'Dilaporkan',
                reporter: 'Hendra Wijaya',
                category: 'Jalan',
                photoUrl: '/images/road-before.jpg',
                statusHistory: [
                    {
                        status: 'Dilaporkan',
                        note: 'Laporan diterima dan menunggu verifikasi administrator.',
                        at: '2026-03-21T08:15:00.000Z',
                        by: 'Hendra Wijaya',
                    },
                ],
            },
        ],
    },
    {
        id: 'infra-jembatan-banjar',
        name: 'Jembatan 1 Banjar',
        category: 'Jembatan',
        address: 'Jl. Letjen Suwarto, Banjar',
        district: 'Kecamatan Banjar',
        lat: -7.3708,
        lng: 108.5342,
        condition: 'Rusak Ringan',
        resolutionStatus: 'Dalam Penanganan',
        lastUpdated: '2026-03-14',
        thumbnailUrl: '/images/bridge-before.jpg',
        beforePhotoUrl: '/images/bridge-before.jpg',
        afterPhotoUrl: '',
        beforeCaption: 'Kondisi sambungan ekspansi dan permukaan aspal oprit jembatan saat laporan tercatat',
        afterCaption: '',
        summary: 'Jembatan penghubung utama pusat Kota Banjar yang sedang menjalani pengerukan lapis aus dan pelapisan ulang oprit timur.',
        incidents: [
            {
                id: 'inc-jb-01',
                date: '2026-03-14',
                title: 'Pengelupasan Aspal Oprit Sisi Timur',
                description: 'Lapisan aspal pada titik oprit timur mengelupas setelah curah hujan tinggi selama sepekan. Saat ini masuk tahap pelapisan ulang.',
                type: 'Kerusakan',
                condition: 'Rusak Ringan',
                resolutionStatus: 'Dalam Penanganan',
                reporter: 'Siti Rahmawati',
                category: 'Jembatan',
                photoUrl: '/images/bridge-before.jpg',
                verifiedAt: '2026-03-15T09:00:00.000Z',
                verifiedBy: 'Administrator CivicTrace',
                followUpNote: 'Rambu pengaman terpasang; tim Bina Marga sedang melakukan pengerukan lapis aus sebelum pelapisan hotmix.',
                statusHistory: [
                    {
                        status: 'Dilaporkan',
                        note: 'Laporan diterima dan menunggu verifikasi administrator.',
                        at: '2026-03-14T14:20:00.000Z',
                        by: 'Siti Rahmawati',
                    },
                    {
                        status: 'Diverifikasi',
                        note: 'Laporan tervalidasi melalui survei lapangan dan masuk prioritas penanganan.',
                        at: '2026-03-15T09:00:00.000Z',
                        by: 'Administrator CivicTrace',
                    },
                    {
                        status: 'Dalam Penanganan',
                        note: 'Tim Bina Marga mulai melakukan pengerukan aspal terkelupas di oprit timur.',
                        at: '2026-03-16T08:45:00.000Z',
                        by: 'Administrator CivicTrace',
                    },
                ],
            },
        ],
    },
    {
        id: 'infra-jalan-merdeka',
        name: 'Jalan Merdeka',
        category: 'Jalan',
        address: 'Jl. Merdeka No. 42',
        district: 'Kecamatan Banjar',
        lat: -7.3682,
        lng: 108.5398,
        condition: 'Baik',
        resolutionStatus: 'Selesai',
        lastUpdated: '2026-02-14',
        thumbnailUrl: '/images/street-good.jpg',
        beforePhotoUrl: '/images/road-before.jpg',
        afterPhotoUrl: '/images/street-good.jpg',
        beforeCaption: 'Permukaan jalan retak buaya sebelum pengaspalan hotmix',
        afterCaption: 'Kondisi mulus dengan marka jalan baru setelah perbaikan selesai',
        summary: 'Koridor jalan protokol pusat pemerintahan yang telah menjalani overlay aspal hotmix dan pengecatan ulang marka jalan.',
        incidents: [
            {
                id: 'inc-jm-01',
                date: '2026-02-12',
                title: 'Perbaikan Overlay Hotmix dan Marka Jalan',
                description: 'Pengaspalan ulang sepanjang 180 meter pada ruas yang sebelumnya mengalami retak buaya telah tuntas dan lulus uji kerataan permukaan.',
                type: 'Perbaikan',
                condition: 'Baik',
                resolutionStatus: 'Selesai',
                reporter: 'Rudi Santoso',
                category: 'Jalan',
                photoUrl: '/images/road-before.jpg',
                afterPhotoUrl: '/images/street-good.jpg',
                verifiedAt: '2026-02-12T09:00:00.000Z',
                verifiedBy: 'Administrator CivicTrace',
                completedAt: '2026-02-14T16:45:00.000Z',
                completedBy: 'Bidang Bina Marga PUPR',
                followUpNote: 'Pengaspalan ulang 180 meter dan pengecatan marka jalan selesai 100%, kondisi lalu lintas kembali lancar.',
                statusHistory: [
                    {
                        status: 'Dilaporkan',
                        note: 'Laporan kondisi retak buaya pada ruas Jl. Merdeka dicatat.',
                        at: '2026-02-12T08:00:00.000Z',
                        by: 'Rudi Santoso',
                    },
                    {
                        status: 'Diverifikasi',
                        note: 'Masuk jadwal pemeliharaan berkala koridor protokol.',
                        at: '2026-02-12T09:00:00.000Z',
                        by: 'Administrator CivicTrace',
                    },
                    {
                        status: 'Dalam Penanganan',
                        note: 'Penghamparan aspal hotmix AC-WC dan pemadatan tandem roller.',
                        at: '2026-02-13T10:30:00.000Z',
                        by: 'Bidang Bina Marga PUPR',
                    },
                    {
                        status: 'Selesai',
                        note: 'Uji kerataan lulus dan marka jalan telah dicat ulang.',
                        at: '2026-02-14T16:45:00.000Z',
                        by: 'Bidang Bina Marga PUPR',
                    },
                ],
            },
        ],
    },
];
