import React from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { LucideIcon } from '../components/LucideIcon';
import { useLanguage } from '../context/LanguageContext';
import { LOCAL_SERVICE_GUIDES } from '../data/localSeoPagesData';

interface LocalServicesPageProps {
  slug?: string;
  onNavigateHome: () => void;
  onNavigateToService: (slug?: string) => void;
  onNavigateToAbout: () => void;
}

export const LocalServicesPage: React.FC<LocalServicesPageProps> = ({
  slug,
  onNavigateHome,
  onNavigateToService,
  onNavigateToAbout
}) => {
  const { lang, t } = useLanguage();
  const isMr = lang === 'MR';

  const activeGuide = slug ? LOCAL_SERVICE_GUIDES.find((g) => g.slug === slug) : undefined;

  if (!activeGuide) {
    return (
      <div className="w-full flex flex-col gap-6">
        <Breadcrumb
          items={[
            { label: t('nav_home'), onClick: onNavigateHome },
            { label: isMr ? 'नागरी सेवा व दाखले' : 'Civic Services & Guides', active: true }
          ]}
        />

        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e2d9] shadow-xs">
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-stone-900 mb-2">
            {isMr
              ? 'आसगाव नागरी सेवा, दाखले व शासकीय प्रक्रिया मार्गदर्शक'
              : 'Asgaon Citizen Services, Certificates & Document Guides'}
          </h1>
          <p className="text-sm sm:text-base text-stone-600 mb-6">
            {isMr
              ? 'आसगाव (पवनी, भंडारा) गावकऱ्यांसाठी ७/१२ सातबारा, ग्रामपंचायत दाखले, घरपट्टी कर, रेशन कार्ड e-KYC व महा-ई-सेवा अर्जांची सोपी व अधिकृत माहिती.'
              : 'Step-by-step official guides for 7/12 Satbara, Gram Panchayat certificates, Gharpatti tax, Ration Card e-KYC, and Maha-e-Seva services in Asgaon.'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {LOCAL_SERVICE_GUIDES.map((guide) => (
              <div
                key={guide.slug}
                className="p-5 rounded-2xl border border-[#e8e2d9] bg-[#fff8f0]/50 flex flex-col justify-between gap-4 hover:border-emerald-600 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-extrabold">
                      {isMr ? guide.categoryMr : guide.categoryEn}
                    </span>
                    <LucideIcon name={guide.icon} className="text-emerald-800 text-[22px]" />
                  </div>
                  <h2 className="font-heading font-extrabold text-base text-stone-900 mb-2">
                    {isMr ? guide.titleMr : guide.titleEn}
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {isMr ? guide.descriptionMr : guide.descriptionEn}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateToService(guide.slug)}
                  className="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-extrabold transition-colors cursor-pointer"
                >
                  {isMr ? 'संपूर्ण प्रक्रिया पहा →' : 'Read Step-by-Step Guide →'}
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-semibold text-stone-600">
              {isMr
                ? 'आसगाव गावाचा पिनकोड, नकाशा, वॉर्ड व ग्रामपंचायत संपर्क माहिती हवी आहे का?'
                : 'Looking for Asgaon PIN code, map coordinates, wards, or Gram Panchayat profile?'}
            </p>
            <button
              type="button"
              onClick={onNavigateToAbout}
              className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-900 text-xs font-extrabold cursor-pointer"
            >
              {isMr ? 'आसगाव गावाची माहिती पहा →' : 'View Asgaon Village Profile →'}
            </button>
          </div>
        </section>
      </div>
    );
  }

  const otherGuides = LOCAL_SERVICE_GUIDES.filter((g) => g.slug !== activeGuide.slug);

  return (
    <div className="w-full flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: t('nav_home'), onClick: onNavigateHome },
          { label: isMr ? 'नागरी सेवा' : 'Services', onClick: () => onNavigateToService() },
          { label: isMr ? activeGuide.shortTitleMr : activeGuide.shortTitleEn, active: true }
        ]}
      />

      <article className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e2d9] shadow-xs">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
            {isMr ? activeGuide.categoryMr : activeGuide.categoryEn}
          </span>
          <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-bold">
            {isMr ? 'आसगाव • पवनी • भंडारा (४४१९१०)' : 'Asgaon • Pauni • Bhandara (441910)'}
          </span>
        </div>

        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-stone-900 mb-3">
          {isMr ? activeGuide.titleMr : activeGuide.titleEn}
        </h1>
        <p className="text-sm sm:text-base text-stone-700 leading-relaxed mb-6">
          {isMr ? activeGuide.descriptionMr : activeGuide.descriptionEn}
        </p>

        {/* Key Metadata Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="p-4 rounded-2xl bg-[#fff8f0] border border-[#e8e2d9]">
            <p className="text-[11px] font-bold text-stone-500 uppercase">
              {isMr ? 'संबंधित कार्यालय' : 'Concerned Office'}
            </p>
            <p className="text-xs sm:text-sm font-extrabold text-stone-900 mt-1">
              {isMr ? activeGuide.officeMr : activeGuide.officeEn}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#fff8f0] border border-[#e8e2d9]">
            <p className="text-[11px] font-bold text-stone-500 uppercase">
              {isMr ? 'अंदाजे शुल्क' : 'Applicable Fee'}
            </p>
            <p className="text-xs sm:text-sm font-extrabold text-emerald-800 mt-1">
              {isMr ? activeGuide.feesMr : activeGuide.feesEn}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#fff8f0] border border-[#e8e2d9]">
            <p className="text-[11px] font-bold text-stone-500 uppercase">
              {isMr ? 'लागणारा कालावधी' : 'Processing Time'}
            </p>
            <p className="text-xs sm:text-sm font-extrabold text-stone-900 mt-1">
              {isMr ? activeGuide.timelineMr : activeGuide.timelineEn}
            </p>
          </div>
        </div>

        {/* Documents & Steps */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <section className="p-5 rounded-2xl bg-stone-50 border border-stone-200/80">
            <h2 className="font-heading font-extrabold text-base text-stone-900 mb-3 flex items-center gap-2">
              <LucideIcon name="checklist" className="text-emerald-800 text-[20px]" />
              <span>{isMr ? 'आवश्यक कागदपत्रे' : 'Required Documents'}</span>
            </h2>
            <ul className="space-y-2.5 text-sm text-stone-700">
              {(isMr ? activeGuide.documentsMr : activeGuide.documentsEn).map((doc) => (
                <li key={doc} className="flex items-start gap-2">
                  <LucideIcon name="check_circle" className="text-emerald-700 text-[18px] shrink-0 mt-0.5" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-5 rounded-2xl bg-emerald-50/40 border border-emerald-200/70">
            <h2 className="font-heading font-extrabold text-base text-stone-900 mb-3 flex items-center gap-2">
              <LucideIcon name="format_list_numbered" className="text-emerald-800 text-[20px]" />
              <span>{isMr ? 'अर्जाची टप्प्याटप्प्याने प्रक्रिया' : 'Step-by-Step Process'}</span>
            </h2>
            <ol className="space-y-2.5 text-sm text-stone-800 list-decimal list-inside">
              {(isMr ? activeGuide.stepsMr : activeGuide.stepsEn).map((step) => (
                <li key={step} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </section>
        </div>

        {activeGuide.officialUrl && (
          <div className="mb-6">
            <a
              href={activeGuide.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-extrabold inline-flex items-center gap-2 transition-colors"
            >
              <LucideIcon name="open_in_new" className="text-[18px]" />
              <span>{isMr ? activeGuide.officialLabelMr : activeGuide.officialLabelEn}</span>
            </a>
          </div>
        )}

        {/* FAQs */}
        {activeGuide.faqs.length > 0 && (
          <section className="pt-5 border-t border-stone-100">
            <h2 className="font-heading font-extrabold text-base text-stone-900 mb-3">
              {isMr ? 'वारंवार विचारले जाणारे प्रश्न' : 'Frequently Asked Questions'}
            </h2>
            <div className="space-y-3">
              {activeGuide.faqs.map((faq) => (
                <div key={faq.qEn} className="p-4 rounded-xl bg-stone-50 border border-stone-200/70">
                  <h3 className="text-sm font-extrabold text-stone-900 mb-1">
                    {isMr ? faq.qMr : faq.qEn}
                  </h3>
                  <p className="text-sm text-stone-700">{isMr ? faq.aMr : faq.aEn}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </article>

      {/* Related Services for Internal Linking */}
      <section className="bg-white rounded-2xl p-6 border border-[#e8e2d9] shadow-xs">
        <h2 className="font-heading font-extrabold text-base text-stone-900 mb-3">
          {isMr ? 'इतर महत्त्वाच्या नागरी सेवा' : 'Other Citizen Services in Asgaon'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {otherGuides.map((g) => (
            <button
              key={g.slug}
              type="button"
              onClick={() => onNavigateToService(g.slug)}
              className="text-left p-3.5 rounded-xl border border-stone-200 hover:border-emerald-600 bg-stone-50/70 transition-colors cursor-pointer"
            >
              <p className="text-[11px] font-bold text-emerald-800">{isMr ? g.categoryMr : g.categoryEn}</p>
              <p className="text-xs sm:text-sm font-extrabold text-stone-900 mt-0.5">
                {isMr ? g.shortTitleMr : g.shortTitleEn}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
