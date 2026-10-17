import React, { useState, useEffect, useMemo } from 'react';
import { LucideIcon } from './LucideIcon';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

export interface PushSubscriberItem {
  id: number;
  endpointMasked: string;
  platform: string;
  userPhone?: string;
  userName?: string;
  userEmail?: string;
  userWard?: string;
  userRole?: string;
  categories?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface AdminPushSubscribersModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshCount?: () => void;
}

export const AdminPushSubscribersModal: React.FC<AdminPushSubscribersModalProps> = ({
  isOpen,
  onClose,
  onRefreshCount,
}) => {
  const { lang } = useLanguage();
  const toast = useToast();
  const isMr = lang === 'MR';

  const [subscribers, setSubscribers] = useState<PushSubscriberItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterTab, setFilterTab] = useState<'all' | 'linked' | 'guest' | 'android' | 'apple'>('all');

  // Edit modal state
  const [editingSub, setEditingSub] = useState<PushSubscriberItem | null>(null);
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState('CITIZEN');
  const [editCategories, setEditCategories] = useState<string[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);

  // Direct Ping state
  const [pingingId, setPingingId] = useState<number | null>(null);

  // Delete state
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchSubscribers = async () => {
    setLoading(true);
    try {
      const data = await api.getPushSubscribers();
      if (Array.isArray(data)) {
        setSubscribers(data);
      } else {
        setSubscribers([]);
      }
    } catch (err: any) {
      toast.error(err?.message || (isMr ? 'सदस्य यादी लोड करता आली नाही.' : 'Failed to fetch subscriber list.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchSubscribers();
    }
  }, [isOpen]);

  // Available categories for alert configuration
  const categoryOptions = [
    { key: 'all', labelMr: 'सर्व सूचना (All Alerts)', labelEn: 'All Alerts' },
    { key: 'mandi', labelMr: 'कृषी बाजारभाव (APMC Rates)', labelEn: 'Mandi Rates' },
    { key: 'canal', labelMr: 'कालवा पाणी वाटप (Canal Water)', labelEn: 'Canal Water' },
    { key: 'power', labelMr: 'शेती वीज वेळापत्रक (Agri Power)', labelEn: 'Agri Power' },
    { key: 'gazette', labelMr: 'ग्रामसभा व शासकीय परिपत्रके', labelEn: 'Gram Sabha & Notices' },
  ];

  // Filtered subscribers
  const filteredSubscribers = useMemo(() => {
    return subscribers.filter((sub) => {
      // Tab filter
      if (filterTab === 'linked' && (!sub.userPhone && !sub.userName)) return false;
      if (filterTab === 'guest' && (sub.userPhone || sub.userName)) return false;
      if (filterTab === 'android' && !sub.platform?.toLowerCase().includes('android') && !sub.platform?.toLowerCase().includes('chrome')) return false;
      if (filterTab === 'apple' && !sub.platform?.toLowerCase().includes('apple') && !sub.platform?.toLowerCase().includes('safari')) return false;

      // Search query
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      const name = (sub.userName || '').toLowerCase();
      const phone = (sub.userPhone || '').toLowerCase();
      const email = (sub.userEmail || '').toLowerCase();
      const platform = (sub.platform || '').toLowerCase();
      const categories = (sub.categories || '').toLowerCase();
      const ward = (sub.userWard || '').toLowerCase();

      return (
        name.includes(q) ||
        phone.includes(q) ||
        email.includes(q) ||
        platform.includes(q) ||
        categories.includes(q) ||
        ward.includes(q)
      );
    });
  }, [subscribers, filterTab, searchQuery]);

  // Statistics
  const totalCount = subscribers.length;
  const linkedCount = subscribers.filter((s) => s.userPhone || s.userName).length;
  const guestCount = totalCount - linkedCount;
  const androidCount = subscribers.filter((s) => s.platform?.toLowerCase().includes('android') || s.platform?.toLowerCase().includes('chrome')).length;
  const appleCount = subscribers.filter((s) => s.platform?.toLowerCase().includes('apple') || s.platform?.toLowerCase().includes('safari')).length;

  const handleOpenEdit = (sub: PushSubscriberItem) => {
    setEditingSub(sub);
    setEditPhone(sub.userPhone || '');
    setEditRole(sub.userRole || 'CITIZEN');
    const cats = (sub.categories || 'all').split(',').map((c) => c.trim()).filter(Boolean);
    setEditCategories(cats);
  };

  const handleToggleCategory = (catKey: string) => {
    if (catKey === 'all') {
      if (editCategories.includes('all')) {
        setEditCategories([]);
      } else {
        setEditCategories(['all', 'mandi', 'canal', 'power', 'gazette']);
      }
      return;
    }

    if (editCategories.includes(catKey)) {
      setEditCategories(editCategories.filter((c) => c !== catKey && c !== 'all'));
    } else {
      setEditCategories([...editCategories, catKey]);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSub) return;
    setSavingEdit(true);
    try {
      const payload = {
        phone: editPhone.trim(),
        role: editRole,
        categories: editCategories.length > 0 ? editCategories.join(',') : 'all',
      };
      const updated = await api.updatePushSubscriber(editingSub.id, payload);
      setSubscribers((prev) =>
        prev.map((s) => (s.id === editingSub.id ? { ...s, ...updated } : s))
      );
      toast.success(
        isMr ? 'सदस्य माहिती यशस्वीरीत्या अद्यतनित केली!' : 'Subscriber details updated successfully!'
      );
      setEditingSub(null);
    } catch (err: any) {
      toast.error(err?.message || (isMr ? 'बदल जतन करता आले नाहीत.' : 'Failed to update subscriber.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteSubscriber = async (id: number) => {
    const confirmed = window.confirm(
      isMr
        ? 'तुम्ही या डिव्हाइसची पुश सूचना नोंदणी नक्की काढून टाकू इच्छिता काय?'
        : 'Are you sure you want to remove this push notification subscription?'
    );
    if (!confirmed) return;

    setDeletingId(id);
    try {
      await api.deletePushSubscriber(id);
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
      toast.info(
        isMr ? 'डिव्हाइस सदस्यता यशस्वीरीत्या काढून टाकली.' : 'Device subscription removed.'
      );
      onRefreshCount?.();
    } catch (err: any) {
      toast.error(err?.message || (isMr ? 'काढून टाकणे अयशस्वी.' : 'Failed to remove subscriber.'));
    } finally {
      setDeletingId(null);
    }
  };

  const handleSendDirectPing = async (sub: PushSubscriberItem) => {
    setPingingId(sub.id);
    try {
      const res = await api.sendDirectPushNotification(sub.id, {
        title: isMr ? '🔔 थेट चाचणी सूचना (Asgaon GP)' : '🔔 Direct Test Ping (Asgaon GP)',
        message: isMr
          ? 'तुमच्या मोबाईल / ब्राऊझरवर थेट सूचना यशस्वीरीत्या कार्यरत आहेत.'
          : 'Direct push notification is working smoothly on your device!',
        url: '/announcements',
        category: 'all',
      });

      if (res?.delivered) {
        toast.success(
          isMr
            ? `या डिव्हाइसवर चाचणी सूचना पाठवली गेली! (ID #${sub.id})`
            : `Test ping delivered to device (ID #${sub.id})!`
        );
      } else {
        toast.warning(
          isMr
            ? 'सूचना पाठवता आली नाही किंवा ब्राऊझर ऑफलाइन असू शकतो.'
            : 'Push could not be delivered (device may be offline or session expired).'
        );
      }
    } catch (err: any) {
      toast.error(err?.message || (isMr ? 'चाचणी सूचना अयशस्वी.' : 'Failed to send test ping.'));
    } finally {
      setPingingId(null);
    }
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return isMr ? 'नोंद उपलब्ध नाही' : 'N/A';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(isMr ? 'mr-IN' : 'en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  const getPlatformIcon = (platform: string) => {
    const p = (platform || '').toLowerCase();
    if (p.includes('android')) return 'smartphone';
    if (p.includes('apple') || p.includes('safari')) return 'laptop';
    if (p.includes('firefox')) return 'globe';
    if (p.includes('edge') || p.includes('windows')) return 'tv';
    return 'notifications_active';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Top Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-950 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shadow-xs">
              <LucideIcon name="notifications_active" className="text-[22px] text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading font-extrabold text-lg sm:text-xl text-white">
                  {isMr ? 'पुश सूचना नोंदणीकृत सदस्य व्यवस्थापक' : 'Push Notification Subscribers'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-black text-emerald-200">
                  {totalCount} {isMr ? 'डिव्हाइसेस' : 'Devices'}
                </span>
              </div>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                {isMr
                  ? 'नागरिक माहिती, ब्राऊझर प्लॅटफॉर्म, थेट चाचणी (Ping), संपादन व हटवण्याची सुविधा (Full CRUD)'
                  : 'Citizen identities, device platforms, direct test pings, category preferences, and device management'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
            title={isMr ? 'बंद करा' : 'Close'}
          >
            <LucideIcon name="close" className="text-[18px]" />
          </button>
        </div>

        {/* Audience Metrics Bar */}
        <div className="px-6 py-3.5 bg-stone-50 border-b border-stone-200 grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="bg-white p-3 rounded-2xl border border-stone-200/80 shadow-2xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
              {isMr ? 'एकूण डिव्हाइसेस' : 'Total Devices'}
            </div>
            <div className="text-lg font-black text-emerald-900 mt-0.5 flex items-center gap-1.5">
              <span>🔔 {totalCount}</span>
            </div>
          </div>

          <div className="bg-white p-3 rounded-2xl border border-stone-200/80 shadow-2xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
              {isMr ? 'नोंदणीकृत नागरिक' : 'Linked Citizens'}
            </div>
            <div className="text-lg font-black text-emerald-700 mt-0.5 flex items-center gap-1.5">
              <span>👤 {linkedCount}</span>
            </div>
          </div>

          <div className="bg-white p-3 rounded-2xl border border-stone-200/80 shadow-2xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
              {isMr ? 'अनामित अभ्यागत' : 'Guest Devices'}
            </div>
            <div className="text-lg font-black text-amber-700 mt-0.5 flex items-center gap-1.5">
              <span>🌐 {guestCount}</span>
            </div>
          </div>

          <div className="bg-white p-3 rounded-2xl border border-stone-200/80 shadow-2xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
              {isMr ? 'अँड्रॉइड / ऍपल' : 'Android / Apple'}
            </div>
            <div className="text-lg font-black text-stone-800 mt-0.5 flex items-center gap-2 text-sm">
              <span className="text-emerald-700">📱 {androidCount}</span>
              <span className="text-stone-400">|</span>
              <span className="text-indigo-700">🍏 {appleCount}</span>
            </div>
          </div>
        </div>

        {/* Filter Controls & Search */}
        <div className="px-6 py-3 border-b border-stone-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0 bg-white">
          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
            {[
              { id: 'all', label: isMr ? 'सर्व' : 'All', count: totalCount },
              { id: 'linked', label: isMr ? 'नागरिक' : 'Citizens', count: linkedCount },
              { id: 'guest', label: isMr ? 'अतिथी' : 'Guests', count: guestCount },
              { id: 'android', label: 'Android / Chrome', count: androidCount },
              { id: 'apple', label: 'Apple Safari', count: appleCount },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  filterTab === tab.id
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200 border border-stone-200'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                    filterTab === tab.id
                      ? 'bg-emerald-950 text-emerald-200'
                      : 'bg-stone-200 text-stone-700'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Input & Refresh */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <LucideIcon
                name="search"
                className="text-[16px] text-stone-400 absolute left-3 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isMr ? 'नाव, फोन किंवा प्लॅटफॉर्म शोधा...' : 'Search name, phone, device...'}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:border-emerald-700 text-xs text-stone-800 outline-none transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  <LucideIcon name="close" className="text-[14px]" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={fetchSubscribers}
              disabled={loading}
              className="p-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 transition-all cursor-pointer"
              title={isMr ? 'रिफ्रेश करा' : 'Refresh'}
            >
              <LucideIcon name="refresh" className={`text-[16px] ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Subscribers Table / List Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {loading ? (
            <div className="py-16 text-center space-y-3">
              <LucideIcon name="refresh" className="animate-spin text-3xl text-emerald-700 mx-auto" />
              <div className="text-sm font-bold text-stone-600">
                {isMr ? 'नोंदणीकृत सदस्य माहिती लोड होत आहे...' : 'Loading enrolled subscriber records...'}
              </div>
            </div>
          ) : filteredSubscribers.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-stone-50 rounded-2xl border border-dashed border-stone-300">
              <div className="w-12 h-12 rounded-2xl bg-stone-200 text-stone-500 mx-auto flex items-center justify-center">
                <LucideIcon name="notifications_off" className="text-2xl" />
              </div>
              <div className="text-sm font-bold text-stone-700">
                {isMr ? 'कोणतेही नोंदणीकृत डिव्हाइस आढळले नाही' : 'No matching subscribers found'}
              </div>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                {searchQuery
                  ? isMr
                    ? 'शोध निकष बदलून पहा.'
                    : 'Try modifying your search or filter criteria.'
                  : isMr
                  ? 'नागरिकांनी किंवा ॲडमिनने ब्राऊझरमध्ये सूचना सुरू केल्यानंतर येथे डिव्हाइसेस दिसतील.'
                  : 'Devices will appear here once citizens permit push notifications on their browsers.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100 border border-stone-200 rounded-2xl overflow-hidden shadow-2xs bg-white">
              {filteredSubscribers.map((sub) => {
                const isLinked = Boolean(sub.userPhone || sub.userName);
                const isPinging = pingingId === sub.id;
                const isDeleting = deletingId === sub.id;

                return (
                  <div
                    key={sub.id}
                    className="p-4 hover:bg-emerald-50/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    {/* Left: Avatar + Identity */}
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs ${
                          isLinked
                            ? 'bg-gradient-to-br from-emerald-800 to-emerald-950 text-white'
                            : 'bg-stone-100 border border-stone-200 text-stone-600'
                        }`}
                      >
                        {isLinked ? (
                          (sub.userName || sub.userPhone || 'U').substring(0, 2).toUpperCase()
                        ) : (
                          <LucideIcon name="devices" className="text-[18px] text-stone-500" />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-heading font-extrabold text-stone-900 text-sm">
                            {sub.userName || (isMr ? 'अनामित ग्रामस्थ (Visitor)' : 'Guest Village Resident')}
                          </span>

                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${
                              isLinked
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {isLinked ? (sub.userRole || 'CITIZEN') : (isMr ? 'अतिथी' : 'GUEST')}
                          </span>

                          <span className="text-[10px] font-mono text-stone-400 bg-stone-100 px-1.5 py-0.5 rounded">
                            ID #{sub.id}
                          </span>
                        </div>

                        {/* Phone / Email details */}
                        <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600">
                          {sub.userPhone ? (
                            <span className="font-semibold text-emerald-900 flex items-center gap-1">
                              <LucideIcon name="smartphone" className="text-[13px] text-emerald-700" />
                              <span>+91 {sub.userPhone}</span>
                            </span>
                          ) : (
                            <span className="text-stone-400 italic">
                              {isMr ? 'मोबाईल नंबर जोडलेला नाही' : 'No mobile linked'}
                            </span>
                          )}

                          {sub.userEmail && (
                            <span className="text-stone-500 flex items-center gap-1">
                              <LucideIcon name="mail" className="text-[13px]" />
                              <span>{sub.userEmail}</span>
                            </span>
                          )}

                          {sub.userWard && (
                            <span className="text-stone-500 flex items-center gap-1">
                              <LucideIcon name="location_on" className="text-[13px] text-amber-600" />
                              <span>{sub.userWard}</span>
                            </span>
                          )}
                        </div>

                        {/* Device / Platform & Endpoint */}
                        <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-stone-500 pt-0.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-stone-100 border border-stone-200 font-semibold text-stone-700">
                            <LucideIcon name={getPlatformIcon(sub.platform)} className="text-[13px] text-emerald-700" />
                            <span>{sub.platform || 'Browser Device'}</span>
                          </span>

                          <span className="font-mono text-[10px] text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded border border-stone-200">
                            {isMr ? 'डिव्हाइस आयडी: ' : 'Device ID: '}{sub.endpointMasked}
                          </span>

                          <span className="text-stone-400 text-[10px]">
                            • {isMr ? 'नोंदणी: ' : 'Enrolled: '}
                            {formatDate(sub.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Subscribed Category Tags & Action Buttons */}
                    <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-start sm:items-center md:items-end lg:items-center justify-between gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-stone-100">
                      {/* Category Badges */}
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {(sub.categories || 'all').split(',').map((cat) => (
                          <span
                            key={cat}
                            className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-800"
                          >
                            {cat === 'all'
                              ? isMr ? 'सर्व' : 'All'
                              : cat === 'mandi'
                              ? isMr ? 'मंडी' : 'Mandi'
                              : cat === 'canal'
                              ? isMr ? 'कालवा' : 'Canal'
                              : cat === 'power'
                              ? isMr ? 'वीज' : 'Power'
                              : cat}
                          </span>
                        ))}
                      </div>

                      {/* Action Buttons (Ping, Edit, Delete) */}
                      <div className="flex items-center gap-1.5 self-end sm:self-auto">
                        <button
                          type="button"
                          onClick={() => handleSendDirectPing(sub)}
                          disabled={isPinging}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          title={isMr ? 'या डिव्हाइसवर थेट चाचणी सूचना पाठवा' : 'Send direct test ping to this device'}
                        >
                          <LucideIcon
                            name={isPinging ? 'refresh' : 'notifications_active'}
                            className={`text-[14px] ${isPinging ? 'animate-spin' : ''}`}
                          />
                          <span>{isPinging ? '...' : (isMr ? 'चाचणी' : 'Ping')}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEdit(sub)}
                          className="p-1.5 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-700 text-xs font-bold transition-all flex items-center justify-center cursor-pointer"
                          title={isMr ? 'माहिती व कॅटेगरी बदला' : 'Edit categories or details'}
                        >
                          <LucideIcon name="edit" className="text-[14px]" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteSubscriber(sub.id)}
                          disabled={isDeleting}
                          className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs font-bold transition-all flex items-center justify-center cursor-pointer disabled:opacity-50"
                          title={isMr ? 'हे डिव्हाइस काढून टाका (Delete)' : 'Delete subscription'}
                        >
                          <LucideIcon name="trash" className="text-[14px]" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Bottom Bar */}
        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between shrink-0">
          <div className="text-xs text-stone-500 font-medium">
            {isMr
              ? `दाखवत आहे: ${filteredSubscribers.length} पैकी ${totalCount} नोंदणीकृत डिव्हाइसेस`
              : `Showing ${filteredSubscribers.length} of ${totalCount} enrolled devices`}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-stone-800 hover:bg-stone-900 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
          >
            {isMr ? 'पूर्ण झाले (बंद करा)' : 'Done (Close)'}
          </button>
        </div>

        {/* --- EDIT SUBSCRIBER SUB-MODAL --- */}
        {editingSub && (
          <div className="absolute inset-0 z-60 bg-black/50 backdrop-blur-2xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-2xl max-w-md w-full space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                    <LucideIcon name="edit" className="text-[16px]" />
                  </div>
                  <h3 className="font-heading font-extrabold text-stone-900 text-base">
                    {isMr ? 'सदस्य माहिती संपादन (ID #' + editingSub.id + ')' : 'Edit Subscriber (ID #' + editingSub.id + ')'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingSub(null)}
                  className="text-stone-400 hover:text-stone-600"
                >
                  <LucideIcon name="close" className="text-[18px]" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {isMr ? 'जोडलेला मोबाईल नंबर' : 'Associated Mobile Phone'}
                  </label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="e.g. 9822104500"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs text-stone-800 outline-none focus:border-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {isMr ? 'भूमिका (Role)' : 'Role'}
                  </label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs text-stone-800 outline-none focus:border-emerald-700 bg-white"
                  >
                    <option value="CITIZEN">{isMr ? 'नागरिक (CITIZEN)' : 'Citizen'}</option>
                    <option value="FARMER">{isMr ? 'शेतकरी (FARMER)' : 'Farmer'}</option>
                    <option value="BUSINESS_OWNER">{isMr ? 'व्यापारी (BUSINESS OWNER)' : 'Business Owner'}</option>
                    <option value="ADMIN">{isMr ? 'प्रशासक (ADMIN)' : 'Admin'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    {isMr ? 'सूचना विषय / वर्गवारी (Alert Categories)' : 'Subscribed Alert Categories'}
                  </label>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {categoryOptions.map((opt) => {
                      const isChecked = editCategories.includes(opt.key);
                      return (
                        <label
                          key={opt.key}
                          className="flex items-center gap-2 p-2 rounded-xl border border-stone-200 hover:bg-stone-50 cursor-pointer text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleCategory(opt.key)}
                            className="rounded text-emerald-700 focus:ring-emerald-700"
                          />
                          <span className="font-medium text-stone-800">
                            {isMr ? opt.labelMr : opt.labelEn}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => setEditingSub(null)}
                    className="px-4 py-2 rounded-xl bg-stone-100 text-stone-700 font-bold text-xs hover:bg-stone-200"
                  >
                    {isMr ? 'रद्द करा' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow-xs disabled:opacity-50"
                  >
                    {savingEdit
                      ? (isMr ? 'जतन करत आहे...' : 'Saving...')
                      : (isMr ? 'बदल जतन करा' : 'Save Changes')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
