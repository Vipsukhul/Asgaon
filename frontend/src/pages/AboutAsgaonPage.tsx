import React, { useEffect, useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { LucideIcon } from '../components/LucideIcon';
import { useLanguage } from '../context/LanguageContext';
import { ASGAON_VILLAGE_LANDMARKS } from '../services/locationService';
import { ASGAON_VILLAGE_PROFILE, LOCAL_SERVICE_GUIDES } from '../data/localSeoPagesData';
import { api } from '../services/api';
import type { VillageContact } from '../types';

interface AboutAsgaonPageProps {
  onNavigateHome: () => void;
  onNavigateToModule: (nav: string) => void;
}

export const AboutAsgaonPage: React.FC<AboutAsgaonPageProps> = ({
  onNavigateHome,
  onNavigateToModule
}) => {
  const { lang, t } = useLanguage();
  const isMr = lang === 'MR';
  const [contacts, setContacts] = useState<VillageContact[]>([]);

  useEffect(() => {
    api
      .getVillageContacts()
      .then((res: any) => {
        const list = Array.isArray(res) ? res : res?.data || [];
        if (list.length > 0) setContacts(list.slice(0, 6));
      })
      .catch(() => {});
  }, []);

  const facts = [
    {
      label: isMr ? 'गाव / ग्रामपंचायत' : 'Village / Gram Panchayat',
      value: isMr ? ASGAON_VILLAGE_PROFILE.nameMr : ASGAON_VILLAGE_PROFILE.nameEn,
      icon: 'location_city'
    },
    {
      label: isMr ? 'तालुका' : 'Taluka',
      value: isMr ? ASGAON_VILLAGE_PROFILE.talukaMr : ASGAON_VILLAGE_PROFILE.talukaEn,
      icon: 'map'
    },
    {
      label: isMr ? 'जिल्हा व राज्य' : 'District & State',
      value: isMr
        ? `${ASGAON_VILLAGE_PROFILE.districtMr}, ${ASGAON_VILLAGE_PROFILE.stateMr}`
        : `${ASGAON_VILLAGE_PROFILE.districtEn}, ${ASGAON_VILLAGE_PROFILE.stateEn}`,
      icon: 'public'
    },
    {
      label: isMr ? 'पिनकोड (PIN Code)' : 'Postal PIN Code',
      value: ASGAON_VILLAGE_PROFILE.pincode,
      icon: 'markunread_mailbox'
    }
  ];

  return (
    <div className="w-full flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: t('nav_home'), onClick: onNavigateHome },
          { label: isMr ? 'आसगाव गावाची माहिती' : 'About Asgaon Village', active: true }
        ]}
      />

      {/* Hero Entity Card */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e2d9] shadow-xs">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
            {isMr ? 'अधिकृत ग्राम माहिती प्रोफाइल' : 'Official Village Entity Profile'}
          </span>
          <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-extrabold">
            PIN: 441910
          </span>
        </div>

        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-stone-900 mb-3">
          {isMr
            ? 'आसगाव (पवनी, जि. भंडारा - ४४१९१०) — संपूर्ण ग्राम परिचय व नागरी सुविधा'
            : 'Asgaon Village (Pauni, Bhandara - 441910) — Complete Civic Profile & Directory'}
        </h1>

        <p className="text-stone-700 text-sm sm:text-base leading-relaxed mb-6">
          {isMr ? ASGAON_VILLAGE_PROFILE.overviewMr : ASGAON_VILLAGE_PROFILE.overviewEn}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {facts.map((f) => (
            <div
              key={f.label}
              className="p-4 rounded-2xl bg-[#fff8f0] border border-[#e8e2d9] flex items-start gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white flex items-center justify-center shrink-0">
                <LucideIcon name={f.icon} className="text-[20px]" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-stone-500 uppercase">{f.label}</p>
                <p className="text-sm font-extrabold text-stone-900 mt-0.5">{f.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={`https://www.google.com/maps?q=${ASGAON_VILLAGE_PROFILE.latitude},${ASGAON_VILLAGE_PROFILE.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors"
          >
            <LucideIcon name="location_on" className="text-[18px]" />
            <span>
              {isMr
                ? `Google Maps वर आसगाव पहा (${ASGAON_VILLAGE_PROFILE.latitude}, ${ASGAON_VILLAGE_PROFILE.longitude})`
                : `View Asgaon on Google Maps (${ASGAON_VILLAGE_PROFILE.latitude}, ${ASGAON_VILLAGE_PROFILE.longitude})`}
            </span>
          </a>
          <button
            type="button"
            onClick={() => onNavigateToModule('services')}
            className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-900 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LucideIcon name="description" className="text-[18px]" />
            <span>{isMr ? 'दाखले व नागरी सेवा मार्गदर्शक' : 'Civic & Certificate Guides'}</span>
          </button>
        </div>
      </section>

      {/* Wards & Key Landmarks + Nearby Towns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#e8e2d9] shadow-xs">
          <h2 className="font-heading font-extrabold text-lg text-stone-900 mb-4 flex items-center gap-2">
            <LucideIcon name="place" className="text-emerald-800 text-[20px]" />
            <span>{isMr ? 'गावातील प्रमुख वॉर्ड व सार्वजनिक ठिकाणे' : 'Village Wards & Key Landmarks'}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ASGAON_VILLAGE_LANDMARKS.map((lm) => (
              <div
                key={lm.name}
                className="p-3.5 rounded-xl border border-stone-200/80 bg-stone-50/60 flex items-start justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-extrabold text-stone-900">
                    {isMr ? lm.nameMr : lm.name}
                  </p>
                  <p className="text-xs font-semibold text-emerald-800 mt-0.5">{lm.ward}</p>
                </div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-600">
                  {lm.category}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl p-6 border border-[#e8e2d9] shadow-xs">
          <h2 className="font-heading font-extrabold text-lg text-stone-900 mb-4 flex items-center gap-2">
            <LucideIcon name="directions_bus" className="text-emerald-800 text-[20px]" />
            <span>{isMr ? 'जवळची शहरे व अंतर' : 'Nearby Towns & Distance'}</span>
          </h2>
          <ul className="divide-y divide-stone-100">
            {ASGAON_VILLAGE_PROFILE.nearbyTowns.map((town) => (
              <li key={town.nameEn} className="py-2.5 flex items-center justify-between text-sm">
                <span className="font-bold text-stone-800">
                  {isMr ? town.nameMr : town.nameEn}
                </span>
                <span className="font-mono text-xs font-extrabold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  {town.distanceKm}
                </span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => onNavigateToModule('transport')}
            className="mt-4 w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-extrabold transition-colors cursor-pointer"
          >
            {isMr ? 'एसटी बस वेळापत्रक पहा →' : 'View ST Bus Timetable →'}
          </button>
        </section>
      </div>

      {/* Live Database Gram Panchayat Contacts (if available) */}
      {contacts.length > 0 && (
        <section className="bg-white rounded-2xl p-6 border border-[#e8e2d9] shadow-xs">
          <h2 className="font-heading font-extrabold text-lg text-stone-900 mb-4 flex items-center gap-2">
            <LucideIcon name="support_agent" className="text-emerald-800 text-[20px]" />
            <span>{isMr ? 'ग्रामपंचायत व प्रशासन संपर्क (थेट डेटाबेस)' : 'Gram Panchayat & Civic Contacts'}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {contacts.map((c) => (
              <div key={c.id} className="p-4 rounded-xl border border-stone-200 bg-stone-50/70">
                <p className="text-sm font-extrabold text-stone-900">{c.name}</p>
                <p className="text-xs font-semibold text-emerald-800 mt-0.5">{c.designation}</p>
                {c.phone && (
                  <a
                    href={`tel:${c.phone}`}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-mono font-bold text-stone-700 hover:text-emerald-800"
                  >
                    <LucideIcon name="call" className="text-[14px]" />
                    <span>{c.phone}</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* High-Intent Citizen Service Links */}
      <section className="bg-white rounded-2xl p-6 border border-[#e8e2d9] shadow-xs">
        <h2 className="font-heading font-extrabold text-lg text-stone-900 mb-4">
          {isMr ? 'गावकऱ्यांसाठी महत्त्वाचे नागरी व दाखले मार्गदर्शक' : 'Essential Civic & Document Guides for Asgaon'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {LOCAL_SERVICE_GUIDES.map((g) => (
            <button
              key={g.slug}
              type="button"
              onClick={() => onNavigateToModule(`services/${g.slug}`)}
              className="text-left p-4 rounded-xl border border-[#e8e2d9] hover:border-emerald-600 bg-[#fff8f0]/60 hover:bg-emerald-50/40 transition-all cursor-pointer"
            >
              <p className="text-xs font-bold text-emerald-800 mb-1">
                {isMr ? g.categoryMr : g.categoryEn}
              </p>
              <p className="text-sm font-extrabold text-stone-900">
                {isMr ? g.shortTitleMr : g.shortTitleEn}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Village FAQs */}
      <section className="bg-white rounded-2xl p-6 border border-[#e8e2d9] shadow-xs">
        <h2 className="font-heading font-extrabold text-lg text-stone-900 mb-4">
          {isMr ? 'आसगाव विषयी वारंवार विचारले जाणारे प्रश्न (FAQ)' : 'Frequently Asked Questions about Asgaon'}
        </h2>
        <div className="flex flex-col gap-3">
          {ASGAON_VILLAGE_PROFILE.faqs.map((item) => (
            <div key={item.qEn} className="p-4 rounded-xl bg-stone-50 border border-stone-200/70">
              <h3 className="text-sm font-extrabold text-stone-900 mb-1">
                {isMr ? item.qMr : item.qEn}
              </h3>
              <p className="text-sm text-stone-700 leading-relaxed">
                {isMr ? item.aMr : item.aEn}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
