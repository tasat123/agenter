import { useState } from "react";
import { Download, Share, Headphones, Languages, Settings, Trash2 } from "lucide-react";
import { useTravelStore } from "../store/travel-store";

export default function UserPage() {
  const { user, setUser } = useTravelStore();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleLanguageChange = (language: string) => {
    if (user) {
      setUser({
        ...user,
        settings: {
          ...user.settings,
          language
        }
      });
    }
  };

  const handleToggleSetting = (setting: 'voiceNarration' | 'notifications') => {
    if (user) {
      setUser({
        ...user,
        settings: {
          ...user.settings,
          [setting]: !user.settings[setting]
        }
      });
    }
  };

  const handleExportData = () => {
    // Implement data export
    console.log('Exporting user data...');
  };

  const handleShareApp = () => {
    if (navigator.share) {
      navigator.share({
        title: "Let's Travel - AI Travel Guide",
        text: "Check out this amazing AI-powered travel companion!",
        url: window.location.origin
      });
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(window.location.origin);
      // You could show a toast notification here
    }
  };

  const handleContactSupport = () => {
    window.open('mailto:support@letstravel.app?subject=Support Request', '_blank');
  };

  const handleDeleteAccount = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDeleteAccount = () => {
    // Implement account deletion
    console.log('Deleting account...');
    setShowDeleteConfirm(false);
  };

  if (!user) {
    return (
      <div className="pb-20 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">User data not available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-20">
      {/* Profile Header */}
      <div className="gradient-blue-pink px-4 py-8 text-white">
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <i className="fas fa-user text-2xl"></i>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <p className="text-white/80 opacity-90">{user.location}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold">12</p>
            <p className="text-xs opacity-80">Cities visited</p>
          </div>
          <div>
            <p className="text-2xl font-bold">34</p>
            <p className="text-xs opacity-80">Trips planned</p>
          </div>
          <div>
            <p className="text-2xl font-bold">156</p>
            <p className="text-xs opacity-80">Places explored</p>
          </div>
        </div>
      </div>

      {/* Settings Sections */}
      <div className="px-4 py-6 space-y-6">
        {/* Travel Preferences */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Travel Preferences</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Interests</p>
                <p className="text-sm text-gray-600">
                  {user.preferences.interests.length > 0 
                    ? user.preferences.interests.map(interest => 
                        interest.charAt(0).toUpperCase() + interest.slice(1)
                      ).join(', ')
                    : 'None selected'
                  }
                </p>
              </div>
              <button className="text-gradient-blue-pink font-medium text-sm">Edit</button>
            </div>
            <div className="border-t border-gray-100 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Travel Pace</p>
                  <p className="text-sm text-gray-600 capitalize">{user.preferences.pace}</p>
                </div>
                <button className="text-gradient-blue-pink font-medium text-sm">Edit</button>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Budget Range</p>
                  <p className="text-sm text-gray-600">
                    {user.preferences.budget === 'low' && '€50-100/day'}
                    {user.preferences.budget === 'medium' && '€100-200/day'}
                    {user.preferences.budget === 'high' && '€200+/day'}
                  </p>
                </div>
                <button className="text-gradient-blue-pink font-medium text-sm">Edit</button>
              </div>
            </div>
          </div>
        </div>

        {/* App Settings */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">App Settings</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Language</p>
                <p className="text-sm text-gray-600">
                  {user.settings.language === 'en' && 'English'}
                  {user.settings.language === 'es' && 'Español'}
                  {user.settings.language === 'fr' && 'Français'}
                </p>
              </div>
              <select
                value={user.settings.language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
              </select>
            </div>
            <div className="border-t border-gray-100 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Voice Narration</p>
                  <p className="text-sm text-gray-600">Auto-play audio descriptions</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={user.settings.voiceNarration}
                    onChange={() => handleToggleSetting('voiceNarration')}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-500 peer-focus:ring-opacity-20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:gradient-blue-pink"></div>
                </label>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Notifications</p>
                  <p className="text-sm text-gray-600">Trip reminders and updates</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={user.settings.notifications}
                    onChange={() => handleToggleSetting('notifications')}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-500 peer-focus:ring-opacity-20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:gradient-blue-pink"></div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Account Actions */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Account</h3>
          <div className="space-y-3">
            <button
              onClick={handleExportData}
              className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Download className="w-5 h-5 text-blue-500" />
                <span className="font-medium text-gray-900">Export My Data</span>
              </div>
              <i className="fas fa-chevron-right text-gray-400"></i>
            </button>
            <button
              onClick={handleShareApp}
              className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Share className="w-5 h-5 text-pink-500" />
                <span className="font-medium text-gray-900">Share Let's Travel</span>
              </div>
              <i className="fas fa-chevron-right text-gray-400"></i>
            </button>
            <button
              onClick={handleContactSupport}
              className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Headphones className="w-5 h-5 text-blue-500" />
                <span className="font-medium text-gray-900">Contact Support</span>
              </div>
              <i className="fas fa-chevron-right text-gray-400"></i>
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-50 rounded-xl p-4 border border-red-100">
          <h3 className="text-lg font-semibold text-red-900 mb-4">Danger Zone</h3>
          <button
            onClick={handleDeleteAccount}
            className="w-full bg-red-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-red-700 transition-colors"
          >
            Delete Account
          </button>
          <p className="text-xs text-red-600 text-center mt-2">This action cannot be undone</p>
        </div>

        {/* Version Info */}
        <div className="text-center text-xs text-gray-500 pt-4">
          <p>Let's Travel v1.0.0</p>
          <p>Made with ❤️ for travelers</p>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Account</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently removed.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteAccount}
                className="flex-1 py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
