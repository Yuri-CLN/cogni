import { Link, useLocation, useParams } from 'react-router-dom'
import { FolderKanban, Settings, Wrench, Users, FileText, MessageSquare, FileCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Sidebar() {
  const location = useLocation()
  const { id } = useParams<{ id: string }>()
  const isProjectContext = !!id
  
  const globalNavItems = [
    { path: '/projects', label: 'Cognitive Debriefs', icon: FolderKanban },
    { path: '/settings', label: 'Settings', icon: Settings },
  ]
  
  const projectNavItems = id ? [
    { path: `/projects/${id}/setup`, label: 'Setup', icon: Wrench },
    { path: `/projects/${id}/participants`, label: 'Manage Participants', icon: Users },
    { path: `/projects/${id}/interview-guide`, label: 'Design Interview Guide', icon: FileText },
    { path: `/projects/${id}/interviews`, label: 'Interviews', icon: MessageSquare },
    { path: `/projects/${id}/evidence`, label: 'Manage Evidence', icon: FileCheck },
  ] : []
  
  const navItems = isProjectContext ? projectNavItems : globalNavItems
  
  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900">CogDebrief</h1>
        <p className="text-xs text-gray-500 mt-1">Cognitive Debriefing</p>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path || 
              (item.path !== '/projects' && location.pathname.startsWith(item.path))
            
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
