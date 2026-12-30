import { ChatMessage, ManagedDocument } from '../types/document';

export const SAMPLE_DOCUMENTS: ManagedDocument[] = [
  {
    id: 'doc-far-2026',
    name: 'Fixed_Asset_Verification_Report_FY26.docx',
    format: 'DOCX',
    sizeBytes: 248320,
    uploadedAt: '30 Dec 2026, 02:15 PM',
    status: 'Ready',
    pageCount: 2,
    originalBlocks: [
      {
        id: 'heading_1',
        type: 'heading',
        level: 1,
        text: 'Enterprise Fixed Asset Verification Report — FY 2026–27',
        page: 1,
      },
      {
        id: 'paragraph_1',
        type: 'paragraph',
        text: 'Prepared for: ABC Technologies Pvt. Ltd. | Audit Reference: AC-VER-2026-041 | Region: Pune & Mumbai Sites',
        page: 1,
      },
      {
        id: 'heading_2',
        type: 'heading',
        level: 2,
        text: '1. Executive Summary',
        page: 1,
      },
      {
        id: 'paragraph_2',
        type: 'paragraph',
        text: 'This report checks the physical fixed assets owned by ABC Technologies across two offices and matches them against the SAP Fixed Asset Register. Most items were found on site, and a few laptops need updated custodian tags before the year-end close.',
        page: 1,
      },
      {
        id: 'heading_3',
        type: 'heading',
        level: 2,
        text: '2. Key Asset Register Sample',
        page: 1,
      },
      {
        id: 'table_1',
        type: 'table',
        headers: ['Asset ID', 'Asset Name', 'Location', 'Purchase Date', 'Status'],
        rows: [
          ['AC-000245', 'Dell Latitude 7440', 'Pune HQ — Floor 4', '15 March 2025', 'Verified'],
          ['AC-000246', 'Cisco Catalyst 9200', 'Pune Data Center', '10 January 2025', 'Verified'],
          ['AC-000247', 'HP LaserJet Pro M404', 'Mumbai Regional Office', '22 July 2024', 'Tag Missing'],
          ['AC-000248', 'Samsung 27" Monitor', 'Pune HQ — Floor 2', '15 March 2025', 'In Use'],
        ],
        page: 1,
      },
      {
        id: 'heading_4',
        type: 'heading',
        level: 2,
        text: '3. Verification Scope & Methodology',
        page: 2,
      },
      {
        id: 'paragraph_3',
        type: 'paragraph',
        text: 'Field teams used barcode and UHF RFID scanners to capture serial numbers, custodian assignments, and geo-tagged photographic evidence. Discrepancies were flagged directly inside the AssetCues reconciliation queue for Finance review.',
        page: 2,
      },
      {
        id: 'list_1',
        type: 'list',
        items: [
          'Physical barcode and RFID tag scan across 1,420 active fixed assets.',
          'Cross-verification with SAP ERP capitalization records and purchase invoices.',
          'Custodian sign-off collected for all high-value IT and plant equipment.',
          'Exception register submitted to Finance Controllers prior to statutory audit.',
        ],
        page: 2,
      },
      {
        id: 'paragraph_4',
        type: 'paragraph',
        text: 'ABC Technologies recommends closing all missing-tag exceptions within 15 business days to maintain a 99%+ audit readiness score.',
        page: 2,
      },
    ],
    currentBlocks: [],
    versions: [],
    activeVersionIndex: 0,
    pendingProposal: null,
  },
  {
    id: 'doc-itam-policy',
    name: 'IT_Asset_Tagging_SOP_v3.docx',
    format: 'DOCX',
    sizeBytes: 184910,
    uploadedAt: '28 Dec 2026, 11:40 AM',
    status: 'Original',
    pageCount: 1,
    originalBlocks: [
      {
        id: 'heading_1',
        type: 'heading',
        level: 1,
        text: 'Standard Operating Procedure: IT Asset Tagging',
        page: 1,
      },
      {
        id: 'paragraph_1',
        type: 'paragraph',
        text: 'Every laptop, monitor, server, and networking appliance procured by the organization must receive a tamper-evident barcode or RFID asset tag prior to employee allocation.',
        page: 1,
      },
      {
        id: 'table_1',
        type: 'table',
        headers: ['Asset Class', 'Tag Type', 'Placement', 'Owner'],
        rows: [
          ['Laptops & Tablets', 'Tamper-evident Barcode', 'Bottom chassis (center)', 'IT Ops'],
          ['Rack Servers', 'UHF Metal-Mount RFID', 'Front bezel left', 'Infra Team'],
          ['Monitors', 'QR Asset Label', 'Rear panel above VESA', 'Workplace IT'],
        ],
        page: 1,
      },
    ],
    currentBlocks: [],
    versions: [],
    activeVersionIndex: 0,
    pendingProposal: null,
  },
];

// Initialize currentBlocks and v0 snapshots cleanly
SAMPLE_DOCUMENTS.forEach((doc) => {
  const cloned = structuredClone(doc.originalBlocks);
  doc.currentBlocks = cloned;
  doc.versions = [
    {
      id: `${doc.id}-v0`,
      versionNumber: 0,
      label: 'v0 (Original)',
      summary: 'Original uploaded document preserved.',
      timestamp: doc.uploadedAt,
      author: 'Uploaded File',
      blocks: structuredClone(doc.originalBlocks),
      changeType: 'upload',
    },
  ];
});

export const INITIAL_CHAT_MESSAGES: Record<string, ChatMessage[]> = {
  'doc-far-2026': [
    {
      id: 'msg-welcome-1',
      role: 'assistant',
      content:
        'Ready to edit **Fixed_Asset_Verification_Report_FY26.docx**. Ask for a targeted change—such as updating a company name, changing a purchase date, polishing the executive summary, or adding an asset verification section. All edits are previewed as red/green diffs before you accept them.',
      timestamp: '02:15 PM',
      status: 'info',
      modelUsed: 'Milestone 1 Preview Mode',
    },
  ],
  'doc-itam-policy': [
    {
      id: 'msg-welcome-2',
      role: 'assistant',
      content:
        'Loaded **IT_Asset_Tagging_SOP_v3.docx**. Tell me what section or table cell you would like updated.',
      timestamp: '11:40 AM',
      status: 'info',
      modelUsed: 'Milestone 1 Preview Mode',
    },
  ],
};

export const SUGGESTED_PROMPTS = [
  'Change ABC Technologies to AssetCues throughout',
  'Replace purchase date 15 March 2025 with 1 January 2027',
  'Make the executive summary more professional',
  'Add a new section about asset verification controls',
  'Change all headings to bold',
];
