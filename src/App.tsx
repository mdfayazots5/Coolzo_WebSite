/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "motion/react";
import ScrollToTop from "./components/ScrollToTop";
import RouteTitle from "./components/RouteTitle";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import Pricing from "./pages/Pricing";
import AMC from "./pages/AMC";
import About from "./pages/About";
import WhyCoolzo from "./pages/WhyCoolzo";
import Reviews from "./pages/Reviews";
import Contact from "./pages/Contact";
import BookingWizard from "./pages/BookingWizard";
import BookingConfirmation from "./pages/BookingConfirmation";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";
import PortalLayout from "./components/PortalLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/portal/Dashboard";
import BookingsList from "./pages/portal/BookingsList";
import BookingDetail from "./pages/portal/BookingDetail";
import AMCDashboard from "./pages/portal/AMCDashboard";
import EquipmentList from "./pages/portal/EquipmentList";
import EquipmentDetail from "./pages/portal/EquipmentDetail";
import InvoicesList from "./pages/portal/InvoicesList";
import InvoiceDetail from "./pages/portal/InvoiceDetail";
import TicketsList from "./pages/portal/TicketsList";
import TicketDetail from "./pages/portal/TicketDetail";
import NewTicket from "./pages/portal/NewTicket";
import Profile from "./pages/portal/Profile";
import Addresses from "./pages/portal/Addresses";
import Notifications from "./pages/portal/Notifications";
import Referral from "./pages/portal/Referral";
import Feedback from "./pages/portal/Feedback";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";
import ErrorPage from "./pages/ErrorPage";
import SessionExpired from "./pages/SessionExpired";
import Maintenance from "./pages/Maintenance";
import { AuthProvider } from "./contexts/AuthContext";
import { ContentProvider } from "./contexts/ContentContext";
import ErrorBoundary from "./components/ErrorBoundary";

export default function App() {
  return (
    <ErrorBoundary>
      <ContentProvider>
      <AuthProvider>
        {/* reducedMotion="user" — when the visitor prefers reduced motion, motion
            renders final states immediately instead of animating, so whileInView
            sections never get stuck at opacity:0. */}
        <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ScrollToTop />
          <RouteTitle />
          <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="services" element={<Services />} />
          <Route path="services/:id" element={<ServiceDetail />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="amc" element={<AMC />} />
          <Route path="about" element={<About />} />
          <Route path="why-coolzo" element={<WhyCoolzo />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="contact" element={<Contact />} />
          <Route path="book" element={<BookingWizard />} />
          {/* Alias: CMS banners / older links may point at /booking — keep them out of 404. */}
          <Route path="booking" element={<Navigate to="/book" replace />} />
          <Route path="booking-confirmation" element={<BookingConfirmation />} />
          <Route path="terms" element={<Terms />} />
          <Route path="privacy" element={<Privacy />} />
        </Route>
        
        {/* ── Authenticated portal routes ─────────────────────────────────────
             ProtectedRoute guards the entire /portal subtree.
             Unauthenticated visitors are redirected to /login?returnUrl=<path>
             and returned here after successful sign-in.
        ──────────────────────────────────────────────────────────────────── */}
        <Route element={<ProtectedRoute />}>
          <Route path="/portal" element={<PortalLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="bookings" element={<BookingsList />} />
            <Route path="bookings/:id" element={<BookingDetail />} />
            <Route path="amc" element={<AMCDashboard />} />
            <Route path="equipment" element={<EquipmentList />} />
            <Route path="equipment/:id" element={<EquipmentDetail />} />
            <Route path="invoices" element={<InvoicesList />} />
            <Route path="invoices/:id" element={<InvoiceDetail />} />
            <Route path="support" element={<TicketsList />} />
            <Route path="support/:id" element={<TicketDetail />} />
            <Route path="support/new" element={<NewTicket />} />
            <Route path="profile" element={<Profile />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="referral" element={<Referral />} />
            <Route path="feedback/:id" element={<Feedback />} />
            {/* Authenticated booking — stays inside portal shell */}
            <Route path="book" element={<BookingWizard />} />
            <Route path="booking-confirmation" element={<BookingConfirmation />} />
          </Route>
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        {/* Nothing can send a reset link yet: the office resets a password, and the sign-in page says so. */}
        <Route path="/forgot-password" element={<Navigate to="/login" replace />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/session-expired" element={<SessionExpired />} />
        <Route path="/maintenance" element={<Maintenance />} />
        <Route path="/error" element={<ErrorPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </BrowserRouter>
        </MotionConfig>
      </AuthProvider>
      </ContentProvider>
    </ErrorBoundary>
  );
}
