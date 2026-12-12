'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { CheckCircle2, Upload } from 'lucide-react';
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { apiFetch } from '@/lib/api';

export default function VendorRegisterPage() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const [storeName, setStoreName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [niche, setNiche] = useState('Minimalist Tailoring & Linen');
  const [city, setCity] = useState('Dhaka');
  const [businessAddress, setBusinessAddress] = useState('');

  const [kycDocPath, setKycDocPath] = useState('');
  const [kycFileName, setKycFileName] = useState('');
  const [payoutMethod, setPayoutMethod] = useState('bank');
  const [payoutAccount, setPayoutAccount] = useState('');
  const [consent, setConsent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
      setSlugAvailable(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await apiFetch<{ available: boolean }>(`/vendors/check-slug?slug=${slug}`);
        setSlugAvailable(res.available);
      } catch {
        setSlugAvailable(null);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [slug]);

  const handleStoreNameChange = (val: string) => {
    setStoreName(val);
    const auto = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    setSlug(auto);
  };

  const handleKycUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await apiFetch<{ path: string }>('/media/kyc', {
        method: 'POST',
        body: form,
      });
      setKycDocPath(res.path);
      setKycFileName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'KYC upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!consent) {
      setError('Please accept the marketplace commission and escrow terms');
      return;
    }
    setLoading(true);
    try {
      await apiFetch('/auth/vendor/register', {
        method: 'POST',
        body: JSON.stringify({
          ownerName,
          email,
          phone,
          password,
          storeName,
          slug,
          niche,
          city,
          businessAddress,
          payoutMethod,
          payoutAccount,
          kycDocPath: kycDocPath || undefined,
        }),
      });
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Vendor application failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      kicker="PARTNER APPLICATION"
      title={step === 4 ? 'Application Under Review' : 'Sell on Nokshara'}
      subtitle={
        step === 4
          ? 'Our curation team is reviewing your brand profile and KYC documents.'
          : 'Apply for an independent branded storefront with automated split payouts.'
      }
      imageUrl="/images/auth/vendor-register.webp"
    >
      {step < 4 && (
        <div className="flex items-center gap-2 border-b border-[#D2CFC5] pb-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex-1 space-y-1">
              <div className={`h-1 ${step >= s ? 'bg-[#111111]' : 'bg-[#D2CFC5]'}`} />
              <p className="text-[10px] uppercase tracking-[0.08em] text-[#4A4A48]">
                0{s} {s === 1 ? 'Owner' : s === 2 ? 'Storefront' : 'KYC & Payout'}
              </p>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="border border-[#B71C1C] bg-[#FFF1F2] px-4 py-3 text-xs text-[#B71C1C]">
          {error}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <Input label="Owner Full Name" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required />
          <Input label="Business Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Button
            type="button"
            className="w-full"
            size="lg"
            onClick={() => {
              if (!ownerName || !email || !phone || password.length < 8) {
                setError('Complete all owner fields (password min 8 chars)');
                return;
              }
              setError('');
              setStep(2);
            }}
          >
            Continue to Storefront
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <Input
            label="Brand / Store Name"
            value={storeName}
            onChange={(e) => handleStoreNameChange(e.target.value)}
            placeholder="Serein Studio"
            required
          />
          <div>
            <Input
              label="Storefront URL Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="serein-studio"
              hint={`nokshara.store/stores/${slug || 'your-brand'}`}
              required
            />
            {slugAvailable !== null && (
              <p className={`mt-1 text-xs ${slugAvailable ? 'text-[#1B5E20]' : 'text-[#B71C1C]'}`}>
                {slugAvailable ? 'Store URL is available' : 'Store URL is already taken'}
              </p>
            )}
          </div>
          <Input label="Apparel Niche" value={niche} onChange={(e) => setNiche(e.target.value)} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} required />
            <Input
              label="Business Address"
              value={businessAddress}
              onChange={(e) => setBusinessAddress(e.target.value)}
              required
            />
          </div>
          <div className="flex gap-3">
            <Button type="button" variant="outline" className="w-1/3" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button
              type="button"
              className="w-2/3"
              onClick={() => {
                if (!storeName || !slug || slugAvailable === false || !businessAddress) {
                  setError('Please provide a valid store name, available slug, and address');
                  return;
                }
                setError('');
                setStep(3);
              }}
            >
              Continue to KYC
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <span className="block kicker text-[#4A4A48]">Trade License / NID (Private Bucket)</span>
            <label className="flex cursor-pointer items-center justify-between border border-dashed border-[#1B3B2B] bg-white px-4 py-4 text-xs text-[#4A4A48] hover:bg-[#EAE8E1]">
              <span className="truncate">{kycFileName || 'Upload PDF, JPG, or PNG (max 10MB)'}</span>
              <Upload className="h-4 w-4 text-[#1B3B2B]" />
              <input type="file" accept=".pdf,image/*" onChange={handleKycUpload} className="hidden" />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block kicker text-[#4A4A48]">Payout Method</label>
              <select
                value={payoutMethod}
                onChange={(e) => setPayoutMethod(e.target.value)}
                className="h-11 w-full border border-[#D2CFC5] bg-white px-3 text-sm text-[#111111]"
              >
                <option value="bank">Bank Transfer</option>
                <option value="bkash">bKash Merchant</option>
                <option value="nagad">Nagad Merchant</option>
              </select>
            </div>
            <Input
              label="Account / Wallet Number"
              value={payoutAccount}
              onChange={(e) => setPayoutAccount(e.target.value)}
              required
            />
          </div>

          <label className="flex items-start gap-2 text-xs text-[#4A4A48] cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 accent-[#111111]"
            />
            <span>
              I agree to the 10% standard marketplace commission and 7-day post-delivery escrow settlement window.
            </span>
          </label>

          <div className="flex gap-3">
            <Button type="button" variant="outline" className="w-1/3" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button type="submit" loading={loading} className="w-2/3">
              Submit Application
            </Button>
          </div>
        </form>
      )}

      {step === 4 && (
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
          <CheckCircle2 className="h-7 w-7 text-[#1B5E20]" />
          <h2 className="font-display text-lg font-semibold text-[#111111]">
            {storeName} is queued for KYC review
          </h2>
          <p className="text-sm text-[#4A4A48] leading-relaxed">
            We sent a 6-digit verification code to <strong>{email}</strong>. Once verified and approved by our curation team, your seller dashboard will unlock.
          </p>
          <div className="flex gap-3 pt-2">
            <Link
              href={`/verify-email?target=${encodeURIComponent(email)}`}
              className="inline-flex h-10 items-center justify-center bg-[#111111] px-5 text-sm font-medium text-white"
            >
              Verify Email OTP
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center border border-[#D2CFC5] px-5 text-sm font-medium text-[#111111]"
            >
              Return Home
            </Link>
          </div>
        </div>
      )}
    </AuthSplitLayout>
  );
}
