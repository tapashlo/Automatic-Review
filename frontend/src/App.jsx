import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import Onboarding from './pages/Onboarding';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BusinessSettings from './pages/BusinessSettings';

function App() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('onboarding');
  const [selectedBusinessId, setSelectedBusinessId] = useState(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading ZIPPY...</p>
        </div>
      </div>
    );
  }

  // If user is not logged in, show onboarding or login
  if (!user) {
    if (currentPage === 'onboarding') {
      return (
        <div>
          <Onboarding />
          {/* Add click handlers to buttons in Onboarding to navigate to login */}
          <div className="fixed bottom-4 right-4 z-50">
            <button
              onClick={() => setCurrentPage('login')}
              className="bg-white text-purple-600 px-6 py-3 rounded-lg shadow-lg font-semibold hover:shadow-xl transition-all"
            >
              Sign In / Sign Up
            </button>
          </div>
        </div>
      );
    }

    return <Login onLoginSuccess={() => setCurrentPage('dashboard')} />;
  }

  // User is logged in
  if (currentPage === 'settings' && selectedBusinessId) {
    return (
      <BusinessSettings
        businessId={selectedBusinessId}
        onBack={() => {
          setCurrentPage('dashboard');
          setSelectedBusinessId(null);
        }}
      />
    );
  }

  return (
    <Dashboard
      onNavigateToSettings={(businessId) => {
        setSelectedBusinessId(businessId);
        setCurrentPage('settings');
      }}
    />
  );
}

export default App;
