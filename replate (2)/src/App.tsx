/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { BusinessDashboard } from './components/BusinessDashboard';
import { CompostPage } from './components/CompostPage';
import { OrdersView, ProfileView, RewardsView } from './components/CustomerViews';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExplorePage } from './components/ExplorePage';
import { HomePage } from './components/HomePage';
import { ListingDetailModal } from './components/ListingDetailModal';
import { Navbar } from './components/Navbar';
import { ReplateProvider, useReplate } from './context/ReplateContext';
import {
  AdminPage,
  BusinessPage,
  CustomerPage,
  FoodCategory,
  FoodListing,
  WorkspaceMode,
} from './types/replate';

function ReplateShell() {
  const { listings } = useReplate();

  const [workspace, setWorkspace] = useState<WorkspaceMode>('customer');
  const [customerPage, setCustomerPage] = useState<CustomerPage>('home');
  const [businessPage, setBusinessPage] = useState<BusinessPage>('overview');
  const [adminPage, setAdminPage] = useState<AdminPage>('dashboard');

  const [selectedLocation, setSelectedLocation] = useState<string>('All Neighborhoods');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | FoodCategory>('All');

  const [activeListingId, setActiveListingId] = useState<string | null>(null);
  const [modalInitialStep, setModalInitialStep] = useState<'details' | 'checkout'>('details');

  const activeListing = activeListingId
    ? listings.find((l) => l.id === activeListingId) || null
    : null;

  const handleSelectListing = (listing: FoodListing, checkout = false) => {
    setActiveListingId(listing.id);
    setModalInitialStep(checkout ? 'checkout' : 'details');
  };

  const handleExploreFromHome = (category: 'All' | FoodCategory = 'All') => {
    setSelectedCategory(category);
    setCustomerPage('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col text-[#112217]">
      <Navbar
        workspace={workspace}
        setWorkspace={setWorkspace}
        customerPage={customerPage}
        setCustomerPage={setCustomerPage}
        businessPage={businessPage}
        setBusinessPage={setBusinessPage}
        adminPage={adminPage}
        setAdminPage={setAdminPage}
      />

      <main className="flex-1">
        {workspace === 'customer' && customerPage === 'home' && (
          <HomePage
            selectedLocation={selectedLocation}
            setSelectedLocation={setSelectedLocation}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onExplore={handleExploreFromHome}
            onSelectListing={handleSelectListing}
            onOpenRewards={() => {
              setCustomerPage('rewards');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCompost={() => {
              setCustomerPage('compost');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenPartnerPortal={() => {
              setWorkspace('business');
              setBusinessPage('overview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {workspace === 'customer' && customerPage === 'explore' && (
          <ExplorePage
            selectedLocation={selectedLocation}
            setSelectedLocation={setSelectedLocation}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            onSelectListing={handleSelectListing}
          />
        )}

        {workspace === 'customer' && customerPage === 'compost' && (
          <CompostPage
            onExploreFood={() => {
              setCustomerPage('explore');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {workspace === 'customer' && customerPage === 'orders' && (
          <OrdersView onBrowseMarketplace={() => setCustomerPage('explore')} />
        )}

        {workspace === 'customer' && customerPage === 'rewards' && <RewardsView />}

        {workspace === 'customer' && customerPage === 'profile' && (
          <ProfileView
            onOpenBusinessPortal={() => {
              setWorkspace('business');
              setBusinessPage('overview');
            }}
            onOpenExplore={() => setCustomerPage('explore')}
            onOpenOrders={() => setCustomerPage('orders')}
          />
        )}

        {workspace === 'business' && (
          <BusinessDashboard page={businessPage} setPage={setBusinessPage} />
        )}

        {workspace === 'admin' && <AdminDashboard page={adminPage} />}
      </main>

      <footer className="border-t-2 border-[#112217] bg-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-6 text-xs text-[#112217]/75">
          <div>
            <span className="font-display font-extrabold text-sm text-[#1B7A43]">REPLATE</span>
            <span className="ml-2 font-medium">Buy surplus food & milk, sell cheap, compost the rest.</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <button
              type="button"
              onClick={() => {
                setWorkspace('customer');
                setCustomerPage('explore');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#1B7A43] cursor-pointer"
            >
              Explore Marketplace
            </button>
            <button
              type="button"
              onClick={() => {
                setWorkspace('customer');
                setCustomerPage('compost');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#1B7A43] cursor-pointer"
            >
              Compost World
            </button>
            <button
              type="button"
              onClick={() => {
                setWorkspace('customer');
                setCustomerPage('rewards');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#1B7A43] cursor-pointer"
            >
              Thali Wheel & Rewards
            </button>
            <button
              type="button"
              onClick={() => {
                setWorkspace('business');
                setBusinessPage('overview');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#1B7A43] cursor-pointer"
            >
              Partner Portal
            </button>
            <button
              type="button"
              onClick={() => {
                setWorkspace('admin');
                setAdminPage('dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#1B7A43] cursor-pointer"
            >
              Admin Console
            </button>
            <a
              href="/REPLATE_Innovation_Carnival_Guide.pdf"
              download="REPLATE_Innovation_Carnival_Guide.pdf"
              className="font-bold text-[#1B7A43] hover:underline"
            >
              Jury Guide PDF
            </a>
          </div>
        </div>
      </footer>

      {activeListing && (
        <ListingDetailModal
          listing={activeListing}
          initialStep={modalInitialStep}
          onClose={() => setActiveListingId(null)}
          onViewOrders={() => {
            setWorkspace('customer');
            setCustomerPage('orders');
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ReplateProvider>
        <ReplateShell />
      </ReplateProvider>
    </ErrorBoundary>
  );
}
