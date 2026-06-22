export type Role = 'enterprise' | 'police' | 'government' | 'admin'

export interface ProjectInfo {
  id: number
  projectName: string
  workContent: string
  workLocation: string
  workPeriod: string
  projectManager: string
  projectManagerPhone: string
  safetyManager: string
  safetyManagerPhone: string
}

export interface Attachment {
  type: string
  name: string
  file?: File
}

export interface ApprovalStep {
  step: number
  unit: string
  result?: 'approved' | 'rejected'
  time?: string
  comment?: string
}

export interface Contractor {
  id: number
  companyName: string
  companyNames?: string[]
  contractorName: string
  creditCode: string
  contractorType: '施工作业' | '设备安装' | '技术改造' | '机械租赁' | '交通运输' | '运营维护' | '监理服务' | '其他'
  isMain: '总包' | '分包'
  parentCompany?: string
  contactPerson?: string
  contactPhone?: string
  projects: ProjectInfo[]
  attachments: Attachment[]
  submitTime: string
  status: 'pending' | 'approved' | 'rejected'
  validUntil?: string
  approvalFlow?: ApprovalStep[]
}

export interface NewContractorEntry {
  id: number
  contractorName: string
  creditCode: string
  contractorType: '施工作业' | '设备安装' | '技术改造' | '机械租赁' | '交通运输' | '运营维护' | '监理服务' | '其他' | ''
  isMain: '总包' | '分包'
  parentCompany: string
  contactPerson: string
  contactPhone: string
  projects: ProjectInfo[]
}

export interface TrainingMaterial {
  id: number
  name: string
  type: 'document' | 'image' | 'video'
  uploadTime: string
  viewCount: number
  downloadCount: number
  url?: string
  cover?: string
  description?: string
  attachments?: { name: string; type: string }[]
  views: { account: string; unit: string; time: string }[]
  downloads: { account: string; unit: string; time: string }[]
}

export interface EnterpriseScore {
  id: number
  enterpriseName: string
  totalDeduction: number
  deductions: { item: string; score: number }[]
}

export interface GovernmentScore {
  id: number
  unitName: string
  totalDeduction: number
  deductions: { item: string; score: number }[]
}

export interface ScoreRecord {
  id: number
  companyName: string
  contractorName: string
  creditCode: string
  isMain: '总包' | '分包'
  parentCompany?: string
  cycle: string
  status: 'scored' | 'unscored'
  score: number | null
  rating: 'green' | 'yellow' | 'red' | null
  deductions: { item: string; score: number; attachment?: string }[]
  attachments: { name: string; type: string }[]
  enterpriseScores?: EnterpriseScore[]
  governmentScores?: GovernmentScore[]
}
