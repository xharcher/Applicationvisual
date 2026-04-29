import { useState, useMemo } from 'react';
import { Plus, Users, ShoppingCart, GitBranch, Activity, Briefcase, DollarSign, Database, Trash2, Search, X, BarChart3, MessageSquare, LucideIcon } from 'lucide-react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { TagSelectionDialog } from './components/TagSelectionDialog';

type ResourceType = 'menu' | 'function' | 'data' | 'custom';
type Protocol = 'HTTP' | 'HTTPS';
type CollectorCategory = '身份管理' | '代码仓库' | '运维监控' | '应用监控' | '企业管理' | '差旅管理';
type CollectionMethod = 'manual' | 'scheduled';
type ScheduleType = 'daily' | 'interval';
type TaskStatus = 'enabled' | 'stopped';

interface Resource {
  id: string;
  name: string;
  url: string;
  description: string;
  type: ResourceType;
  tags?: string[];
}

interface Connector {
  id: string;
  name: string;
  description: string;
  category: CollectorCategory;
  appId: string;
  token: string;
  collectionMethod: CollectionMethod;
  scheduleType: ScheduleType;
  scheduledTime: string;
  intervalMinutes: number;
  taskStatus: TaskStatus;
  port?: string;
  authDatabase?: string;
  targetDatabase?: string;
}

interface Application {
  id: string;
  name: string;
  description: string;
  url: string;
  protocols: Protocol[];
  resources: Resource[];
  connector?: Connector;
  icon: LucideIcon;
  iconColor: string;
  iconBgColor: string;
  status?: 'active' | 'inactive' | 'warning';
}

