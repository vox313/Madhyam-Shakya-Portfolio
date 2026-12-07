import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PageLayout } from '@/components/layout/PageLayout';
import { RouteMetadata } from '@/components/layout/RouteMetadata';
import { AboutPage } from '@/pages/AboutPage';
import { BlogPostPage, BlogsPage } from '@/pages/BlogsPage';
import { ContactPage } from '@/pages/ContactPage';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ServiceDetailPage, ServicesPage } from '@/pages/ServicesPage';
import { WorkDetailPage, WorkPage } from '@/pages/WorkPage';

export function SiteRoutes() {
  return (
    <>
      <RouteMetadata />
      <Routes>
        <Route element={<PageLayout />}>
          <Route index element={<HomePage />} />
          <Route path="work" element={<WorkPage />} />
          <Route path="work/:slug" element={<WorkDetailPage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="services/:slug" element={<ServiceDetailPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="cv" element={<AboutPage />} />
          <Route path="blogs" element={<BlogsPage />} />
          <Route path="blogs/category/:category" element={<BlogsPage />} />
          <Route path="blogs/:slug" element={<BlogPostPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="book-audit" element={<ContactPage audit />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <SiteRoutes />
    </BrowserRouter>
  );
}
