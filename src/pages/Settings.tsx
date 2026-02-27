import React, { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Camera, Lock, Store } from 'lucide-react';
import { useChangePasswordMutation, useGetProviderProfileQuery, useUpdateProviderProfileMutation } from '../services/providerApi';

export function Settings() {
  const { data: profileData, isLoading } = useGetProviderProfileQuery();
  const [updateProfile, { isLoading: isSaving }] = useUpdateProviderProfileMutation();
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();

  const profile = (profileData as any)?.data ?? profileData;

  const [form, setForm] = useState({
    restaurantName: '',
    contactEmail: '',
    phoneNumber: '',
    restaurantAddress: '',
    profile: '',
  });
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile || hasHydrated) return;
    setForm({
      restaurantName: profile.restaurantName || '',
      contactEmail: profile.contactEmail || '',
      phoneNumber: profile.phoneNumber || '',
      restaurantAddress: profile.restaurantAddress || '',
      profile: profile.profile || '',
    });
    setLogoPreview(profile.profile || null);
    setHasHydrated(true);
  }, [profile, hasHydrated]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setLogoPreview(result);
        setForm(prev => ({ ...prev, profile: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveRestaurantInfo = async (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    setSaveMessage(null);
    setSaveError(null);
    try {
      await updateProfile({
        restaurantName: form.restaurantName,
        contactEmail: form.contactEmail,
        phoneNumber: form.phoneNumber,
        restaurantAddress: form.restaurantAddress,
        profile: form.profile,
      }).unwrap();
      setSaveMessage('Restaurant info updated.');
    } catch (error) {
      setSaveError('Unable to update restaurant info. Please try again.');
    }
  };

  const handlePasswordFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPasswordMessage(null);
    setPasswordError(null);

    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmNewPassword) {
      setPasswordError('Please fill out all password fields.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmNewPassword: passwordForm.confirmNewPassword,
      }).unwrap();
      setPasswordMessage('Password updated successfully.');
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
    } catch (error) {
      setPasswordError('Unable to update password. Please try again.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500">Manage your restaurant information and account security.</p>
        {isLoading && (
          <p className="text-sm text-gray-400">Loading profile...</p>
        )}
      </div>

      {/* Restaurant Information & Logo */}
      <Card className="p-8">
        <div className="flex items-center gap-6 mb-8 pb-8 border-b border-gray-100">
          <div className="relative group">
            <div className="h-24 w-24 rounded-2xl bg-orange-50 flex items-center justify-center border-2 border-dashed border-orange-200 overflow-hidden">
              {logoPreview ? (
                <img src={logoPreview} alt="Restaurant Logo" className="w-full h-full object-cover" />
              ) : (
                <Store className="h-10 w-10 text-orange-300" />
              )}
            </div>
            <label className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-lg cursor-pointer shadow-lg hover:bg-primary/90 transition-all group-hover:scale-110">
              <Camera className="h-4 w-4" />
              <input type="file" className="hidden" onChange={handleLogoChange} accept="image/*" />
            </label>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Restaurant Logo</h3>
            <p className="text-sm text-gray-500 mt-1">
              Upload your restaurant brand logo. Recommended size: 512x512px.
            </p>
          </div>
        </div>

        <form className="space-y-6" onSubmit={handleSaveRestaurantInfo}>
          <div className="flex items-center gap-2 mb-4">
            <Store className="h-5 w-5 text-primary" />
            <h3 className="font-bold text-gray-900">Restaurant Details</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Restaurant Name"
              name="restaurantName"
              value={form.restaurantName}
              onChange={handleFieldChange}
              placeholder="Enter restaurant name"
            />
            <Input
              label="Contact Email"
              name="contactEmail"
              value={form.contactEmail}
              onChange={handleFieldChange}
              type="email"
            />
            <Input
              label="Phone Number"
              name="phoneNumber"
              value={form.phoneNumber}
              onChange={handleFieldChange}
            />
            <Input
              label="Restaurant Address"
              name="restaurantAddress"
              value={form.restaurantAddress}
              onChange={handleFieldChange}
            />
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-end gap-4">
            {saveError && <span className="text-sm text-red-500">{saveError}</span>}
            {saveMessage && <span className="text-sm text-green-600">{saveMessage}</span>}
            <Button className="px-8" isLoading={isSaving} type="submit">
              Save Restaurant Info
            </Button>
          </div>
        </form>
      </Card>

      {/* Security - Password Change */}
      <Card className="p-8">
        <div className="flex items-center gap-2 mb-6">
          <Lock className="h-5 w-5 text-primary" />
          <h3 className="font-bold text-gray-900">Security & Password</h3>
        </div>

        <p className="text-sm text-gray-500 mb-6">
          Update your account password to maintain security.
        </p>

        <form className="max-w-md space-y-4" onSubmit={handlePasswordSubmit}>
          <Input
            label="Current Password"
            type="password"
            name="currentPassword"
            value={passwordForm.currentPassword}
            onChange={handlePasswordFieldChange}
            placeholder="********"
          />
          <div className="grid grid-cols-1 gap-4">
            <Input
              label="New Password"
              type="password"
              name="newPassword"
              value={passwordForm.newPassword}
              onChange={handlePasswordFieldChange}
              placeholder="********"
            />
            <Input
              label="Confirm New Password"
              type="password"
              name="confirmNewPassword"
              value={passwordForm.confirmNewPassword}
              onChange={handlePasswordFieldChange}
              placeholder="********"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            {passwordError && <span className="text-sm text-red-500">{passwordError}</span>}
            {passwordMessage && <span className="text-sm text-green-600">{passwordMessage}</span>}
            <Button variant="outline" className="w-full md:w-auto" isLoading={isChangingPassword} type="submit">
              Update Password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
