import { Navigate, Route, Routes } from "react-router-dom";
import { SiteLayout } from "./components/layout/SiteLayout";
import { HomePage } from "./pages/home/HomePage";
import { lazy, Suspense } from "react";
import { NotFoundPage } from "./pages/NotFoundPage";

// Only the homepage is in the first download. Every other page is fetched
// when it is first opened, which keeps the homepage light.
const CreationPage = lazy(() => import("./pages/creation/CreationPage").then((m) => ({ default: m.CreationPage })));
const ArchitecturePage = lazy(() => import("./pages/architecture/ArchitecturePage").then((m) => ({ default: m.ArchitecturePage })));
const OrbitPage = lazy(() => import("./pages/orbit/OrbitPage").then((m) => ({ default: m.OrbitPage })));
const DesignPage = lazy(() => import("./pages/design/DesignPage").then((m) => ({ default: m.DesignPage })));
// The content manager. Its code is only downloaded when this address is opened.
const CmsPage = lazy(() => import("./pages/cms/CmsPage").then((m) => ({ default: m.CmsPage })));
const ProjectPage = lazy(() => import("./pages/project/ProjectPage").then((m) => ({ default: m.ProjectPage })));

// This is the complete route map. There is no automatic route discovery.
export function App() {
  return (
    <Routes>
      <Route path="/azhrock-cms" element={<Suspense fallback={null}><CmsPage /></Suspense>} />
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/creation" element={<CreationPage />} />
        <Route path="/architecture" element={<ArchitecturePage />} />
        <Route path="/orbit" element={<OrbitPage />} />
        <Route path="/creation/:slug" element={<ProjectPage />} />
        <Route path="/architecture/:slug" element={<DesignPage />} />

        {/* Keep previous project URLs meaningful during the rebuild. */}
        <Route path="/projects" element={<Navigate to="/creation" replace />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
