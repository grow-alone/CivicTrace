import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCivic } from '../../context/CivicContext';

const FEATURES = [
  {
    id: 'peta-infrastruktur',
    title: 'Peta Infrastruktur',
    description:
      'Jelajahi lokasi infrastruktur publik melalui peta interaktif yang menampilkan titik jalan, jembatan, dan saluran air di Kota Banjar. Anda dapat mencari lokasi, melihat status kondisi terkini, dan membuka detail setiap infrastruktur hanya dengan satu klik.',
    target: 'map',
    image: '/images/Banjar.jpg',
    imageAlt: 'Gerbang Kota Banjar, lokasi pemantauan infrastruktur',
  },
  {
    id: 'riwayat-infrastruktur',
    title: 'Riwayat Infrastruktur',
    description:
      'Lihat riwayat inspeksi, kerusakan, dan perbaikan dari setiap infrastruktur dalam satu halaman kronologis. Setiap catatan memuat tanggal laporan, petugas yang memeriksa, tingkat kerusakan, dan tindakan yang sudah dilakukan sehingga kondisi lapangan mudah dipahami dari waktu ke waktu.',
    cta: 'Lihat Detail',
    target: 'detail',
    image: '/images/road-before.jpg',
    imageAlt: 'Kondisi jalan rusak yang tercatat dalam riwayat inspeksi',
  },
  {
    id: 'perbandingan-bukti',
    title: 'Perbandingan Bukti',
    description:
      'Bandingkan kondisi infrastruktur melalui dokumentasi visual dari masa ke masa. Foto sebelum dan sesudah perbaikan ditampilkan berdampingan agar perubahan kondisi dapat diverifikasi secara langsung, transparan, dan mudah dipahami oleh masyarakat maupun pemerintah.',
    cta: 'Bandingkan',
    target: 'detail',
    before: {
      src: '/images/project-before.jpg',
      alt: 'Kondisi jalan rusak sebelum diperbaiki',
    },
    after: {
      src: '/images/project-after.jpg',
      alt: 'Kondisi jalan yang sama setelah diperbaiki',
    },
  },
  {
    id: 'deteksi-masalah-berulang',
    title: 'Deteksi Masalah Berulang',
    description:
      'Identifikasi masalah berulang berdasarkan data historis dari seluruh laporan yang masuk. Sistem menandai lokasi yang sering rusak, menghitung frekuensi perbaikan, dan menampilkan tren kerusakan dalam grafik sederhana sebagai dasar prioritas penanganan infrastruktur.',
    cta: 'Analisis',
    target: 'analytics',
    image: '/images/drainage-before.jpg',
    imageAlt: 'Jalan berlubang yang menunjukkan masalah berulang',
  },
];

function FeatureImage({ feature }) {
  if (feature.before && feature.after) {
    return (
      <div className="relative grid h-full w-full grid-cols-2 overflow-hidden rounded-[20px] border border-[#DCEAFB] shadow-[0_16px_40px_-24px_rgba(11,46,80,0.35)]">
        <figure className="relative h-full min-h-[220px] overflow-hidden bg-slate-200">
          <img
            src={feature.before.src}
            alt={feature.before.alt}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
            draggable={false}
          />
          <figcaption className="absolute left-3 top-3 rounded bg-[#0B2E50]/85 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white backdrop-blur">
            SEBELUM
          </figcaption>
        </figure>

        <figure className="relative h-full min-h-[220px] overflow-hidden border-l border-white/80 bg-slate-200">
          <img
            src={feature.after.src}
            alt={feature.after.alt}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
            draggable={false}
          />
          <figcaption className="absolute left-3 top-3 rounded bg-[#087FE5]/90 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white backdrop-blur">
            SESUDAH
          </figcaption>
        </figure>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[20px] border border-[#DCEAFB] shadow-[0_16px_40px_-24px_rgba(11,46,80,0.35)]">
      <img
        src={feature.image}
        alt={feature.imageAlt}
        className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </div>
  );
}

function FeatureRow({ feature, index, onOpen }) {
  const imageOnLeft = index % 2 === 1;
  const imageOrder = imageOnLeft ? 'lg:order-1' : 'lg:order-2';
  const textOrder = imageOnLeft ? 'lg:order-2' : 'lg:order-1';

  return (
    <article className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-14">
      <div className={`aspect-[16/10] w-full ${imageOrder}`}>
        <FeatureImage feature={feature} />
      </div>

      <div className={`w-full max-w-xl ${textOrder}`}>
        <h3 className="text-2xl font-extrabold leading-tight tracking-[-0.02em] text-[#0B2E50] sm:text-[28px]">
          {feature.title}
        </h3>

        <p className="mt-3 text-[15px] leading-relaxed text-[#7186A3]">
          {feature.description}
        </p>

        {feature.cta ? (
          <button
            type="button"
            onClick={() => onOpen(feature.target)}
            className="group/link mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#087FE5] transition-colors hover:text-[#0B2E50]"
          >
            {feature.cta}
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-0.5"
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
        ) : null}
      </div>
    </article>
  );
}

export const FeaturesSection = () => {
  const { items, navigateToApp, openInfraDetail } = useCivic();

  const openFeature = (target) => {
    if (target === 'detail' && items[0]) {
      openInfraDetail(items[0].id);
      return;
    }
    navigateToApp(target);
  };

  return (
    <section id="fitur" className="bg-[#F2F7FE] py-20 lg:py-24">
      <div className="ct-container">
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="mt-5 text-[28px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0B2E50] sm:text-[34px] lg:whitespace-nowrap lg:text-[clamp(30px,3.15vw,40px)]">
            Semua yang Anda Butuhkan untuk Memahami Infrastruktur
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-[#7186A3]">
            CivicTrace menyediakan berbagai fitur canggih untuk memantau, menganalisis, dan
            memahami kondisi infrastruktur publik.
          </p>
        </div>

        <div className="mt-12 space-y-14 lg:mt-16 lg:space-y-20">
          {FEATURES.map((feature, index) => (
            <FeatureRow
              key={feature.id}
              feature={feature}
              index={index}
              onOpen={openFeature}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
