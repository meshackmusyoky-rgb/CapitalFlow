import { useMemo, useState } from 'react'
import { useAssessments } from '../context/useAssessments'
import { useClients } from '../context/useClients'
import { useDocuments } from '../context/useDocuments'
import { useEngagements } from '../context/useEngagements'
import { useFunders } from '../context/useFunders'
import { useFundingPipeline } from '../context/useFundingPipeline'
import { useInvoices } from '../context/useInvoices'
import { useNewBusiness } from '../context/useNewBusiness'
import { useOpportunities } from '../context/useOpportunities'
import { useProposals } from '../context/useProposals'
import { computeInsights, localToday } from '../utils/insights'

export function useWorkspaceInsights() {
  const { clients } = useClients()
  const { assessments } = useAssessments()
  const { records } = useFundingPipeline()
  const { funders } = useFunders()
  const { opportunities } = useOpportunities()
  const { opportunities: newBusiness } = useNewBusiness()
  const { proposals } = useProposals()
  const { documents } = useDocuments()
  const { invoices } = useInvoices()
  const { engagements, tasks } = useEngagements()
  const [today] = useState(() => localToday())

  return useMemo(
    () =>
      computeInsights({
        today,
        clients,
        assessments,
        records,
        funders,
        opportunities,
        newBusiness,
        proposals,
        documents,
        invoices,
        engagements,
        tasks,
      }),
    [
      today,
      clients,
      assessments,
      records,
      funders,
      opportunities,
      newBusiness,
      proposals,
      documents,
      invoices,
      engagements,
      tasks,
    ],
  )
}