const mockData: Application[] = [
  {
    id: '1',
    name: '用户管理系统',
    description: '负责用户账号、权限和角色的管理',
    url: 'https://user.example.com',
    protocols: ['HTTPS'],
    icon: Users,
    iconColor: 'text-blue-600',
    iconBgColor: 'bg-blue-100',
    status: 'active',
    resources: [
      { id: '1-1', name: '用户列表', url: '/users', type: 'menu', description: '查看所有用户', tags: ['管理', '查询'] },
      { id: '1-2', name: '角色管理', url: '/roles', type: 'menu', description: '管理系统角色', tags: ['权限', '管理'] },
      { id: '1-3', name: '创建用户', url: '/api/users/create', type: 'function', description: '添加新用户功能', tags: ['API', '写入'] },
      { id: '1-4', name: '用户数据表', url: '/data/users', type: 'data', description: 'users 表', tags: ['数据库', 'MySQL'] },
    ],
    connector: {
      id: 'c1',
      name: 'LDAP连接器',
      description: '同步企业LDAP用户信息',
      category: '身份管理',
      appId: 'ldap-app-001',
      token: 'tok_xxxxxxxxxx',
      collectionMethod: 'scheduled',
      scheduleType: 'daily',
      scheduledTime: '02:00:00',
      intervalMinutes: 60,
      taskStatus: 'enabled',
      port: '389',
      authDatabase: 'dc=example,dc=com',
      targetDatabase: 'users_db',
    }
  },
  {
    id: '2',
    name: '订单管理系统',
    description: '处理订单创建、查询和统计',
    url: 'https://order.example.com',
    protocols: ['HTTP', 'HTTPS'],
    icon: ShoppingCart,
    iconColor: 'text-green-600',
    iconBgColor: 'bg-green-100',
    status: 'active',
    resources: [
      { id: '2-1', name: '订单列表', url: '/orders', type: 'menu', description: '查看所有订单', tags: ['查询', '列表'] },
      { id: '2-2', name: '订单详情', url: '/orders/:id', type: 'menu', description: '订单详细信息', tags: ['详情', '查询'] },
      { id: '2-3', name: '创建订单', url: '/api/orders', type: 'function', description: '创建新订单', tags: ['API', 'POST'] },
    ],
    connector: {
      id: 'c2',
      name: '订单数据采集',
      description: '定时采集订单数据',
      category: '应用监控',
      appId: 'order-collector-001',
      token: 'tok_yyyyyyyyyy',
      collectionMethod: 'scheduled',
      scheduleType: 'interval',
      scheduledTime: '00:00:00',
      intervalMinutes: 30,
      taskStatus: 'enabled',
    }
  },
  {
    id: '3',
    name: 'GitLab代码仓库',
    description: '公司代码托管平台',
    url: 'https://gitlab.example.com',
    protocols: ['HTTPS'],
    icon: GitBranch,
    iconColor: 'text-orange-600',
    iconBgColor: 'bg-orange-100',
    status: 'active',
    resources: [
      { id: '3-1', name: '项目列表', url: '/projects', type: 'menu', description: '所有代码项目', tags: ['代码', '项目'] },
      { id: '3-2', name: '合并请求', url: '/merge_requests', type: 'menu', description: 'MR列表', tags: ['代码审查', 'Git'] },
      { id: '3-3', name: '提交记录', url: '/api/commits', type: 'data', description: '代码提交数据', tags: ['Git', '历史'] },
    ],
    connector: {
      id: 'c3',
      name: 'GitLab API采集',
      description: '采集代码仓库数据',
      category: '代码仓库',
      appId: 'gitlab-api-001',
      token: 'glpat-xxxxxxxxxxxx',
      collectionMethod: 'scheduled',
      scheduleType: 'interval',
      scheduledTime: '00:00:00',
      intervalMinutes: 15,
      taskStatus: 'enabled',
    }
  },
  {
    id: '4',
    name: 'Prometheus监控',
    description: '系统性能监控平台',
    url: 'https://prometheus.example.com',
    protocols: ['HTTPS'],
    icon: Activity,
    iconColor: 'text-red-600',
    iconBgColor: 'bg-red-100',
    status: 'warning',
    resources: [
      { id: '4-1', name: '指标查询', url: '/graph', type: 'menu', description: '查询监控指标', tags: ['监控', 'PromQL'] },
      { id: '4-2', name: '告警规则', url: '/alerts', type: 'menu', description: '告警配置', tags: ['告警', '配置'] },
      { id: '4-3', name: 'CPU使用率', url: '/api/query?query=cpu', type: 'data', description: 'CPU监控数据', tags: ['性能', '监控'] },
    ],
    connector: {
      id: 'c4',
      name: 'Prometheus采集器',
      description: '采集系统监控指标',
      category: '运维监控',
      appId: 'prom-collector-001',
      token: 'Bearer xxxxxxxxxx',
      collectionMethod: 'scheduled',
      scheduleType: 'interval',
      scheduledTime: '00:00:00',
      intervalMinutes: 5,
      taskStatus: 'enabled',
      port: '9090',
    }
  },
  {
    id: '5',
    name: '财务管理系统',
    description: '财务数据、报表和结算管理',
    url: 'https://finance.example.com',
    protocols: ['HTTPS'],
    icon: DollarSign,
    iconColor: 'text-emerald-600',
    iconBgColor: 'bg-emerald-100',
    status: 'active',
    resources: [
      { id: '5-1', name: '财务报表', url: '/reports', type: 'menu', description: '查看财务报表', tags: ['财务', '报表'] },
      { id: '5-2', name: '结算中心', url: '/settlement', type: 'menu', description: '结算管理', tags: ['结算', '财务'] },
      { id: '5-3', name: '生成报表', url: '/api/reports/generate', type: 'function', description: '生成财务报表', tags: ['API', '导出'] },
      { id: '5-4', name: '交易数据表', url: '/data/transactions', type: 'data', description: 'transactions 表', tags: ['数据库', '交易'] },
    ]
  },
  {
    id: '6',
    name: '企业OA系统',
    description: '办公自动化和流程管理',
    url: 'https://oa.example.com',
    protocols: ['HTTPS'],
    icon: Briefcase,
    iconColor: 'text-purple-600',
    iconBgColor: 'bg-purple-100',
    status: 'active',
    resources: [
      { id: '6-1', name: '审批流程', url: '/approval', type: 'menu', description: '流程审批', tags: ['审批', '流程'] },
      { id: '6-2', name: '考勤管理', url: '/attendance', type: 'menu', description: '考勤记录', tags: ['人事', '考勤'] },
      { id: '6-3', name: '发起审批', url: '/api/approval/create', type: 'function', description: '创建审批流程', tags: ['API', '审批'] },
    ]
  },
  {
    id: '7',
    name: '数据分析平台',
    description: 'BI报表和数据可视化分析',
    url: 'https://bi.example.com',
    protocols: ['HTTPS'],
    icon: BarChart3,
    iconColor: 'text-indigo-600',
    iconBgColor: 'bg-indigo-100',
    status: 'active',
    resources: [
      { id: '7-1', name: '数据看板', url: '/dashboard', type: 'menu', description: '可视化数据看板', tags: ['BI', '可视化'] },
      { id: '7-2', name: '报表中心', url: '/reports', type: 'menu', description: '报表管理', tags: ['报表', 'BI'] },
      { id: '7-3', name: '数据查询', url: '/query', type: 'function', description: '自定义数据查询', tags: ['查询', 'SQL'] },
      { id: '7-4', name: '指标配置', url: '/metrics', type: 'function', description: '配置业务指标', tags: ['配置', '指标'] },
      { id: '7-5', name: '数据源', url: '/datasource', type: 'data', description: '数据源管理', tags: ['数据源', '连接'] },
    ]
  },
  {
    id: '8',
    name: 'CRM客户管理',
    description: '客户关系和销售管理系统',
    url: 'https://crm.example.com',
    protocols: ['HTTP', 'HTTPS'],
    icon: MessageSquare,
    iconColor: 'text-pink-600',
    iconBgColor: 'bg-pink-100',
    status: 'active',
    resources: [
      { id: '8-1', name: '客户列表', url: '/customers', type: 'menu', description: '查看所有客户', tags: ['客户', 'CRM'] },
      { id: '8-2', name: '销售机会', url: '/opportunities', type: 'menu', description: '销售机会管理', tags: ['销售', '商机'] },
      { id: '8-3', name: '跟进记录', url: '/follow-up', type: 'menu', description: '客户跟进记录', tags: ['跟进', '记录'] },
      { id: '8-4', name: '创建客户', url: '/api/customers/create', type: 'function', description: '新建客户信息', tags: ['API', '创建'] },
      { id: '8-5', name: '客户数据表', url: '/data/customers', type: 'data', description: 'customers 表', tags: ['数据库', '客户'] },
      { id: '8-6', name: '销售漏斗', url: '/funnel', type: 'custom', description: '销售转化漏斗', tags: ['销售', '分析'] },
    ]
  },
];

