import { Camera, Truck, BarChart3, Map, Settings, ChevronLeft, ChevronRight, Menu } from 'lucide-react';
import type { TabType } from '../types';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  isMobileOpen?: boolean;
  setIsMobileOpen?: (open: boolean) => void;
}

export function Sidebar({ activeTab, setActiveTab, isCollapsed, setIsCollapsed, isMobileOpen, setIsMobileOpen }: SidebarProps) {
  const tabs = [
    { id: 'map' as TabType, label: 'Map Monitor', icon: Map, description: 'Live map & bin monitoring' },
    { id: 'collection' as TabType, label: 'Collection', icon: Truck, description: 'Manage collections' },
    { id: 'mwanainchi' as TabType, label: 'Mwanainchi Spot', icon: Camera, description: 'Citizen reports' },
    { id: 'trucks' as TabType, label: 'Trucks', icon: Truck, description: 'Fleet management' },
    { id: 'analytics' as TabType, label: 'Analytics', icon: BarChart3, description: 'View analytics' },
    { id: 'settings' as TabType, label: 'Settings', icon: Settings, description: 'System settings' }
  ];

  return (
    <div className={`
      ${isCollapsed ? 'w-20' : 'w-72'} 
      ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} 
      lg:translate-x-0 fixed
      bg-white text-gray-900 
      transition-all duration-300 ease-in-out flex flex-col 
      shadow-soft-lg border-r border-gray-200 
      z-50 h-screen top-0 left-0
    `}>
      <div className="p-4 border-b border-gray-200">
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
          {/* Desktop hamburger menu */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex p-2 text-gray-700 hover:text-primary-600 transition-colors"
          >
            {isCollapsed ? <Menu className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          
                    {!isCollapsed && (
            <div>
              <h1 className="font-bold text-xs text-gray-900">Nairobi Smart Bins</h1>
              <p className="text-xs text-gray-700">Management System</p>
            </div>
          )}
          {/* Mobile close button */}
          {isMobileOpen && (
            <button
              onClick={() => setIsMobileOpen?.(false)}
              className="lg:hidden p-1 text-gray-700 hover:text-primary-600"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      
      <nav className="flex-1 p-4 sidebar-nav overflow-y-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`nav-item group ${
              activeTab === tab.id 
                ? 'nav-item-active' 
                : 'nav-item-inactive'
            }`}
            title={isCollapsed ? tab.label : undefined}
          >
            <div className={`p-2 rounded-lg transition-all duration-200 ${
              activeTab === tab.id 
                ? 'bg-primary-100 shadow-soft' 
                : 'bg-gray-100 group-hover:bg-primary-50'
            }`}>
              <tab.icon className={`w-5 h-5 ${
                activeTab === tab.id ? 'text-white font-medium' : 'text-gray-800 group-hover:text-primary-600'
              }`} />
            </div>
            {!isCollapsed && (
              <div className="flex-1 text-left">
                <div className={`font-medium text-xs ${
                  activeTab === tab.id ? 'text-white font-semibold' : 'text-gray-900'
                }`}>{tab.label}</div>
                <div className={`text-xs ${
                  activeTab === tab.id ? 'text-primary-100' : 'text-gray-700'
                }`}>{tab.description}</div>
              </div>
            )}
            {activeTab === tab.id && !isCollapsed && (
              <div className="w-1 h-8 bg-primary-600 rounded-full animate-pulse-soft" />
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
