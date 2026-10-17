import React, { useState, useEffect } from 'react';
import { LucideIcon } from './LucideIcon';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { isPushSubscribed, subscribeUserToPush } from '../services/pushNotifications';

interface PushNotificationPromptProps {
  currentUser?: any;
  userRole?: string | null;
  onSubscribedChange?: (isSubscribed: boolean) => void;
}

export const PushNotificationPrompt: React.FC<PushNotificationPromptProps> = ({
  currentUser,
  userRole,
  onSubscribedChange
}) => {
  const { lang } = useLanguage();
  const { success, warning, error } = useToast();
  const isMr = lang === 'MR';

  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // 1. Check browser support
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      return;
    }

    // 2. If already granted or denied, don't show unsolicited prompt
    if (Notification.permission === 'denied') {
      return;
    }

    // 3. Check dismissal cool-down (48 hours)
    const dismissedAt = localStorage.getItem('dg_push_prompt_dismissed_at');
    if (dismissedAt) {
      const hoursSinceDismissed = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60);
      if (hoursSinceDismissed < 48) {
        return;
      }
    }

    // 4. Check if already subscribed in service worker
    let isMounted = true;
    isPushSubscribed().then((subscribed) => {
      if (!isMounted) return;
      if (!subscribed) {
        // Wait 2.5 seconds so user has experienced the page first
        const timer = setTimeout(() => {
          if (isMounted) setVisible(true);
        }, 2500);
        return () => clearTimeout(timer);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('dg_push_prompt_dismissed_at', Date.now().toString());
    setVisible(false);
  };

  const handleEnablePush = async () => {
    setLoading(true);
    try {
      const res = await subscribeUserToPush(currentUser?.phone, userRole || undefined);
      if (res.success) {
        success(
          isMr
            ? 'आसगाव ग्राम सूचना यशस्वीरीत्या सुरू झाल्या!'
            : 'Asgaon village alerts enabled successfully!',
          isMr ? 'यशस्वी' : 'Success'
        );
        if (onSubscribedChange) {
          onSubscribedChange(true);
        }
        setVisible(false);
      } else {
        warning(res.message, isMr ? 'सूचना' : 'Notice');
      }
    } catch (err: any) {
      error(
        err?.message || (isMr ? 'सूचना सुरू करताना त्रुटी आली.' : 'Failed to enable notifications.'),
        isMr ? 'त्रुटी' : 'Error'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100vw-2rem)] sm:w-96 animate-slideUp">
      <div className="relative bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border-2 border-amber-300 text-stone-900 overflow-hidden">
        {/* Decorative corner accent */}
        <div className="absolute -top-10 -right-10 w-24 h-24 bg-amber-200/50 rounded-full blur-xl pointer-events-none" />

        {/* Top Header Bar */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2.5">
            {/* Animated Pulsing Bell Icon Badge */}
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-700 to-emerald-900 text-amber-300 flex items-center justify-center shadow-md shrink-0">
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
              </span>
              <LucideIcon name="notifications_active" className="text-[22px] animate-bounce" />
            </div>

            <div>
              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 mb-0.5">
                {isMr ? 'थेट गाव अपडेट्स' : 'Village Live Alerts'}
              </span>
              <h4 className="font-heading font-black text-[14px] text-emerald-950 leading-tight">
                {isMr ? 'महत्त्वाच्या सूचना थेट मोबाईलवर हव्यात?' : 'Get Village Alerts on Your Mobile?'}
              </h4>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            className="text-stone-400 hover:text-stone-700 p-1 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
            title={isMr ? 'बंद करा' : 'Dismiss'}
          >
            <LucideIcon name="close" className="text-[18px]" />
          </button>
        </div>

        {/* Description */}
        <p className="text-[12px] text-stone-600 leading-relaxed mb-3.5 pl-0.5">
          {isMr
            ? 'पाणी पुरवठा, वीज वेळापत्रक, शेतकरी बाजारभाव व ग्रामसभा अपडेट्स थेट तुमच्या मोबाईल स्क्रीनवर मिळवा.'
            : 'Instant lock-screen notifications for water supply, power cuts, crop mandi rates, and Gram Sabha updates.'}
        </p>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleEnablePush}
            disabled={loading}
            className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-900 hover:to-teal-900 text-white text-[12px] font-black shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <>
                <LucideIcon name="sync" className="text-[14px] animate-spin" />
                <span>{isMr ? 'सुरू करत आहे...' : 'Enabling...'}</span>
              </>
            ) : (
              <>
                <LucideIcon name="notifications" className="text-[15px] text-amber-300" />
                <span>{isMr ? 'होय, सूचना सुरू करा' : 'Enable Alerts'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            className="py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-[12px] font-bold transition-colors cursor-pointer"
          >
            {isMr ? 'नंतर' : 'Later'}
          </button>
        </div>
      </div>
    </div>
  );
};
