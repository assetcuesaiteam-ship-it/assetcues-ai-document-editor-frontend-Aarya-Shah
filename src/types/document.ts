export type AiProvider = 'gemini' | 'grok';

export type DocumentFormat = 'DOCX' | 'PDF' | 'TXT' | 'XLSX';

export type DocumentStatus = 'Ready' | 'Pending Review' | 'Modified' | 'Original';

export type PreviewMode = 'review' | 'original' | 'modified' | 'compare';

export type EditOperationType =
  | 'replace_text'
  | 'replace_all'
  | 'rewrite_block'
  | 'change_case'
  | 'insert_paragraph'
  | 'delete_paragraph'
  | 'update_heading'
  | 'insert_section'
  | 'update_formatting'
  | 'update_table_cell'
  | 'insert_table'
  | 'delete_table'
  | 'add_table_row'
  | 'delete_table_row'
  | 'convert_paragraph_to_table'
  | 'insert_list'
  | 'insert_page_break'
  | 'update_header'
  | 'update_footer';

export interface StyledRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  color?: string | null;
  highlight?: string | null;
  size?: number | null;
  font?: string | null;
}

export interface DocumentBlock {
  id: string;
  type: 'heading' | 'paragraph' | 'table' | 'list';
  level?: 1 | 2 | 3;
  text?: string;
  items?: string[];
  headers?: string[];
  rows?: string[][];
  isBold?: boolean;
  isItalic?: boolean;
  isUnderline?: boolean;
  isStrike?: boolean;
  fontColor?: string | null;
  highlightColor?: string | null;
  fontSize?: number | null;
  fontFamily?: string | null;
  alignment?: 'left' | 'center' | 'right' | 'justify' | null;
  lineSpacing?: number | null;
  runs?: StyledRun[];
  page: number;
}

export interface EditOperation {
  operation: EditOperationType;
  target_id: string;
  old_text?: string | null;
  new_text?: string | null;
  position?: 'before' | 'after' | null;
  bold?: boolean | null;
  italic?: boolean | null;
  underline?: boolean | null;
  strikethrough?: boolean | null;
  font_color?: string | null;
  highlight_color?: string | null;
  font_size?: number | null;
  font_family?: string | null;
  alignment?: 'left' | 'center' | 'right' | 'justify' | null;
  line_spacing?: number | null;
  case_mode?: 'upper' | 'lower' | 'title' | 'sentence' | null;
  table_headers?: string[] | null;
  table_rows?: string[][] | null;
  row_index?: number | null;
  list_items?: string[] | null;
}

export interface DiffToken {
  kind: 'equal' | 'delete' | 'insert';
  text: string;
}

export interface BlockDiff {
  block_id: string;
  change_type: 'modified' | 'added' | 'deleted';
  old_text?: string | null;
  new_text?: string | null;
  tokens: DiffToken[];
}

export interface ProposedChangeSet {
  id: string;
  summary: string;
  operations: EditOperation[];
  requires_clarification: boolean;
  clarification_question?: string | null;
  timestamp: string;
  stagedBlocks?: DocumentBlock[];
  diffs?: BlockDiff[];
}

export interface DocumentVersion {
  id: string;
  versionNumber: number;
  label: string;
  summary: string;
  timestamp: string;
  author: string;
  blocks: DocumentBlock[];
  changeType: 'upload' | 'ai-edit' | 'restore';
}

export interface ManagedDocument {
  id: string;
  name: string;
  format: DocumentFormat;
  sizeBytes: number;
  uploadedAt: string;
  status: DocumentStatus;
  pageCount: number;
  rawFile?: File;
  originalBlocks: DocumentBlock[];
  currentBlocks: DocumentBlock[];
  versions: DocumentVersion[];
  activeVersionIndex: number;
  pendingProposal: ProposedChangeSet | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  operationsCount?: number;
  status?: 'applied' | 'pending' | 'rejected' | 'clarification' | 'info' | 'error';
  modelUsed?: string;
  inputTokens?: number;
  outputTokens?: number;
  followUpSuggestions?: string[];
}
