import { useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { Plus, Trash2, Edit2 } from 'lucide-react';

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
}

interface ApplicationDetailProps {
  application: Application;
  mode: 'view' | 'edit';
}

const resourceTypeLabels: Record<ResourceType, string> = {
  menu: '菜单',
  function: '功能',
  data: '数据',
  custom: '自定义',
};

const collectorCategories: CollectorCategory[] = [
  '身份管理',
  '代码仓库',
  '运维监控',
  '应用监控',
  '企业管理',
  '差旅管理',
];

export function ApplicationDetail({ application, mode }: ApplicationDetailProps) {
  const [activeTab, setActiveTab] = useState('basic');
  const isView = mode === 'view';

  return (
    <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
      <Tabs.List className="flex border-b border-gray-200 px-8 bg-white">
        <Tabs.Trigger
          value="basic"
          className="px-6 py-4 text-sm data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 hover:text-blue-600 transition-colors"
        >
          基础信息
        </Tabs.Trigger>
        <Tabs.Trigger
          value="resources"
          className="px-6 py-4 text-sm data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 hover:text-blue-600 transition-colors"
        >
          资源数据
        </Tabs.Trigger>
        
      </Tabs.List>

      <Tabs.Content value="basic" className="p-8 flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto bg-white rounded-lg border border-gray-200 p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm mb-2">名称</label>
            {isView ? (
              <div className="text-gray-900">{application.name}</div>
            ) : (
              <input
                type="text"
                defaultValue={application.name}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}
          </div>

          <div>
            <label className="block text-sm mb-2">描述</label>
            {isView ? (
              <div className="text-gray-900">{application.description}</div>
            ) : (
              <textarea
                defaultValue={application.description}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}
          </div>

          <div>
            <label className="block text-sm mb-2">URL</label>
            {isView ? (
              <div className="text-blue-600">{application.url}</div>
            ) : (
              <input
                type="url"
                defaultValue={application.url}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}
          </div>

          <div>
            <label className="block text-sm mb-2">协议（可多选）</label>
            {isView ? (
              <div className="flex gap-2">
                {application.protocols.map(protocol => (
                  <span
                    key={protocol}
                    className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm"
                  >
                    {protocol}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex gap-4">
                {['HTTP', 'HTTPS'].map(protocol => (
                  <label key={protocol} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked={application.protocols.includes(protocol as Protocol)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm">{protocol}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
        </div>
      </Tabs.Content>

      <Tabs.Content value="resources" className="p-8 flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <div className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg">资源列表</h3>
            {!isView && (
              <button className="flex items-center gap-2 px-3 py-2 text-sm text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                <Plus size={16} />
                添加资源
              </button>
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm text-gray-700">名称</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-700">URL</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-700">描述</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-700">类型</th>
                  {!isView && <th className="px-4 py-3 text-left text-sm text-gray-700">操作</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {application.resources.map(resource => (
                  <tr key={resource.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{resource.name}</td>
                    <td className="px-4 py-3 text-sm text-blue-600">{resource.url}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{resource.description}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                        {resourceTypeLabels[resource.type]}
                      </span>
                    </td>
                    {!isView && (
                      <td className="px-4 py-3 text-sm">
                        <div className="flex gap-2">
                          <button className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors">
                            <Edit2 size={16} />
                          </button>
                          <button className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {application.resources.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              暂无资源数据
            </div>
          )}
          </div>
        </div>
      </Tabs.Content>

      <Tabs.Content value="connector" className="p-8 flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto bg-white rounded-lg border border-gray-200 p-6">
          {application.connector ? (
            <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm mb-2">连接器名称</label>
                {isView ? (
                  <div className="text-gray-900">{application.connector.name}</div>
                ) : (
                  <input
                    type="text"
                    defaultValue={application.connector.name}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm mb-2">分类</label>
                {isView ? (
                  <div className="text-gray-900">{application.connector.category}</div>
                ) : (
                  <select
                    defaultValue={application.connector.category}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {collectorCategories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2">描述</label>
              {isView ? (
                <div className="text-gray-900">{application.connector.description}</div>
              ) : (
                <textarea
                  defaultValue={application.connector.description}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h4 className="text-sm mb-4">认证信息</h4>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm mb-2">应用ID</label>
                  {isView ? (
                    <div className="text-gray-900">{application.connector.appId}</div>
                  ) : (
                    <input
                      type="text"
                      defaultValue={application.connector.appId}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm mb-2">令牌</label>
                  {isView ? (
                    <div className="text-gray-900 font-mono text-sm">
                      {application.connector.token}
                    </div>
                  ) : (
                    <input
                      type="password"
                      defaultValue={application.connector.token}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h4 className="text-sm mb-4">采集配置</h4>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm mb-2">采集方式</label>
                  {isView ? (
                    <div className="text-gray-900">
                      {application.connector.collectionMethod === 'manual' ? '手动采集' : '定时采集'}
                    </div>
                  ) : (
                    <div className="flex gap-4">
                      {[
                        { value: 'manual', label: '手动采集' },
                        { value: 'scheduled', label: '定时采集' },
                      ].map(option => (
                        <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="collectionMethod"
                            value={option.value}
                            defaultChecked={application.connector!.collectionMethod === option.value}
                            className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                          />
                          <span className="text-sm">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {application.connector.collectionMethod === 'scheduled' && (
                  <>
                    <div>
                      <label className="block text-sm mb-2">定时方式</label>
                      {isView ? (
                        <div className="text-gray-900">
                          {application.connector.scheduleType === 'daily' ? '每天' : '间隔时间'}
                        </div>
                      ) : (
                        <div className="flex gap-4">
                          {[
                            { value: 'daily', label: '每天' },
                            { value: 'interval', label: '间隔时间' },
                          ].map(option => (
                            <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="scheduleType"
                                value={option.value}
                                defaultChecked={application.connector!.scheduleType === option.value}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                              />
                              <span className="text-sm">{option.label}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>

                    {application.connector.scheduleType === 'daily' && (
                      <div>
                        <label className="block text-sm mb-2">采集时间（24小时制）</label>
                        {isView ? (
                          <div className="text-gray-900">{application.connector.scheduledTime}</div>
                        ) : (
                          <input
                            type="time"
                            step="1"
                            defaultValue={application.connector.scheduledTime}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      </div>
                    )}

                    {application.connector.scheduleType === 'interval' && (
                      <div>
                        <label className="block text-sm mb-2">间隔时间（分钟）</label>
                        {isView ? (
                          <div className="text-gray-900">{application.connector.intervalMinutes} 分钟</div>
                        ) : (
                          <input
                            type="number"
                            min="1"
                            defaultValue={application.connector.intervalMinutes}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      </div>
                    )}

                    <div>
                      <label className="block text-sm mb-2">定时任务状态</label>
                      {isView ? (
                        <div>
                          <span
                            className={`px-3 py-1 rounded-lg text-sm ${
                              application.connector.taskStatus === 'enabled'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {application.connector.taskStatus === 'enabled' ? '启用' : '停止'}
                          </span>
                        </div>
                      ) : (
                        <div className="flex gap-4">
                          {[
                            { value: 'enabled', label: '启用' },
                            { value: 'stopped', label: '停止' },
                          ].map(option => (
                            <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="taskStatus"
                                value={option.value}
                                defaultChecked={application.connector!.taskStatus === option.value}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                              />
                              <span className="text-sm">{option.label}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h4 className="text-sm mb-4">高级配置</h4>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm mb-2">端口</label>
                  {isView ? (
                    <div className="text-gray-900">{application.connector.port || '-'}</div>
                  ) : (
                    <input
                      type="text"
                      defaultValue={application.connector.port}
                      placeholder="可选"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm mb-2">认证数据库</label>
                  {isView ? (
                    <div className="text-gray-900">{application.connector.authDatabase || '-'}</div>
                  ) : (
                    <input
                      type="text"
                      defaultValue={application.connector.authDatabase}
                      placeholder="可选"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm mb-2">目标数据库</label>
                  {isView ? (
                    <div className="text-gray-900">{application.connector.targetDatabase || '-'}</div>
                  ) : (
                    <input
                      type="text"
                      defaultValue={application.connector.targetDatabase}
                      placeholder="可选"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">暂无连接器配置</p>
            {!isView && (
              <button className="px-4 py-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                创建连接器配置
              </button>
            )}
          </div>
        )}
        </div>
      </Tabs.Content>
    </Tabs.Root>
  );
}
