import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import './App.css'
import './dynamic.css'
import { AuthRoute } from './components/AuthRoute'
import { AssessmentManagement } from './components/assessments/AssessmentManagement'
import { FunderManagement } from './components/funders/FunderManagement'
import { OpportunityManagement } from './components/opportunities/OpportunityManagement'
import { NewBusinessManagement } from './components/new-business/NewBusinessManagement'
import { ProposalStudio } from './components/proposals/ProposalStudio'
import { ClientManagement } from './components/clients/ClientManagement'
import { Dashboard } from './components/Dashboard'
import { ProtectedRoute } from './components/ProtectedRoute'
import { WorkspaceLayout } from './components/WorkspaceLayout'
import { DemoSessionProvider } from './context/DemoSessionProvider'
import { ClientProvider } from './context/ClientProvider'
import { AssessmentProvider } from './context/AssessmentProvider'
import { FunderProvider } from './context/FunderProvider'
import { OpportunityProvider } from './context/OpportunityProvider'
import { NewBusinessProvider } from './context/NewBusinessProvider'
import { ProposalProvider } from './context/ProposalProvider'
import { FundingPipelineProvider } from './context/FundingPipelineProvider'
import { FundingPipelineManagement } from './components/funding-pipeline/FundingPipelineManagement'
import { DocumentProvider } from './context/DocumentProvider'
import { DocumentManagement } from './components/documents/DocumentManagement'
import { EngagementProvider } from './context/EngagementProvider'
import { EngagementManagement } from './components/engagements/EngagementManagement'
import { ReportsAnalytics } from './components/reports/ReportsAnalytics'
import { OrganisationSettingsRoute } from './components/settings/OrganisationSettings'
import { InvoiceProvider } from './context/InvoiceProvider'
import { InvoiceManagement } from './components/invoices/InvoiceManagement'
import { readSession } from './utils/session'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/signin" element={<AuthRoute />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<WorkspaceLayout />}>
          <Route index element={<Navigate to="/overview" replace />} />
          <Route path="/overview" element={<Dashboard />} />
          <Route path="/clients" element={<ClientManagement />} />
          <Route
            path="/assessments"
            element={<AssessmentManagement />}
          />
          <Route path="/funders" element={<FunderManagement />} />
          <Route path="/opportunities" element={<OpportunityManagement />} />
          <Route path="/new-business" element={<NewBusinessManagement />} />
          <Route
            path="/proposals"
            element={<ProposalStudio />}
          />
          <Route
            path="/funding-pipeline"
            element={<FundingPipelineManagement />}
          />
          <Route
            path="/applications"
            element={<Navigate to="/funding-pipeline" replace />}
          />
          <Route path="/documents" element={<DocumentManagement />} />
          <Route path="/engagements" element={<EngagementManagement />} />
          <Route path="/reports" element={<ReportsAnalytics />} />
          <Route path="/settings" element={<OrganisationSettingsRoute />} />
          <Route path="/invoices" element={<InvoiceManagement />} />
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <DemoSessionProvider initialAuthenticated={readSession()}>
        <ClientProvider>
          <InvoiceProvider>
          <EngagementProvider>
            <DocumentProvider>
            <AssessmentProvider>
              <FunderProvider>
                <OpportunityProvider>
                  <NewBusinessProvider>
                    <ProposalProvider>
                      <FundingPipelineProvider>
                        <AppRoutes />
                      </FundingPipelineProvider>
                    </ProposalProvider>
                  </NewBusinessProvider>
                </OpportunityProvider>
              </FunderProvider>
            </AssessmentProvider>
            </DocumentProvider>
          </EngagementProvider>
          </InvoiceProvider>
        </ClientProvider>
      </DemoSessionProvider>
    </BrowserRouter>
  )
}

export default App
