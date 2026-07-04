'use client';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { auth, onAuthStateChanged, db, doc, getDoc, setDoc } from '@/lib/firebase';
import {
  BuildingOffice2Icon,
  PhoneIcon,
  MapPinIcon,
  GlobeAltIcon,
  IdentificationIcon,
  CheckCircleIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline';

// Component that uses useSearchParams
function ProfileContent() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    mobileNumber: '',
    companyAddress: '',
    gstNumber: '',
    website: '',
  });
  const router = useRouter();
  const searchParams = useSearchParams();
  const isWelcome = searchParams.get('welcome') === '1';

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        router.push('/');
        return;
      }
      setUser(u);
      const snap = await getDoc(doc(db, 'clients', u.uid));
      if (snap.exists()) {
        const data = snap.data();
        setForm({
          companyName: data.companyName || '',
          mobileNumber: data.mobileNumber || '',
          companyAddress: data.companyAddress || '',
          gstNumber: data.gstNumber || '',
          website: data.website || '',
        });
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await setDoc(
        doc(db, 'clients', user.uid),
        {
          uid: user.uid,
          name: user.displayName || '',
          email: user.email || '',
          photoURL: user.photoURL || '',
          ...form,
          profileCompleted: true,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setSaved(true);
      setTimeout(() => router.push('/dashboard'), 900);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <nav className="fixed w-full z-50 top-0 glass border-b border-black/5">
        <div className="container-custom">
          <div className="flex justify-between items-center h-20">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-garnet-500 to-garnet-glow">
                <span className="text-white font-display font-bold text-xl">S</span>
              </div>
              <span className="text-2xl font-display font-bold">
                <span className="gradient-text">Softmax</span><span className="text-ink">.in</span>
              </span>
            </Link>
            {!isWelcome && (
              <Link href="/dashboard" className="flex items-center gap-2 text-[#7A6F68] hover:text-garnet-500 transition-colors font-medium text-sm">
                <ArrowLeftIcon className="w-4 h-4" /> Back to Dashboard
              </Link>
            )}
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-16">
        <div className="container-custom max-w-2xl">
          {isWelcome && (
            <div className="eyebrow mb-4">
              <span className="status-dot"></span>
              One last step
            </div>
          )}
          <h1 className="text-3xl md:text-4xl font-display font-bold text-ink mb-2">
            {isWelcome ? 'Welcome — complete your ' : 'Your '}
            <span className="gradient-text">company profile</span>
          </h1>
          <p className="text-[#7A6F68] mb-9">
            These details help our team scope, invoice, and support your project correctly.
          </p>

          <form onSubmit={handleSave} className="card-premium space-y-5">
            <div className="flex items-center gap-4 pb-5 border-b border-[#EEE7DF]">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="" className="w-14 h-14 rounded-full border-2 border-garnet-500/30" />
              ) : (
                <div className="w-14 h-14 rounded-full bg-garnet-500/10 flex items-center justify-center">
                  <IdentificationIcon className="w-7 h-7 text-garnet-500" />
                </div>
              )}
              <div>
                <p className="font-semibold text-ink">{user?.displayName}</p>
                <p className="text-sm text-[#7A6F68] font-mono">{user?.email}</p>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-ink mb-1.5">
                <BuildingOffice2Icon className="w-4 h-4 text-garnet-500" /> Company Name
              </label>
              <input
                type="text"
                required
                className="input-modern"
                placeholder="e.g. Acme Pvt. Ltd."
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-ink mb-1.5">
                <PhoneIcon className="w-4 h-4 text-garnet-500" /> Mobile Number
              </label>
              <input
                type="tel"
                required
                pattern="[0-9+ ]{7,15}"
                className="input-modern"
                placeholder="+91 98765 43210"
                value={form.mobileNumber}
                onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-ink mb-1.5">
                <MapPinIcon className="w-4 h-4 text-garnet-500" /> Company Address
              </label>
              <textarea
                rows="2"
                className="input-modern"
                placeholder="Street, city, state, PIN code"
                value={form.companyAddress}
                onChange={(e) => setForm({ ...form, companyAddress: e.target.value })}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-ink mb-1.5">
                  <IdentificationIcon className="w-4 h-4 text-garnet-500" /> GST Number
                </label>
                <input
                  type="text"
                  className="input-modern"
                  placeholder="Optional"
                  value={form.gstNumber}
                  onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-ink mb-1.5">
                  <GlobeAltIcon className="w-4 h-4 text-garnet-500" /> Website
                </label>
                <input
                  type="text"
                  className="input-modern"
                  placeholder="Optional"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full mt-2">
              {saved ? (
                <><CheckCircleIcon className="w-5 h-5" /> Saved — redirecting…</>
              ) : saving ? (
                'Saving…'
              ) : (
                'Save & Continue to Dashboard'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// Main export with Suspense boundary
export default function Profile() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <div className="spinner"></div>
      </div>
    }>
      <ProfileContent />
    </Suspense>
  );
}