import React from 'react';
import { Building2, User, FileCheck, MapPin } from 'lucide-react';


// ProfilePage Component

/**
 * ProfilePage Component
 * 
 * Displays pharmacy information and user access level
 * - Pharmacy identity (name, owner, license, location)
 * - Profile image (fallback to initials)
 * - User role badge
 */
import { useAuth } from '../context/AuthContext';

const ProfilePage: React.FC = () => {
  const { user, profile: userProfile, role } = useAuth();

  const profile = {
    pharmacyName: 'MediSort Pharmacy', // Hardcoded for now
    ownerName: userProfile?.full_name || user?.email || 'Unknown User',
    licenseNumber: 'DL-00123456789',
    location: 'Mumbai, Maharashtra',
    role: role === 'admin' ? 'Owner' : 'Staff',
    profileImage: undefined
  };

  // Get initials from pharmacy name for fallback avatar
  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Get role badge color based on role
  const getRoleColor = (role: string): { bg: string; text: string } => {
    switch (role) {
      case 'Owner':
        return { bg: 'bg-purple-100', text: 'text-purple-700' };
      case 'Staff':
        return { bg: 'bg-green-100', text: 'text-green-700' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-700' };
    }
  };

  const roleColor = getRoleColor(profile.role);

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {/* Main Content */}
      <main className="pb-12 px-4 lg:px-8 max-w-2xl lg:max-w-full mx-auto">

        {/* Mobile: Profile Image Section */}
        <div className="flex justify-center py-8 lg:hidden">
          {profile.profileImage ? (
            <img
              src={profile.profileImage}
              alt={profile.pharmacyName}
              className="w-32 h-32 rounded-full object-cover shadow-md border-4 border-white"
            />
          ) : (
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-md border-4 border-white">
              <span className="text-white text-5xl font-bold">
                {getInitials(profile.pharmacyName)}
              </span>
            </div>
          )}
        </div>

        {/* Desktop & Mobile Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Desktop: Profile Image - Left Column */}
          <div className="hidden lg:flex lg:flex-col lg:items-center lg:justify-start">
            {profile.profileImage ? (
              <img
                src={profile.profileImage}
                alt={profile.pharmacyName}
                className="w-40 h-40 rounded-full object-cover shadow-md border-4 border-white"
              />
            ) : (
              <div className="w-40 h-40 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-md border-4 border-white">
                <span className="text-white text-6xl font-bold">
                  {getInitials(profile.pharmacyName)}
                </span>
              </div>
            )}
          </div>

          {/* Profile Information Section - spans 2 cols on desktop */}
          <div className="lg:col-span-2 space-y-6">

            {/* Main Profile Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-6">Pharmacy Information</h2>

              {/* Pharmacy Name */}
              <div className="flex gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50">
                    <Building2 className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Pharmacy Name
                  </label>
                  <p className="text-base font-semibold text-gray-900">
                    {profile.pharmacyName}
                  </p>
                </div>
              </div>

              {/* Owner / Pharmacist Name */}
              <div className="flex gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-50">
                    <User className="w-5 h-5 text-green-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Owner / Pharmacist Name
                  </label>
                  <p className="text-base font-semibold text-gray-900">
                    {profile.ownerName}
                  </p>
                </div>
              </div>

              {/* License Number */}
              <div className="flex gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-50">
                    <FileCheck className="w-5 h-5 text-amber-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    License Number
                  </label>
                  <p className="text-base font-semibold text-gray-900 font-mono">
                    {profile.licenseNumber}
                  </p>
                </div>
              </div>

              {/* Location */}
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-50">
                    <MapPin className="w-5 h-5 text-red-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Location
                  </label>
                  <p className="text-base font-semibold text-gray-900">
                    {profile.location}
                  </p>
                </div>
              </div>
            </div>

            {/* Role & Access Level Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Access Level</h2>

              {/* Role Badge */}
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-600">Current Role:</span>
                <span
                  className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${roleColor.bg} ${roleColor.text}`}
                >
                  {profile.role}
                </span>
              </div>

              {/* Role Description */}
              <p className="text-xs text-gray-500 mt-3">
                {profile.role === 'Owner' && 'Full access to all features and settings'}
                {profile.role === 'Pharmacist' && 'Can manage inventory and process sales'}
                {profile.role === 'Staff' && 'Can view inventory and process sales'}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* App Version - Mobile/Desktop Footer */}
      <div className="pb-24 lg:pb-8 text-center text-gray-400 text-xs mt-8">
        <p>App Version v1.2</p>
      </div>
    </div>
  );
};

export default ProfilePage;
