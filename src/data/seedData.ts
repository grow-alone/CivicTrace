import type { InfrastructureItem } from '../types/civic';

export const DEMO_STORAGE_KEY = 'civictrace_demo_v3';

export const BANJAR_BOUNDS = {
  minLat: -7.435,
  maxLat: -7.315,
  minLng: 108.485,
  maxLng: 108.62,
} as const;

export const BANJAR_DISTRICTS = [
  'Kecamatan Banjar',
  'Kecamatan Pataruman',
  'Kecamatan Purwaharja',
  'Kecamatan Langensari',
] as const;

export function isWithinBanjarBounds(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= BANJAR_BOUNDS.minLat &&
    lat <= BANJAR_BOUNDS.maxLat &&
    lng >= BANJAR_BOUNDS.minLng &&
    lng <= BANJAR_BOUNDS.maxLng
  );
}

/**
 * Transparent rule for recurring infrastructure issues:
 * A location is flagged as "Berulang" when it has >= 2 incidents
 * with type === 'Kerusakan' recorded at the same location.
 */
export function getDamageIncidentCount(item: InfrastructureItem): number {
  return item.incidents.filter((inc) => inc.type === 'Kerusakan').length;
}

export function isRecurringLocation(item: InfrastructureItem): boolean {
  return getDamageIncidentCount(item) >= 2;
}

/**
 * Active recurring rule:
 * Returns true only when a location has >= 2 damage incidents AND
 * has not yet been resolved (condition !== 'Baik' && resolutionStatus !== 'Selesai').
 */
export function isActiveRecurringLocation(item: InfrastructureItem): boolean {
  return (
    getDamageIncidentCount(item) >= 2 &&
    item.condition !== 'Baik' &&
    item.resolutionStatus !== 'Selesai'
  );
}

