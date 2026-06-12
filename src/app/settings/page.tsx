'use client';

import { useRef, useState, useEffect } from 'react';
import Navbar from '@/components/navbar/Navbar';
import { Input } from '@/components/settings/Input';
import { SettingsPanel } from '@/components/settings/SettingsPanel';
import { ButtonItem } from '@/components/settings/ButtonItem';
import Image from 'next/image';
import { User, FileText, Link as LinkIcon, Settings, Pencil, Save, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { z } from 'zod';
import { DeleteAccountSchema, UpdateAccountSchema, UpdatePersonalInfoSchema, UpdateProfileLinksSchema, UpdateProfileSchema } from '@/lib/schema';
import { signOut } from 'next-auth/react';

type ProfileInput = z.infer<typeof UpdateProfileSchema>;
type PersonalInput = z.infer<typeof UpdatePersonalInfoSchema>;
type ProfileLinkInput = z.infer<typeof UpdateProfileLinksSchema>;
type AccountInput = z.infer<typeof UpdateAccountSchema>;
type DeleteAccountInput = z.infer<typeof DeleteAccountSchema>;

export default function SettingsPage() {
  const navRef = useRef<HTMLElement | null>(null);
  const [activeTab, setActiveTab] = useState<string>('profile');
  const [isPhotoHovering, setIsPhotoHovering] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false); // << NEW
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ProfileInput, string>>>({});
  const [fieldErrorsPersonal, setFieldErrorsPersonal] = useState<Partial<Record<keyof PersonalInput, string>>>({});
  const [fieldErrorsProflieLink, setFieldErrorsProflieLink] = useState<Partial<Record<keyof ProfileLinkInput, string>>>({});
  const [fieldErrorsAccount, setFieldErrorsAccount] = useState<Partial<Record<keyof AccountInput, string>>>({});
  const [fieldErrorsDeleteAccount, setFieldErrorsDeleteAccount] = useState<Partial<Record<keyof DeleteAccountInput, string>>>({});
  const [imageUrl, setImageUrl] = useState("/memoji-avatar.png");
  
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    nickname: '',
    aboutMe: '',
  });

  const [personalInformation, setPersonalInformation] = useState({
    waNumber: '',
    domicile: '',
    dateOfBirth: '',
    gender: '',
    currentJob: '',
    currentCompany: '',
  });

  const [profileLink, setProfileLink] = useState({
    linkedin: '',
    githubProfile: '',
    instagram: '',
    otherPortfolios: '',
  });

  const [changeAccount, setchangeAccount] = useState({
    newPassword: '',
    confirmPassword: '',
  });

  const [deleteAccount, setDeleteAccount] = useState({
    deleteEmail: '',
    deleteReason: '',
    deletePassword: '',
  });

  useEffect(() => {
    const fetchImage = async () => {
      try {
        const response = await fetch('/api/user/photo');
        const data = await response.json();
        if (!response.ok){throw new Error(data.error || 'Failed to fetch image');} 
        setImageUrl(data.photo);  // ambil URL foto dari API
      } catch (error: any) {
        setError(error.message);
      } 
    };
  
    fetchImage();
  }, []);
  

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch('/api/user/get-user');
        const data = await response.json();

        if (response.ok) {
          setProfileForm({
            name: data.name || '',
            email: data.email || '',
            nickname: data.nickname || '',
            aboutMe: data.aboutMe || '',
          });

          setPersonalInformation({
            waNumber: data.waNumber || '',
            domicile: data.domicile || '',
            dateOfBirth: data.dateOfBirth || '',
            gender: data.gender || '',
            currentJob: data.currentJob || '',
            currentCompany: data.currentCompany || '',
          });

          setProfileLink({
            linkedin: data.linkedin,
            githubProfile: data.githubProfile,
            instagram: data.instagram,
            otherPortfolios: data.otherPortfolios,
          });

        } else {
          console.error('Failed to fetch user data:', data.error);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };
    fetchUserData();
  }, []);

  const hadleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrors({});

    const result = UpdateProfileSchema.safeParse(profileForm);

    if (!result.success) {
      const formatted = result.error.flatten().fieldErrors;
      const fieldErr: Partial<Record<keyof ProfileInput, string>> = {};

      Object.entries(formatted).forEach(([key, value]) => {
        fieldErr[key as keyof ProfileInput] = value?.[0] || "";
      });

      setFieldErrors(fieldErr);
      setPending(false);
      return;
    }

    try {
      const res = await fetch("/api/user/update-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profileForm),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Your profile has been successfully updated!!");
      } else {
        setError(data.message || "An unexpected error occurred");
        toast.error(data.message || "Error updating profile!");
      }
    } catch (err) {
      setError("Something went wrong!");
      toast.error("Something went wrong!");
    } finally {
      setPending(false);
    }
  };

  const hadleUpdatePersonalInformation = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrorsPersonal({});

    const result = UpdatePersonalInfoSchema.safeParse(personalInformation);

    if (!result.success) {
      const formatted = result.error.flatten().fieldErrors;
      const fieldErr: Partial<Record<keyof PersonalInput, string>> = {};

      Object.entries(formatted).forEach(([key, value]) => {
        fieldErr[key as keyof PersonalInput] = value?.[0] || "";
      });

      setFieldErrorsPersonal(fieldErr);
      setPending(false);
      return;
    }

    try {
      const res = await fetch("/api/user/update-personal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(personalInformation),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Your personal information has been successfully updated!!");
      } else {
        setError(data.message || "An unexpected error occurred");
      }
    } catch (err) {
      setError("Something went wrong!");
    } finally {
      setPending(false);
    }
  };

  const handleProfileLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrorsProflieLink({});

    const result = UpdateProfileLinksSchema.safeParse(profileLink);

    if (!result.success) {
      const formatted = result.error.flatten().fieldErrors;
      const fieldErr: Partial<Record<keyof ProfileLinkInput, string>> = {};

      Object.entries(formatted).forEach(([key, value]) => {
        fieldErr[key as keyof ProfileLinkInput] = value?.[0] || "";
      });

      setFieldErrorsProflieLink(fieldErr);
      setPending(false);
      return;
    }

    try {
      const res = await fetch("/api/user/update-links", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profileLink),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Your profile link has been successfully updated!!");
      } else {
        setError(data.message || "An unexpected error occurred");
      }
    } catch (err) {
      setError("Something went wrong!");
    } finally {
      setPending(false);
    }
  };
  
  const handleAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrorsAccount({});

    const result = UpdateAccountSchema.safeParse(changeAccount);

    if (!result.success) {
      const formatted = result.error.flatten().fieldErrors;
      const fieldErr: Partial<Record<keyof AccountInput, string>> = {};

      Object.entries(formatted).forEach(([key, value]) => {
        fieldErr[key as keyof AccountInput] = value?.[0] || "";
      });

      setFieldErrorsAccount(fieldErr);
      setPending(false);
      return;
    }

    try {
      const res = await fetch("/api/user/update-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(changeAccount),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Your password has been changend!!");
      } else {
        setError(data.message || "An unexpected error occurred");
      }
    } catch (err) {
      setError("Something went wrong!");
    } finally {
      setPending(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrorsDeleteAccount({});
  
    const result = DeleteAccountSchema.safeParse(deleteAccount);
  
    if (!result.success) {
      const formatted = result.error.flatten().fieldErrors;
      const fieldErr: Partial<Record<keyof DeleteAccountInput, string>> = {};
  
      Object.entries(formatted).forEach(([key, value]) => {
        fieldErr[key as keyof DeleteAccountInput] = value?.[0] || "";
      });
  
      setFieldErrorsDeleteAccount(fieldErr);
      setPending(false);
      return;
    }
  
    try {
      const res = await fetch("/api/user/delete-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(deleteAccount),
      });
  
      const data = await res.json();
  
      if (res.ok) {
        toast.success(data.message || "Account deleted successfully");
  
        await signOut({ callbackUrl: '/' });
      } else {
        setError(data.error || "An unexpected error occurred");
      }
    } catch (err) {
      setError("Something went wrong!");
    } finally {
      setPending(false);
    }
  };

  const handleChangePhoto = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
  
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
  
      const formData = new FormData();
      formData.append('photo', file);
  
      try {
        const res = await fetch('/api/user/photo', {
          method: 'POST',
          body: formData,
        });
  
        const data = await res.json();
  
        if (res.ok) {
          toast.success(data.message || "Your profile image has been successfully updated!!");
          setImageUrl(data.url);  // menyimpan URL foto ke state atau UI
        } else {
          console.error('Upload failed:', data.error);
        }
      } catch (error) {
        console.error('Error uploading photo:', error);
      }
    };
  
    input.click();
  };
  
  

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <SettingsPanel>
            {/* Profile Photo Section */}
            <div className="mb-6 pt-2">
              <h3 className="text-md font-semibold mb-3">Profile Picture</h3>
              <div
                className="relative w-32 h-32 rounded-lg overflow-hidden border-2 border-blue-400 cursor-pointer"
                onMouseEnter={() => setIsPhotoHovering(true)}
                onMouseLeave={() => setIsPhotoHovering(false)}
                onClick={handleChangePhoto}
              >
                  <Image
                    src= {imageUrl}  // Gunakan URL foto yang disimpan atau gambar placeholder
                    alt="Profile"
                    width={400}
                    height={320}
                    className="w-full h-full object-cover"
                  />
                <div
                  className={`absolute inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center transition-opacity duration-200 ${
                    isPhotoHovering ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <Pencil size={20} className="text-white mb-1" />
                  <span className="text-white text-sm font-medium">Change Photo</span>
                </div>
              </div>
            </div>
            {/* Form Inputs */}
            <form onSubmit={hadleUpdateProfile}>
            <Input
                  id="name"
                  label="Full Name"
                  disabled={pending}
                  type="text"
                  value={profileForm.name}
                  onChange={(val: string) => setProfileForm({ ...profileForm, name: val })}
                  error={fieldErrors.name}
                />
                <Input
                  id="nickname"
                  label="Nickname"
                  disabled={pending}
                  type="text"
                  value={profileForm.nickname}
                  onChange={(val: string) => setProfileForm({ ...profileForm, nickname: val })}
                  error={fieldErrors.nickname}
                />
                <Input
                  id="email"
                  label="Email"
                  disabled={pending}
                  type="email"
                  value={profileForm.email}
                  readOnly
                />
                <Input
                  id="aboutMe"
                  label="About Me"
                  disabled={pending}
                  type="text"
                  value={profileForm.aboutMe}
                  onChange={(val: string) => setProfileForm({ ...profileForm, aboutMe: val })}
                  error={fieldErrors.aboutMe}
                />
                <div className="flex justify-end mt-4">
                  <ButtonItem label='Save Change' type='submit' ></ButtonItem>
                </div>
            </form>
            </SettingsPanel>
        );
      case 'personalInfo':
        return (
          <SettingsPanel>
            <form onSubmit={hadleUpdatePersonalInformation}>
              <Input
                id='waNumber'
                label='WhatsApp Number'
                type="tel"
                disabled={pending}
                placeholder="+62/08 xxx-xxxx-xxxx"
                value={personalInformation.waNumber}
                onChange={(val: string) => setPersonalInformation({ ...personalInformation, waNumber: val })}
                error={fieldErrorsPersonal.waNumber}
              />
             <Input
                id='domicile'
                label='Domicile'
                disabled={pending}
                type="text"
                placeholder="Bandung"
                value={personalInformation.domicile}
                onChange={(val: string) => setPersonalInformation({ ...personalInformation, domicile: val })}
                error={fieldErrorsPersonal.domicile}
              />
              <Input
                id='dateOfBirth'
                label='Date of Birth'
                disabled={pending}
                type="date"
                // placeholder={profile.email}
                value={personalInformation.dateOfBirth}
                onChange={(val: string) => setPersonalInformation({ ...personalInformation, dateOfBirth: val })}
                error={fieldErrorsPersonal.dateOfBirth}
              />
              <Input
                id='gender'
                label='gender'
                disabled={pending}
                type="text"
                // placeholder={profile.aboutMe}
                value={personalInformation.gender}
                onChange={(val: string) => setPersonalInformation({ ...personalInformation, gender: val })}
                error={fieldErrorsPersonal.gender}
              />
              <Input
                id='currentJob'
                label='Current Job'
                disabled={pending}
                type="text"
                // placeholder={profile.aboutMe}
                value={personalInformation.currentJob}
                onChange={(val: string) => setPersonalInformation({ ...personalInformation, currentJob: val })}
                error={fieldErrorsPersonal.currentJob}
              />
              <Input
                id='currentCompany'
                label='Current Company'
                disabled={pending}
                type="text"
                // placeholder={profile.aboutMe}
                value={personalInformation.currentCompany}
                onChange={(val: string) => setPersonalInformation({ ...personalInformation, currentCompany: val })}
                error={fieldErrorsPersonal.currentCompany}
              />
              <div className="flex justify-end mt-4">
                <ButtonItem label='Save Change' type='submit' ></ButtonItem>
              </div>
            </form>
          </SettingsPanel>
        );
      case 'profileLinks':
        return (
          <SettingsPanel>
            <form onSubmit={handleProfileLink}>
              <Input
                id='linkedin'
                label='LinkedIn Profile'
                disabled={pending}
                type="text"
                placeholder="linkedin.com/in/your-profile"
                value={profileLink.linkedin || ''}
                onChange={(val: string) => setProfileLink({ ...profileLink, linkedin: val })}
                error={fieldErrorsProflieLink.linkedin}
              />
             <Input
                id='githubProfile'
                label='Github Profile'
                disabled={pending}
                type="text"
                placeholder="github.com/your-profile"
                value={profileLink.githubProfile || ''}
                onChange={(val: string) => setProfileLink({ ...profileLink, githubProfile: val })}
                error={fieldErrorsProflieLink.githubProfile}
              />
              <Input
                id='instagram'
                label='Instagram Profile'
                disabled={pending}
                type="text"
                placeholder="instagram.com/your-profile"
                value={profileLink.instagram || ''}
                onChange={(val: string) => setProfileLink({ ...profileLink, instagram: val })}
                error={fieldErrorsProflieLink.instagram}
              />
              <Input
                id='otherPortfolios'
                label='Other Portfolios'
                disabled={pending}
                type="text"
                placeholder="your-portfolio.com"
                value={profileLink.otherPortfolios || ''}
                onChange={(val: string) => setProfileLink({ ...profileLink, otherPortfolios: val })}
                error={fieldErrorsProflieLink.otherPortfolios}
              />
              <div className="flex justify-end mt-4">
                <ButtonItem label='Save Change' type='submit' ></ButtonItem>
              </div>
            </form>
          </SettingsPanel>
        );
      case 'account':
        return (
          <>
            <SettingsPanel>
              <div className="mb-4">
                <h3 className="text-md font-semibold text-emerald-800">Change Password</h3>
              </div>
              <form onSubmit={handleAccount}>
              <Input
                id='newPassword'
                label='New Password'
                disabled={pending}
                type="password"
                // placeholder={profile.aboutMe}
                value={changeAccount.newPassword}
                onChange={(val: string) => setchangeAccount({ ...changeAccount, newPassword: val })}
                error={fieldErrorsAccount.newPassword}
              />
              <Input
                id='confirmPassword'
                label='Confirm Password'
                disabled={pending}
                type="password"
                // placeholder={profile.aboutMe}
                value={changeAccount.confirmPassword}
                onChange={(val: string) => setchangeAccount({ ...changeAccount, confirmPassword: val })}
                error={fieldErrorsAccount.newPassword}
              />
              <div className="flex justify-end mt-4">
                <ButtonItem label='Save Change' type='submit' ></ButtonItem>
              </div>
            </form>
            </SettingsPanel>
            <SettingsPanel>
              <div className="mb-4">
                <h3 className="text-md font-semibold text-red-600">Delete Account</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Warning: This action is irreversible and once it is done, all your data including your profile, settings, and course information will be permanently removed.
                </p>
              </div>
              <form onSubmit={handleDeleteAccount}>
              <Input
                id='deleteReason'
                label='Reason'
                disabled={pending}
                type="text"
                placeholder="Reason For Delete Account"
                value={deleteAccount.deleteReason}
                onChange={(val: string) => setDeleteAccount({ ...deleteAccount, deleteReason: val })}
                error={fieldErrorsDeleteAccount.deleteReason}
              />
              <Input
                id='deleteEmail'
                label='Email'
                disabled={pending}
                type="email"
                placeholder="Confirm your email"
                value={deleteAccount.deleteEmail}
                onChange={(val: string) => setDeleteAccount({ ...deleteAccount, deleteEmail: val })}
                error={fieldErrorsDeleteAccount.deleteEmail}
              />
              <Input
                id='deletePassword'
                label='Password'
                disabled={pending}
                type="password"
                placeholder="Confirm your password"
                value={deleteAccount.deletePassword}
                onChange={(val: string) => setDeleteAccount({ ...deleteAccount, deletePassword: val })}
                error={fieldErrorsDeleteAccount.deletePassword}
              />
              <div className="flex justify-end mt-4">
                <ButtonItem color='danger' label='Delete Account' type='submit' ></ButtonItem>
              </div>
            </form>
            </SettingsPanel>
          </>
        );
      default:
        return <div>Select a tab</div>;
    }
  };

  const renderSidebar = () => (
    <div className="w-full lg:w-64 flex flex-col gap-3 mb-6 lg:mb-0">
      <ButtonItem icon={<User className="w-5 h-5" />} label="Profile" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
      <ButtonItem icon={<FileText className="w-5 h-5" />} label="Personal Information" active={activeTab === 'personalInfo'} onClick={() => setActiveTab('personalInfo')} />
      <ButtonItem icon={<LinkIcon className="w-5 h-5" />} label="Profile Links" active={activeTab === 'profileLinks'} onClick={() => setActiveTab('profileLinks')} />
      <ButtonItem icon={<Settings className="w-5 h-5" />} label="Account" active={activeTab === 'account'} onClick={() => setActiveTab('account')} />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 relative">
      <Navbar navRef={navRef} />
      <div className="container mx-auto pt-24 px-4 pb-10">
        <div className="flex flex-col lg:flex-row gap-6">
          {renderSidebar()}
          <div className="flex-1">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="bg-emerald-800 text-white py-3 px-6">
                <h1 className="text-base font-semibold">{activeTab === 'profile' ? 'Profile Settings' : activeTab === 'personalInfo' ? 'Personal Information' : activeTab === 'profileLinks' ? 'Profile Links' : 'Account Settings'}</h1>
              </div>
              <div className="p-6">{renderTabContent()}</div>
            </div>
          </div>
        </div>
      </div>
      {/* Popup Success Message */}
      {showSuccessPopup && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-emerald-600 text-emerald-800 rounded-lg px-6 py-4 shadow-lg text-lg font-semibold">
            Changes Saved Successfully!
          </div>
        </div>
      )}
    </div>
  );
}
