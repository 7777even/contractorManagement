import React, { useState } from 'react'
import { User, ChevronDown, ChevronUp, ChevronRight, ChevronLeft, ArrowLeft, FileDown, Plus, Search, Edit, Trash2, X, Phone, Eye, Download, Play, Upload, Save, MoreVertical, Clock, FileText, AlertCircle, CheckCircle, XCircle, Building, Users, Video, ImageIcon, FolderOpen, Calendar, Star, ArrowUpDown, LayoutDashboard, BookOpen, ClipboardList, FileCheck, Pencil } from 'lucide-react'
import { Role, roles, roleMenus, ProjectInfo, Attachment, ApprovalStep, Contractor, NewContractorEntry, TrainingMaterial, EnterpriseScore, ScoreRecord, mockContracts, mockTrainingMaterials, mockScoreRecords } from './mockData'

const getInitialActiveMenu = () => {
  const params = new URLSearchParams(window.location.search)
  const page = params.get('page')
  if (page === 'applyAdd' || page === 'applyDetail' || page === 'trainingDetail' || page === 'trainingMaterialDetail' || page === 'trainingFolderDetail' || page === 'scoreDetail' || page === 'parkContractorDetail' || page === 'policeApproval' || page === 'detail' || page === 'policeDetail' || page === 'adminApproval' || page === 'adminDetail' || page === 'policeApprovalList' || page === 'adminApprovalList') {
    return page
  }
  return 'dashboard'
}

const getInitialRole = (): Role => {
  const params = new URLSearchParams(window.location.search)
  const role = params.get('role')
  if (role && (role === 'enterprise' || role === 'police' || role === 'government' || role === 'admin')) {
    return role as Role
  }
  const page = params.get('page')
  if (page === 'policeApproval' || page === 'policeDetail' || page === 'policeApprovalList') {
    return 'police'
  }
  if (page === 'adminApproval' || page === 'adminDetail' || page === 'adminApprovalList') {
    return 'admin'
  }
  return 'enterprise'
}