export default function App() {
  const [applications] = useState<Application[]>(mockData);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [markedResources, setMarkedResources] = useState<Set<string>>(new Set());
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [appToDelete, setAppToDelete] = useState<Application | null>(null);
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [currentResource, setCurrentResource] = useState<{ id: string; name: string } | null>(null);
  const [resourceTags, setResourceTags] = useState<Record<string, string[]>>({});

  // 应用搜索
  const [appSearchText, setAppSearchText] = useState('');

  // 资源筛选
  const [resourceSearchText, setResourceSearchText] = useState('');
  const [selectedResourceType, setSelectedResourceType] = useState<ResourceType | 'all'>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');

  const selectApp = (app: Application) => {
    // 如果点击的是已选中的应用，则取消选中
    if (selectedApp?.id === app.id) {
      setSelectedApp(null);
    } else {
      setSelectedApp(app);
    }
  };

  const handleDeleteClick = (app: Application, e: React.MouseEvent) => {
    e.stopPropagation();
    setAppToDelete(app);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (appToDelete) {
      console.log('删除应用:', appToDelete.name);
      setDeleteDialogOpen(false);
      setAppToDelete(null);
    }
  };

  const handleMarkClick = (resourceId: string, resourceName: string) => {
    setCurrentResource({ id: resourceId, name: resourceName });
    setTagDialogOpen(true);
  };

  const handleTagConfirm = (tags: string[]) => {
    if (currentResource) {
      setResourceTags(prev => ({
        ...prev,
        [currentResource.id]: tags,
      }));
      if (tags.length > 0) {
        setMarkedResources(prev => new Set(prev).add(currentResource.id));
      } else {
        setMarkedResources(prev => {
          const newSet = new Set(prev);
          newSet.delete(currentResource.id);
          return newSet;
        });
      }
    }
  };

  const resourceTypeColors: Record<ResourceType, string> = {
    menu: 'bg-blue-100 text-blue-700',
    function: 'bg-green-100 text-green-700',
    data: 'bg-purple-100 text-purple-700',
    custom: 'bg-gray-100 text-gray-700',
  };

  const resourceTypeLabels: Record<ResourceType, string> = {
    menu: '菜单',
    function: '功能',
    data: '数据',
    custom: '自定义',
  };

  // 过滤应用列表
  const filteredApplications = useMemo(() => {
    return applications.filter(app =>
      app.name.toLowerCase().includes(appSearchText.toLowerCase())
    );
  }, [applications, appSearchText]);

  // 获取所有资源（包含应用信息）
  const allResourcesWithApp = useMemo(() => {
    return applications.flatMap(app =>
      app.resources.map(resource => ({
        ...resource,
        appId: app.id,
        appName: app.name,
        appUrl: app.url,
        appProtocols: app.protocols,
      }))
    );
  }, [applications]);

  // 获取当前应用的资源（包含应用信息）
  const currentResourcesWithApp = useMemo(() => {
    if (!selectedApp) return allResourcesWithApp;
    return selectedApp.resources.map(resource => ({
      ...resource,
      appId: selectedApp.id,
      appName: selectedApp.name,
      appUrl: selectedApp.url,
      appProtocols: selectedApp.protocols,
    }));
  }, [selectedApp, allResourcesWithApp]);

  // 获取所有标签
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    currentResourcesWithApp.forEach(resource => {
      resource.tags?.forEach(tag => tags.add(tag));
    });
    return Array.from(tags);
  }, [currentResourcesWithApp]);

  // 过滤资源列表
  const filteredResources = useMemo(() => {
    return currentResourcesWithApp.filter(resource => {
      const matchesSearch = resource.name.toLowerCase().includes(resourceSearchText.toLowerCase());
      const matchesType = selectedResourceType === 'all' || resource.type === selectedResourceType;
      const matchesTag = selectedTag === 'all' || resource.tags?.includes(selectedTag);
      return matchesSearch && matchesType && matchesTag;
    });
  }, [currentResourcesWithApp, resourceSearchText, selectedResourceType, selectedTag]);

  // 资源总数
  const totalResourcesCount = useMemo(() => {
    return selectedApp ? selectedApp.resources.length : allResourcesWithApp.length;
  }, [selectedApp, allResourcesWithApp]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部应用列表 */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h1 className="text-xl mb-1">应用资源管理</h1>
            <p className="text-sm text-gray-600">选择应用查看资源列表</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="搜索应用名称..."
                value={appSearchText}
                onChange={(e) => setAppSearchText(e.target.value)}
                className="pl-9 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
              />
              {appSearchText && (
                <button
                  onClick={() => setAppSearchText('')}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            
          </div>
        </div>

        <div className="px-6 py-3 overflow-x-auto">
          {filteredApplications.length > 0 ? (
            <div className="flex gap-3 min-w-max">
              {filteredApplications.map(app => {
              const Icon = app.icon;
              const isSelected = selectedApp?.id === app.id;

              return (
                <div
                  key={app.id}
                  onClick={() => selectApp(app)}
                  className={`px-4 py-3 rounded-lg cursor-pointer transition-all min-w-[320px] relative group ${
                    isSelected
                      ? 'bg-blue-50 border-2 border-blue-500'
                      : 'bg-gray-50 border-2 border-transparent hover:border-gray-300'
                  }`}
                >
                  <button
                    onClick={(e) => handleDeleteClick(app, e)}
                    className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-all"
                    title="删除应用"
                  >
                    <Trash2 size={16} />
                  </button>
                  <div className="flex items-start gap-2 mb-2">
                    <div className={`p-1.5 rounded-lg ${app.iconBgColor} flex-shrink-0`}>
                      <Icon className={`${app.iconColor}`} size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm truncate">{app.name}</h3>
                        {app.status && (
                          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                            app.status === 'active'
                              ? 'bg-green-500'
                              : app.status === 'warning'
                              ? 'bg-yellow-500'
                              : 'bg-gray-400'
                          }`}></span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 truncate">{app.description}</p>
                    </div>
                  </div>
                  <div className="ml-[34px] space-y-1">
                    <p className="text-xs text-gray-700">
                      <span className="text-gray-500">URL：</span>
                      <span className="text-blue-600">{app.url}</span>
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-600">{app.resources.length} 资源</span>
                      {app.connector && (
                        <>
                          <span className="text-xs text-gray-400">•</span>
                          <span className={`text-xs ${
                            app.connector.taskStatus === 'enabled'
                              ? 'text-green-600'
                              : 'text-gray-500'
                          }`}>
                            {app.connector.taskStatus === 'enabled' ? '运行中' : '已停止'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>没有找到匹配的应用</p>
            </div>
          )}
        </div>
      </div>

      {/* 资源列表表格 */}
      <div className="flex-1 overflow-auto p-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg mb-1">资源列表</h2>
                <p className="text-sm text-gray-600">
                  {selectedApp ? `${selectedApp.name} · ` : '全部应用 · '}
                  共 {totalResourcesCount} 个资源
                  {(resourceSearchText || selectedResourceType !== 'all' || selectedTag !== 'all') && (
                    <span className="text-blue-600"> · 筛选后 {filteredResources.length} 个</span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-3">
                  <div className="relative w-56">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      placeholder="搜索资源名称..."
                      value={resourceSearchText}
                      onChange={(e) => setResourceSearchText(e.target.value)}
                      className="w-full pl-9 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {resourceSearchText && (
                      <button
                        onClick={() => setResourceSearchText('')}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>

                  <select
                    value={selectedResourceType}
                    onChange={(e) => setSelectedResourceType(e.target.value as ResourceType | 'all')}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">全部类型</option>
                    <option value="menu">菜单</option>
                    <option value="function">功能</option>
                    <option value="data">数据</option>
                    <option value="custom">自定义</option>
                  </select>

                  <select
                    value={selectedTag}
                    onChange={(e) => setSelectedTag(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">全部标签</option>
                    {allTags.map(tag => (
                      <option key={tag} value={tag}>{tag}</option>
                    ))}
                  </select>

                  {(resourceSearchText || selectedResourceType !== 'all' || selectedTag !== 'all') && (
                    <button
                      onClick={() => {
                        setResourceSearchText('');
                        setSelectedResourceType('all');
                        setSelectedTag('all');
                      }}
                      className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      清除筛选
                    </button>
                  )}

                  {selectedApp && (
                    <button className="flex items-center gap-2 px-4 py-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                      <Plus size={18} />
                      添加资源
                    </button>
                  )}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm text-gray-700">名称</th>
                    <th className="px-6 py-3 text-left text-sm text-gray-700">描述</th>
                    <th className="px-6 py-3 text-left text-sm text-gray-700">类型</th>
                    <th className="px-6 py-3 text-left text-sm text-gray-700">URL</th>
                    <th className="px-6 py-3 text-left text-sm text-gray-700">标签</th>
                    <th className="px-6 py-3 text-left text-sm text-gray-700">归属应用</th>
                    <th className="px-6 py-3 text-left text-sm text-gray-700">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredResources.map(resource => {
                    const isMarked = markedResources.has(resource.id);
                    return (
                      <tr key={resource.id} className={`hover:bg-gray-50 ${isMarked ? 'bg-blue-50' : ''}`}>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex items-center gap-2">
                            {isMarked && (
                              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            )}
                            {resource.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                          <div className="truncate">{resource.description}</div>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs ${resourceTypeColors[resource.type]}`}>
                            {resourceTypeLabels[resource.type]}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <a
                            href={resource.appUrl + resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline truncate block max-w-xs"
                          >
                            {resource.url}
                          </a>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex gap-1 flex-wrap">
                            {resource.tags && resource.tags.length > 0 ? (
                              resource.tags.map(tag => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs"
                                >
                                  {tag}
                                </span>
                              ))
                            ) : (
                              resource.appProtocols.map(protocol => (
                                <span
                                  key={protocol}
                                  className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs"
                                >
                                  {protocol}
                                </span>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className="text-gray-900">{resource.appName}</span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleMarkClick(resource.id, resource.name)}
                              className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                                isMarked
                                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              }`}
                            >
                              {isMarked ? '已标记' : '标记'}
                            </button>
                            {resourceTags[resource.id] && resourceTags[resource.id].length > 0 && (
                              <span className="text-xs text-gray-500">
                                ({resourceTags[resource.id].length})
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
          </div>

          {filteredResources.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Database size={48} className="mx-auto mb-3 text-gray-300" />
              <p>
                {totalResourcesCount === 0
                  ? '暂无资源数据'
                  : '没有符合筛选条件的资源'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 删除确认对话框 */}
      <AlertDialog.Root open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <AlertDialog.Content className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl z-50 w-[90vw] max-w-md p-6">
            <AlertDialog.Title className="text-lg mb-2">确认删除应用</AlertDialog.Title>
            <AlertDialog.Description className="text-sm text-gray-600 mb-6">
              删除应用将清除系统采集的用户、组、角色、权限、资源以及权限所有数据，确认删除？
            </AlertDialog.Description>
            <div className="flex justify-end gap-3">
              <AlertDialog.Cancel asChild>
                <button className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  取消
                </button>
              </AlertDialog.Cancel>
              <AlertDialog.Action asChild>
                <button
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                >
                  确认删除
                </button>
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>

      {/* 标签选择对话框 */}
      {currentResource && (
        <TagSelectionDialog
          open={tagDialogOpen}
          onOpenChange={setTagDialogOpen}
          availableTags={allTags}
          selectedTags={resourceTags[currentResource.id] || []}
          onConfirm={handleTagConfirm}
          resourceName={currentResource.name}
        />
      )}
    </div>
  );
}