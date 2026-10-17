import { LucideIcon } from './LucideIcon';
import React from 'react';
import { useLanguage } from '../context/LanguageContext';

interface GuestUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToLogin: () => void;
  actionTitle?: string;
}

export const GuestUpgradeModal: React.FC<GuestUpgradeModalProps> = ({
  isOpen,
  onClose,
  onProceedToLogin,
  actionTitle
}) => {
  const { lang } = useLanguage();
  const isMr = lang === 'MR';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#e8e2d9] overflow-hidden p-6 text-center animate-fadeIn">
        <div className="w-14 h-14 rounded-full bg-[#f9f3ea] text-[#166534] flex items-center justify-center mx-auto mb-3 border border-[#e8e2d9]">
          <LucideIcon name="lock_open" className="text-[30px]" />
        </div>

        <h3 className="font-heading font-extrabold text-[20px] text-[#166534] mb-1">
          {isMr ? 'नागरिक प्रवेश आवश्यक' : 'Citizen Sign-In Required'}
        </h3>
        <p className="text-[13px] text-[#404945] mb-4">
          {actionTitle ? (
            isMr ? (
              <>
                <span className="font-bold text-[#166534]">{actionTitle}</span> या सुविधेचा वापर करण्यासाठी कृपया लॉगिन करा.
              </>
            ) : (
              <>
                To <span className="font-bold text-[#166534]">{actionTitle}</span>, please sign in.
              </>
            )
          ) : (
            isMr ? 'या सुविधेचा वापर करण्यासाठी कृपया आपले खाते उघडा किंवा लॉगिन करा.' : 'Please sign in to access this feature.'
          )}
        </p>

        <div className="bg-[#f9f3ea] p-3.5 rounded-xl border border-[#e8e2d9] text-left mb-5 space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#166534] flex items-center gap-1.5">
            <LucideIcon name="stars" className="text-[14px] text-amber-600" />
            <span>{isMr ? 'नोंदणीकृत नागरिकांसाठी सुविधा:' : 'Benefits for Registered Citizens:'}</span>
          </div>
          <div className="text-[12px] text-[#1d1b16] flex items-center gap-2">
            <LucideIcon name="bookmark" className="text-[16px] text-[#166534] shrink-0" />
            <span>{isMr ? 'महत्त्वाच्या योजना, नोकऱ्या व नोंदी जतन करा' : 'Bookmark favorite schemes, jobs & village businesses'}</span>
          </div>
          <div className="text-[12px] text-[#1d1b16] flex items-center gap-2">
            <LucideIcon name="history" className="text-[16px] text-[#166534] shrink-0" />
            <span>{isMr ? 'नागरी तक्रारींची स्थिती थेट ट्रॅक करा' : 'Track village grievances and application status live'}</span>
          </div>
          <div className="text-[12px] text-[#1d1b16] flex items-center gap-2">
            <LucideIcon name="notifications_active" className="text-[16px] text-[#166534] shrink-0" />
            <span>{isMr ? 'मोबाईलवर थेट पाणी, वीज व ग्रामपंचायत सूचना मिळवा' : 'Receive instant water, power & Gram Panchayat alerts'}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onProceedToLogin}
            className="w-full py-2.5 rounded-xl bg-[#166534] text-white text-[13px] font-bold hover:bg-[#052e16] transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <LucideIcon name="login" className="text-[18px]" />
            <span>{isMr ? 'लॉगिन किंवा नोंदणी करा' : 'Sign In or Register'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 rounded-xl bg-[#f3ede4] text-[#1d1b16] text-[12px] font-bold hover:bg-[#e8e2d9] transition-colors cursor-pointer"
          >
            {isMr ? 'बंद करा' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
