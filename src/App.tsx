import { useCallback, useEffect, useState } from 'react';
import { AccountPage } from './components/AccountPage';
import { AuthPage } from './components/AuthPage';
import { CheckoutPage } from './components/CheckoutPage';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { Navbar, type AppRoute } from './components/Navbar';
import { PricingPage } from './components/PricingPage';
import { ProductPage } from './components/ProductPage';
import { WaitingVerificationPage } from './components/WaitingVerificationPage';
import {
  MAXPLOIT_PRODUCT,
  SPECTER_PRODUCT,
  type BillingCycle,
  type PricingTier,
} from './data/products';
import { getCurrentSession, logoutUser, type UserProfile } from './services/authService';
import {
  fetchUserSubscriptions,
  type SubscriptionRecord,
} from './services/subscriptionService';

const VALID_ROUTES = new Set<AppRoute>([
  '/',
  '/specter',
  '/maxploit',
  '/pricing',
  '/auth',
  '/checkout',
  '/checkout/waiting',
  '/account',
]);

function parseRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.has(clean as AppRoute) ? (clean as AppRoute) : '/';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.pathname));
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<PricingTier | null>(null);
  const [activeSubmission, setActiveSubmission] = useState<SubscriptionRecord | null>(null);
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [loadingSubscriptions, setLoadingSubscriptions] = useState(false);

  const navigate = useCallback((nextRoute: AppRoute) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const loadSubscriptions = useCallback(async (userId: string) => {
    setLoadingSubscriptions(true);
    const items = await fetchUserSubscriptions(userId);
    setSubscriptions(items);
    setLoadingSubscriptions(false);
    if (items.length > 0) {
      setActiveSubmission((prev) => prev ?? items[0]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getCurrentSession().then((user) => {
      if (!active) return;
      setCurrentUser(user);
      if (user) {
        loadSubscriptions(user.id);
      }
    });
    return () => {
      active = false;
    };
  }, [loadSubscriptions]);

  const handleSelectPlan = (plan: PricingTier, cycle: BillingCycle) => {
    setSelectedPlan(plan);
    setBillingCycle(cycle);
    navigate('/checkout');
  };

  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    loadSubscriptions(user.id);
    if (selectedPlan) {
      navigate('/checkout');
    } else {
      navigate('/account');
    }
  };

  const handlePaymentSubmitted = (record: SubscriptionRecord) => {
    setActiveSubmission(record);
    setSubscriptions((prev) => [record, ...prev]);
    navigate('/checkout/waiting');
  };

  const handleLogout = async () => {
    await logoutUser();
    setCurrentUser(null);
    setSubscriptions([]);
    setActiveSubmission(null);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090B0F] text-slate-100">
      <Navbar currentRoute={route} onNavigate={navigate} currentUser={currentUser} />

      <main className="flex-1">
        {route === '/' && (
          <HomePage onNavigate={navigate} onSelectPlan={handleSelectPlan} />
        )}

        {route === '/specter' && (
          <ProductPage
            product={SPECTER_PRODUCT}
            billingCycle={billingCycle}
            onBillingCycleChange={setBillingCycle}
            onSelectPlan={handleSelectPlan}
          />
        )}

        {route === '/maxploit' && (
          <ProductPage
            product={MAXPLOIT_PRODUCT}
            billingCycle={billingCycle}
            onBillingCycleChange={setBillingCycle}
            onSelectPlan={handleSelectPlan}
          />
        )}

        {route === '/pricing' && (
          <PricingPage
            billingCycle={billingCycle}
            onBillingCycleChange={setBillingCycle}
            onSelectPlan={handleSelectPlan}
          />
        )}

        {route === '/auth' && (
          <AuthPage
            onAuthSuccess={handleAuthSuccess}
            hasPendingCheckout={Boolean(selectedPlan)}
          />
        )}

        {route === '/checkout' && (
          <CheckoutPage
            currentUser={currentUser}
            selectedPlan={selectedPlan}
            billingCycle={billingCycle}
            onSelectPlan={(plan, cycle) => {
              setSelectedPlan(plan);
              setBillingCycle(cycle);
            }}
            onBillingCycleChange={setBillingCycle}
            onNavigate={navigate}
            onPaymentSubmitted={handlePaymentSubmitted}
          />
        )}

        {route === '/checkout/waiting' && (
          <WaitingVerificationPage
            submission={activeSubmission}
            onNavigate={navigate}
          />
        )}

        {route === '/account' && (
          <AccountPage
            currentUser={currentUser}
            subscriptions={subscriptions}
            loadingSubscriptions={loadingSubscriptions}
            onRefreshSubscriptions={() => {
              if (currentUser) loadSubscriptions(currentUser.id);
            }}
            onLogout={handleLogout}
            onNavigate={navigate}
            onOpenWaitingScreen={(record) => {
              setActiveSubmission(record);
              navigate('/checkout/waiting');
            }}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
