import type { Locale } from '@/lib/i18n/config'
import { toTraditionalDeep } from '@/lib/i18n/traditional'

export type Web3Copy = {
  connectWallet: string
  connecting: string
  signing: string
  verifying: string
  connected: string
  allChainsLabel: string
  modalTitle: string
  modalSubtitle: string
  searchPlaceholder: string
  allChainsTab: string
  detectedBadge: string
  detectedSection: string
  moreWalletsSection: string
  noDetectedHint: string
  installWallet: string
  openInWalletApp: string
  securityNote: string
  close: string
  accountTitle: string
  displayNameLabel: string
  displayNamePlaceholder: string
  editName: string
  saveName: string
  savingName: string
  resetName: string
  nameSaved: string
  copyAddress: string
  copied: string
  activeNetwork: string
  switchNetwork: string
  switchingNetwork: string
  disconnect: string
  commentsTitle: string
  commentsSubtitle: string
  commentsEmpty: string
  commentsLoginTitle: string
  commentsLoginDesc: string
  commentPlaceholder: string
  postComment: string
  postingComment: string
  sortNewest: string
  sortTop: string
  deleteComment: string
  deleting: string
  likeComment: string
  postingAs: string
  changeNameInline: string
  charsLeft: string
  youBadge: string
  justNow: string
  minutesAgo: string
  hoursAgo: string
  daysAgo: string
}

const EN_WEB3_COPY: Web3Copy = {
  connectWallet: 'Connect Wallet',
  connecting: 'Connecting wallet…',
  signing: 'Approve signature in wallet…',
  verifying: 'Verifying ownership…',
  connected: 'Connected',
  allChainsLabel: 'All Chains',
  modalTitle: 'Connect Web3 Wallet',
  modalSubtitle: 'Sign in with any wallet across EVM, Solana, Bitcoin, TON, Sui, Aptos, TRON, Cosmos & more.',
  searchPlaceholder: 'Search wallet or chain…',
  allChainsTab: 'All Chains',
  detectedBadge: 'Detected',
  detectedSection: 'Installed Wallets',
  moreWalletsSection: 'Popular Wallets by Chain',
  noDetectedHint: 'No browser wallet extension detected yet. Install a wallet below or open this page inside a mobile Web3 wallet browser.',
  installWallet: 'Install',
  openInWalletApp: 'Open in App',
  securityNote: 'Gas-free signature verification only. EnWords never requests token approvals or transactions.',
  close: 'Close',
  accountTitle: 'Web3 Profile',
  displayNameLabel: 'Display Name',
  displayNamePlaceholder: 'Enter nickname (e.g. LeoMom)',
  editName: 'Edit name',
  saveName: 'Save',
  savingName: 'Saving…',
  resetName: 'Reset',
  nameSaved: 'Display name updated!',
  copyAddress: 'Copy address',
  copied: 'Copied',
  activeNetwork: 'Active Network',
  switchNetwork: 'Switch EVM Network',
  switchingNetwork: 'Switching…',
  disconnect: 'Disconnect',
  commentsTitle: 'Word Discussion',
  commentsSubtitle: 'Share pronunciation tips, memory tricks, or practice notes for this word.',
  commentsEmpty: 'No comments for this word yet. Connect your wallet to start the conversation!',
  commentsLoginTitle: 'Join the discussion with your Web3 wallet',
  commentsLoginDesc: 'Supports Ethereum, Base, Arbitrum, Solana, Bitcoin, TON, Sui, Aptos, TRON & more. Customize your display name anytime.',
  commentPlaceholder: 'Share how you teach or remember this word…',
  postComment: 'Post Comment',
  postingComment: 'Posting…',
  sortNewest: 'Newest',
  sortTop: 'Top',
  deleteComment: 'Delete',
  deleting: 'Deleting…',
  likeComment: 'Helpful',
  postingAs: 'Posting as',
  changeNameInline: 'Rename',
  charsLeft: '{n} chars left',
  youBadge: 'You',
  justNow: 'just now',
  minutesAgo: '{n}m ago',
  hoursAgo: '{n}h ago',
  daysAgo: '{n}d ago',
}

const ZH_WEB3_COPY: Web3Copy = {
  connectWallet: '连接钱包',
  connecting: '正在连接钱包…',
  signing: '请在钱包中确认签名…',
  verifying: '正在验证签名…',
  connected: '已连接',
  allChainsLabel: '全链支持',
  modalTitle: '连接 Web3 钱包',
  modalSubtitle: '支持 EVM 全链、Solana、Bitcoin、TON、Sui、Aptos、TRON、Cosmos 等全部主流公链钱包登录。',
  searchPlaceholder: '搜索钱包或公链…',
  allChainsTab: '全部公链',
  detectedBadge: '已安装',
  detectedSection: '已检测到的钱包',
  moreWalletsSection: '按公链浏览热门钱包',
  noDetectedHint: '暂未检测到浏览器钱包插件，可安装下方钱包，或在手机 Web3 钱包内置浏览器中打开本站。',
  installWallet: '获取钱包',
  openInWalletApp: 'App 打开',
  securityNote: '仅做免费签名验证身份，绝不发起链上交易或索取资产授权。',
  close: '关闭',
  accountTitle: 'Web3 钱包主页',
  displayNameLabel: '显示昵称',
  displayNamePlaceholder: '输入自定义显示名（如：乐乐妈妈）',
  editName: '改名',
  saveName: '保存',
  savingName: '保存中…',
  resetName: '重置',
  nameSaved: '显示名已更新！',
  copyAddress: '复制地址',
  copied: '已复制',
  activeNetwork: '当前网络',
  switchNetwork: '切换 EVM 网络',
  switchingNetwork: '切换中…',
  disconnect: '退出登录',
  commentsTitle: '单词评论区',
  commentsSubtitle: '分享这个单词的记忆技巧、亲子共读心得或发音提醒。',
  commentsEmpty: '这个单词还没有评论，连接钱包来发表第一条留言吧！',
  commentsLoginTitle: '连接 Web3 钱包参与单词讨论',
  commentsLoginDesc: '支持以太坊、Base、Arbitrum、Solana、Bitcoin、TON、Sui、Aptos、TRON 等全链钱包，可随时修改显示名称。',
  commentPlaceholder: '写下你教孩子记住这个单词的小妙招或想法…',
  postComment: '发表评论',
  postingComment: '发布中…',
  sortNewest: '最新',
  sortTop: '最热',
  deleteComment: '删除',
  deleting: '删除中…',
  likeComment: '赞',
  postingAs: '当前发言身份',
  changeNameInline: '改名',
  charsLeft: '还可输入 {n} 字',
  youBadge: '我',
  justNow: '刚刚',
  minutesAgo: '{n} 分钟前',
  hoursAgo: '{n} 小时前',
  daysAgo: '{n} 天前',
}

let zhHantWeb3Cache: Web3Copy | null = null

export function getWeb3Copy(locale: Locale): Web3Copy {
  if (locale === 'en') return EN_WEB3_COPY
  if (locale === 'zh-hant') {
    if (!zhHantWeb3Cache) {
      zhHantWeb3Cache = toTraditionalDeep(ZH_WEB3_COPY)
    }
    return zhHantWeb3Cache
  }
  return ZH_WEB3_COPY
}
