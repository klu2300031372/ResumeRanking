import React, { useState } from 'react';
import { Save } from 'lucide-react';
import type { Specialization, UserProfile } from '../types';

interface ProfilePageProps {
  profile: UserProfile;
  specializations: Specialization[];
  onSaveProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

export function ProfilePage({ profile, specializations, onSaveProfile }: ProfilePageProps) {
  const [name, setName] = useState(profile.name || '');
  const [registrationId, setRegistrationId] = useState(profile.registrationId || '');
  const [specializationId, setSpecializationId] = useState(profile.specializationId || specializations[0]?.id || 'cse');
  const [department, setDepartment] = useState(profile.department || '');
  const [yearOfStudy, setYearOfStudy] = useState(profile.yearOfStudy || '4th Year');
  const [phone, setPhone] = useState(profile.phone || '');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    setSavedMsg(null);
    if (!name.trim()) {
      setErrMsg('Full name is required.');
      return;
    }

    setSaving(true);
    try {
      await onSaveProfile({
        name: name.trim(),
        registrationId: registrationId.trim().toUpperCase(),
        specializationId,
        department: department.trim(),
        yearOfStudy,
        phone: phone.trim(),
      });
      setSavedMsg('Profile updated successfully.');
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">Profile &amp; Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Keep your academic identity and default specialization up to date.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        {savedMsg && (
          <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
            {savedMsg}
          </div>
        )}
        {errMsg && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {errMsg}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700 mb-1.5">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-navy-900"
            />
          </div>
          <div>
            <label htmlFor="prof-email" className="block text-xs font-medium text-slate-700 mb-1.5">
              Email (account login)
            </label>
            <input
              id="prof-email"
              type="email"
              value={profile.email}
              disabled
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-reg" className="block text-xs font-medium text-slate-700 mb-1.5">
              Registration ID
            </label>
            <input
              id="prof-reg"
              type="text"
              value={registrationId}
              onChange={(e) => setRegistrationId(e.target.value)}
              placeholder="21CSE1042"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono text-slate-900 focus:outline-none focus:border-navy-900"
            />
          </div>
          <div>
            <label htmlFor="prof-year" className="block text-xs font-medium text-slate-700 mb-1.5">
              Year of Study
            </label>
            <select
              id="prof-year"
              value={yearOfStudy}
              onChange={(e) => setYearOfStudy(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:border-navy-900"
            >
              <option>1st Year</option>
              <option>2nd Year</option>
              <option>3rd Year</option>
              <option>4th Year</option>
              <option>Postgraduate</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="prof-spec" className="block text-xs font-medium text-slate-700 mb-1.5">
            Default Academic Specialization
          </label>
          <select
            id="prof-spec"
            value={specializationId}
            onChange={(e) => setSpecializationId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:border-navy-900"
          >
            {specializations.map((spec) => (
              <option key={spec.id} value={spec.id}>
                {spec.code} — {spec.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-dept" className="block text-xs font-medium text-slate-700 mb-1.5">
              Department / Faculty
            </label>
            <input
              id="prof-dept"
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="School of Engineering"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-navy-900"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
              Phone (private)
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555-0100"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-navy-900"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Account role: <span className="font-semibold text-slate-800 capitalize">{profile.role}</span>
          </p>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
