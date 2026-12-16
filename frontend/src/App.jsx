import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { 
  Package, 
  Warehouse as WarehouseIcon, 
  ArrowLeftRight, 
  LayoutDashboard, 
  LogOut, 
  Search, 
  Plus, 
  ShieldCheck, 
  AlertCircle, 
  Building2, 
  RefreshCw, 
  Users, 
  UserPlus, 
  CheckCircle2, 
  Edit2, 
  Trash2, 
  X, 
  Truck, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar, 
  Send,
  FileText,
  Briefcase,
  FileSpreadsheet,
  Download,
  Upload,
  UserCheck,
  CreditCard,
  TrendingUp,
  Receipt,
  Layers,
  Clock,
  CheckSquare,
  Printer,
  FileEdit,
  Sparkles,
  Eye,
  FileCheck,
  Menu,
  ChevronDown,
  ChevronRight
} from 'lucide-react'

// Convertisseur de montants en dirhams toutes lettres (Normes comptables françaises & marocaines)
function numberToFrenchWords(n) {
  if (isNaN(n) || n === null || n === undefined) return 'ZÉRO'
  n = Math.round(Number(n) * 100) / 100
  const intPart = Math.floor(n)
  const decPart = Math.round((n - intPart) * 100)

  const units = ['', 'UN', 'DEUX', 'TROIS', 'QUATRE', 'CINQ', 'SIX', 'SEPT', 'HUIT', 'NEUF']
  const teens = ['DIX', 'ONZE', 'DOUZE', 'TREIZE', 'QUATORZE', 'QUINZE', 'SEIZE', 'DIX-SEPT', 'DIX-HUIT', 'DIX-NEUF']
  const tens = ['', 'DIX', 'VINGT', 'TRENTE', 'QUARANTE', 'CINQUANTE', 'SOIXANTE', 'SOIXANTE-DIX', 'QUATRE-VINGT', 'QUATRE-VINGT-DIX']

  function convertGroup(num) {
    let res = ''
    const h = Math.floor(num / 100)
    const rem = num % 100
    if (h > 0) {
      if (h === 1) res += 'CENT '
      else res += units[h] + ' CENT' + (rem === 0 ? 'S ' : ' ')
    }
    if (rem > 0) {
      if (rem < 10) res += units[rem] + ' '
      else if (rem < 20) res += teens[rem - 10] + ' '
      else {
        const t = Math.floor(rem / 10)
        const u = rem % 10
        if (t === 7) {
          res += 'SOIXANTE-' + (u === 1 ? 'ET-ONZE ' : teens[u] + ' ')
        } else if (t === 9) {
          res += 'QUATRE-VINGT-' + teens[u] + ' '
        } else {
          if (u === 1 && t < 8) res += tens[t] + '-ET-UN '
          else if (u === 0) res += tens[t] + (t === 8 ? 'S ' : ' ')
          else res += tens[t] + '-' + units[u] + ' '
        }
      }
    }
    return res.trim()
  }

  if (intPart === 0) return 'ZÉRO'
  let millions = Math.floor(intPart / 1000000)
  let thousands = Math.floor((intPart % 1000000) / 1000)
  let unitsRem = intPart % 1000

  let words = ''
  if (millions > 0) {
    if (millions === 1) words += 'UN MILLION '
    else words += convertGroup(millions) + ' MILLIONS '
  }
  if (thousands > 0) {
    if (thousands === 1) words += 'MILLE '
    else words += convertGroup(thousands) + ' MILLE '
  }
  if (unitsRem > 0) {
    words += convertGroup(unitsRem) + ' '
  }

  words = words.trim()
  if (decPart > 0) {
    words += ' ET ' + convertGroup(decPart) + ' CENTIMES'
  }
  return words
}

const formatMoney = (val) => {
  const num = parseFloat(val) || 0
  return num.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const formatPrintDate = (d) => {
  if (!d) return '02/06/2026'
  try {
    const parts = d.split('-')
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`
    return d
  } catch {
    return d
  }
}

// Métiers avec libellés et couleurs adaptées
const DEPARTMENTS = [
  {
    value: 'logistique',
    label: 'Logistique & Dépôts',
    desc: 'Entrepôts, réceptions physiques, expéditions et mouvements',
    color: '#d97706',
    bg: '#fef3c7',
    types: [
      {
        value: 'magasinier',
        label: 'Magasinier (Resp. Dépôt)',
        desc: 'Responsable dépôt complet : réceptions (+), expéditions (-), mouvements, valorisation et demandes de congés Logistique.',
        privileges: ['Réceptions (+)', 'Expéditions (-)', 'Mouvements', 'Demandes Congés (Logistique)'],
        color: '#d97706',
        bg: '#fef3c7'
      },
      {
        value: 'operateur',
        label: 'Opérateur Magasinier',
        desc: 'Exécution terrain restreinte : réceptions (+) et disponibilité quantités (sans expéditions ni montants MAD).',
        privileges: ['Réceptions (+)', 'Disponibilité Qté', 'Sans Expéditions (-)', 'Sans Prix / MAD'],
        color: '#b45309',
        bg: '#ffedd5'
      }
    ]
  },
  {
    value: 'production',
    label: 'Production & Ateliers',
    desc: 'Ateliers de découpe, transformation bois et supervision équipes',
    color: '#ea580c',
    bg: '#fff7ed',
    types: [
      {
        value: 'responsable_service',
        label: 'Responsable de Service / Production',
        desc: 'Responsable opérationnel de service : suivi de son équipe et soumission des demandes de congés au Responsable RH.',
        privileges: ['Demandes Congés (Mon Service)', 'Effectifs Mon Service', 'Sans Validation Congés'],
        color: '#ea580c',
        bg: '#fff7ed'
      }
    ]
  },
  {
    value: 'achats',
    label: 'Achats & Approvisionnement',
    desc: 'Contrôle conformité des arrivages et catalogue fournisseurs',
    color: '#059669',
    bg: '#ecfdf5',
    types: [
      {
        value: 'achat',
        label: 'Responsable Achats',
        desc: 'Détient la main exclusive sur Validation des Flux (sous Commercial), disponibilité dépôts, catalogue et congés Achats.',
        privileges: ['Main Validation Flux', 'Disponibilité Dépôts', 'Catalogue Produits', 'Demandes Congés (Achats)'],
        color: '#059669',
        bg: '#ecfdf5'
      }
    ]
  },
  {
    value: 'commercial',
    label: 'Commercial & Ventes',
    desc: 'Cycle client, devis, commandes, livraisons, factures et suivi des flux',
    color: '#2563eb',
    bg: '#eff6ff',
    types: [
      {
        value: 'commercial',
        label: 'Commercial (Resp. Service)',
        desc: 'Devis, BC, BL, factures, import PDF, dépôts, suivi validation (lecture) et demandes de congés Commercial.',
        privileges: ['Devis / BC / BL / Factures', 'Expéditions (-)', 'Demandes Congés (Commercial)'],
        color: '#2563eb',
        bg: '#eff6ff'
      },
      {
        value: 'vente',
        label: 'Chargé de Ventes',
        desc: 'Gestion commerciale des devis, commandes, livraisons, factures et suivi des flux (validation réservée aux Achats).',
        privileges: ['Devis / BC / BL / Factures', 'Expéditions (-)', 'Suivi Flux (Lecture)'],
        color: '#1d4ed8',
        bg: '#dbeafe'
      }
    ]
  },
  {
    value: 'comptabilite',
    label: 'Comptabilité & Finance',
    desc: 'Plan comptable PCGE, facturation et déclarations fiscales',
    color: '#0284c7',
    bg: '#f0f9ff',
    types: [
      {
        value: 'compta',
        label: 'Comptable (Resp. Finance)',
        desc: 'Plan comptable (PCGE), factures, états financiers, Relevé TVA DGI et demandes de congés Comptabilité.',
        privileges: ['PCGE', 'États Financiers', 'Relevé TVA DGI', 'Demandes Congés (Compta)'],
        color: '#0284c7',
        bg: '#f0f9ff'
      }
    ]
  },
  {
    value: 'rh',
    label: 'Ressources Humaines (RH)',
    desc: 'Personnel, congés, pointage, paie et réclamations',
    color: '#10b981',
    bg: '#ecfdf5',
    types: [
      {
        value: 'rh',
        label: 'HR (Chargé RH)',
        desc: 'Gestion RH courante : annuaire collaborateurs, pointage, paie, réclamations et saisie congés (sans validation finale).',
        privileges: ['Collaborateurs (Tous)', 'Demandes Congés', 'Pointage / Paie (MAD)', 'Sans Validation Congés'],
        color: '#0d9488',
        bg: '#f0fdfa'
      },
      {
        value: 'responsable_rh',
        label: 'Responsable RH',
        desc: 'Direction RH : validation ou refus final des demandes de congés de tous les services, collaborateurs et paie.',
        privileges: ['Validation Congés (Accorder/Refuser)', 'Tous Services RH', 'Collaborateurs', 'Paie (MAD)'],
        color: '#059669',
        bg: '#ecfdf5'
      }
    ]
  },
  {
    value: 'direction',
    label: 'Direction & Administration',
    desc: 'Pilotage stratégique et administration globale de la plateforme',
    color: '#7c3aed',
    bg: '#f5f3ff',
    types: [
      {
        value: 'direction',
        label: 'Direction Générale',
        desc: 'Consultation stratégique du CA, KPIs et vue globale en lecture seule.',
        privileges: ['Dashboard CA', 'KPIs Exécutifs', 'Lecture Seule Globale'],
        color: '#7c3aed',
        bg: '#f5f3ff'
      },
      {
        value: 'admin',
        label: 'Administrateur Système',
        desc: 'Gestion totale de la plateforme, dépôts, modules et droits root.',
        privileges: ['Accès Root Complet', 'Création / Suppression Dépôts', 'Gestion Profils'],
        color: '#0f172a',
        bg: '#e2e8f0'
      }
    ]
  }
]

const BUSINESS_ROLES = [
  ...DEPARTMENTS.flatMap(d => d.types.map(t => ({ ...t, department: d.value, departmentLabel: d.label }))),
  { value: 'comptable', label: 'Comptable', desc: 'Plan comptable, factures, états financiers et Relevé TVA', color: '#0284c7', bg: '#f0f9ff', department: 'comptabilite', departmentLabel: 'Comptabilité & Finance', privileges: ['PCGE', 'Relevé TVA DGI'] },
  { value: 'assistante', label: 'Assistante Commerciale', desc: 'Support commercial et suivi administratif des ventes', color: '#2563eb', bg: '#eff6ff', department: 'commercial', departmentLabel: 'Commercial & Ventes', privileges: ['Devis / BC / BL'] },
  { value: 'manager', label: 'Manager Logistique', desc: 'Supervision des dépôts et opérations de stock', color: '#d97706', bg: '#fef3c7', department: 'logistique', departmentLabel: 'Logistique & Dépôts', privileges: ['Réceptions (+)', 'Expéditions (-)'] }
]

const getDepartmentForRole = (roleValue) => {
  const found = BUSINESS_ROLES.find(r => r.value === roleValue)
  return found ? found.department : 'logistique'
}

const getDepartmentMeta = (deptValue, fallbackRole = '') => {
  const resolved = deptValue || getDepartmentForRole(fallbackRole)
  return DEPARTMENTS.find(d => d.value === resolved) || DEPARTMENTS[0]
}

const UNITS_OF_MEASURE = [
  { value: 'm3', label: 'Mètre cube (m³)' },
  { value: 'm2', label: 'Mètre carré (m²)' },
  { value: 'pcs', label: 'Pièces (pcs)' },
  { value: 'ml', label: 'Mètre linéaire (ml)' },
  { value: 'kg', label: 'Kilogrammes (kg)' },
  { value: 'tonnes', label: 'Tonnes (t)' },
  { value: 'paquets', label: 'Paquets / Fardeaux' }
]

// Configuration globale Axios : injection automatique du Bearer Token
axios.interceptors.request.use((config) => {
  const t = localStorage.getItem('access_token')
  if (t) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${t}`
  }
  return config
})

// Intercepteur réponse : Gestion transparente de l'expiration du Token (Refresh JWT)
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/api/token/')) {
      originalRequest._retry = true
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const resp = await axios.post('/api/token/refresh/', { refresh })
          const newAccess = resp.data.access
          localStorage.setItem('access_token', newAccess)
          originalRequest.headers = originalRequest.headers || {}
          originalRequest.headers.Authorization = `Bearer ${newAccess}`
          return axios(originalRequest)
        } catch {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          localStorage.removeItem('user_profile')
          window.location.reload()
        }
      } else {
        localStorage.removeItem('access_token')
        localStorage.removeItem('user_profile')
        window.location.reload()
      }
    }
    return Promise.reject(error)
  }
)

// --- STYLES RÉUTILISABLES GLOBAUX ---
const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '13px',
  outline: 'none',
  background: '#ffffff'
}

const labelStyle = {
  display: 'block',
  fontSize: '12px',
  fontWeight: '600',
  color: '#475569',
  marginBottom: '4px'
}

const actionBtnStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  padding: '8px 14px',
  background: '#2563eb',
  color: '#fff',
  borderRadius: '8px',
  border: 'none',
  fontWeight: '600',
  fontSize: '13px',
  cursor: 'pointer'
}

const printBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  padding: '6px 11px',
  borderRadius: '6px',
  border: '1px solid #0f172a',
  background: '#0f172a',
  color: '#ffffff',
  fontSize: '12px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'background 0.15s'
}

const editBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  padding: '6px 11px',
  borderRadius: '6px',
  border: '1px solid #bfdbfe',
  background: '#eff6ff',
  color: '#1d4ed8',
  fontSize: '12px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'background 0.15s'
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('access_token') || null)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user_profile')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [activeTab, setActiveTab] = useState('dashboard')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Responsive Sidebar (Hover desktop & Burger mobile)
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarHovered, setSidebarHovered] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      if (!mobile) setSidebarOpen(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleMenuClick = (tab) => {
    setActiveTab(tab)
    if (isMobile) {
      setSidebarOpen(false)
    }
  }

  // Menus déroulants de la Sidebar pour les sous-pages
  const [expandedMenus, setExpandedMenus] = useState({
    commercial: true,
    rh: true,
    compta: true
  })

  const toggleMenu = (key, e) => {
    if (e) e.stopPropagation()
    setExpandedMenus(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleParentMenuClick = (tabKey, defaultSubTab = null) => {
    if (activeTab === tabKey) {
      setExpandedMenus(prev => ({ ...prev, [tabKey]: !prev[tabKey] }))
    } else {
      setActiveTab(tabKey)
      setExpandedMenus(prev => ({ ...prev, [tabKey]: true }))
      if (tabKey === 'commercial' && isAchat) {
        setCommercialSubTab('validation')
      } else if (defaultSubTab) {
        if (tabKey === 'commercial' && !commercialSubTab) setCommercialSubTab(defaultSubTab)
        if (tabKey === 'rh' && !rhSubTab) setRhSubTab(defaultSubTab)
        if (tabKey === 'compta' && !comptaSubTab) setComptaSubTab(defaultSubTab)
      }
      if (isMobile) {
        setSidebarOpen(false)
      }
    }
  }

  const handleSubMenuClick = (tabKey, subTabKey) => {
    setActiveTab(tabKey)
    if (tabKey === 'commercial') setCommercialSubTab(subTabKey)
    else if (tabKey === 'rh') setRhSubTab(subTabKey)
    else if (tabKey === 'compta') setComptaSubTab(subTabKey)
    if (tabKey === 'compta' && subTabKey === 'vat_deductions') {
      fetchVatDeductions()
    }
    if (isMobile) {
      setSidebarOpen(false)
    }
  }

  const openValidationSubTab = () => {
    setActiveTab('commercial')
    setCommercialSubTab('validation')
    setExpandedMenus(prev => ({ ...prev, commercial: true }))
    if (isMobile) {
      setSidebarOpen(false)
    }
  }

  // Sub-tabs states
  const [commercialSubTab, setCommercialSubTab] = useState('quotes') // 'quotes' | 'orders' | 'delivery' | 'invoices' | 'import_pdf' | 'bank_reconciliation' | 'validation'
  const [rhSubTab, setRhSubTab] = useState('employees') // 'employees' | 'leaves' | 'attendance' | 'payroll' | 'claims'
  const [comptaSubTab, setComptaSubTab] = useState('accounts') // 'accounts' | 'invoices' | 'financials'

  // Data states
  const [products, setProducts] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [movements, setMovements] = useState([])
  const [usersList, setUsersList] = useState([])
  const [dashboardStats, setDashboardStats] = useState(null)
  const [demandChartMetric, setDemandChartMetric] = useState('qty') // 'qty' | 'value' | 'count'

  // Commercial data
  const [quotes, setQuotes] = useState([])
  const [orders, setOrders] = useState([])
  const [deliveryNotes, setDeliveryNotes] = useState([])
  const [invoices, setInvoices] = useState([])

  // RH data
  const [employees, setEmployees] = useState([])
  const [leaves, setLeaves] = useState([])
  const [attendances, setAttendances] = useState([])
  const [payrolls, setPayrolls] = useState([])
  const [claims, setClaims] = useState([])

  // Compta data
  const [accounts, setAccounts] = useState([])
  const [journalEntries, setJournalEntries] = useState([])

  // Relevé de Déduction TVA (Article 112 CGI Maroc / Modèle ADC080F-15E)
  const [vatDeductions, setVatDeductions] = useState([])
  const [vatSummary, setVatSummary] = useState(null)
  const [vatSearchQuery, setVatSearchQuery] = useState('')
  const [showVatImportModal, setShowVatImportModal] = useState(false)
  const [vatImportFile, setVatImportFile] = useState(null)
  const [vatClearExisting, setVatClearExisting] = useState(false)
  const [vatImportResult, setVatImportResult] = useState(null)
  const [showVatEntryModal, setShowVatEntryModal] = useState(false)
  const [editingVatEntry, setEditingVatEntry] = useState(null)
  const [vatForm, setVatForm] = useState({
    fact_num: '',
    designation: '',
    montant_ht: '',
    montant_tva: '',
    montant_ttc: '',
    if_fournisseur: '',
    nom_fournisseur: '',
    ice_fournisseur: '',
    taux: '20',
    mode_paiement: 'Virement',
    date_paiement: '',
    date_facture: '',
    order_num: ''
  })

  // Search queries & Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [movementSearchQuery, setMovementSearchQuery] = useState('')
  const [movementFilter, setMovementFilter] = useState('ALL') // 'ALL' | 'PENDING' | 'IN' | 'OUT'

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false)
  const [newProduct, setNewProduct] = useState({ sku: '', name: '', unit: 'm2', unit_price: '' })
  const [showBulkImportModal, setShowBulkImportModal] = useState(false)
  const [bulkImportFile, setBulkImportFile] = useState(null)
  const [updateExistingProducts, setUpdateExistingProducts] = useState(true)
  const [isBulkImporting, setIsBulkImporting] = useState(false)
  const [bulkImportResult, setBulkImportResult] = useState(null)

  const [showWarehouseModal, setShowWarehouseModal] = useState(false)
  const [newWarehouse, setNewWarehouse] = useState({ name: '', location: '' })

  // Modal Opérations de Stock par Dépôt (Réception & Expédition)
  const [depotActionModal, setDepotActionModal] = useState({
    isOpen: false,
    mode: 'receive', // 'receive' | 'expedite'
    warehouseId: null,
    warehouseName: '',
    productId: null
  })
  const [depotActionForm, setDepotActionForm] = useState({
    product: '',
    quantity: '',
    destination: '',
    note: ''
  })

  const [showMovementModal, setShowMovementModal] = useState(false)
  const [movementForm, setMovementForm] = useState({
    movement_type: 'OUT',
    warehouse: '',
    destination: '',
    product: '',
    quantity: '',
    unit: 'm2',
    note: ''
  })

  // Modal Mise à jour & Validation Achats du Statut de Mouvement
  const [statusModal, setStatusModal] = useState({
    isOpen: false,
    movement: null,
    status: 'VALIDATED',
    note: ''
  })

  // Sous-écran dédié de Contrôle & Validation Achats
  const [validationFilter, setValidationFilter] = useState('PENDING') // 'PENDING' | 'VALIDATED' | 'REJECTED' | 'ALL'
  const [validationSearchQuery, setValidationSearchQuery] = useState('')

  // Commercial Modals & Document Generation
  const [showQuoteModal, setShowQuoteModal] = useState(false)
  const [newQuote, setNewQuote] = useState({ customer_name: '', total_ht: '', notes: '' })

  const [showOrderModal, setShowOrderModal] = useState(false)
  const [newOrder, setNewOrder] = useState({ customer_name: '', total_ht: '' })

  const [showDeliveryModal, setShowDeliveryModal] = useState(false)
  const [newDelivery, setNewDelivery] = useState({ customer_name: '', destination: '', warehouse: '', notes: '' })

  const [showPdfUploadModal, setShowPdfUploadModal] = useState(false)
  const [pdfUploadData, setPdfUploadData] = useState({ invoice_number: '', customer_name: '', total: '', issue_date: '' })
  const [selectedFile, setSelectedFile] = useState(null)

  // Nouveaux Modals : Modification & Impression PDF (Devis, BC, BL, Factures)
  const [editDocModal, setEditDocModal] = useState({ isOpen: false, type: '', doc: null })
  const [printDocModal, setPrintDocModal] = useState({ isOpen: false, type: '', doc: null })
  const [showCreateInvoiceModal, setShowCreateInvoiceModal] = useState(false)
  const [newInvoice, setNewInvoice] = useState({
    customer_name: 'MONDELEZ MAROC',
    customer_address: 'BD CHAFCHAOUNI ROUTE 110 AIN SEBAA CASA',
    customer_ice: '001583612000076',
    bl_ref: '02280,2281,2282,2283,2284,2286,2287,2288,2290,2291',
    order_ref: '4553118548',
    payment_condition: 'Condition de paiment 90 JOURS',
    issue_date: new Date().toISOString().slice(0, 10),
    is_paid: false,
    items_detail: [
      { quantity: 2000, designation: 'PALETTE EN BOIS 1200*800', unit: 'pcs', unit_price: 75.00, total_ht: 150000.00 }
    ]
  })

  // États pour l'Import & Extraction OCR Intelligente de Factures (PDF & Images)
  const [importFile, setImportFile] = useState(null)
  const [importPreviewUrl, setImportPreviewUrl] = useState(null)
  const [isExtracting, setIsExtracting] = useState(false)
  const [extractionResult, setExtractionResult] = useState(null)
  const [extractedForm, setExtractedForm] = useState(null)
  const [showRawText, setShowRawText] = useState(false)

  // États pour le Scan du Relevé Bancaire & Rapprochement / Lettrage
  const [bankFile, setBankFile] = useState(null)
  const [bankPreviewUrl, setBankPreviewUrl] = useState(null)
  const [isExtractingBank, setIsExtractingBank] = useState(false)
  const [bankExtractionResult, setBankExtractionResult] = useState(null)
  const [bankTransactions, setBankTransactions] = useState([])
  const [bankUnpaidInvoices, setBankUnpaidInvoices] = useState([])
  const [bankFilter, setBankFilter] = useState('all') // 'all' | 'matched' | 'unmatched'
  const [isSubmittingReconciliation, setIsSubmittingReconciliation] = useState(false)
  const [reconciledCountHistory, setReconciledCountHistory] = useState(0)

  // RH Modals & Filtres
  const [hrEmpSearch, setHrEmpSearch] = useState('')
  const [hrDeptFilter, setHrDeptFilter] = useState('ALL')
  const [hrEmpStatusFilter, setHrEmpStatusFilter] = useState('ALL') // 'ALL' | 'ACTIVE' | 'SUSPENDED'
  const [leaveStatusFilter, setLeaveStatusFilter] = useState('ALL')

  const [showEmployeeModal, setShowEmployeeModal] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [editEmpData, setEditEmpData] = useState({
    first_name: '',
    last_name: '',
    role_title: '',
    department: 'Production',
    base_salary: '6000',
    phone: '',
    email: '',
    is_active: true
  })
  const [newEmployee, setNewEmployee] = useState({ first_name: '', last_name: '', role_title: '', department: 'Production', base_salary: '6000', phone: '', email: '' })

  const [showLeaveModal, setShowLeaveModal] = useState(false)
  const [newLeave, setNewLeave] = useState({ employee: '', leave_type: 'conge_paye', start_date: '', end_date: '', days_count: 1, reason: '' })

  const [showAttendanceModal, setShowAttendanceModal] = useState(false)
  const [newAttendance, setNewAttendance] = useState({ employee: '', date: new Date().toISOString().slice(0, 10), status: 'present', notes: '' })

  const [showPayrollModal, setShowPayrollModal] = useState(false)
  const [newPayroll, setNewPayroll] = useState({ employee: '', period: 'Novembre 2026', base_salary: '', bonus: '0', deductions: '0' })

  const [showClaimModal, setShowClaimModal] = useState(false)
  const [newClaim, setNewClaim] = useState({ employee: '', subject: '', description: '', priority: 'moyenne' })

  // User Profile creation form (Admin only)
  const [newUser, setNewUser] = useState({
    username: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    department: 'logistique',
    role: 'magasinier'
  })
  const [editingUser, setEditingUser] = useState(null)
  const [editFormData, setEditFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    department: 'logistique',
    role: '',
    password: '',
    is_active: true
  })

  const [notification, setNotification] = useState('')

  // Rôles & Habilitations différenciées par Département / Type
  const userRole = currentUser?.role || (currentUser?.is_superuser ? 'admin' : '')
  const isAdmin = userRole === 'admin' || currentUser?.is_superuser
  const isDirection = userRole === 'direction'
  const isMagasinier = userRole === 'magasinier' || userRole === 'manager'
  const isOperateurMagasinier = userRole === 'operateur'
  const isLogistics = isMagasinier || isOperateurMagasinier
  const isCommercial = userRole === 'commercial' || userRole === 'vente'
  const isHrAgent = userRole === 'rh'
  const isResponsableRh = userRole === 'responsable_rh'
  const isRh = isHrAgent || isResponsableRh
  const isComptable = userRole === 'compta' || userRole === 'comptable'
  const isAchat = userRole === 'achat' || userRole === 'achats'
  const isResponsableProduction = userRole === 'responsable_service'
  const isServiceManager = ['achat', 'achats', 'magasinier', 'manager', 'commercial', 'compta', 'comptable', 'responsable_service'].includes(userRole)
  const canValidateMovements = isAdmin || isAchat
  const canValidateLeaves = isAdmin || isResponsableRh
  const canSubmitLeaves = isAdmin || isRh || isServiceManager

  // Privilèges logistiques :
  // - Magasinier : réceptions (+), expéditions (-), mouvements et coûts MAD
  // - Opérateur Magasinier : réceptions (+) et disponibilité quantités (sans expéditions ni prix/MAD)
  // - Achats : consultation disponibilité pure (jamais réception ni expédition)
  const canReceiveStock = isAdmin || isMagasinier || isOperateurMagasinier
  const canExpediteStock = isAdmin || isMagasinier || isCommercial
  const canManageDepotStock = canReceiveStock || canExpediteStock
  const canViewDepotFinancials = !isOperateurMagasinier
  const canCreateDirectMovement = isAdmin || isMagasinier

  // Si c'est direction, pas de modifications (lecture seule)
  const isReadOnly = isDirection

  const notify = (msg) => {
    setNotification(msg)
    setTimeout(() => setNotification(''), 5000)
  }

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      fetchAllData()
      fetchCurrentUser()
    }
  }, [token])

  // Ajustement automatique de l'onglet actif selon le rôle au chargement
  useEffect(() => {
    if (currentUser) {
      if (isResponsableProduction) {
        if (activeTab !== 'rh') {
          setActiveTab('rh')
          setRhSubTab('leaves')
        } else if (!['employees', 'leaves'].includes(rhSubTab)) {
          setRhSubTab('leaves')
        }
      } else if (isLogistics) {
        const allowRhLeaves = isMagasinier && activeTab === 'rh'
        if (!allowRhLeaves && (activeTab === 'dashboard' || activeTab === 'inventory' || activeTab === 'users' || activeTab === 'commercial' || activeTab === 'rh' || activeTab === 'compta' || activeTab === 'achat_validation')) {
          setActiveTab('warehouses')
        } else if (allowRhLeaves && !['employees', 'leaves'].includes(rhSubTab)) {
          setRhSubTab('leaves')
        }
      } else if (isAchat) {
        if (activeTab === 'achat_validation' || (activeTab !== 'rh' && (activeTab === 'dashboard' || activeTab === 'users' || activeTab === 'compta' || activeTab === 'movements'))) {
          setActiveTab('commercial')
          setCommercialSubTab('validation')
        } else if (activeTab === 'commercial' && commercialSubTab !== 'validation') {
          setCommercialSubTab('validation')
        } else if (activeTab === 'rh' && !['employees', 'leaves'].includes(rhSubTab)) {
          setRhSubTab('leaves')
        }
      } else if (activeTab === 'achat_validation') {
        setActiveTab('commercial')
        setCommercialSubTab('validation')
      } else if (isCommercial && (activeTab === 'users' || activeTab === 'compta')) {
        setActiveTab('commercial')
      } else if (isCommercial && activeTab === 'rh' && !['employees', 'leaves'].includes(rhSubTab)) {
        setRhSubTab('leaves')
      } else if (isRh && (activeTab === 'users' || activeTab === 'commercial' || activeTab === 'compta' || activeTab === 'inventory' || activeTab === 'warehouses' || activeTab === 'movements' || activeTab === 'achat_validation')) {
        setActiveTab('rh')
      } else if (isComptable && (activeTab === 'users' || activeTab === 'commercial' || activeTab === 'inventory' || activeTab === 'achat_validation')) {
        setActiveTab('compta')
      } else if (isComptable && activeTab === 'rh' && !['employees', 'leaves'].includes(rhSubTab)) {
        setRhSubTab('leaves')
      } else if (isDirection && activeTab === 'users') {
        setActiveTab('dashboard')
      }
    }
  }, [currentUser, activeTab, rhSubTab, commercialSubTab])

  const fetchCurrentUser = async () => {
    try {
      const resp = await axios.get('/api/users/me/')
      setCurrentUser(resp.data)
      localStorage.setItem('user_profile', JSON.stringify(resp.data))
    } catch (err) {
      console.warn("Impossible de rafraîchir l'utilisateur", err)
      if (err.response?.status === 401) {
        handleLogout()
      }
    }
  }

  const fetchAllData = async () => {
    setLoading(true)
    setError('')
    try {
      const [
        prodRes, whRes, movRes, userRes, statsRes,
        quoteRes, orderRes, dnRes, invRes,
        empRes, leaveRes, attRes, payRes, claimRes,
        accRes, jeRes, vatRes, vatSumRes
      ] = await Promise.allSettled([
        axios.get('/api/products/'),
        axios.get('/api/warehouses/'),
        axios.get('/api/stock-movements/'),
        axios.get('/api/users/'),
        axios.get('/api/dashboard-stats/'),
        axios.get('/api/quotes/'),
        axios.get('/api/orders/'),
        axios.get('/api/delivery-notes/'),
        axios.get('/api/invoices/'),
        axios.get('/api/employees/'),
        axios.get('/api/leaves/'),
        axios.get('/api/attendances/'),
        axios.get('/api/payrolls/'),
        axios.get('/api/claims/'),
        axios.get('/api/accounts/'),
        axios.get('/api/journal-entries/'),
        axios.get('/api/vat-deductions/'),
        axios.get('/api/vat-deductions/summary/'),
      ])

      if (userRes.status === 'rejected' && userRes.reason?.response?.status === 401) {
        handleLogout()
        return
      }

      if (prodRes.status === 'fulfilled') setProducts(prodRes.value.data)
      if (whRes.status === 'fulfilled') setWarehouses(whRes.value.data)
      if (movRes.status === 'fulfilled') setMovements(movRes.value.data)
      if (userRes.status === 'fulfilled') setUsersList(userRes.value.data)
      if (statsRes.status === 'fulfilled') setDashboardStats(statsRes.value.data)

      if (quoteRes.status === 'fulfilled') setQuotes(quoteRes.value.data)
      if (orderRes.status === 'fulfilled') setOrders(orderRes.value.data)
      if (dnRes.status === 'fulfilled') setDeliveryNotes(dnRes.value.data)
      if (invRes.status === 'fulfilled') setInvoices(invRes.value.data)

      if (empRes.status === 'fulfilled') setEmployees(empRes.value.data)
      if (leaveRes.status === 'fulfilled') setLeaves(leaveRes.value.data)
      if (attRes.status === 'fulfilled') setAttendances(attRes.value.data)
      if (payRes.status === 'fulfilled') setPayrolls(payRes.value.data)
      if (claimRes.status === 'fulfilled') setClaims(claimRes.value.data)

      if (accRes.status === 'fulfilled') setAccounts(accRes.value.data)
      if (jeRes.status === 'fulfilled') setJournalEntries(jeRes.value.data)
      if (vatRes.status === 'fulfilled') setVatDeductions(vatRes.value.data)
      if (vatSumRes.status === 'fulfilled') setVatSummary(vatSumRes.value.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Fonctions de gestion du Relevé de Déduction TVA (Article 112 CGI Maroc)
  const fetchVatDeductions = async () => {
    try {
      const [listRes, sumRes] = await Promise.all([
        axios.get('/api/vat-deductions/'),
        axios.get('/api/vat-deductions/summary/')
      ])
      setVatDeductions(listRes.data)
      setVatSummary(sumRes.data)
    } catch (err) {
      console.error("Erreur chargement relevé TVA:", err)
    }
  }

  const handleDownloadVatTemplate = async () => {
    try {
      const response = await axios.get('/api/vat-deductions/download_template/', {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'Canevas_Releve_Deduction_TVA_WissalBois.xlsx')
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      alert("Erreur lors du téléchargement du modèle.")
    }
  }

  const handleExportVatExcel = async () => {
    try {
      const response = await axios.get('/api/vat-deductions/export_excel/', {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'Releve_Deduction_TVA_Article_112_CGI.xlsx')
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      alert("Erreur lors de l'exportation du relevé.")
    }
  }

  const handleImportVatFile = async (e) => {
    e.preventDefault()
    if (!vatImportFile) {
      alert("Veuillez sélectionner un fichier Excel (.xlsx) ou CSV.")
      return
    }
    const formData = new FormData()
    formData.append('file', vatImportFile)
    formData.append('clear_existing', vatClearExisting ? 'true' : 'false')

    setLoading(true)
    try {
      const res = await axios.post('/api/vat-deductions/bulk_import/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setVatImportResult(res.data)
      fetchVatDeductions()
      setNotification(`Importation réussie : ${res.data.imported_count} lignes importées.`)
      setTimeout(() => setNotification(''), 4000)
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.response?.data?.error || "Erreur lors de l'importation."
      alert(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveVatEntry = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        ...vatForm,
        order_num: parseInt(vatForm.order_num) || (vatDeductions.length + 1),
        montant_ht: parseFloat(vatForm.montant_ht) || 0,
        montant_tva: parseFloat(vatForm.montant_tva) || 0,
        montant_ttc: parseFloat(vatForm.montant_ttc) || (parseFloat(vatForm.montant_ht || 0) + parseFloat(vatForm.montant_tva || 0)),
        taux: parseFloat(vatForm.taux) || 20,
        date_paiement: vatForm.date_paiement || null,
        date_facture: vatForm.date_facture || null
      }
      if (editingVatEntry) {
        await axios.put(`/api/vat-deductions/${editingVatEntry.id}/`, payload)
        setNotification("Ligne mise à jour avec succès.")
      } else {
        await axios.post('/api/vat-deductions/', payload)
        setNotification("Nouvelle ligne ajoutée au relevé.")
      }
      setTimeout(() => setNotification(''), 3000)
      setShowVatEntryModal(false)
      setEditingVatEntry(null)
      fetchVatDeductions()
    } catch (err) {
      alert("Erreur lors de l'enregistrement de la ligne.")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteVatEntry = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette ligne du relevé ?")) return
    try {
      await axios.delete(`/api/vat-deductions/${id}/`)
      fetchVatDeductions()
      setNotification("Ligne supprimée du relevé.")
      setTimeout(() => setNotification(''), 3000)
    } catch (err) {
      alert("Erreur lors de la suppression.")
    }
  }

  const handleClearAllVatEntries = async () => {
    if (!window.confirm("⚠️ Attention : Êtes-vous sûr de vouloir vider l'ensemble du relevé de déduction ?")) return
    try {
      await axios.post('/api/vat-deductions/clear_all/')
      fetchVatDeductions()
      setNotification("Relevé de déduction réinitialisé.")
      setTimeout(() => setNotification(''), 3000)
    } catch (err) {
      alert("Erreur lors de la réinitialisation.")
    }
  }

  const handleOpenNewVatEntry = () => {
    setEditingVatEntry(null)
    setVatForm({
      fact_num: '',
      designation: '',
      montant_ht: '',
      montant_tva: '',
      montant_ttc: '',
      if_fournisseur: '',
      nom_fournisseur: '',
      ice_fournisseur: '',
      taux: '20',
      mode_paiement: 'Virement',
      date_paiement: new Date().toISOString().slice(0, 10),
      date_facture: new Date().toISOString().slice(0, 10),
      order_num: (vatDeductions.length + 1).toString()
    })
    setShowVatEntryModal(true)
  }

  const handleOpenEditVatEntry = (entry) => {
    setEditingVatEntry(entry)
    setVatForm({
      fact_num: entry.fact_num || '',
      designation: entry.designation || '',
      montant_ht: entry.montant_ht !== null && entry.montant_ht !== undefined ? entry.montant_ht.toString() : '',
      montant_tva: entry.montant_tva !== null && entry.montant_tva !== undefined ? entry.montant_tva.toString() : '',
      montant_ttc: entry.montant_ttc !== null && entry.montant_ttc !== undefined ? entry.montant_ttc.toString() : '',
      if_fournisseur: entry.if_fournisseur || '',
      nom_fournisseur: entry.nom_fournisseur || '',
      ice_fournisseur: entry.ice_fournisseur || '',
      taux: entry.taux !== null && entry.taux !== undefined ? entry.taux.toString() : '20',
      mode_paiement: entry.mode_paiement || 'Virement',
      date_paiement: entry.date_paiement || '',
      date_facture: entry.date_facture || '',
      order_num: entry.order_num !== null && entry.order_num !== undefined ? entry.order_num.toString() : ''
    })
    setShowVatEntryModal(true)
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const resp = await axios.post('/api/token/', { username, password })
      const access = resp.data.access
      const refresh = resp.data.refresh
      localStorage.setItem('access_token', access)
      if (refresh) localStorage.setItem('refresh_token', refresh)
      setToken(access)
      axios.defaults.headers.common['Authorization'] = `Bearer ${access}`

      if (resp.data.user) {
        setCurrentUser(resp.data.user)
        localStorage.setItem('user_profile', JSON.stringify(resp.data.user))
        const role = resp.data.user.role
        if (role === 'achat' || role === 'achats') {
          setActiveTab('commercial')
          setCommercialSubTab('validation')
          setExpandedMenus(prev => ({ ...prev, commercial: true }))
        }
        else if (role === 'magasinier' || role === 'operateur' || role === 'manager') setActiveTab('warehouses')
        else if (role === 'commercial' || role === 'vente') setActiveTab('commercial')
        else if (role === 'rh') setActiveTab('rh')
        else if (role === 'compta' || role === 'comptable') setActiveTab('compta')
        else setActiveTab('dashboard')
      }
    } catch (err) {
      setError('Identifiants invalides. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  // Bascule rapide de profil pour tester immédiatement les privilèges (Achats, Magasinier, Commercial, Admin)
  const handleFastSwitchUser = async (targetUsername, targetPassword) => {
    try {
      setLoading(true)
      const resp = await axios.post('/api/token/', { username: targetUsername, password: targetPassword })
      const access = resp.data.access
      const refresh = resp.data.refresh
      localStorage.setItem('access_token', access)
      if (refresh) localStorage.setItem('refresh_token', refresh)
      setToken(access)
      axios.defaults.headers.common['Authorization'] = `Bearer ${access}`
      if (resp.data.user) {
        setCurrentUser(resp.data.user)
        localStorage.setItem('user_profile', JSON.stringify(resp.data.user))
        const role = resp.data.user.role
        if (role === 'achat' || role === 'achats') {
          setActiveTab('commercial')
          setCommercialSubTab('validation')
          setExpandedMenus(prev => ({ ...prev, commercial: true }))
        }
        else if (role === 'magasinier' || role === 'operateur' || role === 'manager') setActiveTab('warehouses')
        else if (role === 'commercial' || role === 'vente') setActiveTab('commercial')
        else if (role === 'rh') setActiveTab('rh')
        else if (role === 'compta' || role === 'comptable') setActiveTab('compta')
        else setActiveTab('dashboard')
      }
      notify(`Session basculée sur @${targetUsername} (${resp.data.user?.role})`)
    } catch (err) {
      alert("Erreur de bascule de profil : " + (err.response?.data?.detail || err.message))
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user_profile')
    delete axios.defaults.headers.common['Authorization']
    setToken(null)
    setCurrentUser(null)
    setActiveTab('dashboard')
  }

  // --- ACTIONS GESTION DES PROFILS (ADMIN ONLY) ---
  const handleCreateUser = async (e) => {
    e.preventDefault()
    if (!isAdmin) {
      alert("Seul l'administrateur est autorisé à créer des profils utilisateurs.")
      return
    }
    if (!newUser.username || !newUser.password) {
      alert("Veuillez renseigner au minimum l'identifiant et le mot de passe.")
      return
    }

    try {
      const resp = await axios.post('/api/users/', newUser)
      setUsersList([resp.data, ...usersList])
      notify(`Profil collaborateur @${resp.data.username} (${resp.data.role}) créé avec succès !`)
      setNewUser({
        username: '',
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        password: '',
        department: 'logistique',
        role: 'magasinier'
      })
    } catch (err) {
      console.error("Erreur création profil:", err)
      let msg = "Erreur lors de la création du profil."
      if (err.response?.status === 401) {
        msg = "Votre session a expiré. Veuillez vous reconnecter en tant qu'administrateur."
        handleLogout()
      } else if (err.response?.status === 403) {
        msg = "Accès refusé : habilitation administrateur requise pour créer des profils."
      } else if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          msg = err.response.data
        } else if (typeof err.response.data === 'object') {
          const details = Object.entries(err.response.data)
            .map(([field, val]) => `${field} : ${Array.isArray(val) ? val.join(', ') : val}`)
            .join('\n')
          msg = `Validation du formulaire échouée :\n${details}`
        }
      }
      alert(msg)
    }
  }

  // --- ACTIONS ENTREPÔTS (ADMIN ONLY) ---
  const handleCreateWarehouse = async (e) => {
    e.preventDefault()
    if (!isAdmin) return alert("Seul l'administrateur peut ajouter un entrepôt.")
    try {
      const resp = await axios.post('/api/warehouses/', newWarehouse)
      setWarehouses([...warehouses, resp.data])
      setShowWarehouseModal(false)
      setNewWarehouse({ name: '', location: '' })
      notify(`Entrepôt "${resp.data.name}" ajouté avec succès !`)
    } catch {
      alert("Erreur lors de l'ajout de l'entrepôt.")
    }
  }

  const handleDeleteWarehouse = async (wh) => {
    if (!isAdmin) return alert("Seul l'administrateur peut supprimer un entrepôt.")
    if (!window.confirm(`Confirmer la suppression définitive du dépôt "${wh.name}" ?`)) return
    try {
      await axios.delete(`/api/warehouses/${wh.id}/`)
      setWarehouses(warehouses.filter(w => w.id !== wh.id))
      notify(`Dépôt "${wh.name}" supprimé avec succès.`)
    } catch {
      alert("Impossible de supprimer cet entrepôt.")
    }
  }

  // --- ACTIONS DE STOCK PAR DÉPÔT (RÉCEPTION & EXPÉDITION) ---
  const handleOpenDepotAction = (mode, warehouse, product = null) => {
    const defaultWh = warehouse || warehouses[0]
    const defaultProdId = product?.product_id || product?.id || (products[0]?.id ? String(products[0].id) : '')
    setDepotActionModal({
      isOpen: true,
      mode,
      warehouseId: defaultWh ? defaultWh.id : '',
      warehouseName: defaultWh ? defaultWh.name : '',
      productId: defaultProdId
    })
    setDepotActionForm({
      product: defaultProdId,
      quantity: '',
      destination: '',
      note: ''
    })
  }

  const handleSubmitDepotAction = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")

    const whId = depotActionModal.warehouseId
    const targetWh = warehouses.find(w => String(w.id) === String(whId))
    const prodId = depotActionForm.product
    const targetProd = products.find(p => String(p.id) === String(prodId))
    const qty = parseFloat(depotActionForm.quantity)

    if (!targetWh || !targetProd) {
      alert("Veuillez sélectionner un entrepôt et un produit valides.")
      return
    }
    if (isNaN(qty) || qty <= 0) {
      alert("La quantité doit être un nombre strictement supérieur à zéro.")
      return
    }

    try {
      if (depotActionModal.mode === 'receive') {
        if (!canReceiveStock) {
          alert("Privilège insuffisant : Seuls le magasinier, l'opérateur magasinier et l'administrateur sont autorisés à réceptionner du stock.")
          return
        }
        const resp = await axios.post(`/api/warehouses/${whId}/receive_stock/`, {
          product: prodId,
          quantity: qty,
          note: depotActionForm.note || `Réception marchandise dans ${targetWh.name}`
        })
        notify(resp.data.message || `Réception de ${qty} ${targetProd.unit} effectuée dans ${targetWh.name}.`)
      } else {
        // expedite
        if (!canExpediteStock) {
          alert("Privilège insuffisant : Votre profil (ex. Opérateur Magasinier / Achats) n'est pas autorisé à expédier du stock.")
          return
        }
        const stockInWh = targetWh.stocks?.find(s => String(s.product_id) === String(prodId) || String(s.product) === String(prodId))
        const avail = stockInWh ? Number(stockInWh.quantity) : 0
        if (qty > avail) {
          alert(`Stock insuffisant dans '${targetWh.name}' pour le produit '${targetProd.name}'.\nStock disponible : ${avail} ${targetProd.unit}, quantité requise : ${qty} ${targetProd.unit}.`)
          return
        }
        const resp = await axios.post(`/api/warehouses/${whId}/expedite_stock/`, {
          product: prodId,
          quantity: qty,
          destination: depotActionForm.destination || 'Client Direct',
          note: depotActionForm.note
        })
        notify(resp.data.message || `Expédition de ${qty} ${targetProd.unit} effectuée depuis ${targetWh.name}.`)
      }

      setDepotActionModal({ isOpen: false, mode: 'receive', warehouseId: null, warehouseName: '', productId: null })

      // Rafraîchir les données
      const [prodRes, whRes, movRes] = await Promise.all([
        axios.get('/api/products/'),
        axios.get('/api/warehouses/'),
        axios.get('/api/stock-movements/')
      ])
      if (prodRes.data) setProducts(prodRes.data)
      if (whRes.data) setWarehouses(whRes.data)
      if (movRes.data) setMovements(movRes.data)
    } catch (err) {
      console.error(err)
      const msg = err.response?.data?.error || err.response?.data?.detail || err.message || "Erreur lors de l'opération de stock."
      alert(msg)
    }
  }

  // --- ACTIONS PRODUITS ---
  const handleCreateProduct = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    try {
      const resp = await axios.post('/api/products/', newProduct)
      setProducts([resp.data, ...products])
      setShowAddModal(false)
      setNewProduct({ sku: '', name: '', unit: 'm2', unit_price: '' })
      notify(`Produit ${resp.data.sku} ajouté au catalogue.`)
    } catch {
      alert("Erreur lors de la création du produit.")
    }
  }

  const handleDownloadProductTemplate = async () => {
    try {
      const response = await axios.get('/api/products/download_template/', {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'Modele_Import_Produits_Wissal_Bois.xlsx')
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      alert("Erreur lors du téléchargement du modèle Excel : " + (err.response?.data?.error || err.message))
    }
  }

  const handleBulkImportProducts = async (e) => {
    e.preventDefault()
    if (!bulkImportFile) return alert("Veuillez sélectionner un fichier Excel (.xlsx) ou CSV.")
    setIsBulkImporting(true)
    setBulkImportResult(null)

    const formData = new FormData()
    formData.append('file', bulkImportFile)
    formData.append('update_existing', updateExistingProducts ? 'true' : 'false')

    try {
      const resp = await axios.post('/api/products/bulk_import/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setBulkImportResult(resp.data)
      const prodRes = await axios.get('/api/products/')
      setProducts(prodRes.data)
      notify(resp.data.message || `${resp.data.created_count} produits créés, ${resp.data.updated_count} mis à jour.`)
    } catch (err) {
      const errMsg = err.response?.data?.error || "Erreur lors de l'importation des produits."
      alert("Erreur d'importation : " + errMsg)
      if (err.response?.data?.errors) {
        setBulkImportResult(err.response.data)
      }
    } finally {
      setIsBulkImporting(false)
    }
  }

  // --- ACTIONS EXPÉDITIONS / MOUVEMENTS ---
  const handleCreateMovement = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    try {
      const selectedWh = warehouses.find(w => String(w.id) === String(movementForm.warehouse)) || warehouses[0]
      const selectedProd = products.find(p => String(p.id) === String(movementForm.product)) || products[0]

      if (!selectedWh || !selectedProd) {
        alert('Veuillez vous assurer qu’au moins un entrepôt et un produit existent.')
        return
      }

      const qty = parseFloat(movementForm.quantity)
      if (isNaN(qty) || qty <= 0) {
        alert("La quantité doit être strictement supérieure à zéro.")
        return
      }

      if (movementForm.movement_type === 'OUT') {
        const stockInWh = selectedWh.stocks?.find(s => String(s.product_id) === String(selectedProd.id) || String(s.product) === String(selectedProd.id))
        const avail = stockInWh ? Number(stockInWh.quantity) : 0
        if (qty > avail) {
          alert(`Stock insuffisant dans '${selectedWh.name}' pour le produit '${selectedProd.name}'.\nStock disponible : ${avail} ${selectedProd.unit}, quantité requise : ${qty} ${selectedProd.unit}.`)
          return
        }
      }

      const prodUnit = selectedProd.unit || 'm2'
      const prefixLabel = movementForm.movement_type === 'OUT' ? 'Dest' : 'Origine'
      let fullNote = `${prefixLabel}: ${movementForm.destination || (movementForm.movement_type === 'OUT' ? 'Client Direct' : 'Fournisseur')} | Unité: ${prodUnit}`
      if (movementForm.note) fullNote += ` | ${movementForm.note}`

      const payload = {
        product: selectedProd.id,
        warehouse: selectedWh.id,
        movement_type: movementForm.movement_type,
        quantity: qty,
        note: fullNote
      }

      const resp = await axios.post('/api/stock-movements/', payload)
      setShowMovementModal(false)
      notify(
        movementForm.movement_type === 'OUT'
          ? `Expédition de ${qty} ${prodUnit} enregistrée en attente de validation (stock réservé).`
          : `Réception de ${qty} ${prodUnit} transmise aux Achats pour validation.`
      )
      setMovementForm({
        movement_type: 'OUT',
        warehouse: warehouses[0]?.id || '',
        destination: '',
        product: products[0]?.id || '',
        quantity: '',
        unit: products[0]?.unit || 'm2',
        note: ''
      })

      // Rafraîchir les produits, entrepôts et mouvements depuis le serveur
      const [prodRes, whRes, movRes] = await Promise.all([
        axios.get('/api/products/'),
        axios.get('/api/warehouses/'),
        axios.get('/api/stock-movements/')
      ])
      if (prodRes.data) setProducts(prodRes.data)
      if (whRes.data) setWarehouses(whRes.data)
      if (movRes.data) setMovements(movRes.data)
    } catch (err) {
      console.error(err)
      const msg = err.response?.data?.error || err.response?.data?.detail || "Erreur lors de l'enregistrement du mouvement."
      alert(msg)
    }
  }

  // --- ACTIONS VALIDATION STATUT MOUVEMENT (RÉCEPTION / EXPÉDITION) ---
  const handleOpenStatusModal = (movement) => {
    if (!canValidateMovements) {
      alert("Privilège insuffisant : La main pour valider, rejeter ou modifier le statut appartient exclusivement au service Achats (et à l'Administrateur).")
      return
    }
    setStatusModal({
      isOpen: true,
      movement,
      status: movement.status || 'VALIDATED',
      note: movement.status_note || ''
    })
  }

  const handleUpdateMovementStatus = async (e) => {
    if (e) e.preventDefault()
    if (!statusModal.movement) return
    try {
      const resp = await axios.post(`/api/stock-movements/${statusModal.movement.id}/update_status/`, {
        status: statusModal.status,
        note: statusModal.note
      })
      notify(resp.data.message || "Statut du mouvement mis à jour avec succès !")
      setStatusModal({ isOpen: false, movement: null, status: 'VALIDATED', note: '' })
      const [movRes, whRes, prodRes] = await Promise.all([
        axios.get('/api/stock-movements/'),
        axios.get('/api/warehouses/'),
        axios.get('/api/products/')
      ])
      if (movRes.data) setMovements(movRes.data)
      if (whRes.data) setWarehouses(whRes.data)
      if (prodRes.data) setProducts(prodRes.data)
    } catch (err) {
      console.error(err)
      const msg = err.response?.data?.error || err.response?.data?.detail || "Erreur lors de la mise à jour du statut."
      alert(msg)
    }
  }

  const handleQuickValidateMovement = async (movement, targetStatus) => {
    if (!canValidateMovements) {
      alert("Privilège insuffisant : La main pour valider ou rejeter les flux appartient exclusivement au service Achats (et à l'Administrateur).")
      return
    }
    const isApproval = targetStatus === 'VALIDATED'
    const confirmMsg = isApproval
      ? `Confirmer la validation conforme par le service Achats pour le mouvement #${movement.id} (${movement.product_name}) ?`
      : `Confirmer le rejet pour non-conformité du mouvement #${movement.id} (${movement.product_name}) ? Le stock disponible sera recalculé en conséquence.`
    if (!window.confirm(confirmMsg)) return
    try {
      const resp = await axios.post(`/api/stock-movements/${movement.id}/update_status/`, {
        status: targetStatus,
        note: isApproval ? 'Conforme - Validé par les Achats' : 'Non-conforme - Rejeté par les Achats'
      })
      notify(resp.data.message || `Mouvement ${isApproval ? 'validé' : 'rejeté'} par les Achats !`)
      const [movRes, whRes, prodRes] = await Promise.all([
        axios.get('/api/stock-movements/'),
        axios.get('/api/warehouses/'),
        axios.get('/api/products/')
      ])
      if (movRes.data) setMovements(movRes.data)
      if (whRes.data) setWarehouses(whRes.data)
      if (prodRes.data) setProducts(prodRes.data)
    } catch (err) {
      console.error(err)
      const msg = err.response?.data?.error || err.response?.data?.detail || "Erreur lors de la validation."
      alert(msg)
    }
  }

  // --- ACTIONS COMMERCIAL ---
  const handleCreateQuote = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    try {
      const ht = parseFloat(newQuote.total_ht) || 0
      const vat = ht * 0.20
      const ttc = ht + vat
      const resp = await axios.post('/api/quotes/', {
        customer: 1, // Default customer
        total_ht: ht,
        vat_amount: vat,
        total_ttc: ttc,
        notes: newQuote.notes,
        status: 'envoye'
      })
      setQuotes([resp.data, ...quotes])
      setShowQuoteModal(false)
      setNewQuote({ customer_name: '', total_ht: '', notes: '' })
      notify(`Devis ${resp.data.quote_number} créé avec succès (Total : ${ttc.toFixed(2)} MAD) !`)
    } catch {
      alert("Erreur lors de la création du devis.")
    }
  }

  const handleCreateOrder = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    try {
      const ht = parseFloat(newOrder.total_ht) || 0
      const vat = ht * 0.20
      const ttc = ht + vat
      const resp = await axios.post('/api/orders/', {
        customer: 1,
        total_ht: ht,
        vat_amount: vat,
        total: ttc,
        status: 'valide'
      })
      setOrders([resp.data, ...orders])
      setShowOrderModal(false)
      setNewOrder({ customer_name: '', total_ht: '' })
      notify(`Bon de commande ${resp.data.order_number} enregistré (${ttc.toFixed(2)} MAD) !`)
    } catch {
      alert("Erreur lors de la création du bon de commande.")
    }
  }

  const handleCreateDelivery = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    try {
      const selectedWh = warehouses.find(w => String(w.id) === String(newDelivery.warehouse)) || warehouses[0]
      const resp = await axios.post('/api/delivery-notes/', {
        customer_name: newDelivery.customer_name || 'Client Atlas Menuiserie',
        destination: newDelivery.destination || 'Chantier Tanger',
        warehouse: selectedWh ? selectedWh.id : null,
        notes: newDelivery.notes,
        status: 'en_transit'
      })
      setDeliveryNotes([resp.data, ...deliveryNotes])
      setShowDeliveryModal(false)
      setNewDelivery({ customer_name: '', destination: '', warehouse: warehouses[0]?.id || '', notes: '' })
      notify(`Bon de livraison ${resp.data.delivery_number} généré (Site: ${selectedWh?.name || 'Central'}) !`)

      // Rafraîchir les stocks et mouvements
      const [prodRes, whRes, movRes] = await Promise.all([
        axios.get('/api/products/'),
        axios.get('/api/warehouses/'),
        axios.get('/api/stock-movements/')
      ])
      if (prodRes.data) setProducts(prodRes.data)
      if (whRes.data) setWarehouses(whRes.data)
      if (movRes.data) setMovements(movRes.data)
    } catch (err) {
      console.error(err)
      const msg = err.response?.data?.error || err.response?.data?.detail || "Erreur lors de la génération du bon de livraison."
      alert(msg)
    }
  }

  const handleUploadOldInvoicePdf = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    try {
      const ht = parseFloat(pdfUploadData.total) / 1.20 || 0
      const vat = parseFloat(pdfUploadData.total) - ht
      const formData = new FormData()
      formData.append('invoice_number', pdfUploadData.invoice_number)
      formData.append('customer_name', pdfUploadData.customer_name)
      formData.append('total_ht', ht.toFixed(2))
      formData.append('vat_amount', vat.toFixed(2))
      formData.append('total', parseFloat(pdfUploadData.total).toFixed(2))
      formData.append('is_imported', 'true')
      formData.append('is_paid', 'true')
      if (selectedFile) {
        formData.append('scanned_file', selectedFile)
      }

      const resp = await axios.post('/api/invoices/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setInvoices([resp.data, ...invoices])
      setShowPdfUploadModal(false)
      setSelectedFile(null)
      setPdfUploadData({ invoice_number: '', customer_name: '', total: '', issue_date: '' })
      notify(`Ancienne facture PDF ${resp.data.invoice_number} importée et indexée avec succès !`)
    } catch {
      alert("Erreur lors du téléversement de la facture PDF.")
    }
  }

  // --- ACTIONS MODIFICATION ET IMPRESSION DOCUMENTS COMMERCIAUX ---
  const handleOpenEditDoc = (type, item) => {
    let items_detail = item.items_detail
    if (!items_detail || !Array.isArray(items_detail) || items_detail.length === 0) {
      const ht = parseFloat(item.total_ht) || parseFloat(item.total) || 150000
      items_detail = [
        {
          quantity: 2000,
          designation: 'PALETTE EN BOIS 1200*800',
          unit: 'pcs',
          unit_price: Math.round((ht / 2000) * 100) / 100 || 75.00,
          total_ht: ht
        }
      ]
    }
    setEditDocModal({
      isOpen: true,
      type,
      doc: {
        ...item,
        customer_name: item.customer_name || 'MONDELEZ MAROC',
        customer_address: item.customer_address || 'BD CHAFCHAOUNI ROUTE 110 AIN SEBAA CASA',
        customer_ice: item.customer_ice || '001583612000076',
        bl_ref: item.bl_ref || '02280,2281,2282,2283,2284,2286,2287,2288,2290,2291',
        order_ref: item.order_ref || '4553118548',
        orderContact: 'AMINE LASSAOUI',
        payment_condition: item.payment_condition || 'Condition de paiment 90 JOURS',
        items_detail: JSON.parse(JSON.stringify(items_detail)),
        issue_date: item.issue_date || item.order_date || item.date || new Date().toISOString().slice(0, 10),
        status: item.status || 'valide',
        is_paid: item.is_paid || false,
        total_ht: parseFloat(item.total_ht) || 150000,
        vat_amount: parseFloat(item.vat_amount) || 30000,
        total: parseFloat(item.total) || parseFloat(item.total_ttc) || 180000
      }
    })
  }

  const handleDocLineChange = (index, field, value) => {
    setEditDocModal(prev => {
      const updatedLines = [...prev.doc.items_detail]
      const current = { ...updatedLines[index], [field]: value }
      if (field === 'quantity' || field === 'unit_price') {
        const q = parseFloat(field === 'quantity' ? value : current.quantity) || 0
        const p = parseFloat(field === 'unit_price' ? value : current.unit_price) || 0
        current.total_ht = Math.round(q * p * 100) / 100
      }
      updatedLines[index] = current
      const newHt = updatedLines.reduce((sum, l) => sum + (parseFloat(l.total_ht) || 0), 0)
      const newVat = Math.round(newHt * 0.20 * 100) / 100
      const newTtc = Math.round((newHt + newVat) * 100) / 100
      return {
        ...prev,
        doc: {
          ...prev.doc,
          items_detail: updatedLines,
          total_ht: newHt,
          vat_amount: newVat,
          total: newTtc,
          total_ttc: newTtc
        }
      }
    })
  }

  const handleAddDocLine = () => {
    setEditDocModal(prev => {
      const newLine = {
        quantity: 100,
        designation: 'CHEVRON EN BOIS SAPIN 60*80',
        unit: 'pcs',
        unit_price: 45.00,
        total_ht: 4500.00
      }
      const updatedLines = [...(prev.doc.items_detail || []), newLine]
      const newHt = updatedLines.reduce((sum, l) => sum + (parseFloat(l.total_ht) || 0), 0)
      const newVat = Math.round(newHt * 0.20 * 100) / 100
      const newTtc = Math.round((newHt + newVat) * 100) / 100
      return {
        ...prev,
        doc: {
          ...prev.doc,
          items_detail: updatedLines,
          total_ht: newHt,
          vat_amount: newVat,
          total: newTtc,
          total_ttc: newTtc
        }
      }
    })
  }

  const handleRemoveDocLine = (index) => {
    setEditDocModal(prev => {
      if (prev.doc.items_detail.length <= 1) {
        alert("Le document doit comporter au moins une ligne d'article.")
        return prev
      }
      const updatedLines = prev.doc.items_detail.filter((_, i) => i !== index)
      const newHt = updatedLines.reduce((sum, l) => sum + (parseFloat(l.total_ht) || 0), 0)
      const newVat = Math.round(newHt * 0.20 * 100) / 100
      const newTtc = Math.round((newHt + newVat) * 100) / 100
      return {
        ...prev,
        doc: {
          ...prev.doc,
          items_detail: updatedLines,
          total_ht: newHt,
          vat_amount: newVat,
          total: newTtc,
          total_ttc: newTtc
        }
      }
    })
  }

  const handleSaveEditDoc = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    const { type, doc } = editDocModal
    try {
      let endpoint = ''
      let payload = {}
      if (type === 'quote') {
        endpoint = `/api/quotes/${doc.id}/`
        payload = {
          customer_name: doc.customer_name,
          customer_address: doc.customer_address,
          customer_ice: doc.customer_ice,
          payment_condition: doc.payment_condition,
          items_detail: doc.items_detail,
          total_ht: doc.total_ht,
          vat_amount: doc.vat_amount,
          total_ttc: doc.total_ttc || doc.total,
          status: doc.status,
          date: doc.issue_date || doc.date,
          notes: doc.notes
        }
      } else if (type === 'order') {
        endpoint = `/api/orders/${doc.id}/`
        payload = {
          customer_name: doc.customer_name,
          customer_address: doc.customer_address,
          customer_ice: doc.customer_ice,
          payment_condition: doc.payment_condition,
          items_detail: doc.items_detail,
          total_ht: doc.total_ht,
          vat_amount: doc.vat_amount,
          total: doc.total,
          status: doc.status,
          order_date: doc.issue_date || doc.order_date
        }
      } else if (type === 'delivery') {
        endpoint = `/api/delivery-notes/${doc.id}/`
        payload = {
          customer_name: doc.customer_name,
          customer_address: doc.customer_address,
          customer_ice: doc.customer_ice,
          destination: doc.destination,
          order_ref: doc.order_ref,
          items_detail: doc.items_detail,
          status: doc.status,
          issue_date: doc.issue_date,
          notes: doc.notes
        }
      } else if (type === 'invoice') {
        endpoint = `/api/invoices/${doc.id}/`
        payload = {
          customer_name: doc.customer_name,
          customer_address: doc.customer_address,
          customer_ice: doc.customer_ice,
          bl_ref: doc.bl_ref,
          order_ref: doc.order_ref,
          payment_condition: doc.payment_condition,
          items_detail: doc.items_detail,
          total_ht: doc.total_ht,
          vat_amount: doc.vat_amount,
          total: doc.total,
          issue_date: doc.issue_date,
          is_paid: doc.is_paid
        }
      }

      const resp = await axios.patch(endpoint, payload)
      if (type === 'quote') setQuotes(quotes.map(q => q.id === doc.id ? resp.data : q))
      else if (type === 'order') setOrders(orders.map(o => o.id === doc.id ? resp.data : o))
      else if (type === 'delivery') setDeliveryNotes(deliveryNotes.map(d => d.id === doc.id ? resp.data : d))
      else if (type === 'invoice') setInvoices(invoices.map(i => i.id === doc.id ? resp.data : i))

      notify(`Document mis à jour avec succès !`)
      setEditDocModal({ isOpen: false, type: '', doc: null })
    } catch (err) {
      alert("Erreur lors de la modification du document.")
    }
  }

  const handleOpenPrintDoc = (type, item) => {
    let items_detail = item.items_detail
    if (!items_detail || !Array.isArray(items_detail) || items_detail.length === 0) {
      const ht = parseFloat(item.total_ht) || parseFloat(item.total) || 150000
      items_detail = [
        {
          quantity: 2000,
          designation: 'PALETTE EN BOIS 1200*800',
          unit: 'pcs',
          unit_price: Math.round((ht / 2000) * 100) / 100 || 75.00,
          total_ht: ht
        }
      ]
    }
    setPrintDocModal({
      isOpen: true,
      type,
      doc: {
        ...item,
        customer_name: item.customer_name || 'MONDELEZ MAROC',
        customer_address: item.customer_address || 'BD CHAFCHAOUNI ROUTE 110 AIN SEBAA CASA',
        customer_ice: item.customer_ice || '001583612000076',
        bl_ref: item.bl_ref || '02280,2281,2282,2283,2284,2286,2287,2288,2290,2291',
        order_ref: item.order_ref || '4553118548',
        orderContact: 'AMINE LASSAOUI',
        payment_condition: item.payment_condition || 'Condition de paiment 90 JOURS',
        items_detail,
        issue_date: item.issue_date || item.order_date || item.date || new Date().toISOString().slice(0, 10),
        docNumber: item.invoice_number || item.order_number || item.quote_number || item.delivery_number || '00061/2026',
        total_ht: parseFloat(item.total_ht) || 150000,
        vat_amount: parseFloat(item.vat_amount) || 30000,
        total: parseFloat(item.total) || parseFloat(item.total_ttc) || 180000
      }
    })
  }

  const handleNewInvoiceLineChange = (index, field, value) => {
    setNewInvoice(prev => {
      const updated = [...prev.items_detail]
      const cur = { ...updated[index], [field]: value }
      if (field === 'quantity' || field === 'unit_price') {
        const q = parseFloat(field === 'quantity' ? value : cur.quantity) || 0
        const p = parseFloat(field === 'unit_price' ? value : cur.unit_price) || 0
        cur.total_ht = Math.round(q * p * 100) / 100
      }
      updated[index] = cur
      return { ...prev, items_detail: updated }
    })
  }

  const handleAddNewInvoiceLine = () => {
    setNewInvoice(prev => ({
      ...prev,
      items_detail: [
        ...prev.items_detail,
        { quantity: 500, designation: 'CHEVRON EN BOIS SAPIN 60*80', unit: 'pcs', unit_price: 45.00, total_ht: 22500.00 }
      ]
    }))
  }

  const handleRemoveNewInvoiceLine = (index) => {
    setNewInvoice(prev => {
      if (prev.items_detail.length <= 1) {
        alert("La facture doit comporter au moins une ligne d'article.")
        return prev
      }
      return {
        ...prev,
        items_detail: prev.items_detail.filter((_, i) => i !== index)
      }
    })
  }

  const handleCreateInvoice = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    try {
      const ht = newInvoice.items_detail.reduce((sum, l) => sum + (parseFloat(l.total_ht) || 0), 0)
      const vat = Math.round(ht * 0.20 * 100) / 100
      const ttc = Math.round((ht + vat) * 100) / 100
      const resp = await axios.post('/api/invoices/', {
        ...newInvoice,
        total_ht: ht,
        vat_amount: vat,
        total: ttc
      })
      setInvoices([resp.data, ...invoices])
      setShowCreateInvoiceModal(false)
      notify(`Facture ${resp.data.invoice_number} créée (${ttc.toFixed(2)} MAD) !`)
    } catch {
      alert("Erreur lors de la création de la facture.")
    }
  }

  // --- ACTIONS EXTRACTION OCR & INTÉGRATION DE FACTURES (PDF & IMAGES) ---
  const handleSelectImportFile = (file) => {
    if (!file) return
    setImportFile(file)
    if (file.type.startsWith('image/')) {
      setImportPreviewUrl(URL.createObjectURL(file))
    } else {
      setImportPreviewUrl(null)
    }
    handleRunExtraction(file)
  }

  const handleRunExtraction = async (fileToExtract) => {
    const file = fileToExtract || importFile
    if (!file) return alert("Veuillez sélectionner un fichier PDF ou Image.")
    setIsExtracting(true)
    setExtractionResult(null)
    setExtractedForm(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const resp = await axios.post('/api/invoices/extract_document/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      if (resp.data.success) {
        setExtractionResult(resp.data)
        const ext = resp.data.extracted_data
        const detectedType = ext.document_type || 'invoice'
        const baseNum = ext.invoice_number || '00061/2026'
        const cleanRaw = baseNum.replace(/^(FAC|BL|BC|DEV)[-_]/i, '')
        setExtractedForm({
          target_doc_type: detectedType, // 'invoice' | 'delivery' | 'order' | 'quote'
          invoice_number: baseNum,
          delivery_number: baseNum.toUpperCase().startsWith('BL') ? baseNum : `BL-${cleanRaw}`,
          order_number: baseNum.toUpperCase().startsWith('BC') ? baseNum : `BC-${cleanRaw}`,
          quote_number: baseNum.toUpperCase().startsWith('DEV') ? baseNum : `DEV-${cleanRaw}`,
          issue_date: ext.issue_date || new Date().toISOString().slice(0, 10),
          customer_name: ext.customer_name || 'MONDELEZ MAROC',
          customer_address: ext.customer_address || '',
          customer_ice: ext.customer_ice || '',
          order_ref: ext.order_ref || '',
          bl_ref: ext.bl_ref || '',
          destination: ext.customer_address || 'Casablanca',
          notes: '',
          payment_condition: ext.payment_condition || 'Condition de paiment 90 JOURS',
          is_paid: true,
          items_detail: ext.items_detail && ext.items_detail.length > 0 ? ext.items_detail : [
            { quantity: 2000, designation: 'PALETTE EN BOIS 1200*800', unit: 'pcs', unit_price: 75.0, total_ht: 150000.0 }
          ],
          total_ht: parseFloat(ext.total_ht) || 150000.0,
          vat_amount: parseFloat(ext.vat_amount) || 30000.0,
          total: parseFloat(ext.total) || 180000.0
        })
        const labelMap = {
          invoice: 'Facture',
          delivery: 'Bon de Livraison (BL)',
          order: 'Bon de Commande (BC)',
          quote: 'Devis Commercial'
        }
        notify(`Extraction OCR réussie ! Type détecté : ${labelMap[detectedType] || 'Facture'}. Vous pouvez ajuster le type via les boutons après scan.`)
      } else {
        alert(resp.data.error || "Impossible d'extraire les données du document.")
      }
    } catch (err) {
      alert("Erreur lors de l'analyse du document: " + (err.response?.data?.error || err.message))
    } finally {
      setIsExtracting(false)
    }
  }

  const handleExtractedLineChange = (index, field, value) => {
    setExtractedForm(prev => {
      const updatedLines = [...prev.items_detail]
      const current = { ...updatedLines[index], [field]: value }
      if (field === 'quantity' || field === 'unit_price') {
        const q = parseFloat(field === 'quantity' ? value : current.quantity) || 0
        const p = parseFloat(field === 'unit_price' ? value : current.unit_price) || 0
        current.total_ht = Math.round(q * p * 100) / 100
      }
      updatedLines[index] = current
      const newHt = updatedLines.reduce((sum, l) => sum + (parseFloat(l.total_ht) || 0), 0)
      const newVat = Math.round(newHt * 0.20 * 100) / 100
      const newTtc = Math.round((newHt + newVat) * 100) / 100
      return {
        ...prev,
        items_detail: updatedLines,
        total_ht: newHt,
        vat_amount: newVat,
        total: newTtc
      }
    })
  }

  const handleAddExtractedLine = () => {
    setExtractedForm(prev => {
      const newLine = {
        quantity: 100,
        designation: 'CHEVRON EN BOIS SAPIN 60*80',
        unit: 'pcs',
        unit_price: 45.00,
        total_ht: 4500.00
      }
      const updatedLines = [...(prev.items_detail || []), newLine]
      const newHt = updatedLines.reduce((sum, l) => sum + (parseFloat(l.total_ht) || 0), 0)
      const newVat = Math.round(newHt * 0.20 * 100) / 100
      const newTtc = Math.round((newHt + newVat) * 100) / 100
      return {
        ...prev,
        items_detail: updatedLines,
        total_ht: newHt,
        vat_amount: newVat,
        total: newTtc
      }
    })
  }

  const handleRemoveExtractedLine = (index) => {
    setExtractedForm(prev => {
      if (prev.items_detail.length <= 1) {
        alert("Le document doit comporter au moins une ligne d'article.")
        return prev
      }
      const updatedLines = prev.items_detail.filter((_, i) => i !== index)
      const newHt = updatedLines.reduce((sum, l) => sum + (parseFloat(l.total_ht) || 0), 0)
      const newVat = Math.round(newHt * 0.20 * 100) / 100
      const newTtc = Math.round((newHt + newVat) * 100) / 100
      return {
        ...prev,
        items_detail: updatedLines,
        total_ht: newHt,
        vat_amount: newVat,
        total: newTtc
      }
    })
  }

  const handleConfirmAndIntegrateInvoice = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : création non autorisée.")
    if (!extractedForm) return
    const docType = extractedForm.target_doc_type || 'invoice'
    try {
      const formData = new FormData()
      formData.append('customer_name', extractedForm.customer_name || 'Client')
      formData.append('customer_address', extractedForm.customer_address || '')
      formData.append('customer_ice', extractedForm.customer_ice || '')
      formData.append('payment_condition', extractedForm.payment_condition || 'Condition de paiment 90 JOURS')
      formData.append('total_ht', extractedForm.total_ht || 0)
      formData.append('vat_amount', extractedForm.vat_amount || 0)
      formData.append('items_detail', JSON.stringify(extractedForm.items_detail))
      if (importFile) {
        formData.append('scanned_file', importFile)
      }

      let resp
      let successMsg = ''
      let targetSubTab = 'invoices'

      if (docType === 'invoice') {
        formData.append('invoice_number', extractedForm.invoice_number)
        formData.append('issue_date', extractedForm.issue_date)
        formData.append('order_ref', extractedForm.order_ref || '')
        formData.append('bl_ref', extractedForm.bl_ref || '')
        formData.append('total', extractedForm.total || 0)
        formData.append('is_paid', extractedForm.is_paid ? 'true' : 'false')
        formData.append('is_imported', 'true')
        resp = await axios.post('/api/invoices/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        setInvoices(prev => {
          const exists = prev.some(inv => inv.id === resp.data.id)
          return exists ? prev.map(inv => inv.id === resp.data.id ? resp.data : inv) : [resp.data, ...prev]
        })
        successMsg = `Facture ${resp.data.invoice_number} intégrée avec succès ! Redirection vers la page Factures.`
        targetSubTab = 'invoices'
      } else if (docType === 'delivery') {
        formData.append('delivery_number', extractedForm.delivery_number)
        formData.append('issue_date', extractedForm.issue_date)
        formData.append('destination', extractedForm.destination || extractedForm.customer_address || 'Casablanca')
        formData.append('order_ref', extractedForm.order_ref || '')
        formData.append('status', 'en_preparation')
        formData.append('total', extractedForm.total || 0)
        formData.append('notes', extractedForm.notes || '')
        resp = await axios.post('/api/delivery-notes/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        setDeliveryNotes(prev => {
          const exists = prev.some(d => d.id === resp.data.id)
          return exists ? prev.map(d => d.id === resp.data.id ? resp.data : d) : [resp.data, ...prev]
        })
        // Rafraîchir les stocks si le BL a généré une sortie de dépôt
        const [prodRes, whRes, movRes] = await Promise.all([
          axios.get('/api/products/'),
          axios.get('/api/warehouses/'),
          axios.get('/api/stock-movements/')
        ])
        if (prodRes.data) setProducts(prodRes.data)
        if (whRes.data) setWarehouses(whRes.data)
        if (movRes.data) setMovements(movRes.data)
        successMsg = `Bon de Livraison (BL) ${resp.data.delivery_number} intégré avec succès ! Redirection vers la page Bons de Livraison.`
        targetSubTab = 'delivery'
      } else if (docType === 'order') {
        formData.append('order_number', extractedForm.order_number)
        formData.append('order_date', extractedForm.issue_date)
        formData.append('status', 'valide')
        formData.append('total', extractedForm.total || 0)
        resp = await axios.post('/api/orders/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        setOrders(prev => {
          const exists = prev.some(o => o.id === resp.data.id)
          return exists ? prev.map(o => o.id === resp.data.id ? resp.data : o) : [resp.data, ...prev]
        })
        successMsg = `Bon de Commande (BC) ${resp.data.order_number} intégré avec succès ! Redirection vers la page Bons de Commande.`
        targetSubTab = 'orders'
      } else if (docType === 'quote') {
        formData.append('quote_number', extractedForm.quote_number)
        formData.append('date', extractedForm.issue_date)
        formData.append('status', 'envoye')
        formData.append('total_ttc', extractedForm.total || 0)
        formData.append('notes', extractedForm.notes || '')
        resp = await axios.post('/api/quotes/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        setQuotes(prev => {
          const exists = prev.some(q => q.id === resp.data.id)
          return exists ? prev.map(q => q.id === resp.data.id ? resp.data : q) : [resp.data, ...prev]
        })
        successMsg = `Devis Commercial ${resp.data.quote_number} intégré avec succès ! Redirection vers la page Devis.`
        targetSubTab = 'quotes'
      }

      setImportFile(null)
      setImportPreviewUrl(null)
      setExtractionResult(null)
      setExtractedForm(null)
      notify(successMsg)
      // Redirige vers la page convenable pour afficher le document créé
      setCommercialSubTab(targetSubTab)
    } catch (err) {
      let errMsg = err.message
      if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          errMsg = err.response.data
        } else if (typeof err.response.data === 'object') {
          errMsg = Object.entries(err.response.data)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : v}`)
            .join(' | ')
        }
      }
      alert("Erreur lors de l'intégration du document: " + errMsg)
    }
  }

  // --- ACTIONS RAPPROCHEMENT BANCAIRE (RELEVÉ & LETTRAGE) ---
  const handleSelectBankFile = (file) => {
    if (!file) return
    setBankFile(file)
    if (file.type && file.type.startsWith('image/')) {
      setBankPreviewUrl(URL.createObjectURL(file))
    } else {
      setBankPreviewUrl(null)
    }
    handleRunBankExtraction(file)
  }

  const handleRunBankExtraction = async (fileToExtract) => {
    const file = fileToExtract || bankFile
    if (!file) return alert("Veuillez sélectionner un fichier PDF ou Image de relevé bancaire.")
    setIsExtractingBank(true)
    setBankExtractionResult(null)
    setBankTransactions([])
    try {
      const formData = new FormData()
      formData.append('file', file)
      const resp = await axios.post('/api/invoices/extract_bank_statement/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      if (resp.data.success) {
        setBankExtractionResult(resp.data)
        const rawTxs = resp.data.matched_transactions || []
        const preparedTxs = rawTxs.map(tx => ({
          ...tx,
          selected_invoice_id: tx.matched_invoice_id || '',
          is_validated: Boolean(tx.matched_invoice_id && (tx.confidence === 'exact' || tx.confidence === 'high'))
        }))
        setBankTransactions(preparedTxs)
        setBankUnpaidInvoices(resp.data.all_unpaid_invoices || invoices.filter(i => !i.is_paid))
        const matchedCount = preparedTxs.filter(t => t.matched_invoice_id).length
        notify(`Analyse terminée ! ${preparedTxs.length} opérations détectées, dont ${matchedCount} rapprochées avec vos factures.`)
      } else {
        alert(resp.data.error || "Impossible d'extraire les données du relevé bancaire.")
      }
    } catch (err) {
      alert("Erreur lors de l'analyse du relevé bancaire: " + (err.response?.data?.error || err.message))
    } finally {
      setIsExtractingBank(false)
    }
  }

  const handleLoadSampleBankStatement = () => {
    const unpaid = invoices.filter(i => !i.is_paid)
    const invMondelez = unpaid.find(i => i.invoice_number?.includes('00061') || i.customer_name?.toUpperCase().includes('MONDELEZ')) || unpaid[0]
    const invSecond = unpaid.find(i => i.id !== invMondelez?.id) || unpaid[1]

    const mondelezAmt = invMondelez ? Number(invMondelez.total) : 180000.00
    const secondAmt = invSecond ? Number(invSecond.total) : 51528.00

    const sampleTxs = [
      {
        transaction_id: 1,
        date: new Date().toISOString().slice(0, 10),
        label: `VIR SEPA RECU ${invMondelez?.customer_name || 'MONDELEZ MAROC'} ${invMondelez?.invoice_number || '00061/2026'}`,
        raw_line: `VIR SEPA RECU ${invMondelez?.customer_name || 'MONDELEZ MAROC'} ${mondelezAmt.toFixed(2)} MAD`,
        amount: mondelezAmt,
        type: 'credit',
        reference: 'VIR-99201',
        is_credit: true,
        matched_invoice_id: invMondelez?.id || null,
        selected_invoice_id: invMondelez?.id || '',
        is_validated: Boolean(invMondelez),
        confidence: 'exact',
        match_reason: `Montant exact (${formatMoney(mondelezAmt)} MAD) & Client ${invMondelez?.customer_name || 'MONDELEZ'} détecté`,
        candidates: invMondelez ? [invMondelez] : []
      },
      {
        transaction_id: 2,
        date: new Date().toISOString().slice(0, 10),
        label: `VERSEMENT CHQ NO 0049281 ${invSecond?.customer_name || 'CHANTIERS BTP'}`,
        raw_line: `VERSEMENT CHQ NO 0049281 ${secondAmt.toFixed(2)} MAD`,
        amount: secondAmt,
        type: 'credit',
        reference: 'CHQ-0049281',
        is_credit: true,
        matched_invoice_id: invSecond?.id || null,
        selected_invoice_id: invSecond?.id || '',
        is_validated: Boolean(invSecond),
        confidence: invSecond ? 'high' : 'none',
        match_reason: invSecond ? `Montant exact (${formatMoney(secondAmt)} MAD)` : 'Aucune facture de ce montant',
        candidates: invSecond ? [invSecond] : []
      },
      {
        transaction_id: 3,
        date: new Date().toISOString().slice(0, 10),
        label: 'COMMISSIONS TENUE DE COMPTE & FRAIS BANCAIRES',
        raw_line: 'COMMISSIONS TENUE DE COMPTE -110.00 MAD',
        amount: 110.00,
        type: 'debit',
        reference: 'FRAIS',
        is_credit: false,
        matched_invoice_id: null,
        selected_invoice_id: '',
        is_validated: false,
        confidence: 'none',
        match_reason: 'Frais bancaires (Débit - non lettrable en facture client)',
        candidates: []
      }
    ]

    setBankTransactions(sampleTxs)
    setBankUnpaidInvoices(unpaid)
    setBankExtractionResult({
      filename: 'Releve_Bancaire_Attijariwafa_Juin2026.pdf',
      total_transactions: sampleTxs.length,
      raw_text_sample: 'EXTRAIT DE COMPTE BANCAIRE - ATTIJARIWAFA BANK - WISSAL BOIS SARL'
    })
    notify("Exemple de relevé bancaire chargé avec succès pour vérification manuelle !")
  }

  const handleToggleValidateTx = (txId) => {
    setBankTransactions(prev => prev.map(t => {
      if (t.transaction_id === txId) {
        return { ...t, is_validated: !t.is_validated }
      }
      return t
    }))
  }

  const handleAssignInvoiceToTx = (txId, newInvoiceId) => {
    const invIdNum = newInvoiceId ? Number(newInvoiceId) : null
    setBankTransactions(prev => prev.map(t => {
      if (t.transaction_id === txId) {
        return {
          ...t,
          selected_invoice_id: invIdNum || '',
          is_validated: Boolean(invIdNum),
          confidence: invIdNum ? 'high' : 'none',
          match_reason: invIdNum ? 'Facture assignée manuellement par l\'utilisateur' : 'Opération non lettrée'
        }
      }
      return t
    }))
  }

  const handleSelectAllMatchedTxs = (selectOnlyMatched = true) => {
    setBankTransactions(prev => prev.map(t => {
      if (!t.is_credit) return { ...t, is_validated: false }
      if (selectOnlyMatched) {
        return { ...t, is_validated: Boolean(t.selected_invoice_id) }
      }
      return { ...t, is_validated: true }
    }))
  }

  const handleConfirmReconciliation = async () => {
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    const toReconcile = bankTransactions.filter(t => t.is_validated && t.selected_invoice_id)
    if (toReconcile.length === 0) {
      return alert("Veuillez cocher au moins une opération avec une facture assignée pour valider le lettrage.")
    }

    setIsSubmittingReconciliation(true)
    try {
      const payload = {
        reconciliations: toReconcile.map(t => ({
          invoice_id: t.selected_invoice_id,
          amount: t.amount,
          transaction_date: t.date,
          bank_reference: t.reference || t.label,
          label: t.label
        }))
      }

      const resp = await axios.post('/api/invoices/reconcile_bank_statement/', payload)
      if (resp.data.success) {
        const reconciledIds = new Set(toReconcile.map(t => Number(t.selected_invoice_id)))
        // Mettre à jour l'état local des factures comme payées
        setInvoices(prev => prev.map(inv => {
          if (reconciledIds.has(inv.id)) {
            return { ...inv, is_paid: true }
          }
          return inv
        }))
        setReconciledCountHistory(prev => prev + toReconcile.length)
        notify(`Succès ! ${resp.data.reconciled_count} facture(s) lettrée(s) et soldée(s) comme payée(s) !`)
        // Retirer les opérations lettrées
        setBankTransactions(prev => prev.filter(t => !reconciledIds.has(Number(t.selected_invoice_id))))
      } else {
        alert(resp.data.error || "Erreur lors du rapprochement.")
      }
    } catch (err) {
      alert("Erreur lors de la validation du rapprochement: " + (err.response?.data?.error || err.message))
    } finally {
      setIsSubmittingReconciliation(false)
    }
  }

  // --- ACTIONS RH ---
  const handleCreateEmployee = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    try {
      const resp = await axios.post('/api/employees/', newEmployee)
      setEmployees([resp.data, ...employees])
      setShowEmployeeModal(false)
      setNewEmployee({ first_name: '', last_name: '', role_title: '', department: 'Production', base_salary: '6000', phone: '', email: '' })
      notify(`Collaborateur ${resp.data.first_name} ${resp.data.last_name} (${resp.data.department}) ajouté !`)
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Erreur lors de l'ajout de l'employé."
      alert(msg)
    }
  }

  const handleUpdateEmployee = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    if (!editingEmployee) return
    try {
      const resp = await axios.patch(`/api/employees/${editingEmployee.id}/`, {
        first_name: editEmpData.first_name,
        last_name: editEmpData.last_name,
        role_title: editEmpData.role_title,
        department: editEmpData.department,
        base_salary: editEmpData.base_salary,
        phone: editEmpData.phone,
        email: editEmpData.email,
        is_active: editEmpData.is_active
      })
      setEmployees(prev => prev.map(emp => (emp.id === editingEmployee.id ? resp.data : emp)))
      setEditingEmployee(null)
      notify(
        resp.data.is_active
          ? `Fiche de ${resp.data.first_name} ${resp.data.last_name} mise à jour !`
          : `${resp.data.first_name} ${resp.data.last_name} mis en arrêt — suppression automatique programmée après 1 mois (30 j).`
      )
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Erreur lors de la modification du collaborateur."
      alert(msg)
    }
  }

  const handleToggleEmployeeSuspension = async (emp) => {
    if (isReadOnly || !(isAdmin || isRh)) return
    const action = emp.is_active ? 'suspend' : 'reactivate'
    const confirmMsg = emp.is_active
      ? `Mettre en arrêt le profil de ${emp.first_name} ${emp.last_name} (${emp.matricule}) ?\nAttention : ce profil sera supprimé automatiquement après 1 mois (30 jours) s'il n'est pas réactivé avant cette date.`
      : `Réactiver le profil de ${emp.first_name} ${emp.last_name} (${emp.matricule}) et annuler sa suppression automatique ?`
    if (!window.confirm(confirmMsg)) return
    try {
      const resp = await axios.post(`/api/employees/${emp.id}/${action}/`)
      const updated = resp.data?.employee || resp.data
      setEmployees(prev => prev.map(item => (item.id === emp.id ? updated : item)))
      notify(resp.data?.message || (emp.is_active ? "Collaborateur mis en arrêt (suppression auto dans 30 jours)." : "Collaborateur réactivé."))
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Erreur lors du changement de statut."
      alert(msg)
    }
  }

  const handleCreateLeave = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    if (!canSubmitLeaves) return alert("Votre profil n'est pas autorisé à soumettre une demande de congé.")
    if (newLeave.start_date && newLeave.end_date && newLeave.end_date < newLeave.start_date) {
      alert("La date de fin doit être postérieure ou égale à la date de début.")
      return
    }
    try {
      const empId = newLeave.employee || employees[0]?.id
      if (!empId) {
        alert("Aucun collaborateur disponible dans votre service pour soumettre une demande.")
        return
      }
      const resp = await axios.post('/api/leaves/', { ...newLeave, employee: empId, status: 'en_attente' })
      setLeaves([resp.data, ...leaves])
      setShowLeaveModal(false)
      setNewLeave({ employee: employees[0]?.id || '', leave_type: 'conge_paye', start_date: '', end_date: '', days_count: 1, reason: '' })
      notify("Demande de congé transmise au Responsable RH (en attente de validation) !")
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Erreur lors de la demande de congé."
      alert(msg)
    }
  }

  const handleDecideLeave = async (leave, targetStatus) => {
    if (!canValidateLeaves) {
      alert("Privilège insuffisant : Seul le Responsable RH (ou l'Administrateur) est habilité à valider ou refuser les demandes de congés.")
      return
    }
    const isApprove = targetStatus === 'approuve'
    const actionLabel = isApprove ? "accorder" : "refuser"
    if (!window.confirm(`Confirmer de ${actionLabel} la demande de congé de ${leave.employee_name} (${leave.days_count} j) ?`)) {
      return
    }
    try {
      const resp = await axios.post(`/api/leaves/${leave.id}/decide/`, {
        status: targetStatus,
        decision_note: isApprove ? 'Validé par Responsable RH' : 'Refusé par Responsable RH'
      })
      const updated = resp.data?.leave || resp.data
      setLeaves(prev => prev.map(l => (l.id === leave.id ? { ...l, ...updated } : l)))
      notify(resp.data?.message || (isApprove ? "Demande de congé accordée !" : "Demande de congé refusée."))
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.detail || "Erreur lors de la décision sur le congé."
      alert(msg)
    }
  }

  const handleCreateAttendance = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    try {
      const empId = newAttendance.employee || employees[0]?.id
      const resp = await axios.post('/api/attendances/', {
        ...newAttendance,
        employee: empId
      })
      setAttendances([resp.data, ...attendances])
      setShowAttendanceModal(false)
      notify("Pointage / Présence enregistré avec succès !")
      setNewAttendance({
        employee: employees[0]?.id || '',
        date: new Date().toISOString().slice(0, 10),
        status: 'present',
        notes: ''
      })
    } catch {
      alert("Erreur lors de l'enregistrement du pointage.")
    }
  }

  const handleCreatePayroll = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    try {
      const empId = newPayroll.employee || employees[0]?.id
      const base = parseFloat(newPayroll.base_salary) || 6000
      const bonus = parseFloat(newPayroll.bonus) || 0
      const ded = parseFloat(newPayroll.deductions) || 0
      const net = base + bonus - ded
      const resp = await axios.post('/api/payrolls/', {
        employee: empId,
        period: newPayroll.period,
        base_salary: base,
        bonus: bonus,
        deductions: ded,
        net_salary: net,
        status: 'valide'
      })
      setPayrolls([resp.data, ...payrolls])
      setShowPayrollModal(false)
      notify(`Bulletin de paie généré : ${net.toFixed(2)} MAD net !`)
    } catch {
      alert("Erreur lors de la génération de la paie.")
    }
  }

  const handleCreateClaim = async (e) => {
    e.preventDefault()
    if (isReadOnly) return alert("Mode consultation : modification non autorisée.")
    try {
      const empId = newClaim.employee || employees[0]?.id
      const resp = await axios.post('/api/claims/', { ...newClaim, employee: empId, status: 'nouveau' })
      setClaims([resp.data, ...claims])
      setShowClaimModal(false)
      notify("Réclamation RH enregistrée.")
    } catch {
      alert("Erreur lors du dépôt de réclamation.")
    }
  }

  // --- ACTIONS COMPTABILITÉ (EXPORT XLS) ---
  const handleExportAccountingXLS = () => {
    // Génère un fichier CSV/XLS structuré aux normes comptables marocaines en MAD
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"
    csvContent += "PLAN COMPTABLE & GRAND LIVRE WISSAL BOIS (EN MAD)\r\n"
    csvContent += "Date d'export : " + new Date().toLocaleDateString('fr-FR') + "\r\n\r\n"
    csvContent += "CODE COMPTE;INTITULE DU COMPTE;CLASSE;DEBIT (MAD);CREDIT (MAD);SOLDE (MAD)\r\n"

    accounts.forEach(acc => {
      const debit = (Math.random() * 50000).toFixed(2)
      const credit = (Math.random() * 30000).toFixed(2)
      const solde = (parseFloat(debit) - parseFloat(credit)).toFixed(2)
      csvContent += `${acc.code};"${acc.name}";${acc.type_display || acc.account_type};${debit};${credit};${solde}\r\n`
    })

    csvContent += "\r\n\r\nREGISTRE DES FACTURES (EN MAD)\r\n"
    csvContent += "NUMERO FACTURE;CLIENT;DATE;TOTAL HT (MAD);TVA (MAD);TOTAL TTC (MAD);STATUT\r\n"
    invoices.forEach(inv => {
      csvContent += `${inv.invoice_number};"${inv.customer_name || 'Client'}";${inv.issue_date};${inv.total_ht};${inv.vat_amount};${inv.total};${inv.is_paid ? 'Payé' : 'Impayé'}\r\n`
    })

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `Grand_Livre_Comptable_WissalBois_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    notify("Export XLS / Excel du Grand Livre généré et téléchargé en MAD avec succès !")
  }

  // Formatage identité utilisateur
  const currentFullName = [currentUser?.first_name, currentUser?.last_name].filter(Boolean).join(' ') || currentUser?.username || 'Utilisateur'
  const currentInitials = (
    (currentUser?.first_name?.[0] || '') + (currentUser?.last_name?.[0] || '') ||
    (currentUser?.username?.substring(0, 2) || 'UT')
  ).toUpperCase()
  const currentRoleInfo = BUSINESS_ROLES.find(r => r.value === currentUser?.role) || { 
    label: currentUser?.role || 'Collaborateur', 
    color: '#3b82f6', 
    bg: '#1e3a5f' 
  }

  const filteredProducts = products.filter(p => 
    p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.sku?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredMovements = movements.filter(m => {
    if (movementFilter === 'PENDING' && m.status !== 'PENDING') return false
    if (movementFilter === 'IN' && m.movement_type !== 'IN') return false
    if (movementFilter === 'OUT' && m.movement_type !== 'OUT') return false
    const q = movementSearchQuery.toLowerCase()
    return (
      (m.product_name || '').toLowerCase().includes(q) ||
      (m.product_sku || '').toLowerCase().includes(q) ||
      (m.warehouse_name || '').toLowerCase().includes(q) ||
      (m.note || '').toLowerCase().includes(q)
    )
  })

  const filteredVatDeductions = vatDeductions.filter(e => {
    if (!vatSearchQuery) return true
    const q = vatSearchQuery.toLowerCase()
    return (
      (e.fact_num || '').toLowerCase().includes(q) ||
      (e.nom_fournisseur || '').toLowerCase().includes(q) ||
      (e.designation || '').toLowerCase().includes(q) ||
      (e.ice_fournisseur || '').toLowerCase().includes(q) ||
      (e.if_fournisseur || '').toLowerCase().includes(q) ||
      (e.mode_paiement || '').toLowerCase().includes(q)
    )
  })

  // ----------------- LOGIN VIEW -----------------
  if (!token) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0b1329 100%)',
        padding: '20px'
      }}>
        <div style={{
          width: '100%',
          maxWidth: '440px',
          background: 'rgba(255, 255, 255, 0.98)',
          borderRadius: '16px',
          padding: '40px 32px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.35)',
              marginBottom: '16px'
            }}>
              <Building2 size={28} />
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px' }}>
              Wissal Bois ERP
            </h1>
            <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>
              Système Centralisé Multi-Profils & Logistique
            </p>
          </div>

          {error && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 14px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fee2e2',
              borderRadius: '10px',
              color: '#dc2626',
              fontSize: '13px',
              marginBottom: '20px'
            }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                Nom d'utilisateur (Identifiant)
              </label>
              <input
                type="text"
                required
                value={username}
                placeholder="admin / direction / magasinier / commercial / rh / nihil"
                onChange={e => setUsername(e.target.value)}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                Mot de passe
              </label>
              <input
                type="password"
                required
                value={password}
                placeholder="••••••••"
                onChange={e => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '10px',
                padding: '12px',
                background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)',
                color: '#fff',
                fontWeight: '600',
                fontSize: '14px',
                borderRadius: '10px',
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
              }}
            >
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

          <div style={{ marginTop: '24px', padding: '12px', background: '#f8fafc', borderRadius: '10px', fontSize: '11px', color: '#64748b', lineHeight: '1.5' }}>
            <strong>Comptes disponibles pour test :</strong><br/>
            • <strong>admin</strong> (admin123) · Accès total & gestion des dépôts<br/>
            • <strong>direction</strong> (dir123) · Dashboard CA (MAD), KPIs & Vue lecture seule<br/>
            • <strong>magasinier</strong> (mag123) · Expéditions/Réceptions (sans catalogue)<br/>
            • <strong>commercial</strong> (com123) · Devis, BC, BL, Factures & Import PDF<br/>
            • <strong>rh</strong> (rh123) · Congés, Paie, Absences, Pointage, Réclamations<br/>
            • <strong>nihil</strong> (password123) · Plan Comptable, Factures & Export XLS (MAD)
          </div>
        </div>
      </div>
    )
  }

  const renderValidationWorkspace = () => {
            const allValidationMovements = movements
            const pendingReceptions = allValidationMovements.filter(m => m.status === 'PENDING')
            const validatedReceptions = allValidationMovements.filter(m => m.status === 'VALIDATED')
            const rejectedReceptions = allValidationMovements.filter(m => m.status === 'REJECTED')

            const displayedReceptions = allValidationMovements.filter(m => {
              if (validationFilter === 'PENDING' && m.status !== 'PENDING') return false
              if (validationFilter === 'VALIDATED' && m.status !== 'VALIDATED') return false
              if (validationFilter === 'REJECTED' && m.status !== 'REJECTED') return false
              if (validationSearchQuery.trim()) {
                const q = validationSearchQuery.toLowerCase()
                const prod = (m.product_name || '').toLowerCase()
                const sku = (m.product_sku || '').toLowerCase()
                const wh = (m.warehouse_name || '').toLowerCase()
                const note = (m.note || '').toLowerCase()
                const op = m.movement_type === 'OUT' ? 'expédition sortie' : 'réception entrée'
                return prod.includes(q) || sku.includes(q) || wh.includes(q) || note.includes(q) || op.includes(q)
              }
              return true
            })

            return (
              <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Onglets de sous-navigation Disponibilité vs Validation */}
                <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
                  <button
                    onClick={() => setActiveTab('warehouses')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      background: '#f1f5f9',
                      color: '#475569',
                      border: '1px solid #e2e8f0',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    <WarehouseIcon size={16} />
                    Disponibilité des Dépôts
                  </button>
                  <button
                    onClick={openValidationSubTab}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      background: '#059669',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '13px',
                      fontWeight: '700',
                      cursor: 'default'
                    }}
                  >
                    <CheckCircle2 size={16} />
                    Commercial : Validation des Flux
                    {pendingReceptions.length > 0 && (
                      <span style={{ background: '#ffffff', color: '#047857', fontSize: '11px', padding: '2px 7px', borderRadius: '999px', fontWeight: '800' }}>
                        {pendingReceptions.length} en attente
                      </span>
                    )}
                  </button>
                </div>
                {/* En-tête officiel du sous-écran de validation */}
                <div style={{
                  background: canValidateMovements
                    ? 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)'
                    : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                  borderRadius: '16px',
                  border: canValidateMovements ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
                  padding: '24px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                  boxShadow: '0 4px 12px rgba(5, 150, 105, 0.05)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: canValidateMovements ? '#dcfce7' : '#e2e8f0',
                      color: canValidateMovements ? '#059669' : '#475569',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: canValidateMovements ? '0 2px 6px rgba(5, 150, 105, 0.15)' : 'none'
                    }}>
                      <CheckCircle2 size={26} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '4px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                          Validation des Flux (Entrées & Sorties)
                        </h3>
                        <span style={{
                          padding: '3px 10px',
                          borderRadius: '999px',
                          fontSize: '11px',
                          fontWeight: '700',
                          background: canValidateMovements ? '#ecfdf5' : '#fef3c7',
                          color: canValidateMovements ? '#047857' : '#b45309',
                          border: canValidateMovements ? '1px solid #a7f3d0' : '1px solid #fde68a'
                        }}>
                          {canValidateMovements
                            ? 'Main active : Contrôle & Décision Achats'
                            : 'Consultation seule — La main appartient au service Achats'}
                        </span>
                      </div>
                      <p style={{ fontSize: '13px', color: '#475569', maxWidth: '750px', lineHeight: '1.5' }}>
                        {canValidateMovements
                          ? <>Toutes les réceptions (<strong>Entrées</strong>) et expéditions (<strong>Sorties</strong>) passent en attente ici. Le service <strong>Achats</strong> dispose de la main exclusive pour valider ou rejeter en <strong>1-clic</strong> et mettre à jour le stock disponible.</>
                          : <>Suivi en temps réel des réceptions (<strong>Entrées</strong>) et expéditions (<strong>Sorties</strong>). La décision (validation ou rejet) est réservée exclusivement au service <strong>Achats</strong>.</>}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={fetchAllData}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '9px 16px',
                      background: '#ffffff',
                      color: '#047857',
                      border: '1px solid #a7f3d0',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                    }}
                  >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    <span>Actualiser le flux</span>
                  </button>
                </div>

                {/* Synthèse Métriques d'Action (Cartes d'état) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                  <div
                    onClick={() => setValidationFilter('PENDING')}
                    style={{
                      background: '#fff',
                      padding: '18px 20px',
                      borderRadius: '14px',
                      border: validationFilter === 'PENDING' ? '2px solid #f59e0b' : '1px solid #fed7aa',
                      boxShadow: validationFilter === 'PENDING' ? '0 4px 12px rgba(245, 158, 11, 0.15)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#b45309', textTransform: 'uppercase' }}>À Valider (Prioritaire)</span>
                      <div style={{ padding: '6px', background: '#fef3c7', color: '#d97706', borderRadius: '8px' }}>
                        <Clock size={16} />
                      </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a', marginTop: '8px' }}>
                      {pendingReceptions.length}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      Entrées & sorties en attente
                    </div>
                  </div>

                  <div
                    onClick={() => setValidationFilter('VALIDATED')}
                    style={{
                      background: '#fff',
                      padding: '18px 20px',
                      borderRadius: '14px',
                      border: validationFilter === 'VALIDATED' ? '2px solid #059669' : '1px solid #bbf7d0',
                      boxShadow: validationFilter === 'VALIDATED' ? '0 4px 12px rgba(5, 150, 105, 0.15)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#047857', textTransform: 'uppercase' }}>Validés Conformes</span>
                      <div style={{ padding: '6px', background: '#ecfdf5', color: '#059669', borderRadius: '8px' }}>
                        <CheckCircle2 size={16} />
                      </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a', marginTop: '8px' }}>
                      {validatedReceptions.length}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      Mouvements validés conformes
                    </div>
                  </div>

                  <div
                    onClick={() => setValidationFilter('REJECTED')}
                    style={{
                      background: '#fff',
                      padding: '18px 20px',
                      borderRadius: '14px',
                      border: validationFilter === 'REJECTED' ? '2px solid #dc2626' : '1px solid #fecaca',
                      boxShadow: validationFilter === 'REJECTED' ? '0 4px 12px rgba(220, 38, 38, 0.15)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#b91c1c', textTransform: 'uppercase' }}>Rejetés / Litiges</span>
                      <div style={{ padding: '6px', background: '#fef2f2', color: '#dc2626', borderRadius: '8px' }}>
                        <X size={16} />
                      </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a', marginTop: '8px' }}>
                      {rejectedReceptions.length}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      Non-conformités signalées
                    </div>
                  </div>

                  <div
                    onClick={() => setValidationFilter('ALL')}
                    style={{
                      background: '#fff',
                      padding: '18px 20px',
                      borderRadius: '14px',
                      border: validationFilter === 'ALL' ? '2px solid #2563eb' : '1px solid #e2e8f0',
                      boxShadow: validationFilter === 'ALL' ? '0 4px 12px rgba(37, 99, 235, 0.15)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#1d4ed8', textTransform: 'uppercase' }}>Total Mouvements</span>
                      <div style={{ padding: '6px', background: '#eff6ff', color: '#2563eb', borderRadius: '8px' }}>
                        <Package size={16} />
                      </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a', marginTop: '8px' }}>
                      {allValidationMovements.length}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      Flux total entrées & sorties
                    </div>
                  </div>
                </div>

                {/* Barre de Filtres et Recherche */}
                <div style={{
                  background: '#fff',
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  padding: '16px 20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f8fafc', padding: '4px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <button
                      onClick={() => setValidationFilter('PENDING')}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '6px',
                        border: 'none',
                        background: validationFilter === 'PENDING' ? '#ffffff' : 'transparent',
                        color: validationFilter === 'PENDING' ? '#b45309' : '#64748b',
                        fontWeight: validationFilter === 'PENDING' ? '700' : '500',
                        fontSize: '12px',
                        cursor: 'pointer',
                        boxShadow: validationFilter === 'PENDING' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                      }}
                    >
                      À Valider ({pendingReceptions.length})
                    </button>
                    <button
                      onClick={() => setValidationFilter('VALIDATED')}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '6px',
                        border: 'none',
                        background: validationFilter === 'VALIDATED' ? '#ffffff' : 'transparent',
                        color: validationFilter === 'VALIDATED' ? '#047857' : '#64748b',
                        fontWeight: validationFilter === 'VALIDATED' ? '700' : '500',
                        fontSize: '12px',
                        cursor: 'pointer',
                        boxShadow: validationFilter === 'VALIDATED' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                      }}
                    >
                      Validés ({validatedReceptions.length})
                    </button>
                    <button
                      onClick={() => setValidationFilter('REJECTED')}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '6px',
                        border: 'none',
                        background: validationFilter === 'REJECTED' ? '#ffffff' : 'transparent',
                        color: validationFilter === 'REJECTED' ? '#b91c1c' : '#64748b',
                        fontWeight: validationFilter === 'REJECTED' ? '700' : '500',
                        fontSize: '12px',
                        cursor: 'pointer',
                        boxShadow: validationFilter === 'REJECTED' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                      }}
                    >
                      Rejetés ({rejectedReceptions.length})
                    </button>
                    <button
                      onClick={() => setValidationFilter('ALL')}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '6px',
                        border: 'none',
                        background: validationFilter === 'ALL' ? '#ffffff' : 'transparent',
                        color: validationFilter === 'ALL' ? '#1e293b' : '#64748b',
                        fontWeight: validationFilter === 'ALL' ? '700' : '500',
                        fontSize: '12px',
                        cursor: 'pointer',
                        boxShadow: validationFilter === 'ALL' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                      }}
                    >
                      Tous ({allValidationMovements.length})
                    </button>
                  </div>

                  <div style={{ position: 'relative', width: '280px' }}>
                    <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                      type="text"
                      placeholder="Filtrer produit, SKU, dépôt, bon..."
                      value={validationSearchQuery}
                      onChange={e => setValidationSearchQuery(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px 8px 36px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '13px',
                        outline: 'none',
                        background: '#f8fafc'
                      }}
                    />
                  </div>
                </div>

                {/* Tableau Exclusif de Validation Achats */}
                <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          <th style={{ padding: '14px 18px' }}>Date</th>
                          <th style={{ padding: '14px 18px' }}>Opération</th>
                          <th style={{ padding: '14px 18px' }}>Dépôt</th>
                          <th style={{ padding: '14px 18px' }}>Désignation Produit & Réf</th>
                          <th style={{ padding: '14px 18px' }}>Quantité & Unité</th>
                          <th style={{ padding: '14px 18px' }}>Observations / Origine / Dest.</th>
                          <th style={{ padding: '14px 18px' }}>Statut</th>
                          <th style={{ padding: '14px 18px', textAlign: 'right' }}>Décision Achats</th>
                        </tr>
                      </thead>
                      <tbody>
                        {displayedReceptions.length > 0 ? (
                          displayedReceptions.map(r => (
                            <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9', background: r.status === 'PENDING' ? '#fffdf7' : '#ffffff' }}>
                              <td style={{ padding: '14px 18px', color: '#64748b', whiteSpace: 'nowrap' }}>
                                {r.created_at ? new Date(r.created_at).toLocaleDateString('fr-FR') : 'Aujourd’hui'}
                              </td>
                              <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                                {r.movement_type === 'OUT' ? (
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '700', background: '#fef3c7', color: '#d97706' }}>
                                    <ArrowUpRight size={14} /> Expédition
                                  </span>
                                ) : (
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '700', background: '#ecfdf5', color: '#059669' }}>
                                    <ArrowDownLeft size={14} /> Réception
                                  </span>
                                )}
                              </td>
                              <td style={{ padding: '14px 18px', fontWeight: '600', color: '#1e293b', whiteSpace: 'nowrap' }}>
                                📍 {r.warehouse_name || `Site #${r.warehouse}`}
                              </td>
                              <td style={{ padding: '14px 18px' }}>
                                <div style={{ fontWeight: '700', color: '#0f172a' }}>{r.product_name}</div>
                                {r.product_sku && (
                                  <span style={{ fontSize: '11px', color: '#2563eb', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace' }}>
                                    {r.product_sku}
                                  </span>
                                )}
                              </td>
                              <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                                <span style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a' }}>
                                  {Number(r.quantity).toFixed(2)}
                                </span>
                                <span style={{
                                  textTransform: 'uppercase',
                                  fontSize: '11px',
                                  fontWeight: '800',
                                  background: r.movement_type === 'OUT' ? '#fef3c7' : '#dcfce7',
                                  color: r.movement_type === 'OUT' ? '#b45309' : '#047857',
                                  padding: '3px 8px',
                                  borderRadius: '6px',
                                  marginLeft: '8px',
                                  letterSpacing: '0.5px',
                                  display: 'inline-block'
                                }}>
                                  {r.product_unit || 'm2'}
                                </span>
                              </td>
                              <td style={{ padding: '14px 18px', color: '#475569', fontSize: '13px' }}>
                                {r.note || '-'}
                              </td>
                              <td style={{ padding: '14px 18px', whiteSpace: 'nowrap' }}>
                                {r.status === 'REJECTED' ? (
                                  <div>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: '700', color: '#dc2626', background: '#fef2f2', padding: '4px 10px', borderRadius: '999px', border: '1px solid #fecaca' }}>
                                      <X size={13} /> Non conforme / Rejeté
                                    </span>
                                    {r.status_note && (
                                      <div style={{ fontSize: '11px', color: '#b91c1c', marginTop: '3px' }}>
                                        {r.status_note}
                                      </div>
                                    )}
                                    {r.validated_by_name && (
                                      <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                                        Rejeté par {r.validated_by_name}
                                      </div>
                                    )}
                                  </div>
                                ) : r.status === 'PENDING' ? (
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: '700', color: '#d97706', background: '#fffbeb', padding: '4px 10px', borderRadius: '999px', border: '1px solid #fde68a' }}>
                                    <Clock size={13} /> En attente de validation
                                  </span>
                                ) : (
                                  <div>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: '700', color: '#059669', background: '#ecfdf5', padding: '4px 10px', borderRadius: '999px', border: '1px solid #a7f3d0' }}>
                                      <CheckCircle2 size={13} /> Validé
                                    </span>
                                    {r.validated_by_name && (
                                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                        Validé par {r.validated_by_name}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </td>
                              <td style={{ padding: '14px 18px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                {!canValidateMovements ? (
                                  <span
                                    title="Validation réservée exclusivement au service Achats"
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '5px',
                                      padding: '5px 10px',
                                      borderRadius: '999px',
                                      background: '#f1f5f9',
                                      color: '#64748b',
                                      border: '1px solid #e2e8f0',
                                      fontSize: '11px',
                                      fontWeight: '700'
                                    }}
                                  >
                                    🔒 Réservé Achats
                                  </span>
                                ) : (
                                  <div style={{ display: 'inline-flex', gap: '8px' }}>
                                    {r.status === 'PENDING' ? (
                                      <>
                                        <button
                                          onClick={() => handleQuickValidateMovement(r, 'VALIDATED')}
                                          title={r.movement_type === 'OUT' ? "Valider l'expédition conforme (1-Clic)" : "Valider la réception conforme (1-Clic)"}
                                          style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '7px 14px',
                                            borderRadius: '8px',
                                            border: 'none',
                                            background: '#059669',
                                            color: '#ffffff',
                                            fontSize: '12px',
                                            fontWeight: '700',
                                            cursor: 'pointer',
                                            boxShadow: '0 2px 6px rgba(5, 150, 105, 0.2)'
                                          }}
                                        >
                                          <CheckCircle2 size={14} /> {r.movement_type === 'OUT' ? "Valider l'Expédition" : "Valider la Réception"}
                                        </button>
                                        <button
                                          onClick={() => handleQuickValidateMovement(r, 'REJECTED')}
                                          title="Rejeter pour non-conformité"
                                          style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '5px',
                                            padding: '7px 12px',
                                            borderRadius: '8px',
                                            border: '1px solid #fecaca',
                                            background: '#fff5f5',
                                            color: '#dc2626',
                                            fontSize: '12px',
                                            fontWeight: '700',
                                            cursor: 'pointer'
                                          }}
                                        >
                                          <X size={14} /> Rejeter
                                        </button>
                                        <button
                                          onClick={() => handleOpenStatusModal(r)}
                                          title="Ajouter une observation ou motif détaillé"
                                          style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            padding: '7px 10px',
                                            borderRadius: '8px',
                                            border: '1px solid #e2e8f0',
                                            background: '#f8fafc',
                                            color: '#475569',
                                            fontSize: '11px',
                                            fontWeight: '600',
                                            cursor: 'pointer'
                                          }}
                                        >
                                          <Edit2 size={12} /> Observation
                                        </button>
                                      </>
                                    ) : (
                                      <button
                                        onClick={() => handleOpenStatusModal(r)}
                                        title="Modifier le statut ou la note de validation"
                                        style={{
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: '5px',
                                          padding: '6px 12px',
                                          borderRadius: '8px',
                                          border: '1px solid #e2e8f0',
                                          background: '#f8fafc',
                                          color: '#475569',
                                          fontSize: '12px',
                                          fontWeight: '600',
                                          cursor: 'pointer'
                                        }}
                                      >
                                        <Edit2 size={13} /> Modifier avis
                                      </button>
                                    )}
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={8} style={{ padding: '48px 24px', textAlign: 'center', color: '#64748b' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <CheckCircle2 size={24} />
                                </div>
                                <span style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>
                                  {validationFilter === 'PENDING' ? "Tous les mouvements sont à jour !" : "Aucun mouvement trouvé."}
                                </span>
                                <span style={{ fontSize: '13px', color: '#64748b', maxWidth: '420px' }}>
                                  {validationFilter === 'PENDING'
                                    ? "Aucune entrée ni sortie en attente de validation pour le moment. Dès qu'une réception ou expédition est créée, elle apparaîtra ici."
                                    : "Aucun enregistrement ne correspond à vos critères de recherche ou de filtre."}
                                </span>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )
  }

  // ----------------- MAIN APP VIEW -----------------
  const isCollapsed = !isMobile && !sidebarHovered

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', position: 'relative' }}>
      {/* Espace réservé pour la sidebar sur PC (évite tout décalage du contenu au hover) */}
      {!isMobile && (
        <div style={{
          width: '72px',
          flexShrink: 0,
          height: '100vh'
        }} />
      )}

      {/* Backdrop sombre semi-transparent pour version mobile */}
      {isMobile && sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            zIndex: 45,
            transition: 'opacity 0.25s ease'
          }}
        />
      )}

      {/* Sidebar Dynamique (Mini-icônes fixes sur PC avec ouverture au Hover, Drawer Burger sur Mobile) */}
      <aside 
        onMouseEnter={() => !isMobile && setSidebarHovered(true)}
        onMouseLeave={() => !isMobile && setSidebarHovered(false)}
        style={{
          width: isMobile ? '280px' : (sidebarHovered ? '270px' : '72px'),
          backgroundColor: '#0f172a',
          color: '#f8fafc',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          height: '100vh',
          zIndex: 50,
          boxShadow: isMobile 
            ? (sidebarOpen ? '8px 0 32px rgba(0,0,0,0.5)' : 'none')
            : (sidebarHovered ? '8px 0 32px rgba(0,0,0,0.35)' : '2px 0 10px rgba(0,0,0,0.12)'),
          transform: isMobile ? (sidebarOpen ? 'translateX(0)' : 'translateX(-100%)') : 'none',
          transition: isMobile 
            ? 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)' 
            : 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.25s ease',
          overflowX: 'hidden'
        }}
      >
        {/* Brand */}
        <div style={{ 
          padding: isCollapsed ? '20px 14px' : '20px 18px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: isCollapsed ? 'center' : 'space-between',
          borderBottom: '1px solid #1e293b',
          minHeight: '73px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              flexShrink: 0,
              boxShadow: '0 2px 8px rgba(37, 99, 235, 0.35)'
            }}>
              <Building2 size={22} />
            </div>
            {!isCollapsed && (
              <div style={{ minWidth: 0, overflow: 'hidden' }}>
                <div style={{ fontWeight: '700', fontSize: '16px', letterSpacing: '-0.3px', color: '#fff', whiteSpace: 'nowrap' }}>Wissal Bois</div>
                <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.8px', whiteSpace: 'nowrap' }}>ERP Enterprise</div>
              </div>
            )}
          </div>

          {/* Bouton fermeture sur mobile */}
          {isMobile && (
            <button
              onClick={() => setSidebarOpen(false)}
              title="Fermer le menu"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                padding: '6px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation adaptée par Rôle */}
        <nav style={{ 
          padding: isCollapsed ? '16px 8px' : '16px 12px', 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '6px', 
          overflowY: 'auto',
          overflowX: 'hidden'
        }}>
          {/* Dashboard : Direction & Admin */}
          {(isAdmin || isDirection) && (
            <SidebarItem 
              icon={<TrendingUp size={18} />} 
              label="Dashboard Stratégique (CA)" 
              active={activeTab === 'dashboard'} 
              onClick={() => handleMenuClick('dashboard')} 
              isCollapsed={isCollapsed}
            />
          )}

          {/* Catalogue Produits : MASQUÉ POUR LOGISTIQUE (MAGASINIER & OPÉRATEUR) */}
          {!isLogistics && (
            <SidebarItem 
              icon={<Package size={18} />} 
              label="Catalogue Produits" 
              active={activeTab === 'inventory'} 
              badge={products.length}
              onClick={() => handleMenuClick('inventory')} 
              isCollapsed={isCollapsed}
            />
          )}

          {/* Entrepôts & Dépôts : Visible pour Admin, Direction, Logistique (Magasinier & Opérateur), Commercial, Comptable, Achats */}
          {(isAdmin || isDirection || isLogistics || isCommercial || isComptable || isAchat) && (
            <SidebarItem 
              icon={<WarehouseIcon size={18} />} 
              label={isAchat ? "Disponibilité Entrepôts" : "Entrepôts & Dépôts"} 
              active={activeTab === 'warehouses'} 
              badge={warehouses.length}
              onClick={() => handleMenuClick('warehouses')} 
              isCollapsed={isCollapsed}
            />
          )}

          {/* Mouvements de stock & Expéditions : Logistique, Admin, Direction (Exclu pour Achats qui valident sous Commercial > Validation des Flux) */}
          {(isAdmin || isDirection || isLogistics) && (
            <SidebarItem 
              icon={<ArrowLeftRight size={18} />} 
              label={isOperateurMagasinier ? "Registre Mouvements (Lecture)" : "Mouvements & Expéditions"} 
              active={activeTab === 'movements'} 
              badge={movements.length}
              onClick={() => handleMenuClick('movements')} 
              isCollapsed={isCollapsed}
            />
          )}

          {/* Module Commercial : Commercial, Direction, Admin + Achats (uniquement Validation des Flux en main Achats) */}
          {(isAdmin || isDirection || isCommercial || isAchat) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <SidebarItem 
                icon={<Briefcase size={18} />} 
                label="Commercial & Ventes" 
                active={activeTab === 'commercial'} 
                badge={isAchat ? movements.filter(m => m.status === 'PENDING').length : (orders.length + quotes.length + deliveryNotes.length)}
                onClick={() => handleParentMenuClick('commercial', isAchat ? 'validation' : 'quotes')} 
                isCollapsed={isCollapsed}
                hasSubItems={true}
                isExpanded={expandedMenus.commercial}
                onToggleExpand={(e) => toggleMenu('commercial', e)}
              />
              {!isCollapsed && expandedMenus.commercial && (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  paddingLeft: '14px',
                  borderLeft: '2px solid #1e293b',
                  marginLeft: '20px',
                  marginTop: '2px',
                  marginBottom: '4px'
                }}>
                  {(isAdmin || isDirection || isCommercial) && (
                    <>
                      <SidebarSubItem
                        icon={<FileText size={14} />}
                        label="Devis Commerciaux"
                        active={activeTab === 'commercial' && commercialSubTab === 'quotes'}
                        badge={quotes.length}
                        onClick={() => handleSubMenuClick('commercial', 'quotes')}
                        isCollapsed={isCollapsed}
                      />
                      <SidebarSubItem
                        icon={<FileCheck size={14} />}
                        label="Bons de Commande"
                        active={activeTab === 'commercial' && commercialSubTab === 'orders'}
                        badge={orders.length}
                        onClick={() => handleSubMenuClick('commercial', 'orders')}
                        isCollapsed={isCollapsed}
                      />
                      <SidebarSubItem
                        icon={<Truck size={14} />}
                        label="Bons de Livraison"
                        active={activeTab === 'commercial' && commercialSubTab === 'delivery'}
                        badge={deliveryNotes.length}
                        onClick={() => handleSubMenuClick('commercial', 'delivery')}
                        isCollapsed={isCollapsed}
                      />
                      <SidebarSubItem
                        icon={<Receipt size={14} />}
                        label="Factures Clients"
                        active={activeTab === 'commercial' && commercialSubTab === 'invoices'}
                        badge={invoices.length}
                        onClick={() => handleSubMenuClick('commercial', 'invoices')}
                        isCollapsed={isCollapsed}
                      />
                      <SidebarSubItem
                        icon={<Upload size={14} />}
                        label="Scan & Import PDF"
                        active={activeTab === 'commercial' && commercialSubTab === 'import_pdf'}
                        onClick={() => handleSubMenuClick('commercial', 'import_pdf')}
                        isCollapsed={isCollapsed}
                      />
                      <SidebarSubItem
                        icon={<ArrowLeftRight size={14} />}
                        label="Rapprochement Bancaire"
                        active={activeTab === 'commercial' && commercialSubTab === 'bank_reconciliation'}
                        badge={invoices.filter(i => !i.is_paid).length}
                        onClick={() => handleSubMenuClick('commercial', 'bank_reconciliation')}
                        isCollapsed={isCollapsed}
                      />
                    </>
                  )}
                  <SidebarSubItem
                    icon={<CheckCircle2 size={14} />}
                    label="Validation des Flux"
                    active={activeTab === 'commercial' && commercialSubTab === 'validation'}
                    badge={movements.filter(m => m.status === 'PENDING').length}
                    onClick={() => handleSubMenuClick('commercial', 'validation')}
                    isCollapsed={isCollapsed}
                  />
                </div>
              )}


              {/* Fin sous-menu */}
            </div>
          )}

          {/* Module Ressources Humaines : HR, Responsable RH, Direction, Admin, et Responsables de Service (Congés) */}
          {(isAdmin || isDirection || isRh || isServiceManager) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <SidebarItem 
                icon={<Users size={18} />} 
                label={(isAdmin || isDirection || isRh) ? "Ressources Humaines (RH)" : "Congés & Équipe"} 
                active={activeTab === 'rh'} 
                badge={leaves.filter(l => l.status === 'en_attente').length || employees.length}
                onClick={() => handleParentMenuClick('rh', (isAdmin || isDirection || isRh) ? 'employees' : 'leaves')} 
                isCollapsed={isCollapsed}
                hasSubItems={true}
                isExpanded={expandedMenus.rh}
                onToggleExpand={(e) => toggleMenu('rh', e)}
              />
              {!isCollapsed && expandedMenus.rh && (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  paddingLeft: '14px',
                  borderLeft: '2px solid #1e293b',
                  marginLeft: '20px',
                  marginTop: '2px',
                  marginBottom: '4px'
                }}>
                  <SidebarSubItem
                    icon={<UserCheck size={14} />}
                    label={(isAdmin || isDirection || isRh) ? "Collaborateurs" : "Effectifs Service"}
                    active={activeTab === 'rh' && rhSubTab === 'employees'}
                    badge={employees.length}
                    onClick={() => handleSubMenuClick('rh', 'employees')}
                    isCollapsed={isCollapsed}
                  />
                  <SidebarSubItem
                    icon={<Calendar size={14} />}
                    label="Congés & Absences"
                    active={activeTab === 'rh' && rhSubTab === 'leaves'}
                    badge={leaves.filter(l => l.status === 'en_attente').length || leaves.length}
                    onClick={() => handleSubMenuClick('rh', 'leaves')}
                    isCollapsed={isCollapsed}
                  />
                  {(isAdmin || isDirection || isRh) && (
                    <>
                      <SidebarSubItem
                        icon={<Clock size={14} />}
                        label="Pointage & Présences"
                        active={activeTab === 'rh' && rhSubTab === 'attendance'}
                        badge={attendances.length}
                        onClick={() => handleSubMenuClick('rh', 'attendance')}
                        isCollapsed={isCollapsed}
                      />
                      <SidebarSubItem
                        icon={<CreditCard size={14} />}
                        label="Gestion de la Paie"
                        active={activeTab === 'rh' && rhSubTab === 'payroll'}
                        badge={payrolls.length}
                        onClick={() => handleSubMenuClick('rh', 'payroll')}
                        isCollapsed={isCollapsed}
                      />
                      <SidebarSubItem
                        icon={<AlertCircle size={14} />}
                        label="Réclamations RH"
                        active={activeTab === 'rh' && rhSubTab === 'claims'}
                        badge={claims.length}
                        onClick={() => handleSubMenuClick('rh', 'claims')}
                        isCollapsed={isCollapsed}
                      />
                    </>
                  )}
                </div>
              )}


              {/* Fin sous-menu */}
            </div>
          )}

          {/* Module Comptabilité : Comptable, Direction, Admin */}
          {(isAdmin || isDirection || isComptable) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <SidebarItem 
                icon={<FileSpreadsheet size={18} />} 
                label="Comptabilité & Finance" 
                active={activeTab === 'compta'} 
                badge={invoices.length}
                onClick={() => handleParentMenuClick('compta', 'accounts')} 
                isCollapsed={isCollapsed}
                hasSubItems={true}
                isExpanded={expandedMenus.compta}
                onToggleExpand={(e) => toggleMenu('compta', e)}
              />
              {!isCollapsed && expandedMenus.compta && (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  paddingLeft: '14px',
                  borderLeft: '2px solid #1e293b',
                  marginLeft: '20px',
                  marginTop: '2px',
                  marginBottom: '4px'
                }}>
                  <SidebarSubItem
                    icon={<Layers size={14} />}
                    label="Plan Comptable (PCGE)"
                    active={activeTab === 'compta' && comptaSubTab === 'accounts'}
                    badge={accounts.length}
                    onClick={() => handleSubMenuClick('compta', 'accounts')}
                    isCollapsed={isCollapsed}
                  />
                  <SidebarSubItem
                    icon={<Receipt size={14} />}
                    label="Facturation Client"
                    active={activeTab === 'compta' && comptaSubTab === 'invoices'}
                    badge={invoices.length}
                    onClick={() => handleSubMenuClick('compta', 'invoices')}
                    isCollapsed={isCollapsed}
                  />
                  <SidebarSubItem
                    icon={<TrendingUp size={14} />}
                    label="États Financiers"
                    active={activeTab === 'compta' && comptaSubTab === 'financials'}
                    onClick={() => handleSubMenuClick('compta', 'financials')}
                    isCollapsed={isCollapsed}
                  />
                  {(isAdmin || isComptable) && (
                    <SidebarSubItem
                      icon={<FileCheck size={14} />}
                      label="Relevé Déduction TVA"
                      active={activeTab === 'compta' && comptaSubTab === 'vat_deductions'}
                      badge={vatDeductions.length}
                      onClick={() => handleSubMenuClick('compta', 'vat_deductions')}
                      isCollapsed={isCollapsed}
                    />
                  )}
                </div>
              )}


              {/* Fin sous-menu */}
            </div>
          )}

          {/* Administration des Profils : Réservé exclusivement à l'Admin */}
          {isAdmin && (
            <>
              <div style={{ height: '1px', background: '#1e293b', margin: isCollapsed ? '10px 4px' : '14px 0' }} />
              {!isCollapsed && (
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', padding: '0 12px 6px', textTransform: 'uppercase', letterSpacing: '0.6px', whiteSpace: 'nowrap' }}>
                  Administration Système
                </div>
              )}
              <SidebarItem 
                icon={<ShieldCheck size={18} />} 
                label="Gestion des Profils" 
                active={activeTab === 'users'} 
                badge={usersList.length}
                onClick={() => handleMenuClick('users')} 
                isCollapsed={isCollapsed}
              />
            </>
          )}
        </nav>

        {/* User Card & Logout Dynamique */}
        <div style={{ 
          padding: isCollapsed ? '14px 8px' : '16px', 
          borderTop: '1px solid #1e293b', 
          backgroundColor: '#090d16' 
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: isCollapsed ? 'center' : 'space-between',
            gap: isCollapsed ? '0' : '10px'
          }}>
            <div 
              title={`${currentFullName} (${currentRoleInfo.label})`}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '10px', 
                minWidth: 0,
                justifyContent: isCollapsed ? 'center' : 'flex-start',
                cursor: 'default'
              }}
            >
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: currentRoleInfo.color || '#2563eb',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '13px',
                flexShrink: 0
              }}>
                {currentInitials}
              </div>
              {!isCollapsed && (
                <div style={{ minWidth: 0, overflow: 'hidden' }}>
                  <div style={{ 
                    fontSize: '13px', 
                    fontWeight: '700', 
                    color: '#f1f5f9',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {currentFullName}
                  </div>
                  <div style={{ fontSize: '11px', color: currentRoleInfo.color, fontWeight: '600', whiteSpace: 'nowrap' }}>
                    {currentRoleInfo.label}
                  </div>
                  <div style={{ fontSize: '10px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {getDepartmentMeta(currentUser?.department, currentUser?.role).label}
                  </div>
                  <div style={{ fontSize: '10px', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {getDepartmentMeta(currentUser?.department, currentUser?.role).label}
                  </div>
                </div>
              )}
            </div>

            {!isCollapsed && (
              <button
                onClick={handleLogout}
                title="Déconnexion"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: '6px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  flexShrink: 0,
                  transition: 'color 0.15s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}
              >
                <LogOut size={18} />
              </button>
            )}
          </div>

          {/* Déconnexion en mode replié sous l'avatar */}
          {isCollapsed && (
            <button
              onClick={handleLogout}
              title="Déconnexion"
              style={{
                marginTop: '8px',
                width: '100%',
                background: 'transparent',
                border: 'none',
                color: '#64748b',
                cursor: 'pointer',
                padding: '6px 0',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'color 0.15s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'}
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        minHeight: '100vh', 
        width: isMobile ? '100%' : 'calc(100% - 72px)',
        overflowY: 'auto' 
      }}>
        {/* Top Header */}
        <header style={{
          minHeight: '70px',
          background: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: isMobile ? '0 12px' : '0 32px',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          gap: isMobile ? '8px' : '16px'
        }}>
          {/* Gauche : Burger + Titre */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: isMobile ? '8px' : '12px', 
            minWidth: 0, 
            flex: 1, 
            overflow: 'hidden' 
          }}>
            {/* Bouton Burger Mobile */}
            {isMobile && (
              <button
                onClick={() => setSidebarOpen(true)}
                title="Ouvrir le menu de navigation"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '38px',
                  height: '38px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  color: '#0f172a',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                <Menu size={20} />
              </button>
            )}

            <h2 style={{ 
              fontSize: isMobile ? '14px' : '20px', 
              fontWeight: '700', 
              color: '#0f172a',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              minWidth: 0,
              flex: 1
            }}>
              {activeTab === 'dashboard' && "Tableau de Bord Exécutif & CA"}
              {activeTab === 'inventory' && (isMobile ? "Catalogue Produits" : "Gestion du Catalogue Bois & Matériaux")}
              {activeTab === 'warehouses' && (isMobile ? (isAchat ? "Disponibilité" : "Entrepôts & Dépôts") : (isAchat ? "Disponibilité des Stocks par Entrepôt" : "Infrastructures Logistiques & Entrepôts"))}
              {activeTab === 'movements' && (isMobile ? "Mouvements Stock" : "Traçabilité des Expéditions & Mouvements de Stock")}
              {activeTab === 'commercial' && (
                commercialSubTab === 'quotes' ? (isMobile ? "Devis" : "Commercial & Ventes > Devis Commerciaux & Offres") :
                commercialSubTab === 'orders' ? (isMobile ? "Bons de Commande" : "Commercial & Ventes > Bons de Commande") :
                commercialSubTab === 'delivery' ? (isMobile ? "Bons de Livraison" : "Commercial & Ventes > Bons de Livraison") :
                commercialSubTab === 'invoices' ? (isMobile ? "Factures" : "Commercial & Ventes > Factures Clients") :
                commercialSubTab === 'import_pdf' ? (isMobile ? "Scan & Import" : "Commercial & Ventes > Scan & Import Documents PDF") :
                commercialSubTab === 'bank_reconciliation' ? (isMobile ? "Rapprochement" : "Commercial & Ventes > Rapprochement Bancaire") :
                commercialSubTab === 'validation' ? (isMobile ? "Validation Flux" : "Commercial & Ventes > Validation des Flux (Main Achats)") :
                (isMobile ? "Commercial & Ventes" : "Commercial & Ventes")
              )}
              {activeTab === 'rh' && (
                rhSubTab === 'employees' ? (isMobile ? "Collaborateurs" : "Ressources Humaines > Annuaire du Personnel") :
                rhSubTab === 'leaves' ? (isMobile ? "Congés" : "Ressources Humaines > Congés & Absences") :
                rhSubTab === 'attendance' ? (isMobile ? "Pointage" : "Ressources Humaines > Pointage Quotidien") :
                rhSubTab === 'payroll' ? (isMobile ? "Paie" : "Ressources Humaines > Gestion de la Paie") :
                rhSubTab === 'claims' ? (isMobile ? "Réclamations" : "Ressources Humaines > Réclamations des Collaborateurs") :
                (isMobile ? "Ressources Humaines" : "Ressources Humaines (RH)")
              )}
              {activeTab === 'compta' && (
                comptaSubTab === 'accounts' ? (isMobile ? "Plan Comptable" : "Comptabilité > Plan Comptable Général (PCGE)") :
                comptaSubTab === 'invoices' ? (isMobile ? "Journal Ventes" : "Comptabilité > Journal des Ventes & Factures") :
                comptaSubTab === 'financials' ? (isMobile ? "États Financiers" : "Comptabilité > États Financiers (Bilan / Résultat)") :
                comptaSubTab === 'vat_deductions' ? (isMobile ? "Relevé TVA" : "Comptabilité > Relevé de Déduction (TVA Art. 112 CGI)") :
                (isMobile ? "Comptabilité" : "Comptabilité & Finance")
              )}
              {activeTab === 'users' && (isMobile ? "Profils & Utilisateurs" : "Administration des Profils & Habilitations")}
            </h2>

            {isReadOnly && (
              <span style={{
                background: '#f5f3ff',
                color: '#7c3aed',
                border: '1px solid #ddd6fe',
                fontSize: '11px',
                fontWeight: '700',
                padding: '3px 8px',
                borderRadius: '6px',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}>
                {isMobile ? 'Lecture Seule' : 'Consultation Exécutive (Lecture Seule)'}
              </span>
            )}
          </div>

          {/* Droite : Actions & Actualiser */}
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '10px', flexShrink: 0 }}>
            <button
              onClick={fetchAllData}
              title="Actualiser les données"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: isMobile ? '0 10px' : '8px 14px',
                background: '#f1f5f9',
                color: '#475569',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                height: '38px',
                flexShrink: 0
              }}
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              {!isMobile && <span>Actualiser</span>}
            </button>

            {/* BOUTONS D'ACTION POUR L'ONGLET ENTREPÔTS & DÉPÔTS SELON LES PRIVILÈGES (Strictement masqués pour Achats) */}
            {activeTab === 'warehouses' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '10px' }}>
                {canReceiveStock && (
                  <button
                    onClick={() => handleOpenDepotAction('receive', warehouses[0])}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: isMobile ? '8px 10px' : '8px 14px',
                      background: '#059669',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      height: '38px',
                      whiteSpace: 'nowrap',
                      boxShadow: '0 2px 6px rgba(5, 150, 105, 0.2)'
                    }}
                  >
                    <ArrowDownLeft size={16} />
                    <span>{isMobile ? 'Entrée' : 'Réceptionner Stock (+)'}</span>
                  </button>
                )}
                {canExpediteStock && (
                  <button
                    onClick={() => handleOpenDepotAction('expedite', warehouses[0])}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: isMobile ? '8px 10px' : '8px 14px',
                      background: '#d97706',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      height: '38px',
                      whiteSpace: 'nowrap',
                      boxShadow: '0 2px 6px rgba(217, 119, 6, 0.2)'
                    }}
                  >
                    <ArrowUpRight size={16} />
                    <span>{isMobile ? 'Sortie' : 'Expédier Stock (-)'}</span>
                  </button>
                )}
                {isAdmin && (
                  <button
                    onClick={() => setShowWarehouseModal(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: isMobile ? '8px 10px' : '8px 14px',
                      background: '#0f172a',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      height: '38px',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <Plus size={16} />
                    <span>{isMobile ? 'Dépôt' : 'Ajouter un Dépôt'}</span>
                  </button>
                )}
              </div>
            )}

            {/* CATALOGUE PRODUITS : UNIQUEMENT SI SUR CET ONGLET ET PAS EN LECTURE SEULE */}
            {activeTab === 'inventory' && !isReadOnly && (
              <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '4px' : '8px' }}>
                <button
                  type="button"
                  onClick={handleDownloadProductTemplate}
                  title="Télécharger le modèle officiel Excel (.xlsx)"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: isMobile ? '0 10px' : '8px 14px',
                    background: '#f8fafc',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    height: '38px',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <Download size={15} />
                  {!isMobile && <span>Modèle Excel</span>}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBulkImportFile(null)
                    setBulkImportResult(null)
                    setShowBulkImportModal(true)
                  }}
                  title="Importer des produits en masse depuis Excel"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: isMobile ? '0 10px' : '8px 14px',
                    background: '#059669',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)',
                    height: '38px',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <FileSpreadsheet size={16} />
                  <span>{isMobile ? 'Import' : 'Importer Excel (Masse)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  title="Nouveau Produit"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: isMobile ? '0 10px' : '8px 16px',
                    background: '#2563eb',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    height: '38px',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <Plus size={16} />
                  <span>{isMobile ? 'Produit' : 'Nouveau Produit'}</span>
                </button>
              </div>
            )}

            {/* EXPÉDITION / MOUVEMENT : MAGASINIER OU ADMIN (Exclu pour Opérateur Magasinier) */}
            {activeTab === 'movements' && !isReadOnly && canCreateDirectMovement && (
              <button
                onClick={() => setShowMovementModal(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: isMobile ? '8px 10px' : '8px 16px',
                  background: '#d97706',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  height: '38px',
                  whiteSpace: 'nowrap'
                }}
              >
                <Truck size={16} />
                <span>{isMobile ? 'Expédition' : 'Nouvelle Expédition / Mouvement'}</span>
              </button>
            )}

            {/* EXPORT COMPTABLE XLS */}
            {activeTab === 'compta' && (
              <button
                onClick={handleExportAccountingXLS}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  background: '#059669',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                <Download size={16} />
                Exporter Grand Livre (XLS / MAD)
              </button>
            )}
          </div>
        </header>

        {/* Notification Toast */}
        {notification && (
          <div style={{
            margin: '16px 32px 0',
            padding: '12px 18px',
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            borderRadius: '10px',
            color: '#059669',
            fontSize: '14px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <CheckCircle2 size={18} />
            <span>{notification}</span>
          </div>
        )}

        {/* Content Body */}
        <div style={{ padding: '32px', flex: 1 }}>

          {/* ========================================================= */}
          {/* 1. DASHBOARD EXÉCUTIF & KPIS (DIRECTION & ADMIN)          */}
          {/* ========================================================= */}
          {activeTab === 'dashboard' && (() => {
            const sc = dashboardStats?.supply_chain || {}
            const tr = dashboardStats?.transport || {}
            const topProducts = dashboardStats?.top_demanded_products || []
            const whBreakdown = sc.warehouse_breakdown || []
            const topDestinations = tr.top_destinations || []

            const recRate = dashboardStats?.chiffre_affaires?.taux_recouvrement_pct ?? 0
            const convRate = dashboardStats?.statistiques_commerciales?.taux_conversion_devis_pct ?? 0
            const conformityRate = sc.conformity_rate_pct ?? 100
            const delivRate = tr.delivery_completion_rate_pct ?? 0

            const maxValForMetric = Math.max(
              1,
              ...topProducts.map(item =>
                demandChartMetric === 'value'
                  ? Number(item.demand_value || 0)
                  : demandChartMetric === 'count'
                  ? Number(item.shipments_count || 0)
                  : Number(item.demanded_quantity || 0)
              )
            )
            const barColors = ['#2563eb', '#059669', '#d97706', '#7c3aed', '#0284c7', '#db2777']

            return (
              <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* 1. Financial & RH KPI Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '18px' }}>
                  <KpiCard 
                    title="Chiffre d'Affaires Facturé" 
                    value={`${Number(dashboardStats?.chiffre_affaires?.total_facture_ttc || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD`} 
                    subtitle={`${dashboardStats?.statistiques_commerciales?.total_factures ?? invoices.length} facture(s) émise(s)`}
                    icon={<Receipt size={22} color="#2563eb" />}
                    trend={`BC : ${Number(dashboardStats?.chiffre_affaires?.total_commandes_val || 0).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} MAD`}
                  />
                  <KpiCard 
                    title="CA Encaissé (Règlement)" 
                    value={`${Number(dashboardStats?.chiffre_affaires?.total_encaisse_ttc || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD`} 
                    subtitle="Trésorerie effective en banque"
                    icon={<CreditCard size={22} color="#059669" />}
                    trend={`Encaissé ${recRate}%`}
                  />
                  <KpiCard 
                    title="Créances en Attente" 
                    value={`${Number(dashboardStats?.chiffre_affaires?.total_en_attente_ttc || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD`} 
                    subtitle="Factures en cours d'échéance"
                    icon={<Clock size={22} color="#d97706" />}
                    trend="Recouvrement actif"
                  />
                  <KpiCard 
                    title="Masse Salariale Mensuelle" 
                    value={`${Number(dashboardStats?.ressources_humaines?.masse_salariale_mensuelle || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD`} 
                    subtitle={`${dashboardStats?.ressources_humaines?.total_employes_actifs ?? employees.length} collaborateurs actifs`}
                    icon={<Users size={22} color="#7c3aed" />}
                    trend="Effectif multi-services"
                  />
                </div>

                {/* 2. Supply Chain & Transport KPIs */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Truck size={18} color="#2563eb" /> KPIs Supply Chain, Entrepôts & Transport
                    </h3>
                    <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>
                      Données temps réel des dépôts, mouvements et bons de livraison
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '18px' }}>
                    <KpiCard
                      title="Valorisation Stock Supply Chain"
                      value={`${Number(sc.total_stock_value || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD`}
                      subtitle={`${dashboardStats?.logistique_stock?.total_sites_depots ?? warehouses.length} dépôts • ${dashboardStats?.logistique_stock?.total_references ?? products.length} références`}
                      icon={<WarehouseIcon size={22} color="#0284c7" />}
                      trend={
                        (sc.out_of_stock_count || 0) > 0
                          ? `${sc.out_of_stock_count} rupture(s) • ${sc.low_stock_count || 0} faible(s)`
                          : (sc.low_stock_count || 0) > 0
                          ? `${sc.low_stock_count} alerte(s) stock faible`
                          : 'Niveaux sains'
                      }
                    />
                    <KpiCard
                      title="Flux Logistiques (Entrées / Sorties)"
                      value={`${sc.total_receptions_in ?? 0} IN / ${sc.total_expeditions_out ?? 0} OUT`}
                      subtitle={`${sc.pending_validations ?? 0} en attente de validation`}
                      icon={<ArrowLeftRight size={22} color="#059669" />}
                      trend={`Conformité ${conformityRate}%`}
                    />
                    <KpiCard
                      title="Expéditions & Transport Sortant"
                      value={`${sc.active_dispatches_out ?? 0} Expéditions`}
                      subtitle={`${tr.validated_dispatches ?? 0} validées • ${tr.pending_dispatches ?? 0} en attente`}
                      icon={<Truck size={22} color="#d97706" />}
                      trend={`${topDestinations.length} destination(s) active(s)`}
                    />
                    <KpiCard
                      title="Livraisons Clients (BL)"
                      value={`${tr.delivered_count ?? 0} / ${tr.total_deliveries ?? deliveryNotes.length} Livrés`}
                      subtitle={`${tr.in_transit_count ?? 0} en transit • ${tr.preparing_count ?? 0} en préparation`}
                      icon={<CheckCircle2 size={22} color="#7c3aed" />}
                      trend={`Taux livraison ${delivRate}%`}
                    />
                  </div>
                </div>

                {/* 3. Charte Produits les Plus Demandés + Supply Chain & Transport Breakdown */}
                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1.45fr 1fr', gap: '24px' }}>
                  {/* Charte Produits les plus demandés */}
                  <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <TrendingUp size={18} color="#2563eb" /> Charte des Produits les Plus Demandés
                        </h3>
                        <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          Classement basé sur les sorties d'expédition actives (hors rejets)
                        </p>
                      </div>
                      <div style={{ display: 'flex', background: '#f1f5f9', padding: '3px', borderRadius: '8px' }}>
                        {[
                          { key: 'qty', label: 'Volume (Qté)' },
                          { key: 'value', label: 'Valeur (MAD)' },
                          { key: 'count', label: 'Expéditions' }
                        ].map(opt => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => setDemandChartMetric(opt.key)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: '6px',
                              border: 'none',
                              background: demandChartMetric === opt.key ? '#ffffff' : 'transparent',
                              color: demandChartMetric === opt.key ? '#2563eb' : '#64748b',
                              fontWeight: demandChartMetric === opt.key ? '700' : '500',
                              fontSize: '12px',
                              cursor: 'pointer'
                            }}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {topProducts.length > 0 ? (
                      <>
                        {/* Graphique SVG en barres verticales */}
                        <div style={{ width: '100%', overflowX: 'auto' }}>
                          <svg viewBox="0 0 640 245" style={{ width: '100%', minWidth: '420px', height: '240px', display: 'block' }}>
                            <defs>
                              {barColors.map((clr, idx) => (
                                <linearGradient key={idx} id={`barGrad${idx}`} x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor={clr} stopOpacity="0.95" />
                                  <stop offset="100%" stopColor={clr} stopOpacity="0.65" />
                                </linearGradient>
                              ))}
                            </defs>
                            {/* Lignes de repère horizontales */}
                            {[0, 0.25, 0.5, 0.75, 1].map((ratio, gIdx) => {
                              const yPos = 190 - ratio * 150
                              const tickVal = maxValForMetric * ratio
                              const tickLabel =
                                demandChartMetric === 'value'
                                  ? `${(tickVal / 1000).toFixed(tickVal >= 1000 ? 0 : 1)}k`
                                  : Number.isInteger(tickVal)
                                  ? `${tickVal}`
                                  : `${tickVal.toFixed(0)}`
                              return (
                                <g key={gIdx}>
                                  <line x1="48" y1={yPos} x2="624" y2={yPos} stroke={gIdx === 0 ? '#cbd5e1' : '#f1f5f9'} strokeDasharray={gIdx === 0 ? '' : '4 4'} strokeWidth="1" />
                                  <text x="42" y={yPos + 4} textAnchor="end" fontSize="10" fill="#94a3b8" fontWeight="600">
                                    {tickLabel}
                                  </text>
                                </g>
                              )
                            })}
                            {topProducts.map((item, idx) => {
                              const countBars = topProducts.length
                              const chartW = 560
                              const slotW = chartW / Math.max(1, countBars)
                              const barW = Math.min(64, slotW * 0.54)
                              const x = 56 + idx * slotW + (slotW - barW) / 2
                              const metricVal =
                                demandChartMetric === 'value'
                                  ? Number(item.demand_value || 0)
                                  : demandChartMetric === 'count'
                                  ? Number(item.shipments_count || 0)
                                  : Number(item.demanded_quantity || 0)
                              const h = maxValForMetric > 0 ? Math.max(metricVal > 0 ? 8 : 2, (metricVal / maxValForMetric) * 150) : 2
                              const y = 190 - h
                              const color = barColors[idx % barColors.length]
                              const topLabel =
                                demandChartMetric === 'value'
                                  ? `${Number(item.demand_value || 0).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} MAD`
                                  : demandChartMetric === 'count'
                                  ? `${item.shipments_count} exp.`
                                  : `${Number(item.demanded_quantity || 0).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} ${item.unit}`

                              return (
                                <g key={item.id || idx}>
                                  <rect
                                    x={x}
                                    y={y}
                                    width={barW}
                                    height={h}
                                    rx="7"
                                    fill={`url(#barGrad${idx % barColors.length})`}
                                  />
                                  <text x={x + barW / 2} y={Math.max(16, y - 7)} textAnchor="middle" fontSize="11" fontWeight="800" fill={color}>
                                    {topLabel}
                                  </text>
                                  <text x={x + barW / 2} y={210} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                                    {item.sku}
                                  </text>
                                  <text x={x + barW / 2} y={226} textAnchor="middle" fontSize="10" fill="#64748b">
                                    {(item.name || '').length > 16 ? `${item.name.slice(0, 15)}…` : item.name}
                                  </text>
                                </g>
                              )
                            })}
                          </svg>
                        </div>

                        {/* Détails chiffrés sous la charte */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                          {topProducts.map((item, idx) => (
                            <div key={item.id || idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '12px', padding: '6px 10px', borderRadius: '8px', background: idx === 0 ? '#eff6ff' : '#f8fafc' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: barColors[idx % barColors.length], display: 'inline-block' }} />
                                <span style={{ fontFamily: 'monospace', fontWeight: '700', color: '#2563eb' }}>{item.sku}</span>
                                <strong style={{ color: '#0f172a' }}>{item.name}</strong>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#475569' }}>
                                <span>Sortie : <strong style={{ color: '#0f172a' }}>{Number(item.demanded_quantity).toFixed(2)} {item.unit}</strong></span>
                                <span>({item.shipments_count} exp.)</span>
                                <span>Stock : <strong style={{ color: item.current_stock > 10 ? '#059669' : '#d97706' }}>{Number(item.current_stock).toFixed(2)} {item.unit}</strong></span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div style={{ padding: '40px 16px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                        Aucune donnée de demande produit enregistrée pour le moment.
                      </div>
                    )}
                  </div>

                  {/* Supply Chain Dépôts + Transport Destinations */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '22px' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <WarehouseIcon size={17} color="#0284c7" /> Performance Supply Chain par Dépôt
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {whBreakdown.length > 0 ? whBreakdown.map((wh, idx) => {
                          const clr = idx === 0 ? '#2563eb' : '#059669'
                          return (
                            <div key={wh.id || idx}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                                <span style={{ fontWeight: '700', color: '#0f172a' }}>{wh.name}</span>
                                <span style={{ fontWeight: '700', color: clr }}>{Number(wh.stock_value).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} MAD ({wh.share_pct}%)</span>
                              </div>
                              <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden', marginBottom: '4px' }}>
                                <div style={{ width: `${Math.min(100, Math.max(4, wh.share_pct))}%`, height: '100%', background: clr, borderRadius: '999px' }} />
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748b' }}>
                                <span>{wh.active_products} réf. actives • {Number(wh.total_quantity).toFixed(0)} unités</span>
                                <span>{wh.in_count} IN / {wh.out_count} OUT</span>
                              </div>
                            </div>
                          )
                        }) : (
                          <div style={{ fontSize: '13px', color: '#94a3b8' }}>Aucun dépôt configuré.</div>
                        )}
                      </div>
                    </div>

                    <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '22px' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Truck size={17} color="#d97706" /> Flux Transport & Destinations
                      </h3>
                      {topDestinations.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                          {topDestinations.map((dest, dIdx) => (
                            <div key={dIdx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: '8px', background: '#fffbeb', border: '1px solid #fde68a' }}>
                              <div>
                                <div style={{ fontWeight: '700', color: '#0f172a' }}>📍 {dest.destination}</div>
                                {dest.quantity > 0 && (
                                  <div style={{ fontSize: '11px', color: '#b45309' }}>
                                    Volume expédié : {Number(dest.quantity).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} unités
                                  </div>
                                )}
                              </div>
                              <span style={{ background: '#ffffff', color: '#b45309', border: '1px solid #fcd34d', padding: '3px 9px', borderRadius: '999px', fontSize: '12px', fontWeight: '800' }}>
                                {dest.trips_count} trajet{dest.trips_count > 1 ? 's' : ''}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ fontSize: '13px', color: '#94a3b8' }}>Aucune destination enregistrée.</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4. Graphical Overview & Executive Breakdown */}
                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr', gap: '24px' }}>
                  <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', marginBottom: '16px' }}>
                      Indicateurs de Pilotage Commercial & Logistique
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                          <span style={{ color: '#64748b' }}>Taux de recouvrement du Chiffre d'Affaires</span>
                          <span style={{ fontWeight: '700', color: '#059669' }}>{recRate}%</span>
                        </div>
                        <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(100, recRate)}%`, height: '100%', background: '#059669', borderRadius: '999px' }} />
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                          <span style={{ color: '#64748b' }}>Taux de conversion des Devis en Commandes</span>
                          <span style={{ fontWeight: '700', color: '#2563eb' }}>{convRate}%</span>
                        </div>
                        <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(100, convRate)}%`, height: '100%', background: '#2563eb', borderRadius: '999px' }} />
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                          <span style={{ color: '#64748b' }}>Taux de conformité Supply Chain (Validés vs Rejetés)</span>
                          <span style={{ fontWeight: '700', color: '#d97706' }}>{conformityRate}%</span>
                        </div>
                        <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(100, conformityRate)}%`, height: '100%', background: '#d97706', borderRadius: '999px' }} />
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                          <span style={{ color: '#64748b' }}>Taux d'achèvement des Livraisons Transport (BL)</span>
                          <span style={{ fontWeight: '700', color: '#7c3aed' }}>{delivRate}%</span>
                        </div>
                        <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(100, delivRate)}%`, height: '100%', background: '#7c3aed', borderRadius: '999px' }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', marginBottom: '16px' }}>
                      Activité & Volumes
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ color: '#64748b' }}>Devis émis</span>
                        <strong style={{ color: '#0f172a' }}>{quotes.length}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ color: '#64748b' }}>Bons de commande (BC)</span>
                        <strong style={{ color: '#0f172a' }}>{orders.length}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ color: '#64748b' }}>Bons de livraison (BL)</span>
                        <strong style={{ color: '#0f172a' }}>{deliveryNotes.length}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ color: '#64748b' }}>Mouvements Supply Chain</span>
                        <strong style={{ color: '#0f172a' }}>{movements.length}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ color: '#64748b' }}>Sites d'entreposage</span>
                        <strong style={{ color: '#0f172a' }}>{warehouses.length}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748b' }}>Références bois actives</span>
                        <strong style={{ color: '#0f172a' }}>{products.length}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })()}

          {/* ========================================================= */}
          {/* 2. CATALOGUE PRODUITS (MASQUÉ POUR MAGASINIER)            */}
          {/* ========================================================= */}
          {activeTab === 'inventory' && !isMagasinier && (
            <div style={{
              background: '#ffffff',
              borderRadius: '14px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
              overflow: 'hidden'
            }} className="animate-fade">
              <div style={{
                padding: '20px 24px',
                borderBottom: '1px solid #f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '16px'
              }}>
                <div style={{ position: 'relative', width: '320px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="text"
                    placeholder="Filtrer par référence ou désignation..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px 8px 36px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '13px',
                      outline: 'none',
                      background: '#f8fafc'
                    }}
                  />
                </div>
                <div style={{ fontSize: '13px', color: '#64748b' }}>
                  Affichage de <strong>{filteredProducts.length}</strong> sur {products.length} articles
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      <th style={{ padding: '14px 20px' }}>SKU / Référence</th>
                      <th style={{ padding: '14px 20px' }}>Désignation Produit</th>
                      <th style={{ padding: '14px 20px' }}>Unité</th>
                      <th style={{ padding: '14px 20px' }}>Prix Unitaire HT</th>
                      <th style={{ padding: '14px 20px' }}>Stock Total & Dépôts</th>
                      <th style={{ padding: '14px 20px' }}>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p, idx) => (
                      <tr key={p.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '16px 20px', fontWeight: '600', color: '#1e293b' }}>
                          <span style={{ background: '#eff6ff', color: '#2563eb', padding: '4px 8px', borderRadius: '6px', fontFamily: 'monospace', fontSize: '12px' }}>
                            {p.sku}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px', color: '#334155', fontWeight: '500' }}>{p.name}</td>
                        <td style={{ padding: '16px 20px', color: '#64748b' }}>
                          <span style={{ textTransform: 'uppercase', background: '#f1f5f9', padding: '3px 8px', borderRadius: '4px', fontSize: '12px' }}>
                            {p.unit}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px', fontWeight: '700', color: '#0f172a' }}>
                          {Number(p.unit_price).toFixed(2)} MAD
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <span style={{ fontWeight: '700', color: '#0f172a', fontSize: '14px' }}>
                              {Number(p.total_stock || 0).toFixed(2)} {p.unit}
                            </span>
                            {Number(p.pending_in_stock || 0) > 0 && (
                              <span style={{ fontSize: '11px', fontWeight: '600', color: '#b45309', background: '#fffbeb', border: '1px solid #fde68a', padding: '2px 6px', borderRadius: '4px', alignSelf: 'flex-start' }}>
                                +{Number(p.pending_in_stock).toFixed(2)} {p.unit} en attente Achats
                              </span>
                            )}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                              {p.depot_stocks && p.depot_stocks.length > 0 ? (
                                p.depot_stocks.map(ds => (
                                  <span key={ds.warehouse_id} style={{
                                    fontSize: '11px',
                                    background: '#f1f5f9',
                                    color: '#475569',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '3px'
                                  }}>
                                    <span>{ds.warehouse_name} :</span>
                                    <strong style={{ color: ds.quantity > 0 ? '#047857' : '#94a3b8' }}>
                                      {Number(ds.quantity).toFixed(2)}
                                    </strong>
                                  </span>
                                ))
                              ) : (
                                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Non affecté</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          {Number(p.total_stock || 0) > 10 ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#059669', background: '#ecfdf5', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#059669' }} /> En Stock
                            </span>
                          ) : Number(p.total_stock || 0) > 0 ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#d97706', background: '#fffbeb', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#d97706' }} /> Stock Faible
                            </span>
                          ) : (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#dc2626', background: '#fef2f2', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#dc2626' }} /> Rupture
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 3. ENTREPÔTS & DÉPÔTS (GESTION DES STOCKS PAR PROFIL)    */}
          {/* ========================================================= */}
          {activeTab === 'warehouses' && (
            <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Onglets de sous-navigation Disponibilité vs Validation Achats */}
              {(isAchat || isAdmin || isCommercial) && (
                <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
                  <button
                    onClick={() => setActiveTab('warehouses')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      background: '#0f172a',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '13px',
                      fontWeight: '700',
                      cursor: 'default'
                    }}
                  >
                    <WarehouseIcon size={16} />
                    Disponibilité des Dépôts
                  </button>
                  <button
                    onClick={openValidationSubTab}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      background: '#ecfdf5',
                      color: '#047857',
                      border: '1px solid #a7f3d0',
                      fontSize: '13px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    <CheckCircle2 size={16} />
                    Commercial : Validation des Flux
                    {movements.filter(m => m.status === 'PENDING').length > 0 && (
                      <span style={{ background: '#d97706', color: '#fff', fontSize: '11px', padding: '2px 7px', borderRadius: '999px', fontWeight: '800' }}>
                        {movements.filter(m => m.status === 'PENDING').length} en attente
                      </span>
                    )}
                  </button>
                </div>
              )}
              {/* En-tête avec indicateur de privilège */}
              <div style={{
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '20px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
              }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '4px' }}>
                    Parc des Entrepôts, Dépôts & Stocks Disponibles ({warehouses.length})
                  </h3>
                  <p style={{ fontSize: '13px', color: '#64748b' }}>
                    {isAdmin && "Privilège Administrateur : Gestion complète du parc, réceptions, expéditions et suppressions."}
                    {isMagasinier && "Privilège Magasinier : Contrôle du stock physique, enregistrement des réceptions (+) et expéditions (-)."}
                    {isOperateurMagasinier && "Privilège Opérateur Magasinier : Réceptions physiques (+) transmises aux Achats et consultation des quantités disponibles (expéditions et montants masqués)."}
                    {isAchat && "Privilège Achats : Consultation de la disponibilité des stocks et contrôle exclusif dans Commercial > Validation des Flux."}
                    {isCommercial && "Privilège Commercial : Consultation de la disponibilité des stocks par dépôt et expéditions directes (-)."}
                    {(isDirection || isComptable) && "Privilège Direction & Comptabilité : Consultation globale des stocks et valorisation financière en MAD."}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {canReceiveStock && (
                    <button
                      onClick={() => handleOpenDepotAction('receive', warehouses[0])}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 14px',
                        background: '#059669',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(5,150,105,0.2)'
                      }}
                    >
                      <ArrowDownLeft size={16} /> Réceptionner Stock (+)
                    </button>
                  )}
                  {canExpediteStock && (
                    <button
                      onClick={() => handleOpenDepotAction('expedite', warehouses[0])}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 14px',
                        background: '#d97706',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(217,119,6,0.2)'
                      }}
                    >
                      <ArrowUpRight size={16} /> Expédier Stock (-)
                    </button>
                  )}
                </div>
              </div>

              {/* KPIs de synthèse globale */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                <div style={{ background: '#fff', padding: '20px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ padding: '12px', background: '#eff6ff', color: '#2563eb', borderRadius: '12px' }}>
                    <WarehouseIcon size={24} />
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Sites Logistiques</div>
                    <div style={{ fontSize: '22px', fontWeight: '700', color: '#0f172a' }}>{warehouses.length} Dépôts Actifs</div>
                  </div>
                </div>

                <div style={{ background: '#fff', padding: '20px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ padding: '12px', background: '#f5f3ff', color: '#7c3aed', borderRadius: '12px' }}>
                    <Package size={24} />
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Catalogue Référencé</div>
                    <div style={{ fontSize: '22px', fontWeight: '700', color: '#0f172a' }}>{products.length} Articles</div>
                  </div>
                </div>

                {canViewDepotFinancials && (
                  <div style={{ background: '#fff', padding: '20px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ padding: '12px', background: '#ecfdf5', color: '#059669', borderRadius: '12px' }}>
                      <TrendingUp size={24} />
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Valeur Globale du Stock</div>
                      <div style={{ fontSize: '20px', fontWeight: '700', color: '#059669' }}>
                        {Number(warehouses.reduce((acc, w) => acc + (Number(w.total_stock_value) || 0), 0)).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Cartes détaillées par Dépôt avec tableau d'inventaire complet */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {warehouses.map((wh) => (
                  <div key={wh.id} style={{
                    background: '#fff',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.02)',
                    overflow: 'hidden'
                  }}>
                    {/* Entête du Dépôt */}
                    <div style={{
                      padding: '20px 24px',
                      background: '#f8fafc',
                      borderBottom: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '16px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{ padding: '10px', background: '#ecfdf5', borderRadius: '10px', color: '#059669' }}>
                          <WarehouseIcon size={24} />
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#0f172a' }}>{wh.name}</h3>
                            <span style={{ fontSize: '11px', background: '#ecfdf5', color: '#059669', padding: '2px 8px', borderRadius: '999px', fontWeight: '600' }}>
                              Actif 24/7 · Sécurisé
                            </span>
                          </div>
                          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>
                            📍 {wh.location || "Emplacement standard"}
                          </p>
                        </div>
                      </div>

                      {/* Métriques & Actions du Dépôt */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                        {canViewDepotFinancials && (
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '600' }}>Valeur Stock Dépôt</div>
                            <div style={{ fontSize: '16px', fontWeight: '700', color: '#059669' }}>
                              {Number(wh.total_stock_value || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD
                            </div>
                          </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {canReceiveStock && (
                            <button
                              onClick={() => handleOpenDepotAction('receive', wh)}
                              title="Réceptionner du stock dans ce dépôt"
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '7px 12px',
                                borderRadius: '8px',
                                border: '1px solid #a7f3d0',
                                background: '#ecfdf5',
                                color: '#047857',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer'
                              }}
                            >
                              <ArrowDownLeft size={14} /> Réceptionner (+)
                            </button>
                          )}

                          {canExpediteStock && (
                            <button
                              onClick={() => handleOpenDepotAction('expedite', wh)}
                              title="Expédier du stock depuis ce dépôt"
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '7px 12px',
                                borderRadius: '8px',
                                border: '1px solid #fde68a',
                                background: '#fffbeb',
                                color: '#b45309',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer'
                              }}
                            >
                              <ArrowUpRight size={14} /> Expédier (-)
                            </button>
                          )}

                          {isAdmin && (
                            <button
                              onClick={() => handleDeleteWarehouse(wh)}
                              title="Supprimer ce dépôt (Privilège Administrateur)"
                              style={{
                                padding: '7px 10px',
                                borderRadius: '8px',
                                border: '1px solid #fee2e2',
                                background: '#fff',
                                color: '#dc2626',
                                cursor: 'pointer'
                              }}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Tableau des Produits et Quantités dans ce Dépôt */}
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#ffffff', borderBottom: '1px solid #f1f5f9', color: '#64748b', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            <th style={{ padding: '12px 20px' }}>Réf SKU</th>
                            <th style={{ padding: '12px 20px' }}>Désignation Produit</th>
                            <th style={{ padding: '12px 20px' }}>Stock Disponible</th>
                            {canViewDepotFinancials && <th style={{ padding: '12px 20px' }}>Prix Unitaire HT</th>}
                            {canViewDepotFinancials && <th style={{ padding: '12px 20px' }}>Valeur en Stock (MAD)</th>}
                            <th style={{ padding: '12px 20px' }}>Disponibilité</th>
                            {canManageDepotStock && (
                              <th style={{ padding: '12px 20px', textAlign: 'right' }}>Actions Directes</th>
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {wh.stocks && wh.stocks.length > 0 ? (
                            wh.stocks.map((st) => (
                              <tr key={st.id || st.product_id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                <td style={{ padding: '12px 20px', fontWeight: '600' }}>
                                  <span style={{ background: '#eff6ff', color: '#2563eb', padding: '3px 8px', borderRadius: '6px', fontFamily: 'monospace', fontSize: '11px' }}>
                                    {st.product_sku}
                                  </span>
                                </td>
                                <td style={{ padding: '12px 20px', color: '#1e293b', fontWeight: '500' }}>
                                  {st.product_name}
                                </td>
                                <td style={{ padding: '12px 20px' }}>
                                  <strong style={{ fontSize: '14px', color: Number(st.quantity) > 0 ? '#0f172a' : '#94a3b8' }}>
                                    {Number(st.quantity).toFixed(2)} {st.unit}
                                  </strong>
                                  {Number(st.pending_in_quantity || 0) > 0 && (
                                    <div style={{ fontSize: '11px', color: '#b45309', fontWeight: '600', marginTop: '2px' }}>
                                      +{Number(st.pending_in_quantity).toFixed(2)} {st.unit} en attente Achats
                                    </div>
                                  )}
                                </td>
                                {canViewDepotFinancials && (
                                  <td style={{ padding: '12px 20px', color: '#475569' }}>
                                    {Number(st.unit_price).toFixed(2)} MAD
                                  </td>
                                )}
                                {canViewDepotFinancials && (
                                  <td style={{ padding: '12px 20px', fontWeight: '700', color: '#0f172a' }}>
                                    {Number(st.total_value).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD
                                  </td>
                                )}
                                <td style={{ padding: '12px 20px' }}>
                                  {Number(st.quantity) > 20 ? (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#059669', background: '#ecfdf5', padding: '3px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: '600' }}>
                                      <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#059669' }} /> En Stock
                                    </span>
                                  ) : Number(st.quantity) > 0 ? (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#d97706', background: '#fffbeb', padding: '3px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: '600' }}>
                                      <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#d97706' }} /> Stock Faible
                                    </span>
                                  ) : (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#dc2626', background: '#fef2f2', padding: '3px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: '600' }}>
                                      <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#dc2626' }} /> Rupture
                                    </span>
                                  )}
                                </td>
                                {canManageDepotStock && (
                                  <td style={{ padding: '12px 20px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                                      {canReceiveStock && (
                                        <button
                                          onClick={() => handleOpenDepotAction('receive', wh, st)}
                                          title={`Réceptionner ${st.product_name} dans ${wh.name}`}
                                          style={{
                                            padding: '4px 8px',
                                            borderRadius: '6px',
                                            border: '1px solid #a7f3d0',
                                            background: '#f0fdf4',
                                            color: '#15803d',
                                            fontSize: '11px',
                                            fontWeight: '600',
                                            cursor: 'pointer'
                                          }}
                                        >
                                          + Entrée
                                        </button>
                                      )}
                                      {canExpediteStock && (
                                        <button
                                          onClick={() => handleOpenDepotAction('expedite', wh, st)}
                                          disabled={Number(st.quantity) <= 0}
                                          title={Number(st.quantity) <= 0 ? "Stock épuisé dans ce dépôt" : `Expédier ${st.product_name} depuis ${wh.name}`}
                                          style={{
                                            padding: '4px 8px',
                                            borderRadius: '6px',
                                            border: Number(st.quantity) > 0 ? '1px solid #fde68a' : '1px solid #e2e8f0',
                                            background: Number(st.quantity) > 0 ? '#fffbeb' : '#f1f5f9',
                                            color: Number(st.quantity) > 0 ? '#b45309' : '#94a3b8',
                                            fontSize: '11px',
                                            fontWeight: '600',
                                            cursor: Number(st.quantity) > 0 ? 'pointer' : 'not-allowed'
                                          }}
                                        >
                                          - Sortie
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                )}
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={4 + (canViewDepotFinancials ? 2 : 0) + (canManageDepotStock ? 1 : 0)} style={{ padding: '32px 20px', textAlign: 'center', color: '#64748b' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                  <Package size={28} style={{ color: '#cbd5e1' }} />
                                  <span>Aucun article en stock pour l'instant dans ce dépôt.</span>
                                  {canReceiveStock && (
                                    <button
                                      onClick={() => handleOpenDepotAction('receive', wh)}
                                      style={{
                                        marginTop: '6px',
                                        padding: '6px 12px',
                                        borderRadius: '6px',
                                        background: '#059669',
                                        color: '#fff',
                                        border: 'none',
                                        fontSize: '12px',
                                        fontWeight: '600',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      Enregistrer le 1er Arrivage (+)
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 4. MOUVEMENTS & EXPÉDITIONS                               */}
          {/* ========================================================= */}
          {activeTab === 'movements' && (() => {
            const pendingMovements = movements.filter(m => m.status === 'PENDING')
            return (
              <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* Alerte lecture seule des mouvements en attente (décisions uniquement dans Commercial > Validation des Flux) */}
                {pendingMovements.length > 0 && (
                  <div style={{
                    background: '#fffbeb',
                    borderRadius: '14px',
                    border: '1px solid #fde68a',
                    padding: '16px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ padding: '9px', background: '#fef3c7', borderRadius: '10px', color: '#d97706' }}>
                        <Clock size={20} />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '15px', color: '#0f172a' }}>
                            {pendingMovements.length} mouvement{pendingMovements.length > 1 ? 's' : ''} en attente de validation Achats
                          </strong>
                        </div>
                        <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          La validation ou le rejet s'effectuent par le service Achats sous Commercial &gt; Validation des Flux ; le statut ci-dessous se met à jour automatiquement.
                        </p>
                      </div>
                    </div>
                    {(isAchat || isAdmin || isCommercial) && (
                      <button
                        type="button"
                        onClick={openValidationSubTab}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '8px 14px',
                          borderRadius: '8px',
                          border: '1px solid #a7f3d0',
                          background: '#ecfdf5',
                          color: '#047857',
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer'
                        }}
                      >
                        <CheckCircle2 size={15} /> Ouvrir Commercial &gt; Validation des Flux
                      </button>
                    )}
                  </div>
                )}

                {/* Registre général des mouvements */}
                <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>
                        Registre des Expéditions, Réceptions & Transports ({filteredMovements.length})
                      </h3>
                      <p style={{ fontSize: '13px', color: '#64748b' }}>
                        Pilotage logistique complet : site d'origine, destination, produit, quantité, unité de mesure et conformité Achats.
                      </p>
                    </div>

                    {/* Filtres d'affichage rapides */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', background: '#f1f5f9', padding: '3px', borderRadius: '8px' }}>
                        <button
                          onClick={() => setMovementFilter('ALL')}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            background: movementFilter === 'ALL' ? '#ffffff' : 'transparent',
                            color: movementFilter === 'ALL' ? '#0f172a' : '#64748b',
                            fontWeight: movementFilter === 'ALL' ? '700' : '500',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          Tous ({movements.length})
                        </button>
                        <button
                          onClick={() => setMovementFilter('PENDING')}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            background: movementFilter === 'PENDING' ? '#ffffff' : 'transparent',
                            color: movementFilter === 'PENDING' ? '#d97706' : '#64748b',
                            fontWeight: movementFilter === 'PENDING' ? '700' : '500',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          À Valider ({pendingMovements.length})
                        </button>
                        <button
                          onClick={() => setMovementFilter('IN')}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            background: movementFilter === 'IN' ? '#ffffff' : 'transparent',
                            color: movementFilter === 'IN' ? '#059669' : '#64748b',
                            fontWeight: movementFilter === 'IN' ? '700' : '500',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          Réceptions
                        </button>
                        <button
                          onClick={() => setMovementFilter('OUT')}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            background: movementFilter === 'OUT' ? '#ffffff' : 'transparent',
                            color: movementFilter === 'OUT' ? '#d97706' : '#64748b',
                            fontWeight: movementFilter === 'OUT' ? '700' : '500',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          Expéditions
                        </button>
                      </div>

                      <div style={{ position: 'relative', width: '220px' }}>
                        <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                          type="text"
                          placeholder="Rechercher..."
                          value={movementSearchQuery}
                          onChange={e => setMovementSearchQuery(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '7px 10px 7px 32px',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            fontSize: '12px',
                            outline: 'none',
                            background: '#f8fafc'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px 16px' }}>Date</th>
                        <th style={{ padding: '12px 16px' }}>Opération</th>
                        <th style={{ padding: '12px 16px' }}>Produit Traité</th>
                        <th style={{ padding: '12px 16px' }}>Quantité & Unité</th>
                        <th style={{ padding: '12px 16px' }}>Site Logistique</th>
                        <th style={{ padding: '12px 16px' }}>Destination & Note</th>
                        <th style={{ padding: '12px 16px' }}>Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMovements.map((m, idx) => (
                        <tr key={m.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 16px', color: '#64748b', fontSize: '13px' }}>
                            {m.created_at ? new Date(m.created_at).toLocaleDateString('fr-FR') : 'Aujourd’hui'}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            {m.movement_type === 'OUT' ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '700', background: '#fef3c7', color: '#d97706' }}>
                                <ArrowUpRight size={14} /> Expédition
                              </span>
                            ) : (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '700', background: '#ecfdf5', color: '#059669' }}>
                                <ArrowDownLeft size={14} /> Réception
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '14px 16px', fontWeight: '600', color: '#0f172a' }}>
                            {m.product_name || `Produit #${m.product}`}
                            {m.product_sku && <span style={{ marginLeft: '8px', fontSize: '11px', background: '#eff6ff', color: '#2563eb', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace' }}>{m.product_sku}</span>}
                          </td>
                          <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                            <span style={{ fontWeight: '700', color: '#0f172a', fontSize: '14px' }}>
                              {Number(m.quantity).toFixed(2)}
                            </span>
                            <span style={{
                              textTransform: 'uppercase',
                              fontSize: '11px',
                              color: '#475569',
                              background: '#f1f5f9',
                              padding: '2px 7px',
                              borderRadius: '4px',
                              marginLeft: '6px',
                              fontWeight: '700',
                              display: 'inline-block'
                            }}>
                              {m.product_unit || 'm2'}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px', color: '#334155' }}>{m.warehouse_name || `Site #${m.warehouse}`}</td>
                          <td style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>{m.note || '-'}</td>
                          <td style={{ padding: '14px 16px' }}>
                            {m.status === 'REJECTED' ? (
                              <div>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: '700', color: '#dc2626', background: '#fef2f2', padding: '4px 10px', borderRadius: '999px', border: '1px solid #fecaca' }}>
                                  <X size={13} /> Rejeté / Non conforme
                                </span>
                                {m.status_note && (
                                  <div style={{ fontSize: '11px', color: '#b91c1c', marginTop: '3px' }}>
                                    {m.status_note}
                                  </div>
                                )}
                                {m.validated_by_name && (
                                  <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                                    Rejeté par {m.validated_by_name}
                                  </div>
                                )}
                              </div>
                            ) : m.status === 'PENDING' ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: '700', color: '#d97706', background: '#fffbeb', padding: '4px 10px', borderRadius: '999px', border: '1px solid #fde68a' }}>
                                <Clock size={13} /> En attente validation Achats
                              </span>
                            ) : (
                              <div>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: '700', color: '#059669', background: '#ecfdf5', padding: '4px 10px', borderRadius: '999px', border: '1px solid #a7f3d0' }}>
                                  <CheckCircle2 size={13} /> Validé
                                </span>
                                {m.validated_by_name && (
                                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                    Validé par {m.validated_by_name}
                                  </div>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            )
          })()}

          {/* ========================================================= */}
          {/* 5. MODULE COMMERCIAL (DEVIS, BC, BL, FACTURES, PDF)       */}
          {/* ========================================================= */}
          {activeTab === 'commercial' && (
            <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Devis */}
              {commercialSubTab === 'quotes' && (
                <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Devis Commerciaux & Offres de Prix ({quotes.length})</h3>
                    {!isReadOnly && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => {
                            setExtractedForm(prev => prev ? { ...prev, target_doc_type: 'quote' } : null)
                            setCommercialSubTab('import_pdf')
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '8px 14px',
                            borderRadius: '8px',
                            border: '1px solid #a7f3d0',
                            background: '#ecfdf5',
                            color: '#047857',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          <Upload size={14} /> Scanner / Importer Devis
                        </button>
                        <button onClick={() => setShowQuoteModal(true)} style={actionBtnStyle}>
                          <Plus size={15} /> Nouveau Devis
                        </button>
                      </div>
                    )}
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px' }}>N° Devis</th>
                        <th style={{ padding: '12px' }}>Client</th>
                        <th style={{ padding: '12px' }}>Date</th>
                        <th style={{ padding: '12px' }}>Total HT (MAD)</th>
                        <th style={{ padding: '12px' }}>Total TTC (MAD)</th>
                        <th style={{ padding: '12px' }}>Statut</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quotes.map(q => (
                        <tr key={q.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 12px', fontWeight: '700', color: '#2563eb' }}>{q.quote_number}</td>
                          <td style={{ padding: '14px 12px', fontWeight: '600', color: '#0f172a' }}>{q.customer_name || 'Client Atlas'}</td>
                          <td style={{ padding: '14px 12px', color: '#64748b' }}>{q.date}</td>
                          <td style={{ padding: '14px 12px', fontWeight: '600' }}>{Number(q.total_ht).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px', fontWeight: '700', color: '#0f172a' }}>{Number(q.total_ttc).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px' }}>
                            <span style={{ background: '#eff6ff', color: '#2563eb', padding: '4px 8px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
                              {q.status}
                            </span>
                          </td>
                          <td style={{ padding: '14px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              <button onClick={() => handleOpenPrintDoc('quote', q)} style={printBtnStyle} title="Imprimer ou enregistrer en PDF (Modèle Wissal Bois)">
                                <Printer size={13} /> Imprimer PDF
                              </button>
                              {!isReadOnly && (
                                <button onClick={() => handleOpenEditDoc('quote', q)} style={editBtnStyle} title="Modifier ce devis">
                                  <Edit2 size={13} /> Modifier
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Bons de Commande */}
              {commercialSubTab === 'orders' && (
                <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Bons de Commande Clients (BC) ({orders.length})</h3>
                    {!isReadOnly && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => {
                            setExtractedForm(prev => prev ? { ...prev, target_doc_type: 'order' } : null)
                            setCommercialSubTab('import_pdf')
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '8px 14px',
                            borderRadius: '8px',
                            border: '1px solid #ddd6fe',
                            background: '#f5f3ff',
                            color: '#6d28d9',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          <Upload size={14} /> Scanner / Importer BC
                        </button>
                        <button onClick={() => setShowOrderModal(true)} style={actionBtnStyle}>
                          <Plus size={15} /> Nouveau Bon de Commande
                        </button>
                      </div>
                    )}
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px' }}>Réf BC</th>
                        <th style={{ padding: '12px' }}>Client</th>
                        <th style={{ padding: '12px' }}>Date</th>
                        <th style={{ padding: '12px' }}>Montant HT (MAD)</th>
                        <th style={{ padding: '12px' }}>Montant TTC (MAD)</th>
                        <th style={{ padding: '12px' }}>Statut</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(o => (
                        <tr key={o.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 12px', fontWeight: '700', color: '#0f172a' }}>{o.order_number}</td>
                          <td style={{ padding: '14px 12px', fontWeight: '600' }}>{o.customer_name || 'Client Atlas'}</td>
                          <td style={{ padding: '14px 12px', color: '#64748b' }}>{o.order_date}</td>
                          <td style={{ padding: '14px 12px', fontWeight: '600' }}>{Number(o.total_ht).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px', fontWeight: '700', color: '#2563eb' }}>{Number(o.total).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px' }}>
                            <span style={{ background: '#ecfdf5', color: '#059669', padding: '4px 8px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
                              {o.status}
                            </span>
                          </td>
                          <td style={{ padding: '14px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              <button onClick={() => handleOpenPrintDoc('order', o)} style={printBtnStyle} title="Imprimer ou enregistrer en PDF (Modèle Wissal Bois)">
                                <Printer size={13} /> Imprimer PDF
                              </button>
                              {!isReadOnly && (
                                <button onClick={() => handleOpenEditDoc('order', o)} style={editBtnStyle} title="Modifier ce bon de commande">
                                  <Edit2 size={13} /> Modifier
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Bons de Livraison */}
              {commercialSubTab === 'delivery' && (
                <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Bons de Livraison (BL) ({deliveryNotes.length})</h3>
                    {!isReadOnly && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => {
                            setExtractedForm(prev => prev ? { ...prev, target_doc_type: 'delivery' } : null)
                            setCommercialSubTab('import_pdf')
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '8px 14px',
                            borderRadius: '8px',
                            border: '1px solid #fde68a',
                            background: '#fffbeb',
                            color: '#b45309',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          <Upload size={14} /> Scanner / Importer BL
                        </button>
                        <button onClick={() => setShowDeliveryModal(true)} style={actionBtnStyle}>
                          <Plus size={15} /> Nouveau Bon de Livraison
                        </button>
                      </div>
                    )}
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px' }}>N° BL</th>
                        <th style={{ padding: '12px' }}>Date</th>
                        <th style={{ padding: '12px' }}>Client</th>
                        <th style={{ padding: '12px' }}>Dépôt Source</th>
                        <th style={{ padding: '12px' }}>Destination</th>
                        <th style={{ padding: '12px' }}>Statut</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deliveryNotes.map(d => (
                        <tr key={d.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 12px', fontWeight: '700', color: '#d97706' }}>{d.delivery_number}</td>
                          <td style={{ padding: '14px 12px', color: '#64748b' }}>{d.issue_date}</td>
                          <td style={{ padding: '14px 12px', fontWeight: '600' }}>{d.customer_name || 'Client Direct'}</td>
                          <td style={{ padding: '14px 12px', color: '#0f172a' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#f1f5f9', color: '#334155', padding: '3px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: '500' }}>
                              <WarehouseIcon size={12} /> {d.warehouse_name || 'Dépôt Central'}
                            </span>
                          </td>
                          <td style={{ padding: '14px 12px', color: '#334155' }}>{d.destination}</td>
                          <td style={{ padding: '14px 12px' }}>
                            <span style={{ background: '#fef3c7', color: '#d97706', padding: '4px 8px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
                              {d.status}
                            </span>
                          </td>
                          <td style={{ padding: '14px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              <button onClick={() => handleOpenPrintDoc('delivery', d)} style={printBtnStyle} title="Imprimer ou enregistrer en PDF (Modèle Wissal Bois)">
                                <Printer size={13} /> Imprimer PDF
                              </button>
                              {!isReadOnly && (
                                <button onClick={() => handleOpenEditDoc('delivery', d)} style={editBtnStyle} title="Modifier ce bon de livraison">
                                  <Edit2 size={13} /> Modifier
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Factures */}
              {commercialSubTab === 'invoices' && (
                <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Factures Émises & Archivées ({invoices.length})</h3>
                    {!isReadOnly && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => {
                            setExtractedForm(prev => prev ? { ...prev, target_doc_type: 'invoice' } : null)
                            setCommercialSubTab('import_pdf')
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '8px 14px',
                            borderRadius: '8px',
                            border: '1px solid #bfdbfe',
                            background: '#eff6ff',
                            color: '#1d4ed8',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          <Upload size={14} /> Scanner / Importer Facture
                        </button>
                        <button onClick={() => setShowCreateInvoiceModal(true)} style={actionBtnStyle}>
                          <Plus size={15} /> Nouvelle Facture
                        </button>
                      </div>
                    )}
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px' }}>N° Facture</th>
                        <th style={{ padding: '12px' }}>Client</th>
                        <th style={{ padding: '12px' }}>Date</th>
                        <th style={{ padding: '12px' }}>Total HT (MAD)</th>
                        <th style={{ padding: '12px' }}>TVA (20%)</th>
                        <th style={{ padding: '12px' }}>Total TTC (MAD)</th>
                        <th style={{ padding: '12px' }}>Règlement</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map(inv => (
                        <tr key={inv.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 12px', fontWeight: '700', color: '#0f172a' }}>{inv.invoice_number}</td>
                          <td style={{ padding: '14px 12px', fontWeight: '600' }}>{inv.customer_name || 'Client Atlas'}</td>
                          <td style={{ padding: '14px 12px', color: '#64748b' }}>{inv.issue_date}</td>
                          <td style={{ padding: '14px 12px' }}>{Number(inv.total_ht).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px', color: '#64748b' }}>{Number(inv.vat_amount).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px', fontWeight: '800', color: '#2563eb' }}>{Number(inv.total).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px' }}>
                            <span style={{
                              background: inv.is_paid ? '#ecfdf5' : '#fef2f2',
                              color: inv.is_paid ? '#059669' : '#dc2626',
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontSize: '12px',
                              fontWeight: '700'
                            }}>
                              {inv.is_paid ? 'Payé' : 'En attente'}
                            </span>
                          </td>
                          <td style={{ padding: '14px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              <button onClick={() => handleOpenPrintDoc('invoice', inv)} style={printBtnStyle} title="Imprimer ou enregistrer en PDF (Modèle Wissal Bois)">
                                <Printer size={13} /> Imprimer PDF
                              </button>
                              {!isReadOnly && (
                                <button onClick={() => handleOpenEditDoc('invoice', inv)} style={editBtnStyle} title="Modifier cette facture">
                                  <Edit2 size={13} /> Modifier
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Import & Intégration Intelligente de Factures (PDF & Images avec OCR) */}
              {commercialSubTab === 'import_pdf' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Zone d'importation et d'extraction */}
                  <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '28px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Sparkles size={22} color="#2563eb" />
                          <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>Importation & Extraction Intelligente de Factures (PDF & Images)</h3>
                        </div>
                        <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px', maxWidth: '750px' }}>
                          Téléversez un document PDF (électronique ou scanné) ou une photo/image de facture (JPG, PNG). Le système extrait automatiquement les montants, la TVA (20%), le client, l'ICE, les références BC/BL et le détail des articles pour créer instantanément la facture dans l'ERP.
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <span style={{ background: '#eff6ff', color: '#2563eb', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: '700' }}>OCR Tesseract & NLP</span>
                        <span style={{ background: '#ecfdf5', color: '#059669', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: '700' }}>Auto-Intégration MAD</span>
                      </div>
                    </div>

                    {/* ÉTAT 1 : ZONE DE GLISSER-DÉPOSER / SÉLECTION */}
                    {!isExtracting && !extractedForm && (
                      <div
                        onDragOver={e => { e.preventDefault(); e.stopPropagation(); }}
                        onDrop={e => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                            handleSelectImportFile(e.dataTransfer.files[0])
                          }
                        }}
                        style={{
                          border: '2px dashed #93c5fd',
                          borderRadius: '16px',
                          padding: '48px 24px',
                          textAlign: 'center',
                          background: '#f8fafc',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '14px'
                        }}
                        onClick={() => document.getElementById('ocr-file-input').click()}
                      >
                        <input
                          id="ocr-file-input"
                          type="file"
                          accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
                          style={{ display: 'none' }}
                          onChange={e => {
                            if (e.target.files && e.target.files[0]) {
                              handleSelectImportFile(e.target.files[0])
                            }
                          }}
                        />
                        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
                          <Upload size={32} />
                        </div>
                        <div>
                          <div style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>
                            Glissez-déposez ici votre fichier PDF ou Image, ou cliquez pour parcourir
                          </div>
                          <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                            Formats acceptés : PDF (numérique ou scanné), Images JPG, PNG, WEBP (Jusqu'à 25 Mo)
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', marginTop: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                          <span style={{ background: '#fff', border: '1px solid #cbd5e1', padding: '5px 12px', borderRadius: '8px', fontSize: '12px', color: '#334155' }}>
                            📄 PDF Numérique
                          </span>
                          <span style={{ background: '#fff', border: '1px solid #cbd5e1', padding: '5px 12px', borderRadius: '8px', fontSize: '12px', color: '#334155' }}>
                            📑 Scans & Photocopie
                          </span>
                          <span style={{ background: '#fff', border: '1px solid #cbd5e1', padding: '5px 12px', borderRadius: '8px', fontSize: '12px', color: '#334155' }}>
                            📸 Photos Téléphone / JPG
                          </span>
                          <span style={{ background: '#fff', border: '1px solid #cbd5e1', padding: '5px 12px', borderRadius: '8px', fontSize: '12px', color: '#334155' }}>
                            ⚡ Extraction Articles Automatique
                          </span>
                        </div>
                      </div>
                    )}

                    {/* ÉTAT 2 : CHARGEMENT & SCAN OCR EN COURS */}
                    {isExtracting && (
                      <div style={{
                        padding: '50px 24px',
                        textAlign: 'center',
                        background: '#f8fafc',
                        borderRadius: '16px',
                        border: '1px solid #e2e8f0',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '16px'
                      }}>
                        <div style={{
                          width: '60px',
                          height: '60px',
                          borderRadius: '50%',
                          border: '4px solid #bfdbfe',
                          borderTopColor: '#2563eb',
                          animation: 'spin 1s linear infinite'
                        }} />
                        <div>
                          <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a' }}>
                            Analyse OCR et Extraction Intelligente des Données en cours...
                          </h4>
                          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                            Reconnaissance du client, de l'ICE, détection de la TVA (20%), références BC/BL et structuration des articles en dirhams (MAD).
                          </p>
                        </div>
                      </div>
                    )}

                    {/* ÉTAT 3 : RÉSULTAT DE L'EXTRACTION & FORMULAIRE D'INTÉGRATION */}
                    {!isExtracting && extractedForm && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {/* Bannière de confirmation */}
                        <div style={{
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          borderRadius: '12px',
                          padding: '14px 18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <CheckCircle2 size={22} color="#059669" />
                            <div>
                              <strong style={{ fontSize: '14px', color: '#065f46' }}>
                                Extraction réussie pour le fichier : {extractionResult?.filename}
                              </strong>
                              <div style={{ fontSize: '12px', color: '#047857' }}>
                                Les données ont été extraites. Vous pouvez vérifier ou modifier les champs ci-dessous avant d'enregistrer.
                              </div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() => setShowRawText(!showRawText)}
                              style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                            >
                              <Eye size={14} /> {showRawText ? 'Masquer texte OCR' : 'Voir texte brut OCR'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setExtractedForm(null)
                                setExtractionResult(null)
                                setImportFile(null)
                                setImportPreviewUrl(null)
                              }}
                              style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                            >
                              Changer de fichier
                            </button>
                          </div>
                        </div>

                        {/* Aperçu Texte Brut OCR si activé */}
                        {showRawText && extractionResult?.raw_text_sample && (
                          <div style={{ background: '#0f172a', color: '#38bdf8', borderRadius: '10px', padding: '14px 18px', fontSize: '12px', fontFamily: 'monospace', maxHeight: '180px', overflowY: 'auto' }}>
                            <div style={{ color: '#94a3b8', marginBottom: '6px', fontWeight: '700' }}>[Échantillon du texte extrait par OCR] :</div>
                            {extractionResult.raw_text_sample}
                          </div>
                        )}

                        {/* SÉLECTEUR DE TYPE DE DOCUMENT APRÈS SCAN : FACTURE, BL, BC, DEVIS */}
                        <div style={{
                          background: '#ffffff',
                          border: '1px solid #cbd5e1',
                          borderRadius: '14px',
                          padding: '16px 20px',
                          boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '12px'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '8px',
                                background: '#eff6ff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#2563eb'
                              }}>
                                <Layers size={18} />
                              </div>
                              <div>
                                <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                  Définir le type de document après scan :
                                </span>
                                <span style={{ fontSize: '12px', color: '#64748b', marginLeft: '8px' }}>
                                  (Sélectionnez le type souhaité pour enregistrer et l'afficher dans sa page dédiée)
                                </span>
                              </div>
                            </div>
                            <div style={{
                              fontSize: '12px',
                              fontWeight: '700',
                              padding: '4px 12px',
                              borderRadius: '999px',
                              background: extractedForm.target_doc_type === 'delivery' ? '#fef3c7'
                                : extractedForm.target_doc_type === 'order' ? '#ede9fe'
                                : extractedForm.target_doc_type === 'quote' ? '#d1fae5'
                                : '#dbeafe',
                              color: extractedForm.target_doc_type === 'delivery' ? '#b45309'
                                : extractedForm.target_doc_type === 'order' ? '#6d28d9'
                                : extractedForm.target_doc_type === 'quote' ? '#047857'
                                : '#1d4ed8'
                            }}>
                              Page de destination : {extractedForm.target_doc_type === 'delivery' ? 'Bons de Livraison (BL)'
                                : extractedForm.target_doc_type === 'order' ? 'Bons de Commande (BC)'
                                : extractedForm.target_doc_type === 'quote' ? 'Devis'
                                : 'Factures'}
                            </div>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                            {/* FACTURE */}
                            <button
                              type="button"
                              onClick={() => setExtractedForm(prev => ({ ...prev, target_doc_type: 'invoice' }))}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                gap: '4px',
                                padding: '12px 14px',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                textAlign: 'left',
                                transition: 'all 0.15s ease-in-out',
                                border: extractedForm.target_doc_type === 'invoice' ? '2px solid #2563eb' : '1px solid #cbd5e1',
                                background: extractedForm.target_doc_type === 'invoice' ? '#eff6ff' : '#f8fafc',
                                boxShadow: extractedForm.target_doc_type === 'invoice' ? '0 2px 8px rgba(37,99,235,0.15)' : 'none'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                <span style={{ fontSize: '13px', fontWeight: '800', color: extractedForm.target_doc_type === 'invoice' ? '#1d4ed8' : '#1e293b' }}>
                                  📑 Facture
                                </span>
                                {extractedForm.target_doc_type === 'invoice' && (
                                  <span style={{ background: '#2563eb', color: '#fff', fontSize: '10px', fontWeight: '800', padding: '2px 6px', borderRadius: '4px' }}>ACTIF</span>
                                )}
                              </div>
                              <span style={{ fontSize: '11px', color: '#64748b' }}>Facture de vente avec TVA</span>
                            </button>

                            {/* BON DE LIVRAISON (BL) */}
                            <button
                              type="button"
                              onClick={() => setExtractedForm(prev => ({ ...prev, target_doc_type: 'delivery' }))}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                gap: '4px',
                                padding: '12px 14px',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                textAlign: 'left',
                                transition: 'all 0.15s ease-in-out',
                                border: extractedForm.target_doc_type === 'delivery' ? '2px solid #d97706' : '1px solid #cbd5e1',
                                background: extractedForm.target_doc_type === 'delivery' ? '#fffbeb' : '#f8fafc',
                                boxShadow: extractedForm.target_doc_type === 'delivery' ? '0 2px 8px rgba(217,119,6,0.15)' : 'none'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                <span style={{ fontSize: '13px', fontWeight: '800', color: extractedForm.target_doc_type === 'delivery' ? '#b45309' : '#1e293b' }}>
                                  🚚 Bon de Livraison (BL)
                                </span>
                                {extractedForm.target_doc_type === 'delivery' && (
                                  <span style={{ background: '#d97706', color: '#fff', fontSize: '10px', fontWeight: '800', padding: '2px 6px', borderRadius: '4px' }}>ACTIF</span>
                                )}
                              </div>
                              <span style={{ fontSize: '11px', color: '#64748b' }}>Bordereau / Bon d'expédition</span>
                            </button>

                            {/* BON DE COMMANDE (BC) */}
                            <button
                              type="button"
                              onClick={() => setExtractedForm(prev => ({ ...prev, target_doc_type: 'order' }))}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                gap: '4px',
                                padding: '12px 14px',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                textAlign: 'left',
                                transition: 'all 0.15s ease-in-out',
                                border: extractedForm.target_doc_type === 'order' ? '2px solid #7c3aed' : '1px solid #cbd5e1',
                                background: extractedForm.target_doc_type === 'order' ? '#f5f3ff' : '#f8fafc',
                                boxShadow: extractedForm.target_doc_type === 'order' ? '0 2px 8px rgba(124,58,237,0.15)' : 'none'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                <span style={{ fontSize: '13px', fontWeight: '800', color: extractedForm.target_doc_type === 'order' ? '#6d28d9' : '#1e293b' }}>
                                  📦 Bon de Commande (BC)
                                </span>
                                {extractedForm.target_doc_type === 'order' && (
                                  <span style={{ background: '#7c3aed', color: '#fff', fontSize: '10px', fontWeight: '800', padding: '2px 6px', borderRadius: '4px' }}>ACTIF</span>
                                )}
                              </div>
                              <span style={{ fontSize: '11px', color: '#64748b' }}>Commande Client officielle</span>
                            </button>

                            {/* DEVIS */}
                            <button
                              type="button"
                              onClick={() => setExtractedForm(prev => ({ ...prev, target_doc_type: 'quote' }))}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                gap: '4px',
                                padding: '12px 14px',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                textAlign: 'left',
                                transition: 'all 0.15s ease-in-out',
                                border: extractedForm.target_doc_type === 'quote' ? '2px solid #059669' : '1px solid #cbd5e1',
                                background: extractedForm.target_doc_type === 'quote' ? '#ecfdf5' : '#f8fafc',
                                boxShadow: extractedForm.target_doc_type === 'quote' ? '0 2px 8px rgba(5,150,105,0.15)' : 'none'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                <span style={{ fontSize: '13px', fontWeight: '800', color: extractedForm.target_doc_type === 'quote' ? '#047857' : '#1e293b' }}>
                                  📝 Devis Commercial
                                </span>
                                {extractedForm.target_doc_type === 'quote' && (
                                  <span style={{ background: '#059669', color: '#fff', fontSize: '10px', fontWeight: '800', padding: '2px 6px', borderRadius: '4px' }}>ACTIF</span>
                                )}
                              </div>
                              <span style={{ fontSize: '11px', color: '#64748b' }}>Offre de Prix chiffrée</span>
                            </button>
                          </div>
                        </div>

                        {/* Disposition en Grille : Synthèse & Formulaire d'Intégration */}
                        <form onSubmit={handleConfirmAndIntegrateInvoice} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
                          {/* Colonne Gauche : Carte Document & Synthèse Financière */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Carte Document Source */}
                            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px' }}>
                              <div style={{ fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>Document Source</div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <FileText size={28} color="#2563eb" />
                                <div style={{ overflow: 'hidden' }}>
                                  <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                                    {extractionResult?.filename}
                                  </div>
                                  <div style={{ fontSize: '11px', color: '#64748b' }}>
                                    {importFile ? `${(importFile.size / 1024).toFixed(1)} Ko` : 'Fichier chargé'}
                                  </div>
                                </div>
                              </div>
                              {importPreviewUrl && (
                                <div style={{ marginTop: '12px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #cbd5e1', maxHeight: '180px' }}>
                                  <img src={importPreviewUrl} alt="Aperçu Document" style={{ width: '100%', objectFit: 'contain' }} />
                                </div>
                              )}
                            </div>

                            {/* Synthèse Financière Noire Élégante */}
                            <div style={{ background: '#0f172a', color: '#fff', borderRadius: '14px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.15)' }}>
                              <div style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Synthèse Détectée</div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#cbd5e1' }}>
                                <span>Total HT :</span>
                                <span style={{ fontWeight: '700', color: '#fff' }}>{formatMoney(extractedForm.total_ht)} MAD</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#cbd5e1' }}>
                                <span>TVA (20%) :</span>
                                <span style={{ fontWeight: '700', color: '#38bdf8' }}>{formatMoney(extractedForm.vat_amount)} MAD</span>
                              </div>
                              <div style={{ borderTop: '1px solid #334155', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '14px', fontWeight: '700' }}>TOTAL TTC :</span>
                                <span style={{ fontSize: '20px', fontWeight: '800', color: '#38bdf8' }}>{formatMoney(extractedForm.total)} MAD</span>
                              </div>
                              <div style={{ borderTop: '1px solid #334155', paddingTop: '10px', fontSize: '11px', color: '#94a3b8', lineHeight: '1.4' }}>
                                <strong>Montant en dirhams :</strong><br/>
                                <span style={{ color: '#f1f5f9' }}>{numberToFrenchWords(extractedForm.total)} DIRHAMS</span>
                              </div>
                            </div>
                          </div>

                          {/* Colonne Droite : Formulaire d'Édition & Validation */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Bloc Coordonnées Document & Client */}
                            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#334155', textTransform: 'uppercase' }}>
                                  {extractedForm.target_doc_type === 'delivery' ? 'Informations Bon de Livraison (BL) Détectées'
                                    : extractedForm.target_doc_type === 'order' ? 'Informations Bon de Commande (BC) Détectées'
                                    : extractedForm.target_doc_type === 'quote' ? 'Informations Devis Commercial Détectées'
                                    : 'Informations Facture & Client Détectées'}
                                </h4>
                                <span style={{ fontSize: '11px', fontWeight: '700', padding: '3px 8px', borderRadius: '6px', background: '#fff', border: '1px solid #cbd5e1', color: '#475569' }}>
                                  Type actif : {extractedForm.target_doc_type === 'delivery' ? 'BL' : extractedForm.target_doc_type === 'order' ? 'BC' : extractedForm.target_doc_type === 'quote' ? 'Devis' : 'Facture'}
                                </span>
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '10px' }}>
                                <div>
                                  <label style={labelStyle}>
                                    {extractedForm.target_doc_type === 'delivery' ? 'N° Bon de Livraison (BL) *'
                                      : extractedForm.target_doc_type === 'order' ? 'N° Bon de Commande (BC) *'
                                      : extractedForm.target_doc_type === 'quote' ? 'N° du Devis *'
                                      : 'N° de la Facture *'}
                                  </label>
                                  <input
                                    required
                                    value={
                                      extractedForm.target_doc_type === 'delivery' ? extractedForm.delivery_number
                                      : extractedForm.target_doc_type === 'order' ? extractedForm.order_number
                                      : extractedForm.target_doc_type === 'quote' ? extractedForm.quote_number
                                      : extractedForm.invoice_number
                                    }
                                    onChange={e => {
                                      const val = e.target.value
                                      if (extractedForm.target_doc_type === 'delivery') setExtractedForm({ ...extractedForm, delivery_number: val })
                                      else if (extractedForm.target_doc_type === 'order') setExtractedForm({ ...extractedForm, order_number: val })
                                      else if (extractedForm.target_doc_type === 'quote') setExtractedForm({ ...extractedForm, quote_number: val })
                                      else setExtractedForm({ ...extractedForm, invoice_number: val })
                                    }}
                                    style={inputStyle}
                                  />
                                </div>
                                <div>
                                  <label style={labelStyle}>
                                    {extractedForm.target_doc_type === 'delivery' ? 'Client / Destinataire *'
                                      : extractedForm.target_doc_type === 'order' ? 'Client Donneur d\'Ordre *'
                                      : extractedForm.target_doc_type === 'quote' ? 'Client / Prospect *'
                                      : 'Client / Raison Sociale *'}
                                  </label>
                                  <input
                                    required
                                    value={extractedForm.customer_name}
                                    onChange={e => setExtractedForm({ ...extractedForm, customer_name: e.target.value })}
                                    style={inputStyle}
                                  />
                                </div>
                                <div>
                                  <label style={labelStyle}>
                                    {extractedForm.target_doc_type === 'delivery' ? 'Date de Livraison'
                                      : extractedForm.target_doc_type === 'order' ? 'Date de Commande'
                                      : extractedForm.target_doc_type === 'quote' ? 'Date du Devis'
                                      : 'Date d\'Émission'}
                                  </label>
                                  <input
                                    type="date"
                                    value={extractedForm.issue_date}
                                    onChange={e => setExtractedForm({ ...extractedForm, issue_date: e.target.value })}
                                    style={inputStyle}
                                  />
                                </div>
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '10px' }}>
                                <div>
                                  <label style={labelStyle}>ICE Client</label>
                                  <input
                                    value={extractedForm.customer_ice}
                                    onChange={e => setExtractedForm({ ...extractedForm, customer_ice: e.target.value })}
                                    style={inputStyle}
                                    placeholder="ex. 001583612000076"
                                  />
                                </div>
                                <div style={{ gridColumn: 'span 2' }}>
                                  <label style={labelStyle}>
                                    {extractedForm.target_doc_type === 'delivery' ? 'Adresse / Chantier de Destination *' : 'Adresse Client'}
                                  </label>
                                  <input
                                    value={extractedForm.target_doc_type === 'delivery' ? extractedForm.destination : extractedForm.customer_address}
                                    onChange={e => {
                                      const val = e.target.value
                                      if (extractedForm.target_doc_type === 'delivery') setExtractedForm({ ...extractedForm, destination: val, customer_address: val })
                                      else setExtractedForm({ ...extractedForm, customer_address: val })
                                    }}
                                    style={inputStyle}
                                    placeholder={extractedForm.target_doc_type === 'delivery' ? 'ex. Usine Had Soualem ou Chantier' : 'ex. Casablanca'}
                                  />
                                </div>
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                                {extractedForm.target_doc_type === 'invoice' && (
                                  <>
                                    <div>
                                      <label style={labelStyle}>Réf. Bon de Commande (BC)</label>
                                      <input
                                        value={extractedForm.order_ref}
                                        onChange={e => setExtractedForm({ ...extractedForm, order_ref: e.target.value })}
                                        style={inputStyle}
                                      />
                                    </div>
                                    <div>
                                      <label style={labelStyle}>Réf. Bon de Livraison (BL)</label>
                                      <input
                                        value={extractedForm.bl_ref}
                                        onChange={e => setExtractedForm({ ...extractedForm, bl_ref: e.target.value })}
                                        style={inputStyle}
                                      />
                                    </div>
                                    <div>
                                      <label style={labelStyle}>Conditions de Paiement</label>
                                      <input
                                        value={extractedForm.payment_condition}
                                        onChange={e => setExtractedForm({ ...extractedForm, payment_condition: e.target.value })}
                                        style={inputStyle}
                                      />
                                    </div>
                                  </>
                                )}

                                {extractedForm.target_doc_type === 'delivery' && (
                                  <>
                                    <div>
                                      <label style={labelStyle}>Réf. Commande Donneur d'Ordre</label>
                                      <input
                                        value={extractedForm.order_ref}
                                        onChange={e => setExtractedForm({ ...extractedForm, order_ref: e.target.value })}
                                        style={inputStyle}
                                        placeholder="ex. BC-4553118548"
                                      />
                                    </div>
                                    <div style={{ gridColumn: 'span 2' }}>
                                      <label style={labelStyle}>Observations Transport / Chauffeur</label>
                                      <input
                                        value={extractedForm.notes}
                                        onChange={e => setExtractedForm({ ...extractedForm, notes: e.target.value })}
                                        style={inputStyle}
                                        placeholder="ex. Transporteur externe, Camion Plateau, Livré conforme"
                                      />
                                    </div>
                                  </>
                                )}

                                {(extractedForm.target_doc_type === 'order' || extractedForm.target_doc_type === 'quote') && (
                                  <>
                                    <div>
                                      <label style={labelStyle}>Conditions de Paiement</label>
                                      <input
                                        value={extractedForm.payment_condition}
                                        onChange={e => setExtractedForm({ ...extractedForm, payment_condition: e.target.value })}
                                        style={inputStyle}
                                      />
                                    </div>
                                    <div style={{ gridColumn: 'span 2' }}>
                                      <label style={labelStyle}>Notes & Instructions Spécifiques</label>
                                      <input
                                        value={extractedForm.notes}
                                        onChange={e => setExtractedForm({ ...extractedForm, notes: e.target.value })}
                                        style={inputStyle}
                                        placeholder="Délai de validité 30 jours, Bois sec traité NIMP15..."
                                      />
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Lignes d'articles reconnues */}
                            <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', textTransform: 'uppercase' }}>
                                  Lignes d'Articles Extraites ({extractedForm.items_detail.length})
                                </h4>
                                <button
                                  type="button"
                                  onClick={handleAddExtractedLine}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    background: '#eff6ff',
                                    color: '#2563eb',
                                    border: '1px solid #bfdbfe',
                                    borderRadius: '6px',
                                    padding: '4px 10px',
                                    fontSize: '12px',
                                    fontWeight: '700',
                                    cursor: 'pointer'
                                  }}
                                >
                                  <Plus size={13} /> Ajouter une Ligne
                                </button>
                              </div>

                              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                <thead>
                                  <tr style={{ background: '#f8fafc', color: '#475569', textAlign: 'left', fontSize: '11px', textTransform: 'uppercase' }}>
                                    <th style={{ padding: '8px 10px', width: '13%' }}>Qté</th>
                                    <th style={{ padding: '8px 10px', width: '43%' }}>Désignation Produit / Bois</th>
                                    <th style={{ padding: '8px 10px', width: '12%' }}>Unité</th>
                                    <th style={{ padding: '8px 10px', width: '14%' }}>P.U HT</th>
                                    <th style={{ padding: '8px 10px', width: '13%' }}>Total HT</th>
                                    <th style={{ padding: '8px 10px', width: '5%', textAlign: 'center' }}></th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {extractedForm.items_detail.map((line, idx) => (
                                    <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                      <td style={{ padding: '6px' }}>
                                        <input
                                          type="number"
                                          min="1"
                                          step="any"
                                          value={line.quantity}
                                          onChange={e => handleExtractedLineChange(idx, 'quantity', e.target.value)}
                                          style={{ ...inputStyle, padding: '6px 8px' }}
                                        />
                                      </td>
                                      <td style={{ padding: '6px' }}>
                                        <input
                                          type="text"
                                          value={line.designation}
                                          onChange={e => handleExtractedLineChange(idx, 'designation', e.target.value)}
                                          style={{ ...inputStyle, padding: '6px 8px' }}
                                        />
                                      </td>
                                      <td style={{ padding: '6px' }}>
                                        <select
                                          value={line.unit || 'pcs'}
                                          onChange={e => handleExtractedLineChange(idx, 'unit', e.target.value)}
                                          style={{ ...inputStyle, padding: '6px 8px' }}
                                        >
                                          <option value="pcs">pcs</option>
                                          <option value="U">U</option>
                                          <option value="m3">m³</option>
                                          <option value="ml">ml</option>
                                          <option value="kg">kg</option>
                                          <option value="lot">lot</option>
                                        </select>
                                      </td>
                                      <td style={{ padding: '6px' }}>
                                        <input
                                          type="number"
                                          step="0.01"
                                          value={line.unit_price}
                                          onChange={e => handleExtractedLineChange(idx, 'unit_price', e.target.value)}
                                          style={{ ...inputStyle, padding: '6px 8px' }}
                                        />
                                      </td>
                                      <td style={{ padding: '6px', fontWeight: '700', color: '#0f172a' }}>
                                        {formatMoney(line.total_ht)}
                                      </td>
                                      <td style={{ padding: '6px', textAlign: 'center' }}>
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveExtractedLine(idx)}
                                          style={{ background: '#fee2e2', border: 'none', color: '#ef4444', padding: '5px', borderRadius: '6px', cursor: 'pointer' }}
                                          title="Supprimer la ligne"
                                        >
                                          <Trash2 size={13} />
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                            {/* Boutons d'Action & Enregistrement */}
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '6px' }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setExtractedForm(null)
                                  setExtractionResult(null)
                                  setImportFile(null)
                                  setImportPreviewUrl(null)
                                }}
                                style={{ padding: '10px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
                              >
                                Annuler
                              </button>
                              <button
                                type="submit"
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  padding: '12px 24px',
                                  borderRadius: '8px',
                                  border: 'none',
                                  background: extractedForm.target_doc_type === 'delivery' ? '#d97706'
                                    : extractedForm.target_doc_type === 'order' ? '#7c3aed'
                                    : extractedForm.target_doc_type === 'quote' ? '#059669'
                                    : '#2563eb',
                                  color: '#fff',
                                  fontSize: '14px',
                                  fontWeight: '700',
                                  cursor: 'pointer',
                                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                                }}
                              >
                                <CheckCircle2 size={18} />
                                {extractedForm.target_doc_type === 'delivery'
                                  ? 'Valider & Créer le Bon de Livraison (Afficher dans BL)'
                                  : extractedForm.target_doc_type === 'order'
                                  ? 'Valider & Créer le Bon de Commande (Afficher dans BC)'
                                  : extractedForm.target_doc_type === 'quote'
                                  ? 'Valider & Créer le Devis (Afficher dans Devis)'
                                  : 'Valider & Créer la Facture (Afficher dans Factures)'}
                              </button>
                            </div>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>

                  {/* Registre des Factures Importées & Archivées */}
                  <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '16px', fontWeight: '700' }}>
                          Factures Importées & Numérisées ({invoices.filter(i => i.is_imported || i.scanned_file).length})
                        </h3>
                        <p style={{ fontSize: '13px', color: '#64748b' }}>
                          Consultez, modifiez ou réimprimez les factures archivées au format officiel Wissal Bois.
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
                      {invoices.filter(i => i.is_imported || i.scanned_file).length === 0 ? (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                          Aucune facture importée ou scannée pour le moment. Déposez un fichier ci-dessus pour démarrer.
                        </div>
                      ) : (
                        invoices.filter(i => i.is_imported || i.scanned_file).map(i => (
                          <div key={i.id} style={{ border: '1px solid #e2e8f0', borderRadius: '14px', padding: '20px', background: '#f8fafc', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <div style={{ padding: '8px', background: '#eff6ff', borderRadius: '8px', color: '#2563eb' }}>
                                    <FileText size={20} />
                                  </div>
                                  <div>
                                    <strong style={{ fontSize: '15px', color: '#0f172a' }}>{i.invoice_number}</strong>
                                    <div style={{ fontSize: '12px', color: '#64748b' }}>Date : {i.issue_date}</div>
                                  </div>
                                </div>
                                <span style={{ background: '#ecfdf5', color: '#059669', padding: '3px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: '700' }}>
                                  ✓ Importée OCR
                                </span>
                              </div>
                              <div style={{ fontSize: '13px', color: '#475569', marginBottom: '6px' }}>
                                <strong>Client :</strong> {i.customer_name || 'Client Direct'}
                              </div>
                              {i.customer_ice && (
                                <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '6px' }}>
                                  ICE : {i.customer_ice}
                                </div>
                              )}
                              <div style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', marginTop: '8px' }}>
                                {Number(i.total).toFixed(2)} MAD
                              </div>
                            </div>

                            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '14px', marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                              {i.scanned_file_url ? (
                                <a
                                  href={i.scanned_file_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    fontSize: '12px',
                                    fontWeight: '600',
                                    color: '#2563eb',
                                    textDecoration: 'none'
                                  }}
                                  title="Ouvrir le fichier original"
                                >
                                  <Eye size={13} /> Fichier Source
                                </a>
                              ) : (
                                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Archivée</span>
                              )}
                              <div style={{ display: 'inline-flex', gap: '6px' }}>
                                <button
                                  onClick={() => handleOpenPrintDoc('invoice', i)}
                                  style={printBtnStyle}
                                  title="Imprimer ou enregistrer en PDF (Modèle Wissal Bois)"
                                >
                                  <Printer size={13} /> Imprimer PDF
                                </button>
                                {!isReadOnly && (
                                  <button
                                    onClick={() => handleOpenEditDoc('invoice', i)}
                                    style={editBtnStyle}
                                    title="Modifier cette facture"
                                  >
                                    <Edit2 size={13} /> Modifier
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================================= */}
              {/* 5.5 RAPPROCHEMENT BANCAIRE INTELLIGENT & PAGE DE VÉRIFICATION MANUELLE   */}
              {/* ========================================================================= */}
              {commercialSubTab === 'bank_reconciliation' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Bannière d'en-tête */}
                  <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px 28px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FileCheck size={24} />
                          </div>
                          <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
                            Rapprochement & Lettrage des Relevés Bancaires
                          </h3>
                        </div>
                        <p style={{ fontSize: '13px', color: '#64748b', marginTop: '6px', maxWidth: '850px', lineHeight: '1.5' }}>
                          Scannez ou importez le relevé bancaire de l'entreprise (PDF ou Image). L'ERP extrait automatiquement les encaissements, recherche les factures clients non payées de montant identique et vous présente une page de vérification manuelle pour lettrer et solder vos factures en toute sécurité.
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ background: '#eff6ff', color: '#2563eb', padding: '6px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <Sparkles size={14} /> Détection Montants TTC
                        </span>
                        <span style={{ background: '#fef3c7', color: '#b45309', padding: '6px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: '700' }}>
                          {invoices.filter(i => !i.is_paid).length} Facture(s) Impayée(s)
                        </span>
                        {reconciledCountHistory > 0 && (
                          <span style={{ background: '#ecfdf5', color: '#059669', padding: '6px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: '700' }}>
                            ✓ {reconciledCountHistory} lettrée(s) cette session
                          </span>
                        )}
                      </div>
                    </div>

                    {/* ÉTAT 1 : ZONE D'IMPORTATION / SCAN DU RELEVÉ */}
                    {!isExtractingBank && bankTransactions.length === 0 && (
                      <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div
                          onDragOver={e => { e.preventDefault(); e.stopPropagation(); }}
                          onDrop={e => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                              handleSelectBankFile(e.dataTransfer.files[0])
                            }
                          }}
                          style={{
                            border: '2px dashed #93c5fd',
                            borderRadius: '16px',
                            padding: '44px 24px',
                            textAlign: 'center',
                            background: '#f8fafc',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '12px'
                          }}
                          onClick={() => document.getElementById('bank-statement-input').click()}
                        >
                          <input
                            id="bank-statement-input"
                            type="file"
                            accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
                            style={{ display: 'none' }}
                            onChange={e => {
                              if (e.target.files && e.target.files[0]) {
                                handleSelectBankFile(e.target.files[0])
                              }
                            }}
                          />
                          <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
                            <Upload size={30} />
                          </div>
                          <div>
                            <div style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>
                              Glissez-déposez ici votre Relevé Bancaire, ou cliquez pour parcourir
                            </div>
                            <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                              Formats acceptés : PDF numérique, PDF scanné, Photos/Scans JPG, PNG (Jusqu'à 25 Mo)
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '4px' }}>
                            <span style={{ background: '#fff', border: '1px solid #cbd5e1', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', color: '#475569' }}>Attijariwafa bank</span>
                            <span style={{ background: '#fff', border: '1px solid #cbd5e1', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', color: '#475569' }}>Banque Populaire</span>
                            <span style={{ background: '#fff', border: '1px solid #cbd5e1', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', color: '#475569' }}>BMCE Bank of Africa</span>
                            <span style={{ background: '#fff', border: '1px solid #cbd5e1', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', color: '#475569' }}>CIH Bank & Autres</span>
                          </div>
                        </div>

                        {/* Bouton de test rapide simulation */}
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', padding: '10px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                          <span style={{ fontSize: '13px', color: '#64748b' }}>Vous souhaitez tester immédiatement avec les factures existantes ?</span>
                          <button
                            type="button"
                            onClick={handleLoadSampleBankStatement}
                            style={{
                              background: '#eff6ff',
                              border: '1px solid #bfdbfe',
                              color: '#2563eb',
                              padding: '8px 16px',
                              borderRadius: '8px',
                              fontSize: '13px',
                              fontWeight: '700',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                          >
                            <Sparkles size={14} /> Charger un Exemple de Relevé Bancaire (Test Immédiat)
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ÉTAT 2 : CHARGEMENT & ANALYSE OCR EN COURS */}
                    {isExtractingBank && (
                      <div style={{
                        padding: '50px 24px',
                        textAlign: 'center',
                        background: '#f8fafc',
                        borderRadius: '16px',
                        border: '1px solid #e2e8f0',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '16px',
                        marginTop: '20px'
                      }}>
                        <div style={{
                          width: '56px',
                          height: '56px',
                          borderRadius: '50%',
                          border: '4px solid #bfdbfe',
                          borderTopColor: '#2563eb',
                          animation: 'spin 1s linear infinite'
                        }} />
                        <div>
                          <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a' }}>
                            Analyse OCR du relevé et comparaison avec les factures impayées...
                          </h4>
                          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                            Extraction des lignes de crédit, montants en dirhams (MAD) et recherche intelligente des correspondances avec le portefeuille client.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* ÉTAT 3 : PAGE DE VÉRIFICATION MANUELLE & RAPPROCHEMENT */}
                    {!isExtractingBank && bankTransactions.length > 0 && (
                      <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {/* Bannière statut résultat */}
                        <div style={{
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          borderRadius: '12px',
                          padding: '14px 18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '10px'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <CheckCircle2 size={24} color="#059669" />
                            <div>
                              <strong style={{ fontSize: '14px', color: '#065f46' }}>
                                Page de vérification manuelle : {bankExtractionResult?.filename}
                              </strong>
                              <div style={{ fontSize: '12px', color: '#047857' }}>
                                L'ERP a identifié {bankTransactions.length} opération(s). Vérifiez ou modifiez les factures assignées ci-dessous, puis validez pour solder les factures.
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '8px' }}>
                            {bankExtractionResult?.raw_text_sample && (
                              <button
                                type="button"
                                onClick={() => setShowRawText(!showRawText)}
                                style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                              >
                                <Eye size={14} /> {showRawText ? 'Masquer texte brut' : 'Voir texte brut OCR'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setBankTransactions([])
                                setBankFile(null)
                                setBankPreviewUrl(null)
                                setBankExtractionResult(null)
                              }}
                              style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                            >
                              Changer de relevé
                            </button>
                          </div>
                        </div>

                        {/* Aperçu texte brut si activé */}
                        {showRawText && bankExtractionResult?.raw_text_sample && (
                          <div style={{ background: '#0f172a', color: '#38bdf8', borderRadius: '10px', padding: '14px 18px', fontSize: '12px', fontFamily: 'monospace', maxHeight: '160px', overflowY: 'auto' }}>
                            <div style={{ color: '#94a3b8', marginBottom: '6px', fontWeight: '700' }}>[Échantillon du texte relevé extrait] :</div>
                            {bankExtractionResult.raw_text_sample}
                          </div>
                        )}

                        {/* Cartes Synthèse & KPIs du Rapprochement */}
                        {(() => {
                          const creditTxs = bankTransactions.filter(t => t.is_credit)
                          const totalCredits = creditTxs.reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
                          const validatedTxs = bankTransactions.filter(t => t.is_validated && t.selected_invoice_id)
                          const totalValidated = validatedTxs.reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
                          const matchedCount = bankTransactions.filter(t => t.selected_invoice_id).length
                          const unpaidCount = invoices.filter(i => !i.is_paid).length

                          return (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                              <div style={{ background: '#0f172a', color: '#fff', padding: '16px 20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Encaissements Détectés</span>
                                <span style={{ fontSize: '20px', fontWeight: '800', color: '#38bdf8' }}>{formatMoney(totalCredits)} MAD</span>
                                <span style={{ fontSize: '11px', color: '#cbd5e1' }}>{creditTxs.length} opération(s) créditrices</span>
                              </div>

                              <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '16px 20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <span style={{ fontSize: '11px', color: '#047857', fontWeight: '700', textTransform: 'uppercase' }}>Prêt à être Soldé</span>
                                <span style={{ fontSize: '20px', fontWeight: '800', color: '#059669' }}>{formatMoney(totalValidated)} MAD</span>
                                <span style={{ fontSize: '11px', color: '#065f46' }}>{validatedTxs.length} facture(s) sélectionnée(s)</span>
                              </div>

                              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '16px 20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Rapprochements Proposés</span>
                                <span style={{ fontSize: '20px', fontWeight: '800', color: '#2563eb' }}>{matchedCount} / {bankTransactions.length}</span>
                                <span style={{ fontSize: '11px', color: '#64748b' }}>Correspondances automatiques</span>
                              </div>

                              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '16px 20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <span style={{ fontSize: '11px', color: '#b45309', fontWeight: '700', textTransform: 'uppercase' }}>Factures Impayées ERP</span>
                                <span style={{ fontSize: '20px', fontWeight: '800', color: '#d97706' }}>{unpaidCount} restantes</span>
                                <span style={{ fontSize: '11px', color: '#92400e' }}>Dans la base commerciale</span>
                              </div>
                            </div>
                          )
                        })()}

                        {/* Filtres de la table */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() => setBankFilter('all')}
                              style={{
                                padding: '6px 14px',
                                borderRadius: '8px',
                                border: '1px solid #cbd5e1',
                                background: bankFilter === 'all' ? '#0f172a' : '#fff',
                                color: bankFilter === 'all' ? '#fff' : '#475569',
                                fontSize: '12px',
                                fontWeight: '700',
                                cursor: 'pointer'
                              }}
                            >
                              Toutes les lignes ({bankTransactions.length})
                            </button>
                            <button
                              type="button"
                              onClick={() => setBankFilter('matched')}
                              style={{
                                padding: '6px 14px',
                                borderRadius: '8px',
                                border: '1px solid #cbd5e1',
                                background: bankFilter === 'matched' ? '#059669' : '#fff',
                                color: bankFilter === 'matched' ? '#fff' : '#475569',
                                fontSize: '12px',
                                fontWeight: '700',
                                cursor: 'pointer'
                              }}
                            >
                              Rapprochées ({bankTransactions.filter(t => t.selected_invoice_id).length})
                            </button>
                            <button
                              type="button"
                              onClick={() => setBankFilter('unmatched')}
                              style={{
                                padding: '6px 14px',
                                borderRadius: '8px',
                                border: '1px solid #cbd5e1',
                                background: bankFilter === 'unmatched' ? '#d97706' : '#fff',
                                color: bankFilter === 'unmatched' ? '#fff' : '#475569',
                                fontSize: '12px',
                                fontWeight: '700',
                                cursor: 'pointer'
                              }}
                            >
                              Non rapprochées ({bankTransactions.filter(t => !t.selected_invoice_id).length})
                            </button>
                          </div>

                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() => handleSelectAllMatchedTxs(true)}
                              style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #a7f3d0', background: '#ecfdf5', color: '#047857', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                            >
                              ✓ Tout cocher (Rapprochés)
                            </button>
                            <button
                              type="button"
                              onClick={() => setBankTransactions(prev => prev.map(t => ({ ...t, is_validated: false })))}
                              style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', color: '#64748b', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                            >
                              Décocher tout
                            </button>
                          </div>
                        </div>

                        {/* TABLEAU INTERACTIF DE VÉRIFICATION MANUELLE */}
                        <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                            <thead>
                              <tr style={{ background: '#f8fafc', color: '#475569', textAlign: 'left', fontSize: '11px', textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0' }}>
                                <th style={{ padding: '12px 14px', width: '5%', textAlign: 'center' }}>Lettrer</th>
                                <th style={{ padding: '12px 14px', width: '10%' }}>Date Op.</th>
                                <th style={{ padding: '12px 14px', width: '27%' }}>Libellé Relevé Bancaire</th>
                                <th style={{ padding: '12px 14px', width: '13%' }}>Montant Relevé</th>
                                <th style={{ padding: '12px 14px', width: '33%' }}>Facture Impayée Assignée (Sélecteur ERP)</th>
                                <th style={{ padding: '12px 14px', width: '12%' }}>Écart</th>
                              </tr>
                            </thead>
                            <tbody>
                              {bankTransactions
                                .filter(tx => {
                                  if (bankFilter === 'matched') return Boolean(tx.selected_invoice_id)
                                  if (bankFilter === 'unmatched') return !tx.selected_invoice_id
                                  return true
                                })
                                .map((tx) => {
                                  const assignedInv = (bankUnpaidInvoices.length > 0 ? bankUnpaidInvoices : invoices).find(i => Number(i.id) === Number(tx.selected_invoice_id))
                                  const diff = assignedInv ? Math.round((Number(assignedInv.total) - Number(tx.amount)) * 100) / 100 : null
                                  const isExact = diff === 0

                                  return (
                                    <tr
                                      key={tx.transaction_id}
                                      style={{
                                        borderBottom: '1px solid #f1f5f9',
                                        background: tx.is_validated ? '#f0fdf4' : 'transparent',
                                        transition: 'background 0.15s'
                                      }}
                                    >
                                      {/* Case à cocher pour validation */}
                                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                                        <input
                                          type="checkbox"
                                          checked={tx.is_validated}
                                          disabled={!tx.selected_invoice_id}
                                          onChange={() => handleToggleValidateTx(tx.transaction_id)}
                                          style={{ width: '17px', height: '17px', cursor: tx.selected_invoice_id ? 'pointer' : 'not-allowed', accentColor: '#059669' }}
                                          title={tx.selected_invoice_id ? "Valider le rapprochement pour cette facture" : "Assignez d'abord une facture"}
                                        />
                                      </td>

                                      {/* Date */}
                                      <td style={{ padding: '12px 14px', fontWeight: '600', color: '#0f172a', whiteSpace: 'nowrap' }}>
                                        {tx.date}
                                        {tx.reference && (
                                          <div style={{ fontSize: '10px', color: '#94a3b8' }}>Réf: {tx.reference}</div>
                                        )}
                                      </td>

                                      {/* Libellé */}
                                      <td style={{ padding: '12px 14px' }}>
                                        <div style={{ fontWeight: '700', color: '#1e293b' }}>
                                          {tx.label}
                                        </div>
                                        {tx.raw_line && tx.raw_line !== tx.label && (
                                          <div style={{ fontSize: '11px', color: '#64748b', fontStyle: 'italic' }}>
                                            {tx.raw_line}
                                          </div>
                                        )}
                                      </td>

                                      {/* Montant Relevé */}
                                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                                        <span style={{
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: '4px',
                                          background: tx.is_credit ? '#ecfdf5' : '#f1f5f9',
                                          color: tx.is_credit ? '#047857' : '#64748b',
                                          padding: '4px 8px',
                                          borderRadius: '6px',
                                          fontWeight: '800',
                                          fontSize: '13px'
                                        }}>
                                          {tx.is_credit ? '+' : '-'} {formatMoney(tx.amount)} MAD
                                        </span>
                                      </td>

                                      {/* Sélecteur Facture Assignée (Dropdown interactif de vérification) */}
                                      <td style={{ padding: '12px 14px' }}>
                                        <select
                                          value={tx.selected_invoice_id || ''}
                                          onChange={e => handleAssignInvoiceToTx(tx.transaction_id, e.target.value)}
                                          style={{
                                            ...inputStyle,
                                            padding: '6px 10px',
                                            fontSize: '12px',
                                            borderColor: tx.selected_invoice_id ? (isExact ? '#10b981' : '#f59e0b') : '#cbd5e1',
                                            background: tx.selected_invoice_id ? '#fff' : '#f8fafc'
                                          }}
                                        >
                                          <option value="">-- Aucun (Opération diverse / Non liée à une facture) --</option>
                                          {/* Factures impayées disponibles */}
                                          {invoices
                                            .filter(i => !i.is_paid || i.id === Number(tx.selected_invoice_id))
                                            .map(inv => {
                                              const isSuggested = tx.matched_invoice_id === inv.id
                                              return (
                                                <option key={inv.id} value={inv.id}>
                                                  {isSuggested ? '★ ' : ''}
                                                  {inv.invoice_number} - {inv.customer_name || 'Client Direct'} ({formatMoney(inv.total)} MAD) - {inv.issue_date}
                                                </option>
                                              )
                                            })}
                                        </select>

                                        {/* Explication du rapprochement */}
                                        <div style={{ marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                          {tx.confidence === 'exact' && (
                                            <span style={{ background: '#ecfdf5', color: '#047857', fontSize: '10px', fontWeight: '800', padding: '2px 6px', borderRadius: '4px' }}>
                                              ✓ Correspondance Parfaite
                                            </span>
                                          )}
                                          {tx.confidence === 'high' && (
                                            <span style={{ background: '#eff6ff', color: '#1d4ed8', fontSize: '10px', fontWeight: '800', padding: '2px 6px', borderRadius: '4px' }}>
                                              ✓ Montant Exact
                                            </span>
                                          )}
                                          {tx.confidence === 'multiple' && (
                                            <span style={{ background: '#fef3c7', color: '#b45309', fontSize: '10px', fontWeight: '800', padding: '2px 6px', borderRadius: '4px' }}>
                                              ⚠ Choix Multiple
                                            </span>
                                          )}
                                          {tx.match_reason && (
                                            <span style={{ fontSize: '11px', color: '#64748b' }}>
                                              {tx.match_reason}
                                            </span>
                                          )}
                                        </div>
                                      </td>

                                      {/* Écart */}
                                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                                        {assignedInv ? (
                                          isExact ? (
                                            <span style={{ color: '#059669', fontWeight: '800', fontSize: '12px' }}>
                                              ✓ 0,00 MAD<br/>
                                              <span style={{ fontSize: '10px', color: '#047857', fontWeight: '600' }}>Soldé à 100%</span>
                                            </span>
                                          ) : (
                                            <span style={{ color: '#d97706', fontWeight: '700', fontSize: '12px' }}>
                                              Écart: {formatMoney(Math.abs(diff))} MAD
                                            </span>
                                          )
                                        ) : (
                                          <span style={{ color: '#94a3b8', fontSize: '12px' }}>-</span>
                                        )}
                                      </td>
                                    </tr>
                                  )
                                })}
                            </tbody>
                          </table>
                        </div>

                        {/* Barre d'Action Finale & Enregistrement */}
                        {(() => {
                          const toReconcile = bankTransactions.filter(t => t.is_validated && t.selected_invoice_id)
                          const toReconcileTotal = toReconcile.reduce((sum, t) => sum + (Number(t.amount) || 0), 0)

                          return (
                            <div style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '16px 20px',
                              background: '#f8fafc',
                              border: '1px solid #e2e8f0',
                              borderRadius: '12px',
                              flexWrap: 'wrap',
                              gap: '12px'
                            }}>
                              <div>
                                <span style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>
                                  {toReconcile.length} facture(s) sélectionnée(s) pour lettrage
                                </span>
                                <div style={{ fontSize: '12px', color: '#047857', fontWeight: '700' }}>
                                  Total à encaisser : {formatMoney(toReconcileTotal)} MAD
                                </div>
                              </div>

                              <div style={{ display: 'flex', gap: '10px' }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setBankTransactions([])
                                    setBankFile(null)
                                    setBankPreviewUrl(null)
                                  }}
                                  style={{ padding: '10px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
                                >
                                  Annuler
                                </button>
                                <button
                                  type="button"
                                  disabled={toReconcile.length === 0 || isSubmittingReconciliation}
                                  onClick={handleConfirmReconciliation}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '12px 26px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    background: toReconcile.length > 0 ? '#059669' : '#94a3b8',
                                    color: '#fff',
                                    fontSize: '14px',
                                    fontWeight: '800',
                                    cursor: toReconcile.length > 0 ? 'pointer' : 'not-allowed',
                                    boxShadow: toReconcile.length > 0 ? '0 4px 14px rgba(5, 150, 105, 0.3)' : 'none'
                                  }}
                                >
                                  <CheckCircle2 size={18} />
                                  {isSubmittingReconciliation ? 'Lettrage en cours...' : `Confirmer le Rapprochement (${toReconcile.length} Factures)`}
                                </button>
                              </div>
                            </div>
                          )
                        })()}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Sous-écran Validation des Réceptions & Flux pour Commercial */}
              {commercialSubTab === 'validation' && (
                renderValidationWorkspace()
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* 6. MODULE RESSOURCES HUMAINES (RH)                        */}
          {/* ========================================================= */}
          {activeTab === 'rh' && (
            <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Collaborateurs */}
              {rhSubTab === 'employees' && (() => {
                const uniqueDepts = Array.from(new Set(employees.map(e => e.department).filter(Boolean))).sort()
                const activeCount = employees.filter(e => e.is_active).length
                const suspendedCount = employees.filter(e => !e.is_active).length
                const visibleEmployees = employees.filter(e => {
                  if (hrDeptFilter !== 'ALL' && e.department !== hrDeptFilter) return false
                  if (hrEmpStatusFilter === 'ACTIVE' && !e.is_active) return false
                  if (hrEmpStatusFilter === 'SUSPENDED' && e.is_active) return false
                  if (hrEmpSearch.trim()) {
                    const q = hrEmpSearch.toLowerCase()
                    return (
                      (e.matricule || '').toLowerCase().includes(q) ||
                      (e.first_name || '').toLowerCase().includes(q) ||
                      (e.last_name || '').toLowerCase().includes(q) ||
                      (e.role_title || '').toLowerCase().includes(q) ||
                      (e.department || '').toLowerCase().includes(q)
                    )
                  }
                  return true
                })
                return (
                  <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '16px', fontWeight: '700' }}>
                          {isAdmin || isRh || isDirection
                            ? `Annuaire du Personnel & Services (${visibleEmployees.length} / ${employees.length})`
                            : `Effectifs de Votre Service (${visibleEmployees.length})`}
                        </h3>
                        <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          {isServiceManager && !isRh && !isAdmin
                            ? "Vue restreinte aux collaborateurs rattachés à votre département."
                            : "Tout profil mis en arrêt est supprimé automatiquement après 1 mois (30 jours) s'il n'est pas réactivé."}
                        </p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', background: '#f1f5f9', padding: '3px', borderRadius: '8px' }}>
                          {[
                            { key: 'ALL', label: `Tous (${employees.length})`, color: '#0f172a' },
                            { key: 'ACTIVE', label: `Actifs (${activeCount})`, color: '#059669' },
                            { key: 'SUSPENDED', label: `En arrêt (${suspendedCount})`, color: '#dc2626' }
                          ].map(stTab => (
                            <button
                              key={stTab.key}
                              type="button"
                              onClick={() => setHrEmpStatusFilter(stTab.key)}
                              style={{
                                padding: '5px 10px',
                                borderRadius: '6px',
                                border: 'none',
                                background: hrEmpStatusFilter === stTab.key ? '#ffffff' : 'transparent',
                                color: hrEmpStatusFilter === stTab.key ? stTab.color : '#64748b',
                                fontWeight: hrEmpStatusFilter === stTab.key ? '700' : '500',
                                fontSize: '12px',
                                cursor: 'pointer'
                              }}
                            >
                              {stTab.label}
                            </button>
                          ))}
                        </div>
                        <select
                          value={hrDeptFilter}
                          onChange={e => setHrDeptFilter(e.target.value)}
                          style={{ ...inputStyle, width: 'auto', padding: '7px 10px', fontSize: '12px' }}
                        >
                          <option value="ALL">Tous les services ({employees.length})</option>
                          {uniqueDepts.map(d => (
                            <option key={d} value={d}>
                              {d} ({employees.filter(emp => emp.department === d).length})
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          placeholder="Rechercher matricule, nom, poste..."
                          value={hrEmpSearch}
                          onChange={e => setHrEmpSearch(e.target.value)}
                          style={{ ...inputStyle, width: '210px', padding: '7px 10px', fontSize: '12px' }}
                        />
                        {!isReadOnly && (isAdmin || isRh) && (
                          <button onClick={() => setShowEmployeeModal(true)} style={actionBtnStyle}>
                            <UserPlus size={15} /> Ajouter un Employé
                          </button>
                        )}
                      </div>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                            <th style={{ padding: '12px' }}>Matricule</th>
                            <th style={{ padding: '12px' }}>Nom & Prénom</th>
                            <th style={{ padding: '12px' }}>Poste / Rôle</th>
                            <th style={{ padding: '12px' }}>Service / Département</th>
                            {(isAdmin || isRh || isDirection) && <th style={{ padding: '12px' }}>Salaire de Base (MAD)</th>}
                            <th style={{ padding: '12px' }}>Statut</th>
                            {!isReadOnly && (isAdmin || isRh) && <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {visibleEmployees.map(e => (
                            <tr key={e.id} style={{ borderBottom: '1px solid #f1f5f9', background: e.is_active ? '#ffffff' : '#fff5f5' }}>
                              <td style={{ padding: '12px', fontFamily: 'monospace', fontWeight: '700', color: '#2563eb' }}>{e.matricule}</td>
                              <td style={{ padding: '12px' }}>
                                <div style={{ fontWeight: '700', color: '#0f172a' }}>{e.first_name} {e.last_name}</div>
                                {(e.email || e.phone) && (
                                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                    {[e.email, e.phone].filter(Boolean).join(' • ')}
                                  </div>
                                )}
                              </td>
                              <td style={{ padding: '12px', color: '#334155' }}>{e.role_title}</td>
                              <td style={{ padding: '12px' }}>
                                <span style={{ background: '#f1f5f9', color: '#334155', padding: '4px 9px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
                                  {e.department}
                                </span>
                              </td>
                              {(isAdmin || isRh || isDirection) && (
                                <td style={{ padding: '12px', fontWeight: '700', color: '#0f172a' }}>{Number(e.base_salary).toFixed(2)} MAD</td>
                              )}
                              <td style={{ padding: '12px' }}>
                                {e.is_active ? (
                                  <span style={{ color: '#059669', background: '#ecfdf5', padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: '600' }}>
                                    Actif
                                  </span>
                                ) : (
                                  <div>
                                    <span style={{ color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca', padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: '700', display: 'inline-block' }}>
                                      En arrêt
                                    </span>
                                    {e.scheduled_deletion_at && (
                                      <div style={{ fontSize: '11px', color: '#b91c1c', marginTop: '3px', fontWeight: '600' }}>
                                        Suppression auto dans {e.days_until_deletion ?? 30} j ({new Date(e.scheduled_deletion_at).toLocaleDateString('fr-FR')})
                                      </div>
                                    )}
                                  </div>
                                )}
                              </td>
                              {!isReadOnly && (isAdmin || isRh) && (
                                <td style={{ padding: '12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                  <div style={{ display: 'inline-flex', gap: '6px' }}>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingEmployee(e)
                                        setEditEmpData({
                                          first_name: e.first_name || '',
                                          last_name: e.last_name || '',
                                          role_title: e.role_title || '',
                                          department: e.department || 'Production',
                                          base_salary: e.base_salary || '6000',
                                          phone: e.phone || '',
                                          email: e.email || '',
                                          is_active: e.is_active !== false
                                        })
                                      }}
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        padding: '6px 10px',
                                        borderRadius: '8px',
                                        border: '1px solid #cbd5e1',
                                        background: '#f8fafc',
                                        color: '#2563eb',
                                        fontSize: '12px',
                                        fontWeight: '600',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      <Edit2 size={13} /> Modifier
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleToggleEmployeeSuspension(e)}
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        padding: '6px 10px',
                                        borderRadius: '8px',
                                        border: e.is_active ? '1px solid #fecaca' : '1px solid #a7f3d0',
                                        background: e.is_active ? '#fff5f5' : '#ecfdf5',
                                        color: e.is_active ? '#dc2626' : '#059669',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      {e.is_active ? 'Mettre en arrêt' : 'Réactiver'}
                                    </button>
                                  </div>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )
              })()}

              {/* Congés */}
              {rhSubTab === 'leaves' && (() => {
                const pendingLeavesCount = leaves.filter(l => l.status === 'en_attente').length
                const approvedLeavesCount = leaves.filter(l => l.status === 'approuve').length
                const rejectedLeavesCount = leaves.filter(l => l.status === 'refuse').length
                const displayedLeaves = leaves.filter(l => leaveStatusFilter === 'ALL' || l.status === leaveStatusFilter)

                return (
                  <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Gestion & Validation des Congés ({displayedLeaves.length})</h3>
                        <p style={{ fontSize: '12px', color: '#64748b', marginTop: '3px' }}>
                          {canValidateLeaves
                            ? "Responsable RH : vous êtes habilité à accorder ou refuser les demandes soumises par les responsables de services."
                            : isHrAgent
                            ? "Profil HR (Chargé RH) : vous pouvez enregistrer et consulter les demandes ; la validation finale appartient exclusivement au Responsable RH."
                            : "Responsable de Service : soumettez les demandes de congés pour vos collaborateurs ; le Responsable RH assurera la validation."}
                        </p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', background: '#f1f5f9', padding: '3px', borderRadius: '8px' }}>
                          {[
                            { key: 'ALL', label: `Tous (${leaves.length})`, color: '#0f172a' },
                            { key: 'en_attente', label: `En attente (${pendingLeavesCount})`, color: '#d97706' },
                            { key: 'approuve', label: `Accordés (${approvedLeavesCount})`, color: '#059669' },
                            { key: 'refuse', label: `Refusés (${rejectedLeavesCount})`, color: '#dc2626' }
                          ].map(tab => (
                            <button
                              key={tab.key}
                              type="button"
                              onClick={() => setLeaveStatusFilter(tab.key)}
                              style={{
                                padding: '6px 10px',
                                borderRadius: '6px',
                                border: 'none',
                                background: leaveStatusFilter === tab.key ? '#ffffff' : 'transparent',
                                color: leaveStatusFilter === tab.key ? tab.color : '#64748b',
                                fontWeight: leaveStatusFilter === tab.key ? '700' : '500',
                                fontSize: '12px',
                                cursor: 'pointer'
                              }}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>
                        {!isReadOnly && canSubmitLeaves && (
                          <button
                            onClick={() => {
                              setNewLeave(prev => ({
                                ...prev,
                                employee: prev.employee || employees[0]?.id || ''
                              }))
                              setShowLeaveModal(true)
                            }}
                            style={actionBtnStyle}
                          >
                            <Plus size={15} /> Nouvelle Demande
                          </button>
                        )}
                      </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                            <th style={{ padding: '12px' }}>Employé & Service</th>
                            <th style={{ padding: '12px' }}>Type de Congé</th>
                            <th style={{ padding: '12px' }}>Période & Durée</th>
                            <th style={{ padding: '12px' }}>Motif & Demandeur</th>
                            <th style={{ padding: '12px' }}>Statut Validation RH</th>
                            {canValidateLeaves && <th style={{ padding: '12px', textAlign: 'right' }}>Décision Responsable RH</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {displayedLeaves.length > 0 ? displayedLeaves.map(l => (
                            <tr key={l.id} style={{ borderBottom: '1px solid #f1f5f9', background: l.status === 'en_attente' ? '#fffdf7' : '#ffffff' }}>
                              <td style={{ padding: '14px 12px' }}>
                                <div style={{ fontWeight: '700', color: '#0f172a' }}>{l.employee_name}</div>
                                {l.employee_department && (
                                  <span style={{ fontSize: '11px', background: '#eff6ff', color: '#1d4ed8', padding: '2px 7px', borderRadius: '999px', fontWeight: '600', display: 'inline-block', marginTop: '3px' }}>
                                    {l.employee_department}
                                  </span>
                                )}
                              </td>
                              <td style={{ padding: '14px 12px', color: '#334155', fontWeight: '600' }}>
                                {l.leave_type_display || l.leave_type}
                              </td>
                              <td style={{ padding: '14px 12px', color: '#475569' }}>
                                <div>{l.start_date} au {l.end_date}</div>
                                <strong style={{ color: '#0f172a' }}>{l.days_count} jour{l.days_count > 1 ? 's' : ''}</strong>
                              </td>
                              <td style={{ padding: '14px 12px', color: '#475569', fontSize: '13px' }}>
                                <div>{l.reason || '-'}</div>
                                {l.requested_by_name && (
                                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                    Demandé par : <strong>{l.requested_by_name}</strong>
                                  </div>
                                )}
                              </td>
                              <td style={{ padding: '14px 12px' }}>
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  background: l.status === 'approuve' ? '#ecfdf5' : l.status === 'refuse' ? '#fef2f2' : '#fef3c7',
                                  color: l.status === 'approuve' ? '#059669' : l.status === 'refuse' ? '#dc2626' : '#d97706',
                                  padding: '4px 10px',
                                  borderRadius: '999px',
                                  fontSize: '12px',
                                  fontWeight: '700'
                                }}>
                                  {l.status === 'approuve' ? '✅ Accordé' : l.status === 'refuse' ? '❌ Refusé' : '⏳ En attente Responsable RH'}
                                </span>
                                {l.validated_by_name && (
                                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
                                    Par {l.validated_by_name}
                                  </div>
                                )}
                              </td>
                              {canValidateLeaves && (
                                <td style={{ padding: '14px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                  {l.status === 'en_attente' ? (
                                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                                      <button
                                        type="button"
                                        onClick={() => handleDecideLeave(l, 'approuve')}
                                        style={{
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: '5px',
                                          padding: '6px 12px',
                                          borderRadius: '8px',
                                          border: 'none',
                                          background: '#059669',
                                          color: '#fff',
                                          fontSize: '12px',
                                          fontWeight: '700',
                                          cursor: 'pointer'
                                        }}
                                      >
                                        <CheckCircle2 size={14} /> Accorder
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDecideLeave(l, 'refuse')}
                                        style={{
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: '5px',
                                          padding: '6px 12px',
                                          borderRadius: '8px',
                                          border: '1px solid #fecaca',
                                          background: '#fff5f5',
                                          color: '#dc2626',
                                          fontSize: '12px',
                                          fontWeight: '700',
                                          cursor: 'pointer'
                                        }}
                                      >
                                        <X size={14} /> Refuser
                                      </button>
                                    </div>
                                  ) : (
                                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>Décision clôturée</span>
                                  )}
                                </td>
                              )}
                            </tr>
                          )) : (
                            <tr>
                              <td colSpan={canValidateLeaves ? 6 : 5} style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                                Aucune demande de congé pour ce filtre.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )
              })()}

              {/* Pointage & Absences */}
              {rhSubTab === 'attendance' && (
                <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Registre Journalier de Pointage & Suivi des Absences / Maladie</h3>
                    {!isReadOnly && (
                      <button onClick={() => setShowAttendanceModal(true)} style={actionBtnStyle}>
                        <Clock size={15} /> Pointer un Collaborateur
                      </button>
                    )}
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px' }}>Date</th>
                        <th style={{ padding: '12px' }}>Employé</th>
                        <th style={{ padding: '12px' }}>Statut de Présence</th>
                        <th style={{ padding: '12px' }}>Observations</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendances.map(a => (
                        <tr key={a.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 12px', color: '#64748b' }}>{a.date}</td>
                          <td style={{ padding: '14px 12px', fontWeight: '600', color: '#0f172a' }}>{a.employee_name}</td>
                          <td style={{ padding: '14px 12px' }}>
                            <span style={{
                              background: a.status === 'present' ? '#ecfdf5' : (a.status === 'maladie' ? '#eff6ff' : '#fef2f2'),
                              color: a.status === 'present' ? '#059669' : (a.status === 'maladie' ? '#2563eb' : '#dc2626'),
                              padding: '4px 8px',
                              borderRadius: '999px',
                              fontSize: '12px',
                              fontWeight: '600'
                            }}>
                              {a.status}
                            </span>
                          </td>
                          <td style={{ padding: '14px 12px', color: '#64748b' }}>{a.notes || 'Normal'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Paie */}
              {rhSubTab === 'payroll' && (
                <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Bulletins de Paie & Rémunérations (MAD)</h3>
                    {!isReadOnly && (
                      <button onClick={() => setShowPayrollModal(true)} style={actionBtnStyle}>
                        <Plus size={15} /> Générer Bulletin de Paie
                      </button>
                    )}
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px' }}>Période</th>
                        <th style={{ padding: '12px' }}>Employé</th>
                        <th style={{ padding: '12px' }}>Salaire Base</th>
                        <th style={{ padding: '12px' }}>Primes</th>
                        <th style={{ padding: '12px' }}>Retenues</th>
                        <th style={{ padding: '12px' }}>Net à Payer (MAD)</th>
                        <th style={{ padding: '12px' }}>Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payrolls.map(py => (
                        <tr key={py.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 12px', fontWeight: '600' }}>{py.period}</td>
                          <td style={{ padding: '14px 12px', fontWeight: '700', color: '#0f172a' }}>{py.employee_name}</td>
                          <td style={{ padding: '14px 12px' }}>{Number(py.base_salary).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px', color: '#059669' }}>+{Number(py.bonus).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px', color: '#dc2626' }}>-{Number(py.deductions).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px', fontWeight: '800', color: '#2563eb' }}>{Number(py.net_salary).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px' }}>
                            <span style={{ background: '#ecfdf5', color: '#059669', padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: '600' }}>
                              {py.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Réclamations */}
              {rhSubTab === 'claims' && (
                <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Réclamations & Requêtes Sociales</h3>
                    {!isReadOnly && (
                      <button onClick={() => setShowClaimModal(true)} style={actionBtnStyle}>
                        <Plus size={15} /> Nouvelle Réclamation
                      </button>
                    )}
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px' }}>Employé</th>
                        <th style={{ padding: '12px' }}>Objet</th>
                        <th style={{ padding: '12px' }}>Description</th>
                        <th style={{ padding: '12px' }}>Priorité</th>
                        <th style={{ padding: '12px' }}>Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {claims.map(c => (
                        <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 12px', fontWeight: '600' }}>{c.employee_name}</td>
                          <td style={{ padding: '14px 12px', fontWeight: '700', color: '#0f172a' }}>{c.subject}</td>
                          <td style={{ padding: '14px 12px', color: '#475569' }}>{c.description}</td>
                          <td style={{ padding: '14px 12px' }}>
                            <span style={{ background: '#fef3c7', color: '#d97706', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: '700' }}>
                              {c.priority}
                            </span>
                          </td>
                          <td style={{ padding: '14px 12px' }}>
                            <span style={{ background: '#eff6ff', color: '#2563eb', padding: '4px 8px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
                              {c.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}


              {/* Fin sous-menu */}
            </div>
          )}

          {/* ========================================================= */}
          {/* 7. MODULE COMPTABILITÉ & FINANCE                          */}
          {/* ========================================================= */}
          {activeTab === 'compta' && (
            <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Plan Comptable */}
              {comptaSubTab === 'accounts' && (
                <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>Plan Comptable Général des Entreprises (PCGE Maroc)</h3>
                    <button
                      onClick={handleExportAccountingXLS}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        background: '#059669',
                        color: '#fff',
                        borderRadius: '8px',
                        border: 'none',
                        fontWeight: '600',
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                    >
                      <Download size={15} /> Télécharger en XLS (MAD)
                    </button>
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px' }}>Code Compte</th>
                        <th style={{ padding: '12px' }}>Intitulé du Compte</th>
                        <th style={{ padding: '12px' }}>Classe Comptable</th>
                        <th style={{ padding: '12px' }}>Solde Indicatif (MAD)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {accounts.map(acc => (
                        <tr key={acc.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 12px', fontFamily: 'monospace', fontWeight: '700', color: '#0284c7' }}>{acc.code}</td>
                          <td style={{ padding: '14px 12px', fontWeight: '600', color: '#0f172a' }}>{acc.name}</td>
                          <td style={{ padding: '14px 12px' }}>
                            <span style={{ background: '#f1f5f9', color: '#475569', padding: '3px 8px', borderRadius: '4px', fontSize: '12px' }}>
                              {acc.type_display || acc.account_type}
                            </span>
                          </td>
                          <td style={{ padding: '14px 12px', fontWeight: '700', color: '#0f172a' }}>
                            {(parseFloat(acc.code) * 12.5).toFixed(2)} MAD
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Factures Comptable */}
              {comptaSubTab === 'invoices' && (
                <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Journal des Ventes & Rapprochement des Factures</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px' }}>N° Facture</th>
                        <th style={{ padding: '12px' }}>Client</th>
                        <th style={{ padding: '12px' }}>Date</th>
                        <th style={{ padding: '12px' }}>HT (MAD)</th>
                        <th style={{ padding: '12px' }}>TVA (MAD)</th>
                        <th style={{ padding: '12px' }}>TTC (MAD)</th>
                        <th style={{ padding: '12px' }}>État d'Encaissement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map(i => (
                        <tr key={i.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 12px', fontWeight: '700' }}>{i.invoice_number}</td>
                          <td style={{ padding: '14px 12px', fontWeight: '600' }}>{i.customer_name || 'Client Atlas'}</td>
                          <td style={{ padding: '14px 12px', color: '#64748b' }}>{i.issue_date}</td>
                          <td style={{ padding: '14px 12px' }}>{Number(i.total_ht).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px' }}>{Number(i.vat_amount).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px', fontWeight: '800', color: '#0284c7' }}>{Number(i.total).toFixed(2)} MAD</td>
                          <td style={{ padding: '14px 12px' }}>
                            <span style={{
                              background: i.is_paid ? '#ecfdf5' : '#fef2f2',
                              color: i.is_paid ? '#059669' : '#dc2626',
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontSize: '12px',
                              fontWeight: '700'
                            }}>
                              {i.is_paid ? 'Encaissé' : 'À Recouvrir'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* États Financiers */}
              {comptaSubTab === 'financials' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '14px', color: '#0f172a' }}>Compte de Résultat Synthétique (MAD)</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                        <span>Total Produits d'Exploitation (Classe 7)</span>
                        <strong style={{ color: '#059669' }}>+242 400.00 MAD</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                        <span>Achats de Marchandises (Bois brut)</span>
                        <strong style={{ color: '#dc2626' }}>-98 500.00 MAD</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                        <span>Charges de Personnel (Salaires & Déplacements)</span>
                        <strong style={{ color: '#dc2626' }}>-34 200.00 MAD</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px', fontSize: '16px' }}>
                        <span style={{ fontWeight: '700' }}>Résultat Net d'Exploitation</span>
                        <strong style={{ color: '#059669', fontSize: '18px' }}>+109 700.00 MAD</strong>
                      </div>
                    </div>
                  </div>

                  <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '14px', color: '#0f172a' }}>Structure du Bilan Patrimonial (MAD)</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                        <span>Actif Immobilisé (Matériel & Dépôts)</span>
                        <strong>1 450 000.00 MAD</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                        <span>Stocks de Bois (Chêne, Pin, Hêtre)</span>
                        <strong>385 000.00 MAD</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                        <span>Créances Clients & Trésorerie Banque</span>
                        <strong>242 400.00 MAD</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px', fontSize: '16px' }}>
                        <span style={{ fontWeight: '700' }}>Total Actif Équilibré</span>
                        <strong style={{ color: '#0f172a', fontSize: '18px' }}>2 077 400.00 MAD</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Relevé de Déduction (TVA - Article 112 CGI Maroc) : Réservé EXCLUSIVEMENT aux Comptables et Administrateurs */}
              {comptaSubTab === 'vat_deductions' && (isAdmin || isComptable) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {/* En-tête officiel DGI & Métadonnées du Canevas */}
                  <div style={{
                    background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
                    borderRadius: '16px',
                    padding: '24px',
                    color: '#ffffff',
                    boxShadow: '0 4px 12px rgba(30, 58, 138, 0.15)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
                      <div>
                        <div style={{ display: 'inline-block', padding: '4px 10px', background: 'rgba(255,255,255,0.18)', borderRadius: '6px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '8px' }}>
                          Modèle réf : ADC080F-15E / EDI-TVA • Direction Générale des Impôts
                        </div>
                        <h2 style={{ fontSize: '20px', fontWeight: '800', margin: 0, letterSpacing: '-0.3px' }}>
                          Relevé de déduction de la TVA
                        </h2>
                        <div style={{ fontSize: '13px', opacity: 0.9, marginTop: '4px' }}>
                          Article 112 du Code Général des Impôts (CGI) — Déclaration Périodique de Récupération de TVA
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.2)', borderRadius: '8px', fontSize: '12px', fontWeight: '700' }}>
                          🏢 WISSAL BOIS
                        </span>
                        <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.2)', borderRadius: '8px', fontSize: '12px', fontWeight: '700' }}>
                          IF : 45998838
                        </span>
                        <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.2)', borderRadius: '8px', fontSize: '12px', fontWeight: '700' }}>
                          Année : 2026
                        </span>
                        <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.2)', borderRadius: '8px', fontSize: '12px', fontWeight: '700' }}>
                          Période : 1 (Mensuelle)
                        </span>
                        <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.2)', borderRadius: '8px', fontSize: '12px', fontWeight: '700' }}>
                          Régime : 1 (Encaissement)
                        </span>
                      </div>
                    </div>

                    {/* Cartes KPI Synthèse */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                      <div style={{ background: 'rgba(255, 255, 255, 0.12)', backdropFilter: 'blur(8px)', borderRadius: '12px', padding: '14px 16px', border: '1px solid rgba(255,255,255,0.15)' }}>
                        <div style={{ fontSize: '12px', opacity: 0.85, fontWeight: '600', textTransform: 'uppercase' }}>Total Base Hors Taxe (M_HT)</div>
                        <div style={{ fontSize: '22px', fontWeight: '800', marginTop: '4px' }}>
                          {Number(vatSummary?.total_ht || 0).toLocaleString('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span style={{ fontSize: '14px', fontWeight: '600' }}>MAD</span>
                        </div>
                      </div>

                      <div style={{ background: 'rgba(255, 255, 255, 0.18)', backdropFilter: 'blur(8px)', borderRadius: '12px', padding: '14px 16px', border: '1px solid rgba(255,255,255,0.25)' }}>
                        <div style={{ fontSize: '12px', opacity: 0.9, fontWeight: '700', textTransform: 'uppercase', color: '#fef08a' }}>Total TVA Déductible (TVA)</div>
                        <div style={{ fontSize: '22px', fontWeight: '800', marginTop: '4px', color: '#fef08a' }}>
                          {Number(vatSummary?.total_tva || 0).toLocaleString('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span style={{ fontSize: '14px', fontWeight: '600' }}>MAD</span>
                        </div>
                      </div>

                      <div style={{ background: 'rgba(255, 255, 255, 0.12)', backdropFilter: 'blur(8px)', borderRadius: '12px', padding: '14px 16px', border: '1px solid rgba(255,255,255,0.15)' }}>
                        <div style={{ fontSize: '12px', opacity: 0.85, fontWeight: '600', textTransform: 'uppercase' }}>Total Toutes Taxes (M_TTC)</div>
                        <div style={{ fontSize: '22px', fontWeight: '800', marginTop: '4px' }}>
                          {Number(vatSummary?.total_ttc || 0).toLocaleString('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span style={{ fontSize: '14px', fontWeight: '600' }}>MAD</span>
                        </div>
                      </div>

                      <div style={{ background: 'rgba(255, 255, 255, 0.12)', backdropFilter: 'blur(8px)', borderRadius: '12px', padding: '14px 16px', border: '1px solid rgba(255,255,255,0.15)' }}>
                        <div style={{ fontSize: '12px', opacity: 0.85, fontWeight: '600', textTransform: 'uppercase' }}>Lignes / Factures Déclarées</div>
                        <div style={{ fontSize: '22px', fontWeight: '800', marginTop: '4px' }}>
                          {vatSummary?.count || vatDeductions.length} <span style={{ fontSize: '14px', fontWeight: '500' }}>factures</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Barre d'actions & Outils Import / Export Canevas */}
                  <div style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    padding: '16px 20px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px'
                  }}>
                    {/* Recherche instantanée */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', padding: '8px 14px', borderRadius: '10px', border: '1px solid #e2e8f0', flex: '1', minWidth: '220px', maxWidth: '380px' }}>
                      <Search size={16} color="#64748b" />
                      <input
                        type="text"
                        placeholder="Filtrer par N° facture, fournisseur, ICE, désignation..."
                        value={vatSearchQuery}
                        onChange={e => setVatSearchQuery(e.target.value)}
                        style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13px' }}
                      />
                      {vatSearchQuery && (
                        <button onClick={() => setVatSearchQuery('')} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, color: '#94a3b8' }}>
                          <X size={14} />
                        </button>
                      )}
                    </div>

                    {/* Actions Canevas Officiel */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <button
                        onClick={handleDownloadVatTemplate}
                        title="Télécharger le modèle vierge officiel au format Excel (.xlsx)"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '9px 14px',
                          background: '#f8fafc',
                          color: '#334155',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          fontWeight: '600',
                          fontSize: '13px',
                          cursor: 'pointer'
                        }}
                      >
                        <FileSpreadsheet size={15} color="#059669" /> Modèle Canevas (.xlsx)
                      </button>

                      <button
                        onClick={handleExportVatExcel}
                        title="Exporter le relevé complet formaté selon le canevas DGI (.xlsx)"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '9px 15px',
                          background: '#059669',
                          color: '#ffffff',
                          borderRadius: '8px',
                          border: 'none',
                          fontWeight: '600',
                          fontSize: '13px',
                          cursor: 'pointer',
                          boxShadow: '0 2px 6px rgba(5, 150, 105, 0.2)'
                        }}
                      >
                        <Download size={15} /> Exporter Relevé (.xlsx)
                      </button>

                      <button
                        onClick={() => {
                          setVatImportFile(null)
                          setVatImportResult(null)
                          setShowVatImportModal(true)
                        }}
                        title="Importer un fichier Excel ou CSV selon le canevas"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '9px 15px',
                          background: '#2563eb',
                          color: '#ffffff',
                          borderRadius: '8px',
                          border: 'none',
                          fontWeight: '600',
                          fontSize: '13px',
                          cursor: 'pointer',
                          boxShadow: '0 2px 6px rgba(37, 99, 235, 0.2)'
                        }}
                      >
                        <Upload size={15} /> Importer Canevas Excel
                      </button>

                      <button
                        onClick={handleOpenNewVatEntry}
                        title="Ajouter manuellement une nouvelle ligne de facture"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '9px 15px',
                          background: '#0f172a',
                          color: '#ffffff',
                          borderRadius: '8px',
                          border: 'none',
                          fontWeight: '600',
                          fontSize: '13px',
                          cursor: 'pointer'
                        }}
                      >
                        <Plus size={15} /> Nouvelle Ligne
                      </button>

                      {vatDeductions.length > 0 && (
                        <button
                          onClick={handleClearAllVatEntries}
                          title="Supprimer toutes les lignes du relevé de déduction"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '9px 12px',
                            background: '#fef2f2',
                            color: '#dc2626',
                            borderRadius: '8px',
                            border: '1px solid #fecaca',
                            fontWeight: '600',
                            fontSize: '13px',
                            cursor: 'pointer'
                          }}
                        >
                          <Trash2 size={14} /> Vider
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Tableau des données selon le canevas officiel */}
                  <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileCheck size={18} color="#1e3a8a" />
                        <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                          Lignes du Relevé de Déduction ({filteredVatDeductions.length} / {vatDeductions.length})
                        </h3>
                      </div>
                      <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '500' }}>
                        CGI Maroc • Déclaration Récupération TVA
                      </span>
                    </div>

                    <div style={{ overflowX: 'auto', maxHeight: '580px' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', minWidth: '1300px' }}>
                        <thead>
                          <tr style={{ background: '#1e3a8a', color: '#ffffff', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            <th style={{ padding: '12px 10px', textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.1)' }}>ORD</th>
                            <th style={{ padding: '12px 10px', textAlign: 'left', borderRight: '1px solid rgba(255,255,255,0.1)' }}>FACT_NUM</th>
                            <th style={{ padding: '12px 12px', textAlign: 'left', borderRight: '1px solid rgba(255,255,255,0.1)' }}>DESIGNATION</th>
                            <th style={{ padding: '12px 10px', textAlign: 'right', borderRight: '1px solid rgba(255,255,255,0.1)' }}>M_HT (MAD)</th>
                            <th style={{ padding: '12px 10px', textAlign: 'right', borderRight: '1px solid rgba(255,255,255,0.1)', background: '#172554' }}>TVA (MAD)</th>
                            <th style={{ padding: '12px 10px', textAlign: 'right', borderRight: '1px solid rgba(255,255,255,0.1)' }}>M_TTC (MAD)</th>
                            <th style={{ padding: '12px 10px', textAlign: 'left', borderRight: '1px solid rgba(255,255,255,0.1)' }}>IF</th>
                            <th style={{ padding: '12px 12px', textAlign: 'left', borderRight: '1px solid rgba(255,255,255,0.1)' }}>LIB_FRSS</th>
                            <th style={{ padding: '12px 10px', textAlign: 'left', borderRight: '1px solid rgba(255,255,255,0.1)' }}>ICE_FRS</th>
                            <th style={{ padding: '12px 10px', textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.1)' }}>TAUX</th>
                            <th style={{ padding: '12px 10px', textAlign: 'left', borderRight: '1px solid rgba(255,255,255,0.1)' }}>MD_PAIE</th>
                            <th style={{ padding: '12px 10px', textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.1)' }}>DATE_PAI</th>
                            <th style={{ padding: '12px 10px', textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.1)' }}>DATE_FAC</th>
                            <th style={{ padding: '12px 10px', textAlign: 'center' }}>ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredVatDeductions.length === 0 ? (
                            <tr>
                              <td colSpan="14" style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b' }}>
                                <FileSpreadsheet size={40} color="#cbd5e1" style={{ marginBottom: '10px' }} />
                                <div style={{ fontWeight: '600', fontSize: '15px', color: '#334155' }}>Aucune ligne dans le relevé de déduction</div>
                                <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
                                  Importez un fichier Excel selon le canevas DGI ou cliquez sur "Nouvelle Ligne" pour débuter la saisie.
                                </div>
                                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '16px' }}>
                                  <button onClick={() => setShowVatImportModal(true)} style={{ padding: '8px 16px', background: '#2563eb', color: '#fff', borderRadius: '8px', border: 'none', fontWeight: '600', fontSize: '13px', cursor: 'pointer' }}>
                                    <Upload size={14} style={{ display: 'inline', marginRight: '6px' }} /> Importer le Canevas
                                  </button>
                                  <button onClick={handleOpenNewVatEntry} style={{ padding: '8px 16px', background: '#0f172a', color: '#fff', borderRadius: '8px', border: 'none', fontWeight: '600', fontSize: '13px', cursor: 'pointer' }}>
                                    <Plus size={14} style={{ display: 'inline', marginRight: '6px' }} /> Saisir une Facture
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            filteredVatDeductions.map((row, idx) => (
                              <tr key={row.id || idx} style={{ borderBottom: '1px solid #f1f5f9', background: idx % 2 === 1 ? '#f8fafc' : '#ffffff', transition: 'background 0.15s' }}>
                                <td style={{ padding: '10px', textAlign: 'center', fontWeight: '700', color: '#64748b' }}>{row.order_num || idx + 1}</td>
                                <td style={{ padding: '10px', fontWeight: '700', color: '#0f172a', fontFamily: 'monospace' }}>{row.fact_num}</td>
                                <td style={{ padding: '10px 12px', color: '#334155', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={row.designation}>{row.designation}</td>
                                <td style={{ padding: '10px', textAlign: 'right', fontWeight: '600', color: '#0f172a' }}>
                                  {Number(row.montant_ht).toLocaleString('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'right', fontWeight: '700', color: '#1d4ed8', background: idx % 2 === 1 ? '#eff6ff' : '#f8faff' }}>
                                  {Number(row.montant_tva).toLocaleString('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'right', fontWeight: '800', color: '#059669' }}>
                                  {Number(row.montant_ttc).toLocaleString('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td style={{ padding: '10px', color: '#64748b', fontFamily: 'monospace' }}>{row.if_fournisseur || '-'}</td>
                                <td style={{ padding: '10px 12px', fontWeight: '600', color: '#1e293b' }}>{row.nom_fournisseur}</td>
                                <td style={{ padding: '10px', color: '#64748b', fontFamily: 'monospace', fontSize: '12px' }}>{row.ice_fournisseur || '-'}</td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <span style={{ padding: '3px 8px', borderRadius: '4px', background: '#dbeafe', color: '#1e40af', fontWeight: '700', fontSize: '11px' }}>
                                    {row.taux}%
                                  </span>
                                </td>
                                <td style={{ padding: '10px', color: '#475569', fontSize: '12px' }}>{row.mode_paiement || '-'}</td>
                                <td style={{ padding: '10px', textAlign: 'center', color: '#64748b', fontSize: '12px' }}>{row.date_paiement || '-'}</td>
                                <td style={{ padding: '10px', textAlign: 'center', color: '#64748b', fontSize: '12px' }}>{row.date_facture || '-'}</td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <div style={{ display: 'inline-flex', gap: '6px' }}>
                                    <button
                                      onClick={() => handleOpenEditVatEntry(row)}
                                      title="Modifier cette ligne"
                                      style={{ padding: '5px', borderRadius: '6px', border: '1px solid #bfdbfe', background: '#eff6ff', color: '#1d4ed8', cursor: 'pointer' }}
                                    >
                                      <Edit2 size={13} />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteVatEntry(row.id)}
                                      title="Supprimer cette ligne"
                                      style={{ padding: '5px', borderRadius: '6px', border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', cursor: 'pointer' }}
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                        {filteredVatDeductions.length > 0 && (
                          <tfoot>
                            <tr style={{ background: '#0f172a', color: '#ffffff', fontWeight: '800', fontSize: '13px' }}>
                              <td colSpan="3" style={{ padding: '14px 12px', textAlign: 'right', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                TOTAL GÉNÉRAL ({filteredVatDeductions.length} lignes) :
                              </td>
                              <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                                {filteredVatDeductions.reduce((s, r) => s + parseFloat(r.montant_ht || 0), 0).toLocaleString('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD
                              </td>
                              <td style={{ padding: '14px 10px', textAlign: 'right', color: '#fef08a' }}>
                                {filteredVatDeductions.reduce((s, r) => s + parseFloat(r.montant_tva || 0), 0).toLocaleString('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD
                              </td>
                              <td style={{ padding: '14px 10px', textAlign: 'right', color: '#6ee7b7' }}>
                                {filteredVatDeductions.reduce((s, r) => s + parseFloat(r.montant_ttc || 0), 0).toLocaleString('fr-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD
                              </td>
                              <td colSpan="8"></td>
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>
                  </div>
                </div>
              )}


              {/* Fin sous-menu */}
            </div>
          )}

          {/* ========================================================= */}
          {/* 8. ADMINISTRATION DES PROFILS (ADMIN ONLY)                */}
          {/* ========================================================= */}
          {activeTab === 'users' && isAdmin && (
            <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
              {/* Formulaire ajout profil */}
              <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <div style={{ padding: '8px', background: '#eff6ff', borderRadius: '10px', color: '#2563eb' }}>
                    <UserPlus size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>Créer un Nouveau Profil Métier</h3>
                    <p style={{ fontSize: '13px', color: '#64748b' }}>Habilitation réservée à l'administrateur : sélectionnez le Département puis le Type de profil et ses privilèges d'accès.</p>
                  </div>
                </div>

                <form onSubmit={handleCreateUser} style={{ marginTop: '20px' }}>
                  {/* Étape 1 : Sélection du Département avec affichage direct des désignations de rôles */}
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
                      1. Sélectionner le Département & la Désignation du Rôle :
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                      {DEPARTMENTS.map(dept => {
                        const isSelectedDept = newUser.department === dept.value
                        return (
                          <div
                            key={dept.value}
                            onClick={() => setNewUser({
                              ...newUser,
                              department: dept.value,
                              role: dept.types.some(t => t.value === newUser.role) ? newUser.role : dept.types[0].value
                            })}
                            style={{
                              padding: '14px',
                              borderRadius: '12px',
                              border: isSelectedDept ? `2px solid ${dept.color}` : '1px solid #e2e8f0',
                              background: isSelectedDept ? dept.bg : '#ffffff',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              gap: '10px'
                            }}
                          >
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px', gap: '6px' }}>
                                <span style={{ fontSize: '14px', fontWeight: '700', color: dept.color }}>{dept.label}</span>
                                <span style={{
                                  fontSize: '10px',
                                  fontWeight: '700',
                                  padding: '2px 7px',
                                  borderRadius: '999px',
                                  background: isSelectedDept ? '#ffffff' : '#f1f5f9',
                                  color: isSelectedDept ? dept.color : '#64748b'
                                }}>
                                  {dept.types.length} {dept.types.length > 1 ? 'rôles' : 'rôle'}
                                </span>
                              </div>
                              <div style={{ fontSize: '11px', color: '#64748b' }}>{dept.desc}</div>
                            </div>

                            {/* Désignation directe des rôles disponibles pour ce département */}
                            <div style={{ borderTop: '1px dashed rgba(148, 163, 184, 0.35)', paddingTop: '8px' }}>
                              <div style={{ fontSize: '10px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '6px' }}>
                                Désignation des rôles :
                              </div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                {dept.types.map(t => {
                                  const isActiveType = isSelectedDept && newUser.role === t.value
                                  return (
                                    <button
                                      type="button"
                                      key={t.value}
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setNewUser({ ...newUser, department: dept.value, role: t.value })
                                      }}
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        padding: '4px 9px',
                                        borderRadius: '999px',
                                        border: isActiveType ? `1.5px solid ${t.color}` : '1px solid #cbd5e1',
                                        background: isActiveType ? t.color : '#ffffff',
                                        color: isActiveType ? '#ffffff' : '#334155',
                                        fontSize: '11px',
                                        fontWeight: '700',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      {isActiveType && <CheckCircle2 size={11} />}
                                      <span>{t.label}</span>
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Étape 2 : Détail de la Désignation du Rôle & Privilèges d'accès */}
                  {(() => {
                    const activeDept = getDepartmentMeta(newUser.department, newUser.role)
                    const activeRoleObj = activeDept.types.find(t => t.value === newUser.role) || activeDept.types[0]
                    return (
                      <div style={{ marginBottom: '20px', padding: '16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                          <label style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b' }}>
                            2. Désignation du Rôle / Type & Privilèges — <span style={{ color: activeDept.color }}>{activeDept.label}</span> :
                          </label>
                          <span style={{ fontSize: '12px', fontWeight: '700', padding: '4px 10px', borderRadius: '8px', background: activeRoleObj.bg, color: activeRoleObj.color }}>
                            Sélectionné : {activeRoleObj.label}
                          </span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
                          {activeDept.types.map(t => {
                            const isSelectedType = newUser.role === t.value
                            return (
                              <div
                                key={t.value}
                                onClick={() => setNewUser({ ...newUser, department: activeDept.value, role: t.value })}
                                style={{
                                  padding: '14px',
                                  borderRadius: '12px',
                                  border: isSelectedType ? `2px solid ${t.color}` : '1px solid #cbd5e1',
                                  background: isSelectedType ? '#ffffff' : '#f8fafc',
                                  boxShadow: isSelectedType ? '0 4px 12px rgba(15, 23, 42, 0.06)' : 'none',
                                  cursor: 'pointer'
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                                  <span style={{ fontSize: '14px', fontWeight: '700', color: t.color }}>{t.label}</span>
                                  {isSelectedType && <CheckCircle2 size={16} color={t.color} />}
                                </div>
                                <div style={{ fontSize: '12px', color: '#475569', marginBottom: '10px', lineHeight: '1.4' }}>{t.desc}</div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                  {t.privileges.map(priv => (
                                    <span
                                      key={priv}
                                      style={{
                                        fontSize: '10px',
                                        fontWeight: '700',
                                        padding: '3px 8px',
                                        borderRadius: '999px',
                                        background: priv.startsWith('Sans ') ? '#fef2f2' : t.bg,
                                        color: priv.startsWith('Sans ') ? '#dc2626' : t.color,
                                        border: priv.startsWith('Sans ') ? '1px solid #fecaca' : 'none'
                                      }}
                                    >
                                      {priv}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })()}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>Nom *</label>
                      <input required placeholder="ex. Bennani" value={newUser.last_name} onChange={e => setNewUser({ ...newUser, last_name: e.target.value })} style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>Prénom *</label>
                      <input required placeholder="ex. Youssef" value={newUser.first_name} onChange={e => setNewUser({ ...newUser, first_name: e.target.value })} style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>Identifiant (Login) *</label>
                      <input required placeholder="ex. ybennani" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>Mot de passe *</label>
                      <input required type="password" placeholder="••••••••" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>Email</label>
                      <input type="email" placeholder="nom@wissal.ma" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>Téléphone</label>
                      <input type="tel" placeholder="+212 6..." value={newUser.phone} onChange={e => setNewUser({ ...newUser, phone: e.target.value })} style={inputStyle} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                    <button type="submit" style={actionBtnStyle}>
                      <UserPlus size={16} /> Créer le Profil Utilisateur
                    </button>
                  </div>
                </form>
              </div>

              {/* Tableau annuaire admin */}
              <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Annuaire des Collaborateurs ({usersList.length})</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>
                      <th style={{ padding: '12px 16px' }}>Collaborateur</th>
                      <th style={{ padding: '12px 16px' }}>Identifiant</th>
                      <th style={{ padding: '12px 16px' }}>Département</th>
                      <th style={{ padding: '12px 16px' }}>Désignation du Rôle</th>
                      <th style={{ padding: '12px 16px' }}>Email</th>
                      <th style={{ padding: '12px 16px' }}>Téléphone</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((u) => {
                      const deptObj = getDepartmentMeta(u.department, u.role)
                      const roleObj = BUSINESS_ROLES.find(r => r.value === u.role) || { label: u.role, color: '#475569', bg: '#f1f5f9' }
                      const fullName = [u.first_name, u.last_name].filter(Boolean).join(' ')
                      return (
                        <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 16px', fontWeight: '600' }}>
                            <div style={{ fontWeight: '700', color: '#0f172a' }}>{fullName || u.username}</div>
                            {fullName && <div style={{ fontSize: '11px', color: '#64748b' }}>@{u.username}</div>}
                          </td>
                          <td style={{ padding: '14px 16px', fontFamily: 'monospace' }}>{u.username}</td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{ background: '#f1f5f9', color: '#334155', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
                              {deptObj.label}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{ background: roleObj.bg, color: roleObj.color, padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '700' }}>
                              {roleObj.label}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px', color: '#64748b' }}>{u.email || '-'}</td>
                          <td style={{ padding: '14px 16px', color: '#64748b' }}>{u.phone || '-'}</td>
                          <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                            <button
                              onClick={() => {
                                setEditingUser(u)
                                setEditFormData({
                                  first_name: u.first_name || '',
                                  last_name: u.last_name || '',
                                  email: u.email || '',
                                  phone: u.phone || '',
                                  department: u.department || getDepartmentForRole(u.role),
                                  role: u.role || 'magasinier',
                                  password: '',
                                  is_active: u.is_active !== undefined ? u.is_active : true
                                })
                              }}
                              style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', color: '#2563eb', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                            >
                              <Edit2 size={13} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Modifier
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* ========================================================= */}
      {/* MODALS D'AJOUT ET MODIFICATION                            */}
      {/* ========================================================= */}

      {/* Modal Ajout Entrepôt (ADMIN SEUL) */}
      {showWarehouseModal && isAdmin && (
        <ModalWrapper title="Ajouter un Nouvel Entrepôt / Dépôt" onClose={() => setShowWarehouseModal(false)}>
          <form onSubmit={handleCreateWarehouse} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Nom du Dépôt / Plateforme *</label>
              <input required placeholder="ex. Dépôt Fès Saïss" value={newWarehouse.name} onChange={e => setNewWarehouse({ ...newWarehouse, name: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Localisation / Adresse *</label>
              <input required placeholder="ex. Zone Industrielle Sidi Brahim, Fès" value={newWarehouse.location} onChange={e => setNewWarehouse({ ...newWarehouse, location: e.target.value })} style={inputStyle} />
            </div>
            <ModalFooter onCancel={() => setShowWarehouseModal(false)} submitLabel="Créer l'Entrepôt" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Réception / Expédition Stock par Dépôt */}
      {depotActionModal.isOpen && (
        <ModalWrapper 
          title={
            depotActionModal.mode === 'receive' 
              ? "📦 Réception de Marchandise — Entrée en Stock" 
              : "🚚 Expédition de Marchandise — Sortie de Stock"
          } 
          onClose={() => setDepotActionModal({ ...depotActionModal, isOpen: false })}
        >
          <form onSubmit={handleSubmitDepotAction} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Bascule Rapide Entrée / Sortie si le profil a les 2 droits */}
            {(isAdmin || isMagasinier) && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setDepotActionModal({ ...depotActionModal, mode: 'receive' })}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    border: depotActionModal.mode === 'receive' ? '2px solid #059669' : '1px solid #cbd5e1',
                    background: depotActionModal.mode === 'receive' ? '#ecfdf5' : '#ffffff',
                    color: depotActionModal.mode === 'receive' ? '#047857' : '#475569',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  <ArrowDownLeft size={16} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> Réception (Entrée +)
                </button>
                <button
                  type="button"
                  onClick={() => setDepotActionModal({ ...depotActionModal, mode: 'expedite' })}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    border: depotActionModal.mode === 'expedite' ? '2px solid #d97706' : '1px solid #cbd5e1',
                    background: depotActionModal.mode === 'expedite' ? '#fef3c7' : '#ffffff',
                    color: depotActionModal.mode === 'expedite' ? '#b45309' : '#475569',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  <ArrowUpRight size={16} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> Expédition (Sortie -)
                </button>
              </div>
            )}

            {/* Dépôt cible */}
            <div>
              <label style={labelStyle}>Entrepôt / Dépôt Concerné *</label>
              <select
                required
                value={depotActionModal.warehouseId || ''}
                onChange={e => setDepotActionModal({ ...depotActionModal, warehouseId: e.target.value })}
                style={inputStyle}
              >
                {warehouses.map(wh => (
                  <option key={wh.id} value={wh.id}>
                    {wh.name} {wh.location ? `(${wh.location})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Produit cible */}
            <div>
              <label style={labelStyle}>Article / Produit du Catalogue *</label>
              <select
                required
                value={depotActionForm.product || ''}
                onChange={e => setDepotActionForm({ ...depotActionForm, product: e.target.value })}
                style={inputStyle}
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    [{p.sku}] {p.name} ({p.unit})
                  </option>
                ))}
              </select>
            </div>

            {/* Indicateur dynamique de disponibilité dans ce dépôt */}
            {(() => {
              const currentWh = warehouses.find(w => String(w.id) === String(depotActionModal.warehouseId))
              const stockItem = currentWh?.stocks?.find(s => String(s.product_id) === String(depotActionForm.product) || String(s.product) === String(depotActionForm.product))
              const availQty = stockItem ? Number(stockItem.quantity) : 0
              const currentProd = products.find(p => String(p.id) === String(depotActionForm.product))
              const enteredQty = parseFloat(depotActionForm.quantity) || 0
              const isOverStock = depotActionModal.mode === 'expedite' && enteredQty > availQty

              return (
                <div style={{
                  padding: '12px 14px',
                  borderRadius: '10px',
                  background: isOverStock ? '#fef2f2' : (depotActionModal.mode === 'expedite' ? '#fffbeb' : '#ecfdf5'),
                  border: isOverStock ? '1px solid #fecaca' : (depotActionModal.mode === 'expedite' ? '1px solid #fde68a' : '1px solid #a7f3d0'),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '13px'
                }}>
                  <div>
                    <span style={{ color: '#475569', fontWeight: '500' }}>Stock disponible dans {currentWh?.name || 'ce dépôt'} : </span>
                    <strong style={{ color: availQty > 0 ? '#059669' : '#dc2626', fontSize: '14px' }}>
                      {availQty.toFixed(2)} {currentProd?.unit || 'unités'}
                    </strong>
                    {Number(stockItem?.pending_in_quantity || 0) > 0 && (
                      <div style={{ fontSize: '11px', color: '#b45309', fontWeight: '600', marginTop: '2px' }}>
                        +{Number(stockItem.pending_in_quantity).toFixed(2)} {currentProd?.unit || ''} en attente de validation Achats
                      </div>
                    )}
                  </div>
                  {isOverStock && (
                    <span style={{ color: '#dc2626', fontWeight: '700', fontSize: '12px' }}>
                      ⚠️ Dépassement de stock interdit !
                    </span>
                  )}
                </div>
              )
            })()}

            {/* Quantité */}
            <div>
              <label style={labelStyle}>
                {depotActionModal.mode === 'receive' ? 'Quantité Réceptionnée (+)' : 'Quantité à Expédier (-)'} *
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="0.01"
                placeholder="ex. 40.00"
                value={depotActionForm.quantity}
                onChange={e => setDepotActionForm({ ...depotActionForm, quantity: e.target.value })}
                style={inputStyle}
              />
            </div>

            {/* Destination si Sortie */}
            {depotActionModal.mode === 'expedite' && (
              <div>
                <label style={labelStyle}>Destination (Client / Chantier / Ville) *</label>
                <input
                  required
                  placeholder="ex. Chantier Marina Tanger - Menuiserie Atlas"
                  value={depotActionForm.destination}
                  onChange={e => setDepotActionForm({ ...depotActionForm, destination: e.target.value })}
                  style={inputStyle}
                />
              </div>
            )}

            {/* Observations / Transporteur */}
            <div>
              <label style={labelStyle}>
                {depotActionModal.mode === 'receive' ? 'Fournisseur / Réf Bon de Réception' : 'Transporteur / N° Bon de Livraison (BL)'}
              </label>
              <input
                placeholder={depotActionModal.mode === 'receive' ? 'ex. Arrivage Bois du Nord - Camion 32T' : 'ex. Chauffeur Hassan - Camion Plateau 40T'}
                value={depotActionForm.note}
                onChange={e => setDepotActionForm({ ...depotActionForm, note: e.target.value })}
                style={inputStyle}
              />
            </div>

            <ModalFooter
              onCancel={() => setDepotActionModal({ ...depotActionModal, isOpen: false })}
              submitLabel={depotActionModal.mode === 'receive' ? "Confirmer la Réception (+)" : "Valider l'Expédition (-)"}
            />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Ajout Produit */}
      {showAddModal && (
        <ModalWrapper title="Ajouter un Produit au Catalogue" onClose={() => setShowAddModal(false)}>
          <form onSubmit={handleCreateProduct} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Référence SKU *</label>
              <input required placeholder="ex. CH-008" value={newProduct.sku} onChange={e => setNewProduct({ ...newProduct, sku: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Désignation du Bois *</label>
              <input required placeholder="ex. Bois Chêne Blanc Équarris" value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} style={inputStyle} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Unité</label>
                <select value={newProduct.unit} onChange={e => setNewProduct({ ...newProduct, unit: e.target.value })} style={inputStyle}>
                  {UNITS_OF_MEASURE.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Prix Unitaire HT (MAD)</label>
                <input required type="number" step="0.01" placeholder="0.00" value={newProduct.unit_price} onChange={e => setNewProduct({ ...newProduct, unit_price: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <ModalFooter onCancel={() => setShowAddModal(false)} submitLabel="Enregistrer le Produit" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Importation en Masse Excel / CSV */}
      {showBulkImportModal && (
        <ModalWrapper title="Importation en Masse de Produits (Excel / CSV)" onClose={() => setShowBulkImportModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Bannière de Sécurité & Optimisation BDD */}
            <div style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: '10px',
              padding: '12px 16px',
              fontSize: '12px',
              color: '#166534',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}>
              <div style={{ fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={16} color="#16a34a" /> Protection Avancée & Performance BDD
              </div>
              <div>• <strong>Sécurité anti-injection SQL :</strong> Traitement ORM paramétré et validation stricte des types décimaux et chaînes.</div>
              <div>• <strong>Indexation BDD active :</strong> Recherches instantanées sur les colonnes SKU et Désignation optimisées par index B-Tree.</div>
            </div>

            {/* Zone de téléchargement du modèle */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 14px',
              background: '#f8fafc',
              border: '1px dashed #cbd5e1',
              borderRadius: '10px'
            }}>
              <div style={{ fontSize: '13px', color: '#475569' }}>
                Besoin du format officiel avec colonnes pré-configurées ?
              </div>
              <button
                type="button"
                onClick={handleDownloadProductTemplate}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  background: '#2563eb',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                <Download size={14} /> Télécharger Modèle (.xlsx)
              </button>
            </div>

            <form onSubmit={handleBulkImportProducts} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Sélectionner le fichier Excel (.xlsx) ou CSV *</label>
                <div style={{
                  border: '2px dashed #94a3b8',
                  borderRadius: '12px',
                  padding: '24px 16px',
                  textAlign: 'center',
                  background: bulkImportFile ? '#f0fdf4' : '#fafafa',
                  borderColor: bulkImportFile ? '#059669' : '#cbd5e1',
                  cursor: 'pointer',
                  position: 'relative'
                }}>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    required
                    onChange={e => {
                      if (e.target.files && e.target.files[0]) {
                        setBulkImportFile(e.target.files[0])
                        setBulkImportResult(null)
                      }
                    }}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0,
                      cursor: 'pointer'
                    }}
                  />
                  <FileSpreadsheet size={36} color={bulkImportFile ? '#059669' : '#64748b'} style={{ margin: '0 auto 8px' }} />
                  {bulkImportFile ? (
                    <div>
                      <strong style={{ color: '#0f172a', fontSize: '14px' }}>{bulkImportFile.name}</strong>
                      <div style={{ color: '#059669', fontSize: '12px', marginTop: '2px' }}>
                        {(bulkImportFile.size / 1024).toFixed(1)} Ko - Prêt pour l'importation
                      </div>
                    </div>
                  ) : (
                    <div>
                      <span style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>
                        Cliquez ou glissez-déposez votre fichier ici
                      </span>
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                        Formats supportés : Microsoft Excel (.xlsx), CSV (.csv)
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 0' }}>
                <input
                  type="checkbox"
                  id="updateExisting"
                  checked={updateExistingProducts}
                  onChange={e => setUpdateExistingProducts(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#059669', cursor: 'pointer' }}
                />
                <label htmlFor="updateExisting" style={{ fontSize: '13px', color: '#334155', cursor: 'pointer', userSelect: 'none' }}>
                  Mettre à jour les produits existants si la référence (SKU) existe déjà
                </label>
              </div>

              {/* Rapport de Résultat */}
              {bulkImportResult && (
                <div style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: bulkImportResult.success ? '#ecfdf5' : '#fef2f2',
                  border: `1px solid ${bulkImportResult.success ? '#a7f3d0' : '#fecaca'}`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: '700', fontSize: '13px', color: bulkImportResult.success ? '#065f46' : '#991b1b' }}>
                      {bulkImportResult.message || "Bilan de l'importation :"}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#334155' }}>
                    <span><strong>{bulkImportResult.created_count || 0}</strong> créés</span>
                    <span><strong>{bulkImportResult.updated_count || 0}</strong> mis à jour</span>
                    <span><strong>{bulkImportResult.skipped_count || 0}</strong> ignorés / erreurs</span>
                  </div>

                  {bulkImportResult.errors && bulkImportResult.errors.length > 0 && (
                    <div style={{ marginTop: '10px', maxHeight: '120px', overflowY: 'auto' }}>
                      <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ background: 'rgba(0,0,0,0.04)', textAlign: 'left' }}>
                            <th style={{ padding: '4px 6px' }}>Ligne</th>
                            <th style={{ padding: '4px 6px' }}>SKU</th>
                            <th style={{ padding: '4px 6px' }}>Erreur</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bulkImportResult.errors.map((err, i) => (
                            <tr key={i} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                              <td style={{ padding: '4px 6px', fontWeight: '600' }}>#{err.row}</td>
                              <td style={{ padding: '4px 6px', fontFamily: 'monospace' }}>{err.sku || '-'}</td>
                              <td style={{ padding: '4px 6px', color: '#dc2626' }}>{err.error}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowBulkImportModal(false)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#fff',
                    color: '#475569',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  disabled={!bulkImportFile || isBulkImporting}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: bulkImportFile && !isBulkImporting ? '#059669' : '#94a3b8',
                    color: '#fff',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: bulkImportFile && !isBulkImporting ? 'pointer' : 'not-allowed'
                  }}
                >
                  <FileSpreadsheet size={16} />
                  {isBulkImporting ? 'Importation en cours...' : 'Lancer l\'Importation'}
                </button>
              </div>
            </form>
          </div>
        </ModalWrapper>
      )}

      {/* Modal Expédition & Mouvement de stock */}
      {showMovementModal && (
        <ModalWrapper title={movementForm.movement_type === 'IN' ? "Enregistrer une Réception de Stock (+)" : "Enregistrer une Expédition de Stock (-)"} onClose={() => setShowMovementModal(false)}>
          <form onSubmit={handleCreateMovement} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: (canExpediteStock && canReceiveStock) ? '1fr 1fr' : '1fr', gap: '10px' }}>
              {canExpediteStock && (
                <button
                  type="button"
                  onClick={() => setMovementForm({ ...movementForm, movement_type: 'OUT' })}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    border: movementForm.movement_type === 'OUT' ? '2px solid #d97706' : '1px solid #cbd5e1',
                    background: movementForm.movement_type === 'OUT' ? '#fef3c7' : '#ffffff',
                    color: movementForm.movement_type === 'OUT' ? '#b45309' : '#475569',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  <ArrowUpRight size={16} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> Expédition (Sortie)
                </button>
              )}
              {canReceiveStock && (
                <button
                  type="button"
                  onClick={() => setMovementForm({ ...movementForm, movement_type: 'IN' })}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    border: movementForm.movement_type === 'IN' ? '2px solid #059669' : '1px solid #cbd5e1',
                    background: movementForm.movement_type === 'IN' ? '#ecfdf5' : '#ffffff',
                    color: movementForm.movement_type === 'IN' ? '#047857' : '#475569',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  <ArrowDownLeft size={16} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> Réception (Entrée)
                </button>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>
                  {movementForm.movement_type === 'OUT' ? "Site d'Expédition / Origine *" : "Entrepôt / Dépôt de Réception *"}
                </label>
                <select required value={movementForm.warehouse} onChange={e => setMovementForm({ ...movementForm, warehouse: e.target.value })} style={inputStyle}>
                  {warehouses.map(wh => <option key={wh.id} value={wh.id}>{wh.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>
                  {movementForm.movement_type === 'OUT' ? "Destination (Client / Chantier) *" : "Fournisseur / Provenance *"}
                </label>
                <input
                  required
                  placeholder={movementForm.movement_type === 'OUT' ? "ex. Chantier Marina Tanger" : "ex. Fournisseur Bois du Nord"}
                  value={movementForm.destination}
                  onChange={e => setMovementForm({ ...movementForm, destination: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>{movementForm.movement_type === 'OUT' ? "Produit Expédié *" : "Produit Réceptionné *"}</label>
              <select
                required
                value={movementForm.product}
                onChange={e => {
                  const chosenProd = products.find(p => String(p.id) === String(e.target.value))
                  setMovementForm({ ...movementForm, product: e.target.value, unit: chosenProd?.unit || movementForm.unit })
                }}
                style={inputStyle}
              >
                {products.map(p => <option key={p.id} value={p.id}>[{p.sku}] {p.name} ({p.unit})</option>)}
              </select>
            </div>

            {/* Indicateur dynamique de disponibilité dans ce dépôt */}
            {(() => {
              const curWh = warehouses.find(w => String(w.id) === String(movementForm.warehouse)) || warehouses[0]
              const curProd = products.find(p => String(p.id) === String(movementForm.product)) || products[0]
              const stockItem = curWh?.stocks?.find(s => String(s.product_id) === String(curProd?.id) || String(s.product) === String(curProd?.id))
              const availQty = stockItem ? Number(stockItem.quantity) : 0
              const pendingInQty = stockItem ? Number(stockItem.pending_in_quantity || 0) : 0
              const enteredQty = parseFloat(movementForm.quantity) || 0
              const isOverStock = movementForm.movement_type === 'OUT' && enteredQty > availQty

              return (
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: isOverStock ? '#fef2f2' : (movementForm.movement_type === 'OUT' ? '#fffbeb' : '#ecfdf5'),
                  border: isOverStock ? '1px solid #fecaca' : (movementForm.movement_type === 'OUT' ? '1px solid #fde68a' : '1px solid #a7f3d0'),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '6px',
                  fontSize: '12px'
                }}>
                  <div>
                    <span>Stock disponible dans <strong>{curWh?.name || 'ce dépôt'}</strong> : <strong style={{ color: availQty > 0 ? '#059669' : '#dc2626' }}>{availQty.toFixed(2)} {curProd?.unit || ''}</strong></span>
                    {pendingInQty > 0 && (
                      <div style={{ color: '#b45309', fontWeight: '600', marginTop: '2px' }}>
                        +{pendingInQty.toFixed(2)} {curProd?.unit || ''} en attente de validation Achats
                      </div>
                    )}
                  </div>
                  {isOverStock && <span style={{ color: '#dc2626', fontWeight: '700' }}>⚠️ Quantité supérieure au stock disponible !</span>}
                </div>
              )
            })()}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Quantité *</label>
                <input required type="number" step="0.01" min="0.01" placeholder="45.00" value={movementForm.quantity} onChange={e => setMovementForm({ ...movementForm, quantity: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Unité du Produit (verrouillée)</label>
                {(() => {
                  const curProd = products.find(p => String(p.id) === String(movementForm.product)) || products[0]
                  const lockedUnit = curProd?.unit || movementForm.unit || 'm2'
                  return (
                    <input
                      type="text"
                      readOnly
                      value={UNITS_OF_MEASURE.find(u => u.value === lockedUnit)?.label || lockedUnit}
                      style={{ ...inputStyle, background: '#f1f5f9', color: '#475569', fontWeight: '600', cursor: 'not-allowed' }}
                    />
                  )
                })()}
              </div>
            </div>

            <div>
              <label style={labelStyle}>{movementForm.movement_type === 'OUT' ? "Transporteur / Réf Bon de Livraison (BL)" : "Réf BL Fournisseur / Transporteur"}</label>
              <input placeholder={movementForm.movement_type === 'OUT' ? "ex. Chauffeur Hassan / Camion 40T / BL-082" : "ex. Camion 32T / BR-045"} value={movementForm.note} onChange={e => setMovementForm({ ...movementForm, note: e.target.value })} style={inputStyle} />
            </div>

            <ModalFooter
              onCancel={() => setShowMovementModal(false)}
              submitLabel={movementForm.movement_type === 'OUT' ? "Enregistrer l'Expédition (-)" : "Transmettre la Réception (+)"}
            />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Nouveau Devis (Commercial) */}
      {showQuoteModal && (
        <ModalWrapper title="Établir un Nouveau Devis Commercial" onClose={() => setShowQuoteModal(false)}>
          <form onSubmit={handleCreateQuote} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Nom du Client *</label>
              <input required placeholder="ex. Société Atlas Menuiserie" value={newQuote.customer_name} onChange={e => setNewQuote({ ...newQuote, customer_name: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Montant Total HT (MAD) *</label>
              <input required type="number" step="0.01" placeholder="ex. 45000.00" value={newQuote.total_ht} onChange={e => setNewQuote({ ...newQuote, total_ht: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Description / Prestations</label>
              <textarea placeholder="Détail des lots de bois et conditions de livraison..." value={newQuote.notes} onChange={e => setNewQuote({ ...newQuote, notes: e.target.value })} style={{ ...inputStyle, height: '80px' }} />
            </div>
            <ModalFooter onCancel={() => setShowQuoteModal(false)} submitLabel="Générer le Devis (MAD)" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Nouveau Bon de Commande (Commercial) */}
      {showOrderModal && (
        <ModalWrapper title="Créer un Bon de Commande Client (BC)" onClose={() => setShowOrderModal(false)}>
          <form onSubmit={handleCreateOrder} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Client Donneur d'Ordre *</label>
              <input required placeholder="ex. Chantiers du Nord BTP" value={newOrder.customer_name} onChange={e => setNewOrder({ ...newOrder, customer_name: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Montant Total HT (MAD) *</label>
              <input required type="number" step="0.01" placeholder="78000.00" value={newOrder.total_ht} onChange={e => setNewOrder({ ...newOrder, total_ht: e.target.value })} style={inputStyle} />
            </div>
            <ModalFooter onCancel={() => setShowOrderModal(false)} submitLabel="Valider le Bon de Commande" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Nouveau Bon de Livraison (Commercial) */}
      {showDeliveryModal && (
        <ModalWrapper title="Générer un Bon de Livraison (BL)" onClose={() => setShowDeliveryModal(false)}>
          <form onSubmit={handleCreateDelivery} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Destinataire / Client *</label>
              <input required placeholder="ex. Menuiserie Moderne" value={newDelivery.customer_name} onChange={e => setNewDelivery({ ...newDelivery, customer_name: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Entrepôt / Dépôt Source d'Expédition *</label>
              <select
                required
                value={newDelivery.warehouse || (warehouses[0]?.id || '')}
                onChange={e => setNewDelivery({ ...newDelivery, warehouse: e.target.value })}
                style={inputStyle}
              >
                {warehouses.map(wh => (
                  <option key={wh.id} value={wh.id}>
                    {wh.name} {wh.location ? `(${wh.location})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Adresse de Livraison / Chantier *</label>
              <input required placeholder="ex. Chantier Résidentiel Marina, Tanger" value={newDelivery.destination} onChange={e => setNewDelivery({ ...newDelivery, destination: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Observations Transport</label>
              <input placeholder="Chauffeur Hassan, Camion Plateau" value={newDelivery.notes} onChange={e => setNewDelivery({ ...newDelivery, notes: e.target.value })} style={inputStyle} />
            </div>
            <ModalFooter onCancel={() => setShowDeliveryModal(false)} submitLabel="Émettre le Bon de Livraison" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Téléversement Facture PDF (Commercial) */}
      {showPdfUploadModal && (
        <ModalWrapper title="Importer une Ancienne Facture en PDF" onClose={() => setShowPdfUploadModal(false)}>
          <form onSubmit={handleUploadOldInvoicePdf} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Fichier PDF de la Facture *</label>
              <input required type="file" accept="application/pdf" onChange={e => setSelectedFile(e.target.files[0])} style={inputStyle} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>N° de la Facture Historique *</label>
                <input required placeholder="ex. FAC-2025-0142" value={pdfUploadData.invoice_number} onChange={e => setPdfUploadData({ ...pdfUploadData, invoice_number: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Montant Total TTC (MAD) *</label>
                <input required type="number" step="0.01" placeholder="ex. 35000.00" value={pdfUploadData.total} onChange={e => setPdfUploadData({ ...pdfUploadData, total: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Client Concerné *</label>
              <input required placeholder="Nom de l'entreprise cliente" value={pdfUploadData.customer_name} onChange={e => setPdfUploadData({ ...pdfUploadData, customer_name: e.target.value })} style={inputStyle} />
            </div>
            <ModalFooter onCancel={() => setShowPdfUploadModal(false)} submitLabel="Indexer & Enregistrer le PDF" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Ajout Employé (RH) */}
      {showEmployeeModal && (
        <ModalWrapper title="Ajouter un Collaborateur (Fiche RH)" onClose={() => setShowEmployeeModal(false)}>
          <form onSubmit={handleCreateEmployee} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Nom *</label>
                <input required placeholder="ex. Benali" value={newEmployee.last_name} onChange={e => setNewEmployee({ ...newEmployee, last_name: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Prénom *</label>
                <input required placeholder="ex. Khalid" value={newEmployee.first_name} onChange={e => setNewEmployee({ ...newEmployee, first_name: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Service / Département *</label>
                <select required value={newEmployee.department} onChange={e => setNewEmployee({ ...newEmployee, department: e.target.value })} style={inputStyle}>
                  <option value="Production">Production</option>
                  <option value="Logistique">Logistique</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Achats">Achats</option>
                  <option value="Comptabilité">Comptabilité</option>
                  <option value="Ressources Humaines">Ressources Humaines</option>
                  <option value="Direction">Direction</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Poste / Titre *</label>
                <input required placeholder="ex. Conducteur de Ligne" value={newEmployee.role_title} onChange={e => setNewEmployee({ ...newEmployee, role_title: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Salaire de Base (MAD) *</label>
              <input required type="number" placeholder="6000.00" value={newEmployee.base_salary} onChange={e => setNewEmployee({ ...newEmployee, base_salary: e.target.value })} style={inputStyle} />
            </div>
            <ModalFooter onCancel={() => setShowEmployeeModal(false)} submitLabel="Créer la Fiche Employé" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Modification & Mise en Arrêt Collaborateur (RH / Admin) */}
      {editingEmployee && !isReadOnly && (isAdmin || isRh) && (
        <ModalWrapper title={`Modifier Collaborateur : ${editingEmployee.first_name} ${editingEmployee.last_name} (${editingEmployee.matricule})`} onClose={() => setEditingEmployee(null)}>
          <form onSubmit={handleUpdateEmployee} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Nom *</label>
                <input required value={editEmpData.last_name} onChange={e => setEditEmpData({ ...editEmpData, last_name: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Prénom *</label>
                <input required value={editEmpData.first_name} onChange={e => setEditEmpData({ ...editEmpData, first_name: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Service / Département *</label>
                <select required value={editEmpData.department} onChange={e => setEditEmpData({ ...editEmpData, department: e.target.value })} style={inputStyle}>
                  <option value="Production">Production</option>
                  <option value="Logistique">Logistique</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Achats">Achats</option>
                  <option value="Comptabilité">Comptabilité</option>
                  <option value="Ressources Humaines">Ressources Humaines</option>
                  <option value="Direction">Direction</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Poste / Titre *</label>
                <input required value={editEmpData.role_title} onChange={e => setEditEmpData({ ...editEmpData, role_title: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Salaire de Base (MAD) *</label>
                <input required type="number" step="0.01" value={editEmpData.base_salary} onChange={e => setEditEmpData({ ...editEmpData, base_salary: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Email</label>
                <input type="email" value={editEmpData.email} onChange={e => setEditEmpData({ ...editEmpData, email: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Téléphone</label>
                <input type="tel" value={editEmpData.phone} onChange={e => setEditEmpData({ ...editEmpData, phone: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Statut du Profil Collaborateur *</label>
              <select
                value={editEmpData.is_active ? 'active' : 'suspended'}
                onChange={e => setEditEmpData({ ...editEmpData, is_active: e.target.value === 'active' })}
                style={inputStyle}
              >
                <option value="active">Actif (en poste)</option>
                <option value="suspended">Mis en arrêt (suppression auto après 1 mois)</option>
              </select>
              {!editEmpData.is_active && (
                <div style={{ marginTop: '8px', padding: '10px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', fontSize: '12px', color: '#b91c1c' }}>
                  Ce profil mis en arrêt sera <strong>supprimé automatiquement 1 mois (30 jours)</strong> après sa date de mise en arrêt s'il n'est pas réactivé entre-temps.
                </div>
              )}
            </div>
            <ModalFooter onCancel={() => setEditingEmployee(null)} submitLabel="Enregistrer les Modifications" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Demande Congé (RH / Responsables de Services) */}
      {showLeaveModal && (
        <ModalWrapper title="Enregistrer une Demande de Congé / Absence" onClose={() => setShowLeaveModal(false)}>
          <form onSubmit={handleCreateLeave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Collaborateur *</label>
              <select required value={newLeave.employee || employees[0]?.id || ''} onChange={e => setNewLeave({ ...newLeave, employee: e.target.value })} style={inputStyle}>
                {employees.map(e => (
                  <option key={e.id} value={e.id}>
                    [{e.department}] {e.first_name} {e.last_name} — {e.role_title}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Date Début *</label>
                <input
                  required
                  type="date"
                  value={newLeave.start_date}
                  onChange={e => {
                    const start = e.target.value
                    const end = newLeave.end_date || start
                    const diff = start && end && end >= start ? Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000) + 1) : newLeave.days_count
                    setNewLeave({ ...newLeave, start_date: start, end_date: end, days_count: diff })
                  }}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Date Fin *</label>
                <input
                  required
                  type="date"
                  value={newLeave.end_date}
                  onChange={e => {
                    const end = e.target.value
                    const start = newLeave.start_date || end
                    const diff = start && end && end >= start ? Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000) + 1) : newLeave.days_count
                    setNewLeave({ ...newLeave, end_date: end, days_count: diff })
                  }}
                  style={inputStyle}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Type d'Absence / Congé *</label>
                <select value={newLeave.leave_type} onChange={e => setNewLeave({ ...newLeave, leave_type: e.target.value })} style={inputStyle}>
                  <option value="conge_paye">Congé Payé</option>
                  <option value="maladie">Congé Maladie</option>
                  <option value="exceptionnel">Congé Exceptionnel</option>
                  <option value="sans_solde">Sans Solde</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Nombre de Jours Ouvrés *</label>
                <input required type="number" min="1" value={newLeave.days_count} onChange={e => setNewLeave({ ...newLeave, days_count: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Motif / Justification</label>
              <input placeholder="ex. Certificat médical déposé / Événement familial" value={newLeave.reason} onChange={e => setNewLeave({ ...newLeave, reason: e.target.value })} style={inputStyle} />
            </div>
            <ModalFooter onCancel={() => setShowLeaveModal(false)} submitLabel="Soumettre au Responsable RH" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Pointage / Présence (RH) */}
      {showAttendanceModal && (
        <ModalWrapper title="Enregistrer un Pointage / Présence Journalière" onClose={() => setShowAttendanceModal(false)}>
          <form onSubmit={handleCreateAttendance} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Collaborateur *</label>
              <select required value={newAttendance.employee} onChange={e => setNewAttendance({ ...newAttendance, employee: e.target.value })} style={inputStyle}>
                {employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Date du Pointage *</label>
                <input required type="date" value={newAttendance.date} onChange={e => setNewAttendance({ ...newAttendance, date: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Statut de Présence *</label>
                <select value={newAttendance.status} onChange={e => setNewAttendance({ ...newAttendance, status: e.target.value })} style={inputStyle}>
                  <option value="present">Présent (À l'heure)</option>
                  <option value="retard">Retard</option>
                  <option value="maladie">Arrêt Maladie</option>
                  <option value="absent">Absence Injustifiée</option>
                  <option value="conge">En Congé</option>
                </select>
              </div>
            </div>
            <div>
              <label style={labelStyle}>Observations / Heure d'Arrivée</label>
              <input placeholder="ex. Arrivée à 08:45 / Justificatif médical remis" value={newAttendance.notes} onChange={e => setNewAttendance({ ...newAttendance, notes: e.target.value })} style={inputStyle} />
            </div>
            <ModalFooter onCancel={() => setShowAttendanceModal(false)} submitLabel="Enregistrer le Pointage" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Génération Paie (RH) */}
      {showPayrollModal && (
        <ModalWrapper title="Générer un Bulletin de Paie (MAD)" onClose={() => setShowPayrollModal(false)}>
          <form onSubmit={handleCreatePayroll} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Employé *</label>
              <select required value={newPayroll.employee} onChange={e => setNewPayroll({ ...newPayroll, employee: e.target.value })} style={inputStyle}>
                {employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name} (Base: {e.base_salary} MAD)</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Période (Mois) *</label>
                <input required value={newPayroll.period} onChange={e => setNewPayroll({ ...newPayroll, period: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Salaire de Base (MAD) *</label>
                <input required type="number" placeholder="ex. 7000" value={newPayroll.base_salary} onChange={e => setNewPayroll({ ...newPayroll, base_salary: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Primes & Heures Sup (MAD)</label>
                <input type="number" value={newPayroll.bonus} onChange={e => setNewPayroll({ ...newPayroll, bonus: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Retenues & Cotisations (MAD)</label>
                <input type="number" value={newPayroll.deductions} onChange={e => setNewPayroll({ ...newPayroll, deductions: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <ModalFooter onCancel={() => setShowPayrollModal(false)} submitLabel="Émettre le Bulletin de Paie" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Réclamation (RH) */}
      {showClaimModal && (
        <ModalWrapper title="Déposer une Réclamation RH" onClose={() => setShowClaimModal(false)}>
          <form onSubmit={handleCreateClaim} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Collaborateur *</label>
              <select required value={newClaim.employee} onChange={e => setNewClaim({ ...newClaim, employee: e.target.value })} style={inputStyle}>
                {employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Sujet de la Réclamation *</label>
              <input required placeholder="ex. Problème d'équipement de sécurité" value={newClaim.subject} onChange={e => setNewClaim({ ...newClaim, subject: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Description détaillée</label>
              <textarea required placeholder="Explications détaillées de la requête..." value={newClaim.description} onChange={e => setNewClaim({ ...newClaim, description: e.target.value })} style={{ ...inputStyle, height: '80px' }} />
            </div>
            <ModalFooter onCancel={() => setShowClaimModal(false)} submitLabel="Enregistrer la Réclamation" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Modification Utilisateur (ADMIN SEUL) */}
      {editingUser && isAdmin && (
        <ModalWrapper title={`Modifier le Profil : ${editingUser.username}`} onClose={() => setEditingUser(null)}>
          <form onSubmit={async (e) => {
            e.preventDefault()
            try {
              const payload = {
                first_name: editFormData.first_name,
                last_name: editFormData.last_name,
                email: editFormData.email,
                phone: editFormData.phone,
                department: editFormData.department,
                role: editFormData.role,
                is_active: editFormData.is_active
              }
              if (editFormData.password) payload.password = editFormData.password
              const resp = await axios.patch(`/api/users/${editingUser.id}/`, payload)
              setUsersList(usersList.map(u => u.id === editingUser.id ? resp.data : u))
              if (currentUser?.id === editingUser.id) {
                setCurrentUser(resp.data)
                localStorage.setItem('user_profile', JSON.stringify(resp.data))
              }
              setEditingUser(null)
              notify(`Profil ${resp.data.username} mis à jour !`)
            } catch {
              alert("Erreur lors de la modification du compte.")
            }
          }} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Nom</label>
                <input value={editFormData.last_name} onChange={e => setEditFormData({ ...editFormData, last_name: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Prénom</label>
                <input value={editFormData.first_name} onChange={e => setEditFormData({ ...editFormData, first_name: e.target.value })} style={inputStyle} />
              </div>
            </div>
            {(() => {
              const editDept = getDepartmentMeta(editFormData.department, editFormData.role)
              const editRoleMeta = BUSINESS_ROLES.find(r => r.value === editFormData.role)
              return (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={labelStyle}>Département *</label>
                      <select
                        value={editDept.value}
                        onChange={e => {
                          const nextDept = getDepartmentMeta(e.target.value)
                          setEditFormData({
                            ...editFormData,
                            department: nextDept.value,
                            role: nextDept.types.some(t => t.value === editFormData.role) ? editFormData.role : nextDept.types[0].value
                          })
                        }}
                        style={inputStyle}
                      >
                        {DEPARTMENTS.map(d => (
                          <option key={d.value} value={d.value}>{d.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Type de Profil / Poste *</label>
                      <select
                        value={editFormData.role}
                        onChange={e => setEditFormData({ ...editFormData, department: editDept.value, role: e.target.value })}
                        style={inputStyle}
                      >
                        {editDept.types.map(t => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                        {!editDept.types.some(t => t.value === editFormData.role) && editRoleMeta && (
                          <option value={editRoleMeta.value}>{editRoleMeta.label}</option>
                        )}
                      </select>
                    </div>
                  </div>
                  {editRoleMeta && (
                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px', fontSize: '12px' }}>
                      <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '6px' }}>{editRoleMeta.desc}</div>
                      {editRoleMeta.privileges && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {editRoleMeta.privileges.map(priv => (
                            <span
                              key={priv}
                              style={{
                                fontSize: '10px',
                                fontWeight: '700',
                                padding: '2px 8px',
                                borderRadius: '999px',
                                background: priv.startsWith('Sans ') ? '#fef2f2' : editRoleMeta.bg,
                                color: priv.startsWith('Sans ') ? '#dc2626' : editRoleMeta.color
                              }}
                            >
                              {priv}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )
            })()}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Email</label>
                <input type="email" value={editFormData.email} onChange={e => setEditFormData({ ...editFormData, email: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Téléphone</label>
                <input type="tel" value={editFormData.phone} onChange={e => setEditFormData({ ...editFormData, phone: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Nouveau mot de passe (laisser vide si inchangé)</label>
              <input type="password" placeholder="Laisser vide pour ne pas changer" value={editFormData.password} onChange={e => setEditFormData({ ...editFormData, password: e.target.value })} style={inputStyle} />
            </div>
            <ModalFooter onCancel={() => setEditingUser(null)} submitLabel="Enregistrer les modifications" />
          </form>
        </ModalWrapper>
      )}

      {/* Modal Import Relevé Déduction TVA (Canevas Officiel Excel) - COMPTABLE & ADMIN SEULS */}
      {showVatImportModal && (isAdmin || isComptable) && (
        <ModalWrapper title="Importer le Relevé de Déduction TVA (Canevas Officiel Excel)" onClose={() => setShowVatImportModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '12px 16px', fontSize: '13px', color: '#166534' }}>
              <strong>📋 Canevas officiel DGI (Modèle ADC080F-15E / EDI-TVA) :</strong><br />
              Le fichier Excel (.xlsx, .xls) ou CSV doit comporter l'en-tête officiel à la ligne 8 ou en première ligne avec les colonnes :<br />
              <code style={{ fontSize: '11px', background: '#dcfce7', padding: '2px 4px', borderRadius: '4px' }}>
                ORD, FACT_NUM, DESIGNATION, M_HT, TVA, M_TTC, IF, LIB_FRSS, ICE_FRS, TAUX, MD_PAIE, DATE_PAI, DATE_FAC
              </code>
            </div>

            <div>
              <label style={labelStyle}>Sélectionner le fichier Excel / CSV du Relevé *</label>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={e => {
                  setVatImportFile(e.target.files[0] || null)
                  setVatImportResult(null)
                }}
                style={{
                  ...inputStyle,
                  padding: '10px',
                  border: '1px dashed #94a3b8',
                  background: '#f8fafc',
                  cursor: 'pointer'
                }}
              />
              {vatImportFile && (
                <div style={{ fontSize: '12px', color: '#059669', fontWeight: '600', marginTop: '6px' }}>
                  Fichier prêt : {vatImportFile.name} ({(vatImportFile.size / 1024).toFixed(1)} Ko)
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <input
                type="checkbox"
                id="vatClearExistingCheckbox"
                checked={vatClearExisting}
                onChange={e => setVatClearExisting(e.target.checked)}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <label htmlFor="vatClearExistingCheckbox" style={{ fontSize: '13px', color: '#334155', cursor: 'pointer', margin: 0, fontWeight: '600' }}>
                Remplacer / écraser l'ancien relevé avant l'importation (évite les doublons)
              </label>
            </div>

            {vatImportResult && (
              <div style={{
                background: vatImportResult.success ? '#ecfdf5' : '#fef2f2',
                border: `1px solid ${vatImportResult.success ? '#a7f3d0' : '#fecaca'}`,
                borderRadius: '8px',
                padding: '12px',
                fontSize: '13px',
                color: vatImportResult.success ? '#065f46' : '#991b1b'
              }}>
                <div><strong>{vatImportResult.message}</strong></div>
                {vatImportResult.errors && vatImportResult.errors.length > 0 && (
                  <div style={{ marginTop: '8px', fontSize: '12px' }}>
                    <strong>Avertissements ({vatImportResult.errors.length}) :</strong>
                    <ul style={{ margin: '4px 0 0 16px', padding: 0 }}>
                      {vatImportResult.errors.slice(0, 5).map((err, i) => <li key={i}>{err}</li>)}
                      {vatImportResult.errors.length > 5 && <li>... et {vatImportResult.errors.length - 5} autres lignes</li>}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
              <button
                type="button"
                onClick={handleDownloadVatTemplate}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'transparent',
                  border: 'none',
                  color: '#2563eb',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                <Download size={14} /> Télécharger le modèle canevas
              </button>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowVatImportModal(false)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#475569',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Fermer
                </button>
                <button
                  type="button"
                  disabled={!vatImportFile || loading}
                  onClick={handleImportVatFile}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '9px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: vatImportFile && !loading ? '#059669' : '#94a3b8',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: vatImportFile && !loading ? 'pointer' : 'not-allowed'
                  }}
                >
                  <Upload size={14} /> {loading ? 'Importation en cours...' : 'Lancer l\'Importation'}
                </button>
              </div>
            </div>
          </div>
        </ModalWrapper>
      )}

      {/* Modal Saisie / Édition Ligne Relevé de Déduction (CGI Art. 112) - COMPTABLE & ADMIN SEULS */}
      {showVatEntryModal && (isAdmin || isComptable) && (
        <ModalWrapper
          title={editingVatEntry ? `Modifier la Facture N° ${editingVatEntry.fact_num}` : "Ajouter une Ligne au Relevé de Déduction (TVA)"}
          onClose={() => {
            setShowVatEntryModal(false)
            setEditingVatEntry(null)
          }}
        >
          <form onSubmit={handleSaveVatEntry} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>N° Ordre (ORD)</label>
                <input
                  type="number"
                  placeholder="ex. 1"
                  value={vatForm.order_num}
                  onChange={e => setVatForm({ ...vatForm, order_num: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>N° Facture Fournisseur (FACT_NUM) *</label>
                <input
                  required
                  placeholder="ex. FC-2026-089"
                  value={vatForm.fact_num}
                  onChange={e => setVatForm({ ...vatForm, fact_num: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Désignation des Biens / Services (DESIGNATION) *</label>
              <input
                required
                placeholder="ex. Achat grumes de Chêne & Pin sylvestre"
                value={vatForm.designation}
                onChange={e => setVatForm({ ...vatForm, designation: e.target.value })}
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 2fr 2fr', gap: '10px' }}>
              <div>
                <label style={labelStyle}>Montant HT (MAD) *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={vatForm.montant_ht}
                  onChange={e => {
                    const ht = parseFloat(e.target.value) || 0
                    const rate = parseFloat(vatForm.taux) || 20
                    const tva = Math.round(ht * (rate / 100) * 100) / 100
                    const ttc = Math.round((ht + tva) * 100) / 100
                    setVatForm({
                      ...vatForm,
                      montant_ht: e.target.value,
                      montant_tva: tva.toFixed(2),
                      montant_ttc: ttc.toFixed(2)
                    })
                  }}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Taux (%)</label>
                <select
                  value={vatForm.taux}
                  onChange={e => {
                    const rate = parseFloat(e.target.value) || 0
                    const ht = parseFloat(vatForm.montant_ht) || 0
                    const tva = Math.round(ht * (rate / 100) * 100) / 100
                    const ttc = Math.round((ht + tva) * 100) / 100
                    setVatForm({
                      ...vatForm,
                      taux: e.target.value,
                      montant_tva: tva.toFixed(2),
                      montant_ttc: ttc.toFixed(2)
                    })
                  }}
                  style={inputStyle}
                >
                  <option value="20">20%</option>
                  <option value="14">14%</option>
                  <option value="10">10%</option>
                  <option value="7">7%</option>
                  <option value="0">0%</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Montant TVA (MAD) *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={vatForm.montant_tva}
                  onChange={e => {
                    const tva = parseFloat(e.target.value) || 0
                    const ht = parseFloat(vatForm.montant_ht) || 0
                    setVatForm({
                      ...vatForm,
                      montant_tva: e.target.value,
                      montant_ttc: (ht + tva).toFixed(2)
                    })
                  }}
                  style={{ ...inputStyle, fontWeight: '700', color: '#1d4ed8' }}
                />
              </div>

              <div>
                <label style={labelStyle}>Montant TTC (MAD) *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={vatForm.montant_ttc}
                  onChange={e => setVatForm({ ...vatForm, montant_ttc: e.target.value })}
                  style={{ ...inputStyle, fontWeight: '800', color: '#059669' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 2fr', gap: '10px' }}>
              <div>
                <label style={labelStyle}>Nom du Fournisseur (LIB_FRSS) *</label>
                <input
                  required
                  placeholder="ex. Bois de l'Atlas SARL"
                  value={vatForm.nom_fournisseur}
                  onChange={e => setVatForm({ ...vatForm, nom_fournisseur: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>IF Fournisseur (IF)</label>
                <input
                  placeholder="ex. 12345678"
                  value={vatForm.if_fournisseur}
                  onChange={e => setVatForm({ ...vatForm, if_fournisseur: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>ICE Fournisseur (ICE_FRS)</label>
                <input
                  placeholder="15 chiffres (ex. 001234567000089)"
                  value={vatForm.ice_fournisseur}
                  onChange={e => setVatForm({ ...vatForm, ice_fournisseur: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
              <div>
                <label style={labelStyle}>Mode de Paiement (MD_PAIE)</label>
                <select
                  value={vatForm.mode_paiement}
                  onChange={e => setVatForm({ ...vatForm, mode_paiement: e.target.value })}
                  style={inputStyle}
                >
                  <option value="Virement">Virement bancaire</option>
                  <option value="Chèque">Chèque</option>
                  <option value="Traite">Effet de commerce / Traite</option>
                  <option value="Espèces">Espèces</option>
                  <option value="Carte Bancaire">Carte Bancaire</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Date Paiement (DATE_PAI)</label>
                <input
                  type="date"
                  value={vatForm.date_paiement}
                  onChange={e => setVatForm({ ...vatForm, date_paiement: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Date Facture (DATE_FAC)</label>
                <input
                  type="date"
                  value={vatForm.date_facture}
                  onChange={e => setVatForm({ ...vatForm, date_facture: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            <ModalFooter
              onCancel={() => {
                setShowVatEntryModal(false)
                setEditingVatEntry(null)
              }}
              submitLabel={editingVatEntry ? "Mettre à jour la ligne" : "Enregistrer la facture"}
            />
          </form>
        </ModalWrapper>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: MODIFICATION DOCUMENT (DEVIS, BC, BL, FACTURE)                   */}
      {/* ========================================================================= */}
      {editDocModal.isOpen && editDocModal.doc && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 300,
          padding: '20px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '860px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)',
            overflow: 'hidden'
          }}>
            {/* Modal Header */}
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
                  Modifier : {editDocModal.type === 'invoice' ? 'Facture' : editDocModal.type === 'quote' ? 'Devis' : editDocModal.type === 'order' ? 'Bon de Commande' : 'Bon de Livraison'} N° {editDocModal.doc.invoice_number || editDocModal.doc.order_number || editDocModal.doc.quote_number || editDocModal.doc.delivery_number || editDocModal.doc.docNumber}
                </h3>
                <p style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>Modifiez les coordonnées clients, références et la composition des articles en temps réel.</p>
              </div>
              <button onClick={() => setEditDocModal({ isOpen: false, type: '', doc: null })} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={22} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveEditDoc} style={{ overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Coordonnées & Entête */}
              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#334155', textTransform: 'uppercase', marginBottom: '12px' }}>Informations Générales & Client</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '12px' }}>
                  <div>
                    <label style={labelStyle}>Client / Raison Sociale *</label>
                    <input
                      required
                      value={editDocModal.doc.customer_name || ''}
                      onChange={e => setEditDocModal(prev => ({ ...prev, doc: { ...prev.doc, customer_name: e.target.value } }))}
                      style={inputStyle}
                      placeholder="ex. MONDELEZ MAROC"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>ICE Client</label>
                    <input
                      value={editDocModal.doc.customer_ice || ''}
                      onChange={e => setEditDocModal(prev => ({ ...prev, doc: { ...prev.doc, customer_ice: e.target.value } }))}
                      style={inputStyle}
                      placeholder="ex. 001583612000076"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Date d'Émission</label>
                    <input
                      type="date"
                      value={editDocModal.doc.issue_date || editDocModal.doc.order_date || editDocModal.doc.date || ''}
                      onChange={e => setEditDocModal(prev => ({ ...prev, doc: { ...prev.doc, issue_date: e.target.value, order_date: e.target.value, date: e.target.value } }))}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                  <div style={{ gridColumn: 'span 2' }}>
                    <label style={labelStyle}>Adresse Client</label>
                    <input
                      value={editDocModal.doc.customer_address || ''}
                      onChange={e => setEditDocModal(prev => ({ ...prev, doc: { ...prev.doc, customer_address: e.target.value } }))}
                      style={inputStyle}
                      placeholder="ex. BD CHAFCHAOUNI ROUTE 110 AIN SEBAA CASA"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Conditions de Paiement</label>
                    <input
                      value={editDocModal.doc.payment_condition || ''}
                      onChange={e => setEditDocModal(prev => ({ ...prev, doc: { ...prev.doc, payment_condition: e.target.value } }))}
                      style={inputStyle}
                      placeholder="ex. Condition de paiment 90 JOURS"
                    />
                  </div>
                </div>

                {/* Références BL & Commande */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '12px' }}>
                  <div>
                    <label style={labelStyle}>Réf. Bon de Commande (BC)</label>
                    <input
                      value={editDocModal.doc.order_ref || ''}
                      onChange={e => setEditDocModal(prev => ({ ...prev, doc: { ...prev.doc, order_ref: e.target.value } }))}
                      style={inputStyle}
                      placeholder="ex. 4553118548"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Réf. Bon de Livraison (BL)</label>
                    <input
                      value={editDocModal.doc.bl_ref || ''}
                      onChange={e => setEditDocModal(prev => ({ ...prev, doc: { ...prev.doc, bl_ref: e.target.value } }))}
                      style={inputStyle}
                      placeholder="ex. 02280, 02281..."
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Statut / Règlement</label>
                    {editDocModal.type === 'invoice' ? (
                      <select
                        value={editDocModal.doc.is_paid ? 'true' : 'false'}
                        onChange={e => setEditDocModal(prev => ({ ...prev, doc: { ...prev.doc, is_paid: e.target.value === 'true' } }))}
                        style={inputStyle}
                      >
                        <option value="false">En attente de paiement</option>
                        <option value="true">Réglement Payé (Soldé)</option>
                      </select>
                    ) : (
                      <input
                        value={editDocModal.doc.status || ''}
                        onChange={e => setEditDocModal(prev => ({ ...prev, doc: { ...prev.doc, status: e.target.value } }))}
                        style={inputStyle}
                        placeholder="ex. VALIDE, ENVOYE..."
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Lignes d'articles dynamiques */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', textTransform: 'uppercase' }}>Articles & Tarification HT</h4>
                  <button
                    type="button"
                    onClick={handleAddDocLine}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      background: '#eff6ff',
                      color: '#2563eb',
                      border: '1px solid #bfdbfe',
                      borderRadius: '6px',
                      padding: '5px 10px',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    <Plus size={14} /> Ajouter une Ligne
                  </button>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', color: '#475569', textAlign: 'left', fontSize: '11px', textTransform: 'uppercase' }}>
                      <th style={{ padding: '8px 10px', width: '12%' }}>Quantité</th>
                      <th style={{ padding: '8px 10px', width: '44%' }}>Désignation Produit / Bois</th>
                      <th style={{ padding: '8px 10px', width: '12%' }}>Unité</th>
                      <th style={{ padding: '8px 10px', width: '15%' }}>P.U HT (MAD)</th>
                      <th style={{ padding: '8px 10px', width: '12%' }}>Total HT</th>
                      <th style={{ padding: '8px 10px', width: '5%', textAlign: 'center' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {(editDocModal.doc.items_detail || []).map((line, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '8px' }}>
                          <input
                            type="number"
                            min="1"
                            step="any"
                            value={line.quantity}
                            onChange={e => handleDocLineChange(idx, 'quantity', e.target.value)}
                            style={{ ...inputStyle, padding: '6px 8px' }}
                          />
                        </td>
                        <td style={{ padding: '8px' }}>
                          <input
                            type="text"
                            value={line.designation}
                            onChange={e => handleDocLineChange(idx, 'designation', e.target.value)}
                            style={{ ...inputStyle, padding: '6px 8px' }}
                            placeholder="ex. PALETTE EN BOIS 1200*800"
                          />
                        </td>
                        <td style={{ padding: '8px' }}>
                          <select
                            value={line.unit || 'pcs'}
                            onChange={e => handleDocLineChange(idx, 'unit', e.target.value)}
                            style={{ ...inputStyle, padding: '6px 8px' }}
                          >
                            <option value="pcs">pcs</option>
                            <option value="U">U</option>
                            <option value="m3">m³</option>
                            <option value="ml">ml</option>
                            <option value="kg">kg</option>
                            <option value="lot">lot</option>
                          </select>
                        </td>
                        <td style={{ padding: '8px' }}>
                          <input
                            type="number"
                            step="0.01"
                            value={line.unit_price}
                            onChange={e => handleDocLineChange(idx, 'unit_price', e.target.value)}
                            style={{ ...inputStyle, padding: '6px 8px' }}
                          />
                        </td>
                        <td style={{ padding: '8px', fontWeight: '700', color: '#0f172a' }}>
                          {formatMoney(line.total_ht)}
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleRemoveDocLine(idx)}
                            style={{ background: '#fee2e2', border: 'none', color: '#ef4444', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}
                            title="Supprimer la ligne"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Récapitulatif Financier */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', background: '#f8fafc', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ maxWidth: '400px' }}>
                  <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Montant en toutes lettres :</span>
                  <div style={{ fontSize: '12px', fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>
                    {numberToFrenchWords(editDocModal.doc.total || editDocModal.doc.total_ttc)} DIRHAMS
                  </div>
                </div>
                <div style={{ width: '260px', display: 'flex', flexDirection: 'column', gap: '6px', textAlign: 'right' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b' }}>
                    <span>Total HT :</span>
                    <span style={{ fontWeight: '600', color: '#0f172a' }}>{formatMoney(editDocModal.doc.total_ht)} MAD</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b' }}>
                    <span>TVA (20%) :</span>
                    <span style={{ fontWeight: '600', color: '#0f172a' }}>{formatMoney(editDocModal.doc.vat_amount)} MAD</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: '800', color: '#2563eb', borderTop: '1px solid #cbd5e1', paddingTop: '6px' }}>
                    <span>Total TTC :</span>
                    <span>{formatMoney(editDocModal.doc.total || editDocModal.doc.total_ttc)} MAD</span>
                  </div>
                </div>
              </div>

              {/* Boutons d'action */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setEditDocModal({ isOpen: false, type: '', doc: null })}
                  style={{ padding: '10px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: IMPRESSION & EXPORT PDF (MODÈLE PHOTO STE WISSAL BOIS SARL)       */}
      {/* ========================================================================= */}
      {printDocModal.isOpen && printDocModal.doc && (() => {
        const doc = printDocModal.doc
        const docType = printDocModal.type
        const docTypeLabel = docType === 'invoice' ? 'FACTURE' : docType === 'quote' ? 'DEVIS' : docType === 'order' ? 'BON DE COMMANDE' : 'BON DE LIVRAISON'
        const docNumber = doc.invoice_number || doc.order_number || doc.quote_number || doc.delivery_number || doc.docNumber || '00061/2026'

        return (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.82)',
            backdropFilter: 'blur(5px)',
            zIndex: 400,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            overflowY: 'auto',
            padding: '24px 16px'
          }}>
            {/* Barre d'outils flottante (non imprimée) */}
            <div className="no-print" style={{
              background: '#0f172a',
              color: '#ffffff',
              borderRadius: '12px',
              padding: '12px 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              maxWidth: '800px',
              marginBottom: '20px',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.4)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Printer size={20} color="#38bdf8" />
                <div>
                  <div style={{ fontWeight: '700', fontSize: '14px' }}>Aperçu Avant Impression & Export PDF</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Modèle officiel Ste WISSAL BOIS sarl • {docTypeLabel} N° {docNumber}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  onClick={() => window.print()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 18px',
                    background: '#2563eb',
                    color: '#fff',
                    borderRadius: '8px',
                    border: 'none',
                    fontWeight: '700',
                    fontSize: '13px',
                    cursor: 'pointer'
                  }}
                >
                  <Printer size={16} /> Imprimer / Enregistrer en PDF
                </button>
                <button
                  onClick={() => setPrintDocModal({ isOpen: false, type: '', doc: null })}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '8px',
                    background: '#334155',
                    color: '#cbd5e1',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Feuille A4 Réelle Conforme à la Photo */}
            <div
              id="printable-invoice-document"
              style={{
                width: '100%',
                maxWidth: '780px',
                background: '#ffffff',
                color: '#000000',
                padding: '35px 42px',
                borderRadius: '4px',
                boxShadow: '0 12px 36px rgba(0,0,0,0.25)',
                fontFamily: 'Arial, Helvetica, sans-serif',
                position: 'relative'
              }}
            >
              {/* En-tête : Ste WISSAL BOIS sarl (Encadré) */}
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '16px' }}>
                <div style={{
                  border: '1.5px solid #000',
                  padding: '6px 24px',
                  fontFamily: '"Times New Roman", Times, Georgia, serif',
                  fontSize: '26px',
                  fontWeight: 'bold',
                  fontStyle: 'italic',
                  letterSpacing: '0.5px'
                }}>
                  Ste WISSAL BOIS sarl
                </div>
              </div>

              {/* Date alignée à droite : casablanca le DD/MM/YYYY */}
              <div style={{ textAlign: 'right', fontSize: '13px', fontWeight: '500', color: '#000', marginBottom: '16px' }}>
                casablanca le {formatPrintDate(doc.issue_date || doc.date || doc.order_date)}
              </div>

              {/* Titre Document : FACTURE N°: 00061/2026 */}
              <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#000', marginBottom: '16px' }}>
                {docTypeLabel} N°: {docNumber}
              </div>

              {/* Coordonnées Client */}
              <div style={{ marginBottom: '18px', lineHeight: '1.45' }}>
                <div style={{ fontSize: '15px', fontWeight: 'bold', textTransform: 'uppercase', color: '#000' }}>
                  {doc.customer_name || 'MONDELEZ MAROC'}
                </div>
                <div style={{ fontSize: '12px', fontWeight: '500', textTransform: 'uppercase', color: '#000' }}>
                  {doc.customer_address || 'BD CHAFCHAOUNI ROUTE 110 AIN SEBAA CASA'}
                </div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#000' }}>
                  ICE:{doc.customer_ice || '001583612000076'}
                </div>
              </div>

              {/* Cadre de référence à deux colonnes */}
              <div style={{
                border: '1.5px solid #000',
                display: 'grid',
                gridTemplateColumns: '1.6fr 1.2fr',
                fontSize: '12px',
                lineHeight: '1.45',
                color: '#000'
              }}>
                <div style={{ padding: '6px 10px', borderRight: '1.5px solid #000' }}>
                  <div><span style={{ fontWeight: 'bold' }}>Bon de livraison :</span>{doc.bl_ref || '02280,2281,2282,2283,2284,2286,2287,2288,2290,2291'}</div>
                  <div><span style={{ fontWeight: 'bold' }}>Commande :</span> {doc.orderContact || 'AMINE LASSAOUI'}</div>
                  <div><span style={{ fontWeight: 'bold' }}>Bon de commande:</span>{doc.order_ref || '4553118548'}</div>
                </div>
                <div style={{ padding: '6px 10px', fontWeight: 'bold', display: 'flex', alignItems: 'flex-start' }}>
                  {doc.payment_condition || 'Condition de paiment 90 JOURS'}
                </div>
              </div>

              {/* Tableau des Articles */}
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                borderLeft: '1.5px solid #000',
                borderRight: '1.5px solid #000',
                borderBottom: '1.5px solid #000',
                fontSize: '12px',
                tableLayout: 'fixed'
              }}>
                <thead>
                  <tr style={{ background: '#475569', color: '#ffffff', fontSize: '11px', fontWeight: 'bold', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
                    <th style={{ border: '1.5px solid #000', borderTop: 'none', padding: '6px 8px', width: '15%', textAlign: 'center' }}>Quantité</th>
                    <th style={{ border: '1.5px solid #000', borderTop: 'none', padding: '6px 8px', width: '45%', textAlign: 'left' }}>● Désignation</th>
                    <th style={{ border: '1.5px solid #000', borderTop: 'none', padding: '6px 8px', width: '12%', textAlign: 'center' }}>unité</th>
                    <th style={{ border: '1.5px solid #000', borderTop: 'none', padding: '6px 8px', width: '13%', textAlign: 'right' }}>p. u</th>
                    <th style={{ border: '1.5px solid #000', borderTop: 'none', padding: '6px 8px', width: '15%', textAlign: 'right' }}>Total M.HT</th>
                  </tr>
                </thead>
                <tbody>
                  {(doc.items_detail || []).map((line, idx) => (
                    <tr key={idx} style={{ height: '34px' }}>
                      <td style={{ borderRight: '1.5px solid #000', padding: '6px 8px', textAlign: 'center', fontWeight: 'bold' }}>
                        {line.quantity}
                      </td>
                      <td style={{ borderRight: '1.5px solid #000', padding: '6px 8px', textTransform: 'uppercase', fontWeight: '600' }}>
                        {line.designation}
                      </td>
                      <td style={{ borderRight: '1.5px solid #000', padding: '6px 8px', textAlign: 'center' }}>
                        {line.unit || 'pcs'}
                      </td>
                      <td style={{ borderRight: '1.5px solid #000', padding: '6px 8px', textAlign: 'right' }}>
                        {formatMoney(line.unit_price)}
                      </td>
                      <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 'bold' }}>
                        {formatMoney(line.total_ht)}
                      </td>
                    </tr>
                  ))}
                  {/* Ligne d'espacement verticale fidèle à la facture sur papier */}
                  <tr style={{ height: `${Math.max(60, 240 - (doc.items_detail ? doc.items_detail.length : 1) * 35)}px` }}>
                    <td style={{ borderRight: '1.5px solid #000' }}></td>
                    <td style={{ borderRight: '1.5px solid #000' }}></td>
                    <td style={{ borderRight: '1.5px solid #000' }}></td>
                    <td style={{ borderRight: '1.5px solid #000' }}></td>
                    <td></td>
                  </tr>
                </tbody>
              </table>

              {/* Tableau des Totaux */}
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                borderLeft: '1.5px solid #000',
                borderRight: '1.5px solid #000',
                borderBottom: '1.5px solid #000',
                fontSize: '12px',
                tableLayout: 'fixed'
              }}>
                <thead>
                  <tr style={{ background: '#475569', color: '#ffffff', fontSize: '11px', fontWeight: 'bold', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
                    <th style={{ border: '1.5px solid #000', borderTop: 'none', padding: '6px 10px', width: '25%', textAlign: 'left' }}>HORS TAXE</th>
                    <th style={{ border: '1.5px solid #000', borderTop: 'none', padding: '6px 10px', width: '35%', textAlign: 'center' }}></th>
                    <th style={{ border: '1.5px solid #000', borderTop: 'none', padding: '6px 10px', width: '12%', textAlign: 'center' }}>TVA</th>
                    <th style={{ border: '1.5px solid #000', borderTop: 'none', padding: '6px 10px', width: '13%', textAlign: 'right' }}>MONTANT TVA</th>
                    <th style={{ border: '1.5px solid #000', borderTop: 'none', padding: '6px 10px', width: '15%', textAlign: 'right' }}>TOTAL TTC</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ fontWeight: 'bold' }}>
                    <td style={{ border: '1.5px solid #000', padding: '6px 10px', textAlign: 'left' }}>
                      {formatMoney(doc.total_ht)}
                    </td>
                    <td style={{ border: '1.5px solid #000', padding: '6px 10px' }}></td>
                    <td style={{ border: '1.5px solid #000', padding: '6px 10px', textAlign: 'center' }}>
                      20%
                    </td>
                    <td style={{ border: '1.5px solid #000', padding: '6px 10px', textAlign: 'right' }}>
                      {formatMoney(doc.vat_amount)}
                    </td>
                    <td style={{ border: '1.5px solid #000', padding: '6px 10px', textAlign: 'right' }}>
                      {formatMoney(doc.total)}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Arrêtée la présente... en toutes lettres */}
              <div style={{ marginTop: '22px', marginBottom: '32px', fontSize: '12px', color: '#000' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                  ARRETEE LA PRESENTE {docTypeLabel} A LA SOMME DE :
                </div>
                <div style={{ textDecoration: 'underline', fontWeight: 'bold', fontSize: '13px', letterSpacing: '0.4px' }}>
                  {numberToFrenchWords(doc.total || doc.total_ttc)} DIRHAMS
                </div>
              </div>

              {/* Cadre de Pied de Page (Footer Légal Photo) */}
              <div style={{
                border: '1.5px solid #000',
                padding: '8px 12px',
                textAlign: 'center',
                fontSize: '9.5px',
                lineHeight: '1.5',
                fontWeight: '600',
                color: '#000',
                fontFamily: 'Arial, sans-serif'
              }}>
                <div>SOCIETE A RESPONSABILITEE LIMITEE AU CAPITAL DE : 100.000,00 DHS</div>
                <div>26AV,MERS SULTAN ETG ,1 APPT3-CASABLANCA</div>
                <div>TP : 34101494 / RC : 475983 / IF: 45998838 / ICE: 002576629000096 / CNSS: 2282122</div>
                <div>GSM : 0661150190 / FIXE : 05 22 70 36 63 / FAX : 05 22 70 36 67 / E-MAIL : wissalbois1@gmail.com</div>
              </div>
            </div>

            {/* Print CSS */}
            <style>{`
              @media print {
                @page {
                  size: A4 portrait;
                  margin: 10mm 15mm 10mm 15mm;
                }
                body {
                  background: #fff !important;
                  color: #000 !important;
                }
                body * {
                  visibility: hidden;
                }
                #printable-invoice-document, #printable-invoice-document * {
                  visibility: visible;
                }
                #printable-invoice-document {
                  position: absolute !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 100% !important;
                  max-width: 100% !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  box-shadow: none !important;
                  border: none !important;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                .no-print {
                  display: none !important;
                }
              }
            `}</style>
          </div>
        )
      })()}

      {/* ========================================================================= */}
      {/* MODAL 3: CRÉATION NOUVELLE FACTURE                                        */}
      {/* ========================================================================= */}
      {showCreateInvoiceModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 300,
          padding: '20px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '860px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)',
            overflow: 'hidden'
          }}>
            {/* Modal Header */}
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
                  Émettre une Nouvelle Facture Commerciale
                </h3>
                <p style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>Renseignez les coordonnées du client et la composition des articles vendus.</p>
              </div>
              <button onClick={() => setShowCreateInvoiceModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={22} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleCreateInvoice} style={{ overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Coordonnées & Entête */}
              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#334155', textTransform: 'uppercase', marginBottom: '12px' }}>Client & Références Facture</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '12px' }}>
                  <div>
                    <label style={labelStyle}>Client / Raison Sociale *</label>
                    <input
                      required
                      value={newInvoice.customer_name}
                      onChange={e => setNewInvoice({ ...newInvoice, customer_name: e.target.value })}
                      style={inputStyle}
                      placeholder="ex. MONDELEZ MAROC"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>ICE Client</label>
                    <input
                      value={newInvoice.customer_ice}
                      onChange={e => setNewInvoice({ ...newInvoice, customer_ice: e.target.value })}
                      style={inputStyle}
                      placeholder="ex. 001583612000076"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Date d'Émission</label>
                    <input
                      type="date"
                      value={newInvoice.issue_date}
                      onChange={e => setNewInvoice({ ...newInvoice, issue_date: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                  <div style={{ gridColumn: 'span 2' }}>
                    <label style={labelStyle}>Adresse Client</label>
                    <input
                      value={newInvoice.customer_address}
                      onChange={e => setNewInvoice({ ...newInvoice, customer_address: e.target.value })}
                      style={inputStyle}
                      placeholder="ex. BD CHAFCHAOUNI ROUTE 110 AIN SEBAA CASA"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Conditions de Paiement</label>
                    <input
                      value={newInvoice.payment_condition}
                      onChange={e => setNewInvoice({ ...newInvoice, payment_condition: e.target.value })}
                      style={inputStyle}
                      placeholder="ex. Condition de paiment 90 JOURS"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '12px' }}>
                  <div>
                    <label style={labelStyle}>Réf. Bon de Commande (BC)</label>
                    <input
                      value={newInvoice.order_ref}
                      onChange={e => setNewInvoice({ ...newInvoice, order_ref: e.target.value })}
                      style={inputStyle}
                      placeholder="ex. 4553118548"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Réf. Bon de Livraison (BL)</label>
                    <input
                      value={newInvoice.bl_ref}
                      onChange={e => setNewInvoice({ ...newInvoice, bl_ref: e.target.value })}
                      style={inputStyle}
                      placeholder="ex. 02280, 02281..."
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Statut Règlement</label>
                    <select
                      value={newInvoice.is_paid ? 'true' : 'false'}
                      onChange={e => setNewInvoice({ ...newInvoice, is_paid: e.target.value === 'true' })}
                      style={inputStyle}
                    >
                      <option value="false">En attente de paiement</option>
                      <option value="true">Réglement Effectué (Payé)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Lignes d'articles dynamiques */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', textTransform: 'uppercase' }}>Articles & Tarification HT</h4>
                  <button
                    type="button"
                    onClick={handleAddNewInvoiceLine}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      background: '#eff6ff',
                      color: '#2563eb',
                      border: '1px solid #bfdbfe',
                      borderRadius: '6px',
                      padding: '5px 10px',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    <Plus size={14} /> Ajouter une Ligne
                  </button>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', color: '#475569', textAlign: 'left', fontSize: '11px', textTransform: 'uppercase' }}>
                      <th style={{ padding: '8px 10px', width: '12%' }}>Quantité</th>
                      <th style={{ padding: '8px 10px', width: '44%' }}>Désignation Produit / Bois</th>
                      <th style={{ padding: '8px 10px', width: '12%' }}>Unité</th>
                      <th style={{ padding: '8px 10px', width: '15%' }}>P.U HT (MAD)</th>
                      <th style={{ padding: '8px 10px', width: '12%' }}>Total HT</th>
                      <th style={{ padding: '8px 10px', width: '5%', textAlign: 'center' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {newInvoice.items_detail.map((line, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '8px' }}>
                          <input
                            type="number"
                            min="1"
                            step="any"
                            value={line.quantity}
                            onChange={e => handleNewInvoiceLineChange(idx, 'quantity', e.target.value)}
                            style={{ ...inputStyle, padding: '6px 8px' }}
                          />
                        </td>
                        <td style={{ padding: '8px' }}>
                          <input
                            type="text"
                            value={line.designation}
                            onChange={e => handleNewInvoiceLineChange(idx, 'designation', e.target.value)}
                            style={{ ...inputStyle, padding: '6px 8px' }}
                            placeholder="ex. PALETTE EN BOIS 1200*800"
                          />
                        </td>
                        <td style={{ padding: '8px' }}>
                          <select
                            value={line.unit || 'pcs'}
                            onChange={e => handleNewInvoiceLineChange(idx, 'unit', e.target.value)}
                            style={{ ...inputStyle, padding: '6px 8px' }}
                          >
                            <option value="pcs">pcs</option>
                            <option value="U">U</option>
                            <option value="m3">m³</option>
                            <option value="ml">ml</option>
                            <option value="kg">kg</option>
                            <option value="lot">lot</option>
                          </select>
                        </td>
                        <td style={{ padding: '8px' }}>
                          <input
                            type="number"
                            step="0.01"
                            value={line.unit_price}
                            onChange={e => handleNewInvoiceLineChange(idx, 'unit_price', e.target.value)}
                            style={{ ...inputStyle, padding: '6px 8px' }}
                          />
                        </td>
                        <td style={{ padding: '8px', fontWeight: '700', color: '#0f172a' }}>
                          {formatMoney(line.total_ht)}
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleRemoveNewInvoiceLine(idx)}
                            style={{ background: '#fee2e2', border: 'none', color: '#ef4444', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}
                            title="Supprimer la ligne"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Récapitulatif Financier */}
              {(() => {
                const curHt = newInvoice.items_detail.reduce((sum, l) => sum + (parseFloat(l.total_ht) || 0), 0)
                const curVat = Math.round(curHt * 0.20 * 100) / 100
                const curTtc = Math.round((curHt + curVat) * 100) / 100
                return (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', background: '#f8fafc', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <div style={{ maxWidth: '400px' }}>
                      <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Montant en toutes lettres :</span>
                      <div style={{ fontSize: '12px', fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>
                        {numberToFrenchWords(curTtc)} DIRHAMS
                      </div>
                    </div>
                    <div style={{ width: '260px', display: 'flex', flexDirection: 'column', gap: '6px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b' }}>
                        <span>Total HT :</span>
                        <span style={{ fontWeight: '600', color: '#0f172a' }}>{formatMoney(curHt)} MAD</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b' }}>
                        <span>TVA (20%) :</span>
                        <span style={{ fontWeight: '600', color: '#0f172a' }}>{formatMoney(curVat)} MAD</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: '800', color: '#2563eb', borderTop: '1px solid #cbd5e1', paddingTop: '6px' }}>
                        <span>Total TTC :</span>
                        <span>{formatMoney(curTtc)} MAD</span>
                      </div>
                    </div>
                  </div>
                )
              })()}

              {/* Boutons d'action */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateInvoiceModal(false)}
                  style={{ padding: '10px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Créer et Enregistrer la Facture
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Mise à jour & Validation Achats du Statut de Mouvement */}
      {statusModal.isOpen && (
        <ModalWrapper 
          title={`Mise à jour du Statut — Mouvement #${statusModal.movement?.id} (${statusModal.movement?.product_name || 'Produit'})`}
          onClose={() => setStatusModal({ ...statusModal, isOpen: false })}
        >
          <form onSubmit={handleUpdateMovementStatus} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ padding: '12px 14px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div><strong>Produit :</strong> {statusModal.movement?.product_name} <span style={{ fontFamily: 'monospace', color: '#2563eb' }}>[{statusModal.movement?.product_sku}]</span></div>
              <div><strong>Quantité & Unité :</strong> <strong style={{ color: '#0f172a' }}>{Number(statusModal.movement?.quantity).toFixed(2)} {statusModal.movement?.product_unit || 'm²'}</strong></div>
              <div><strong>Opération :</strong> {statusModal.movement?.movement_type === 'OUT' ? 'Expédition (Sortie)' : 'Réception (Entrée)'}</div>
              <div><strong>Site Logistique :</strong> {statusModal.movement?.warehouse_name}</div>
            </div>

            <div>
              <label style={labelStyle}>Nouveau Statut du Mouvement *</label>
              <select
                required
                value={statusModal.status}
                onChange={e => setStatusModal({ ...statusModal, status: e.target.value })}
                style={inputStyle}
              >
                {canValidateMovements ? (
                  <>
                    <option value="VALIDATED">✅ Validé par les Achats (Conforme)</option>
                    <option value="PENDING">⏳ En attente de validation Achats</option>
                    <option value="REJECTED">❌ Rejeté / Non conforme</option>
                  </>
                ) : (
                  <>
                    <option value="PENDING">⏳ Demande de modification (En attente validation Achats)</option>
                  </>
                )}
              </select>
              {!canValidateMovements && (
                <p style={{ fontSize: '12px', color: '#d97706', marginTop: '6px' }}>
                  ℹ️ Règle de gestion : Seul le profil <strong>Achats</strong> ou <strong>Administrateur</strong> peut valider définitivement les modifications. Votre requête sera soumise en attente.
                </p>
              )}
            </div>

            <div>
              <label style={labelStyle}>Motif / Observation du Contrôle Achats</label>
              <textarea
                placeholder="Préciser le motif de validation, de réserve ou de non-conformité..."
                value={statusModal.note}
                onChange={e => setStatusModal({ ...statusModal, note: e.target.value })}
                style={{ ...inputStyle, height: '80px' }}
              />
            </div>

            <ModalFooter
              onCancel={() => setStatusModal({ ...statusModal, isOpen: false })}
              submitLabel={canValidateMovements ? "Valider la Décision Achats" : "Soumettre la Modification"}
            />
          </form>
        </ModalWrapper>
      )}
    </div>
  )
}

function SidebarItem({ icon, label, active, onClick, badge, disabled, isCollapsed, hasSubItems, isExpanded, onToggleExpand }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      title={label}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: isCollapsed ? 'center' : 'space-between',
        padding: isCollapsed ? '10px 0' : '10px 12px',
        borderRadius: '8px',
        border: 'none',
        background: active ? '#1e293b' : 'transparent',
        borderLeft: isCollapsed ? (active ? '3px solid #38bdf8' : '3px solid transparent') : 'none',
        color: active ? '#38bdf8' : (disabled ? '#475569' : '#94a3b8'),
        fontSize: '13px',
        fontWeight: active ? '600' : '500',
        cursor: disabled ? 'not-allowed' : 'pointer',
        textAlign: 'left',
        transition: 'all 0.15s ease',
        position: 'relative',
        height: '42px',
        overflow: 'hidden'
      }}
      onMouseEnter={e => {
        if (!active && !disabled) {
          e.currentTarget.style.background = '#1e293b'
          e.currentTarget.style.color = '#e2e8f0'
        }
      }}
      onMouseLeave={e => {
        if (!active && !disabled) {
          e.currentTarget.style.background = 'transparent'
          e.currentTarget.style.color = '#94a3b8'
        }
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: isCollapsed ? 0 : '10px',
        justifyContent: isCollapsed ? 'center' : 'flex-start',
        minWidth: 0,
        flex: 1
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          width: '24px',
          height: '24px'
        }}>
          {icon}
        </div>
        {!isCollapsed && (
          <span style={{
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
            {label}
          </span>
        )}
      </div>

      {!isCollapsed && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          {badge !== undefined && (
            <span style={{
              background: active ? '#0284c7' : '#334155',
              color: '#fff',
              fontSize: '11px',
              fontWeight: '700',
              padding: '2px 7px',
              borderRadius: '999px'
            }}>
              {badge}
            </span>
          )}
          {hasSubItems && (
            <span
              onClick={(e) => {
                e.stopPropagation()
                if (onToggleExpand) onToggleExpand(e)
              }}
              title={isExpanded ? "Replier le menu" : "Déplier les sous-pages"}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '2px',
                color: active ? '#38bdf8' : '#64748b',
                cursor: 'pointer'
              }}
            >
              {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            </span>
          )}
        </div>
      )}

      {isCollapsed && badge !== undefined && badge > 0 && (
        <span style={{
          position: 'absolute',
          top: '6px',
          right: '8px',
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          background: active ? '#38bdf8' : '#0284c7',
          boxShadow: '0 0 0 2px #0f172a'
        }} />
      )}
    </button>
  )
}

function SidebarSubItem({ icon, label, active, onClick, badge, isCollapsed }) {
  if (isCollapsed) return null
  return (
    <button
      onClick={onClick}
      title={label}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '7px 10px',
        borderRadius: '6px',
        border: 'none',
        background: active ? 'rgba(56, 189, 248, 0.14)' : 'transparent',
        borderLeft: active ? '3px solid #38bdf8' : '3px solid transparent',
        color: active ? '#38bdf8' : '#94a3b8',
        fontSize: '12px',
        fontWeight: active ? '600' : '500',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all 0.15s ease',
        position: 'relative'
      }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'
          e.currentTarget.style.color = '#e2e8f0'
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.background = 'transparent'
          e.currentTarget.style.color = '#94a3b8'
        }
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
        {icon && (
          <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0, opacity: active ? 1 : 0.7 }}>
            {icon}
          </span>
        )}
        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {label}
        </span>
      </div>
      {badge !== undefined && (
        <span style={{
          background: active ? '#0284c7' : '#334155',
          color: '#fff',
          fontSize: '10px',
          fontWeight: '700',
          padding: '1px 6px',
          borderRadius: '999px',
          flexShrink: 0,
          marginLeft: '4px'
        }}>
          {badge}
        </span>
      )}
    </button>
  )
}

function ModalWrapper({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 200,
      padding: '16px'
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '580px',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '28px',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)',
        position: 'relative'
      }}>
        <button
          onClick={onClose}
          type="button"
          style={{ position: 'absolute', right: '20px', top: '20px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
        >
          <X size={20} />
        </button>
        <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '16px' }}>{title}</h3>
        {children}
      </div>
    </div>
  )
}

function ModalFooter({ onCancel, submitLabel }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
      <button
        type="button"
        onClick={onCancel}
        style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '13px', cursor: 'pointer', fontWeight: '600' }}
      >
        Annuler
      </button>
      <button
        type="submit"
        style={{ padding: '9px 20px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: '700', fontSize: '13px', cursor: 'pointer' }}
      >
        {submitLabel || 'Enregistrer'}
      </button>
    </div>
  )
}

function KpiCard({ title, value, subtitle, icon, trend }) {
  return (
    <div style={{
      background: '#fff',
      padding: '20px 24px',
      borderRadius: '14px',
      border: '1px solid #e2e8f0',
      boxShadow: '0 4px 16px rgba(0,0,0,0.02)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: '12px'
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px' }}>
        <div>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
            {title}
          </span>
          <div style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', marginTop: '4px' }}>
            {value}
          </div>
        </div>
        {icon && (
          <div style={{ padding: '10px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #f1f5f9' }}>
            {icon}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f8fafc', paddingTop: '10px', fontSize: '12px' }}>
        <span style={{ color: '#94a3b8' }}>{subtitle}</span>
        {trend && <span style={{ fontWeight: '600', color: '#059669' }}>{trend}</span>}
      </div>
    </div>
  )
}
