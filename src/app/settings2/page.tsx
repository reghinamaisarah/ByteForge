'use client';

import { useRef, useState, useEffect } from 'react';
import Navbar from '@/components/navbar/Navbar';
import { FormInput } from '@/components/settings/Input';
import { SettingsPanel } from '@/components/settings/SettingsPanel';
import { ButtonItem } from '@/components/settings/ButtonItem';
import Image from 'next/image';
import { User, FileText, Link as LinkIcon, Settings, Pencil, Save, Trash2 } from 'lucide-react';

export default function SettingsPage() {
  const navRef = useRef<HTMLElement | null>(null);
  const [activeTab, setActiveTab] = useState<string>('profile');
  const [isPhotoHovering, setIsPhotoHovering] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false); // << NEW

  const [profileForm, setProfileForm] = useState({
    name: '',
    nickname: '',
    email: '',
    aboutMe: '',
    waNumber: '',
    domicile: '',
    dateOfBirth: '',
    gender: '',
    currentJob: '',
    currentCompany: '',
    linkedin: '',
    githubProfile: '',
    instagram: '',
    otherPortfolios: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    newEmail: '',
    newPassword: '',
    confirmPassword: '',
    deleteEmail: '',
    deleteReason: '',
    deletePassword: '',
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch('/api/user/get-user');
        const data = await response.json();

        if (response.ok) {
          setProfileForm({
            name: data.name || '',
            nickname: data.nickname || '',
            email: data.email || '',
            aboutMe: data.aboutMe || '',
            waNumber: data.waNumber || '',
            domicile: data.domicile || '',
            dateOfBirth: data.dateOfBirth || '',
            gender: data.gender || '',
            currentJob: data.currentJob || '',
            currentCompany: data.currentCompany || '',
            linkedin: data.linkedin || '',
            githubProfile: data.githubProfile || '',
            instagram: data.instagram || '',
            otherPortfolios: data.otherPortfolios || '',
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

  const handleProfileChange = async (field: string, value: string) => {
    setProfileForm({ ...profileForm, [field]: value });
    try {
      const updateData = { [field]: value, email: profileForm.email };
      const response = await fetch('/api/user/update-personal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      const result = await response.json();
      if (!response.ok) console.log('Error updating profile:', result.error);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handlePasswordChange = async (field: string, value: string) => {
    setPasswordForm({ ...passwordForm, [field]: value });
    try {
      if (field === 'newPassword' || field === 'confirmPassword') {
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
          console.log('Passwords do not match');
          return;
        }
        const updateData = { email: profileForm.email, newPassword: value };
        const response = await fetch('/api/user/update-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateData),
        });

        const result = await response.json();
        if (!response.ok) console.log('Error updating password:', result.error);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      const updateData = {
        name: profileForm.name,
        nickname: profileForm.nickname,
        email: profileForm.email,
        aboutMe: profileForm.aboutMe,
        waNumber: profileForm.waNumber,
        domicile: profileForm.domicile,
        dateOfBirth: profileForm.dateOfBirth,
        gender: profileForm.gender,
        currentJob: profileForm.currentJob,
        currentCompany: profileForm.currentCompany,
        linkedin: profileForm.linkedin,
        githubProfile: profileForm.githubProfile,
        instagram: profileForm.instagram,
        otherPortfolios: profileForm.otherPortfolios,
      };

      const response = await fetch('/api/user/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      const result = await response.json();
      if (response.ok) {
        console.log('Profile updated successfully:', result);
        setShowSuccessPopup(true); // << NEW
        setTimeout(() => setShowSuccessPopup(false), 2000); // Hide after 2 sec
      } else {
        console.log('Error updating profile:', result.error);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const deleteData = {
        email: passwordForm.deleteEmail,
        deletePassword: passwordForm.deletePassword,
        deleteReason: passwordForm.deleteReason,
      };

      const response = await fetch('/api/user/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(deleteData),
      });

      const result = await response.json();
      if (response.ok) {
        console.log('Account deleted successfully:', result);
      } else {
        console.log('Error deleting account:', result.error);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleChangePhoto = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        console.log('File selected:', file.name);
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
                  src="/api/placeholder/400/320"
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
            <FormInput id="name" label="Full Name" value={profileForm.name} onChange={(val) => handleProfileChange('name', val)} />
            <FormInput id="nickname" label="Preferred Name" value={profileForm.nickname} onChange={(val) => handleProfileChange('nickname', val)} />
            <FormInput id="email" label="Email" value={profileForm.email} onChange={(val) => handleProfileChange('email', val)} />
            <FormInput id="aboutMe" label="About Me" value={profileForm.aboutMe} multiline onChange={(val) => handleProfileChange('aboutMe', val)} />
            <div className="flex justify-end mt-4">
              <ButtonItem icon={<Save size={18} />} label={isSaving ? 'Saving...' : 'Save Changes'} color="success" onClick={handleSaveChanges} />
            </div>
          </SettingsPanel>
        );
      case 'personalInfo':
        return (
          <SettingsPanel>
            <FormInput id="waNumber" label="Phone Number" value={profileForm.waNumber} isPhone onChange={(val) => handleProfileChange('waNumber', val)} />
            <FormInput id="domicile" label="Current City" value={profileForm.domicile} onChange={(val) => handleProfileChange('domicile', val)} />
            <FormInput id="dateOfBirth" label="Date of Birth" type="text" value={profileForm.dateOfBirth} onChange={(val) => handleProfileChange('dateOfBirth', val)} />
            <FormInput id="gender" label="Gender" value={profileForm.gender} onChange={(val) => handleProfileChange('gender', val)} />
            <FormInput id="currentJob" label="Current Job / Profession" value={profileForm.currentJob} onChange={(val) => handleProfileChange('currentJob', val)} />
            <FormInput id="currentCompany" label="Current Company / Institution" value={profileForm.currentCompany} onChange={(val) => handleProfileChange('currentCompany', val)} />
            <div className="flex justify-end mt-4">
              <ButtonItem icon={<Save size={18} />} label={isSaving ? 'Saving...' : 'Save Changes'} color="success" onClick={handleSaveChanges} />
            </div>
          </SettingsPanel>
        );
      case 'profileLinks':
        return (
          <SettingsPanel>
            <FormInput id="linkedin" label="LinkedIn Profile" value={profileForm.linkedin} onChange={(val) => handleProfileChange('linkedin', val)} />
            <FormInput id="githubProfile" label="GitHub Profile" value={profileForm.githubProfile} onChange={(val) => handleProfileChange('githubProfile', val)} />
            <FormInput id="instagram" label="Instagram Profile" value={profileForm.instagram} onChange={(val) => handleProfileChange('instagram', val)} />
            <FormInput id="otherPortfolios" label="Other Portfolios" value={profileForm.otherPortfolios} multiline placeholder="Enter websites separated by commas" onChange={(val) => handleProfileChange('otherPortfolios', val)} />
            <div className="flex justify-end mt-4">
              <ButtonItem icon={<Save size={18} />} label={isSaving ? 'Saving...' : 'Save Changes'} color="success" onClick={handleSaveChanges} />
            </div>
          </SettingsPanel>
        );
      case 'account':
        return (
          <>
            <SettingsPanel>
              <div className="mb-4">
                <h3 className="text-md font-semibold text-emerald-800">Change Email or Password</h3>
              </div>
              <FormInput id="newEmail" label="New Email" type="email" value={passwordForm.newEmail} onChange={(val) => handlePasswordChange('newEmail', val)} />
              <FormInput id="newPassword" label="New Password" type="password" value={passwordForm.newPassword} onChange={(val) => handlePasswordChange('newPassword', val)} />
              <FormInput id="confirmPassword" label="Confirm New Password" type="password" value={passwordForm.confirmPassword} onChange={(val) => handlePasswordChange('confirmPassword', val)} />
              <div className="flex justify-end mt-4">
                <ButtonItem icon={<Save size={18} />} label={isSaving ? 'Saving...' : 'Save Changes'} color="success" onClick={handleSaveChanges} />
              </div>
            </SettingsPanel>
            <SettingsPanel>
              <div className="mb-4">
                <h3 className="text-md font-semibold text-red-600">Delete Account</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Warning: This action is irreversible and once it is done, all your data including your profile, settings, and course information will be permanently removed.
                </p>
              </div>
              <FormInput id="deleteReason" label="Reason for Deleting Account" value={passwordForm.deleteReason} multiline onChange={(val) => handlePasswordChange('deleteReason', val)} />
              <FormInput id="deleteEmail" label="Enter your email to confirm" type="email" value={passwordForm.deleteEmail} onChange={(val) => handlePasswordChange('deleteEmail', val)} />
              <FormInput id="deletePassword" label="Enter Password to Confirm" type="password" value={passwordForm.deletePassword} onChange={(val) => handlePasswordChange('deletePassword', val)} />
              <div className="flex justify-end mt-4">
                <ButtonItem icon={<Trash2 size={18} />} label="Delete Account" color="danger" onClick={handleDeleteAccount} />
              </div>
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
