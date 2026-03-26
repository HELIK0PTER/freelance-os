'use server'

import { createClient } from '@/lib/supabase/server'

export async function getDashboardStats() {
  const supabase = createClient()

  const [
    { count: clientsCount },
    { count: projectsCount },
    { count: ticketsCount },
    { data: financesData }
  ] = await Promise.all([
    supabase.from('clients').select('*', { count: 'exact', head: true }),
    supabase.from('projects').select('*', { count: 'exact', head: true }),
    supabase.from('tickets').select('*', { count: 'exact', head: true }),
    supabase.from('finances').select('amount') // or filter by type/status if needed
  ])

  const totalRevenue = financesData?.reduce((sum, item) => sum + (Number(item.amount) || 0), 0) || 0

  return {
    clients: clientsCount || 0,
    projects: projectsCount || 0,
    tickets: ticketsCount || 0,
    revenue: totalRevenue
  }
}
