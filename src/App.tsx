import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MedicineProvider } from './context/MedicineContext';
import { CartProvider } from './context/CartContext';
import { SalesProvider } from './context/SalesContext';
import { AnalyticsProvider } from './context/AnalyticsContext';
import { AlertProvider } from './context/AlertContext';
import { InventoryAdjustmentProvider } from './context/InventoryAdjustmentContext';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import AppLayout from './components/AppLayout';
import Dashboard from './components/Dashboard';
import AlertPanel from './components/AlertPanel';
import AlertNotifications from './components/AlertNotifications';
import InventoryPage from './pages/InventoryPage';
import AddMedicinePage from './pages/AddMedicinePage';
import EditMedicinePage from './pages/EditMedicinePage';
import AnalyticsPage from './pages/AnalyticsPage';
import SellPage from './pages/SellPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <AuthProvider>
        <MedicineProvider>
          <CartProvider>
            <SalesProvider>
              <AnalyticsProvider>
                <AlertProvider>
                  <InventoryAdjustmentProvider>
                    <div className="min-h-screen bg-gray-100">
                      <Toaster position="top-right" />

                      <Routes>
                        <Route path="/login" element={<LoginPage />} />

                        <Route element={<ProtectedRoute />}>
                          <Route element={
                            <>
                              <AlertNotifications />
                              <AlertPanel />
                              <AppLayout>
                                <main className="pt-20 pb-24 lg:pb-6 px-4 lg:ml-64 lg:pt-20 max-w-2xl lg:max-w-full mx-auto">
                                  <div className="h-full">
                                    <Routes>
                                      <Route path="/" element={<Dashboard />} />
                                      <Route path="/sell" element={<SellPage />} />
                                      <Route path="/profile" element={<ProfilePage />} />
                                      <Route path="/inventory" element={<InventoryPage />} />
                                      <Route path="/add-medicine" element={<AddMedicinePage />} />
                                      <Route path="/edit-medicine/:id" element={<EditMedicinePage />} />
                                      <Route path="/analytics" element={<AnalyticsPage />} />
                                    </Routes>
                                  </div>
                                </main>
                              </AppLayout>
                            </>
                          } >
                            {/* This inner Route is necessary to render the matched nested routes above */}
                            <Route path="/*" element={<></>} />
                          </Route>
                        </Route>
                      </Routes>
                    </div>
                  </InventoryAdjustmentProvider>
                </AlertProvider>
              </AnalyticsProvider>
            </SalesProvider>
          </CartProvider>
        </MedicineProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;