function App() {
  const [currentRole, setCurrentRole] = useState<Role>(getInitialRole())
  const [activeMenu, setActiveMenu] = useState(getInitialActiveMenu())
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploadForm, setUploadForm] = useState({
    name: '',
    description: '',
    cover: null as File | null,
    material: null as File | null,
    type: 'document' as 'document' | 'image' | 'video'
  })
  const [roleMenu, setRoleMenu] = useState(roleMenus[currentRole])
  const [showRoleDropdown, setShowRoleDropdown] = useState(false)
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showScoreModal, setShowScoreModal] = useState(false)
  const [showTrainingDetailModal, setShowTrainingDetailModal] = useState(false)
  const [showViewRecordsModal, setShowViewRecordsModal] = useState(false)
  const [showProjectsModal, setShowProjectsModal] = useState(false)
  const [selectedContractor, setSelectedContractor] = useState<Contractor | null>(null)
  const [selectedContractors, setSelectedContractors] = useState<Contractor[]>([])
  const [selectedScoreRecord, setSelectedScoreRecord] = useState<ScoreRecord | null>(null)
  const [selectedTraining, setSelectedTraining] = useState<TrainingMaterial | null>(null)
  const [recordType, setRecordType] = useState<'view' | 'download'>('view')
  const [newContractors, setNewContractors] = useState<NewContractorEntry[]>([])
  const [cancelledSubmitTimes, setCancelledSubmitTimes] = useState<string[]>([])
  const [trainingFilter, setTrainingFilter] = useState<'all' | 'document' | 'video' | 'image'>('all')
  const [trainingSort, setTrainingSort] = useState<'all' | 'latest' | 'downloads' | 'views'>('all')
  const [searchTrainingName, setSearchTrainingName] = useState('')
  const [searchContractor, setSearchContractor] = useState('')
  const [searchCompany, setSearchCompany] = useState('')
  const [searchProject, setSearchProject] = useState('')
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [filterType, setFilterType] = useState<string>('')
  const [filterMain, setFilterMain] = useState<string>('')

  const handleRoleChange = (role: Role) => {
    setCurrentRole(role)
    setRoleMenu(roleMenus[role])
    setActiveMenu(roleMenus[role][0]?.key || '')
    setShowRoleDropdown(false)
  }

  const menus = roleMenu
  const hasMultipleMenus = menus.length > 1

  const contractorTypes = ['施工作业', '设备安装', '技术改造', '机械租赁', '交通运输', '运营维护', '监理服务', '其他'] as const

  const addContractor = () => {
    setNewContractors([...newContractors, {
      id: Date.now(),
      contractorName: '',
      creditCode: '',
      contractorType: '',
      isMain: '总包',
      parentCompany: '',
      contactPerson: '',
      contactPhone: '',
      projects: [{ id: 1, projectName: '', workContent: '', workLocation: '', workPeriod: '', projectManager: '', projectManagerPhone: '', safetyManager: '', safetyManagerPhone: '' }]
    }])
  }

  const removeContractor = (id: number) => {
    if (newContractors.length > 1) {
      setNewContractors(newContractors.filter(c => c.id !== id))
    }
  }

  const updateContractor = (id: number, field: keyof NewContractorEntry, value: any) => {
    setNewContractors(newContractors.map(c => c.id === id ? { ...c, [field]: value } : c))
  }

  const addProjectForContractor = (contractorId: number) => {
    setNewContractors(newContractors.map(c => {
      if (c.id === contractorId) {
        const newProjectId = c.projects.length > 0 ? Math.max(...c.projects.map(p => p.id)) + 1 : 1
        return { ...c, projects: [...c.projects, { id: newProjectId, projectName: '', workContent: '', workLocation: '', workPeriod: '', projectManager: '', projectManagerPhone: '', safetyManager: '', safetyManagerPhone: '' }] }
      }
      return c
    }))
  }

  const removeProjectForContractor = (contractorId: number, projectId: number) => {
    setNewContractors(newContractors.map(c => {
      if (c.id === contractorId && c.projects.length > 1) {
        return { ...c, projects: c.projects.filter(p => p.id !== projectId) }
      }
      return c
    }))
  }

  const updateProjectForContractor = (contractorId: number, projectId: number, field: keyof ProjectInfo, value: string) => {
    setNewContractors(newContractors.map(c => {
      if (c.id === contractorId) {
        return { ...c, projects: c.projects.map(p => p.id === projectId ? { ...p, [field]: value } : p) }
      }
      return c
    }))
  }

  const [filterStatus, setFilterStatus] = useState('')

  const getFilteredContracts = () => {
    let filtered = mockContracts
    if (currentRole === 'enterprise') {
      filtered = filtered.filter(c => c.companyName === '中海壳牌')
    }
    if (searchContractor) {
      filtered = filtered.filter(c => c.contractorName.includes(searchContractor))
    }
    if (searchProject) {
      filtered = filtered.filter(c => c.projects.some(p => p.projectName.includes(searchProject)))
    }
    if (filterType) {
      filtered = filtered.filter(c => c.contractorType === filterType)
    }
    if (filterMain) {
      filtered = filtered.filter(c => c.isMain === filterMain)
    }
    if (filterStatus) {
      filtered = filtered.filter(c => c.status === filterStatus)
    }
    return filtered
  }

  const ApplyPanel = () => {
    const filteredContracts = getFilteredContracts().filter(c => !cancelledSubmitTimes.includes(c.submitTime))

    // 按提交时间分组，同一次提交的多个承包商合并显示
    const groupedBySubmitTime = filteredContracts.reduce((acc, item) => {
      const key = item.submitTime
      if (!acc[key]) {
        acc[key] = []
      }
      acc[key].push(item)
      return acc
    }, {} as Record<string, Contractor[]>)

    const groupedContracts = Object.entries(groupedBySubmitTime).map(([submitTime, contractors]) => ({
      submitTime,
      companyName: contractors[0].companyName,
      status: contractors[0].status,
      contractorCount: contractors.length,
      contractors
    }))

    const totalGroups = groupedContracts.length
    const pendingCount = groupedContracts.filter(g => g.status === 'pending').length
    const approvedCount = groupedContracts.filter(g => g.status === 'approved').length
    const rejectedCount = groupedContracts.filter(g => g.status === 'rejected').length

    const [currentPageAP, setCurrentPageAP] = useState(1)
    const [pageSizeAP, setPageSizeAP] = useState(10)
    const totalPagesAP = Math.ceil(groupedContracts.length / pageSizeAP)
    const paginatedGroups = groupedContracts.slice((currentPageAP - 1) * pageSizeAP, currentPageAP * pageSizeAP)

    const renderContractorNames = (contractors: Contractor[]) => {
      return contractors.map(c => (
        <span key={c.id} className={`inline-block px-2 py-1 text-xs rounded-full mr-1 mb-1 ${c.isMain === '总包' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
          {c.contractorName}({c.isMain})
        </span>
      ))
    }

    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">承包商入园报备申请</h2>
        <div className="flex items-center gap-3">
          <button onClick={() => {
              const newWindow = window.open(`${window.location.origin}/?page=applyAdd`, '_blank');
              if (newWindow) {
                newWindow.addEventListener('load', () => {
                  const initialContractor = {
                    id: Date.now(),
                    contractorName: '',
                    creditCode: '',
                    contractorType: '',
                    isMain: '总包' as const,
                    parentCompany: '',
                    projects: [{
                      id: Date.now(),
                      projectName: '',
                      workContent: '',
                      workLocation: '',
                      workPeriod: '',
                      projectManager: '',
                      projectManagerPhone: '',
                      safetyManager: '',
                      safetyManagerPhone: ''
                    }]
                  };
                  newWindow.postMessage({ type: 'initContractor', data: initialContractor }, '*');
                });
              }
            }} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2">
            <Plus className="w-4 h-4"/> 新增备案申请
          </button>
        </div>
      </div>
      <div className="p-4 border-b border-gray-200">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => { setFilterStatus(''); setCurrentPageAP(1) }} 
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${filterStatus === '' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              全部 ({totalGroups})
            </button>
            <button 
              onClick={() => { setFilterStatus('pending'); setCurrentPageAP(1) }} 
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${filterStatus === 'pending' ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              待核验 ({pendingCount})
            </button>
            <button 
              onClick={() => { setFilterStatus('approved'); setCurrentPageAP(1) }} 
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${filterStatus === 'approved' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              备案通过 ({approvedCount})
            </button>
            <button 
              onClick={() => { setFilterStatus('rejected'); setCurrentPageAP(1) }} 
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors relative ${filterStatus === 'rejected' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              备案驳回 ({rejectedCount})
              {rejectedCount > 0 && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
              )}
            </button>
          </div>
          <input type="text" value={searchContractor} onChange={(e) => { setSearchContractor(e.target.value); setCurrentPageAP(1) }} placeholder="搜索承包商名称" className="px-3 py-2 border border-gray-200 rounded-lg text-sm w-48"/>
          <button onClick={() => setCurrentPageAP(1)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm flex items-center gap-2">
            <Search className="w-4 h-4"/> 查询
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 w-64">承包商名称</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-16">承包商个数</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-32">申请提交时间</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-20">备案状态</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-16">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedGroups.map(group => (<tr key={group.submitTime}>
              <td className="px-4 py-4 flex flex-wrap">
                {renderContractorNames(group.contractors)}
              </td>
              <td className="px-4 py-4">{group.contractorCount}</td>
              <td className="px-4 py-4">{group.submitTime}</td>
              <td className="px-4 py-4">
                <span className={`px-2 py-1 text-xs rounded-full ${group.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : group.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {group.status === 'pending' ? '待核验' : group.status === 'approved' ? '备案通过' : '备案驳回'}
                </span>
              </td>
              <td className="px-4 py-4">
                <button onClick={() => { 
                  window.open(`${window.location.origin}/?page=applyDetail&submitTime=${encodeURIComponent(group.submitTime)}`, '_blank');
                }} className="text-blue-600 hover:text-blue-700 text-sm">详情</button>
                {group.status === 'rejected' && <button onClick={() => {
                  window.open(`${window.location.origin}/?page=applyAdd`, '_blank');
                }} className="ml-2 text-green-600 hover:text-green-700 text-sm">修改</button>}
                {group.status === 'rejected' && (
                  <button onClick={() => {
                    setCancelledSubmitTimes([...cancelledSubmitTimes, group.submitTime]);
                  }} className="ml-2 text-red-600 hover:text-red-700 text-sm">作废</button>
                )}
              </td>
            </tr>))}
          </tbody>
        </table>
      </div>
      {totalPagesAP > 1 && (<div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">每页显示</span>
          <select value={pageSizeAP} onChange={(e) => { setPageSizeAP(Number(e.target.value)); setCurrentPageAP(1) }} className="px-3 py-1 border border-gray-200 rounded text-sm">
            <option value={10}>10</option>
            <option value={50}>50</option>
          </select>
          <span className="text-sm text-gray-500">条</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentPageAP(p => Math.max(1, p - 1))} disabled={currentPageAP === 1} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">上一页</button>
          {Array.from({ length: Math.min(5, totalPagesAP) }, (_, i) => {
            const startPage = Math.max(1, currentPageAP - 2)
            return startPage + i
          }).filter(p => p <= totalPagesAP).map(page => (<button key={page} onClick={() => setCurrentPageAP(page)} className={`px-3 py-1.5 text-sm rounded transition-colors ${currentPageAP === page ? 'bg-blue-600 text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>{page}</button>))}
          <button onClick={() => setCurrentPageAP(p => Math.min(totalPagesAP, p + 1))} disabled={currentPageAP === totalPagesAP} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">下一页</button>
        </div>
      </div>)}
    </div>)
  }

  const ApplyAddPage = () => {
    React.useEffect(() => {
      if (newContractors.length === 0) {
        setNewContractors([{
          id: Date.now(),
          contractorName: '',
          creditCode: '',
          contractorType: '',
          isMain: '总包' as const,
          parentCompany: '',
          contactPerson: '',
          contactPhone: '',
          projects: [{
            id: Date.now(),
            projectName: '',
            workContent: '',
            workLocation: '',
            workPeriod: '',
            projectManager: '',
            projectManagerPhone: '',
            safetyManager: '',
            safetyManagerPhone: ''
          }]
        }]);
      }
    }, []);
    
    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">新增承包商入园备案</h2>
        <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
          关闭
        </button>
      </div>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-medium text-gray-700">承包商信息</h4>
          <button onClick={addContractor} className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
            <Plus className="w-4 h-4"/> 添加承包商
          </button>
        </div>
        
        <div className="space-y-4 mb-6">
          {newContractors.map((contractor, cIndex) => (
            <div key={contractor.id} className="border border-gray-200 rounded-lg p-6 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-gray-700">承包商 {cIndex + 1}</span>
                <div className="flex items-center gap-2">
                  {newContractors.length > 1 && (
                    <button onClick={() => removeContractor(contractor.id)} className="text-red-600 hover:text-red-700">
                      <Trash2 className="w-4 h-4"/>
                    </button>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-5 gap-4 mb-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">承包商名称 <span className="text-red-500">*</span></label>
                  <input type="text" value={contractor.contractorName} onChange={(e) => updateContractor(contractor.id, 'contractorName', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="请输入承包商名称" required/>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">统一社会信用代码 <span className="text-red-500">*</span></label>
                  <input type="text" value={contractor.creditCode} onChange={(e) => updateContractor(contractor.id, 'creditCode', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="请输入统一社会信用代码" required/>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">承包商类型 <span className="text-red-500">*</span></label>
                  <select value={contractor.contractorType} onChange={(e) => updateContractor(contractor.id, 'contractorType', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" required>
                    <option value="">请选择类型</option>
                    {contractorTypes.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">总包/分包 <span className="text-red-500">*</span></label>
                  <select value={contractor.isMain} onChange={(e) => updateContractor(contractor.id, 'isMain', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" required>
                    <option value="总包">总包</option>
                    <option value="分包">分包</option>
                  </select>
                  <p className="text-[10px] text-gray-400 mt-1">直接和本企业签署合同选择总包；从其他承包商接手项目选择分包</p>
                </div>
                {contractor.isMain === '分包' && (
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">总包单位名称 <span className="text-red-500">*</span></label>
                    <select value={contractor.parentCompany} onChange={(e) => updateContractor(contractor.id, 'parentCompany', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" required>
                      <option value="">请选择总包单位名称</option>
                      <option value="中国建筑集团有限公司">中国建筑集团有限公司</option>
                      <option value="中国中铁股份有限公司">中国中铁股份有限公司</option>
                      <option value="中国铁建股份有限公司">中国铁建股份有限公司</option>
                      <option value="中国交通建设集团有限公司">中国交通建设集团有限公司</option>
                      <option value="中国电力建设集团有限公司">中国电力建设集团有限公司</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-5 gap-4 mb-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">承包商联系人 <span className="text-red-500">*</span></label>
                  <input type="text" value={contractor.contactPerson} onChange={(e) => updateContractor(contractor.id, 'contactPerson', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="请输入承包商联系人" required/>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">承包商联系电话 <span className="text-red-500">*</span></label>
                  <input type="text" value={contractor.contactPhone} onChange={(e) => updateContractor(contractor.id, 'contactPhone', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="请输入承包商联系电话" required/>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-700">项目信息</span>
                  <button onClick={() => addProjectForContractor(contractor.id)} className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
                    <Plus className="w-3 h-3"/> 添加项目
                  </button>
                </div>
                
                {contractor.projects.map((project, pIndex) => (
                  <div key={project.id} className="border border-gray-200 rounded-lg p-4 mb-3 bg-white">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-gray-700">项目 {pIndex + 1}</span>
                      {contractor.projects.length > 1 && (
                        <button onClick={() => removeProjectForContractor(contractor.id, project.id)} className="text-red-600 hover:text-red-700">
                          <Trash2 className="w-4 h-4"/>
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">项目名称 <span className="text-red-500">*</span></label>
                        <input type="text" value={project.projectName} onChange={(e) => updateProjectForContractor(contractor.id, project.id, 'projectName', e.target.value)} className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm" required/>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">作业内容 <span className="text-red-500">*</span></label>
                        <input type="text" value={project.workContent} onChange={(e) => updateProjectForContractor(contractor.id, project.id, 'workContent', e.target.value)} className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm" required/>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">作业地点 <span className="text-red-500">*</span></label>
                        <input type="text" value={project.workLocation} onChange={(e) => updateProjectForContractor(contractor.id, project.id, 'workLocation', e.target.value)} className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm" required/>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">作业期限 <span className="text-red-500">*</span></label>
                        <input type="text" value={project.workPeriod} onChange={(e) => updateProjectForContractor(contractor.id, project.id, 'workPeriod', e.target.value)} className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm" placeholder="如：2026-07-01 至 2026-07-15" required/>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">项目负责人 <span className="text-red-500">*</span></label>
                        <input type="text" value={project.projectManager} onChange={(e) => updateProjectForContractor(contractor.id, project.id, 'projectManager', e.target.value)} className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm" required/>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">联系电话 <span className="text-red-500">*</span></label>
                        <input type="text" value={project.projectManagerPhone} onChange={(e) => updateProjectForContractor(contractor.id, project.id, 'projectManagerPhone', e.target.value)} className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm" required/>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">安全负责人 <span className="text-red-500">*</span></label>
                        <input type="text" value={project.safetyManager} onChange={(e) => updateProjectForContractor(contractor.id, project.id, 'safetyManager', e.target.value)} className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm" required/>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">联系电话 <span className="text-red-500">*</span></label>
                        <input type="text" value={project.safetyManagerPhone} onChange={(e) => updateProjectForContractor(contractor.id, project.id, 'safetyManagerPhone', e.target.value)} className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm" required/>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="border-t border-gray-200 pt-4 mt-4">
                <label className="block text-sm font-medium text-gray-500 mb-3">附件资料</label>
                <div className="grid grid-cols-5 gap-3">
                  <div className="text-center">
                    <label className="block text-xs text-gray-500 mb-1">承包商资质文件 <span className="text-red-500">*</span></label>
                    <input type="file" className="hidden" id={`contractor-${contractor.id}-doc1`} required />
                    <label htmlFor={`contractor-${contractor.id}-doc1`} className="inline-block px-3 py-1.5 text-xs bg-blue-50 text-blue-600 rounded cursor-pointer hover:bg-blue-100 border border-blue-200">
                      <Upload className="w-3 h-3 inline-block mr-1" />上传
                    </label>
                  </div>
                  <div className="text-center">
                    <label className="block text-xs text-gray-500 mb-1">人员名单及证件</label>
                    <input type="file" className="hidden" id={`contractor-${contractor.id}-doc2`} />
                    <label htmlFor={`contractor-${contractor.id}-doc2`} className="inline-block px-3 py-1.5 text-xs bg-gray-100 text-gray-600 rounded cursor-pointer hover:bg-gray-200">
                      <Upload className="w-3 h-3 inline-block mr-1" />上传
                    </label>
                  </div>
                  <div className="text-center">
                    <label className="block text-xs text-gray-500 mb-1">车辆信息</label>
                    <input type="file" className="hidden" id={`contractor-${contractor.id}-doc3`} />
                    <label htmlFor={`contractor-${contractor.id}-doc3`} className="inline-block px-3 py-1.5 text-xs bg-gray-100 text-gray-600 rounded cursor-pointer hover:bg-gray-200">
                      <Upload className="w-3 h-3 inline-block mr-1" />上传
                    </label>
                  </div>
                  <div className="text-center">
                    <label className="block text-xs text-gray-500 mb-1">安全协议 <span className="text-red-500">*</span></label>
                    <input type="file" className="hidden" id={`contractor-${contractor.id}-doc4`} required />
                    <label htmlFor={`contractor-${contractor.id}-doc4`} className="inline-block px-3 py-1.5 text-xs bg-blue-50 text-blue-600 rounded cursor-pointer hover:bg-blue-100 border border-blue-200">
                      <Upload className="w-3 h-3 inline-block mr-1" />上传
                    </label>
                  </div>
                  <div className="text-center">
                    <label className="block text-xs text-gray-500 mb-1">安全诚信承诺 <span className="text-red-500">*</span></label>
                    <input type="file" className="hidden" id={`contractor-${contractor.id}-doc5`} required />
                    <label htmlFor={`contractor-${contractor.id}-doc5`} className="inline-block px-3 py-1.5 text-xs bg-blue-50 text-blue-600 rounded cursor-pointer hover:bg-blue-100 border border-blue-200">
                      <Upload className="w-3 h-3 inline-block mr-1" />上传
                    </label>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="flex justify-end gap-3">
          <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            取消
          </button>
          <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            提交
          </button>
        </div>
      </div>
    </div>)
  }

  const ApplyDetailPage = () => {
    const params = new URLSearchParams(window.location.search)
    const submitTime = params.get('submitTime')
    
    let contractors = selectedContractors
    if (submitTime && contractors.length === 0) {
      let filtered = mockContracts.filter(c => c.submitTime === decodeURIComponent(submitTime))
      if (currentRole === 'enterprise') {
        filtered = filtered.filter(c => c.companyName === '中海壳牌')
      }
      contractors = filtered
    }
    
    if (contractors.length === 0) {
      return (<div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-500">暂无备案详情</p>
        <button onClick={() => window.close()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          关闭页面
        </button>
      </div>)
    }
    
    const firstContractor = contractors[0]
    
    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">备案详情</h2>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2">
            <FileDown className="w-4 h-4"/> 导出数据
          </button>
          <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            关闭
          </button>
        </div>
      </div>
      <div className="p-6">
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <span className={`px-3 py-1 rounded-full text-sm ${firstContractor.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : firstContractor.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {firstContractor.status === 'pending' ? '待核验' : firstContractor.status === 'approved' ? '备案通过' : '备案驳回'}
            </span>
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <Clock className="w-4 h-4"/> 提交时间：{firstContractor.submitTime}
            </span>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="flex flex-wrap items-center gap-4">
              {(firstContractor.approvalFlow || []).map((step, index) => {
                const isEnergyBureau = step.unit === '能源局'
                const displayResult = isEnergyBureau ? 'approved' : step.result
                const displayTime = isEnergyBureau ? '2026-06-02 10:00:00' : step.time
                
                return (<div key={step.step} className="flex items-center gap-3">
                  <div>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${displayResult === 'approved' ? 'bg-green-100 text-green-700' : displayResult === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                      {step.step}
                    </span>
                  </div>
                  <div className="min-w-[160px]">
                    <div className="text-sm font-medium text-gray-900">
                      {step.step === 1 ? '申请单位' : '核验单位'}：{step.unit}
                    </div>
                    {step.step === 1 && step.time && (<div className="text-sm text-gray-600">申请时间：{step.time}</div>)}
                    {step.step > 1 && (displayResult || isEnergyBureau) && (<>
                      <div className="text-sm text-gray-600">备案结果：{displayResult === 'approved' ? '通过' : '驳回'}</div>
                      <div className="text-sm text-gray-600">核验时间：{displayTime}</div>
                    </>)}
                    {step.step > 1 && !displayResult && !isEnergyBureau && (<div className="text-sm text-gray-400">待核验</div>)}
                  </div>
                  {index < (firstContractor.approvalFlow?.length || 0) - 1 && (<div className="flex items-center">
                    <ChevronRight className="w-5 h-5 text-gray-400"/>
                  </div>)}
                </div>)
              })}
            </div>
          </div>
        </div>
        
        {contractors.map((contractor, cIndex) => (
          <div key={contractor.id} className="border border-gray-200 rounded-lg p-6 bg-gray-50 mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-gray-700">承包商 {cIndex + 1}</span>
            </div>
            <div className="grid grid-cols-7 gap-4 mb-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">承包商名称</label>
                <p className="text-sm text-gray-900">{contractor.contractorName}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">统一社会信用代码</label>
                <p className="text-sm text-gray-900">{contractor.creditCode || '-'}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">承包商类型</label>
                <p className="text-sm text-gray-900">{contractor.contractorType}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">总包/分包</label>
                <p className="text-sm text-gray-900">{contractor.isMain === '总包' ? '总包' : `分包(${contractor.parentCompany})`}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">承包商联系人</label>
                <p className="text-sm text-gray-900">{contractor.contactPerson || '-'}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">承包商联系电话</label>
                <p className="text-sm text-gray-900">{contractor.contactPhone || '-'}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">备案有效期</label>
                <p className="text-sm text-gray-900">{contractor.validUntil || '-'}</p>
              </div>
            </div>
            
            <div className="border-t border-gray-200 pt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">项目信息</h4>
              {contractor.projects.map((project, pIndex) => (
                <div key={project.id} className="border border-gray-200 rounded-lg p-4 mb-3 bg-white">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700">项目 {pIndex + 1}: {project.projectName}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">作业内容</label>
                      <p className="text-sm text-gray-900">{project.workContent}</p>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">作业地点</label>
                      <p className="text-sm text-gray-900">{project.workLocation}</p>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">作业期限</label>
                      <p className="text-sm text-gray-900">{project.workPeriod}</p>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">项目负责人</label>
                      <p className="text-sm text-gray-900">{project.projectManager} ({project.projectManagerPhone})</p>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">安全负责人</label>
                      <p className="text-sm text-gray-900">{project.safetyManager} ({project.safetyManagerPhone})</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="border-t border-gray-200 pt-4 mt-4">
              <label className="block text-sm font-medium text-gray-500 mb-3">附件资料</label>
              <div className="grid grid-cols-5 gap-3">
                {contractor.attachments?.map((att, idx) => (
                  <div key={idx} className="text-center">
                    <label className="block text-xs text-gray-500 mb-1">{att.type}</label>
                    <span className="inline-block px-3 py-1.5 text-xs bg-gray-100 text-gray-600 rounded cursor-pointer hover:bg-gray-200">
                      <Download className="w-3 h-3 inline-block mr-1" />{att.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
        
        {(currentRole === 'admin' || currentRole === 'police') && firstContractor.status === 'pending' && (
          <div className="flex justify-end gap-3 mt-6">
            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              备案通过
            </button>
            <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
              备案驳回
            </button>
          </div>
        )}
      </div>
    </div>)
  }

  const MyContractorsPanel = () => {
    let filteredContracts = mockContracts.filter(c => c.companyName === '中海壳牌' && c.status === 'approved')

    if (searchContractor) {
      filteredContracts = filteredContracts.filter(c => c.contractorName.includes(searchContractor))
    }
    if (filterType) {
      filteredContracts = filteredContracts.filter(c => c.contractorType === filterType)
    }
    if (filterMain) {
      filteredContracts = filteredContracts.filter(c => c.isMain === filterMain)
    }

    const [currentPageMC, setCurrentPageMC] = useState(1)
    const [pageSizeMC, setPageSizeMC] = useState(10)
    const totalPagesMC = Math.ceil(filteredContracts.length / pageSizeMC)
    const paginatedContracts = filteredContracts.slice((currentPageMC - 1) * pageSizeMC, currentPageMC * pageSizeMC)

    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">我的承包商</h2>
        <div className="text-sm text-gray-500">备案承包商个数: <span className="font-bold text-gray-900">{filteredContracts.length}</span></div>
      </div>
      <div className="p-4 border-b border-gray-200">
        <div className="flex flex-wrap gap-3">
          <input type="text" value={searchContractor} onChange={(e) => { setSearchContractor(e.target.value); setCurrentPageMC(1) }} placeholder="搜索承包商名称" className="px-3 py-2 border border-gray-200 rounded-lg text-sm w-48"/>
          <select value={filterType} onChange={(e) => { setFilterType(e.target.value); setCurrentPageMC(1) }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
            <option value="">全部类型</option>
            {contractorTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={filterMain} onChange={(e) => { setFilterMain(e.target.value); setCurrentPageMC(1) }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
            <option value="">总包/分包</option>
            <option value="总包">总包</option>
            <option value="分包">分包</option>
          </select>
          <button onClick={() => { setSearchContractor(''); setFilterType(''); setFilterMain(''); setCurrentPageMC(1) }} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm">重置</button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">备案企业名称</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">承包商名称</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">类型</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">总包/分包</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">项目个数</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">备案有效期</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedContracts.map(c => (<tr key={c.id}>
              <td className="px-6 py-4">{c.companyName}</td>
              <td className="px-6 py-4">{c.contractorName}</td>
              <td className="px-6 py-4">
                <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
                  {c.contractorType}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 text-xs rounded-full ${c.isMain === '总包' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                  {c.isMain === '总包' ? '总包' : `分包(${c.parentCompany})`}
                </span>
              </td>
              <td className="px-6 py-4">
                <button onClick={() => { setSelectedContractor(c); setShowProjectsModal(true) }} className="text-blue-600 hover:text-blue-700 font-medium">
                  {c.projects.length}
                </button>
              </td>
              <td className="px-6 py-4">{c.validUntil}</td>
            </tr>))}
          </tbody>
        </table>
      </div>
      {totalPagesMC > 1 && (<div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">每页显示</span>
          <select value={pageSizeMC} onChange={(e) => { setPageSizeMC(Number(e.target.value)); setCurrentPageMC(1) }} className="px-3 py-1 border border-gray-200 rounded text-sm">
            <option value={10}>10</option>
            <option value={50}>50</option>
          </select>
          <span className="text-sm text-gray-500">条</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentPageMC(p => Math.max(1, p - 1))} disabled={currentPageMC === 1} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">上一页</button>
          {Array.from({ length: Math.min(5, totalPagesMC) }, (_, i) => {
            const startPage = Math.max(1, currentPageMC - 2)
            return startPage + i
          }).filter(p => p <= totalPagesMC).map(page => (<button key={page} onClick={() => setCurrentPageMC(page)} className={`px-3 py-1.5 text-sm rounded transition-colors ${currentPageMC === page ? 'bg-blue-600 text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>{page}</button>))}
          <button onClick={() => setCurrentPageMC(p => Math.min(totalPagesMC, p + 1))} disabled={currentPageMC === totalPagesMC} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">下一页</button>
        </div>
      </div>)}
    </div>)
  }

  const TrainingDetailPage = () => {
    const params = new URLSearchParams(window.location.search)
    const id = params.get('id')
    
    const training = mockTrainingMaterials.find(item => item.id === Number(id))
    
    if (!training) {
      return (<div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-500">未找到培训资料</p>
        <button onClick={() => window.close()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          关闭页面
        </button>
      </div>)
    }
    
    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">培训资料详情</h2>
        <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
          关闭
        </button>
      </div>
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{training.name}</h1>
        <p className="text-gray-600 mb-6">{training.description}</p>
        
        <div className="mb-6">
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {training.type === 'video' ? (
              <div className="relative">
                <video controls className="w-full max-h-[500px]" poster={training.cover}>
                  <source src={training.url} type="video/mp4"/>
                  您的浏览器不支持视频播放。
                </video>
              </div>
            ) : training.type === 'image' ? (
              <img src={training.url || training.cover} alt={training.name} className="w-full max-h-[600px] object-contain"/>
            ) : (
              <div className="p-4">
                <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=official%20Chinese%20government%20document%20notice%20about%20contractor%20management%20guidelines%20with%20title%20in%20large%20Chinese%20characters%20on%20white%20paper%20formal%20style%20with%20organization%20names%20at%20bottom&image_size=portrait_4_3" alt="文档预览" className="w-full max-h-[600px] object-contain"/>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex justify-end gap-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
            <Download className="w-4 h-4"/> 下载
          </button>
        </div>
      </div>
    </div>)
  }

  const TrainingFolderDetailPage = () => {
    const params = new URLSearchParams(window.location.search)
    const folderId = params.get('folderId')
    const role = params.get('role') || 'enterprise'
    const canManage = role === 'admin'
    
    const [showUploadModal, setShowUploadModal] = useState(false)
    const [uploadForm, setUploadForm] = useState({
      name: '',
      description: '',
      materials: [] as File[],
      folderId: Number(folderId) || 0
    })
    const [activeMaterialMenu, setActiveMaterialMenu] = useState<number | null>(null)
    const [showViewModal, setShowViewModal] = useState(false)
    const [showDownloadModal, setShowDownloadModal] = useState(false)
    const [currentMaterialStats, setCurrentMaterialStats] = useState<{ views: { userName: string; unit: string; time: string }[]; downloads: { userName: string; unit: string; time: string }[] }>({ views: [], downloads: [] })
    
    const folders = [
      { id: 1, name: '安全培训', color: 'bg-blue-500', materials: [
        { id: 1, name: '安全操作规程.pdf', type: 'document' as const, description: '详细的安全操作规程说明', uploadTime: '2026-06-01 10:00:00', viewCount: 156, downloadCount: 89, views: [{ userName: '张三', unit: '中海壳牌', time: '2026-06-01 10:30:00' }, { userName: '李四', unit: '区公安局派出所', time: '2026-06-02 09:15:00' }, { userName: '王五', unit: '区应急局', time: '2026-06-03 14:20:00' }, { userName: '宋工', unit: '区能源局', time: '2026-06-04 11:00:00' }, { userName: '赵六', unit: '惠州石化', time: '2026-06-05 16:45:00' }], downloads: [{ userName: '张三', unit: '中海壳牌', time: '2026-06-01 10:35:00' }, { userName: '李四', unit: '区公安局派出所', time: '2026-06-02 09:20:00' }, { userName: '王五', unit: '区应急局', time: '2026-06-03 14:25:00' }] },
        { id: 2, name: '安全培训视频.mp4', type: 'video' as const, description: '安全生产培训视频教程', uploadTime: '2026-06-02 14:30:00', viewCount: 234, downloadCount: 128, views: [{ userName: '张三', unit: '中海壳牌', time: '2026-06-02 15:00:00' }, { userName: '李四', unit: '区公安局派出所', time: '2026-06-03 10:00:00' }, { userName: '王五', unit: '区应急局', time: '2026-06-04 14:00:00' }], downloads: [{ userName: '张三', unit: '中海壳牌', time: '2026-06-02 15:05:00' }, { userName: '李四', unit: '区公安局派出所', time: '2026-06-03 10:05:00' }] },
        { id: 3, name: '安全防护装备图.jpg', type: 'image' as const, description: '各类安全防护装备示意图', uploadTime: '2026-06-03 09:15:00', viewCount: 89, downloadCount: 45, views: [{ userName: '张三', unit: '中海壳牌', time: '2026-06-03 09:30:00' }, { userName: '宋工', unit: '区能源局', time: '2026-06-03 10:00:00' }], downloads: [{ userName: '张三', unit: '中海壳牌', time: '2026-06-03 09:35:00' }] },
        { id: 4, name: '应急预案手册.pdf', type: 'document' as const, description: '突发事件应急预案', uploadTime: '2026-06-04 11:20:00', viewCount: 178, downloadCount: 96, views: [{ userName: '王五', unit: '区应急局', time: '2026-06-04 11:30:00' }, { userName: '张三', unit: '中海壳牌', time: '2026-06-04 14:00:00' }, { userName: '宋工', unit: '区能源局', time: '2026-06-05 09:00:00' }], downloads: [{ userName: '王五', unit: '区应急局', time: '2026-06-04 11:35:00' }, { userName: '张三', unit: '中海壳牌', time: '2026-06-04 14:05:00' }] },
        { id: 5, name: '现场安全检查清单.pdf', type: 'document' as const, description: '施工现场安全检查项目清单', uploadTime: '2026-06-05 16:45:00', viewCount: 145, downloadCount: 78, views: [{ userName: '张三', unit: '中海壳牌', time: '2026-06-05 17:00:00' }, { userName: '李四', unit: '区公安局派出所', time: '2026-06-06 09:00:00' }], downloads: [{ userName: '张三', unit: '中海壳牌', time: '2026-06-05 17:05:00' }] },
      ]},
      { id: 2, name: '操作规程', color: 'bg-green-500', materials: [] },
      { id: 3, name: '应急管理', color: 'bg-purple-500', materials: [] },
      { id: 4, name: '特种作业', color: 'bg-orange-500', materials: [] },
      { id: 5, name: '设备维护', color: 'bg-pink-500', materials: [] },
      { id: 6, name: '环保管理', color: 'bg-cyan-500', materials: [] },
    ]
    
    const selectedFolder = folders.find(f => f.id === Number(folderId))
    
    if (!selectedFolder) {
      return (<div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-500">未找到该文件夹</p>
        <button onClick={() => window.close()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          关闭页面
        </button>
      </div>)
    }
    
    return (<div className="min-h-screen bg-gray-50">
      <div className="min-h-[calc(100vh-200px)] bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <button onClick={() => window.close()} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5"/>
              <span>返回培训资料库</span>
            </button>
            <div className="flex-1"></div>
            {canManage && (<button onClick={() => {
              setUploadForm({ name: '', description: '', materials: [], folderId: Number(folderId) || 0 })
              setShowUploadModal(true)
            }} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2">
              <Plus className="w-4 h-4"/> 上传材料
            </button>)}
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 ${selectedFolder.color} rounded-xl flex items-center justify-center`}>
                <FolderOpen className="w-8 h-8 text-white"/>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{selectedFolder.name}</h1>
                <p className="text-sm text-gray-500 mt-1">{selectedFolder.materials.length} 个培训资料</p>
              </div>
            </div>
          </div>

          {selectedFolder.materials.length === 0 ? (<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-10 h-10 text-gray-400"/>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">该文件夹是空的</h3>
            <p className="text-gray-500">暂无培训资料</p>
          </div>) : (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedFolder.materials.map(item => (<div key={item.id} onClick={() => window.open(`${window.location.origin}?page=trainingMaterialDetail&id=${item.id}&folderId=${selectedFolder.id}&role=${role}`, '_blank')} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 ${item.type === 'document' ? 'bg-red-100' : item.type === 'image' ? 'bg-blue-100' : 'bg-green-100'} rounded-lg flex items-center justify-center`}>
                      {item.type === 'document' && <FileText className="w-6 h-6 text-red-600"/>}
                      {item.type === 'image' && <ImageIcon className="w-6 h-6 text-blue-600"/>}
                      {item.type === 'video' && <Video className="w-6 h-6 text-green-600"/>}
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm">{selectedFolder.name}/{item.name}</h3>
                  </div>
                  {canManage && (<div className="relative">
                    <button onClick={(e) => { e.stopPropagation(); setActiveMaterialMenu(item.id) }} className="text-gray-400 hover:text-gray-600">
                      <MoreVertical className="w-5 h-5"/>
                    </button>
                    {activeMaterialMenu === item.id && (<div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50 min-w-[120px]">
                      <button onClick={(e) => { e.stopPropagation(); alert(`编辑材料: ${item.name}`); setActiveMaterialMenu(null) }} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                        <Pencil className="w-4 h-4"/> 编辑
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); alert(`删除材料: ${item.name}`); setActiveMaterialMenu(null) }} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                        <Trash2 className="w-4 h-4"/> 删除
                      </button>
                    </div>)}
                  </div>)}
                </div>
                {item.description && (<p className="text-sm text-gray-500 mb-4 line-clamp-2">{item.description}</p>)}
                <div className="flex items-center justify-between text-sm text-gray-400">
                  <span>{item.uploadTime.split(' ')[0]}</span>
                  <div className="flex items-center gap-4">
                    <button onClick={(e) => { e.stopPropagation(); setCurrentMaterialStats({ views: item.views || [], downloads: [] }); setShowViewModal(true) }} className="flex items-center gap-1 text-gray-400 hover:text-blue-600 transition-colors">
                      <Eye className="w-4 h-4"/> {item.viewCount}
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); setCurrentMaterialStats({ views: [], downloads: item.downloads || [] }); setShowDownloadModal(true) }} className="flex items-center gap-1 text-gray-400 hover:text-blue-600 transition-colors">
                      <Download className="w-4 h-4"/> {item.downloadCount}
                    </button>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); alert(`正在下载: ${item.name}`) }} className="mt-4 w-full px-4 py-2.5 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2">
                  <Download className="w-4 h-4"/> 下载
                </button>
              </div>
            </div>))}
          </div>)}
        </div>

        {showUploadModal && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[500px] max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-6">上传材料</h3>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">选择文件夹 <span className="text-red-500">*</span></label>
                <select value={uploadForm.folderId || ''} onChange={(e) => setUploadForm(prev => ({ ...prev, folderId: Number(e.target.value) }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="">请选择文件夹</option>
                  {folders.map(folder => (<option key={folder.id} value={folder.id}>{folder.name}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">资料名称 <span className="text-red-500">*</span></label>
                <input type="text" value={uploadForm.name} onChange={(e) => setUploadForm(prev => ({ ...prev, name: e.target.value }))} placeholder="请输入资料名称" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">资料简介</label>
                <textarea value={uploadForm.description} onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))} placeholder="请输入资料简介" rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">附件资料 <span className="text-red-500">*</span></label>
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                  <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3"/>
                  <p className="text-sm text-gray-500">点击或拖拽上传文件</p>
                  <input type="file" multiple className="hidden" onChange={(e) => {
                    const files = e.target.files
                    if (files) {
                      const newFiles = Array.from(files)
                      setUploadForm(prev => ({ ...prev, materials: [...prev.materials, ...newFiles] }))
                    }
                  }}/>
                </div>
                {uploadForm.materials.length > 0 && (<div className="mt-2">
                  <p className="text-sm text-green-600 mb-2">已选择 {uploadForm.materials.length} 个文件:</p>
                  <div className="space-y-1">
                    {uploadForm.materials.map((file, index) => (<div key={index} className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 rounded px-3 py-2">
                      <span>{file.name}</span>
                      <button onClick={() => setUploadForm(prev => ({ ...prev, materials: prev.materials.filter((_, i) => i !== index) }))} className="text-red-500 hover:text-red-700">
                        <X className="w-4 h-4"/>
                      </button>
                    </div>))}
                  </div>
                </div>)}
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button onClick={() => setShowUploadModal(false)} className="px-5 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                取消
              </button>
              <button onClick={() => {
                if (!uploadForm.name.trim() || !uploadForm.folderId) return
                alert(`上传成功！文件夹: ${folders.find(f => f.id === uploadForm.folderId)?.name}, 名称: ${uploadForm.name}`)
                setUploadForm({ name: '', description: '', materials: [], folderId: Number(folderId) || 0 })
                setShowUploadModal(false)
              }} disabled={!uploadForm.name.trim() || !uploadForm.folderId || uploadForm.materials.length === 0} className="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                上传
              </button>
            </div>
          </div>
        </div>)}

        {showViewModal && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[500px] max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">查看记录</h3>
              <button onClick={() => setShowViewModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              {currentMaterialStats.views.length > 0 ? (
                currentMaterialStats.views.map((view, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{view.userName}</p>
                      <p className="text-xs text-gray-500">{view.unit}</p>
                    </div>
                    <span className="text-xs text-gray-400">{view.time}</span>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-4">暂无查看记录</p>
              )}
            </div>
          </div>
        </div>)}

        {showDownloadModal && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[500px] max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">下载记录</h3>
              <button onClick={() => setShowDownloadModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              {currentMaterialStats.downloads.length > 0 ? (
                currentMaterialStats.downloads.map((download, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{download.userName}</p>
                      <p className="text-xs text-gray-500">{download.unit}</p>
                    </div>
                    <span className="text-xs text-gray-400">{download.time}</span>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-4">暂无下载记录</p>
              )}
            </div>
          </div>
        </div>)}

      </div>
    </div>)
  }

  const EnterpriseScoreDetailPage = () => {
    const params = new URLSearchParams(window.location.search)
    const id = params.get('id')
    const mode = params.get('mode') || 'view'
    
    const scoreRecord = mockScoreRecords.find(item => item.id === Number(id))
    
    if (!scoreRecord) {
      return (<div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-500">未找到考核记录</p>
        <button onClick={() => window.close()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          关闭页面
        </button>
      </div>)
    }

    const [record, setRecord] = useState({
      ...scoreRecord,
      totalScore: scoreRecord.score || 100,
      deductionReason: ''
    })

    const getRating = (score: number) => {
      if (score >= 85) return { text: '绿牌', class: 'bg-green-100 text-green-700' }
      if (score >= 60) return { text: '黄牌', class: 'bg-yellow-100 text-yellow-700' }
      return { text: '红牌', class: 'bg-red-100 text-red-700' }
    }

    const rating = getRating(record.totalScore)

    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">承包商考核打分</h2>
        <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
          关闭
        </button>
      </div>
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">承包商名称</label>
            <p className="text-gray-900 font-medium">{record.contractorName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">统一社会信用代码</label>
            <p className="text-gray-900">{record.creditCode || '-'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">考核周期</label>
            <p className="text-gray-900">{record.cycle}</p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">考核指标说明</h4>
          <div className="text-xs text-gray-600 space-y-1">
            <p><strong>绿牌</strong>：85分及以上</p>
            <p><strong>黄牌</strong>：60分及以上，85分以下</p>
            <p><strong>红牌</strong>：60分以下</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">考核总分 <span className="text-red-500">*</span></label>
          {mode === 'edit' ? (
            <input 
              type="number" 
              min="0" 
              max="100" 
              value={record.totalScore} 
              onChange={(e) => setRecord({ ...record, totalScore: Math.max(0, Math.min(100, parseInt(e.target.value) || 0)) })}
              className="w-40 px-3 py-2 border border-gray-300 rounded-lg text-sm" 
              placeholder="请输入总分"
            />
          ) : (
            <p className="text-2xl font-bold text-gray-900">{record.totalScore}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">扣分依据</label>
          {mode === 'edit' ? (
            <>
              <textarea 
                value={record.deductionReason} 
                onChange={(e) => setRecord({ ...record, deductionReason: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" 
                rows={3}
                placeholder="请填写扣分依据"
              />
              <div className="mt-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">附件</label>
                <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition-colors cursor-pointer">
                  <input type="file" multiple className="hidden" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"/>
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="w-8 h-8 text-gray-400"/>
                    <span className="text-sm text-gray-500">点击或拖拽文件到此处上传</span>
                    <span className="text-xs text-gray-400">支持 PDF、Word、图片等格式</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{record.deductionReason || '无'}</p>
          )}
        </div>

        {mode === 'edit' && (
          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
            <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              取消
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
              确定
            </button>
          </div>
        )}
      </div>
    </div>)
  }

  const PoliceScoreDetailPage = () => {
    const params = new URLSearchParams(window.location.search)
    const id = params.get('id')
    const mode = params.get('mode') || 'view'
    
    const scoreRecord = mockScoreRecords.find(item => item.id === Number(id))
    
    if (!scoreRecord) {
      return (<div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-500">未找到考核记录</p>
        <button onClick={() => window.close()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          关闭页面
        </button>
      </div>)
    }

    const [record, setRecord] = useState({
      ...scoreRecord,
      policeDeductions: scoreRecord.governmentScores?.find(s => s.unitName === '公安局')?.deductions || []
    })

    const enterpriseAvgDeduction = record.enterpriseScores?.length 
      ? record.enterpriseScores.reduce((sum, s) => sum + s.totalDeduction, 0) / record.enterpriseScores.length 
      : 0

    const enterpriseAvgScore = Math.max(0, 100 - enterpriseAvgDeduction)

    const addDeduction = () => {
      setRecord({
        ...record,
        policeDeductions: [...record.policeDeductions, { item: '', score: 0 }]
      })
    }

    const updateDeduction = (index: number, field: 'item' | 'score', value: string | number) => {
      const newDeductions = [...record.policeDeductions]
      newDeductions[index] = { ...newDeductions[index], [field]: value }
      setRecord({ ...record, policeDeductions: newDeductions })
    }

    const removeDeduction = (index: number) => {
      if (record.policeDeductions.length <= 0) return
      const newDeductions = record.policeDeductions.filter((_, i) => i !== index)
      setRecord({ ...record, policeDeductions: newDeductions })
    }

    const policeTotalDeduction = record.policeDeductions.reduce((sum, d) => sum + (d.score || 0), 0)

    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">承包商考核打分 - 公安局</h2>
        <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
          关闭
        </button>
      </div>
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">承包商名称</label>
            <p className="text-gray-900 font-medium">{record.contractorName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">统一社会信用代码</label>
            <p className="text-gray-900">{record.creditCode || '-'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">考核周期</label>
            <p className="text-gray-900">{record.cycle}</p>
          </div>
        </div>

        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-4">企业打分汇总</h4>
          {record.enterpriseScores && record.enterpriseScores.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {record.enterpriseScores.map((es) => (
                  <div key={es.id} className="bg-white border border-gray-200 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-gray-900">{es.enterpriseName}</span>
                      <span className="text-sm font-bold text-gray-900">{100 - es.totalDeduction}分</span>
                    </div>
                    <p className="text-xs text-gray-500">{es.deductions.map(d => d.item).join('；') || '无'}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-900">平均分</span>
                  <span className="text-lg font-bold text-gray-900">{enterpriseAvgScore.toFixed(1)}分</span>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-gray-500 text-sm">
              暂无企业打分
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-700">扣分</h4>
            {mode === 'edit' && (
              <button onClick={addDeduction} className="text-sm text-blue-600 flex items-center gap-1">
                <Plus className="w-4 h-4"/> 添加扣分事项
              </button>
            )}
          </div>
          {record.policeDeductions.length > 0 ? (
            <div className="space-y-3">
              {record.policeDeductions.map((ded, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">扣分事项</label>
                      {mode === 'edit' ? (
                        <input 
                          type="text" 
                          value={ded.item} 
                          onChange={(e) => updateDeduction(index, 'item', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" 
                          placeholder="请输入扣分事项"
                        />
                      ) : (
                        <p className="text-gray-900">{ded.item}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">扣分值</label>
                      <div className="flex items-center gap-2">
                        {mode === 'edit' ? (
                          <>
                            <input 
                              type="number" 
                              min="0" 
                              max="100" 
                              value={ded.score || ''} 
                              onChange={(e) => updateDeduction(index, 'score', parseInt(e.target.value) || 0)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm" 
                              placeholder="扣分值"
                            />
                            <button onClick={() => removeDeduction(index)} className="text-gray-400 hover:text-red-600 p-1">
                              <Trash2 className="w-4 h-4"/>
                            </button>
                          </>
                        ) : (
                          <span className="text-gray-900 font-medium">-{ded.score}分</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {mode === 'edit' && (
                <div className="mt-4 border border-gray-200 rounded-lg p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">附件</label>
                  <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition-colors cursor-pointer">
                    <input type="file" multiple className="hidden" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"/>
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-8 h-8 text-gray-400"/>
                      <span className="text-sm text-gray-500">点击或拖拽文件到此处上传</span>
                      <span className="text-xs text-gray-400">支持 PDF、Word、图片等格式</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">公安局扣分总计：</span>
                <span className="text-gray-900 font-bold">-0分</span>
              </div>
            </div>
          )}
          {record.policeDeductions.length > 0 && (
            <div className="mt-3 text-right">
              <span className="text-gray-600">公安局扣分总计：</span>
              <span className="text-red-600 font-bold ml-2">-{policeTotalDeduction}分</span>
            </div>
          )}
        </div>

        {mode === 'edit' && (
          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
            <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              取消
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
              确定
            </button>
          </div>
        )}
      </div>
    </div>)
  }

  const GovernmentScoreDetailPage = () => {
    const params = new URLSearchParams(window.location.search)
    const id = params.get('id')
    const mode = params.get('mode') || 'view'
    
    const scoreRecord = mockScoreRecords.find(item => item.id === Number(id))
    
    if (!scoreRecord) {
      return (<div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-500">未找到考核记录</p>
        <button onClick={() => window.close()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          关闭页面
        </button>
      </div>)
    }

    const currentDept = currentRole === 'police' ? '公安局' : '应急管理局'
    const otherDept = currentRole === 'police' ? '应急管理局' : '环保局'

    const [record, setRecord] = useState({
      ...scoreRecord,
      deptDeductions: scoreRecord.governmentScores?.find(s => s.unitName === currentDept)?.deductions || []
    })

    const enterpriseAvgDeduction = record.enterpriseScores?.length 
      ? record.enterpriseScores.reduce((sum, s) => sum + s.totalDeduction, 0) / record.enterpriseScores.length 
      : 0

    const enterpriseAvgScore = Math.max(0, 100 - enterpriseAvgDeduction)

    const addDeduction = () => {
      setRecord({
        ...record,
        deptDeductions: [...record.deptDeductions, { item: '', score: 0 }]
      })
    }

    const updateDeduction = (index: number, field: 'item' | 'score', value: string | number) => {
      const newDeductions = [...record.deptDeductions]
      newDeductions[index] = { ...newDeductions[index], [field]: value }
      setRecord({ ...record, deptDeductions: newDeductions })
    }

    const removeDeduction = (index: number) => {
      if (record.deptDeductions.length <= 0) return
      const newDeductions = record.deptDeductions.filter((_, i) => i !== index)
      setRecord({ ...record, deptDeductions: newDeductions })
    }

    const deptTotalDeduction = record.deptDeductions.reduce((sum, d) => sum + (d.score || 0), 0)

    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">承包商考核打分 - {currentDept}</h2>
        <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
          关闭
        </button>
      </div>
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">承包商名称</label>
            <p className="text-gray-900 font-medium">{record.contractorName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">统一社会信用代码</label>
            <p className="text-gray-900">{record.creditCode || '-'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">考核周期</label>
            <p className="text-gray-900">{record.cycle}</p>
          </div>
        </div>

        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-4">企业打分汇总</h4>
          {record.enterpriseScores && record.enterpriseScores.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {record.enterpriseScores.map((es) => (
                  <div key={es.id} className="bg-white border border-gray-200 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-gray-900">{es.enterpriseName}</span>
                      <span className="text-sm font-bold text-gray-900">{100 - es.totalDeduction}分</span>
                    </div>
                    <p className="text-xs text-gray-500">{es.deductions.map(d => d.item).join('；') || '无'}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-900">平均分</span>
                  <span className="text-lg font-bold text-gray-900">{enterpriseAvgScore.toFixed(1)}分</span>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-gray-500 text-sm">
              暂无企业打分
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-700">扣分</h4>
            {mode === 'edit' && (
              <button onClick={addDeduction} className="text-sm text-blue-600 flex items-center gap-1">
                <Plus className="w-4 h-4"/> 添加扣分事项
              </button>
            )}
          </div>
          {record.deptDeductions.length > 0 ? (
            <div className="space-y-3">
              {record.deptDeductions.map((ded, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">扣分事项</label>
                      {mode === 'edit' ? (
                        <input 
                          type="text" 
                          value={ded.item} 
                          onChange={(e) => updateDeduction(index, 'item', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" 
                          placeholder="请输入扣分事项"
                        />
                      ) : (
                        <p className="text-gray-900">{ded.item}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">扣分值</label>
                      <div className="flex items-center gap-2">
                        {mode === 'edit' ? (
                          <>
                            <input 
                              type="number" 
                              min="0" 
                              max="100" 
                              value={ded.score || ''} 
                              onChange={(e) => updateDeduction(index, 'score', parseInt(e.target.value) || 0)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm" 
                              placeholder="扣分值"
                            />
                            <button onClick={() => removeDeduction(index)} className="text-gray-400 hover:text-red-600 p-1">
                              <Trash2 className="w-4 h-4"/>
                            </button>
                          </>
                        ) : (
                          <span className="text-gray-900 font-medium">-{ded.score}分</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {mode === 'edit' && (
                <div className="mt-4 border border-gray-200 rounded-lg p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">附件</label>
                  <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition-colors cursor-pointer">
                    <input type="file" multiple className="hidden" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"/>
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-8 h-8 text-gray-400"/>
                      <span className="text-sm text-gray-500">点击或拖拽文件到此处上传</span>
                      <span className="text-xs text-gray-400">支持 PDF、Word、图片等格式</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">{currentDept}扣分总计：</span>
                <span className="text-gray-900 font-bold">-0分</span>
              </div>
            </div>
          )}
          {record.deptDeductions.length > 0 && (
            <div className="mt-3 text-right">
              <span className="text-gray-600">{currentDept}扣分总计：</span>
              <span className="text-red-600 font-bold ml-2">-{deptTotalDeduction}分</span>
            </div>
          )}
        </div>

        {mode === 'edit' && (
          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
            <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              取消
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
              确定
            </button>
          </div>
        )}
      </div>
    </div>)
  }

  const AdminScoreDetailPage = () => {
    const params = new URLSearchParams(window.location.search)
    const id = params.get('id')
    const mode = params.get('mode') || 'view'
    
    const scoreRecord = mockScoreRecords.find(item => item.id === Number(id))
    
    if (!scoreRecord) {
      return (<div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-500">未找到考核记录</p>
        <button onClick={() => window.close()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          关闭页面
        </button>
      </div>)
    }

    const [record, setRecord] = useState({
      ...scoreRecord,
      adminScore: scoreRecord.score || 0,
      ratingComment: ''
    })

    const enterpriseAvgDeduction = record.enterpriseScores?.length 
      ? record.enterpriseScores.reduce((sum, s) => sum + s.totalDeduction, 0) / record.enterpriseScores.length 
      : 0

    const enterpriseAvgScore = Math.max(0, 100 - enterpriseAvgDeduction)

    const totalGovernmentDeduction = record.governmentScores?.reduce((sum, s) => sum + s.totalDeduction, 0) || 0

    const finalScore = mode === 'edit' ? record.adminScore : (record.score || Math.max(0, 100 - enterpriseAvgDeduction - totalGovernmentDeduction))

    const getRating = (score: number) => {
      if (score >= 85) return { text: '绿牌', class: 'bg-green-100 text-green-700' }
      if (score >= 60) return { text: '黄牌', class: 'bg-yellow-100 text-yellow-700' }
      return { text: '红牌', class: 'bg-red-100 text-red-700' }
    }

    const rating = getRating(finalScore)

    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">承包商评分定级</h2>
        <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
          关闭
        </button>
      </div>
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">承包商名称</label>
            <p className="text-gray-900 font-medium">{record.contractorName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">统一社会信用代码</label>
            <p className="text-gray-900">{record.creditCode || '-'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">考核周期</label>
            <p className="text-gray-900">{record.cycle}</p>
          </div>
        </div>

        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-4">企业打分汇总</h4>
          {record.enterpriseScores && record.enterpriseScores.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {record.enterpriseScores.map((es) => (
                    <div key={es.id} className="bg-white border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-gray-900">{es.enterpriseName}</span>
                        <span className="text-sm font-bold text-gray-900">{100 - es.totalDeduction}分</span>
                      </div>
                      <p className="text-xs text-gray-500">{es.deductions.map(d => d.item).join('；') || '无'}</p>
                    </div>
                  ))}
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-900">平均分</span>
                  <span className="text-lg font-bold text-gray-900">{enterpriseAvgScore.toFixed(1)}分</span>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-gray-500 text-sm">
              暂无企业打分
            </div>
          )}
        </div>

        <div className="bg-yellow-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-4">各部门扣分情况</h4>
          {record.governmentScores && record.governmentScores.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {record.governmentScores.map((gs) => (
                <div key={gs.id} className="bg-white border border-gray-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-gray-900">{gs.unitName}</span>
                    <span className="text-sm font-bold text-white bg-red-500 px-2 py-0.5 rounded-full">-{gs.totalDeduction}分</span>
                  </div>
                  <div className="space-y-1">
                    {gs.deductions.map((ded, index) => (
                      <div key={index} className="flex items-center justify-between text-xs text-gray-600">
                        <span className="truncate">{ded.item}</span>
                        <span className="text-red-500 ml-2">-{ded.score}分</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 text-sm">
              暂无部门扣分
            </div>
          )}
          {record.governmentScores && record.governmentScores.length > 0 && (
            <div className="mt-4 bg-white border border-gray-200 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-gray-900">部门扣分总计</span>
                <span className="text-lg font-bold text-red-600">-{totalGovernmentDeduction}分</span>
              </div>
            </div>
          )}
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-4">园区管理员评分</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs text-gray-500 mb-1">最终得分</label>
              {mode === 'edit' ? (
                <div className="flex items-center gap-4">
                  <input 
                    type="number" 
                    min="0" 
                    max="100" 
                    value={record.adminScore} 
                    onChange={(e) => setRecord({ ...record, adminScore: Math.max(0, Math.min(100, parseInt(e.target.value) || 0)) })}
                    className="w-40 px-3 py-2 border border-gray-300 rounded-lg text-sm" 
                    placeholder="请输入分数"
                  />
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${rating.class}`}>{rating.text}</span>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <p className="text-2xl font-bold text-gray-900">{finalScore}</p>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${rating.class}`}>{rating.text}</span>
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">考核指标说明</label>
              <div className="text-xs text-gray-600 space-y-1">
                <p><strong>绿牌</strong>：85分及以上</p>
                <p><strong>黄牌</strong>：60分及以上，85分以下</p>
                <p><strong>红牌</strong>：60分以下</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">承包商阶段性评分意见</label>
          {mode === 'edit' ? (
            <>
              <textarea 
                value={record.ratingComment} 
                onChange={(e) => setRecord({ ...record, ratingComment: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" 
                rows={4}
                placeholder="请填写承包商阶段性评分意见"
              />
              <div className="mt-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">附件</label>
                <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition-colors cursor-pointer">
                  <input type="file" multiple className="hidden" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"/>
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="w-8 h-8 text-gray-400"/>
                    <span className="text-sm text-gray-500">点击或拖拽文件到此处上传</span>
                    <span className="text-xs text-gray-400">支持 PDF、Word、图片等格式</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{record.ratingComment || '无'}</p>
          )}
        </div>

        {mode === 'edit' && (
          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
            <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              取消
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
              确定
            </button>
          </div>
        )}
      </div>
    </div>)
  }

  const ScoreDetailPage = () => {
    const roleParam = new URLSearchParams(window.location.search).get('role') as Role || currentRole
    
    switch (roleParam) {
      case 'enterprise':
        return <EnterpriseScoreDetailPage />
      case 'police':
        return <PoliceScoreDetailPage />
      case 'government':
        return <GovernmentScoreDetailPage />
      case 'admin':
        return <AdminScoreDetailPage />
      default:
        return <EnterpriseScoreDetailPage />
    }
  }

  interface TrainingFolder {
    id: number
    name: string
    parentId: number | null
    materials: TrainingMaterial[]
    color: string
  }

  const folderColors = [
    'bg-blue-500',
    'bg-green-500',
    'bg-purple-500',
    'bg-orange-500',
    'bg-pink-500',
    'bg-cyan-500',
    'bg-yellow-500',
    'bg-red-500',
  ]

  const TrainingMaterialDetailPage = () => {
    const params = new URLSearchParams(window.location.search)
    const materialId = parseInt(params.get('id') || '0')
    const folderId = parseInt(params.get('folderId') || '0')
    const role = params.get('role') || 'enterprise'
    const canManage = role === 'admin'
    const material = mockTrainingMaterials.find(m => m.id === materialId) || mockTrainingMaterials[0]
    
    const folders = [
      { id: 1, name: '安全培训' },
      { id: 2, name: '操作规程' },
      { id: 3, name: '应急管理' },
      { id: 4, name: '特种作业' },
      { id: 5, name: '设备维护' },
      { id: 6, name: '环保管理' },
    ]
    const folder = folders.find(f => f.id === folderId)
    const folderName = folder?.name || ''

    return (<div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-8">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => window.close()} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5"/>
            <span>关闭</span>
          </button>
          <div className="flex-1"></div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className={`w-16 h-16 ${material.type === 'document' ? 'bg-red-100' : material.type === 'image' ? 'bg-blue-100' : 'bg-green-100'} rounded-xl flex items-center justify-center`}>
              {material.type === 'document' && <FileText className="w-8 h-8 text-red-600"/>}
              {material.type === 'image' && <ImageIcon className="w-8 h-8 text-blue-600"/>}
              {material.type === 'video' && <Video className="w-8 h-8 text-green-600"/>}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{folderName ? `${folderName}/${material.name}` : material.name}</h1>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                <span>{material.uploadTime.split(' ')[0]}</span>
                <span className="flex items-center gap-1">
                  <Eye className="w-4 h-4"/> {material.viewCount} 次查看
                </span>
                <span className="flex items-center gap-1">
                  <Download className="w-4 h-4"/> {material.downloadCount} 次下载
                </span>
              </div>
            </div>
          </div>

          {material.description && (<div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-2">简介</h2>
            <p className="text-gray-600 leading-relaxed">{material.description}</p>
          </div>)}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">资料预览</h2>
          {material.type === 'document' ? (<div className="bg-gray-100 rounded-lg h-[600px] flex items-center justify-center">
            <div className="text-center">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4"/>
              <p className="text-gray-500">PDF文档预览区域</p>
              <p className="text-sm text-gray-400 mt-2">实际项目中将使用PDF.js或类似插件进行文档预览</p>
            </div>
          </div>) : material.type === 'image' ? (<div className="bg-gray-100 rounded-lg h-[400px] flex items-center justify-center">
            <div className="text-center">
              <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4"/>
              <p className="text-gray-500">图片预览区域</p>
            </div>
          </div>) : (<div className="bg-gray-900 rounded-lg h-[400px] flex items-center justify-center">
            <div className="text-center">
              <Video className="w-16 h-16 text-gray-400 mx-auto mb-4"/>
              <p className="text-gray-400">视频播放区域</p>
            </div>
          </div>)}

          <div className="mt-6 flex justify-center">
            <button onClick={() => alert(`正在下载: ${material.name}`)} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <Download className="w-5 h-5"/> 下载资料
            </button>
          </div>
        </div>
      </div>
    </div>)
  }

  const TrainingPanel = () => {
    const canManage = currentRole === 'admin'
    const [currentView, setCurrentView] = useState<'folders' | 'materials'>('folders')
    const [selectedFolder, setSelectedFolder] = useState<TrainingFolder | null>(null)
    const [showCreateFolderModal, setShowCreateFolderModal] = useState(false)
    const [showEditFolderModal, setShowEditFolderModal] = useState(false)
    const [editFolderId, setEditFolderId] = useState<number | null>(null)
    const [editFolderName, setEditFolderName] = useState('')
    const [activeFolderMenu, setActiveFolderMenu] = useState<number | null>(null)
    const [showUploadModal, setShowUploadModal] = useState(false)
    const [newFolderName, setNewFolderName] = useState('')
    const [uploadForm, setUploadForm] = useState({
      name: '',
      description: '',
      materials: [] as File[],
      type: 'document' as 'document' | 'image' | 'video',
      folderId: 0 as number
    })

    const [folders, setFolders] = useState<TrainingFolder[]>([
      {
        id: 1,
        name: '安全培训',
        parentId: null,
        materials: mockTrainingMaterials.filter(m => m.name.includes('安全')),
        color: folderColors[0]
      },
      {
        id: 2,
        name: '操作规程',
        parentId: null,
        materials: mockTrainingMaterials.filter(m => m.name.includes('操作') || m.name.includes('规范')),
        color: folderColors[1]
      },
      {
        id: 3,
        name: '应急管理',
        parentId: null,
        materials: mockTrainingMaterials.filter(m => m.name.includes('应急')),
        color: folderColors[2]
      },
      {
        id: 4,
        name: '特种作业',
        parentId: null,
        materials: mockTrainingMaterials.filter(m => m.name.includes('特种')),
        color: folderColors[3]
      },
      {
        id: 5,
        name: '设备维护',
        parentId: null,
        materials: mockTrainingMaterials.filter(m => m.name.includes('设备') || m.name.includes('维护')),
        color: folderColors[4]
      },
      {
        id: 6,
        name: '环保管理',
        parentId: null,
        materials: [],
        color: folderColors[5]
      },
    ])

    const createFolder = () => {
      if (!newFolderName.trim()) return
      const newFolder: TrainingFolder = {
        id: Date.now(),
        name: newFolderName.trim(),
        parentId: null,
        materials: [],
        color: folderColors[folders.length % folderColors.length]
      }
      setFolders(prev => [...prev, newFolder])
      setNewFolderName('')
      setShowCreateFolderModal(false)
    }

    const handleUpload = () => {
      if (!uploadForm.name.trim() || !uploadForm.folderId || uploadForm.materials.length === 0) return
      const newMaterials: TrainingMaterial[] = uploadForm.materials.map((file, index) => ({
        id: Date.now() + index,
        name: uploadForm.materials.length === 1 ? uploadForm.name : `${uploadForm.name}_${index + 1}`,
        description: uploadForm.description,
        type: file.type.includes('image') ? 'image' : file.type.includes('video') ? 'video' : 'document',
        uploadTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
        viewCount: 0,
        downloadCount: 0,
        attachments: [],
        views: [],
        downloads: []
      }))
      setFolders(prev => prev.map(f => 
        f.id === uploadForm.folderId 
          ? { ...f, materials: [...f.materials, ...newMaterials] }
          : f
      ))
      const targetFolder = folders.find(f => f.id === uploadForm.folderId)
      if (targetFolder) {
        setSelectedFolder({ ...targetFolder, materials: [...targetFolder.materials, ...newMaterials] })
      }
      setUploadForm({ name: '', description: '', materials: [], type: 'document', folderId: 0 })
      setShowUploadModal(false)
    }

    const deleteMaterial = (materialId: number) => {
      if (!selectedFolder) return
      setFolders(prev => prev.map(f => 
        f.id === selectedFolder.id 
          ? { ...f, materials: f.materials.filter(m => m.id !== materialId) }
          : f
      ))
      setSelectedFolder(prev => prev ? { ...prev, materials: prev.materials.filter(m => m.id !== materialId) } : null)
    }

    const deleteFolder = (folderId: number) => {
      setFolders(prev => prev.filter(f => f.id !== folderId))
    }

    if (currentView === 'materials' && selectedFolder) {
      return (<div className="min-h-[calc(100vh-200px)] bg-gray-50 p-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <button onClick={() => { setCurrentView('folders'); setSelectedFolder(null) }} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5"/>
              <span>返回文件夹</span>
            </button>
            <div className="flex-1"></div>
            {canManage && (<button onClick={() => {
              setUploadForm({ name: '', description: '', materials: [], type: 'document', folderId: 0 })
              setShowUploadModal(true)
            }} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2">
              <Plus className="w-4 h-4"/> 上传材料
            </button>)}
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 ${selectedFolder.color} rounded-xl flex items-center justify-center`}>
                <FolderOpen className="w-8 h-8 text-white"/>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{selectedFolder.name}</h1>
                <p className="text-sm text-gray-500 mt-1">{selectedFolder.materials.length} 个培训资料</p>
              </div>
            </div>
          </div>

          {selectedFolder.materials.length === 0 ? (<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-10 h-10 text-gray-400"/>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">该文件夹是空的</h3>
            <p className="text-gray-500 mb-6">上传培训资料到这个文件夹，方便承包商学习</p>
            {canManage && (<button onClick={() => {
              setUploadForm({ name: '', description: '', materials: [], type: 'document', folderId: 0 })
              setShowUploadModal(true)
            }} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              上传资料
            </button>)}
          </div>) : (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedFolder.materials.map(item => (<div key={item.id} onClick={() => window.open(`${window.location.origin}?page=trainingMaterialDetail&id=${item.id}&folderId=${selectedFolder.id}&role=${role}`, '_blank')} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 ${item.type === 'document' ? 'bg-red-100' : item.type === 'image' ? 'bg-blue-100' : 'bg-green-100'} rounded-lg flex items-center justify-center`}>
                      {item.type === 'document' && <FileText className="w-6 h-6 text-red-600"/>}
                      {item.type === 'image' && <ImageIcon className="w-6 h-6 text-blue-600"/>}
                      {item.type === 'video' && <Video className="w-6 h-6 text-green-600"/>}
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm">{selectedFolder.name}/{item.name}</h3>
                  </div>
                  {canManage && (<button onClick={(e) => { e.stopPropagation(); deleteMaterial(item.id) }} className="text-gray-400 hover:text-red-600 transition-colors">
                    <Trash2 className="w-5 h-5"/>
                  </button>)}
                </div>
                {item.description && (<p className="text-sm text-gray-500 mb-4 line-clamp-2">{item.description}</p>)}
                <div className="flex items-center justify-between text-sm text-gray-400">
                  <span>{item.uploadTime.split(' ')[0]}</span>
                  <div className="flex items-center gap-4">
                    <button onClick={(e) => { e.stopPropagation(); setCurrentMaterialStats({ views: item.views || [], downloads: [] }); setShowViewModal(true) }} className="flex items-center gap-1 text-gray-400 hover:text-blue-600 transition-colors">
                      <Eye className="w-4 h-4"/> {item.viewCount}
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); setCurrentMaterialStats({ views: [], downloads: item.downloads || [] }); setShowDownloadModal(true) }} className="flex items-center gap-1 text-gray-400 hover:text-blue-600 transition-colors">
                      <Download className="w-4 h-4"/> {item.downloadCount}
                    </button>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); alert(`正在下载: ${item.name}`) }} className="mt-4 w-full px-4 py-2.5 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2">
                  <Download className="w-4 h-4"/> 下载
                </button>
              </div>
            </div>))}
          </div>)}
        </div>

        {showUploadModal && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[500px] max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-6">上传材料</h3>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">选择文件夹 <span className="text-red-500">*</span></label>
                <select value={uploadForm.folderId || ''} onChange={(e) => setUploadForm(prev => ({ ...prev, folderId: Number(e.target.value) }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="">请选择文件夹</option>
                  {folders.map(folder => (<option key={folder.id} value={folder.id}>{folder.name}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">资料名称 <span className="text-red-500">*</span></label>
                <input type="text" value={uploadForm.name} onChange={(e) => setUploadForm(prev => ({ ...prev, name: e.target.value }))} placeholder="请输入资料名称" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">资料简介</label>
                <textarea value={uploadForm.description} onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))} placeholder="请输入资料简介" rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">附件资料 <span className="text-red-500">*</span></label>
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                  <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3"/>
                  <p className="text-sm text-gray-500">点击或拖拽上传文件</p>
                  <input type="file" multiple className="hidden" onChange={(e) => {
                    const files = e.target.files
                    if (files) {
                      const newFiles = Array.from(files)
                      setUploadForm(prev => ({ ...prev, materials: [...prev.materials, ...newFiles] }))
                    }
                  }}/>
                </div>
                {uploadForm.materials.length > 0 && (<div className="mt-2">
                  <p className="text-sm text-green-600 mb-2">已选择 {uploadForm.materials.length} 个文件:</p>
                  <div className="space-y-1">
                    {uploadForm.materials.map((file, index) => (<div key={index} className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 rounded px-3 py-2">
                      <span>{file.name}</span>
                      <button onClick={() => setUploadForm(prev => ({ ...prev, materials: prev.materials.filter((_, i) => i !== index) }))} className="text-red-500 hover:text-red-700">
                        <X className="w-4 h-4"/>
                      </button>
                    </div>))}
                  </div>
                </div>)}
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button onClick={() => setShowUploadModal(false)} className="px-5 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                取消
              </button>
              <button onClick={handleUpload} disabled={!uploadForm.name.trim() || !uploadForm.folderId} className="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                上传
              </button>
            </div>
          </div>
        </div>)}
      </div>)
    }

    const enterpriseStats = [
      { companyName: '惠州设备安装公司', viewCount: 268, downloadCount: 89 },
      { companyName: '深圳技术改造公司', viewCount: 245, downloadCount: 76 },
      { companyName: '广州建筑工程公司', viewCount: 198, downloadCount: 65 },
      { companyName: '佛山钢结构公司', viewCount: 156, downloadCount: 45 },
      { companyName: '东莞机电安装公司', viewCount: 123, downloadCount: 38 },
    ]

    const materialStats = [
      { name: '安全生产基础知识培训手册', folder: '安全培训', viewCount: 156 },
      { name: '消防安全培训视频', folder: '安全培训', viewCount: 234 },
      { name: '施工现场安全作业指南', folder: '操作规程', viewCount: 189 },
      { name: '安全防护装备使用图解', folder: '安全培训', viewCount: 312 },
      { name: '高处作业安全培训视频', folder: '安全培训', viewCount: 167 },
    ]

    const [searchFolderName, setSearchFolderName] = useState('')
    
    const filteredFolders = folders.filter(folder => 
      folder.name.toLowerCase().includes(searchFolderName.toLowerCase())
    )

    return (<div className="min-h-[calc(100vh-200px)] bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="w-full">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">培训资料库</h1>
            <p className="text-gray-500 mt-1">管理和浏览培训材料文件夹</p>
          </div>
          <div className="flex items-center gap-3">
            {canManage && (<button onClick={() => setShowCreateFolderModal(true)} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors shadow-sm">
              <Plus className="w-5 h-5"/> 创建文件夹
            </button>)}
            {canManage && (<button onClick={() => {
              setUploadForm({ name: '', description: '', materials: [], type: 'document', folderId: 0 })
              setShowUploadModal(true)
            }} className="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 transition-colors shadow-sm">
              <Upload className="w-5 h-5"/> 上传资料
            </button>)}
          </div>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
            <input 
              type="text" 
              value={searchFolderName}
              onChange={(e) => setSearchFolderName(e.target.value)}
              placeholder="按名称筛选文件夹..." 
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex gap-8">
          <div className="flex-1">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {filteredFolders.map(folder => (<div key={folder.id} onClick={() => window.open(`${window.location.origin}/?page=trainingFolderDetail&folderId=${folder.id}&role=${currentRole}`, '_blank')} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group">
                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-14 h-14 ${folder.color} rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                      <FolderOpen className="w-7 h-7 text-white"/>
                    </div>
                    {canManage && (<div className="relative opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => { e.stopPropagation(); setActiveFolderMenu(folder.id) }} className="text-gray-400 hover:text-gray-600">
                        <MoreVertical className="w-5 h-5"/>
                      </button>
                      {activeFolderMenu === folder.id && (<div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50 min-w-[120px]">
                        <button onClick={(e) => { e.stopPropagation(); setEditFolderId(folder.id); setEditFolderName(folder.name); setShowEditFolderModal(true); setActiveFolderMenu(null) }} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                          <Pencil className="w-4 h-4"/> 编辑
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); deleteFolder(folder.id); setActiveFolderMenu(null) }} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                          <Trash2 className="w-4 h-4"/> 删除
                        </button>
                      </div>)}
                    </div>)}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{folder.name}</h3>
                  <p className="text-sm text-gray-500">{folder.materials.length} 个资料</p>
                </div>
                <div className="px-5 py-3 border-t border-gray-100">
                  <button onClick={(e) => { e.stopPropagation(); alert(`正在下载文件夹: ${folder.name}`) }} className="w-full py-2 text-sm text-gray-600 hover:text-gray-800 flex items-center justify-center gap-1 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                    <Download className="w-4 h-4"/> 下载全部
                  </button>
                </div>
              </div>))}
            </div>

            {folders.length === 0 && (<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <FolderOpen className="w-10 h-10 text-blue-500"/>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">还没有文件夹</h3>
              <p className="text-gray-500 mb-6">创建文件夹来组织你的培训资料</p>
              <button onClick={() => setShowCreateFolderModal(true)} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                创建文件夹
              </button>
            </div>)}
          </div>

          {canManage && (<div className="w-72 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-700">企业排名</h3>
              </div>
              <div className="p-3">
                <div className="flex gap-2 mb-3">
                  <button className="flex-1 px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded">查看</button>
                  <button className="flex-1 px-3 py-1.5 text-xs font-semibold bg-gray-200 text-gray-600 rounded">下载</button>
                </div>
                <div className="flex gap-3 mb-4">
                  <button className="text-xs font-bold text-gray-900">最多</button>
                  <button className="text-xs text-gray-500">最少</button>
                </div>
                <div className="space-y-2">
                  {enterpriseStats.map((item, index) => (<div key={index} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                        index === 0 ? 'bg-yellow-400 text-white' :
                        index === 1 ? 'bg-gray-300 text-gray-700' :
                        index === 2 ? 'bg-orange-400 text-white' :
                        'bg-gray-100 text-gray-600'
                      }`}>{index + 1}</span>
                      <span className="truncate">{item.companyName}</span>
                    </span>
                    <span className="text-gray-500">{item.viewCount}次</span>
                  </div>))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-700">资料排名</h3>
              </div>
              <div className="p-3">
                <div className="flex gap-2 mb-3">
                  <button className="flex-1 px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded">查看</button>
                  <button className="flex-1 px-3 py-1.5 text-xs font-semibold bg-gray-200 text-gray-600 rounded">下载</button>
                </div>
                <div className="flex gap-3 mb-4">
                  <button className="text-xs font-bold text-gray-900">最多</button>
                  <button className="text-xs text-gray-500">最少</button>
                </div>
                <div className="space-y-2">
                  {materialStats.map((item, index) => (<div key={index} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                        index === 0 ? 'bg-yellow-400 text-white' :
                        index === 1 ? 'bg-gray-300 text-gray-700' :
                        index === 2 ? 'bg-orange-400 text-white' :
                        'bg-gray-100 text-gray-600'
                      }`}>{index + 1}</span>
                      <span className="truncate max-w-[140px]">{item.folder}/{item.name}</span>
                    </span>
                    <span className="text-gray-500">{item.viewCount}次</span>
                  </div>))}
                </div>
              </div>
            </div>
          </div>)}
        </div>
      </div>

      {showCreateFolderModal && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 w-96">
          <h3 className="text-lg font-bold text-gray-900 mb-6">创建文件夹</h3>
          <input type="text" value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} placeholder="请输入文件夹名称" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-6" autoFocus/>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowCreateFolderModal(false)} className="px-5 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              取消
            </button>
            <button onClick={createFolder} disabled={!newFolderName.trim()} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              确定
            </button>
          </div>
        </div>
      </div>)}

      {showEditFolderModal && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 w-96">
          <h3 className="text-lg font-bold text-gray-900 mb-6">编辑文件夹名称</h3>
          <input type="text" value={editFolderName} onChange={(e) => setEditFolderName(e.target.value)} placeholder="请输入文件夹名称" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-6" autoFocus/>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowEditFolderModal(false)} className="px-5 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              取消
            </button>
            <button onClick={() => {
              if (editFolderId && editFolderName.trim()) {
                setFolders(folders.map(f => f.id === editFolderId ? { ...f, name: editFolderName.trim() } : f))
              }
              setShowEditFolderModal(false)
            }} disabled={!editFolderName.trim()} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              确定
            </button>
          </div>
        </div>
      </div>)}

      {showUploadModal && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 w-[500px] max-h-[80vh] overflow-y-auto">
          <h3 className="text-lg font-bold text-gray-900 mb-6">上传材料</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">选择文件夹 <span className="text-red-500">*</span></label>
              <select value={uploadForm.folderId || ''} onChange={(e) => setUploadForm(prev => ({ ...prev, folderId: Number(e.target.value) }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option value="">请选择文件夹</option>
                {folders.map(folder => (<option key={folder.id} value={folder.id}>{folder.name}</option>))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">资料名称 <span className="text-red-500">*</span></label>
              <input type="text" value={uploadForm.name} onChange={(e) => setUploadForm(prev => ({ ...prev, name: e.target.value }))} placeholder="请输入资料名称" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">资料简介</label>
              <textarea value={uploadForm.description} onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))} placeholder="请输入资料简介" rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">附件资料 <span className="text-red-500">*</span></label>
              <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3"/>
                <p className="text-sm text-gray-500">点击或拖拽上传文件</p>
                <input type="file" multiple className="hidden" onChange={(e) => {
                  const files = e.target.files
                  if (files) {
                    const newFiles = Array.from(files)
                    setUploadForm(prev => ({ ...prev, materials: [...prev.materials, ...newFiles] }))
                  }
                }}/>
              </div>
              {uploadForm.materials.length > 0 && (<div className="mt-2">
                <p className="text-sm text-green-600 mb-2">已选择 {uploadForm.materials.length} 个文件:</p>
                <div className="space-y-1">
                  {uploadForm.materials.map((file, index) => (<div key={index} className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 rounded px-3 py-2">
                    <span>{file.name}</span>
                    <button onClick={() => setUploadForm(prev => ({ ...prev, materials: prev.materials.filter((_, i) => i !== index) }))} className="text-red-500 hover:text-red-700">
                      <X className="w-4 h-4"/>
                    </button>
                  </div>))}
                </div>
              </div>)}
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-8">
            <button onClick={() => setShowUploadModal(false)} className="px-5 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              取消
            </button>
            <button onClick={handleUpload} disabled={!uploadForm.name.trim() || !uploadForm.folderId || uploadForm.materials.length === 0} className="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              上传
            </button>
          </div>
        </div>
      </div>)}
    </div>)
  }

  const [filterScoreCycle, setFilterScoreCycle] = useState('')
  const [searchScoreContractor, setSearchScoreContractor] = useState('')
  const [filterScoreStatus, setFilterScoreStatus] = useState('')
  const [filterScoreRating, setFilterScoreRating] = useState('')
  const [scoreSortOrder, setScoreSortOrder] = useState<'asc' | 'desc'>('desc')

  const ContractorDetailPanel = () => {
    const contractor = selectedContractor || mockContracts[0]
    if (!contractor) return null

    return (
      <div className="space-y-6">
        {/* 顶部企业概览卡片 */}
        <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 shadow-sm flex-shrink-0">
              <Building className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-gray-900">{contractor.contractorName}</h2>
                <span className={`px-2 py-0.5 text-xs rounded border font-semibold ${
                  contractor.isMain === '总包' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100'
                }`}>
                  {contractor.isMain === '总包' ? '总包' : '分包'}
                </span>
                <span className="px-2 py-0.5 text-xs rounded bg-blue-50 text-blue-700 border border-blue-100 font-semibold">
                  {contractor.contractorType}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1.5 font-medium flex items-center gap-1">
                <span>统一社会信用代码:</span>
                <span className="font-mono text-gray-500 font-bold">{contractor.creditCode}</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveMenu('dashboard')}
            className="px-4 py-2 text-xs font-bold text-gray-600 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors flex items-center gap-1.5 focus:outline-none"
          >
            <ChevronLeft className="w-4 h-4" />
            返回工作台
          </button>
        </div>

        {/* 基本信息 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-900">备案基本信息</h3>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50/50 p-3.5 rounded-lg border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">承包商名称</span>
                <div className="text-sm font-bold text-gray-800">{contractor.contractorName}</div>
              </div>
              <div className="bg-gray-50/50 p-3.5 rounded-lg border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">统一社会信用代码</span>
                <div className="text-sm font-bold text-gray-800 font-mono">{contractor.creditCode}</div>
              </div>
              <div className="bg-gray-50/50 p-3.5 rounded-lg border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">承包商类型</span>
                <div className="text-sm font-bold text-blue-600">{contractor.contractorType}</div>
              </div>
              <div className="bg-gray-50/50 p-3.5 rounded-lg border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">所属角色</span>
                <div className="text-sm font-bold text-gray-800">
                  {contractor.isMain === '总包' ? '项目总承包商' : `分包商 (隶属: ${contractor.parentCompany})`}
                </div>
              </div>
              <div className="bg-gray-50/50 p-3.5 rounded-lg border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">所属备案企业</span>
                <div className="text-sm font-bold text-gray-800">{contractor.companyName}</div>
              </div>
              <div className="bg-gray-50/50 p-3.5 rounded-lg border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">备案有效期截至</span>
                <div className="text-sm font-bold text-orange-600 font-mono">{contractor.validUntil}</div>
              </div>
            </div>
          </div>
        </div>

        {/* 项目信息 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-900">报备项目清单</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50/60 border-b border-gray-100 text-[10px] font-bold text-gray-400 tracking-wider uppercase">
                <tr>
                  <th className="px-6 py-3.5 text-left">项目名称</th>
                  <th className="px-6 py-3.5 text-left">作业主要内容</th>
                  <th className="px-6 py-3.5 text-left">作业起止期限</th>
                  <th className="px-6 py-3.5 text-left">项目负责人</th>
                  <th className="px-6 py-3.5 text-left">安全负责人</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {contractor.projects.map((project, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{project.projectName}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 font-medium">{project.workContent}</td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-semibold text-gray-500 font-mono bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
                        {project.workPeriod}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-800 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                          {project.projectManager}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono mt-0.5 pl-2.5">{project.projectManagerPhone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-800 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-orange-400 rounded-full"></span>
                          {project.safetyManager}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono mt-0.5 pl-2.5">{project.safetyManagerPhone}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 附件资料 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-900">附件资质文件</h3>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {contractor.attachments.map((file, idx) => (
                <div key={idx} className="flex items-center gap-3.5 p-4 bg-gray-50/50 hover:bg-gray-50 border border-gray-100 hover:border-blue-200 rounded-xl transition-all shadow-sm hover:shadow">
                  <div className={`w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    file.type === 'pdf' ? 'bg-red-50 text-red-600 border border-red-100' :
                    file.type === 'image' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                    'bg-green-50 text-green-600 border border-green-100'
                  }`}>
                    {file.type === 'pdf' ? <FileText className="w-5.5 h-5.5" /> :
                     file.type === 'image' ? <ImageIcon className="w-5.5 h-5.5" /> :
                     <FolderOpen className="w-5.5 h-5.5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-gray-800 truncate">{file.name}</div>
                    <div className="text-[10px] text-gray-400 font-semibold mt-0.5 uppercase">{file.type} 文档</div>
                  </div>
                  <button className="px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 hover:bg-blue-100 rounded-lg flex items-center gap-1 shadow-sm transition-colors focus:outline-none">
                    <Download className="w-3.5 h-3.5" />
                    下载
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }


  const ParkContractorDetailPanel = () => {
    const urlParams = new URLSearchParams(window.location.search)
    const contractorId = parseInt(urlParams.get('id') || '1')
    const selectedCompany = urlParams.get('company') || ''
    const contractor = mockContracts.find(c => c.id === contractorId) || mockContracts[0]
    
    if (!contractor) return null

    const displayCompany = selectedCompany || (contractor.companyNames || [contractor.companyName])[0]

    return (
      <div className="space-y-6">
        {/* 顶部企业概览卡片 */}
        <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 shadow-sm flex-shrink-0">
              <Building className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-gray-900">{contractor.contractorName}</h2>
                <span className={`px-2 py-0.5 text-xs rounded border font-semibold ${
                  contractor.isMain === '总包' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100'
                }`}>
                  {contractor.isMain === '总包' ? '总包' : '分包'}
                </span>
                <span className="px-2 py-0.5 text-xs rounded bg-blue-50 text-blue-700 border border-blue-100 font-semibold">
                  {contractor.contractorType}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1.5 font-medium flex items-center gap-1">
                <span>统一社会信用代码:</span>
                <span className="font-mono text-gray-500 font-bold">{contractor.creditCode}</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => window.close()}
            className="px-4 py-2 text-xs font-bold text-gray-600 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors flex items-center gap-1.5 focus:outline-none"
          >
            <ChevronLeft className="w-4 h-4" />
            关闭页面
          </button>
        </div>

        {/* 基本信息 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-900">备案基本信息</h3>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50/50 p-3.5 rounded-lg border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">承包商名称</span>
                <div className="text-sm font-bold text-gray-800">{contractor.contractorName}</div>
              </div>
              <div className="bg-gray-50/50 p-3.5 rounded-lg border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">统一社会信用代码</span>
                <div className="text-sm font-bold text-gray-800 font-mono">{contractor.creditCode}</div>
              </div>
              <div className="bg-gray-50/50 p-3.5 rounded-lg border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">承包商类型</span>
                <div className="text-sm font-bold text-blue-600">{contractor.contractorType}</div>
              </div>
              <div className="bg-gray-50/50 p-3.5 rounded-lg border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">所属角色</span>
                <div className="text-sm font-bold text-gray-800">
                  {contractor.isMain === '总包' ? '项目总承包商' : `分包商 (隶属: ${contractor.parentCompany})`}
                </div>
              </div>
              <div className="bg-gray-50/50 p-3.5 rounded-lg border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">服务企业</span>
                <div className="text-sm font-bold text-green-600">{displayCompany}</div>
              </div>
              <div className="bg-gray-50/50 p-3.5 rounded-lg border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">备案有效期截至</span>
                <div className="text-sm font-bold text-orange-600 font-mono">{contractor.validUntil}</div>
              </div>
            </div>
          </div>
        </div>

        {/* 项目信息 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-900">报备项目清单</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50/60 border-b border-gray-100 text-[10px] font-bold text-gray-400 tracking-wider uppercase">
                <tr>
                  <th className="px-6 py-3.5 text-left">项目名称</th>
                  <th className="px-6 py-3.5 text-left">作业主要内容</th>
                  <th className="px-6 py-3.5 text-left">作业起止期限</th>
                  <th className="px-6 py-3.5 text-left">项目负责人</th>
                  <th className="px-6 py-3.5 text-left">安全负责人</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {contractor.projects.map((project, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{project.projectName}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 font-medium">{project.workContent}</td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-semibold text-gray-500 font-mono bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
                        {project.workPeriod}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-800 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                          {project.projectManager}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono mt-0.5 pl-2.5">{project.projectManagerPhone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-800 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-orange-400 rounded-full"></span>
                          {project.safetyManager}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono mt-0.5 pl-2.5">{project.safetyManagerPhone}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 附件资料 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-900">附件资质文件</h3>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {contractor.attachments.map((file, idx) => (
                <div key={idx} className="flex items-center gap-3.5 p-4 bg-gray-50/50 hover:bg-gray-50 border border-gray-100 hover:border-blue-200 rounded-xl transition-all shadow-sm hover:shadow">
                  <div className={`w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    file.type === 'pdf' ? 'bg-red-50 text-red-600 border border-red-100' :
                    file.type === 'image' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                    'bg-green-50 text-green-600 border border-green-100'
                  }`}>
                    {file.type === 'pdf' ? <FileText className="w-5.5 h-5.5" /> :
                     file.type === 'image' ? <ImageIcon className="w-5.5 h-5.5" /> :
                     <FolderOpen className="w-5.5 h-5.5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-gray-800 truncate">{file.name}</div>
                    <div className="text-[10px] text-gray-400 font-semibold mt-0.5 uppercase">{file.type} 文档</div>
                  </div>
                  <button className="px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 hover:bg-blue-100 rounded-lg flex items-center gap-1 shadow-sm transition-colors focus:outline-none">
                    <Download className="w-3.5 h-3.5" />
                    下载
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const DashboardPanel = () => {
    const [contractorPage, setContractorPage] = useState(1)
    const [contractorPageSize, setContractorPageSize] = useState(10)
    const [expiringTab, setExpiringTab] = useState<'contractor' | 'project'>('contractor')
    const [showFullRanking, setShowFullRanking] = useState(false)
    const [filterContractorType, setFilterContractorType] = useState<string>('')
    const [filterContractorName, setFilterContractorName] = useState<string>('')
    const [filterContractorRole, setFilterContractorRole] = useState<string>('')
    const [filterOnlyValid, setFilterOnlyValid] = useState<boolean>(false)
    const [dashboardView, setDashboardView] = useState<'company' | 'contractor'>('company')
    const [filterRating, setFilterRating] = useState<string>('')
    const [sortField, setSortField] = useState<'projects' | 'validUntil' | 'score'>('score')
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
    const [notifications, setNotifications] = useState([
      {
        id: 1,
        type: 'reject',
        title: '驳回提醒',
        contractorName: '东莞市建筑工程公司',
        projectName: '中海壳牌综合配电房改造项目',
        message: '备案申请因「特种作业操作证已过期」被能源局驳回，请及时修改并重新提交。',
        time: '09:30',
        unread: true
      },
      {
        id: 2,
        type: 'progress',
        title: '备案中',
        contractorName: '深圳市建工集团',
        projectName: '中海壳牌工艺管网检修项目',
        message: '备案申请已通过应急局/环保局初审，当前正在由公安局进行审查。',
        time: '昨天',
        unread: true
      },
      {
        id: 3,
        type: 'approve',
        title: '备案通过',
        contractorName: '大亚湾运输公司',
        projectName: '中海壳牌危化品运输项目',
        message: '报备的危化品运输项目已被能源局终审通过，备案现已正式生效！',
        time: '06-10',
        unread: false
      }
    ])

    const handleMarkAllRead = () => {
      setNotifications(notifications.map(n => ({ ...n, unread: false })))
    }

    const getApprovalStage = (contractor: Contractor) => {
      const approvalFlow = contractor.approvalFlow || []
      const energyBureauStep = approvalFlow.find(s => s.unit === '能源局')
      const policeStep = approvalFlow.find(s => s.unit === '公安局')
      
      if (!energyBureauStep?.result) return 'pending'
      if (!policeStep?.result) return 'reviewed'
      if (energyBureauStep.result === 'approved' && policeStep.result === 'approved') return 'passed'
      return 'reviewed'
    }

    const getServiceItems = () => {
      switch (currentRole) {
        case 'enterprise':
          return [
            { key: 'apply', name: '承包商入园报备申请', description: '提交承包商入园备案申请', icon: 'FileText' },
            { key: 'training', name: '培训资料库', description: '学习园区安全培训材料', icon: 'BookOpen' },
            { key: 'score', name: '承包商考核打分', description: '对承包商进行考核评分', icon: 'ClipboardList' },
          ]
        case 'police':
          return [
            { key: 'policeApprovalList', name: '承包商入园报备核验', description: '核验承包商入园备案申请', icon: 'FileCheck' },
            { key: 'score', name: '承包商考核打分', description: '对承包商进行考核评分', icon: 'ClipboardList' },
          ]
        case 'government':
          return [
            { key: 'score', name: '承包商考核打分', description: '对承包商进行考核评分', icon: 'ClipboardList' },
          ]
        case 'admin':
          return [
            { key: 'adminApprovalList', name: '承包商入园报备核验', description: '核验承包商入园备案申请', icon: 'FileCheck' },
            { key: 'training', name: '培训资料库', description: '上传和管理园区安全培训材料', icon: 'BookOpen' },
            { key: 'score', name: '承包商评分定级', description: '对承包商进行评分定级', icon: 'ClipboardList' },
          ]
        default:
          return []
      }
    }

    const serviceItems = getServiceItems()

    const getContractorList = () => {
      const approvedContracts = mockContracts.filter(c => c.status === 'approved')
      if (currentRole === 'enterprise') {
        return approvedContracts.filter(c => c.companyName === '中海壳牌')
      }
      return approvedContracts
    }

    const getContractorRating = (name: string): 'green' | 'yellow' | 'red' => {
      if (name === '深圳技术改造公司' || name === '佛山钢结构公司') return 'yellow'
      if (name === '揭阳运输公司' && currentRole !== 'enterprise') return 'red'
      return 'green'
    }

    const getRatingCount = (rating: 'green' | 'yellow' | 'red') => {
      if (currentRole === 'enterprise') {
        if (rating === 'green') return 2
        if (rating === 'yellow') return 2
        return 0
      } else {
        if (rating === 'green') return 10
        if (rating === 'yellow') return 2
        return 1
      }
    }

    const getContractorScore = (name: string): number => {
      const records = mockScoreRecords.filter(r => r.contractorName === name)
      if (records.length > 0) {
        const scoredRecords = records.filter(r => r.score !== null)
        if (scoredRecords.length > 0) {
          return scoredRecords[scoredRecords.length - 1].score as number
        }
      }
      const rating = getContractorRating(name)
      if (rating === 'yellow') return 78
      if (rating === 'red') return 62
      if (name === '大亚湾运输公司') return 95
      if (name === '惠阳设备检修公司') return 94
      if (name === '博罗机械租赁公司') return 96
      if (name === '东莞建筑工程公司') return 92
      if (name === '中山监理公司') return 91
      if (name === '揭阳运输公司') return 58
      if (name === '梅州监理服务公司') return 90
      if (name === '潮州设备公司') return 93
      if (name === '阳江钢结构公司') return 89
      if (name === '河源运营维护公司') return 95
      return 90
    }

    const getSortedList = (list: Contractor[]) => {
      return [...list].sort((a, b) => {
        let valA: any
        let valB: any

        if (sortField === 'projects') {
          valA = a.projects.length
          valB = b.projects.length
        } else if (sortField === 'validUntil') {
          valA = a.validUntil || ''
          valB = b.validUntil || ''
        } else if (sortField === 'score') {
          valA = getContractorScore(a.contractorName)
          valB = getContractorScore(b.contractorName)
        }

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1
        return 0
      })
    }

    const SortableHeader = ({ label, field, align = 'center' }: { label: string; field: 'projects' | 'validUntil' | 'score'; align?: 'left' | 'center' | 'right' }) => {
      const isSorted = sortField === field
      return (
        <div 
          onClick={() => {
            if (isSorted) {
              setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
            } else {
              setSortField(field)
              setSortOrder('desc')
            }
          }}
          className={`flex items-center gap-1 cursor-pointer select-none hover:text-gray-700 transition-colors ${
            align === 'center' ? 'justify-center mx-auto' :
            align === 'right' ? 'justify-end ml-auto' : 'justify-start mr-auto'
          }`}
        >
          <span>{label}</span>
          <ArrowUpDown className={`w-3 h-3 ${isSorted ? 'text-blue-600' : 'text-gray-300'}`} />
        </div>
      )
    }

    const filteredContractorList = getSortedList(
      getContractorList().filter(c => {
        if (filterContractorType && c.contractorType !== filterContractorType) return false
        if (filterContractorName) {
          const companyNames = c.companyNames || [c.companyName]
          const matchesCompany = companyNames.some(company => company.includes(filterContractorName))
          const matchesContractor = c.contractorName.includes(filterContractorName)
          if (!matchesCompany && !matchesContractor) return false
        }
        if (filterContractorRole && c.isMain !== filterContractorRole) return false
        if (filterOnlyValid) {
          if (!c.validUntil) return false
          if (new Date(c.validUntil) <= new Date()) return false
        }
        if (filterRating && getContractorRating(c.contractorName) !== filterRating) return false
        return true
      })
    )

    const contractorList = getContractorList()

    const getApprovedContractsByRole = () => {
      const approved = mockContracts.filter(c => c.status === 'approved')
      if (currentRole === 'enterprise') {
        return approved.filter(c => c.companyName === '中海壳牌')
      }
      return approved
    }

    const roleApprovedList = getApprovedContractsByRole()
    const totalCount = roleApprovedList.length
    const mainCount = roleApprovedList.filter(c => c.isMain === '总包').length
    const subCount = roleApprovedList.filter(c => c.isMain === '分包').length

    const stats = {
      totalContracts: mockContracts.filter(c => c.status === 'approved').length,
      pendingCount: mockContracts.filter(c => c.status === 'pending').length,
      approvedCount: mockContracts.filter(c => c.status === 'approved').length,
      rejectedCount: mockContracts.filter(c => c.status === 'rejected').length,
    }

    const getTypeBadgeClass = (type: string) => {
      switch (type) {
        case '施工作业': return 'bg-cyan-50 text-cyan-600 border border-cyan-100 px-2 py-0.5 rounded text-xs font-medium'
        case '设备安装': return 'bg-blue-50 text-blue-600 border border-blue-100 px-2 py-0.5 rounded text-xs font-medium'
        case '技术改造': return 'bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded text-xs font-medium'
        case '运营维护': return 'bg-sky-50 text-sky-600 border border-sky-100 px-2 py-0.5 rounded text-xs font-medium'
        default: return 'bg-gray-50 text-gray-600 border border-gray-100 px-2 py-0.5 rounded text-xs font-medium'
      }
    }

    const getDaysLeft = (name: string) => {
      switch (name) {
        case '惠州设备安装公司': return 10
        case '深圳技术改造公司': return 29
        case '佛山钢结构公司': return 29
        case '河源运营维护公司': return 20
        default: return 15
      }
    }

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧区域 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 服务事项 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-6 pt-5 pb-2">
                <h3 className="text-base font-bold text-gray-900">服务事项</h3>
              </div>
              <div className="px-6 pb-4 pt-2">
                <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 flex items-start gap-3 cursor-pointer hover:bg-amber-100/50 transition-colors" onClick={() => setActiveMenu('score')}>
                  <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="text-white">
                      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
                      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-amber-800">2026年上半年的承包商考核已开始</p>
                    <p className="text-xs text-amber-700 mt-1">您有6家承包商尚未打分，请于2026.07.31之前完成打分</p>
                  </div>
                  <div className="flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="text-amber-600">
                      <path d="m9 18 6-6-6-6"/>
                    </svg>
                  </div>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {serviceItems.map(item => (
                    <button
                      key={item.key}
                      onClick={() => setActiveMenu(item.key)}
                      className="bg-white border border-gray-100 p-5 rounded-xl flex items-center gap-4 hover:shadow-md hover:border-blue-300 transition-all group text-left"
                    >
                      <div className="w-12 h-12 bg-blue-50/70 rounded-xl flex items-center justify-center group-hover:bg-blue-100/80 transition-colors flex-shrink-0">
                        {item.icon === 'FileText' && <FileText className="w-6 h-6 text-blue-600" />}
                        {item.icon === 'BookOpen' && <BookOpen className="w-6 h-6 text-blue-600" />}
                        {item.icon === 'ClipboardList' && <ClipboardList className="w-6 h-6 text-blue-600" />}
                        {item.icon === 'FileCheck' && <FileCheck className="w-6 h-6 text-blue-600" />}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-gray-900 leading-snug">{item.name}</div>
                        <div className="text-xs text-gray-400 mt-1 leading-normal">{item.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 牌照统计卡片 */}
            <div className="grid grid-cols-3 gap-4">
              {/* 绿牌承包商 */}
              <button
                onClick={() => setFilterRating(filterRating === 'green' ? '' : 'green')}
                className={`bg-[#f6ffed] border border-[#b7eb8f] rounded-xl p-4 flex items-center justify-between shadow-sm transition-all h-20 text-left ${
                  filterRating === 'green'
                    ? 'ring-2 ring-[#52c41a] ring-offset-2 scale-[1.02]'
                    : 'hover:shadow-md hover:scale-[1.01]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-[#52c41a] bg-white border border-[#b7eb8f]">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-[#389e0d] font-bold">绿牌承包商</div>
                    <div className="text-[10px] text-[#52c41a]/80 mt-0.5 font-medium">符合安全生产标准</div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-extrabold text-[#1d4d00] tracking-tight">{getRatingCount('green')}</span>
                  <span className="text-xs text-[#52c41a] ml-0.5 font-semibold">家</span>
                </div>
              </button>

              {/* 黄牌承包商 */}
              <button
                onClick={() => setFilterRating(filterRating === 'yellow' ? '' : 'yellow')}
                className={`bg-[#fffbe6] border border-[#ffe58f] rounded-xl p-4 flex items-center justify-between shadow-sm transition-all h-20 text-left ${
                  filterRating === 'yellow'
                    ? 'ring-2 ring-[#faad14] ring-offset-2 scale-[1.02]'
                    : 'hover:shadow-md hover:scale-[1.01]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-[#faad14] bg-white border border-[#ffe58f]">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-[#d48806] font-bold">黄牌承包商</div>
                    <div className="text-[10px] text-[#faad14]/80 mt-0.5 font-medium">存在安全管理隐患</div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-extrabold text-[#d48806] tracking-tight">{getRatingCount('yellow')}</span>
                  <span className="text-xs text-[#faad14] ml-0.5 font-semibold">家</span>
                </div>
              </button>

              {/* 红牌承包商 */}
              <button
                onClick={() => setFilterRating(filterRating === 'red' ? '' : 'red')}
                className={`bg-[#fff1f0] border border-[#ffa39e] rounded-xl p-4 flex items-center justify-between shadow-sm transition-all h-20 text-left ${
                  filterRating === 'red'
                    ? 'ring-2 ring-[#ff4d4f] ring-offset-2 scale-[1.02]'
                    : 'hover:shadow-md hover:scale-[1.01]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-[#ff4d4f] bg-white border border-[#ffa39e]">
                    <XCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-[#cf1322] font-bold">红牌承包商</div>
                    <div className="text-[10px] text-[#ff4d4f]/80 mt-0.5 font-medium">严重违规停工整顿</div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-extrabold text-[#cf1322] tracking-tight">{getRatingCount('red')}</span>
                  <span className="text-xs text-[#ff4d4f] ml-0.5 font-semibold">家</span>
                </div>
              </button>
            </div>

            {/* 承包商列表 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                {currentRole !== 'enterprise' && (
                  <div className="flex items-center gap-6">
                    <button 
                      onClick={() => setDashboardView('company')}
                      className={`text-base font-bold transition-colors ${dashboardView === 'company' ? 'text-gray-900 border-b-2 border-blue-600 pb-1' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      园区企业
                    </button>
                    <button 
                      onClick={() => setDashboardView('contractor')}
                      className={`text-base font-bold transition-colors ${dashboardView === 'contractor' ? 'text-gray-900 border-b-2 border-blue-600 pb-1' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      园区承包商
                    </button>
                  </div>
                )}
                {currentRole === 'enterprise' && (
                  <h3 className="text-base font-bold text-gray-900">承包商列表</h3>
                )}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setFilterOnlyValid(!filterOnlyValid)}
                    className={`px-3 py-1.5 text-xs rounded-lg transition-colors font-medium flex items-center gap-1 ${
                      filterOnlyValid
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <CheckCircle className="w-3.5 h-3.5"/>
                    仅查看有效备案
                  </button>
                  <div className="relative">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="搜索企业/承包商名称"
                      value={filterContractorName}
                      onChange={(e) => setFilterContractorName(e.target.value)}
                      className="pl-9 pr-4 py-1.5 border border-gray-200 rounded-lg text-xs w-56 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    onClick={() => {
                      setFilterContractorName('')
                      setFilterContractorType('')
                      setFilterContractorRole('')
                      setFilterOnlyValid(false)
                      setFilterRating('')
                    }}
                    className="px-3 py-1.5 text-xs text-gray-600 hover:text-gray-900 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors bg-white font-medium"
                  >
                    重置
                  </button>
                </div>
              </div>

              {/* 承包商角色/类型筛选 */}
              <div className="px-6 py-3.5 bg-gray-50/30 border-b border-gray-100 space-y-3">
                {/* 角色选择 */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-gray-400 mr-2">角色：</span>
                  <button
                    onClick={() => setFilterContractorRole('')}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      filterContractorRole === ''
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    全部 ({totalCount})
                  </button>
                  <button
                    onClick={() => setFilterContractorRole('总包')}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      filterContractorRole === '总包'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    总包 ({mainCount})
                  </button>
                  <button
                    onClick={() => setFilterContractorRole('分包')}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      filterContractorRole === '分包'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    分包 ({subCount})
                  </button>
                </div>

                {/* 类型选择 */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-gray-400 mr-2">类型：</span>
                  <button
                    onClick={() => setFilterContractorType('')}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      filterContractorType === ''
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    全部 ({contractorList.length})
                  </button>
                  {['施工作业', '设备安装', '技术改造', '机械租赁', '交通运输', '运营维护'].map(type => {
                    const count = contractorList.filter(c => c.contractorType === type).length
                    const isActive = filterContractorType === type
                    return (
                      <button
                        key={type}
                        onClick={() => setFilterContractorType(isActive ? '' : type)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {type} ({count})
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 牌照筛选提示 */}
              {filterRating && (
                <div className={`px-6 py-2 flex items-center justify-between border-b text-xs font-medium ${
                  filterRating === 'green' ? 'bg-[#f6ffed] border-[#b7eb8f] text-[#389e0d]' :
                  filterRating === 'yellow' ? 'bg-[#fffbe6] border-[#ffe58f] text-[#d48806]' :
                  'bg-[#fff1f0] border-[#ffa39e] text-[#cf1322]'
                }`}>
                  <span className="flex items-center gap-1.5">
                    {filterRating === 'green' && <CheckCircle className="w-3.5 h-3.5" />}
                    {filterRating === 'yellow' && <AlertCircle className="w-3.5 h-3.5 text-[#faad14]" />}
                    {filterRating === 'red' && <XCircle className="w-3.5 h-3.5 text-[#ff4d4f]" />}
                    当前仅显示【{filterRating === 'green' ? '绿牌' : filterRating === 'yellow' ? '黄牌' : '红牌'}】承包商
                  </span>
                  <button 
                    onClick={() => setFilterRating('')}
                    className="hover:opacity-80 font-bold px-1.5 py-0.5 rounded border border-current"
                  >
                    清除筛选
                  </button>
                </div>
              )}
              
              <div className="overflow-x-auto">
                {currentRole === 'enterprise' && (
                  <div className="min-w-full">
                    {/* 表头 */}
                    <div className="flex bg-gray-50/70 border-b border-gray-100">
                      <div className="flex-1 px-4 py-3 text-xs font-semibold text-gray-400">承包商名称</div>
                      <div className="flex-1 px-4 py-3 text-xs font-semibold text-gray-400">统一社会信用代码</div>
                      <div className="w-28 px-4 py-3 text-xs font-semibold text-gray-400 text-center">类型</div>
                      <div className="w-24 px-4 py-3 text-xs font-semibold text-gray-400 flex justify-center">
                        <SortableHeader label="项目个数" field="projects" />
                      </div>
                      <div className="w-36 px-4 py-3 text-xs font-semibold text-gray-400 flex justify-start">
                        <SortableHeader label="备案到期时间" field="validUntil" align="left" />
                      </div>
                      <div className="w-24 px-4 py-3 text-xs font-semibold text-gray-400 flex justify-center">
                        <SortableHeader label="分数" field="score" />
                      </div>
                      <div className="w-20 px-4 py-3 text-xs font-semibold text-gray-400 text-center">操作</div>
                    </div>
                    {/* 表体 */}
                    <div className="divide-y divide-gray-100 bg-white max-h-[360px] overflow-y-auto">
                      {(() => {
                        if (filterContractorRole === '分包') {
                          const subContractors = filteredContractorList.filter(c => c.isMain === '分包')
                          const totalPages = Math.ceil(subContractors.length / contractorPageSize)
                          const paginatedSubContractors = subContractors.slice((contractorPage - 1) * contractorPageSize, contractorPage * contractorPageSize)
                          
                          return (
                            <>
                              {paginatedSubContractors.map(sub => (
                                <div key={sub.id} className="flex items-center py-3.5 hover:bg-gray-50/50 transition-colors border-b border-gray-100 bg-white">
                                  <div className="flex-1 px-4 font-semibold text-gray-900 text-sm flex items-center gap-2">
                                    <span className="px-1.5 py-0.5 bg-purple-50 text-purple-600 rounded-sm text-xs font-medium">分包</span>
                                    {sub.contractorName}
                                  </div>
                                  <div className="flex-1 px-4 text-xs text-gray-500 font-mono">{sub.creditCode}</div>
                                  <div className="w-28 px-4 flex justify-center">
                                    <span className={getTypeBadgeClass(sub.contractorType)}>{sub.contractorType}</span>
                                  </div>
                                  <div className="w-24 px-4 text-center text-sm font-semibold text-gray-800">{sub.projects.length}</div>
                                  <div className="w-36 px-4 text-xs text-gray-500 font-medium">{sub.validUntil}</div>
                                  <div className="w-24 px-4 text-center text-sm font-bold flex justify-center items-center">
                                    <span className={
                                      getContractorRating(sub.contractorName) === 'green' ? 'text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-100' :
                                      getContractorRating(sub.contractorName) === 'yellow' ? 'text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded border border-yellow-100' :
                                      'text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100'
                                    }>{getContractorScore(sub.contractorName)}</span>
                                  </div>
                                  <div className="w-20 px-4 flex justify-center">
                                    <button className="text-xs text-blue-600 hover:text-blue-800 font-semibold" onClick={() => setActiveMenu('contractorDetail')}>详情</button>
                                  </div>
                                </div>
                              ))}
                              {/* 分包分页 */}
                              <div className="flex items-center justify-between px-4 py-3 bg-gray-50/50 border-t border-gray-100">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-gray-500">每页显示</span>
                                  <select 
                                    value={contractorPageSize} 
                                    onChange={(e) => { 
                                      setContractorPageSize(Number(e.target.value)); 
                                      setContractorPage(1);
                                    }} 
                                    className="px-2 py-1 border border-gray-200 rounded text-xs bg-white"
                                  >
                                    <option value={10}>10</option>
                                    <option value={50}>50</option>
                                  </select>
                                  <span className="text-xs text-gray-500">条</span>
                                  <span className="text-xs text-gray-500">|</span>
                                  <span className="text-xs text-gray-500">共 {subContractors.length} 条</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <button 
                                    onClick={() => setContractorPage(p => Math.max(1, p - 1))} 
                                    disabled={contractorPage === 1} 
                                    className="px-2.5 py-1 text-xs border border-gray-200 rounded bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600"
                                  >上一页</button>
                                  {Array.from({ length: totalPages }, (_, i) => (
                                    <button 
                                      key={i + 1}
                                      onClick={() => setContractorPage(i + 1)}
                                      className={`px-2.5 py-1 text-xs rounded transition-colors ${contractorPage === i + 1 ? 'bg-blue-600 text-white font-semibold' : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'}`}
                                    >{i + 1}</button>
                                  ))}
                                  <button 
                                    onClick={() => setContractorPage(p => Math.min(totalPages, p + 1))} 
                                    disabled={contractorPage === totalPages} 
                                    className="px-2.5 py-1 text-xs border border-gray-200 rounded bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600"
                                  >下一页</button>
                                </div>
                              </div>
                            </>
                          )
                        }
                        
                        const mainContractors = filteredContractorList.filter(c => c.isMain === '总包')
                        const totalPages = Math.ceil(mainContractors.length / contractorPageSize)
                        const paginatedMainContractors = mainContractors.slice((contractorPage - 1) * contractorPageSize, contractorPage * contractorPageSize)
                        
                        return (
                          <>
                            {paginatedMainContractors.map(main => {
                              const subContractors = filteredContractorList.filter(c => c.parentCompany === main.contractorName)
                              const hasSubcontractors = subContractors.length > 0
                              
                              return (
                                <React.Fragment key={main.id}>
                                  <div className="flex items-center py-3.5 hover:bg-gray-50/50 transition-colors border-b border-gray-100 bg-white">
                                    <div className="flex-1 px-4 font-semibold text-gray-900 text-sm flex items-center gap-2">
                                      <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded-sm text-xs font-medium">总包</span>
                                      {main.contractorName}
                                    </div>
                                    <div className="flex-1 px-4 text-xs text-gray-500 font-mono">{main.creditCode}</div>
                                    <div className="w-28 px-4 flex justify-center">
                                      <span className={getTypeBadgeClass(main.contractorType)}>{main.contractorType}</span>
                                    </div>
                                    <div className="w-24 px-4 text-center text-sm font-semibold text-gray-800">{main.projects.length}</div>
                                    <div className="w-36 px-4 text-xs text-gray-500 font-medium">{main.validUntil}</div>
                                    <div className="w-24 px-4 text-center text-sm font-bold flex justify-center items-center">
                                      <span className={
                                        getContractorRating(main.contractorName) === 'green' ? 'text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-100' :
                                        getContractorRating(main.contractorName) === 'yellow' ? 'text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded border border-yellow-100' :
                                        'text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100'
                                      }>{getContractorScore(main.contractorName)}</span>
                                    </div>
                                    <div className="w-20 px-4 flex justify-center">
                                      <button className="text-xs text-blue-600 hover:text-blue-800 font-semibold" onClick={() => { setSelectedContractor(main); setActiveMenu('contractorDetail'); }}>详情</button>
                                    </div>
                                  </div>
                                  {hasSubcontractors && subContractors.map(sub => (
                                    <div key={sub.id} className="flex items-center py-3.5 hover:bg-gray-50/50 transition-colors bg-white border-b border-gray-100">
                                      <div className="flex-1 px-4 font-semibold text-gray-700 text-sm flex items-center gap-2 pl-8">
                                        <span className="px-1.5 py-0.5 bg-purple-50 text-purple-600 rounded-sm text-xs font-medium">分包</span>
                                        {sub.contractorName}
                                      </div>
                                      <div className="flex-1 px-4 text-xs text-gray-500 font-mono">{sub.creditCode}</div>
                                      <div className="w-28 px-4 flex justify-center">
                                        <span className={getTypeBadgeClass(sub.contractorType)}>{sub.contractorType}</span>
                                      </div>
                                      <div className="w-24 px-4 text-center text-sm font-semibold text-gray-800">{sub.projects.length}</div>
                                      <div className="w-36 px-4 text-xs text-gray-500 font-medium">{sub.validUntil}</div>
                                      <div className="w-24 px-4 text-center text-sm font-bold flex justify-center items-center">
                                        <span className={
                                          getContractorRating(sub.contractorName) === 'green' ? 'text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-100' :
                                          getContractorRating(sub.contractorName) === 'yellow' ? 'text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded border border-yellow-100' :
                                          'text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100'
                                        }>{getContractorScore(sub.contractorName)}</span>
                                      </div>
                                      <div className="w-20 px-4 flex justify-center">
                                        <button className="text-xs text-blue-600 hover:text-blue-800 font-semibold" onClick={() => { setSelectedContractor(sub); setActiveMenu('contractorDetail'); }}>详情</button>
                                      </div>
                                    </div>
                                  ))}
                                </React.Fragment>
                              )
                            })}
                            {/* 总分包分页 */}
                            <div className="flex items-center justify-between px-4 py-3 bg-gray-50/50 border-t border-gray-100">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500">每页显示</span>
                                <select 
                                  value={contractorPageSize} 
                                  onChange={(e) => { 
                                    setContractorPageSize(Number(e.target.value)); 
                                    setContractorPage(1);
                                  }} 
                                  className="px-2 py-1 border border-gray-200 rounded text-xs bg-white"
                                >
                                  <option value={10}>10</option>
                                  <option value={50}>50</option>
                                </select>
                                <span className="text-xs text-gray-500">条</span>
                                <span className="text-xs text-gray-500">|</span>
                                <span className="text-xs text-gray-500">共 {mainContractors.length} 条</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button 
                                  onClick={() => setContractorPage(p => Math.max(1, p - 1))} 
                                  disabled={contractorPage === 1} 
                                  className="px-2.5 py-1 text-xs border border-gray-200 rounded bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 font-medium"
                                >
                                  上一页
                                </button>
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                  const startPage = Math.max(1, contractorPage - 2)
                                  return startPage + i
                                }).filter(p => p <= totalPages).map(page => (
                                  <button 
                                    key={page} 
                                    onClick={() => setContractorPage(page)} 
                                    className={`px-2.5 py-1 text-xs rounded transition-colors ${contractorPage === page ? 'bg-blue-600 text-white font-semibold' : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'}`}
                                  >
                                    {page}
                                  </button>
                                ))}
                                <button 
                                  onClick={() => setContractorPage(p => Math.min(totalPages, p + 1))} 
                                  disabled={contractorPage === totalPages} 
                                  className="px-2.5 py-1 text-xs border border-gray-200 rounded bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 font-medium"
                                >
                                  下一页
                                </button>
                              </div>
                            </div>
                          </>
                        )
                      })()}
                    </div>
                  </div>
                )}
                {/* 园区企业/承包商表格 */}
                {currentRole !== 'enterprise' && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                    {dashboardView === 'company' ? (
                      <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50/70 border-b border-gray-100 sticky top-0 backdrop-blur-sm z-10">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">企业名称</th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">承包商名称</th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">统一社会信用代码</th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">
                                <SortableHeader label="项目个数" field="projects" align="left" />
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">
                                <SortableHeader label="备案有效期" field="validUntil" align="left" />
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">
                                <SortableHeader label="分数" field="score" align="left" />
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">操作</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {['中海壳牌', '惠州石化', '埃克森美孚', '普利司通', '中海油惠州', '惠州华德'].map(company => {
                              const companyContracts = filteredContractorList.filter(c => (c.companyNames || [c.companyName]).includes(company))
                              const mainContracts = companyContracts.filter(c => c.isMain === '总包')
                              const subContracts = companyContracts.filter(c => c.isMain !== '总包')
                              let companyRowRendered = false
                              
                              return (
                                <React.Fragment key={company}>
                                  {mainContracts.length > 0 ? (
                                    mainContracts.map(main => (
                                      <React.Fragment key={main.id}>
                                        <tr className="hover:bg-gray-50/50 transition-colors">
                                          <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                                            {!companyRowRendered ? (companyRowRendered = true, company) : ''}
                                          </td>
                                          <td className="px-6 py-4 text-sm text-gray-800">
                                            <span className="px-1.5 py-0.5 text-xs rounded-sm bg-blue-50 text-blue-600 mr-2 font-medium">总包</span>
                                            {main.contractorName}
                                          </td>
                                          <td className="px-6 py-4 text-xs text-gray-500 font-mono">{main.creditCode}</td>
                                          <td className="px-6 py-4 text-sm font-semibold text-gray-800">{main.projects.length}</td>
                                          <td className="px-6 py-4 text-xs text-gray-500 font-medium">{main.validUntil}</td>
                                          <td className="px-6 py-4 text-sm font-bold">
                                            <span className={
                                              getContractorRating(main.contractorName) === 'green' ? 'text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-100' :
                                              getContractorRating(main.contractorName) === 'yellow' ? 'text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded border border-yellow-100' :
                                              'text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100'
                                            }>{getContractorScore(main.contractorName)}</span>
                                          </td>
                                          <td className="px-6 py-4">
                                            <button className="text-blue-600 hover:text-blue-700 text-xs font-semibold" onClick={() => window.open(`${window.location.origin}?page=parkContractorDetail&id=${main.id}`, '_blank')}>详情</button>
                                          </td>
                                        </tr>
                                        {subContracts.filter(s => s.parentCompany === main.contractorName).map(sub => (
                                          <tr key={sub.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4"></td>
                                            <td className="px-6 py-4 pl-12 text-sm text-gray-800">
                                              <span className="px-1.5 py-0.5 text-xs rounded-sm bg-purple-50 text-purple-600 mr-2 font-medium">分包</span>
                                              {sub.contractorName}
                                            </td>
                                            <td className="px-6 py-4 text-xs text-gray-500 font-mono">{sub.creditCode}</td>
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-800">{sub.projects.length}</td>
                                            <td className="px-6 py-4 text-xs text-gray-500 font-medium">{sub.validUntil}</td>
                                            <td className="px-6 py-4 text-sm font-bold">
                                              <span className={
                                                getContractorRating(sub.contractorName) === 'green' ? 'text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-100' :
                                                getContractorRating(sub.contractorName) === 'yellow' ? 'text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded border border-yellow-100' :
                                                'text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100'
                                              }>{getContractorScore(sub.contractorName)}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                              <button className="text-blue-600 hover:text-blue-700 text-xs font-semibold" onClick={() => window.open(`${window.location.origin}?page=parkContractorDetail&id=${sub.id}`, '_blank')}>详情</button>
                                            </td>
                                          </tr>
                                        ))}
                                      </React.Fragment>
                                    ))
                                  ) : (
                                    subContracts.map(sub => (
                                      <tr key={sub.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                                          {!companyRowRendered ? (companyRowRendered = true, company) : ''}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-800">
                                          <span className="px-1.5 py-0.5 text-xs rounded-sm bg-purple-50 text-purple-600 mr-2 font-medium">分包</span>
                                          {sub.contractorName}
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-500 font-mono">{sub.creditCode}</td>
                                        <td className="px-6 py-4 text-sm font-semibold text-gray-800">{sub.projects.length}</td>
                                        <td className="px-6 py-4 text-xs text-gray-500 font-medium">{sub.validUntil}</td>
                                        <td className="px-6 py-4 text-sm font-bold">
                                          <span className={
                                            getContractorRating(sub.contractorName) === 'green' ? 'text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-100' :
                                            getContractorRating(sub.contractorName) === 'yellow' ? 'text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded border border-yellow-100' :
                                            'text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100'
                                          }>{getContractorScore(sub.contractorName)}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                          <button className="text-blue-600 hover:text-blue-700 text-xs font-semibold" onClick={() => window.open(`${window.location.origin}?page=parkContractorDetail&id=${sub.id}`, '_blank')}>详情</button>
                                        </td>
                                      </tr>
                                    ))
                                  )}
                                </React.Fragment>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50/70 border-b border-gray-100 sticky top-0 backdrop-blur-sm z-10">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">承包商名称</th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">统一社会信用代码</th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">服务企业</th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">
                                <SortableHeader label="项目个数" field="projects" align="left" />
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">
                                <SortableHeader label="备案有效期" field="validUntil" align="left" />
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">
                                <SortableHeader label="分数" field="score" align="left" />
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">操作</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {filteredContractorList.map(contractor => {
                              const companies = contractor.companyNames || [contractor.companyName]
                              const rowSpan = companies.length
                              return (
                                <React.Fragment key={contractor.id}>
                                  {companies.map((company, idx) => (
                                    <tr key={`${contractor.id}-${idx}`} className="hover:bg-gray-50/50 transition-colors">
                                      {idx === 0 && (
                                        <>
                                          <td className="px-6 py-4 text-sm font-semibold text-gray-900" rowSpan={rowSpan} style={{verticalAlign: 'middle'}}>
                                            <span className={`px-1.5 py-0.5 text-xs rounded-sm mr-2 font-medium ${contractor.isMain === '总包' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                                              {contractor.isMain === '总包' ? '总包' : '分包'}
                                            </span>
                                            {contractor.contractorName}
                                          </td>
                                          <td className="px-6 py-4 text-xs text-gray-500 font-mono" rowSpan={rowSpan} style={{verticalAlign: 'middle'}}>{contractor.creditCode}</td>
                                        </>
                                      )}
                                      <td className="px-6 py-4">
                                        <span className="px-2 py-0.5 text-xs rounded-full bg-green-50 text-green-700 border border-green-100 font-medium">{company}</span>
                                      </td>
                                      <td className="px-6 py-4 text-sm font-semibold text-gray-800">{contractor.projects.length}</td>
                                      <td className="px-6 py-4 text-xs text-gray-500 font-medium">{contractor.validUntil}</td>
                                      <td className="px-6 py-4 text-sm font-bold">
                                        <span className={
                                          getContractorRating(contractor.contractorName) === 'green' ? 'text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-100' :
                                          getContractorRating(contractor.contractorName) === 'yellow' ? 'text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded border border-yellow-100' :
                                          'text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100'
                                        }>{getContractorScore(contractor.contractorName)}</span>
                                      </td>
                                      <td className="px-6 py-4">
                                        <button className="text-blue-600 hover:text-blue-700 text-xs font-semibold" onClick={() => window.open(`${window.location.origin}?page=parkContractorDetail&id=${contractor.id}&company=${encodeURIComponent(company)}`, '_blank')}>详情</button>
                                      </td>
                                    </tr>
                                  ))}
                                </React.Fragment>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {/* 园区企业/承包商分页 */}
                    <div className="flex items-center justify-between px-4 py-3 bg-gray-50/50 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">每页显示</span>
                        <select className="px-2 py-1 border border-gray-200 rounded text-xs bg-white" defaultValue="10">
                          <option value="10">10</option>
                          <option value="50">50</option>
                        </select>
                        <span className="text-xs text-gray-500 font-medium">条 | 共 {filteredContractorList.length} 条</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button className="px-2.5 py-1 text-xs border border-gray-200 rounded bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600">上一页</button>
                        <button className="px-2.5 py-1 text-xs bg-blue-600 text-white font-semibold rounded">1</button>
                        <button className="px-2.5 py-1 text-xs border border-gray-200 rounded bg-white hover:bg-gray-50 text-gray-600">下一页</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 右侧边栏区域 */}
          <div className="space-y-6">
            {/* 备案审批通知 */}
            {currentRole === 'enterprise' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      {notifications.some(n => n.unread) && (
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                      )}
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${notifications.some(n => n.unread) ? 'bg-blue-500' : 'bg-gray-300'}`}></span>
                    </span>
                    <h3 className="text-sm font-bold text-gray-900">备案状态通知</h3>
                  </div>
                  {notifications.some(n => n.unread) && (
                    <button 
                      onClick={handleMarkAllRead}
                      className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold focus:outline-none"
                    >
                      全部标记已读
                    </button>
                  )}
                </div>
                <div className="p-4 space-y-2 max-h-[320px] overflow-y-auto">
                  {notifications.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => {
                        if (n.unread) {
                          setNotifications(notifications.map(item => item.id === n.id ? { ...item, unread: false } : item))
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                        n.type === 'reject' ? 'bg-red-50/40 hover:bg-red-50/60 border-red-100/80 shadow-sm' :
                        n.type === 'progress' ? 'bg-blue-50/30 hover:bg-blue-50/50 border-blue-100/80 shadow-sm' :
                        'bg-green-50/30 hover:bg-green-50/50 border-green-100/80 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        {/* 状态徽章 */}
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${
                          n.type === 'reject' ? 'text-red-700 bg-red-100/70' :
                          n.type === 'progress' ? 'text-blue-700 bg-blue-100/70' :
                          'text-green-700 bg-green-100/70'
                        }`}>
                          {n.type === 'reject' ? '驳回' : n.type === 'progress' ? '进行中' : '已通过'}
                        </span>
                        
                        {/* 消息主体 */}
                        <div className="text-[11px] text-gray-700 font-medium truncate flex-1 min-w-0">
                          <span className="font-bold text-gray-900 mr-1">{n.contractorName}</span>
                          {n.type === 'reject' ? (
                            <span className="text-red-500 font-semibold">备案被驳回(证书过期)</span>
                          ) : n.type === 'progress' ? (
                            <span>通过初审，公安局审核中</span>
                          ) : (
                            <span className="text-green-600 font-semibold">危化品运输项目备案生效</span>
                          )}
                        </div>

                        {/* 操作链接 */}
                        {n.type === 'reject' && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenu('apply');
                            }}
                            className="text-[10px] text-blue-600 hover:text-blue-800 font-bold hover:underline flex-shrink-0 whitespace-nowrap bg-blue-50 px-1 py-0.5 rounded border border-blue-100"
                          >
                            重新申请
                          </button>
                        )}
                      </div>

                      {/* 时间与未读标识 */}
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span className="text-[10px] text-gray-400 font-medium font-mono">{n.time}</span>
                        {n.unread && (
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0 animate-pulse"></span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 承包商排名 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900">承包商排名</h3>
                <div className="flex items-center gap-2">
                  <select className="text-xs border border-gray-200 rounded px-2 py-1 bg-white">
                    <option>企业</option>
                    <option>中海壳牌</option>
                    <option>惠州石化</option>
                    <option>大亚湾核电</option>
                    <option>全部</option>
                  </select>
                  <select className="text-xs border border-gray-200 rounded px-2 py-1 bg-white">
                    <option>类型</option>
                    <option>施工作业</option>
                    <option>设备安装</option>
                    <option>技术改造</option>
                    <option>机械租赁</option>
                    <option>交通运输</option>
                    <option>运营维护</option>
                    <option>监理服务</option>
                    <option>其他</option>
                  </select>
                  <select className="text-xs border border-gray-200 rounded px-2 py-1 bg-white">
                    <option>2026上半年</option>
                    <option>2026下半年</option>
                  </select>
                  <select className="text-xs border border-gray-200 rounded px-2 py-1 bg-white">
                    <option>评级结果</option>
                    <option>绿牌</option>
                    <option>黄牌</option>
                    <option>红牌</option>
                  </select>
                </div>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-blue-50 rounded-lg p-2 text-center">
                    <div className="text-[10px] text-gray-500">正数前5</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 text-center">
                    <div className="text-[10px] text-gray-500">倒数前5</div>
                  </div>
                </div>
                <div className="space-y-2">
                  {[
                    { rank: 1, name: '惠州设备安装公司', score: 96 },
                    { rank: 2, name: '深圳技术改造公司', score: 96 },
                    { rank: 3, name: '佛山钢结构公司', score: 97 },
                    { rank: 4, name: '大亚湾运输公司', score: 85 },
                    { rank: 5, name: '惠阳设备检修公司', score: 96 },
                  ].map(item => {
                    const rating = item.score >= 85 ? 'green' : item.score >= 60 ? 'yellow' : 'red';
                    return (
                      <div key={item.rank} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium ${
                            item.rank === 1 ? 'bg-yellow-400 text-white' :
                            item.rank === 2 ? 'bg-gray-300 text-gray-700' :
                            item.rank === 3 ? 'bg-orange-400 text-white' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {item.rank}
                          </span>
                          <span className="truncate">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-gray-500">{item.score}</span>
                          <span className={`w-2 h-2 rounded-full ${
                            rating === 'green' ? 'bg-green-500' :
                            rating === 'yellow' ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}></span>
                        </div>
                      </div>
                    );
                  })}
                  {showFullRanking && (<>
                    {[
                      { rank: 6, name: '广州工程建设公司', score: 84 },
                      { rank: 7, name: '东莞设备租赁公司', score: 75 },
                      { rank: 8, name: '中山运输服务公司', score: 70 },
                      { rank: 9, name: '珠海安装工程公司', score: 60 },
                      { rank: 10, name: '江门检修服务公司', score: 55 },
                    ].map(item => {
                      const rating = item.score >= 85 ? 'green' : item.score >= 60 ? 'yellow' : 'red';
                      return (
                        <div key={item.rank} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium bg-gray-100 text-gray-600">
                              {item.rank}
                            </span>
                            <span className="truncate">{item.name}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-gray-500">{item.score}</span>
                            <span className={`w-2 h-2 rounded-full ${
                              rating === 'green' ? 'bg-green-500' :
                              rating === 'yellow' ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}></span>
                          </div>
                        </div>
                      );
                    })}
                    <div className="pt-3 mt-3 border-t border-gray-100">
                      <button onClick={() => setShowFullRanking(!showFullRanking)} className="w-full text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center gap-1">
                        <ChevronUp className="w-3 h-3" /> 收起
                      </button>
                    </div>
                  </>)}
                </div>
                {!showFullRanking && (
                  <div className="pt-3 mt-3 border-t border-gray-100">
                    <button onClick={() => setShowFullRanking(!showFullRanking)} className="w-full text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center gap-1">
                      <ChevronDown className="w-3 h-3" /> 查看完整排名
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 临期提醒 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <h3 className="text-sm font-bold text-gray-900 whitespace-nowrap">临期提醒</h3>
                <div className="flex items-center gap-1 text-[10px] text-orange-600 font-medium bg-orange-50/60 px-1.5 py-0.5 rounded border border-orange-100/50 ml-1">
                  <AlertCircle className="w-3 h-3 text-orange-500 flex-shrink-0" />
                  <span>以下承包商/项目即将到期，请重点关注</span>
                </div>
              </div>
              <div className="flex border-b border-gray-100">
                <button 
                  onClick={() => setExpiringTab('contractor')}
                  className={`flex-1 py-2.5 text-xs font-bold transition-all border-b-2 ${expiringTab === 'contractor' ? 'text-blue-600 border-blue-600' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
                >
                  临期承包商备案
                </button>
                <button 
                  onClick={() => setExpiringTab('project')}
                  className={`flex-1 py-2.5 text-xs font-bold transition-all border-b-2 ${expiringTab === 'project' ? 'text-blue-600 border-blue-600' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
                >
                  临期项目
                </button>
              </div>
              <div className="p-4 space-y-3">
                {expiringTab === 'contractor' ? (
                  contractorList.slice(0, 4).map(c => {
                    const daysLeft = getDaysLeft(c.contractorName)
                    return (
                      <div key={c.id} className="bg-[#fff7e6] border border-[#ffe7ba] rounded-lg p-3.5 flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-bold text-gray-900 text-xs">{c.contractorName}</div>
                          <div className="text-[10px] text-gray-400 mt-1 font-medium">{c.companyName}</div>
                        </div>
                        <div className="text-xs text-orange-600 font-bold">还剩{daysLeft}天</div>
                      </div>
                    )
                  })
                ) : (
                  contractorList.slice(0, 3).flatMap(c => 
                    c.projects.slice(0, 1).map((project, idx) => {
                      const daysLeft = getDaysLeft(c.contractorName) + 2
                      return (
                        <div key={`${c.id}-${idx}`} className="bg-[#fff7e6] border border-[#ffe7ba] rounded-lg p-3.5 flex items-center justify-between">
                          <div className="flex-1">
                            <div className="font-bold text-gray-900 text-xs">{project.projectName}</div>
                            <div className="text-[10px] text-gray-400 mt-1 font-medium">{c.contractorName}</div>
                          </div>
                          <div className="text-xs text-orange-600 font-bold">还剩{daysLeft}天</div>
                        </div>
                      )
                    })
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const ScorePanel = () => {
    const getRatingText = (rating: ScoreRecord['rating']) => rating === 'green' ? '绿牌' : rating === 'yellow' ? '黄牌' : rating === 'red' ? '红牌' : '-'
    const getRatingClass = (rating: ScoreRecord['rating']) => rating === 'green' ? 'bg-green-100 text-green-700' : rating === 'yellow' ? 'bg-yellow-100 text-yellow-700' : rating === 'red' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-500'
    
    const baseRecords = currentRole === 'enterprise' ? mockScoreRecords.filter(r => r.companyName === '中海壳牌') : mockScoreRecords
    const currentCycle = '2026.01-2026.07'
    const statsRecords = filterScoreCycle === ''
      ? baseRecords.filter(r => r.cycle === '2026.01-2026.07')
      : filterScoreCycle === 'history'
        ? baseRecords.filter(r => r.cycle !== '2026.01-2026.07')
        : baseRecords.filter(r => r.cycle === filterScoreCycle)
    
    const filteredRecords = statsRecords.filter(r => {
      if (searchScoreContractor && !r.contractorName.includes(searchScoreContractor)) return false
      if (filterScoreStatus && r.status !== filterScoreStatus) return false
      if (filterScoreRating && r.rating !== filterScoreRating) return false
      return true
    }).sort((a, b) => {
      if (scoreSortOrder === 'asc') {
        return (a.score || 0) - (b.score || 0)
      }
      return (b.score || 0) - (a.score || 0)
    })

    const [currentPageSP, setCurrentPageSP] = useState(1)
    const [pageSizeSP, setPageSizeSP] = useState(10)
    const totalPagesSP = Math.ceil(filteredRecords.length / pageSizeSP)
    const paginatedRecords = filteredRecords.slice((currentPageSP - 1) * pageSizeSP, currentPageSP * pageSizeSP)

    const stats = {
      total: statsRecords.length,
      main: statsRecords.filter(r => r.isMain === '总包').length,
      sub: statsRecords.filter(r => r.isMain === '分包').length,
      green: statsRecords.filter(r => r.rating === 'green').length,
      yellow: statsRecords.filter(r => r.rating === 'yellow').length,
      red: statsRecords.filter(r => r.rating === 'red').length,
      unscored: statsRecords.filter(r => r.status === 'unscored').length,
    }

    const getContractorType = (item: ScoreRecord) => {
      if (item.isMain === '总包') return '总包'
      return `分包(${item.parentCompany})`
    }

    const groupedRecords = () => {
      const mainRecords = paginatedRecords.filter(r => r.isMain === '总包')
      const result = mainRecords.map(main => ({
        ...main,
        children: paginatedRecords.filter(r => r.isMain === '分包' && r.parentCompany === main.contractorName)
      }))
      return result
    }

    if (currentRole === 'enterprise') {
      return (<div className="space-y-4">
        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">承包商考核打分</h2>
            <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2">
              <FileDown className="w-4 h-4"/> 导出数据
            </button>
          </div>
          <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 mb-4 flex items-start gap-3">
            <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="text-white">
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-800">2026年上半年的承包商考核已开始</p>
              <p className="text-xs text-amber-700 mt-1">您有5家承包商尚未打分，请于2026.07.31之前完成打分</p>
            </div>
          </div>
          <div className="p-4 border-b border-gray-200">
            <div className="flex flex-wrap items-center gap-3">
              <button 
                onClick={() => { setFilterScoreCycle(''); setCurrentPageSP(1) }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${!filterScoreCycle ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                当前考核周期
              </button>
              <div className="relative">
                <select 
                  value={filterScoreCycle === '' ? 'history' : filterScoreCycle} 
                  onChange={(e) => { setFilterScoreCycle(e.target.value); setCurrentPageSP(1) }} 
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm appearance-none bg-white cursor-pointer"
                >
                  <option value="history">历史考核周期</option>
                  <option value="2025.01-2025.07">2025.01-2025.07</option>
                  <option value="2025.07-2026.01">2025.07-2026.01</option>
                  <option value="2026.01-2026.07">2026.01-2026.07</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"/>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => { setFilterScoreStatus(''); setCurrentPageSP(1) }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${!filterScoreStatus ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  全部
                </button>
                <button 
                  onClick={() => { setFilterScoreStatus('scored'); setCurrentPageSP(1) }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterScoreStatus === 'scored' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  已打分
                </button>
                <button 
                  onClick={() => { setFilterScoreStatus('unscored'); setCurrentPageSP(1) }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterScoreStatus === 'unscored' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  未打分
                </button>
              </div>
              <input 
                type="text" 
                value={searchScoreContractor} 
                onChange={(e) => { setSearchScoreContractor(e.target.value); setCurrentPageSP(1) }} 
                placeholder="搜索承包商名称" 
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm w-48"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">承包商名称</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">统一社会信用代码</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">考核周期</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">打分状态</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 flex items-center gap-1">
                    分数
                    <button onClick={() => setScoreSortOrder(scoreSortOrder === 'desc' ? 'asc' : 'desc')} className="text-gray-400 hover:text-gray-600">
                      <ArrowUpDown className="w-4 h-4"/>
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {groupedRecords().map(mainItem => (
                  <React.Fragment key={mainItem.id}>
                    <tr>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">总包</span>
                          <span className="font-medium">{mainItem.contractorName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{mainItem.creditCode}</td>
                      <td className="px-6 py-4">{mainItem.cycle}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs rounded-full ${mainItem.status === 'scored' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {mainItem.status === 'scored' ? '已打分' : '未打分'}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium">{mainItem.score ?? '-'}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {mainItem.status === 'scored' ? (
                            <>
                              <button onClick={() => window.open(`/?page=scoreDetail&id=${mainItem.id}&mode=view&role=${currentRole}`, '_blank')} className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
                                <Eye className="w-4 h-4"/> 详情
                              </button>
                              <button onClick={() => window.open(`/?page=scoreDetail&id=${mainItem.id}&mode=edit&role=${currentRole}`, '_blank')} className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
                                <Edit className="w-4 h-4"/> 编辑
                              </button>
                            </>
                          ) : (
                            <button onClick={() => window.open(`/?page=scoreDetail&id=${mainItem.id}&mode=edit&role=${currentRole}`, '_blank')} className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
                              <Edit className="w-4 h-4"/> 编辑
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {mainItem.children.map(childItem => (
                      <tr key={childItem.id} className="bg-gray-50">
                        <td className="px-6 py-3 pl-12">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">分包</span>
                            <span className="text-sm">{childItem.contractorName}</span>
                          </div>
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-600">{childItem.creditCode}</td>
                        <td className="px-6 py-3 text-sm">{childItem.cycle}</td>
                        <td className="px-6 py-3">
                          <span className={`px-2 py-1 text-xs rounded-full ${childItem.status === 'scored' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                            {childItem.status === 'scored' ? '已打分' : '未打分'}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-sm font-medium">{childItem.score ?? '-'}</td>
                        <td className="px-6 py-3">
                          <div className="flex gap-2">
                            {childItem.status === 'scored' ? (
                              <>
                                <button onClick={() => window.open(`/?page=scoreDetail&id=${childItem.id}&mode=view&role=${currentRole}`, '_blank')} className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
                                  <Eye className="w-4 h-4"/> 详情
                                </button>
                                <button onClick={() => window.open(`/?page=scoreDetail&id=${childItem.id}&mode=edit&role=${currentRole}`, '_blank')} className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
                                  <Edit className="w-4 h-4"/> 编辑
                                </button>
                              </>
                            ) : (
                              <button onClick={() => window.open(`/?page=scoreDetail&id=${childItem.id}&mode=edit&role=${currentRole}`, '_blank')} className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
                                <Edit className="w-4 h-4"/> 编辑
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">每页显示</span>
              <select value={pageSizeSP} onChange={(e) => { setPageSizeSP(Number(e.target.value)); setCurrentPageSP(1) }} className="px-3 py-1 border border-gray-200 rounded text-sm">
                <option value={10}>10</option>
                <option value={50}>50</option>
              </select>
              <span className="text-sm text-gray-500">条</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setCurrentPageSP(p => Math.max(1, p - 1))} disabled={currentPageSP === 1} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">上一页</button>
              {Array.from({ length: Math.min(5, totalPagesSP) }, (_, i) => {
                const startPage = Math.max(1, currentPageSP - 2)
                return startPage + i
              }).filter(p => p <= totalPagesSP).map(page => (<button key={page} onClick={() => setCurrentPageSP(page)} className={`px-3 py-1.5 text-sm rounded transition-colors ${currentPageSP === page ? 'bg-blue-600 text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>{page}</button>))}
              <button onClick={() => setCurrentPageSP(p => Math.min(totalPagesSP, p + 1))} disabled={currentPageSP === totalPagesSP} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">下一页</button>
            </div>
          </div>
        </div>
      </div>)
    }

    return (<div className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">{currentRole === 'admin' ? '承包商评分定级' : '承包商考核打分'}</h2>
          <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2">
            <FileDown className="w-4 h-4"/> 导出数据
          </button>
        </div>
        <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 m-4 flex items-start gap-3">
          <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="text-white">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-800">2026年上半年的承包商考核已开始</p>
            <p className="text-xs text-amber-700 mt-1">您有5家承包商尚未打分，请于2026.07.31之前完成打分</p>
          </div>
        </div>
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={() => { setFilterScoreCycle(''); setCurrentPageSP(1) }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${!filterScoreCycle ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              当前考核周期
            </button>
            <div className="relative">
              <select 
                value={filterScoreCycle === '' ? 'history' : filterScoreCycle} 
                onChange={(e) => { setFilterScoreCycle(e.target.value); setCurrentPageSP(1) }} 
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm appearance-none bg-white cursor-pointer"
              >
                <option value="history">历史考核周期</option>
                <option value="2025.01-2025.07">2025.01-2025.07</option>
                <option value="2025.07-2026.01">2025.07-2026.01</option>
                <option value="2026.01-2026.07">2026.01-2026.07</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"/>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => { setFilterScoreStatus(''); setCurrentPageSP(1) }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${!filterScoreStatus ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                全部
              </button>
              <button 
                onClick={() => { setFilterScoreStatus('scored'); setCurrentPageSP(1) }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterScoreStatus === 'scored' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                已打分
              </button>
              <button 
                onClick={() => { setFilterScoreStatus('unscored'); setCurrentPageSP(1) }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterScoreStatus === 'unscored' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                未打分
              </button>
            </div>
            <input 
              type="text" 
              value={searchScoreContractor} 
              onChange={(e) => { setSearchScoreContractor(e.target.value); setCurrentPageSP(1) }} 
              placeholder="搜索承包商名称" 
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm w-48"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">承包商名称</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">统一社会信用代码</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">考核周期</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">打分状态</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 flex items-center gap-1">
                  {(currentRole === 'police' || currentRole === 'government') ? '扣分' : '分数'}
                  <button onClick={() => setScoreSortOrder(scoreSortOrder === 'desc' ? 'asc' : 'desc')} className="text-gray-400 hover:text-gray-600">
                    <ArrowUpDown className="w-4 h-4"/>
                  </button>
                </th>
                {currentRole === 'admin' && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">等级</th>}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedRecords.map(item => {
                const getRating = (score: number | null) => {
                  if (!score) return { text: '-', class: 'bg-gray-100 text-gray-500' }
                  if (score >= 85) return { text: '绿牌', class: 'bg-green-100 text-green-700' }
                  if (score >= 60) return { text: '黄牌', class: 'bg-yellow-100 text-yellow-700' }
                  return { text: '红牌', class: 'bg-red-100 text-red-700' }
                }
                const rating = getRating(item.score)
                return (<tr key={item.id}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${item.isMain === '总包' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                        {item.isMain === '总包' ? '总包' : '分包'}
                      </span>
                      <span className="font-medium">{item.contractorName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 font-mono">{item.creditCode}</td>
                  <td className="px-6 py-4">{item.cycle}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${item.status === 'scored' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {item.status === 'scored' ? '已打分' : '未打分'}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium">
                    {(currentRole === 'police' || currentRole === 'government') 
                      ? (item.score !== null ? `-${100 - item.score}` : '-')
                      : (item.score ?? '-')
                    }
                  </td>
                  {currentRole === 'admin' && (<td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${rating.class}`}>{rating.text}</span>
                  </td>)}
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {item.status === 'scored' && (
                        <button onClick={() => window.open(`/?page=scoreDetail&id=${item.id}&mode=view&role=${currentRole}`, '_blank')} className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
                          <Eye className="w-4 h-4"/> 详情
                        </button>
                      )}
                      {item.status !== 'scored' && filterScoreCycle === '' && (
                        <button onClick={() => window.open(`/?page=scoreDetail&id=${item.id}&mode=edit&role=${currentRole}`, '_blank')} className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
                          <Edit className="w-4 h-4"/> 编辑
                        </button>
                      )}
                    </div>
                  </td>
                </tr>)
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">每页显示</span>
            <select value={pageSizeSP} onChange={(e) => { setPageSizeSP(Number(e.target.value)); setCurrentPageSP(1) }} className="px-3 py-1 border border-gray-200 rounded text-sm">
              <option value="10">10</option>
              <option value="50">50</option>
            </select>
            <span className="text-sm text-gray-500">条</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setCurrentPageSP(p => Math.max(1, p - 1))} disabled={currentPageSP === 1} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">上一页</button>
            <button onClick={() => setCurrentPageSP(1)} className={`px-3 py-1.5 text-sm rounded transition-colors ${currentPageSP === 1 ? 'bg-blue-600 text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>1</button>
            {totalPagesSP > 1 && (<button onClick={() => setCurrentPageSP(p => Math.min(totalPagesSP, p + 1))} disabled={currentPageSP === totalPagesSP} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">下一页</button>)}
          </div>
        </div>
      </div>
    </div>)
  }

  const PoliceApprovalListPanel = () => {
    const getApprovalStage = (contractor: Contractor) => {
      const approvalFlow = contractor.approvalFlow || []
      const energyBureauStep = approvalFlow.find(s => s.unit === '能源局')
      const policeStep = approvalFlow.find(s => s.unit === '公安局')
      
      if (!energyBureauStep?.result || energyBureauStep.result !== 'approved') return 'pending'
      if (!policeStep?.result) return 'reviewed'
      if (policeStep.result === 'approved') return 'passed'
      if (policeStep.result === 'rejected') return 'rejected'
      return 'reviewed'
    }

    const filteredContracts = mockContracts.filter(c => {
      if (searchContractor) {
        const matchesCompany = c.companyName.includes(searchContractor)
        const matchesContractor = c.contractorName.includes(searchContractor)
        if (!matchesCompany && !matchesContractor) return false
      }
      if (filterMain && c.isMain !== filterMain) return false
      if (filterStatus && getApprovalStage(c) !== filterStatus) return false
      return true
    })

    const groupedByCompany = filteredContracts.reduce((acc, item) => {
      const stage = getApprovalStage(item)
      const key = `${item.companyName}_${stage}`
      if (!acc[key]) {
        acc[key] = []
      }
      acc[key].push(item)
      return acc
    }, {} as Record<string, Contractor[]>)

    const groupedContracts = Object.entries(groupedByCompany).map(([key, contractors]) => {
      const companyName = key.split('_')[0]
      return ({
        companyName,
        contractorCount: contractors.length,
        contractors,
        status: contractors[0].status,
        submitTime: contractors[0].submitTime
      })
    })

    const [currentPageAPR, setCurrentPageAPR] = useState(1)
    const [pageSizeAPR, setPageSizeAPR] = useState(10)
    const totalPagesAPR = Math.ceil(groupedContracts.length / pageSizeAPR)
    const paginatedGroups = groupedContracts.slice((currentPageAPR - 1) * pageSizeAPR, currentPageAPR * pageSizeAPR)

    const renderContractorNames = (contractors: Contractor[]) => {
      return contractors.map((c) => (<span key={c.id} className={`inline-block px-2 py-1 rounded text-xs mr-1 mb-1 ${c.isMain === '总包' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
        {c.contractorName}({c.isMain})
      </span>))
    }

    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">承包商入园报备核验</h2>
        <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2">
          <FileDown className="w-4 h-4"/> 导出数据
        </button>
      </div>
      <div className="p-4 border-b border-gray-200">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex gap-2">
            {(() => {
                const pendingContracts = mockContracts.filter(c => getApprovalStage(c) === 'pending')
                const groupedByCompany = pendingContracts.reduce((acc, item) => {
                  const stage = getApprovalStage(item)
      const key = `${item.companyName}_${stage}`
                  if (!acc[key]) {
                    acc[key] = []
                  }
                  acc[key].push(item)
                  return acc
                }, {} as Record<string, Contractor[]>)
                const pendingCount = Object.keys(groupedByCompany).length
                return (
                  <button
                    onClick={() => { setFilterStatus('pending'); setCurrentPageAPR(1) }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors relative ${filterStatus === 'pending' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  >
                    待核验 ({pendingCount})
                    {pendingCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        !
                      </span>
                    )}
                  </button>
                )
              })()}
            <button
              onClick={() => { setFilterStatus('rejected'); setCurrentPageAPR(1) }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterStatus === 'rejected' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              备案驳回 ({(() => {
                const reviewedContracts = mockContracts.filter(c => getApprovalStage(c) === 'rejected')
                const reviewedGroups = reviewedContracts.reduce((acc, item) => {
                  acc[item.companyName] = true
                  return acc
                }, {} as Record<string, boolean>)
                return Object.keys(reviewedGroups).length
              })()})
            </button>
            <button
              onClick={() => { setFilterStatus('passed'); setCurrentPageAPR(1) }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterStatus === 'passed' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              备案通过 ({(() => {
                const passedContracts = mockContracts.filter(c => getApprovalStage(c) === 'passed')
                const passedGroups = passedContracts.reduce((acc, item) => {
                  acc[item.companyName] = true
                  return acc
                }, {} as Record<string, boolean>)
                return Object.keys(passedGroups).length
              })()})
            </button>
          </div>
          <input type="text" value={searchContractor} onChange={(e) => { setSearchContractor(e.target.value); setCurrentPageAPR(1) }} placeholder="搜索企业名称、承包商名称" className="px-3 py-2 border border-gray-200 rounded-lg text-sm w-64"/>
          <button onClick={() => { setSearchContractor(''); setFilterMain(''); setFilterStatus(''); setCurrentPageAPR(1) }} className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">
            重置
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-24">备案企业名称</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-16">承包商个数</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-48">承包商名称</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-32">申请提交时间</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-20">备案状态</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-16">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedGroups.map(group => (<tr key={group.submitTime + group.companyName}>
              <td className="px-4 py-4 font-medium text-gray-900">{group.companyName}</td>
              <td className="px-4 py-4">{group.contractorCount}</td>
              <td className="px-4 py-4 flex flex-wrap">
                {renderContractorNames(group.contractors)}
              </td>
              <td className="px-4 py-4">{group.submitTime}</td>
              <td className="px-4 py-4">
                {(() => {
                  const stage = getApprovalStage(group.contractors[0])
                  let statusText = ''
                  let statusClass = ''
                  
                  if (stage === 'pending') {
                    statusText = '待核验'
                    statusClass = 'bg-yellow-100 text-yellow-700'
                  } else if (stage === 'passed') {
                    statusText = '备案通过'
                    statusClass = 'bg-green-100 text-green-700'
                  } else if (stage === 'rejected') {
                    statusText = '备案驳回'
                    statusClass = 'bg-red-100 text-red-700'
                  } else {
                    statusText = '备案驳回'
                    statusClass = 'bg-red-100 text-red-700'
                  }
                  
                  return <span className={`px-2 py-1 text-xs rounded-full ${statusClass}`}>{statusText}</span>
                })()}
              </td>
              <td className="px-4 py-4">
                {(() => {
                  const stage = getApprovalStage(group.contractors[0])
                  if (stage === 'pending') {
                    return <button onClick={() => window.open(`${window.location.origin}?page=policeApproval&id=${group.contractors[0].id}`, '_blank')} className="text-blue-600 hover:text-blue-700 text-sm">核验</button>
                  } else {
                    return <button onClick={() => window.open(`${window.location.origin}?page=policeDetail&id=${group.contractors[0].id}`, '_blank')} className="text-blue-600 hover:text-blue-700 text-sm">详情</button>
                  }
                })()}
              </td>
            </tr>))}
          </tbody>
        </table>
      </div>
      {totalPagesAPR > 1 && (<div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">每页显示</span>
          <select value={pageSizeAPR} onChange={(e) => { setPageSizeAPR(Number(e.target.value)); setCurrentPageAPR(1) }} className="px-3 py-1 border border-gray-200 rounded text-sm">
            <option value={10}>10</option>
            <option value={50}>50</option>
          </select>
          <span className="text-sm text-gray-500">条</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentPageAPR(p => Math.max(1, p - 1))} disabled={currentPageAPR === 1} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">上一页</button>
          {Array.from({ length: Math.min(5, totalPagesAPR) }, (_, i) => {
            const startPage = Math.max(1, currentPageAPR - 2)
            return startPage + i
          }).filter(p => p <= totalPagesAPR).map(page => (<button key={page} onClick={() => setCurrentPageAPR(page)} className={`px-3 py-1.5 text-sm rounded transition-colors ${currentPageAPR === page ? 'bg-blue-600 text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>{page}</button>))}
          <button onClick={() => setCurrentPageAPR(p => Math.min(totalPagesAPR, p + 1))} disabled={currentPageAPR === totalPagesAPR} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">下一页</button>
        </div>
      </div>)}
    </div>)
  }

  const AdminApprovalListPanel = () => {
    const getApprovalStage = (contractor: Contractor) => {
      const approvalFlow = contractor.approvalFlow || []
      const energyBureauStep = approvalFlow.find(s => s.unit === '能源局')
      
      if (!energyBureauStep?.result) return 'pending'
      if (energyBureauStep.result === 'approved') return 'passed'
      return 'reviewed'
    }

    const filteredContracts = mockContracts.filter(c => {
      if (searchContractor) {
        const matchesCompany = c.companyName.includes(searchContractor)
        const matchesContractor = c.contractorName.includes(searchContractor)
        if (!matchesCompany && !matchesContractor) return false
      }
      if (filterMain && c.isMain !== filterMain) return false
      if (filterStatus && getApprovalStage(c) !== filterStatus) return false
      return true
    })

    const groupedByCompany = filteredContracts.reduce((acc, item) => {
      const stage = getApprovalStage(item)
      const key = `${item.companyName}_${stage}`
      if (!acc[key]) {
        acc[key] = []
      }
      acc[key].push(item)
      return acc
    }, {} as Record<string, Contractor[]>)

    const groupedContracts = Object.entries(groupedByCompany).map(([key, contractors]) => {
      const companyName = key.split('_')[0]
      return ({
        companyName,
        contractorCount: contractors.length,
        contractors,
        status: contractors[0].status,
        submitTime: contractors[0].submitTime
      })
    })

    const [currentPageAPR, setCurrentPageAPR] = useState(1)
    const [pageSizeAPR, setPageSizeAPR] = useState(10)
    const totalPagesAPR = Math.ceil(groupedContracts.length / pageSizeAPR)
    const paginatedGroups = groupedContracts.slice((currentPageAPR - 1) * pageSizeAPR, currentPageAPR * pageSizeAPR)

    const renderContractorNames = (contractors: Contractor[]) => {
      return contractors.map((c) => (<span key={c.id} className={`inline-block px-2 py-1 rounded text-xs mr-1 mb-1 ${c.isMain === '总包' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
        {c.contractorName}({c.isMain})
      </span>))
    }

    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">承包商入园报备核验</h2>
        <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2">
          <FileDown className="w-4 h-4"/> 导出数据
        </button>
      </div>
      <div className="p-4 border-b border-gray-200">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex gap-2">
            {(() => {
                const pendingContracts = mockContracts.filter(c => getApprovalStage(c) === 'pending')
                const groupedByCompany = pendingContracts.reduce((acc, item) => {
                  const stage = getApprovalStage(item)
      const key = `${item.companyName}_${stage}`
                  if (!acc[key]) {
                    acc[key] = []
                  }
                  acc[key].push(item)
                  return acc
                }, {} as Record<string, Contractor[]>)
                const pendingCount = Object.keys(groupedByCompany).length
                return (
                  <button
                    onClick={() => { setFilterStatus('pending'); setCurrentPageAPR(1) }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors relative ${filterStatus === 'pending' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  >
                    待核验 ({pendingCount})
                    {pendingCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        !
                      </span>
                    )}
                  </button>
                )
              })()}
            <button
              onClick={() => { setFilterStatus('reviewed'); setCurrentPageAPR(1) }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterStatus === 'reviewed' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              已核验 ({(() => {
                const reviewedContracts = mockContracts.filter(c => getApprovalStage(c) === 'reviewed')
                const reviewedGroups = reviewedContracts.reduce((acc, item) => {
                  acc[item.companyName] = true
                  return acc
                }, {} as Record<string, boolean>)
                return Object.keys(reviewedGroups).length
              })()})
            </button>
            <button
              onClick={() => { setFilterStatus('passed'); setCurrentPageAPR(1) }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterStatus === 'passed' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              备案通过 ({(() => {
                const passedContracts = mockContracts.filter(c => getApprovalStage(c) === 'passed')
                const passedGroups = passedContracts.reduce((acc, item) => {
                  acc[item.companyName] = true
                  return acc
                }, {} as Record<string, boolean>)
                return Object.keys(passedGroups).length
              })()})
            </button>
          </div>
          <input type="text" value={searchContractor} onChange={(e) => { setSearchContractor(e.target.value); setCurrentPageAPR(1) }} placeholder="搜索企业名称、承包商名称" className="px-3 py-2 border border-gray-200 rounded-lg text-sm w-64"/>
          <button onClick={() => { setSearchContractor(''); setFilterMain(''); setFilterStatus(''); setCurrentPageAPR(1) }} className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">
            重置
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-24">备案企业名称</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-16">承包商个数</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-48">承包商名称</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-32">申请提交时间</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-20">备案状态</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 w-16">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedGroups.map(group => (<tr key={group.submitTime + group.companyName}>
              <td className="px-4 py-4 font-medium text-gray-900">{group.companyName}</td>
              <td className="px-4 py-4">{group.contractorCount}</td>
              <td className="px-4 py-4 flex flex-wrap">
                {renderContractorNames(group.contractors)}
              </td>
              <td className="px-4 py-4">{group.submitTime}</td>
              <td className="px-4 py-4">
                {(() => {
                  const stage = getApprovalStage(group.contractors[0])
                  let statusText = ''
                  let statusClass = ''
                  
                  if (stage === 'pending') {
                    statusText = '待核验'
                    statusClass = 'bg-yellow-100 text-yellow-700'
                  } else if (stage === 'passed') {
                    statusText = '备案通过'
                    statusClass = 'bg-green-100 text-green-700'
                  } else {
                    statusText = '已核验'
                    statusClass = 'bg-green-100 text-green-700'
                  }
                  
                  return <span className={`px-2 py-1 text-xs rounded-full ${statusClass}`}>{statusText}</span>
                })()}
              </td>
              <td className="px-4 py-4">
                {(() => {
                  const stage = getApprovalStage(group.contractors[0])
                  if (stage === 'pending') {
                    return <button onClick={() => window.open(`${window.location.origin}?page=adminApproval&id=${group.contractors[0].id}`, '_blank')} className="text-blue-600 hover:text-blue-700 text-sm">核验</button>
                  } else {
                    return <button onClick={() => window.open(`${window.location.origin}?page=adminDetail&companyName=${encodeURIComponent(group.companyName)}`, '_blank')} className="text-blue-600 hover:text-blue-700 text-sm">详情</button>
                  }
                })()}
              </td>
            </tr>))}
          </tbody>
        </table>
      </div>
      {totalPagesAPR > 1 && (<div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">每页显示</span>
          <select value={pageSizeAPR} onChange={(e) => { setPageSizeAPR(Number(e.target.value)); setCurrentPageAPR(1) }} className="px-3 py-1 border border-gray-200 rounded text-sm">
            <option value={10}>10</option>
            <option value={50}>50</option>
          </select>
          <span className="text-sm text-gray-500">条</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentPageAPR(p => Math.max(1, p - 1))} disabled={currentPageAPR === 1} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">上一页</button>
          {Array.from({ length: Math.min(5, totalPagesAPR) }, (_, i) => {
            const startPage = Math.max(1, currentPageAPR - 2)
            return startPage + i
          }).filter(p => p <= totalPagesAPR).map(page => (<button key={page} onClick={() => setCurrentPageAPR(page)} className={`px-3 py-1.5 text-sm rounded transition-colors ${currentPageAPR === page ? 'bg-blue-600 text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>{page}</button>))}
          <button onClick={() => setCurrentPageAPR(p => Math.min(totalPagesAPR, p + 1))} disabled={currentPageAPR === totalPagesAPR} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">下一页</button>
        </div>
      </div>)}
    </div>)
  }

  const PoliceDetailPanel = () => {
    const urlParams = new URLSearchParams(window.location.search)
    const companyName = urlParams.get('companyName')
    const contractorId = urlParams.get('id')
    
    const getContractorStage = (contractor: Contractor) => {
      const approvalFlow = contractor.approvalFlow || []
      const energyBureauStep = approvalFlow.find(s => s.unit === '能源局')
      const policeStep = approvalFlow.find(s => s.unit === '公安局')
      
      if (!energyBureauStep?.result || energyBureauStep.result !== 'approved') return 'pending'
      if (!policeStep?.result) return 'reviewed'
      if (policeStep.result === 'approved') return 'passed'
      if (policeStep.result === 'rejected') return 'rejected'
      return 'reviewed'
    }
    
    let contractors: Contractor[] = []
    if (contractorId) {
      const contractor = mockContracts.find(c => c.id === parseInt(contractorId))
      if (contractor) {
        const contractorStage = getContractorStage(contractor)
        contractors = mockContracts.filter(c => c.companyName === contractor.companyName && getContractorStage(c) === contractorStage)
      }
    } else if (companyName) {
      contractors = mockContracts.filter(c => c.companyName === decodeURIComponent(companyName))
    }

    const singleContractor = contractors[0]

    if (!singleContractor || contractors.length === 0) {
      return (<div className="bg-white rounded-lg shadow-sm p-8">
        <div className="text-center">
          <p className="text-gray-500">暂无备案详情</p>
          <button onClick={() => window.close()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg">关闭页面</button>
        </div>
      </div>)
    }

    const getStatusText = () => {
      const stage = getContractorStage(singleContractor)
      if (stage === 'passed') return '已通过'
      if (stage === 'rejected') return '已驳回'
      return '已驳回'
    }

    const getStatusClass = () => {
      const stage = getContractorStage(singleContractor)
      if (stage === 'passed') return 'bg-green-100 text-green-700'
      return 'bg-red-100 text-red-700'
    }

    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">备案详情</h2>
        <div className="flex items-center gap-3">
          <button onClick={() => { window.location.href = `${window.location.origin}?page=policeApprovalList` }} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            关闭
          </button>
        </div>
      </div>
      <div className="p-6">
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <span className={`px-3 py-1 rounded-full text-sm ${getStatusClass()}`}>{getStatusText()}</span>
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <Clock className="w-4 h-4"/> 提交时间：{singleContractor.submitTime}
            </span>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="flex flex-wrap items-center gap-4">
              {(singleContractor.approvalFlow || []).map((step: ApprovalStep, index: number) => {
                const isEnergyBureau = step.unit === '能源局'
                const isPolice = step.unit === '公安局'
                const displayResult = isEnergyBureau ? 'approved' : step.result
                const displayTime = step.time || (isEnergyBureau ? '2026-06-02 10:00:00' : (isPolice && displayResult ? '2026-06-03 15:00:00' : ''))
                
                return (<div key={step.step} className="flex items-center gap-3">
                  <div>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${displayResult === 'approved' ? 'bg-green-100 text-green-700' : displayResult === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                      {step.step}
                    </span>
                  </div>
                  <div className="min-w-[180px]">
                    <div className="text-sm font-medium text-gray-900">
                      {step.step === 1 ? '申请单位' : '审批单位'}：{step.unit}
                    </div>
                    {step.step === 1 && step.time && (<div className="text-sm text-gray-600">申请时间：{step.time}</div>)}
                    {step.step > 1 && (displayResult || isEnergyBureau) && (<>
                      <div className="text-sm text-gray-600">审批结果：{displayResult === 'approved' ? '通过' : `驳回${step.comment ? `（${step.comment}）` : ''}`}</div>
                      {displayTime && <div className="text-sm text-gray-600">审批时间：{displayTime}</div>}
                    </>)}
                    {step.step > 1 && !displayResult && !isEnergyBureau && (<div className="text-sm text-gray-400">待核验</div>)}
                  </div>
                  {index < (singleContractor.approvalFlow?.length || 0) - 1 && (<div className="flex items-center">
                    <ChevronRight className="w-5 h-5 text-gray-400"/>
                  </div>)}
                </div>)
              })}
            </div>
          </div>
        </div>

        {contractors.map((contractor: Contractor, cIndex: number) => (
          <div key={contractor.id} className="border border-gray-200 rounded-lg p-6 bg-gray-50 mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-gray-700">承包商 {cIndex + 1}</span>
            </div>
            <div className="grid grid-cols-5 gap-4 mb-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">承包商名称</label>
                <p className="text-sm text-gray-900">{contractor.contractorName}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">统一社会信用代码</label>
                <p className="text-sm text-gray-900 font-mono">{contractor.creditCode || '-'}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">承包商类型</label>
                <p className="text-sm text-gray-900">{contractor.contractorType}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">总包/分包</label>
                <p className="text-sm text-gray-900">{contractor.isMain === '总包' ? '总包' : `分包(${contractor.parentCompany})`}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">备案有效期</label>
                <p className="text-sm text-gray-900">{contractor.validUntil || '-'}</p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">项目信息</h4>
              {contractor.projects?.map((project: ProjectInfo, pIndex: number) => (<div key={project.id} className="border border-gray-200 rounded-lg p-4 mb-3 bg-white">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-700">项目 {pIndex + 1}: {project.projectName}</span>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业内容</label>
                    <p className="text-sm text-gray-900">{project.workContent}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业地点</label>
                    <p className="text-sm text-gray-900">{project.workLocation || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业期限</label>
                    <p className="text-sm text-gray-900">{project.workPeriod}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">项目负责人</label>
                    <p className="text-sm text-gray-900">{project.projectManager} ({project.projectManagerPhone})</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">安全负责人</label>
                    <p className="text-sm text-gray-900">{project.safetyManager} ({project.safetyManagerPhone})</p>
                  </div>
                </div>
              </div>))}
            </div>

            <div className="border-t border-gray-200 pt-4 mt-4">
              <label className="block text-sm font-medium text-gray-500 mb-3">附件资料</label>
              <div className="grid grid-cols-5 gap-3">
                {contractor.attachments?.map((att: Attachment, idx: number) => (<div key={idx} className="text-center">
                  <label className="block text-xs text-gray-500 mb-1">{att.type}</label>
                  <span className="inline-block px-3 py-1.5 text-xs bg-gray-100 text-gray-600 rounded cursor-pointer hover:bg-gray-200">
                    <Download className="w-3 h-3 inline-block mr-1"/>
                    {att.name}
                  </span>
                </div>))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>)
  }

  const PoliceApprovalPanel = () => {
    const urlParams = new URLSearchParams(window.location.search)
    const contractorId = urlParams.get('id')
    const singleContractor = mockContracts.find(c => c.id === Number(contractorId))
    
    const contractors = singleContractor 
      ? mockContracts.filter(c => c.submitTime === singleContractor.submitTime)
      : []

    const [approvalResult, setApprovalResult] = useState<'approved' | 'rejected' | ''>('')
    const [approvalComment, setApprovalComment] = useState('')
    const [showSuccess, setShowSuccess] = useState(false)

    if (!singleContractor || contractors.length === 0) {
      return (<div className="bg-white rounded-lg shadow-sm p-8">
        <div className="text-center">
          <p className="text-gray-500">暂无备案详情</p>
          <button onClick={() => window.close()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg">关闭页面</button>
        </div>
      </div>)
    }

    const handleSubmit = () => {
      if (approvalResult === 'rejected' && !approvalComment.trim()) {
        alert('审批驳回时请填写审批意见')
        return
      }
      setShowSuccess(true)
    }

    if (showSuccess) {
      return (<div className="bg-white rounded-lg shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">审批结果</h2>
          <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            关闭
          </button>
        </div>
        <div className="p-8 text-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${approvalResult === 'approved' ? 'bg-green-100' : 'bg-red-100'}`}>
            {approvalResult === 'approved' ? (<CheckCircle className="w-8 h-8 text-green-600"/>) : (<XCircle className="w-8 h-8 text-red-600"/>)}
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">{approvalResult === 'approved' ? '审批通过' : '审批驳回'}</h3>
          <p className="text-gray-500 mb-6">您已成功{approvalResult === 'approved' ? '通过' : '驳回'}该承包商的入园报备申请</p>
          <button onClick={() => window.close()} className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">关闭页面</button>
        </div>
      </div>)
    }

    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">备案详情</h2>
        <div className="flex items-center gap-3">
          <button onClick={() => { window.location.href = `${window.location.origin}?page=approval` }} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            关闭
          </button>
        </div>
      </div>
      <div className="p-6">
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <span className="px-3 py-1 rounded-full text-sm bg-yellow-100 text-yellow-700">待核验</span>
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <Clock className="w-4 h-4"/> 提交时间：{singleContractor.submitTime}
            </span>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="flex flex-wrap items-center gap-4">
              {(singleContractor.approvalFlow || []).map((step, index) => {
                const isEnergyBureau = step.unit === '能源局'
                const displayResult = isEnergyBureau ? 'approved' : step.result
                const displayTime = isEnergyBureau ? '2026-06-02 10:00:00' : step.time
                
                return (<div key={step.step} className="flex items-center gap-3">
                  <div>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${displayResult === 'approved' ? 'bg-green-100 text-green-700' : displayResult === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                      {step.step}
                    </span>
                  </div>
                  <div className="min-w-[160px]">
                    <div className="text-sm font-medium text-gray-900">
                      {step.step === 1 ? '申请单位' : '核验单位'}：{step.unit}
                    </div>
                    {step.step === 1 && step.time && (<div className="text-sm text-gray-600">申请时间：{step.time}</div>)}
                    {step.step > 1 && (displayResult || isEnergyBureau) && (<>
                      <div className="text-sm text-gray-600">备案结果：{displayResult === 'approved' ? '通过' : '驳回'}</div>
                      <div className="text-sm text-gray-600">核验时间：{displayTime}</div>
                    </>)}
                    {step.step > 1 && !displayResult && !isEnergyBureau && (<div className="text-sm text-gray-400">待核验</div>)}
                  </div>
                  {index < (singleContractor.approvalFlow?.length || 0) - 1 && (<div className="flex items-center">
                    <ChevronRight className="w-5 h-5 text-gray-400"/>
                  </div>)}
                </div>)
              })}
            </div>
          </div>
        </div>

        {contractors.map((contractor, cIndex) => (
          <div key={contractor.id} className="border border-gray-200 rounded-lg p-6 bg-gray-50 mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-gray-700">承包商 {cIndex + 1}</span>
            </div>
            <div className="grid grid-cols-5 gap-4 mb-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">承包商名称</label>
                <p className="text-sm text-gray-900">{contractor.contractorName}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">统一社会信用代码</label>
                <p className="text-sm text-gray-900 font-mono">{contractor.creditCode || '-'}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">承包商类型</label>
                <p className="text-sm text-gray-900">{contractor.contractorType}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">总包/分包</label>
                <p className="text-sm text-gray-900">{contractor.isMain === '总包' ? '总包' : `分包(${contractor.parentCompany})`}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">备案有效期</label>
                <p className="text-sm text-gray-900">{contractor.validUntil || '-'}</p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">项目信息</h4>
              {contractor.projects?.map((project, pIndex) => (<div key={project.id} className="border border-gray-200 rounded-lg p-4 mb-3 bg-white">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-700">项目 {pIndex + 1}: {project.projectName}</span>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业内容</label>
                    <p className="text-sm text-gray-900">{project.workContent}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业地点</label>
                    <p className="text-sm text-gray-900">{project.workLocation || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业期限</label>
                    <p className="text-sm text-gray-900">{project.workPeriod}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">项目负责人</label>
                    <p className="text-sm text-gray-900">{project.projectManager} ({project.projectManagerPhone})</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">安全负责人</label>
                    <p className="text-sm text-gray-900">{project.safetyManager} ({project.safetyManagerPhone})</p>
                  </div>
                </div>
              </div>))}
            </div>

            <div className="border-t border-gray-200 pt-4 mt-4">
              <label className="block text-sm font-medium text-gray-500 mb-3">附件资料</label>
              <div className="grid grid-cols-5 gap-3">
                {contractor.attachments?.map((att, idx) => (<div key={idx} className="text-center">
                  <label className="block text-xs text-gray-500 mb-1">{att.type}</label>
                  <span className="inline-block px-3 py-1.5 text-xs bg-gray-100 text-gray-600 rounded cursor-pointer hover:bg-gray-200">
                    <Download className="w-3 h-3 inline-block mr-1"/>
                    {att.name}
                  </span>
                </div>))}
              </div>
            </div>
          </div>
        ))}

        <div className="border border-gray-200 rounded-lg p-6 bg-blue-50">
          <h4 className="text-sm font-medium text-blue-800 mb-4">审批操作</h4>
          <div className="flex gap-8 mb-4">
            <label className={`cursor-pointer flex items-center gap-2 ${approvalResult === 'approved' ? 'text-green-600 font-medium' : 'text-gray-700'}`}>
              <input type="radio" name="approvalResult" value="approved" checked={approvalResult === 'approved'} onChange={(e) => setApprovalResult(e.target.value as "" | "approved" | "rejected")} className="w-4 h-4" />
              审批通过
            </label>
            <label className={`cursor-pointer flex items-center gap-2 ${approvalResult === 'rejected' ? 'text-red-600 font-medium' : 'text-gray-700'}`}>
              <input type="radio" name="approvalResult" value="rejected" checked={approvalResult === 'rejected'} onChange={(e) => setApprovalResult(e.target.value as "" | "approved" | "rejected")} className="w-4 h-4" />
              审批驳回
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">审批意见{approvalResult === 'rejected' && <span className="text-red-500 ml-1">*</span>}</label>
            <textarea value={approvalComment} onChange={(e) => setApprovalComment(e.target.value)} placeholder="请输入审批意见..." className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" rows={3}/>
          </div>
          <button onClick={handleSubmit} disabled={!approvalResult} className="mt-4 w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed">
            提交
          </button>
        </div>
      </div>
    </div>)
  }

  const AdminApprovalPanel = () => {
    const urlParams = new URLSearchParams(window.location.search)
    const contractorId = urlParams.get('id')
    const singleContractor = mockContracts.find(c => c.id === Number(contractorId))
    
    const contractors = singleContractor 
      ? mockContracts.filter(c => c.companyName === singleContractor.companyName)
      : []

    const [approvalResult, setApprovalResult] = useState<'approved' | 'rejected' | ''>('')
    const [approvalComment, setApprovalComment] = useState('')
    const [showSuccess, setShowSuccess] = useState(false)

    if (!singleContractor || contractors.length === 0) {
      return (<div className="bg-white rounded-lg shadow-sm p-8">
        <div className="text-center">
          <p className="text-gray-500">暂无备案详情</p>
          <button onClick={() => window.close()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg">关闭页面</button>
        </div>
      </div>)
    }

    const handleSubmit = () => {
      if (approvalResult === 'rejected' && !approvalComment.trim()) {
        alert('审批驳回时请填写审批意见')
        return
      }
      setShowSuccess(true)
    }

    if (showSuccess) {
      return (<div className="bg-white rounded-lg shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">审批结果</h2>
          <button onClick={() => window.close()} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            关闭
          </button>
        </div>
        <div className="p-8 text-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${approvalResult === 'approved' ? 'bg-green-100' : 'bg-red-100'}`}>
            {approvalResult === 'approved' ? (<CheckCircle className="w-8 h-8 text-green-600"/>) : (<XCircle className="w-8 h-8 text-red-600"/>)}
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">{approvalResult === 'approved' ? '审批通过' : '审批驳回'}</h3>
          <p className="text-gray-500 mb-6">您已成功{approvalResult === 'approved' ? '通过' : '驳回'}该承包商的入园报备申请</p>
          <button onClick={() => window.close()} className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">关闭页面</button>
        </div>
      </div>)
    }

    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">备案详情</h2>
        <div className="flex items-center gap-3">
          <button onClick={() => { window.location.href = `${window.location.origin}?page=approval` }} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            关闭
          </button>
        </div>
      </div>
      <div className="p-6">
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <span className="px-3 py-1 rounded-full text-sm bg-yellow-100 text-yellow-700">待核验</span>
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <Clock className="w-4 h-4"/> 提交时间：{singleContractor.submitTime}
            </span>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="flex flex-wrap items-center gap-4">
              {(singleContractor.approvalFlow || []).map((step, index) => {
                const displayResult = step.result || ''
                const displayTime = step.time || ''
                
                return (<div key={step.step} className="flex items-center gap-3">
                  <div>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${displayResult === 'approved' ? 'bg-green-100 text-green-700' : displayResult === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                      {step.step}
                    </span>
                  </div>
                  <div className="min-w-[160px]">
                    <div className="text-sm font-medium text-gray-900">
                      {step.step === 1 ? '申请单位' : '核验单位'}：{step.unit}
                    </div>
                    {step.step === 1 && step.time && (<div className="text-sm text-gray-600">申请时间：{step.time}</div>)}
                    {step.step > 1 && displayResult && (<>
                      <div className="text-sm text-gray-600">核验结果：{displayResult === 'approved' ? '通过' : '驳回'}</div>
                      <div className="text-sm text-gray-600">核验时间：{displayTime}</div>
                    </>)}
                    {step.step > 1 && !displayResult && (<div className="text-sm text-gray-400">待核验</div>)}
                  </div>
                  {index < (singleContractor.approvalFlow?.length || 0) - 1 && (<div className="flex items-center">
                    <ChevronRight className="w-5 h-5 text-gray-400"/>
                  </div>)}
                </div>)
              })}
            </div>
          </div>
        </div>

        {contractors.map((contractor, cIndex) => (
          <div key={contractor.id} className="border border-gray-200 rounded-lg p-6 bg-gray-50 mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-gray-700">承包商 {cIndex + 1}</span>
            </div>
            <div className="grid grid-cols-5 gap-4 mb-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">承包商名称</label>
                <p className="text-sm text-gray-900">{contractor.contractorName}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">统一社会信用代码</label>
                <p className="text-sm text-gray-900 font-mono">{contractor.creditCode || '-'}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">承包商类型</label>
                <p className="text-sm text-gray-900">{contractor.contractorType}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">总包/分包</label>
                <p className="text-sm text-gray-900">{contractor.isMain === '总包' ? '总包' : `分包(${contractor.parentCompany})`}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">备案有效期</label>
                <p className="text-sm text-gray-900">{contractor.validUntil || '-'}</p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">项目信息</h4>
              {contractor.projects?.map((project, pIndex) => (<div key={project.id} className="border border-gray-200 rounded-lg p-4 mb-3 bg-white">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-700">项目 {pIndex + 1}: {project.projectName}</span>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业内容</label>
                    <p className="text-sm text-gray-900">{project.workContent}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业地点</label>
                    <p className="text-sm text-gray-900">{project.workLocation || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业期限</label>
                    <p className="text-sm text-gray-900">{project.workPeriod}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">项目负责人</label>
                    <p className="text-sm text-gray-900">{project.projectManager} ({project.projectManagerPhone})</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">安全负责人</label>
                    <p className="text-sm text-gray-900">{project.safetyManager} ({project.safetyManagerPhone})</p>
                  </div>
                </div>
              </div>))}
            </div>

            <div className="border-t border-gray-200 pt-4 mt-4">
              <label className="block text-sm font-medium text-gray-500 mb-3">附件资料</label>
              <div className="grid grid-cols-5 gap-3">
                {contractor.attachments?.map((att, idx) => (<div key={idx} className="text-center">
                  <label className="block text-xs text-gray-500 mb-1">{att.type}</label>
                  <span className="inline-block px-3 py-1.5 text-xs bg-gray-100 text-gray-600 rounded cursor-pointer hover:bg-gray-200">
                    <Download className="w-3 h-3 inline-block mr-1"/>
                    {att.name}
                  </span>
                </div>))}
              </div>
            </div>
          </div>
        ))}

        <div className="border border-gray-200 rounded-lg p-6 bg-blue-50">
          <h4 className="text-sm font-medium text-blue-800 mb-4">审批操作</h4>
          <div className="flex gap-8 mb-4">
            <label className={`cursor-pointer flex items-center gap-2 ${approvalResult === 'approved' ? 'text-green-600 font-medium' : 'text-gray-700'}`}>
              <input type="radio" name="approvalResult" value="approved" checked={approvalResult === 'approved'} onChange={(e) => setApprovalResult(e.target.value as "" | "approved" | "rejected")} className="w-4 h-4" />
              审批通过
            </label>
            <label className={`cursor-pointer flex items-center gap-2 ${approvalResult === 'rejected' ? 'text-red-600 font-medium' : 'text-gray-700'}`}>
              <input type="radio" name="approvalResult" value="rejected" checked={approvalResult === 'rejected'} onChange={(e) => setApprovalResult(e.target.value as "" | "approved" | "rejected")} className="w-4 h-4" />
              审批驳回
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">审批意见{approvalResult === 'rejected' && <span className="text-red-500 ml-1">*</span>}</label>
            <textarea value={approvalComment} onChange={(e) => setApprovalComment(e.target.value)} placeholder="请输入审批意见..." className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" rows={3}/>
          </div>
          <button onClick={handleSubmit} disabled={!approvalResult} className="mt-4 w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed">
            提交
          </button>
        </div>
      </div>
    </div>)
  }

  const AdminDetailPanel = () => {
    const urlParams = new URLSearchParams(window.location.search)
    const companyName = urlParams.get('companyName')
    
    const contractors = companyName 
      ? mockContracts.filter(c => c.companyName === decodeURIComponent(companyName))
      : []

    const singleContractor = contractors[0]

    if (!singleContractor || contractors.length === 0) {
      return (<div className="bg-white rounded-lg shadow-sm p-8">
        <div className="text-center">
          <p className="text-gray-500">暂无备案详情</p>
          <button onClick={() => window.close()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg">关闭页面</button>
        </div>
      </div>)
    }

    const getApprovalStage = (contractor: Contractor) => {
      const approvalFlow = contractor.approvalFlow || []
      const energyBureauStep = approvalFlow.find(s => s.unit === '能源局')
      
      if (!energyBureauStep?.result) return 'pending'
      if (energyBureauStep.result === 'approved') return 'passed'
      return 'reviewed'
    }

    const getStatusText = () => {
      const stage = getApprovalStage(singleContractor)
      if (stage === 'passed') return '已通过'
      return '已审批'
    }

    const getStatusClass = () => {
      return 'bg-green-100 text-green-700'
    }

    return (<div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">备案详情</h2>
        <div className="flex items-center gap-3">
          <button onClick={() => { window.location.href = `${window.location.origin}?page=adminApprovalList` }} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            关闭
          </button>
        </div>
      </div>
      <div className="p-6">
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <span className={`px-3 py-1 rounded-full text-sm ${getStatusClass()}`}>{getStatusText()}</span>
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <Clock className="w-4 h-4"/> 提交时间：{singleContractor.submitTime}
            </span>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="flex flex-wrap items-center gap-4">
              {(singleContractor.approvalFlow || []).map((step, index) => {
                const displayResult = step.result || ''
                const displayTime = step.time || ''
                
                return (<div key={step.step} className="flex items-center gap-3">
                  <div>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${displayResult === 'approved' ? 'bg-green-100 text-green-700' : displayResult === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                      {step.step}
                    </span>
                  </div>
                  <div className="min-w-[160px]">
                    <div className="text-sm font-medium text-gray-900">
                      {step.step === 1 ? '申请单位' : '审批单位'}：{step.unit}
                    </div>
                    {step.step === 1 && step.time && (<div className="text-sm text-gray-600">申请时间：{step.time}</div>)}
                    {step.step > 1 && displayResult && (<>
                      <div className="text-sm text-gray-600">审批结果：{displayResult === 'approved' ? '通过' : '驳回'}</div>
                      <div className="text-sm text-gray-600">审批时间：{displayTime}</div>
                    </>)}
                    {step.step > 1 && !displayResult && (<div className="text-sm text-gray-400">待审批</div>)}
                  </div>
                  {index < (singleContractor.approvalFlow?.length || 0) - 1 && (<div className="flex items-center">
                    <ChevronRight className="w-5 h-5 text-gray-400"/>
                  </div>)}
                </div>)
              })}
            </div>
          </div>
        </div>

        {contractors.map((contractor, cIndex) => (
          <div key={contractor.id} className="border border-gray-200 rounded-lg p-6 bg-gray-50 mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-gray-700">承包商 {cIndex + 1}</span>
            </div>
            <div className="grid grid-cols-5 gap-4 mb-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">承包商名称</label>
                <p className="text-sm text-gray-900">{contractor.contractorName}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">统一社会信用代码</label>
                <p className="text-sm text-gray-900 font-mono">{contractor.creditCode || '-'}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">承包商类型</label>
                <p className="text-sm text-gray-900">{contractor.contractorType}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">总包/分包</label>
                <p className="text-sm text-gray-900">{contractor.isMain === '总包' ? '总包' : `分包(${contractor.parentCompany})`}</p>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">备案有效期</label>
                <p className="text-sm text-gray-900">{contractor.validUntil || '-'}</p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">项目信息</h4>
              {contractor.projects?.map((project, pIndex) => (<div key={project.id} className="border border-gray-200 rounded-lg p-4 mb-3 bg-white">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-700">项目 {pIndex + 1}: {project.projectName}</span>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业内容</label>
                    <p className="text-sm text-gray-900">{project.workContent}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业地点</label>
                    <p className="text-sm text-gray-900">{project.workLocation || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业期限</label>
                    <p className="text-sm text-gray-900">{project.workPeriod}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">项目负责人</label>
                    <p className="text-sm text-gray-900">{project.projectManager} ({project.projectManagerPhone})</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">安全负责人</label>
                    <p className="text-sm text-gray-900">{project.safetyManager} ({project.safetyManagerPhone})</p>
                  </div>
                </div>
              </div>))}
            </div>

            <div className="border-t border-gray-200 pt-4 mt-4">
              <label className="block text-sm font-medium text-gray-500 mb-3">附件资料</label>
              <div className="grid grid-cols-5 gap-3">
                {contractor.attachments?.map((att, idx) => (<div key={idx} className="text-center">
                  <label className="block text-xs text-gray-500 mb-1">{att.type}</label>
                  <span className="inline-block px-3 py-1.5 text-xs bg-gray-100 text-gray-600 rounded cursor-pointer hover:bg-gray-200">
                    <Download className="w-3 h-3 inline-block mr-1"/>
                    {att.name}
                  </span>
                </div>))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>)
  }

  const ContractorsPanel = () => {
    const approvedContracts = mockContracts.filter(c => c.status === 'approved')
    
    const filteredContracts = approvedContracts.filter(c => {
      if (searchContractor && !c.contractorName.includes(searchContractor)) return false
      if (searchCompany && !c.companyName.includes(searchCompany)) return false
      if (filterType && c.contractorType !== filterType) return false
      if (filterMain && c.isMain !== filterMain) return false
      return true
    })

    const [currentPageCP, setCurrentPageCP] = useState(1)
    const [pageSizeCP, setPageSizeCP] = useState(10)
    const totalPagesCP = Math.ceil(filteredContracts.length / pageSizeCP)
    const paginatedContracts = filteredContracts.slice((currentPageCP - 1) * pageSizeCP, currentPageCP * pageSizeCP)

    const totalCount = approvedContracts.length
    const mainCount = approvedContracts.filter(c => c.isMain === '总包').length
    const subCount = approvedContracts.filter(c => c.isMain === '分包').length
    
    const typeCounts: Record<string, number> = {}
    const types = ['施工作业', '设备安装', '技术改造', '机械租赁', '交通运输', '运营维护', '监理服务']
    types.forEach(type => {
      typeCounts[type] = approvedContracts.filter(c => c.contractorType === type).length
    })

    const companyProjectCount: Record<string, number> = {}
    approvedContracts.forEach(c => {
      const companies = c.companyNames || [c.companyName]
      const projectCount = c.projects?.length || 0
      companies.forEach(company => {
        if (!companyProjectCount[company]) companyProjectCount[company] = 0
        companyProjectCount[company] += projectCount
      })
    })
    const topCompanyByProjects = Object.entries(companyProjectCount).sort((a, b) => b[1] - a[1])[0] || ['', 0]

    const topContractorByProjects = approvedContracts.reduce((prev, curr) => {
      const prevProjects = prev.projects?.length || 0
      const currProjects = curr.projects?.length || 0
      return currProjects > prevProjects ? curr : prev
    }, approvedContracts[0] || { contractorName: '', projects: [] })

    const companyContractorCount: Record<string, number> = {}
    approvedContracts.forEach(c => {
      const companies = c.companyNames || [c.companyName]
      companies.forEach(company => {
        if (!companyContractorCount[company]) companyContractorCount[company] = 0
        companyContractorCount[company]++
      })
    })
    const topCompanyByContractors = Object.entries(companyContractorCount).sort((a, b) => b[1] - a[1])[0] || ['', 0]

    const topContractorByCompanies = approvedContracts.reduce((prev, curr) => {
      const prevCompanies = (prev.companyNames || [prev.companyName]).length
      const currCompanies = (curr.companyNames || [curr.companyName]).length
      return currCompanies > prevCompanies ? curr : prev
    }, approvedContracts[0] || { contractorName: '', companyNames: [], companyName: '' })

    return (<div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">园区承包商</h2>
          <div className="text-sm text-gray-500">承包商个数: <span className="font-bold text-gray-900">{totalCount}</span> (总包{mainCount}个, 分包{subCount}个)</div>
        </div>
        <div className="p-4">
          <div className="flex gap-4">
            <div className="flex-1 bg-green-50 rounded-lg p-4 text-center">
              <div className="text-sm text-green-600">施工作业</div>
              <div className="text-2xl font-bold text-green-700">{typeCounts['施工作业']}</div>
            </div>
            <div className="flex-1 bg-purple-50 rounded-lg p-4 text-center">
              <div className="text-sm text-purple-600">设备安装</div>
              <div className="text-2xl font-bold text-purple-700">{typeCounts['设备安装']}</div>
            </div>
            <div className="flex-1 bg-yellow-50 rounded-lg p-4 text-center">
              <div className="text-sm text-yellow-600">技术改造</div>
              <div className="text-2xl font-bold text-yellow-700">{typeCounts['技术改造']}</div>
            </div>
            <div className="flex-1 bg-red-50 rounded-lg p-4 text-center">
              <div className="text-sm text-red-600">机械租赁</div>
              <div className="text-2xl font-bold text-red-700">{typeCounts['机械租赁']}</div>
            </div>
            <div className="flex-1 bg-teal-50 rounded-lg p-4 text-center">
              <div className="text-sm text-teal-600">交通运输</div>
              <div className="text-2xl font-bold text-teal-700">{typeCounts['交通运输']}</div>
            </div>
            <div className="flex-1 bg-indigo-50 rounded-lg p-4 text-center">
              <div className="text-sm text-indigo-600">运营维护</div>
              <div className="text-2xl font-bold text-indigo-700">{typeCounts['运营维护']}</div>
            </div>
            <div className="flex-1 bg-pink-50 rounded-lg p-4 text-center">
              <div className="text-sm text-pink-600">监理服务</div>
              <div className="text-2xl font-bold text-pink-700">{typeCounts['监理服务']}</div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600">在办项目最多的企业</div>
              <div className="text-xl font-bold text-gray-800">{topCompanyByProjects[0]} ({topCompanyByProjects[1]}个项目)</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600">在办项目最多的承包商</div>
              <div className="text-xl font-bold text-gray-800">{topContractorByProjects.contractorName} ({topContractorByProjects.projects?.length || 0}个项目)</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600">备案承包商最多的企业</div>
              <div className="text-xl font-bold text-gray-800">{topCompanyByContractors[0]} ({topCompanyByContractors[1]}个承包商)</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600">服务企业最多的承包商</div>
              <div className="text-xl font-bold text-gray-800">{topContractorByCompanies.contractorName} ({(topContractorByCompanies.companyNames || [topContractorByCompanies.companyName]).length}个企业)</div>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-wrap gap-3">
            <input type="text" value={searchContractor} onChange={(e) => { setSearchContractor(e.target.value); setCurrentPageCP(1) }} placeholder="搜索承包商名称" className="px-3 py-2 border border-gray-200 rounded-lg text-sm w-48"/>
            <input type="text" value={searchCompany} onChange={(e) => { setSearchCompany(e.target.value); setCurrentPageCP(1) }} placeholder="搜索企业名称" className="px-3 py-2 border border-gray-200 rounded-lg text-sm w-48"/>
            <select value={filterType} onChange={(e) => { setFilterType(e.target.value); setCurrentPageCP(1) }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option value="">全部类型</option>
              <option value="施工作业">施工作业</option>
              <option value="设备安装">设备安装</option>
              <option value="技术改造">技术改造</option>
              <option value="机械租赁">机械租赁</option>
              <option value="交通运输">交通运输</option>
              <option value="运营维护">运营维护</option>
              <option value="监理服务">监理服务</option>
            </select>
            <select value={filterMain} onChange={(e) => { setFilterMain(e.target.value); setCurrentPageCP(1) }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option value="">总包/分包</option>
              <option value="总包">总包</option>
              <option value="分包">分包</option>
            </select>
            <button onClick={() => { setSearchContractor(''); setSearchCompany(''); setFilterType(''); setFilterMain(''); setCurrentPageCP(1) }} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm">重置</button>
          </div>
        </div>
        <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">承包商名称</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">类型</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">总包/分包</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">备案企业个数</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">备案企业名称</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">项目个数</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">备案有效期</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedContracts.map(contractor => {
              const companies = contractor.companyNames || [contractor.companyName]
              return (<tr key={contractor.id}>
                <td className="px-4 py-4">{contractor.contractorName}</td>
                <td className="px-4 py-4"><span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">{contractor.contractorType}</span></td>
                <td className="px-4 py-4"><span className={`px-2 py-1 text-xs rounded-full ${contractor.isMain === '总包' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{contractor.isMain}{contractor.parentCompany ? `(${contractor.parentCompany})` : ''}</span></td>
                <td className="px-4 py-4">{companies.length}</td>
                <td className="px-4 py-4 flex flex-wrap gap-1">
                  {companies.map((company) => (<button key={company} onClick={() => { setSelectedContractor({ ...contractor, companyName: company }); setShowProjectsModal(true) }} className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700 hover:bg-blue-200">
                    {company}
                  </button>))}
                </td>
                <td className="px-4 py-4"><button onClick={() => { setSelectedContractor(contractor); setShowProjectsModal(true) }} className="text-blue-600 hover:text-blue-700 font-medium">{contractor.projects?.length || 0}</button></td>
                <td className="px-4 py-4">{contractor.validUntil || '-'}</td>
              </tr>)
            })}
          </tbody>
        </table>
        </div>
        {totalPagesCP > 1 && (<div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">每页显示</span>
            <select value={pageSizeCP} onChange={(e) => { setPageSizeCP(Number(e.target.value)); setCurrentPageCP(1) }} className="px-3 py-1 border border-gray-200 rounded text-sm">
              <option value={10}>10</option>
              <option value={50}>50</option>
            </select>
            <span className="text-sm text-gray-500">条</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setCurrentPageCP(p => Math.max(1, p - 1))} disabled={currentPageCP === 1} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">上一页</button>
            {Array.from({ length: Math.min(5, totalPagesCP) }, (_, i) => {
              const startPage = Math.max(1, currentPageCP - 2)
              return startPage + i
            }).filter(p => p <= totalPagesCP).map(page => (<button key={page} onClick={() => setCurrentPageCP(page)} className={`px-3 py-1.5 text-sm rounded transition-colors ${currentPageCP === page ? 'bg-blue-600 text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>{page}</button>))}
            <button onClick={() => setCurrentPageCP(p => Math.min(totalPagesCP, p + 1))} disabled={currentPageCP === totalPagesCP} className="px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">下一页</button>
          </div>
        </div>)}
      </div>
    </div>)
  }

  const renderContent = () => {
    switch (activeMenu) {
      case 'dashboard': return <DashboardPanel />
      case 'contractorDetail': return <ContractorDetailPanel />
      case 'parkContractorDetail': return <ParkContractorDetailPanel />
      case 'apply': return <ApplyPanel />
      case 'applyAdd': return <ApplyAddPage />
      case 'applyDetail': return <ApplyDetailPage />
      case 'trainingDetail': return <TrainingDetailPage />
      case 'scoreDetail': return <ScoreDetailPage />
      case 'myContractors': return <MyContractorsPanel />
      case 'training': return <TrainingPanel />
      case 'trainingFolderDetail': return <TrainingFolderDetailPage />
      case 'trainingMaterialDetail': return <TrainingMaterialDetailPage />
      case 'score': return <ScorePanel />
      case 'policeApprovalList': return <PoliceApprovalListPanel />
      case 'adminApprovalList': return <AdminApprovalListPanel />
      case 'policeApproval': return <PoliceApprovalPanel />
      case 'adminApproval': return <AdminApprovalPanel />
      case 'contractors': return <ContractorsPanel />
      case 'detail': return <ApplyDetailPage />
      case 'policeDetail': return <PoliceDetailPanel />
      case 'adminDetail': return <AdminDetailPanel />
      default: return null
    }
  }

  return (<div className="min-h-screen bg-[#f4f6fa] flex flex-col">
    <header className="bg-blue-600 text-white py-3.5 px-6 flex items-center justify-between fixed top-0 left-0 right-0 z-50 shadow-sm">
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveMenu('dashboard')}>
        <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
          <Building className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-lg font-bold leading-tight">大亚湾石化区</h1>
          <h2 className="text-xs text-blue-200">承包商管理平台</h2>
        </div>
      </div>
      <div className="relative">
        <button onClick={() => setShowRoleDropdown(!showRoleDropdown)} className="flex items-center gap-2 px-4 py-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors">
          <User className="w-5 h-5" />
          <span>{roles.find(r => r.key === currentRole)?.name}</span>
          {showRoleDropdown ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showRoleDropdown && (<div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50 min-w-[160px]">
          {roles.map(role => (<button key={role.key} onClick={() => handleRoleChange(role.key)} className={`block w-full px-4 py-2 text-left text-sm ${currentRole === role.key ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}>
            {role.name}
          </button>))}
        </div>)}
      </div>
    </header>

    <div className="flex flex-1 pt-16">
      {activeMenu !== 'dashboard' && (
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-[calc(100vh-4rem)] sticky top-16">
          <nav className="flex-1 p-4 space-y-1">
            {menus.map(item => {
              const getIcon = () => {
                switch (item.key) {
                  case 'dashboard': return <LayoutDashboard className="w-5 h-5" />
                  case 'apply': return <FileText className="w-5 h-5" />
                  case 'policeApprovalList': return <FileCheck className="w-5 h-5" />
                  case 'adminApprovalList': return <FileCheck className="w-5 h-5" />
                  case 'training': return <BookOpen className="w-5 h-5" />
                  case 'score': return <ClipboardList className="w-5 h-5" />
                  case 'myContractors': return <Users className="w-5 h-5" />
                  case 'contractors': return <Users className="w-5 h-5" />
                  default: return <Building className="w-5 h-5" />
                }
              }
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveMenu(item.key)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeMenu === item.key ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  {getIcon()}
                  {item.name}
                </button>
              )
            })}
          </nav>
        </aside>
      )}

      <main className={`flex-1 overflow-auto ${activeMenu === 'dashboard' ? 'p-6' : 'p-6'}`}>
        {renderContent()}
      </main>
    </div>
    {showProjectsModal && selectedContractor && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">项目列表 - {selectedContractor.contractorName}</h3>
          <button onClick={() => setShowProjectsModal(false)} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5"/>
          </button>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {selectedContractor.projects.map((project, index) => (
              <div key={project.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-gray-900">项目 {index + 1}: {project.projectName}</span>
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">备案企业: {selectedContractor.companyName}</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业内容</label>
                    <p className="text-sm text-gray-900">{project.workContent}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">作业期限</label>
                    <p className="text-sm text-gray-900">{project.workPeriod}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">项目负责人</label>
                    <p className="text-sm text-gray-900">{project.projectManager}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">联系方式</label>
                    <p className="text-sm text-gray-900 flex items-center gap-1">
                      <Phone className="w-3 h-3"/> {project.projectManagerPhone}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">安全负责人</label>
                    <p className="text-sm text-gray-900">{project.safetyManager}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">联系方式</label>
                    <p className="text-sm text-gray-900 flex items-center gap-1">
                      <Phone className="w-3 h-3"/> {project.safetyManagerPhone}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-end">
            <button onClick={() => setShowProjectsModal(false)} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>)}

    {showScoreModal && selectedScoreRecord && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">考核打分详情</h3>
          <button onClick={() => setShowScoreModal(false)} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5"/>
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div className="border border-gray-200 rounded-lg">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <h4 className="text-sm font-medium text-gray-700">扣分规则（参考）</h4>
            </div>
            <div className="max-h-40 overflow-y-auto p-4">
              <div className="space-y-2 text-xs text-gray-600">
                <p><strong>（一）</strong>在石化区内发生重大或以上安全生产事故的，扣100分，永久红牌；</p>
                <p><strong>（二）</strong>在石化区内发生较大安全生产事故的，扣40分；</p>
                <p><strong>（三）</strong>在石化区内发生一般安全生产事故的，扣20分；</p>
                <p><strong>（四）</strong>承包商员工在石化区内有涉嫌违法犯罪行为，并被公安部门立案处罚的，1次扣20分；</p>
                <p><strong>（五）</strong>承包商在石化区内有违法生态环境法律法规的行为，1次扣20分；</p>
                <p><strong>（六）</strong>上级政府部门现场检查发现存在安全隐患，被通报批评的，1次扣10分；</p>
                <p><strong>（七）</strong>因项目原因引发上访、群体事件或其他影响恶劣事件的，1次扣10分；</p>
                <p><strong>（八）</strong>现场检查发现承包商如下安全隐患的，视情况1次扣3-5分；</p>
                <p><strong>（九）</strong>承包商未按时完成安全隐患整改的，1次扣5分；</p>
                <p><strong>（十）</strong>承包商员工携带危险品或明令禁止入园物品进入石化区的，1次扣5分；</p>
              </div>
            </div>
          </div>

          <div className={`grid gap-6 ${currentRole === 'enterprise' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'}`}>
            <div className={`space-y-6 ${currentRole !== 'enterprise' ? 'lg:col-span-2' : ''}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">承包商名称</label>
                  <p className="text-gray-900 font-medium">{selectedScoreRecord.contractorName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">考核周期</label>
                  <p className="text-gray-900">{selectedScoreRecord.cycle}</p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-gray-700">扣分项</h4>
                  <button onClick={() => {
                    setSelectedScoreRecord({
                      ...selectedScoreRecord,
                      deductions: [...selectedScoreRecord.deductions, { item: '', score: 0 }]
                    })
                  }} className="text-sm text-blue-600 flex items-center gap-1">
                    <Plus className="w-4 h-4"/> 添加扣分事项
                  </button>
                </div>
                <div className="space-y-3">
                  {selectedScoreRecord.deductions.length === 0 && (<div className="border border-dashed border-gray-200 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">扣分事项 <span className="text-red-500">*</span></label>
                        <input type="text" value="" onChange={(e) => {
                          setSelectedScoreRecord({
                            ...selectedScoreRecord,
                            deductions: [{ item: e.target.value, score: 0 }]
                          })
                        }} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="请输入扣分事项"/>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">扣分值 <span className="text-red-500">*</span></label>
                        <input type="number" min="0" max="100" value="" onChange={(e) => {
                          setSelectedScoreRecord({
                            ...selectedScoreRecord,
                            deductions: [{ item: '', score: parseInt(e.target.value) || 0 }]
                          })
                        }} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="请输入扣分值"/>
                      </div>
                    </div>
                  </div>)}
                  {selectedScoreRecord.deductions.map((ded, index) => (<div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="col-span-2">
                        <label className="block text-xs text-gray-500 mb-1">扣分事项 <span className="text-red-500">*</span></label>
                        <input type="text" value={ded.item} onChange={(e) => {
                          const newDeductions = [...selectedScoreRecord.deductions]
                          newDeductions[index] = { ...newDeductions[index], item: e.target.value }
                          setSelectedScoreRecord({ ...selectedScoreRecord, deductions: newDeductions })
                        }} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="请输入扣分事项"/>
                      </div>
                      <div className="flex flex-col">
                        <label className="block text-xs text-gray-500 mb-1">扣分值 <span className="text-red-500">*</span></label>
                        <div className="flex items-center gap-2">
                          <input type="number" min="0" max="100" value={ded.score || ''} onChange={(e) => {
                            const newDeductions = [...selectedScoreRecord.deductions]
                            newDeductions[index] = { ...newDeductions[index], score: parseInt(e.target.value) || 0 }
                            setSelectedScoreRecord({ ...selectedScoreRecord, deductions: newDeductions })
                          }} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="扣分值"/>
                          <button onClick={() => {
                            const newDeductions = selectedScoreRecord.deductions.filter((_, i) => i !== index)
                            setSelectedScoreRecord({ ...selectedScoreRecord, deductions: newDeductions })
                          }} className="text-gray-400 hover:text-red-600 p-1">
                            <Trash2 className="w-4 h-4"/>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">考核指标说明</h4>
                  <div className="text-xs text-gray-600 space-y-2">
                    <p><strong>绿牌</strong>：85分及以上</p>
                    <p><strong>黄牌</strong>：60分及以上，85分以下</p>
                    <p><strong>红牌</strong>：60分以下</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">得分计算</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">最终得分</label>
                      <input type="number" min="0" max="100" value={selectedScoreRecord.score || (selectedScoreRecord.deductions.some(d => d.item || d.score > 0) ? Math.max(0, 100 - selectedScoreRecord.deductions.reduce((sum, d) => sum + (d.score || 0), 0)) : '')} onChange={(e) => {
                        setSelectedScoreRecord({ ...selectedScoreRecord, score: parseInt(e.target.value) || null })
                      }} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-center text-xl font-bold" placeholder="得分"/>
                    </div>
                    {(selectedScoreRecord.score !== null || selectedScoreRecord.deductions.some(d => d.item || d.score > 0)) && (<div className="mt-2">
                      <div className={`flex items-center justify-center gap-2 py-2 rounded-lg ${(selectedScoreRecord.score ?? Math.max(0, 100 - selectedScoreRecord.deductions.reduce((sum, d) => sum + (d.score || 0), 0))) >= 85 ? 'bg-green-100' : (selectedScoreRecord.score ?? Math.max(0, 100 - selectedScoreRecord.deductions.reduce((sum, d) => sum + (d.score || 0), 0))) >= 60 ? 'bg-yellow-100' : 'bg-red-100'}`}>
                        {(selectedScoreRecord.score ?? Math.max(0, 100 - selectedScoreRecord.deductions.reduce((sum, d) => sum + (d.score || 0), 0))) >= 85 ? (<><span className="w-3 h-3 bg-green-500 rounded-full"></span><span className="text-green-700 font-medium text-sm">绿牌</span></>) : (selectedScoreRecord.score ?? Math.max(0, 100 - selectedScoreRecord.deductions.reduce((sum, d) => sum + (d.score || 0), 0))) >= 60 ? (<><span className="w-3 h-3 bg-yellow-500 rounded-full"></span><span className="text-yellow-700 font-medium text-sm">黄牌</span></>) : (<><span className="w-3 h-3 bg-red-500 rounded-full"></span><span className="text-red-700 font-medium text-sm">红牌</span></>)}
                      </div>
                    </div>)}
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg">
                <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700">附件材料</h4>
                </div>
                <div className="border-b border-dashed border-gray-200 p-6 text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Upload className="w-6 h-6 text-gray-400"/>
                    <span className="text-gray-500">点击或拖拽上传附件</span>
                  </div>
                </div>
                {selectedScoreRecord.attachments.length > 0 && (<div className="p-4 space-y-2">
                  {selectedScoreRecord.attachments.map((att, index) => (<div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-400"/>
                      <span className="text-sm text-gray-700">{att.name}</span>
                    </div>
                    <button className="text-blue-600 text-xs">删除</button>
                  </div>))}
                </div>)}
              </div>

            </div>

            {currentRole !== 'enterprise' && (<div className="space-y-6 lg:col-span-1">
              <div className="border border-gray-200 rounded-lg">
                <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700">企业打分记录</h4>
                </div>
                <div className="p-4 space-y-3">
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-blue-800">大亚湾石化工程有限公司</span>
                      <span className="px-2 py-0.5 bg-blue-200 text-blue-800 text-xs rounded-full">88分</span>
                    </div>
                    <div className="text-xs text-blue-600 space-y-1">
                      <p>扣分项：高处作业不使用安全带</p>
                      <p>扣分：-3分</p>
                    </div>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-blue-800">中海壳牌</span>
                      <span className="px-2 py-0.5 bg-blue-200 text-blue-800 text-xs rounded-full">92分</span>
                    </div>
                    <div className="text-xs text-blue-600 space-y-1">
                      <p>扣分项：无</p>
                    </div>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-blue-800">惠州炼油厂</span>
                      <span className="px-2 py-0.5 bg-yellow-200 text-yellow-800 text-xs rounded-full">78分</span>
                    </div>
                    <div className="text-xs text-blue-600 space-y-1">
                      <p>扣分项：违章作业</p>
                      <p>扣分：-3分</p>
                      <p>扣分项：擅自脱岗</p>
                      <p>扣分：-3分</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>)}
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
            <button onClick={() => setShowScoreModal(false)} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              取消
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
              提交考核
            </button>
          </div>
        </div>
      </div>
    </div>)}

    {showTrainingDetailModal && selectedTraining && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">{selectedTraining.name}</h3>
          <button onClick={() => setShowTrainingDetailModal(false)} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5"/>
          </button>
        </div>
        <div className="p-6">
          {selectedTraining.type === 'video' && selectedTraining.url && (<div className="bg-gray-900 rounded-lg overflow-hidden mb-4">
            <video controls className="w-full max-h-[400px]" poster={selectedTraining.cover}>
              <source src={selectedTraining.url} type="video/mp4"/>
            </video>
          </div>)}
          {selectedTraining.type === 'image' && selectedTraining.cover && (<div className="mb-4">
            <img src={selectedTraining.cover} alt="" className="w-full rounded-lg"/>
          </div>)}
          {selectedTraining.type === 'document' && (<div className="bg-gray-100 rounded-lg p-12 text-center mb-4">
            <FileText className="w-20 h-20 text-gray-300 mx-auto mb-4"/>
            <p className="text-gray-500">文档预览</p>
          </div>)}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-1"><Clock className="w-4 h-4"/> {selectedTraining.uploadTime}</span>
              <span className="flex items-center gap-1"><Eye className="w-4 h-4"/> 查看 {selectedTraining.viewCount} 次</span>
              <span className="flex items-center gap-1"><Download className="w-4 h-4"/> 下载 {selectedTraining.downloadCount} 次</span>
            </div>
            {selectedTraining.type !== 'video' && (<button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <Download className="w-4 h-4"/> 下载
            </button>)}
          </div>
        </div>
      </div>
    </div>)}

    {showViewRecordsModal && selectedTraining && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">{recordType === 'view' ? '查看记录' : '下载记录'}</h3>
          <button onClick={() => setShowViewRecordsModal(false)} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5"/>
          </button>
        </div>
        <div className="p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">资料名称</label>
            <p className="text-gray-900">{selectedTraining.name}</p>
          </div>
          <div className="border border-gray-200 rounded-lg">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">账号名称</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">单位</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">浏览时间</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(recordType === 'view' ? selectedTraining.views : selectedTraining.downloads).map((record, index) => (
                  <tr key={index}>
                    <td className="px-4 py-3 text-sm text-gray-900">{record.account}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{record.unit}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{record.time}</td>
                  </tr>
                ))}
                {((recordType === 'view' ? selectedTraining.views : selectedTraining.downloads).length === 0) && (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-gray-500">暂无记录</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-end">
            <button onClick={() => setShowViewRecordsModal(false)} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>)}

  </div>)
}

export default App