export const SEED_INFRASTRUCTURES: InfrastructureItem[] = [
  {
    id: 'infra-jembatan-banjar',
    name: 'Jembatan 1, Banjar',
    category: 'Jembatan',
    address: 'Jl. Letjen Suwarto, Banjar',
    district: 'Kecamatan Banjar',
    lat: -7.3708,
    lng: 108.5342,
    condition: 'Rusak Ringan',
    resolutionStatus: 'Dilaporkan',
    lastUpdated: '2026-03-14',
    thumbnailUrl: '/images/bridge-before.jpg',
    beforePhotoUrl: '/images/bridge-before.jpg',
    afterPhotoUrl: '',
    beforeCaption: 'Kondisi sambungan ekspansi dan permukaan aspal jembatan saat laporan tercatat',
    afterCaption: '',
    summary:
      'Jembatan penghubung utama pusat kota Banjar yang mengalami retak berulang pada sambungan ekspansi akibat beban kendaraan logistik berat.',
    incidents: [
      {
        id: 'inc-jb-01',
        date: '2025-11-08',
        title: 'Retak Sambungan Ekspansi Sisi Barat',
        description:
          'Warga melaporkan retakan memanjang selebar 3 cm pada sambungan ekspansi jembatan yang menimbulkan getaran saat dilintasi truk.',
        type: 'Kerusakan',
        condition: 'Rusak Ringan',
        resolutionStatus: 'Selesai',
        reporter: 'Forum Warga Banjar',
        category: 'Jembatan',
        photoUrl: '/images/bridge-before.jpg',
      },
      {
        id: 'inc-jb-02',
        date: '2026-01-19',
        title: 'Inspeksi Berkala Struktur Penyangga',
        description:
          'Tim teknis Dinas PUPR melakukan pengecekan tiang penyangga dan drainase dek jembatan. Ditemukan rembesan air hujan di sisi selatan.',
        type: 'Inspeksi',
        condition: 'Rusak Ringan',
        resolutionStatus: 'Selesai',
        reporter: 'Tim Inspeksi PUPR',
        category: 'Jembatan',
        photoUrl: '/images/bridge-after.jpg',
      },
      {
        id: 'inc-jb-03',
        date: '2026-03-14',
        title: 'Pengelupasan Aspal Oprit Berulang',
        description:
          'Lapisan aspal di titik oprit timur kembali mengelupas setelah curah hujan tinggi selama sepekan. Saat ini masuk jadwal pelapisan ulang.',
        type: 'Kerusakan',
        condition: 'Rusak Ringan',
        resolutionStatus: 'Dilaporkan',
        reporter: 'Hendra Wijaya (Warga)',
        category: 'Jembatan',
        photoUrl: '/images/bridge-before.jpg',
      },
    ],
  },
  {
    id: 'infra-jalan-nasional',
    name: 'Jalan Raya Nasional',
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
    summary:
      'Ruas arteri penghubung antarkota dengan frekuensi kerusakan tertinggi dalam 6 bulan terakhir akibat drainase bahu jalan tersumbat dan tonase tinggi.',
    incidents: [
      {
        id: 'inc-jrn-01',
        date: '2025-10-15',
        title: 'Lubang Dalam Jalur Lambat Arah Timur',
        description:
          'Terdapat 4 titik lubang berdiameter 50 cm yang membahayakan pengendara sepeda motor pada malam hari.',
        type: 'Kerusakan',
        condition: 'Rusak Ringan',
        resolutionStatus: 'Selesai',
        reporter: 'Komunitas Ojol Banjar',
        category: 'Jalan',
        photoUrl: '/images/road-before.jpg',
      },
      {
        id: 'inc-jrn-02',
        date: '2025-12-22',
        title: 'Amblas Bahu Jalan Pasca Hujan Deras',
        description:
          'Tambalan aspal sebelumnya kembali tergerus air limpasan. Permukaan jalan bergelombang sepanjang 35 meter.',
        type: 'Kerusakan',
        condition: 'Rusak Berat',
        resolutionStatus: 'Selesai',
        reporter: 'Siti Rahmawati (Warga)',
        category: 'Jalan',
        photoUrl: '/images/road-before.jpg',
      },
      {
        id: 'inc-jrn-03',
        date: '2026-03-21',
        title: 'Kerusakan Lapis Pondasi Agregat Berulang',
        description:
          'Kerusakan meluas hingga ke lajur tengah. Tim lapangan telah memasang rambu pengaman dan menjadwalkan perbaikan struktur permanen.',
        type: 'Kerusakan',
        condition: 'Rusak Berat',
        resolutionStatus: 'Dilaporkan',
        reporter: 'Posko Pengaduan Purwaharja',
        category: 'Jalan',
        photoUrl: '/images/road-before.jpg',
      },
    ],
  },
  {
    id: 'infra-drainase-kota',
    name: 'Drainase Kota',
    category: 'Drainase',
    address: 'Jl. Pahlawan No. 18',
    district: 'Kecamatan Pataruman',
    lat: -7.3764,
    lng: 108.5415,
    condition: 'Rusak Ringan',
    resolutionStatus: 'Dilaporkan',
    lastUpdated: '2026-02-27',
    thumbnailUrl: '/images/drainage-before.jpg',
    beforePhotoUrl: '/images/drainage-before.jpg',
    afterPhotoUrl: '',
    beforeCaption: 'Sedimentasi dan penutup saluran beton pecah di sepanjang Jl. Pahlawan',
    afterCaption: '',
    summary:
      'Saluran drainase sekunder kawasan niaga yang sering mengalami pendangkalan sedimen dan kerusakan grill penutup beton.',
    incidents: [
      {
        id: 'inc-dk-01',
        date: '2025-11-24',
        title: 'Penyumbatan Sedimen dan Genangan Ruas Pasar',
        description:
          'Aliran air hujan meluap ke badan jalan setinggi 20 cm karena penumpukan lumpur dan sampah plastik di gorong-gorong.',
        type: 'Kerusakan',
        condition: 'Rusak Ringan',
        resolutionStatus: 'Selesai',
        reporter: 'Paguyuban Pedagang Pahlawan',
        category: 'Drainase',
        photoUrl: '/images/drainage-before.jpg',
      },
      {
        id: 'inc-dk-02',
        date: '2026-02-27',
        title: 'Penutup Beton Saluran Retak dan Ambrol',
        description:
          'Dua segmen plat penutup beton kembali patah di depan area parkir ruko, berisiko menjebak roda kendaraan dan pejalan kaki.',
        type: 'Kerusakan',
        condition: 'Rusak Ringan',
        resolutionStatus: 'Dilaporkan',
        reporter: 'Rudi Santoso (Warga)',
        category: 'Drainase',
        photoUrl: '/images/drainage-before.jpg',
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
    lastUpdated: '2026-02-12',
    thumbnailUrl: '/images/street-good.jpg',
    beforePhotoUrl: '/images/road-before.jpg',
    afterPhotoUrl: '/images/street-good.jpg',
    beforeCaption: 'Permukaan jalan retak buaya sebelum pengaspalan hotmix',
    afterCaption: 'Kondisi mulus dengan marka jalan baru setelah perbaikan selesai',
    summary:
      'Koridor jalan protokol pusat pemerintahan yang telah menjalani overlay aspal hotmix dan pengecatan ulang marka jalan.',
    incidents: [
      {
        id: 'inc-jm-01',
        date: '2025-12-05',
        title: 'Retak Buaya Sepanjang 25 Meter',
        description:
          'Ditemukan retak rambut yang meluas di sisi utara persimpangan akibat usia lapis aus aspal.',
        type: 'Kerusakan',
        condition: 'Rusak Ringan',
        resolutionStatus: 'Selesai',
        reporter: 'Dinas Perhubungan',
        category: 'Jalan',
        photoUrl: '/images/road-before.jpg',
      },
      {
        id: 'inc-jm-02',
        date: '2026-02-12',
        title: 'Perbaikan Overlay Hotmix dan Marka Selesai',
        description:
          'Pengaspalan ulang sepanjang 180 meter telah tuntas dan diverifikasi lulus uji kerataan permukaan.',
        type: 'Perbaikan',
        condition: 'Baik',
        resolutionStatus: 'Selesai',
        reporter: 'Bidang Bina Marga',
        category: 'Jalan',
        photoUrl: '/images/street-good.jpg',
      },
    ],
  },
  {
    id: 'infra-pju-alun',
    name: 'Lampu PJU Alun-Alun',
    category: 'Lampu Jalan',
    address: 'Kawasan Alun-Alun Kota',
    district: 'Kecamatan Banjar',
    lat: -7.3702,
    lng: 108.5368,
    condition: 'Baik',
    resolutionStatus: 'Selesai',
    lastUpdated: '2026-03-04',
    thumbnailUrl: '/images/street-good.jpg',
    beforePhotoUrl: '/images/street-good.jpg',
    afterPhotoUrl: '/images/street-good.jpg',
    beforeCaption: 'Titik tiang PJU sisi barat sebelum penggantian modul LED',
    afterCaption: 'Penerangan kawasan Alun-Alun kembali optimal dengan lampu LED hemat energi',
    summary:
      'Jaringan 16 titik penerangan jalan umum ruang publik Alun-Alun Kota yang telah ditingkatkan ke luminer LED pintar.',
    incidents: [
      {
        id: 'inc-pju-01',
        date: '2026-01-11',
        title: 'Tiga Titik Lampu PJU Padam Total',
        description:
          'Panel kontrol sisi barat mengalami gangguan korsleting ringan saat hujan disertai petir.',
        type: 'Kerusakan',
        condition: 'Rusak Ringan',
        resolutionStatus: 'Selesai',
        reporter: 'Petugas Keamanan Alun-Alun',
        category: 'Lampu Jalan',
      },
      {
        id: 'inc-pju-02',
        date: '2026-03-04',
        title: 'Penggantian Modul LED dan Pengaman Panel',
        description:
          'Seluruh 3 luminer yang padam telah diganti dengan unit LED 90W baru beserta proteksi lonjakan arus.',
        type: 'Perbaikan',
        condition: 'Baik',
        resolutionStatus: 'Selesai',
        reporter: 'UPTD Penerangan Jalan',
        category: 'Lampu Jalan',
        photoUrl: '/images/street-good.jpg',
      },
    ],
  },
  {
    id: 'infra-trotoar-sudirman',
    name: 'Trotoar Sudirman',
    category: 'Trotoar',
    address: 'Jl. Jenderal Sudirman',
    district: 'Kecamatan Pataruman',
    lat: -7.3741,
    lng: 108.5458,
    condition: 'Rusak Ringan',
    resolutionStatus: 'Dilaporkan',
    lastUpdated: '2026-03-18',
    thumbnailUrl: '/images/drainage-before.jpg',
    beforePhotoUrl: '/images/drainage-before.jpg',
    afterPhotoUrl: '',
    beforeCaption: 'Ubin pemandu disabilitas terlepas dan kanstin miring',
    afterCaption: '',
    summary:
      'Jalur pedestrian kawasan pendidikan dan perkantoran yang mengalami kerusakan ubin pemandu berulang akibat parkir liar di atas trotoar.',
    incidents: [
      {
        id: 'inc-ts-01',
        date: '2025-10-29',
        title: 'Paving Block Amblas di Depan Halte Sekolah',
        description:
          'Permukaan trotoar tidak rata seluas 6 meter persegi sehingga menggenang saat hujan.',
        type: 'Kerusakan',
        condition: 'Rusak Ringan',
        resolutionStatus: 'Selesai',
        reporter: 'OSIS SMAN 1 Banjar',
        category: 'Trotoar',
        photoUrl: '/images/drainage-before.jpg',
      },
      {
        id: 'inc-ts-02',
        date: '2026-03-18',
        title: 'Ubin Guiding Block Pecah Kembali',
        description:
          'Sebanyak 12 keping ubin pemandu tunanetra pecah akibat kendaraan bermotor naik ke badan trotoar.',
        type: 'Kerusakan',
        condition: 'Rusak Ringan',
        resolutionStatus: 'Dilaporkan',
        reporter: 'Komunitas Pejalan Kaki',
        category: 'Trotoar',
        photoUrl: '/images/drainage-before.jpg',
      },
    ],
  },
  {
    id: 'infra-jembatan-citarum',
    name: 'Jembatan Citarum Barat',
    category: 'Jembatan',
    address: 'Jl. Brigjen M. Isa',
    district: 'Kecamatan Purwaharja',
    lat: -7.3629,
    lng: 108.5304,
    condition: 'Baik',
    resolutionStatus: 'Selesai',
    lastUpdated: '2026-02-06',
    thumbnailUrl: '/images/bridge-after.jpg',
    beforePhotoUrl: '/images/bridge-before.jpg',
    afterPhotoUrl: '/images/bridge-after.jpg',
    beforeCaption: 'Dokumentasi arsip jembatan sebelum pemeliharaan berkala tahun lalu',
    afterCaption: 'Kondisi terkini hasil inspeksi rutin triwulan I dalam status baik',
    summary:
      'Jembatan rangka baja lintas sungai utama dengan catatan pemeliharaan preventif yang konsisten dan struktur terkendali.',
    incidents: [
      {
        id: 'inc-jcb-01',
        date: '2026-02-06',
        title: 'Inspeksi Rutin Triwulan I Struktur Baja',
        description:
          'Pemeriksaan baut rangka, cat anti korosi, dan kelancaran pipa pembuangan dek jembatan. Semua komponen memenuhi ambang aman.',
        type: 'Inspeksi',
        condition: 'Baik',
        resolutionStatus: 'Selesai',
        reporter: 'Tim Inspeksi PUPR',
        category: 'Jembatan',
        photoUrl: '/images/bridge-after.jpg',
      },
    ],
  },
  {
    id: 'infra-drainase-diponegoro',
    name: 'Drainase Diponegoro',
    category: 'Drainase',
    address: 'Jl. Diponegoro Timur',
    district: 'Kecamatan Langensari',
    lat: -7.3792,
    lng: 108.5542,
    condition: 'Rusak Berat',
    resolutionStatus: 'Dilaporkan',
    lastUpdated: '2026-03-19',
    thumbnailUrl: '/images/drainage-before.jpg',
    beforePhotoUrl: '/images/drainage-before.jpg',
    afterPhotoUrl: '',
    beforeCaption: 'Dinding talud saluran drainase retak dan longsor sebagian',
    afterCaption: '',
    summary:
      'Saluran pembuangan utama wilayah timur yang mengalami gerusan dinding pasangan batu secara berulang saat debit puncak.',
    incidents: [
      {
        id: 'inc-dd-01',
        date: '2025-12-14',
        title: 'Dinding Saluran Retak dan Bocor ke Bahu Jalan',
        description:
          'Rembesan air dari dinding saluran mulai menggerus tanah dasar bahu jalan sepanjang 10 meter.',
        type: 'Kerusakan',
        condition: 'Rusak Ringan',
        resolutionStatus: 'Selesai',
        reporter: 'RT 04 Langensari',
        category: 'Drainase',
        photoUrl: '/images/drainage-before.jpg',
      },
      {
        id: 'inc-dd-02',
        date: '2026-03-19',
        title: 'Talud Drainase Ambrol Sepanjang 8 Meter',
        description:
          'Pasangan batu dinding saluran kembali runtuh setelah hujan lebat, menyumbat hampir setengah penampang aliran air.',
        type: 'Kerusakan',
        condition: 'Rusak Berat',
        resolutionStatus: 'Dilaporkan',
        reporter: 'Kelurahan Langensari',
        category: 'Drainase',
        photoUrl: '/images/drainage-before.jpg',
      },
    ],
  },
];
