/**
 * 智股分析 v2.0 - A股七维度智能分析系统
 * 纯前端JavaScript，零Token消耗，不调用任何LLM API
 * 
 * 模块结构：
 * 1. CONFIG - 配置常量
 * 2. STOCK_MAP - 股票名称映射表（含ST股）
 * 3. Utils - 工具函数（编码转换、格式化）
 * 4. DataAPI - 数据获取API
 * 5. Navigation - 页面导航
 * 6. Market - 全球市场
 * 7. Search - 股票搜索
 * 8. SevenDimAnalyzer - 七维度评分
 * 9. DiagnosticEngine - 持仓诊断8大模块
 * 10. Screener - 智能选股
 * 11. Watchlist - 自选股管理
 * 12. App - 主入口
 */

// ============================================================
// 1. CONFIG - 全局配置
// ============================================================
const CONFIG = {
  // 版本号（更新时同步修改）
  VERSION: 'v5.23',
  // 腾讯实时行情API（GBK编码，需转换）
  TENCENT_QUOTE: 'https://qt.gtimg.cn/q=',
  // 腾讯日K线API（JSON格式）
  TENCENT_KLINE: 'https://web.ifzq.gtimg.cn/appstock/app/fqkline/get',
  // 腾讯智能搜索API（备用，JSONP方式返回v_hint变量）
  TENCENT_SEARCH: 'https://smartbox.gtimg.cn/s3/',
  // 东方财富搜索API
  EM_SEARCH: 'https://searchapi.eastmoney.com/api/suggest/get',
  // 新浪搜索建议API（JSONP方式，支持北交所，GBK编码）
  SINA_SUGGEST: 'https://suggest3.sinajs.cn/suggest/type=&key=',
  // 东方财富资金流向API（多通道容灾，按优先级排列）
  EM_CAPITAL_CHANNELS: [
    'https://push2.eastmoney.com/api/qt/stock/fflow/daykline/get',
    'https://82.push2.eastmoney.com/api/qt/stock/fflow/daykline/get',
    'https://push2his.eastmoney.com/api/qt/stock/fflow/daykline/get'
  ],
  // 东方财富资金流向API
  EM_CAPITAL: 'https://push2.eastmoney.com/api/qt/stock/fflow/daykline/get',
  // 东方财富财务数据API
  EM_FINANCE: 'https://push2his.eastmoney.com/api/qt/stock/fflow/daykline/get',
  // 东方财富公告API
  EM_NEWS: 'https://np-anotice-stock.eastmoney.com/api/security/ann',
  // 东方财富实时行情API（北交所备用）
  EM_QUOTE: 'https://push2.eastmoney.com/api/qt/stock/get',
  // 东方财富clist系列API多通道（板块/排行/成分股，主域+延时备份域）
  EM_CLIST_CHANNELS: [
    'https://push2.eastmoney.com/api/qt/clist/get',
    'https://push2delay.eastmoney.com/api/qt/clist/get'
  ],
  // 全球市场指数代码
  GLOBAL_INDICES: [
    { code: 'us.IXIC', name: '纳斯达克' },
    { code: 'us.DJI', name: '道琼斯' },
    { code: 'us.INX', name: '标普500' },
    { code: 'hk.HSI', name: '恒生指数' },
    { code: 'hk.HSCEI', name: '国企指数' },
    { code: 'hk.HSTECH', name: '恒生科技' },
    { code: 'us.DJIA', name: '道琼斯工业' },
    { code: 'b_81.N225', name: '日经225' },
    { code: 'b_81.KOSPI', name: '韩国KOSPI' },
    { code: 'b_81.FTSE', name: '英国富时' },
    { code: 'b_81.DAX', name: '德国DAX' },
    { code: 'b_81.GDAXI', name: '法国CAC' }
  ],
  // 热门股票池（用于Top20和选股）
  HOT_STOCKS: [
    'sh600519','sh601318','sz000858','sh600036','sz000333',
    'sh601166','sz002594','sh600900','sh601888','sh600276',
    'sz000651','sh601398','sh601288','sh600030','sh601012',
    'sh600585','sz002714','sh603259','sh601899','sz002475',
    'sh600887','sz000568','sh601857','sh600028','sh601398',
    'sh601628','sz002304','sh600309','sz002352','sh603288',
    'sz300750','sh688981','sz002415','sh601225','sh600104',
    'sz000725','sh601919','sh600690','sz002230','sh601688'
  ],
  // 选股股票池（更大范围）
  SCREENER_POOL: [
    'sh600519','sh601318','sz000858','sh600036','sz000333',
    'sh601166','sz002594','sh600900','sh601888','sh600276',
    'sz000651','sh601398','sh601288','sh600030','sh601012',
    'sh600585','sz002714','sh603259','sh601899','sz002475',
    'sh600887','sz000568','sh601857','sh600028','sh601628',
    'sz002304','sh600309','sz002352','sh603288','sz300750',
    'sh688981','sz002415','sh601225','sh600104','sz000725',
    'sh601919','sh600690','sz002230','sh601688','sh601601',
    'sz002142','sh600000','sz000001','sz000002','sh601668',
    'sh600048','sz002271','sh601877','sz002049','sh600763',
    'sz300015','sh600436','sz002007','sh603517','sz300059',
    'sh600660','sz002607','sh601816','sz300760','sh688012',
    'sz002032','sh600346','sh601238','sz002938','sh600183',
    'sz000100','sh601111','sh600031','sz002241','sh600745',
    'sz300124','sh600588','sz002050','sh601633','sz002841',
    'sh600406','sz300274','sh600703','sz002601','sh600741'
  ],
  // 宏观数据（固定值，免费API无法获取实时宏观数据）
  MACRO_DATA: {
    lpr_1y: 3.10, lpr_5y: 3.60,
    cpi: 0.3, ppi: -2.5,
    pmi: 49.1, gdp: 5.2,
    m2: 7.0, social_finance: 9.5
  },
  // 行业分类（简化版，用于诊断）
  SECTORS: {
    'sh600519': { name: '白酒', type: '消费' },
    'sz000858': { name: '白酒', type: '消费' },
    'sz000568': { name: '白酒', type: '消费' },
    'sh601318': { name: '保险', type: '金融' },
    'sh600036': { name: '银行', type: '金融' },
    'sh601166': { name: '银行', type: '金融' },
    'sh601398': { name: '银行', type: '金融' },
    'sh601288': { name: '银行', type: '金融' },
    'sh600030': { name: '券商', type: '金融' },
    'sh601688': { name: '券商', type: '金融' },
    'sh600519': { name: '白酒', type: '消费' },
    'sz000858': { name: '白酒', type: '消费' },
    'sz000568': { name: '白酒', type: '消费' },
    'sh601888': { name: '旅游', type: '消费' },
    'sh600276': { name: '医药', type: '医疗' },
    'sh600887': { name: '乳制品', type: '消费' },
    'sh601857': { name: '石油石化', type: '能源' },
    'sh600028': { name: '石油石化', type: '能源' },
    'sh601628': { name: '保险', type: '金融' },
    'sz002475': { name: '消费电子', type: '科技' },
    'sh600989': { name: '煤化工', type: '周期' },
    'sz002460': { name: '锂矿', type: '新能源' },
    'sh600918': { name: '证券', type: '金融' },
    'sh600999': { name: '证券', type: '金融' },
    'sz002736': { name: '证券', type: '金融' },
    'sz000776': { name: '证券', type: '金融' },
    'sh601066': { name: '证券', type: '金融' },
    'sz300059': { name: '互联网金融', type: '金融' },
    'sh688111': { name: '科创板ETF', type: '科技' },
    'sh688036': { name: '传音控股', type: '科技' },
    'sz300496': { name: '中科创达', type: '科技' },
    'sz002456': { name: '欧菲光', type: '科技' },
    'sh603986': { name: '兆易创新', type: '科技' },
    'sz002032': { name: '苏泊尔', type: '消费' },
    'sh600809': { name: '白酒', type: '消费' },
    'sz000799': { name: '白酒', type: '消费' },
    'sh603589': { name: '保健品', type: '消费' },
    'sz002714': { name: '畜牧', type: '农业' },
    'sh600598': { name: '北大荒', type: '农业' },
    'sz000505': { name: '饲料', type: '农业' },
    'sh601006': { name: '铁路运输', type: '服务' },
    'sh600023': { name: '电力', type: '能源' },
    'sh600795': { name: '电力', type: '能源' },
    'sh601985': { name: '核电', type: '能源' },
    'sz002129': { name: '光伏材料', type: '新能源' },
    'sz300274': { name: '光伏逆变器', type: '新能源' },
    'sh688599': { name: '天合光能', type: '新能源' },
    'sh600438': { name: '通威股份', type: '新能源' },
    'sz002459': { name: '晶澳科技', type: '新能源' },
    'sz300763': { name: '锦浪科技', type: '新能源' },
    'sz002202': { name: '风电', type: '新能源' },
    'sh688248': { name: '南网科技', type: '新能源' },
    'sz300014': { name: '亿纬锂能', type: '新能源' },
    'sz002812': { name: '恩捷股份', type: '新能源' },
    'sz300750': { name: '宁德时代', type: '新能源' },
    'sz002594': { name: '比亚迪', type: '科技' },
    'sh601238': { name: '广汽集团', type: '制造' },
    'sz000625': { name: '长安汽车', type: '制造' },
    'sh600741': { name: '华域汽车', type: '制造' },
    'sz002920': { name: '德赛西威', type: '科技' },
    'sh688017': { name: '绿的谐波', type: '制造' },
    'sz300124': { name: '汇川技术', type: '制造' },
    'sh688169': { name: '石头科技', type: '科技' },
    'sz002236': { name: '大华股份', type: '科技' },
    'sz002415': { name: '海康威视', type: '科技' },
    'sz300496': { name: '中科创达', type: '科技' },
    'sh688036': { name: '传音控股', type: '科技' },
    'sz002475': { name: '立讯精密', type: '科技' },
    'sz300408': { name: '三环集团', type: '科技' },
    'sh603160': { name: '汇顶科技', type: '科技' },
    'sz002371': { name: '北方华创', type: '科技' },
    'sh688008': { name: '澜起科技', type: '科技' },
    'sz300661': { name: '圣邦股份', type: '科技' },
    'sh688012': { name: '中微公司', type: '科技' },
    'sh603501': { name: '韦尔股份', type: '科技' },
    'sz002049': { name: '紫光国微', type: '科技' },
    'sz300223': { name: '北京君正', type: '科技' },
    'sz002180': { name: '纳思达', type: '科技' },
    'sh688981': { name: '中芯国际', type: '科技' },
    'sh688396': { name: '华润微', type: '科技' },
    'sz300782': { name: '卓胜微', type: '科技' },
    'sz002371': { name: '北方华创', type: '科技' },
    'sh603986': { name: '兆易创新', type: '科技' },
    'sz300760': { name: '迈瑞医疗', type: '医疗' },
    'sh600276': { name: '恒瑞医药', type: '医疗' },
    'sz300015': { name: '爱尔眼科', type: '医疗' },
    'sh600436': { name: '片仔癀', type: '医疗' },
    'sz300122': { name: '智飞生物', type: '医疗' },
    'sz300347': { name: '泰格医药', type: '医疗' },
    'sh603259': { name: '药明康德', type: '医疗' },
    'sz000538': { name: '云南白药', type: '医疗' },
    'sz300529': { name: '健帆生物', type: '医疗' },
    'sz300760': { name: '迈瑞医疗', type: '医疗' },
    'sh600085': { name: '同仁堂', type: '医疗' },
    'sh600763': { name: '片仔癀', type: '医疗' },
    'sz002007': { name: '华兰生物', type: '医疗' },
    'sz300003': { name: '乐普医疗', type: '医疗' },
    'sz300601': { name: '康泰生物', type: '医疗' },
    'sh688180': { name: '君实生物', type: '医疗' },
    'sz300347': { name: '泰格医药', type: '医疗' },
    'sh600521': { name: '华海药业', type: '医疗' },
    'sz002252': { name: '上海莱士', type: '医疗' },
    'sz300294': { name: '博雅生物', type: '医疗' },
    // v4.4 P33 SECTORS扩展
    // 行业周期分类（用于选股）
  },
  // 行业周期阶段：rising(上升), mature(成熟), declining(下行), cyclical_up(周期上行), cyclical_down(周期下行)
  INDUSTRY_CYCLE: {
    '科技': 'rising', '新能源': 'cyclical_up', '医疗': 'rising',
    '消费': 'mature', '金融': 'mature', '能源': 'cyclical_down',
    '周期': 'cyclical_up', '制造': 'rising', '服务': 'mature',
    '农业': 'cyclical_down', '地产': 'declining', '基建': 'cyclical_up'
  },
  // 行业全球化程度系数（0-1）
  INDUSTRY_GLOBAL: {
    '科技': 0.8, '新能源': 0.7, '医疗': 0.5,
    '消费': 0.3, '金融': 0.2, '能源': 0.6,
    '周期': 0.5, '制造': 0.7, '服务': 0.2,
    '农业': 0.2, '地产': 0.1, '基建': 0.3
  }
};

// ============================================================
// 1.1 TradingCalendar - 交易日历（周末 + 法定节假日）
// v5.23: 原来各处只判断"非周末"，法定节假日会被误当成交易日，
//        导致休市日仍触发自动扫描/收盘核实，生成空数据或伪造快照。
// 数据来源：国务院办公厅关于2027年部分节假日安排的通知（国办发明电〔2026〕10号）。
// 说明：A股在调休补班日（落在周六/周日）同样休市，故只需排除周末与法定放假日。
// 每年 11 月国务院发布次年安排后，在此补充下一年的 HOLIDAYS。
// ============================================================
const TradingCalendar = {
  // 仅列出落在工作日（周一至周五）的放假日期；与周末重合的日期由周末规则覆盖
  HOLIDAYS: new Set([
    // 2027 元旦 1/1(周五)-1/3(周日)
    '2027-01-01',
    // 2027 春节 2/5(周五)-2/13(周六)，1/31、2/14 补班（均为周日，股市照常休市）
    '2027-02-05', '2027-02-08', '2027-02-09', '2027-02-10', '2027-02-11', '2027-02-12',
    // 2027 清明 4/3(周六)-4/5(周一)
    '2027-04-05',
    // 2027 劳动节 5/1(周六)-5/5(周三)，5/8 补班（周六，休市）
    '2027-05-03', '2027-05-04', '2027-05-05',
    // 2027 端午 6/9(周三)
    '2027-06-09',
    // 2027 中秋 9/15(周三)
    '2027-09-15',
    // 2027 国庆 10/1(周五)-10/7(周四)，9/26、10/9 补班（周末，休市）
    '2027-10-01', '2027-10-04', '2027-10-05', '2027-10-06', '2027-10-07'
  ]),

  /** 转 YYYY-MM-DD（用本地时区，避免 toISOString 的 UTC 偏移） */
  ymd(date) {
    const d = (date instanceof Date) ? date : new Date(date);
    if (!d || isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },

  isHoliday(date) {
    const str = this.ymd(date);
    return !!str && this.HOLIDAYS.has(str);
  },

  /** 交易日 = 非周末且非法定节假日 */
  isTradingDay(date = new Date()) {
    const d = (date instanceof Date) ? date : new Date(date);
    if (!d || isNaN(d.getTime())) return false;
    const day = d.getDay();
    if (day === 0 || day === 6) return false;
    const y = d.getFullYear();
    if (y > this._coveredUntil) {
      // v5.23: 该年份节假日数据未配置，退回只排周末并提示一次，避免静默失效
      if (!this._warnedYears[y]) {
        this._warnedYears[y] = true;
        console.warn('[TradingCalendar] ' + y + ' 年法定节假日未配置，当前仅按周末判断，请补充 HOLIDAYS');
      }
      return true;
    }
    return !this.HOLIDAYS.has(this.ymd(d));
  },

  /** 往前找最近一个交易日（不含当天） */
  prevTradingDay(date = new Date()) {
    const d = new Date(date);
    for (let i = 0; i < 30; i++) {
      d.setDate(d.getDate() - 1);
      if (this.isTradingDay(d)) break;
    }
    return d;
  },

  /** 往后找最近一个交易日（不含当天） */
  nextTradingDay(date = new Date()) {
    const d = new Date(date);
    for (let i = 0; i < 30; i++) {
      d.setDate(d.getDate() + 1);
      if (this.isTradingDay(d)) break;
    }
    return d;
  },

  /** 覆盖情况摘要（自检/调试用） */
  info() {
    const years = {};
    this.HOLIDAYS.forEach(str => { const y = str.slice(0, 4); years[y] = (years[y] || 0) + 1; });
    return Object.keys(years).sort().map(y => y + '年 ' + years[y] + ' 天').join(' · ') || '无';
  }
};

// v5.23: 节假日数据覆盖的最后一年（由 HOLIDAYS 自动推导，补充下一年数据后自动扩展）。
// 未覆盖年份 isTradingDay 会退回"只排周末"并打一次 console 警告，避免静默失效。
// 每年 11 月国务院发布次年安排后，把新一年的放假日补进 HOLIDAYS 即可，这里不用改。
TradingCalendar._coveredUntil = (function () {
  let max = 0;
  TradingCalendar.HOLIDAYS.forEach(function (str) {
    const y = parseInt(str.slice(0, 4), 10);
    if (y > max) max = y;
  });
  return max;
})();
TradingCalendar._warnedYears = {};

// ============================================================
// 2. STOCK_MAP - 股票名称映射表（含主流ST股票）
// ============================================================
const STOCK_MAP = {
  // 常用蓝筹股
  '贵州茅台': 'sh600519', '中国平安': 'sh601318', '五粮液': 'sz000858',
  '招商银行': 'sh600036', '美的集团': 'sz000333', '兴业银行': 'sh601166',
  '比亚迪': 'sz002594', '长江电力': 'sh600900', '中国中免': 'sh601888',
  '恒瑞医药': 'sh600276', '格力电器': 'sz000651', '工商银行': 'sh601398',
  '农业银行': 'sh601288', '中信证券': 'sh600030', '隆基绿能': 'sh601012',
  '海螺水泥': 'sh600585', '牧原股份': 'sz002714', '泸州老窖': 'sh000568',
  '中国石油': 'sh601857', '中国石化': 'sh600028', '中国人寿': 'sh601628',
  '洋河股份': 'sz002304', '万华化学': 'sh600309', '顺丰控股': 'sz002352',
  '海天味业': 'sh603288', '宝钢股份': 'sh601225', '上汽集团': 'sh600104',
  '京东方A': 'sz000725', '中远海控': 'sh601919', '海尔智家': 'sh600690',
  '立讯精密': 'sz002475', '宁德时代': 'sz300750', '中芯国际': 'sh688981',
  '海康威视': 'sz002415', '紫金矿业': 'sh601899', '伊利股份': 'sh600887',
  '中国神华': 'sh601088', '万科A': 'sz000002', '三一重工': 'sh600031',
  '歌尔股份': 'sz002241', '汇川技术': 'sz300124',
  '阳光电源': 'sz300274', '迈瑞医疗': 'sz300760',
  '药明康德': 'sh603259', '中国太保': 'sh601601',
  '顺丰控股': 'sz002352', '东方财富': 'sz300059',
  // 科技股
  '紫光国微': 'sz002049', '闻泰科技': 'sh600745', '信维通信': 'sz300136',
  '韦尔股份': 'sh603501', '中微公司': 'sh688012', '北方华创': 'sz002371',
  // 新能源
  '通威股份': 'sh600438', '亿纬锂能': 'sz300014', '天赐材料': 'sz002709',
  // 医药
  '爱尔眼科': 'sz300015', '片仔癀': 'sh600436', '云南白药': 'sz000538',
  '智飞生物': 'sz300122', '泰格医药': 'sz300347',
  // 消费
  '中国中免': 'sh601888', '青岛啤酒': 'sh600600', '绝味食品': 'sh603517',
  '安井食品': 'sh603345', '涪陵榨菜': 'sz002507',
  // 金融
  '中信证券': 'sh600030', '华泰证券': 'sh601688', '招商银行': 'sh600036',
  '宁波银行': 'sz002142', '浦发银行': 'sh600000', '平安银行': 'sz000001',
  // ST股票（主流，含ST/\*ST双名称映射，方便用户搜索）
  'ST华铁': 'sz000976', 'ST大集': 'sz000564', 'ST工智': 'sz000156',
  'ST曙光': 'sh600303', 'ST中利': 'sz002309', 'ST爱康': 'sz002610',
  'ST美尚': 'sz300495', 'ST美晨': 'sz300237', 'ST红太阳': 'sz000525',
  'ST大药': 'sh600285', 'ST信通': 'sh600289', 'ST金山': 'sh600118',
  'ST同洲': 'sz002052', 'ST星美': 'sz002306', 'ST云网': 'sz002306',
  'ST围海': 'sz002586', 'ST天首': 'sz000109', 'ST康美': 'sh600518',
  'ST康得新': 'sz002450', 'ST辅仁': 'sh600781', 'ST秋林': 'sh600891',
  'ST德奥': 'sz002260', 'ST猛狮': 'sz002598', 'ST天润': 'sz002127',
  'ST华鼎': 'sh601113', 'ST搜特': 'sz002503', 'ST正源': 'sh600261',
  'ST银河': 'sz000806', 'ST瀚叶': 'sh600226', 'ST中安': 'sh600654',
  'ST安通': 'sh600179', 'ST新亿': 'sh600145', 'ST宜生': 'sh600978',
  'ST德威': 'sz300325', 'ST腾信': 'sz002464', 'ST丰华': 'sh600604',
  'ST昌鱼': 'sh600275', 'ST亚星': 'sh600319', 'ST南化': 'sh600301',
  // ST股票-补充常见别名（无*前缀版本，方便搜索）
  'ST深南': 'sz000017', 'ST信威': 'sh600482', 'ST航通': 'sh600677',
  'ST数知': 'sz300038', 'ST斯太': 'sz000760', 'ST众泰': 'sz000980',
  'ST长生': 'sz300003', 'ST金钰': 'sh600086', 'ST宜化': 'sz000422',
  'ST科迪': 'sh600251', 'ST华仪': 'sh600290', 'ST鹏起': 'sh600614',
  'ST富控': 'sh600634', 'ST工新': 'sh600701',
  // ST股票-补充更多常见ST股票
  'ST长油': 'sh601975', '*ST长油': 'sh601975',
  'ST中安消': 'sh600654', 'ST中绒': 'sh600110', 'ST中珠': 'sh600568',
  'ST乐视网': 'sz300104', 'ST乐视': 'sz300104',
  'ST保千': 'sh600076', 'ST千玺': 'sh600076',
  'ST信威': 'sh600482', 'ST冠福': 'sz002102',
  'ST天业': 'sh600075', 'ST大唐': 'sh600198',
  'ST大晟': 'sh600892', 'ST奥维': 'sz002231',
  'ST安奈儿': 'sz002825', 'ST安泰': 'sh600621',
  'ST宝实': 'sz000557', 'ST宝鼎': 'sz002552',
  'ST巴士': 'sz002188', 'ST当代': 'sz000046',
  'ST德威': 'sz300325', 'ST思美': 'sz002712',
  'ST恒立': 'sh600318', 'ST慧球': 'sh600556',
  'ST成城': 'sh600247', 'ST方源': 'sh600656',
  'ST昌九': 'sh600228', 'ST景谷': 'sh600265',
  'ST有棵树': 'sz002591', 'ST柏堡': 'sz002776',
  'ST中昌': 'sh600242', 'ST中天': 'sz000542',
  'ST节能': 'sh600157', 'ST华信': 'sz002656',
  'ST湘电': 'sh600416', 'ST新海': 'sz002089',
  'ST云维': 'sh600725', 'ST九有': 'sh600228',
  // *ST 完整版
  '*ST深南': 'sz000017', '*ST信威': 'sh600482', '*ST航通': 'sh600677',
  '*ST数知': 'sz300038', '*ST斯太': 'sz000760', '*ST众泰': 'sz000980',
  '*ST长生': 'sz300003', '*ST金钰': 'sh600086', '*ST宜化': 'sz000422',
  '*ST德奥': 'sz002260', '*ST科迪': 'sh600251', '*ST华仪': 'sh600290',
  '*ST鹏起': 'sh600614', '*ST富控': 'sh600634', '*ST工新': 'sh600701',
  '*ST长油': 'sh601975',
  // 补充更多常用
  '万科': 'sz000002', '京东方': 'sz000725', '比亚迪': 'sz002594',
  '中国平安': 'sh601318', '宁德时代': 'sz300750', '中芯国际': 'sh688981',
  '中国国航': 'sh601111', '南方航空': 'sh600029', '东方雨虹': 'sz002271',
  '正泰电器': 'sh601877', '视源股份': 'sz002841',
  // ===== 港股 =====
  '腾讯控股': 'hk00700', '阿里巴巴': 'hk09988', '美团': 'hk03690',
  '小米集团': 'hk01810', '京东集团': 'hk09618', '百度集团': 'hk09888',
  '快手': 'hk01024', '哔哩哔哩': 'hk09626', '网易': 'hk09999',
  '商汤科技': 'hk00020', '金蝶国际': 'hk00268', '金山软件': 'hk03888',
  '联想集团': 'hk00992', '中芯国际港股': 'hk00981', '华虹半导体': 'hk01347',
  '微盟集团': 'hk02013', '明源云': 'hk00909',
  '比亚迪港股': 'hk01211', '理想汽车': 'hk02015', '蔚来': 'hk09866',
  '小鹏汽车': 'hk09868', '吉利汽车': 'hk00175', '长城汽车': 'hk02333',
  '广汽集团': 'hk02238', '东风集团': 'hk00489', '长安汽车港股': 'hk01138',
  '零跑汽车': 'hk09863', '哪吒汽车港股': 'hk01880',
  '汇丰控股': 'hk00005', '友邦保险': 'hk01299', '香港交易所': 'hk00388',
  '港交所': 'hk00388', '恒生银行': 'hk00011', '中银香港': 'hk02388',
  '中国平安港股': 'hk02318', '中国人寿港股': 'hk02628', '中国太保港股': 'hk02601',
  '中国人民保险': 'hk01339', '众安在线': 'hk06060',
  '中国移动': 'hk00941', '中国电信': 'hk00728', '中国联通港股': 'hk00762',
  '中国铁塔': 'hk00788', '中兴通讯港股': 'hk00763', '小米集团-W': 'hk01810',
  '长飞光纤': 'hk06869', '京信通信': 'hk02342', '中国通信服务': 'hk00552',
  '中国海洋石油': 'hk00883', '中国石油港股': 'hk00857', '中国石化港股': 'hk00386',
  '中海油田服务': 'hk02883', '中石化冠德': 'hk00934',
  '中国银行港股': 'hk03988', '建设银行港股': 'hk00939', '工商银行港股': 'hk01398',
  '农业银行港股': 'hk01288', '交通银行港股': 'hk03328', '邮储银行': 'hk01658',
  '招商银行港股': 'hk03968', '中信银行港股': 'hk00998', '民生银行港股': 'hk01988',
  '中国财险': 'hk02328',
  '华润啤酒': 'hk00291', '蒙牛乳业': 'hk02319', '农夫山泉': 'hk09633',
  '青岛啤酒港股': 'hk00168', '康师傅控股': 'hk00322', '中国飞鹤': 'hk06186',
  '海底捞': 'hk06862', '九毛九': 'hk09922', '呷哺呷哺港股': 'hk00520',
  '百威亚太': 'hk01876', '安踏体育': 'hk02020', '李宁': 'hk02331',
  '特步国际': 'hk01368', '361度': 'hk01361',
  '万科企业': 'hk02202', '碧桂园': 'hk02007', '融创中国': 'hk01918',
  '龙湖集团': 'hk00960', '华润置地': 'hk01109', '中海发展': 'hk00688',
  '保利物业': 'hk06049', '碧桂园服务': 'hk06098',
  '药明生物': 'hk02269', '百济神州': 'hk06160', '信达生物': 'hk01801',
  '君实生物': 'hk01877', '石药集团': 'hk01093', '中国生物制药': 'hk01177',
  '翰森制药': 'hk02080', '再鼎医药': 'hk09688', '康方生物': 'hk09926',
  '阿里健康': 'hk00241', '平安好医生': 'hk01833', '京东健康': 'hk06618',
  '美团-W': 'hk03690',
  '申洲国际': 'hk02313', '舜宇光学': 'hk02382', '瑞声科技': 'hk02018',
  '丘钛科技': 'hk01478', '比亚迪电子': 'hk00285', '富智康': 'hk02038',
  '中国宏桥': 'hk01378', '海螺水泥港股': 'hk00914', '紫金矿业港股': 'hk02899',
  '中国神华港股': 'hk01088', '兖矿能源': 'hk01171', '江西铜业': 'hk00358',
  '中信证券港股': 'hk06030', '华泰证券港股': 'hk06886',
  '中国电力': 'hk02380', '华能国际': 'hk00902', '中广核电力': 'hk01816',
  '新奥能源': 'hk02688', '华润电力': 'hk00836',
  '携程集团': 'hk09961', '同程旅行': 'hk00780', '复星旅游文化': 'hk01992',
  '金沙中国': 'hk01928', '银河娱乐': 'hk00027', '永利澳门': 'hk01128',
  '新濠博亚': 'hk00200',
  '中通快递': 'hk02057', '京东物流': 'hk02618', '菜鸟港股': 'hk02057',
  '极兔速递': 'hk01519',
  '海丰国际': 'hk01308', '东方海外国际': 'hk00316',
  '中国中药': 'hk00570', '同仁堂科技': 'hk01666',
  '中国烟草': 'hk00000', '思摩尔国际': 'hk06969',
  
  // ===== 热门ETF基金（50+只）=====
  // 宽基ETF
  '沪深300ETF': 'sh510300', '中证500ETF': 'sh510500', '创业板ETF': 'sz159915',
  '上证50ETF': 'sh510050', '中证1000ETF': 'sh512100', '科创50ETF': 'sh588000',
  '深证100ETF': 'sz159901', '中小板ETF': 'sz159902', '双创50ETF': 'sh588300',
  '创业板50ETF': 'sz159949', '上证180ETF': 'sh510180', '中证800ETF': 'sh515800',
  '国证2000ETF': 'sh560000', '中证2000ETF': 'sh563300', '富时中国A50ETF': 'sh510850',
  'MSCI中国A50ETF': 'sh560050', '北证50ETF': 'bj899050',
  // 行业ETF-科技
  '半导体ETF': 'sh512480', '芯片ETF': 'sh159995', '人工智能ETF': 'sh515980',
  '5GETF': 'sh515050', '通信ETF': 'sh515880', '计算机ETF': 'sh512720',
  '软件ETF': 'sh515230', '云计算ETF': 'sh516510', '大数据ETF': 'sh515400',
  '物联网ETF': 'sh516330', '机器人ETF': 'sh562500', '信创ETF': 'sh562030',
  // 行业ETF-新能源
  '新能源ETF': 'sh516160', '光伏ETF': 'sh515790', '新能源车ETF': 'sh515030',
  '碳中和ETF': 'sh516070', '锂电池ETF': 'sz159840', '储能ETF': 'sh516850',
  '电力ETF': 'sh562350',
  // 行业ETF-消费
  '消费ETF': 'sh159928', '食品饮料ETF': 'sh515170', '白酒ETF': 'sh512690',
  '医药ETF': 'sh512010', '医疗ETF': 'sh512170', '创新药ETF': 'sh515120',
  '中药ETF': 'sh560080', '养殖ETF': 'sh516670', '旅游ETF': 'sh516560',
  // 行业ETF-金融
  '银行ETF': 'sh512800', '证券ETF': 'sh512880', '保险ETF': 'sh512070',
  '金融ETF': 'sh510230', '房地产ETF': 'sh512200', '红利ETF': 'sh510880',
  '高股息ETF': 'sh563020',
  // 行业ETF-周期/制造
  '军工ETF': 'sh512660', '钢铁ETF': 'sh515210', '煤炭ETF': 'sh515220',
  '有色ETF': 'sh512400', '化工ETF': 'sh516020', '基建ETF': 'sh516950',
  '农业ETF': 'sh516550',
  // 跨境ETF
  '恒生ETF': 'sh159920', '恒生科技ETF': 'sh513180', '中概互联ETF': 'sh513050',
  '纳指ETF': 'sh513100', '标普500ETF': 'sh513500', '日经ETF': 'sh513880',
  '德国ETF': 'sh513030', '法国ETF': 'sh513080',
  // 商品/债券ETF
  '黄金ETF': 'sh518880', '豆粕ETF': 'sz159985', '有色金属ETF': 'sh512400',
  // 策略/主题ETF
  '红利低波ETF': 'sh512890', '质量成长ETF': 'sh560600', 'ESG ETF': 'sh560090',

  // ===== 热门可转债（30+只）=====
  '转债ETF': 'sh511380', '南银转债': 'sh113050', '兴业转债': 'sh113052',
  '中银转债': 'sh113055', '杭银转债': 'sh110079', '苏银转债': 'sh110053',
  '成银转债': 'sh113057', '青农转债': 'sh113053', '浦发转债': 'sh110059',
  '平银转债': 'sz127050', '南航转债': 'sz127033', '国泰转债': 'sh113048',
  '华安转债': 'sh113056', '中微转债': 'sh118013', '伯特转债': 'sh113633',
  '博杰转债': 'sz127067', '万兴转债': 'sz123141', '晶科转债': 'sh118025',
  '中矿转债': 'sz123149', '天铁转债': 'sz123145', '丰山转债': 'sh113630',
  '永东转债': 'sz128071', '润达转债': 'sh113648', '精测转债': 'sz123066',
  '华翔转债': 'sh113653', '欧22转债': 'sh113646', '鼎胜转债': 'sh113026',
  '金宏转债': 'sh118019', '伟测转债': 'sh118027', '海优转债': 'sh118008',
  '瑞达转债': 'sz127069', '力诺转债': 'sz123155',

  // ===== 基础设施REITs（10+只）=====
  '中金普洛斯REIT': 'sh508056', '博时招商REIT': 'sz180101',
  '红土盐田REIT': 'sz180301', '华夏中国交建REIT': 'sh508018',
  '富国首创REIT': 'sh508006', '东吴苏园REIT': 'sh508027',
  '中航首钢绿能REIT': 'sz180801', '鹏华广州广河REIT': 'sz180401',
  '平安广州广河REIT': 'sz180401', '国泰君安临港REIT': 'sh508025',
  '中金安徽交控REIT': 'sh508011', '华夏和达高科REIT': 'sh508028',
  '嘉实京东仓储REIT': 'sh508098', '中金厦门安居REIT': 'sh508058',
  '红土深圳安居REIT': 'sz180501', '华夏北京保障房REIT': 'sh508068',

  // ===== 北交所/新三板扩充（50+只）===== v5.12: 全部更新为920新代码段
  '每日互动': 'sz300766', '贝特瑞': 'bj920185', '连城数控': 'bj920368',
  '创远仪器': 'bj920961', '同辉信息': 'bj920090', '佳先股份': 'bj920489',
  '球冠电缆': 'bj920682', '广道高新': 'bj920680', '永顺生物': 'bj920729',
  '吉冈精密': 'bj920720', '虹安电子': 'bj920566', '流金科技': 'bj920021',
  '秉扬科技': 'bj920675', '中设咨询': 'bj920873', '德众汽车': 'bj920030',
  '利通科技': 'bj920225', '富士达': 'bj920640', '同力股份': 'bj920599',
  '长虹能源': 'bj920239', '恒光股份': 'sz301118',
  '云创数据': 'bj920305', '艾融软件': 'bj920799', '殷图网联': 'bj920508',
  '中航机电': 'sz002013', '鑫磊股份': 'sz301317', '天纺标': 'bj920753',
  '海达尔': 'bj920699', '明阳科技': 'bj920663',
  // 北交所扩充
  '锦波生物': 'bj920982', '曙光数创': 'bj920808', '民士达': 'bj920394',
  '华岭股份': 'bj920139', '诺思兰德': 'bj920047', '吉林碳谷': 'bj920077',
  '硅烷科技': 'bj920402', '惠丰钻石': 'bj920725', '科达自控': 'bj920932',
  '利君股份': 'sz002651', '恒合股份': 'bj920145', '朗鸿科技': 'bj920395',
  '丰光精密': 'bj920510', '志晟信息': 'bj920171', '三祥科技': 'bj920195',
  '华密新材': 'bj920247', '润农节水': 'bj920964', '长虹美菱': 'sz000521',
  '凯德石英': 'bj920179', '吉林敖东': 'sz000623', '中裕科技': 'bj920694',
  '雅葆轩': 'bj920357', '卓兆点胶': 'bj920026', '万源通': 'bj920060',
  '苏轴股份': 'bj920418', '格利尔': 'bj920641', '天马新材': 'bj920971',
  '泰鹏智能': 'bj920132', '康乐卫士': 'bj920575',


  // 常用A股扩充（交通运输/航空/旅游）
  '上海机场': 'sh600009', '白云机场': 'sh600004', '深圳机场': 'sz000089',
  '中国国航': 'sh601111', '南方航空': 'sh600029', '东方航空': 'sh600115',
  '海南航空': 'sh600221', '春秋航空': 'sh601021', '吉祥航空': 'sh603885',
  '中远海控': 'sh601919', '招商轮船': 'sh601872', '中远海能': 'sh600026',
  '中国交建': 'sh601800', '中国中铁': 'sh601390', '中国铁建': 'sh601186',
  '京沪高铁': 'sh601816', '大秦铁路': 'sh601006', '广深铁路': 'sh601333',
  // 常用A股（消费/医药/地产）
  '拓尔思': 'sz300229', '中国中免': 'sh601888', '王府井': 'sh600859',
  '永辉超市': 'sh601933', '苏宁易购': 'sz002024', '国美零售': 'sz002024',
  '保利发展': 'sh600048', '万科A': 'sz000002', '招商蛇口': 'sz001979',
  '金地集团': 'sh600383', '绿城中国': 'sh600007', '华侨城': 'sz000069',
  '融创中国': 'sz001519', '华润置地': 'sh600919', '龙湖集团': 'sz000961',
  '片仔癀': 'sh600436', '云南白药': 'sz000538', '同仁堂': 'sh600085',
  '华东医药': 'sz000963', '复星医药': 'sh600196', '药明康德': 'sh603259',
  '智飞生物': 'sz300122', '长春高新': 'sz000661', '以岭药业': 'sz002603',
  '康泰生物': 'sz300601', '华兰生物': 'sz002007', '天坛生物': 'sh600161',
  // 常用A股（能源/电力/公用事业）
  '中国神华': 'sh601088', '兖矿能源': 'sh600188', '中煤能源': 'sh601898',
  '陕西煤业': 'sh601225', '山西焦煤': 'sz000983', '潞安环能': 'sh601699',
  '国电电力': 'sh600795', '华能国际': 'sh600011', '大唐发电': 'sh601991',
  '华电国际': 'sh600027', '川投能源': 'sh600674', '粤电力': 'sz000539',
  '长江电力': 'sh600900', '华能水电': 'sh600025', '国投电力': 'sh600886',
  '三峡能源': 'sh600905', '龙源电力': 'sz001289', '节能风电': 'sh601016',
  '中国核电': 'sh601985', '中国广核': 'sz003816', '福能股份': 'sh600483',
  // 常用A股（科技/通信/软件）
  '海南华铁': 'sz000409', '拓尔思': 'sz300229', '科大讯飞': 'sz002230', '用友网络': 'sh600588',
  '金蝶国际': 'sh600588', '金山办公': 'sh688111', '广联达': 'sz002410',
  '紫光股份': 'sz000938', '浪潮信息': 'sz000977', '中科曙光': 'sh603019',
  '深信服': 'sz300454', '启明星辰': 'sz002439', '安恒信息': 'sh688023',
  '奇安信': 'sh688561', '三六零': 'sh601360', '天融信': 'sz002212',
  '中科创达': 'sz300496', '恒生电子': 'sh600570', '同花顺': 'sz300033',
  '东方国信': 'sz300166', '汉得信息': 'sz300170', '宝信软件': 'sh600845',
  '润和软件': 'sz300339', '软通动力': 'sz301236', '中国软件': 'sh600536',
  '太极股份': 'sz002368', '南大光电': 'sz300346', '北方华创': 'sz002371',
  // 常用A股（金融/保险）
  '中信证券': 'sh600030', '华泰证券': 'sh601688', '国泰君安': 'sh601211',
  '海通证券': 'sh600837', '广发证券': 'sz000776', '中金公司': 'sh601995',
  '东方证券': 'sh600958', '光大证券': 'sh601788', '招商证券': 'sh600999',
  '中国银河': 'sh601881', '长江证券': 'sz000783', '国元证券': 'sz000728',
  '中国人保': 'sh601319', '新华保险': 'sh601336', '中国太保': 'sh601601',
  '天风证券': 'sh601162', '中银证券': 'sh601696', '东吴证券': 'sh601555',
  // 常用A股（军工）
  '中航沈飞': 'sh600760', '航发动力': 'sh600893', '中航西飞': 'sz000768',
  '中航光电': 'sz002179', '紫光国微': 'sz002049', '中航电子': 'sh600372',
  '航天电器': 'sz002025', '中国卫星': 'sh600118', '航天科技': 'sz000901',
  '北方导航': 'sh600435', '中直股份': 'sh600038', '洪都航空': 'sh600316',
  '振华科技': 'sz000733', '景嘉微': 'sz300474', '睿创微纳': 'sh688002',
  // 常用A股（汽车/机械/制造）
  '上汽集团': 'sh600104', '长城汽车': 'sh601633', '长安汽车': 'sz000625',
  '广汽集团': 'sh601238', '比亚迪': 'sz002594', '赛力斯': 'sh601127',
  '理想汽车': 'sz002459', '小鹏汽车': 'sz009868', '蔚来汽车': 'sz09866',
  '潍柴动力': 'sz000338', '三一重工': 'sh600031', '徐工机械': 'sz000425',
  '中联重科': 'sz000157', '柳工': 'sz000528', '中国中车': 'sh601766',
  '福耀玻璃': 'sh600660', '华域汽车': 'sh600741', '均胜电子': 'sh600699',
  // 常用A股（食品/农业）
  '贵州茅台': 'sh600519', '五粮液': 'sz000858', '泸州老窖': 'sz000568',
  '山西汾酒': 'sh600809', '洋河股份': 'sz002304', '古井贡酒': 'sz000596',
  '伊利股份': 'sh600887', '蒙牛乳业': 'hk02319', '双汇发展': 'sz000895',
  '海天味业': 'sh603288', '中炬高新': 'sh600872', '涪陵榨菜': 'sz002507',
  '洽洽食品': 'sz002557', '良品铺子': 'sh603719', '三只松鼠': 'sz300783',
  '绝味食品': 'sh603517', '安井食品': 'sh603345', '温氏股份': 'sz300498',
  '牧原股份': 'sz002714', '新希望': 'sz000876', '正邦科技': 'sz002157',
  // 常用A股（电子/半导体/光电）
  '京东方A': 'sz000725', 'TCL科技': 'sz000100', '深天马': 'sz000050',
  '韦尔股份': 'sh603501', '卓胜微': 'sz300782', '兆易创新': 'sh603986',
  '圣邦股份': 'sz300661', '澜起科技': 'sh688008', '长电科技': 'sh600584',
  '通富微电': 'sz002156', '华天科技': 'sz002185', '士兰微': 'sh600460',
  '闻泰科技': 'sh600745', '立讯精密': 'sz002475', '歌尔股份': 'sz002241',
  '蓝思科技': 'sz300433', '德赛电池': 'sz000049', '欣旺达': 'sz300207',
  // 常用A股（互联网/传媒/游戏）
  '三七互娱': 'sz002555', '完美世界': 'sz002624', '巨人网络': 'sz002558',
  '昆仑万维': 'sz300418', '世纪华通': 'sz002602', '恺英网络': 'sz002517',
  '芒果超媒': 'sz300413', '分众传媒': 'sz002027', '光线传媒': 'sz300251',
  '万达电影': 'sz002739', '华谊兄弟': 'sz300027', '中文在线': 'sz300364',
  // 新股/次新股
  'N中芯': 'sh688981', 'N华大': 'sh688036', '华润微': 'sh688396',
  '中微公司': 'sh688012', '芯原股份': 'sh688521', '寒武纪': 'sh688256',
  '地平线': 'sh688702', '壁仞科技': 'sh688385',

    // 港股通热门
  '恒安国际': 'hk01044', '维达国际': 'hk03331', '敏华控股': 'hk01999',
  '蒙牛': 'hk02319', '创科实业': 'hk00669', '耐世特': 'hk01579',
  // ===== 美股 =====
  '苹果': 'usAAPL', '微软': 'usMSFT', '谷歌': 'usGOOGL',
  '亚马逊': 'usAMZN', 'Meta': 'usMETA', '特斯拉': 'usTSLA',
  '英伟达': 'usNVDA', '台积电': 'usTSM', '奈飞': 'usNFLX',
  '阿里巴巴美股': 'usBABA', '京东美股': 'usJD', '拼多多': 'usPDD',
  '百度美股': 'usBIDU', '网易美股': 'usNTES', '哔哩哔哩美股': 'usBILI',
  '蔚来美股': 'usNIO', '理想美股': 'usLI', '小鹏美股': 'usXPEV',
  '富途控股': 'usFUTU', '老虎证券': 'usTIGR', '携程美股': 'usTCOM',
  '名创优品': 'usMNSO', '知乎': 'usZH', '微博': 'usWB',
  '贝壳': 'usBEKE', '叮咚买菜': 'usDDL', '雾芯科技': 'usRLX',
  '中芯国际美股': 'usSMIC', '华住集团': 'usHTHT',
  '好未来': 'usTAL', '新东方': 'usEDU', '高途': 'usGOTU',

};

// 反转映射：代码 -> 名称
const CODE_TO_NAME = {};
Object.entries(STOCK_MAP).forEach(([name, code]) => { CODE_TO_NAME[code] = name; });

// ============================================================
// 3. Utils - 工具函数
// ============================================================
const Utils = {
  /** v4.4 P31: 日期格式标准化（兼容 YYYY-MM-DD / YYYYMMDD / YYYY/MM/DD） */
  normalizeDate(d) {
    if (!d) return '';
    const s = String(d).trim();
    if (s.includes('-')) return s.length >= 10 ? s.substring(0, 10) : s;
    if (s.includes('/')) return s.substring(0, 4) + '-' + s.substring(5, 7) + '-' + s.substring(8, 10);
    if (s.length === 8) return s.substring(0, 4) + '-' + s.substring(4, 6) + '-' + s.substring(6, 8);
    return s;
  },

  /** 将ArrayBuffer从GBK转为UTF-8字符串（腾讯API必须） */
  gbkToUtf8(arrayBuffer) {
    const decoder = new TextDecoder('gbk');
    return decoder.decode(arrayBuffer);
  },

  /** 解析腾讯行情数据（qt.gtimg.cn格式）
   * 字段说明：f[1]名称 f[2]代码 f[3]现价 f[4]昨收 f[5]今开 f[6]成交量(手)
   * f[30]时间 f[31]涨跌额 f[32]涨跌幅 f[33]最高 f[34]最低
   * f[35]价格/成交量 f[36]成交量(手) f[37]成交额(万) f[38]换手率
   * f[39]市盈率 f[44]流通市值(亿) f[45]总市值(亿) f[46]市净率
   * f[43]振幅 f[49]涨停价 f[41]跌停价
   */
  parseTencentQuote(text) {
    const varMatch = text.match(/v_([a-z]{2})(\d+)="(.+)"/);
    if (!varMatch) return null;
    const marketPrefix = varMatch[1];
    const f = varMatch[3].split('~');
    if (f.length < 45) return null;
    const isHK = marketPrefix === 'hk';
    const price = +f[3];
    const prevClose = +f[4];
    // 计算涨跌额和涨跌幅（作为备用）
    const calcChange = price - prevClose;
    const calcChangePct = prevClose > 0 ? (calcChange / prevClose * 100) : 0;
    // 港股字段位置与A股不同：f[37]单位为元（A股为万元），f[6]单位为股（A股为手）
    // 港股PB不在f[46]（该处为英文简称），做数字兜底；换手率f[38]港股为0，用成交量/股本估算兜底
    const rawAmount = +f[37] || 0;
    const rawVolume = +f[6] || 0;
    const numOrZero = v => { const n = +v; return isFinite(n) ? n : 0; };
    return {
      name: f[1],
      code: f[2],
      isHK: isHK,
      price: price,
      prevClose: prevClose,
      open: +f[5],
      volume: isHK ? rawVolume / 100 : rawVolume, // 统一换算为「手」（港股1手=100股近似，仅用于展示量级）
      volumeShares: rawVolume,                     // 原始股数（港股）
      buyVol: +f[7] || 0,
      sellVol: +f[8] || 0,
      high: +f[33] || price,
      low: +f[34] || price,
      change: +f[31] || calcChange,
      changePct: +f[32] || calcChangePct,
      turnover: (() => {
        const t = numOrZero(f[38]);
        if (t > 0) return t;
        // 港股f[38]恒为0：用 成交量(股)÷流通股本(股) 估算，流通股本≈流通市值(亿港元)÷现价
        if (isHK && rawVolume > 0 && price > 0) {
          const circCapYi = numOrZero(f[44]);
          if (circCapYi > 0) {
            const est = rawVolume / (circCapYi * 1e8 / price) * 100;
            if (est > 0 && est < 100) return +est.toFixed(2);
          }
        }
        return 0;
      })(), // 换手率（港股按成交量/流通股本估算）
      pe: numOrZero(f[39]),       // 市盈率
      pb: isHK ? numOrZero(f[59]) : numOrZero(f[46]), // 市净率（A股f[46]；港股f[46]为英文简称，PB在f[59]）
      amount: isHK ? rawAmount / 10000 : rawAmount, // 统一为「万元」
      marketCap: numOrZero(f[45]), // 总市值（亿）
      circCap: numOrZero(f[44]),   // 流通市值（亿）
      amplitude: numOrZero(f[43]) || (prevClose > 0 ? ((+f[33] - +f[34]) / prevClose * 100) : 0),
      time: f[30] || '',
    };
  },

  /** 格式化金额 */
  formatMoney(val, unit = '亿') {
    if (isNaN(val) || val === 0) return '--';
    if (unit === '亿') return (val / 1e8).toFixed(2) + '亿';
    if (unit === '万') return (val / 1e4).toFixed(2) + '万';
    return val.toFixed(2);
  },

  formatAmount(val) {
    if (isNaN(val)) return '--';
    if (val >= 1e8) return (val / 1e8).toFixed(2) + '亿';
    if (val >= 1e4) return (val / 1e4).toFixed(0) + '万';
    return val.toFixed(2);
  },

  /** 格式化涨跌颜色 */
  colorClass(val) {
    if (val > 0) return 'color-up';
    if (val < 0) return 'color-down';
    return 'color-flat';
  },

  /** 格式化涨跌文字 */
  formatChange(val, pct) {
    if (isNaN(val)) return '--';
    const sign = val > 0 ? '+' : '';
    return `${sign}${val.toFixed(2)}  ${sign}${pct.toFixed(2)}%`;
  },

  /** 获取股票代码前缀 */
  getMarketPrefix(code) {
    if (code.startsWith('6') || code.startsWith('sh')) return 'sh';
    return 'sz';
  },

  /** 规范化股票代码（统一为sh/sz/hk/us+代码） */
  normalizeCode(code) {
    code = code.trim().toLowerCase();
    if (/^(sh|sz|bj)\d{6}$/.test(code)) return code;
    if (/^hk\d{5}$/.test(code)) return code;
    if (/^us[a-z]+$/i.test(code)) return code;
    // hk前缀但位数不足5位（如 hk981 / hk0981）：补0到5位（腾讯接口要求5位，4位返回pv_none_match）
    let hm = code.match(/^hk(\d{1,5})$/);
    if (hm) return 'hk' + hm[1].padStart(5, '0');
    // 纯4-5位数字：港股代码（A股/ETF均为6位不冲突），4位补0
    if (/^\d{4,5}$/.test(code)) return 'hk' + code.padStart(5, '0');
    if (/^\d{6}$/.test(code)) {
      // 北交所/新三板：8开头、4开头（43/83等）、920开头（北交所新代码段）
      if (code.startsWith('8') || code.startsWith('920') || code.startsWith('43') || code.startsWith('40') || code.startsWith('41') || code.startsWith('42')) return 'bj' + code;
      // 沪市ETF/REITs（51/508/56开头，588为科创板ETF、580为科创板权证类）
      if (code.startsWith('51') || code.startsWith('508') || code.startsWith('56') || code.startsWith('588') || code.startsWith('580')) return 'sh' + code;
      // 深市ETF/可转债
      if (code.startsWith('15') || code.startsWith('12') || code.startsWith('16')) return 'sz' + code;
      // 沪市主板/科创板/可转债（6开头=主板，688/689=科创板，9开头=沪市B股）
      if (code.startsWith('6') || code.startsWith('688')) return 'sh' + code;
      // 沪市可转债 11开头
      if (code.startsWith('11')) return 'sh' + code;
      // 其余0/3开头为深市
      return 'sz' + code;
    }
    return null;
  },

  /** 显示Toast提示 */
  toast(msg, duration = 2000) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), duration);
  },

  /** v4.4 P33: 复制文本到剪贴板（兼容 navigator.clipboard 和 execCommand） */
  copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        Utils.toast('已复制：' + text);
      }).catch(() => {
        Utils._fallbackCopy(text);
      });
    } else {
      Utils._fallbackCopy(text);
    }
  },
  _fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      Utils.toast('已复制：' + text);
    } catch(e) {
      Utils.toast('复制失败，请手动复制');
    }
    document.body.removeChild(ta);
  },

  /** 计算移动平均 */
  calcMA(closes, period) {
    if (closes.length < period) return null;
    const slice = closes.slice(-period);
    return slice.reduce((a, b) => a + b, 0) / period;
  },

  /** 计算EMA */
  calcEMA(data, period) {
    if (data.length < period) return [];
    const k = 2 / (period + 1);
    const ema = [data.slice(0, period).reduce((a, b) => a + b, 0) / period];
    for (let i = period; i < data.length; i++) {
      ema.push(data[i] * k + ema[ema.length - 1] * (1 - k));
    }
    return ema;
  },

  /** 计算MACD */
  calcMACD(closes) {
    if (closes.length < 26) return { dif: 0, dea: 0, macd: 0 };
    const ema12 = this.calcEMA(closes, 12);
    const ema26 = this.calcEMA(closes, 26);
    const len = Math.min(ema12.length, ema26.length);
    const dif = [];
    for (let i = 0; i < len; i++) {
      dif.push(ema12[ema12.length - len + i] - ema26[ema26.length - len + i]);
    }
    const dea = this.calcEMA(dif, 9);
    const lastDIF = dif[dif.length - 1] || 0;
    const lastDEA = dea.length > 0 ? dea[dea.length - 1] : 0;
    return { dif: lastDIF, dea: lastDEA, macd: (lastDIF - lastDEA) * 2 };
  },

  /** 计算RSI */
  calcRSI(closes, period = 14) {
    if (closes.length < period + 1) return 50;
    let gains = 0, losses = 0;
    for (let i = closes.length - period; i < closes.length; i++) {
      const diff = closes[i] - closes[i - 1];
      if (diff > 0) gains += diff;
      else losses -= diff;
    }
    if (losses === 0) return 100;
    const rs = (gains / period) / (losses / period);
    return 100 - 100 / (1 + rs);
  },

  /** 计算KDJ指标（9,3,3） */
  calcKDJ(closes, n = 9) {
    if (closes.length < n + 2) return { k: 50, d: 50, j: 50 };
    let rsvArr = [];
    for (let i = n - 1; i < closes.length; i++) {
      const slice = closes.slice(i - n + 1, i + 1);
      const low = Math.min(...slice);
      const high = Math.max(...slice);
      const rsv = high === low ? 50 : (closes[i] - low) / (high - low) * 100;
      rsvArr.push(rsv);
    }
    let k = 50, d = 50;
    for (const rsv of rsvArr) {
      k = 2 / 3 * k + 1 / 3 * rsv;
      d = 2 / 3 * d + 1 / 3 * k;
    }
    const j = 3 * k - 2 * d;
    return { k, d, j };
  },

  /** 计算KDJ指标（使用高低收盘价，更精确） */
  calcKDJ_HLC(closes, highs, lows, n = 9) {
    if (closes.length < n + 2) return { k: 50, d: 50, j: 50 };
    let k = 50, d = 50;
    for (let i = n - 1; i < closes.length; i++) {
      let low = Infinity, high = -Infinity;
      for (let j = i - n + 1; j <= i; j++) {
        if (lows[j] < low) low = lows[j];
        if (highs[j] > high) high = highs[j];
      }
      const rsv = high === low ? 50 : (closes[i] - low) / (high - low) * 100;
      k = 2 / 3 * k + 1 / 3 * rsv;
      d = 2 / 3 * d + 1 / 3 * k;
    }
    return { k, d, j: 3 * k - 2 * d };
  },

  /** 计算BOLL（20,2），返回最新值 */
  calcBOLL(closes, period = 20, multiplier = 2) {
    if (closes.length < period) return { mid: 0, upper: 0, lower: 0, width: 0, pctB: 50 };
    const slice = closes.slice(-period);
    const mid = slice.reduce((a, b) => a + b, 0) / period;
    let variance = 0;
    for (const c of slice) variance += (c - mid) ** 2;
    const std = Math.sqrt(variance / period);
    const upper = mid + multiplier * std;
    const lower = mid - multiplier * std;
    const current = closes[closes.length - 1];
    const width = upper > lower ? ((upper - lower) / mid * 100) : 0;
    const pctB = upper > lower ? ((current - lower) / (upper - lower) * 100) : 50;
    return { mid: +mid.toFixed(2), upper: +upper.toFixed(2), lower: +lower.toFixed(2), width: +width.toFixed(1), pctB: +pctB.toFixed(1) };
  },

  /** 计算DMI（14），返回最新值 */
  calcDMI(highs, lows, closes, period = 14) {
    const series = this.calcDMISeries(highs, lows, closes, period);
    const n = closes.length;
    const last = n - 1;
    const pdi = series.pdi[last] || 0;
    const mdi = series.mdi[last] || 0;
    const adx = series.adx[last] || 0;
    return { pdi: +pdi.toFixed(1), mdi: +mdi.toFixed(1), adx: +adx.toFixed(1) };
  },

  /** 计算CCI（14），返回最新值 */
  calcCCI(highs, lows, closes, period = 14) {
    const series = this.calcCCISeries(highs, lows, closes, period);
    const val = series[closes.length - 1];
    return val !== null && val !== undefined ? +val.toFixed(1) : 0;
  },

  /** 计算WR（威廉指标，14日） */
  calcWR(highs, lows, closes, period = 14) {
    if (closes.length < period) return 50;
    let high = -Infinity, low = Infinity;
    for (let i = closes.length - period; i < closes.length; i++) {
      if (highs[i] > high) high = highs[i];
      if (lows[i] < low) low = lows[i];
    }
    if (high === low) return 50;
    return +((high - closes[closes.length - 1]) / (high - low) * 100).toFixed(1);
  },

  /** 计算ATR（14日平均真实波幅） */
  calcATR(highs, lows, closes, period = 14) {
    if (closes.length < period + 1) return 0;
    let sum = 0;
    for (let i = closes.length - period; i < closes.length; i++) {
      const tr = Math.max(
        highs[i] - lows[i],
        Math.abs(highs[i] - closes[i - 1]),
        Math.abs(lows[i] - closes[i - 1])
      );
      sum += tr;
    }
    return +(sum / period).toFixed(3);
  },

  /** 计算VWAP（成交量加权平均价） */
  calcVWAP(klines, period) {
    const slice = klines.slice(-(period || klines.length));
    let sumPV = 0, sumV = 0;
    for (const k of slice) {
      const typ = (k.open + k.high + k.low + k.close) / 4;
      sumPV += typ * k.volume;
      sumV += k.volume;
    }
    return sumV > 0 ? +(sumPV / sumV).toFixed(2) : 0;
  },

  /** 计算EMA序列（返回与输入等长的数组，前period-1项为null） */
  calcEMASeries(data, period) {
    const result = new Array(data.length).fill(null);
    if (data.length < period) return result;
    const k = 2 / (period + 1);
    let ema = data.slice(0, period).reduce((a, b) => a + b, 0) / period;
    result[period - 1] = ema;
    for (let i = period; i < data.length; i++) {
      ema = data[i] * k + ema * (1 - k);
      result[i] = ema;
    }
    return result;
  },

  /** 计算MA序列（返回与输入等长的数组，前period-1项为null） */
  calcMASeries(data, period) {
    const result = new Array(data.length).fill(null);
    if (data.length < period) return result;
    let sum = 0;
    for (let i = 0; i < period; i++) sum += data[i];
    result[period - 1] = sum / period;
    for (let i = period; i < data.length; i++) {
      sum = sum - data[i - period] + data[i];
      result[i] = sum / period;
    }
    return result;
  },

  /** 计算MACD序列（12,26,9），返回等长dif/dea/macd数组，前段为null */
  calcMACDSeries(closes) {
    const n = closes.length;
    const empty = () => new Array(n).fill(null);
    if (n < 26) return { dif: empty(), dea: empty(), macd: empty() };
    const ema12 = this.calcEMASeries(closes, 12);
    const ema26 = this.calcEMASeries(closes, 26);
    const dif = empty();
    for (let i = 25; i < n; i++) {
      if (ema12[i] !== null && ema26[i] !== null) dif[i] = ema12[i] - ema26[i];
    }
    // DEA是DIF的9日EMA，以首个有效DIF为种子
    const dea = empty();
    let ema = null;
    const k = 2 / (9 + 1);
    for (let i = 0; i < n; i++) {
      if (dif[i] == null) continue;
      if (ema === null) ema = dif[i];
      else ema = dif[i] * k + ema * (1 - k);
      dea[i] = ema;
    }
    const macd = empty();
    for (let i = 0; i < n; i++) {
      if (dif[i] !== null && dea[i] !== null) macd[i] = (dif[i] - dea[i]) * 2;
    }
    return { dif, dea, macd };
  },

  /** 计算KDJ序列（9,3,3），返回等长K/D/J数组，前段为null */
  calcKDJSeries(closes, highs, lows, n = 9) {
    const len = closes.length;
    const empty = () => new Array(len).fill(null);
    if (len < n) return { k: empty(), d: empty(), j: empty() };
    const kArr = empty(), dArr = empty(), jArr = empty();
    let k = 50, d = 50, started = false;
    for (let i = n - 1; i < len; i++) {
      let low = Infinity, high = -Infinity;
      for (let j = i - n + 1; j <= i; j++) {
        if (lows[j] < low) low = lows[j];
        if (highs[j] > high) high = highs[j];
      }
      const rsv = high === low ? 50 : (closes[i] - low) / (high - low) * 100;
      k = 2 / 3 * k + 1 / 3 * rsv;
      d = 2 / 3 * d + 1 / 3 * k;
      kArr[i] = k; dArr[i] = d; jArr[i] = 3 * k - 2 * d;
      started = true;
    }
    return { k: kArr, d: dArr, j: jArr };
  },

  /** 计算RSI序列，返回等长数组，前段为null */
  calcRSISeries(closes, period = 14) {
    const len = closes.length;
    const result = new Array(len).fill(null);
    if (len < period + 1) return result;
    let gainSum = 0, lossSum = 0;
    for (let i = 1; i <= period; i++) {
      const diff = closes[i] - closes[i - 1];
      if (diff >= 0) gainSum += diff; else lossSum -= diff;
    }
    let avgGain = gainSum / period, avgLoss = lossSum / period;
    result[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    for (let i = period + 1; i < len; i++) {
      const diff = closes[i] - closes[i - 1];
      const gain = diff > 0 ? diff : 0;
      const loss = diff < 0 ? -diff : 0;
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
      result[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    }
    return result;
  },

  /** 计算布林带BOLL序列（20,2），返回等长mid/upper/lower数组，前段为null */
  calcBOLLSeries(closes, period = 20, multiplier = 2) {
    const len = closes.length;
    const empty = () => new Array(len).fill(null);
    if (len < period) return { mid: empty(), upper: empty(), lower: empty() };
    const mid = this.calcMASeries(closes, period);
    const upper = empty(), lower = empty();
    for (let i = period - 1; i < len; i++) {
      const m = mid[i];
      let variance = 0;
      for (let j = i - period + 1; j <= i; j++) {
        variance += (closes[j] - m) ** 2;
      }
      const std = Math.sqrt(variance / period);
      upper[i] = m + multiplier * std;
      lower[i] = m - multiplier * std;
    }
    return { mid, upper, lower };
  },

  /** v4.4-P8: 计算CCI（顺势指标）序列，返回等长数组，前段为null */
  calcCCISeries(highs, lows, closes, period = 14) {
    const len = closes.length;
    const result = new Array(len).fill(null);
    if (len < period) return result;
    // 典型价格 TP = (H+L+C)/3
    const tp = new Array(len);
    for (let i = 0; i < len; i++) {
      tp[i] = (highs[i] + lows[i] + closes[i]) / 3;
    }
    // CCI = (TP - MA(TP, N)) / (0.015 * MD)
    // MD = 平均绝对偏差
    const maTp = this.calcMASeries(tp, period);
    for (let i = period - 1; i < len; i++) {
      let md = 0;
      for (let j = i - period + 1; j <= i; j++) {
        md += Math.abs(tp[j] - maTp[i]);
      }
      md /= period;
      if (md > 0) {
        result[i] = (tp[i] - maTp[i]) / (0.015 * md);
      } else {
        result[i] = 0;
      }
    }
    return result;
  },

  /** v4.4-P8: 计算DMI（趋向指标）序列，返回 {pdi, mdi, adx, adxr} */
  calcDMISeries(highs, lows, closes, period = 14) {
    const len = closes.length;
    const empty = () => new Array(len).fill(null);
    if (len < period + 1) return { pdi: empty(), mdi: empty(), adx: empty(), adxr: empty() };
    
    const pdi = empty();
    const mdi = empty();
    const adx = empty();
    const adxr = empty();
    
    // 计算 +DM, -DM, TR
    const plusDm = new Array(len).fill(0);
    const minusDm = new Array(len).fill(0);
    const tr = new Array(len).fill(0);
    
    for (let i = 1; i < len; i++) {
      const upMove = highs[i] - highs[i - 1];
      const downMove = lows[i - 1] - lows[i];
      
      if (upMove > downMove && upMove > 0) {
        plusDm[i] = upMove;
      } else {
        plusDm[i] = 0;
      }
      
      if (downMove > upMove && downMove > 0) {
        minusDm[i] = downMove;
      } else {
        minusDm[i] = 0;
      }
      
      const hl = highs[i] - lows[i];
      const hc = Math.abs(highs[i] - closes[i - 1]);
      const lc = Math.abs(lows[i] - closes[i - 1]);
      tr[i] = Math.max(hl, hc, lc);
    }
    
    // 平滑计算（EMA方式近似，使用Wilder平滑）
    let sumPlusDm = 0, sumMinusDm = 0, sumTr = 0;
    for (let i = 1; i <= period; i++) {
      sumPlusDm += plusDm[i];
      sumMinusDm += minusDm[i];
      sumTr += tr[i];
    }
    
    const dx = new Array(len).fill(null);
    
    if (sumTr > 0) {
      pdi[period] = 100 * sumPlusDm / sumTr;
      mdi[period] = 100 * sumMinusDm / sumTr;
      const diDiff = Math.abs(pdi[period] - mdi[period]);
      const diSum = pdi[period] + mdi[period];
      dx[period] = diSum > 0 ? 100 * diDiff / diSum : 0;
    }
    
    // Wilder平滑后续值
    for (let i = period + 1; i < len; i++) {
      sumPlusDm = sumPlusDm - sumPlusDm / period + plusDm[i];
      sumMinusDm = sumMinusDm - sumMinusDm / period + minusDm[i];
      sumTr = sumTr - sumTr / period + tr[i];
      
      if (sumTr > 0) {
        pdi[i] = 100 * sumPlusDm / sumTr;
        mdi[i] = 100 * sumMinusDm / sumTr;
        const diDiff = Math.abs(pdi[i] - mdi[i]);
        const diSum = pdi[i] + mdi[i];
        dx[i] = diSum > 0 ? 100 * diDiff / diSum : 0;
      } else {
        pdi[i] = 0;
        mdi[i] = 0;
        dx[i] = 0;
      }
    }
    
    // 计算ADX（DX的period日平滑）
    // 第一个ADX值为前period个DX的平均
    let sumDx = 0;
    let dxCount = 0;
    for (let i = period; i < 2 * period && i < len; i++) {
      if (dx[i] != null) {
        sumDx += dx[i];
        dxCount++;
      }
    }
    if (dxCount > 0) {
      const firstAdxIdx = Math.min(2 * period - 1, len - 1);
      adx[firstAdxIdx] = sumDx / dxCount;
      
      for (let i = firstAdxIdx + 1; i < len; i++) {
        adx[i] = (adx[i - 1] * (period - 1) + dx[i]) / period;
      }
    }
    
    // ADXR = (当前ADX + 前period日ADX) / 2
    for (let i = 2 * period + period - 1; i < len; i++) {
      const prevAdx = adx[i - period];
      if (prevAdx != null && adx[i] != null) {
        adxr[i] = (adx[i] + prevAdx) / 2;
      }
    }
    
    return { pdi, mdi, adx, adxr };
  },

  /** 计算VWAP（主力成本估算） */
  calcVWAP(klines) {
    if (!klines || klines.length === 0) return 0;
    let totalAmt = 0, totalVol = 0;
    klines.forEach(k => {
      const price = (k[1] + k[2] + k[3] + k[4]) / 4; // (开+高+低+收)/4
      totalAmt += price * k[5];
      totalVol += k[5];
    });
    return totalVol > 0 ? totalAmt / totalVol : 0;
  },

  /** 计算支撑位和压力位 */
  calcSupportResistance(klines, currentPrice) {
    if (!klines || klines.length < 5) return { support: 0, resistance: 0 };
    const recent = klines.slice(-20);
    // 兼容数组格式和对象格式
    const getLow = k => Array.isArray(k) ? k[3] : (k.low || 0);
    const getHigh = k => Array.isArray(k) ? k[2] : (k.high || 0);
    const getClose = k => Array.isArray(k) ? k[4] : (k.close || 0);
    
    const lows = recent.map(getLow).filter(v => v > 0);
    const highs = recent.map(getHigh).filter(v => v > 0);
    
    if (lows.length === 0 || highs.length === 0) return { support: 0, resistance: 0 };
    
    // 支撑位：近期最低价
    const support = Math.min(...lows) * 1.005;
    // 压力位：近期最高价
    const resistance = Math.max(...highs) * 0.995;
    
    return { support: +support.toFixed(2), resistance: +resistance.toFixed(2) };
  },

  /**
   * 筹码结构分析（基于N日K线成交量价分布估算）
   * @param {Array} klines K线数组（对象格式 {date,open,high,low,close,volume}）
   * @param {number} currentPrice 当前价
   * @returns {Object} {profitRatio, avgCost, concentration, concentration90, concentration70, avgCostDeviation, supportChip, resistanceChip, pressureDistance, peakPrice, belowRatio}
   */
  calcChipDistribution(klines, currentPrice) {
    if (!klines || klines.length < 10 || !currentPrice || currentPrice <= 0) {
      return { profitRatio: 50, avgCost: 0, concentration: 0, concentration90: 0, concentration70: 0, avgCostDeviation: 0, supportChip: 0, resistanceChip: 0, pressureDistance: 0, belowRatio: 50, peakPrice: 0 };
    }
    // 使用近60日K线（若不足则全部）
    const period = klines.slice(-60);
    // 价格区间
    let pMin = Infinity, pMax = -Infinity;
    period.forEach(k => {
      if (k.low < pMin) pMin = k.low;
      if (k.high > pMax) pMax = k.high;
    });
    if (pMin >= pMax) return { profitRatio: 50, avgCost: 0, concentration: 0, supportChip: 0, resistanceChip: 0, pressureDistance: 0, belowRatio: 50 };

    // 分50个价格桶
    const BUCKETS = 50;
    const step = (pMax - pMin) / BUCKETS;
    const bins = new Array(BUCKETS).fill(0);
    let totalVol = 0;
    let weightedPrice = 0;
    period.forEach(k => {
      // 当日典型价格
      const typ = (k.open + k.high + k.low + k.close) / 4;
      let idx = Math.floor((typ - pMin) / step);
      if (idx < 0) idx = 0;
      if (idx >= BUCKETS) idx = BUCKETS - 1;
      // 成交量分布到 [low, high] 区间的桶
      const loIdx = Math.max(0, Math.floor((k.low - pMin) / step));
      const hiIdx = Math.min(BUCKETS - 1, Math.floor((k.high - pMin) / step));
      const span = Math.max(1, hiIdx - loIdx + 1);
      for (let bi = loIdx; bi <= hiIdx; bi++) {
        bins[bi] += k.volume / span;
      }
      totalVol += k.volume;
      weightedPrice += typ * k.volume;
    });
    if (totalVol === 0) return { profitRatio: 50, avgCost: 0, concentration: 0, concentration90: 0, concentration70: 0, avgCostDeviation: 0, supportChip: 0, resistanceChip: 0, pressureDistance: 0, belowRatio: 50, peakPrice: 0 };

    const avgCost = weightedPrice / totalVol;

    // 获利盘比例：价格低于当前价的桶的成交量占比
    let belowVol = 0;
    for (let i = 0; i < BUCKETS; i++) {
      const bucketPrice = pMin + (i + 0.5) * step;
      if (bucketPrice < currentPrice) belowVol += bins[i];
    }
    const profitRatio = Math.round(belowVol / totalVol * 100);

    // 找到最大成交量峰（筹码主峰）
    let maxBin = 0, maxIdx = 0;
    bins.forEach((v, i) => { if (v > maxBin) { maxBin = v; maxIdx = i; } });
    const peakPrice = pMin + (maxIdx + 0.5) * step;

    // 筹码支撑位：当前价下方最近的高量峰
    let supportChip = 0, supportVol = 0;
    const curBin = Math.floor((currentPrice - pMin) / step);
    for (let i = Math.min(curBin, BUCKETS - 1); i >= 0; i--) {
      if (bins[i] > supportVol) {
        supportVol = bins[i];
        supportChip = pMin + (i + 0.5) * step;
      }
    }
    // 筹码压力位：当前价上方最近的高量峰
    let resistanceChip = 0, resistanceVol = 0;
    for (let i = Math.max(curBin, 0); i < BUCKETS; i++) {
      if (bins[i] > resistanceVol) {
        resistanceVol = bins[i];
        resistanceChip = pMin + (i + 0.5) * step;
      }
    }

    // 90%筹码集中度：找到包含90%成交量的最窄价格区间
    const sortedBins = bins.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
    let cumVol = 0, minI = BUCKETS, maxI = 0;
    for (const item of sortedBins) {
      cumVol += item.v;
      if (item.i < minI) minI = item.i;
      if (item.i > maxI) maxI = item.i;
      if (cumVol >= totalVol * 0.9) break;
    }
    const concLow90 = pMin + minI * step;
    const concHigh90 = pMin + (maxI + 1) * step;
    const concentration90 = +((concHigh90 - concLow90) / currentPrice * 100).toFixed(1);

    // v4.4-P8: 70%筹码集中度（更窄的核心筹码区间，数值越小越集中）
    let cumVol70 = 0, minI70 = BUCKETS, maxI70 = 0;
    for (const item of sortedBins) {
      cumVol70 += item.v;
      if (item.i < minI70) minI70 = item.i;
      if (item.i > maxI70) maxI70 = item.i;
      if (cumVol70 >= totalVol * 0.7) break;
    }
    const concLow70 = pMin + minI70 * step;
    const concHigh70 = pMin + (maxI70 + 1) * step;
    const concentration70 = +((concHigh70 - concLow70) / currentPrice * 100).toFixed(1);
    const concentration = concentration90;  // 兼容老字段

    // v4.4-P8: 平均成本偏离度（当前价 vs 平均筹码成本的偏离，正值=现价高于成本，负值=低于成本）
    const avgCostDeviation = +((currentPrice - avgCost) / avgCost * 100).toFixed(2);

    // 距压力位涨幅空间
    const pressureDistance = resistanceChip > currentPrice
      ? +((resistanceChip - currentPrice) / currentPrice * 100).toFixed(1)
      : 0;

    return {
      profitRatio,
      avgCost: +avgCost.toFixed(2),
      concentration,
      concentration90,
      concentration70,
      avgCostDeviation,
      supportChip: +supportChip.toFixed(2),
      resistanceChip: +resistanceChip.toFixed(2),
      pressureDistance,
      belowRatio: profitRatio,
      peakPrice: +peakPrice.toFixed(2)
    };
  },

  /** 评分转等级文字 */
  scoreLevel(score) {
    if (score >= 80) return '★★★★★';
    if (score >= 65) return '★★★★☆';
    if (score >= 50) return '★★★☆☆';
    if (score >= 35) return '★★☆☆☆';
    return '★☆☆☆☆';
  },

  scoreLevelText(score) {
    if (score >= 80) return '极优秀';
    if (score >= 65) return '良好';
    if (score >= 50) return '一般';
    if (score >= 35) return '较弱';
    return '危险';
  },

  scoreColor(score) {
    if (score >= 80) return '#00e676';
    if (score >= 65) return '#00d4ff';
    if (score >= 50) return '#ffa726';
    if (score >= 35) return '#ff8c00';
    return '#ff4757';
  },

  fiveDimScore(quote, klines, financials) {
    if (!quote || !quote.price || quote.price <= 0) return { total: 0, dims: { fundamental: 0, technical: 0, capital: 0, valuation: 0, sentiment: 0 } };
    // v4.0: 有真实财报时基本面分用财报评分（与七维分析器同一套"盈利成色"逻辑）
    const fundamental = financials
      ? Math.max(0, Math.min(100, SevenDimAnalyzer._fundamentalByReport(financials, quote)))
      : this._scoreFundamentalQuick(quote, klines);
    const technical = this._scoreTechnicalQuick(klines, quote);
    const capital = this._scoreCapitalQuick(quote, klines);
    const valuation = this._scoreValuationQuick(quote);
    const sentiment = this._scoreSentimentQuick(quote, klines);
    const total = Math.round(fundamental * 0.30 + technical * 0.25 + capital * 0.20 + valuation * 0.15 + sentiment * 0.10);
    return { total: Math.max(0, Math.min(100, total)), dims: { fundamental, technical, capital, valuation, sentiment } };
  },

  _scoreFundamentalQuick(quote, klines) {
    // 基本面评分：评估公司估值质量和经营稳定性
    let s = 50;

    // === PE估值质量（权重：核心指标）===
    const pe = quote.pe || 0;
    if (pe > 0 && pe < 10) s += 22;        // 低估值，安全边际高
    else if (pe >= 10 && pe < 18) s += 16;  // 合理偏低
    else if (pe >= 18 && pe < 28) s += 8;   // 合理区间
    else if (pe >= 28 && pe < 45) s += 0;   // 合理偏高
    else if (pe >= 45 && pe < 80) s -= 8;   // 偏高，泡沫风险
    else if (pe >= 80) s -= 18;             // 严重高估
    else s -= 15;                           // 亏损企业

    // === PB估值质量 ===
    const pb = quote.pb || 0;
    if (pb > 0 && pb < 1) s += 18;          // 破净，深度价值
    else if (pb >= 1 && pb < 2) s += 14;    // 低PB，安全边际好
    else if (pb >= 2 && pb < 3.5) s += 6;   // 合理
    else if (pb >= 3.5 && pb < 6) s -= 3;   // 偏高
    else if (pb >= 6) s -= 12;              // 严重高估
    else s -= 10;                           // 负净资产

    // === 市值稳定性（大市值更稳健）===
    const mc = quote.marketCap || 0;
    if (mc > 1000) s += 12;                 // 超大盘蓝筹
    else if (mc > 500) s += 9;              // 大盘股
    else if (mc > 200) s += 5;              // 中盘股
    else if (mc > 80) s += 0;               // 小盘股
    else s -= 8;                            // 微盘股，流动性风险

    // === 盈利质量交叉验证（PE+PB组合）===
    if (pe > 0 && pe < 20 && pb > 0 && pb < 2) {
      s += 8; // 低PE+低PB = 深度价值
    } else if (pe > 0 && pe < 30 && pb > 0 && pb < 3) {
      s += 3; // 合理组合
    } else if ((pe > 60 || pe < 0) && pb > 4) {
      s -= 8; // 高PE+高PB = 双重高估风险
    }

    return Math.max(0, Math.min(100, s));
  },

  _scoreTechnicalQuick(klines, quote) {
    // 技术面评分：MACD+RSI+均线系统+支撑压力位综合评估
    if (!klines || klines.length < 20) return 50;
    let s = 50;
    const closes = klines.map(k => k.close);
    const current = quote.price;

    // === MACD信号（核心趋势指标）===
    const macd = this.calcMACD(closes);
    if (macd) {
      // DIF和DEA都在零轴上方 = 多头市场
      if (macd.dif > 0 && macd.dea > 0) {
        s += 12;
        // MACD柱由负转正 = 金叉买入信号
        if (macd.macd > 0) s += 8;
      } else if (macd.dif > 0 && macd.dea <= 0) {
        // DIF上穿DEA = 金叉形成中
        s += 10;
      } else if (macd.dif < 0 && macd.dea < 0) {
        s -= 10;
        if (macd.macd < 0) s -= 6;
      } else if (macd.dif < 0 && macd.dea >= 0) {
        // 死叉形成中
        s -= 8;
      }
    }

    // === RSI指标（超买超卖判断）===
    const rsi = this.calcRSI(closes, 14);
    if (rsi >= 40 && rsi <= 60) {
      s += 5; // 中性区间，健康
    } else if (rsi > 30 && rsi < 40) {
      s += 10; // 接近超卖，可能反弹
    } else if (rsi > 20 && rsi <= 30) {
      s += 15; // 超卖区域，反弹概率大
    } else if (rsi <= 20) {
      s += 8; // 极度超卖，但可能继续下跌，给较少的分
    } else if (rsi > 60 && rsi <= 70) {
      s += 3; // 偏强
    } else if (rsi > 70 && rsi <= 80) {
      s -= 5; // 超买风险
    } else if (rsi > 80) {
      s -= 12; // 严重超买
    }

    // === 均线系统（趋势方向与强度）===
    const ma5 = this.calcMA(closes, 5);
    const ma10 = this.calcMA(closes, 10);
    const ma20 = this.calcMA(closes, 20);
    const ma60 = closes.length >= 60 ? this.calcMA(closes, 60) : null;

    if (ma5 && ma10 && ma20) {
      // 完美多头排列
      if (ma5 > ma10 && ma10 > ma20) {
        s += 15;
        if (ma60 && ma20 > ma60) s += 5; // 长周期也多头
      } else if (ma5 > ma10) {
        s += 8; // 短期多头
      } else if (ma5 < ma10 && ma10 < ma20) {
        s -= 12; // 空头排列
        if (ma60 && ma20 < ma60) s -= 5;
      } else if (ma5 < ma10) {
        s -= 5;
      }
    }

    // === 支撑压力位位置评估 ===
    const sr = this.calcSupportResistance(klines, current);
    if (sr.support > 0 && sr.resistance > 0) {
      const range = sr.resistance - sr.support;
      if (range > 0) {
        const position = (current - sr.support) / range;
        if (position > 0.8) s += 3;      // 接近压力位，强势
        else if (position > 0.5) s += 6;  // 中上区间，健康
        else if (position > 0.2) s += 2;  // 中下区间
        else s -= 5;                       // 接近支撑位，弱势
      }
    }

    // === 均线乖离率（BIAS）===
    if (ma20 && ma20 > 0) {
      const bias20 = (current - ma20) / ma20 * 100;
      if (bias20 > 15) s -= 10;       // 严重偏离均线，回调风险
      else if (bias20 > 8) s -= 3;    // 偏离较大
      else if (bias20 >= -3 && bias20 <= 5) s += 5; // 均线附近，健康
      else if (bias20 < -8) s += 8;   // 严重超跌，反弹机会
      else if (bias20 < -3) s += 3;   // 略低于均线
    }

    return Math.max(0, Math.min(100, s));
  },

  _scoreCapitalQuick(quote, klines) {
    // 资金面评分：换手率健康度+量价配合+资金撬动效率
    let s = 50;
    const turnover = quote.turnover || 0;
    const changePct = quote.changePct || 0;

    // === 换手率健康度评估 ===
    if (turnover >= 2 && turnover <= 5) s += 15;       // 温和活跃，最佳区间
    else if (turnover > 5 && turnover <= 8) s += 10;   // 较活跃
    else if (turnover > 1 && turnover < 2) s += 5;     // 偏低活跃
    else if (turnover > 8 && turnover <= 12) s += 0;   // 过度活跃，注意风险
    else if (turnover > 12 && turnover <= 20) s -= 8;  // 异常活跃，可能是出货
    else if (turnover > 20) s -= 15;                   // 极度异常
    else s -= 5;                                        // 几乎无交易

    // === 量价配合分析（核心）===
    if (klines && klines.length >= 20) {
      const vols = klines.map(k => k.volume);
      const closes = klines.map(k => k.close);
      const vol5 = vols.slice(-5).reduce((a,b) => a+b, 0) / 5;
      const vol20 = vols.slice(-20).reduce((a,b) => a+b, 0) / 20;

      if (vol20 > 0) {
        const volRatio = vol5 / vol20;

        // 放量上涨 = 主力资金进场（最佳信号）
        if (volRatio > 1.3 && changePct > 2) s += 18;
        else if (volRatio > 1.2 && changePct > 0) s += 12;
        // 缩量上涨 = 筹码锁定好，主力控盘
        else if (volRatio < 0.8 && changePct > 0 && changePct < 5) s += 10;
        // 放量下跌 = 主力出货（危险信号）
        else if (volRatio > 1.5 && changePct < -2) s -= 18;
        else if (volRatio > 1.3 && changePct < 0) s -= 12;
        // 缩量下跌 = 抛压减轻，可能见底
        else if (volRatio < 0.7 && changePct < 0 && changePct > -3) s += 3;
        // 平量平盘 = 观望
        else if (volRatio >= 0.8 && volRatio <= 1.2 && Math.abs(changePct) < 1) s += 2;
      }

      // === 资金撬动效率（小量大涨=主力高度控盘）===
      if (klines.length >= 5) {
        const lastVol = vols[vols.length - 1];
        const avgVol = vols.slice(-20).reduce((a,b) => a+b, 0) / Math.min(20, vols.length);
        if (avgVol > 0) {
          const efficiency = changePct / (lastVol / avgVol);
          if (efficiency > 3 && changePct > 3) s += 8;   // 高效撬动
          else if (efficiency > 2 && changePct > 1) s += 4;
        }
      }

      // === 连续量价趋势（3日趋势一致性）===
      if (klines.length >= 5) {
        let upVolUpPrice = 0, dnVolDnPrice = 0;
        for (let i = klines.length - 3; i < klines.length; i++) {
          const prev = klines[i-1], cur = klines[i];
          if (cur.volume > prev.volume && cur.close > prev.close) upVolUpPrice++;
          if (cur.volume < prev.volume && cur.close < prev.close) dnVolDnPrice++;
        }
        if (upVolUpPrice >= 2) s += 6;  // 连续放量上涨
        if (dnVolDnPrice >= 2) s += 4;  // 连续缩量下跌（抛压减轻）
      }
    }

    // === 当日量价快速判断 ===
    if (changePct > 0 && turnover >= 3 && turnover <= 8) s += 5;  // 温和放量上涨
    else if (changePct < -5 && turnover > 10) s -= 10;             // 放量大跌
    else if (changePct > 5 && turnover > 15) s -= 5;               // 天量天价风险

    return Math.max(0, Math.min(100, s));
  },

  _scoreValuationQuick(quote) {
    // 估值评分：PE/PB综合估值+安全边际评估（与基本面互补，侧重相对估值）
    let s = 50;
    const pe = quote.pe || 0;
    const pb = quote.pb || 0;

    // === PE估值分位评估 ===
    if (pe > 0 && pe < 8) s += 22;          // 极低PE，深度低估
    else if (pe >= 8 && pe < 15) s += 18;   // 低PE
    else if (pe >= 15 && pe < 25) s += 10;  // 合理
    else if (pe >= 25 && pe < 40) s += 0;   // 合理偏高
    else if (pe >= 40 && pe < 70) s -= 10;  // 偏高
    else if (pe >= 70) s -= 20;             // 泡沫区域
    else s -= 12;                           // 亏损

    // === PB估值分位评估 ===
    if (pb > 0 && pb < 0.8) s += 20;        // 深度破净
    else if (pb >= 0.8 && pb < 1.5) s += 15; // 破净或接近
    else if (pb >= 1.5 && pb < 2.5) s += 8;  // 合理
    else if (pb >= 2.5 && pb < 4) s += 0;    // 偏高
    else if (pb >= 4 && pb < 8) s -= 8;      // 高估
    else if (pb >= 8) s -= 15;               // 严重高估
    else s -= 10;                            // 负净资产

    // === PE+PB联合安全边际 ===
    if (pe > 0 && pe < 15 && pb > 0 && pb < 1.5) {
      s += 10; // 双低估值，极高安全边际
    } else if (pe > 0 && pe < 25 && pb > 0 && pb < 2.5) {
      s += 4;  // 合理估值组合
    } else if ((pe > 50 || pe < 0) && (pb > 4 || pb < 0)) {
      s -= 10; // 双重高估，极高风险
    }

    // === 市值与估值匹配度 ===
    const mc = quote.marketCap || 0;
    if (mc > 500 && pe > 0 && pe < 20) s += 5;   // 大盘低估值，白马股
    else if (mc < 50 && pe > 40) s -= 8;          // 小盘高估值，泡沫风险大
    else if (mc > 200 && pb > 0 && pb < 1.5) s += 5; // 中大盘低PB

    return Math.max(0, Math.min(100, s));
  },

  _scoreSentimentQuick(quote, klines) {
    // 情绪面评分：RSI动量+波动率+短期趋势一致性+市场情绪
    let s = 50;
    const changePct = quote.changePct || 0;

    // === RSI动量指标（市场情绪温度计）===
    if (klines && klines.length >= 15) {
      const closes = klines.map(k => k.close);
      const rsi6 = this.calcRSI(closes, 6);   // 短期RSI
      const rsi14 = this.calcRSI(closes, 14);  // 中期RSI

      // RSI6 短期情绪
      if (rsi6 >= 40 && rsi6 <= 60) s += 8;       // 情绪稳定
      else if (rsi6 > 25 && rsi6 < 40) s += 12;   // 超卖反弹机会
      else if (rsi6 > 60 && rsi6 < 75) s += 5;    // 偏强
      else if (rsi6 >= 75 && rsi6 < 85) s -= 5;   // 过热
      else if (rsi6 >= 85) s -= 12;                // 极度狂热
      else if (rsi6 <= 25) s += 6;                 // 极度恐慌（逆向机会但风险大）

      // RSI6与RSI14的背离检测
      if (rsi14 > 0) {
        const divergence = rsi6 - rsi14;
        if (divergence > 15 && rsi6 < 50) s += 5;  // 短期超卖但中期尚可，反弹信号
        if (divergence < -15 && rsi6 > 50) s -= 5;  // 短期超买但中期一般，回调信号
      }
    }

    // === 波动率评估（市场恐慌度）===
    if (klines && klines.length >= 10) {
      const closes = klines.map(k => k.close);
      const changes = [];
      for (let i = Math.max(1, closes.length - 10); i < closes.length; i++) {
        const prevClose = closes[i-1];
        if (prevClose > 0) changes.push((closes[i] - prevClose) / prevClose * 100);
      }
      const avgAbsChange = changes.reduce((a,b) => a + Math.abs(b), 0) / changes.length;

      if (avgAbsChange < 1.5) s += 10;        // 低波动，市场平静
      else if (avgAbsChange < 3) s += 5;      // 正常波动
      else if (avgAbsChange < 5) s += 0;      // 波动偏大
      else if (avgAbsChange > 7) s -= 10;     // 剧烈波动，恐慌
    }

    // === 短期趋势一致性（5日方向）===
    if (klines && klines.length >= 6) {
      const recent = klines.slice(-5);
      let upDays = 0, dnDays = 0;
      for (let i = 1; i < recent.length; i++) {
        if (recent[i].close > recent[i-1].close) upDays++;
        else dnDays++;
      }
      if (upDays >= 4) s += 8;               // 连续上涨，情绪高涨
      else if (upDays === 3) s += 5;
      else if (dnDays >= 4) s -= 8;           // 连续下跌，恐慌
      else if (dnDays === 3) s -= 4;
    }

    // === 当日涨跌幅情绪 ===
    if (changePct > 0 && changePct < 2) s += 6;       // 温和上涨，健康
    else if (changePct >= 2 && changePct < 5) s += 3;  // 较强上涨
    else if (changePct >= 5 && changePct < 8) s += 0;  // 大涨，追高风险
    else if (changePct >= 8) s -= 8;                    // 涨停附近，过热
    else if (changePct < 0 && changePct >= -2) s += 2;  // 微跌，正常
    else if (changePct < -2 && changePct >= -5) s -= 3; // 明显下跌
    else if (changePct < -5 && changePct >= -8) s -= 6; // 大跌
    else if (changePct < -8) s -= 10;                   // 跌停附近

    return Math.max(0, Math.min(100, s));
  },

  /** v5.14: 统计快照内尚未核实（verified !== true）的股票数量，用于"补漏核实"判断
   *  v5.15: 排除已停止重试（verifyGaveUp）的股票——只统计真正还会重试的 */
  countPendingStocks(snap) {
    try {
      if (!snap || !Array.isArray(snap.stocks)) return 0;
      return snap.stocks.filter(st => st && st.verified !== true && st.verifyGaveUp !== true).length;
    } catch (e) { return 0; }
  },

  /** v5.15: 统计已停止重试（数据永久缺失：退市/长期停牌/代码错误）的股票数量 */
  countGaveUpStocks(snap) {
    try {
      if (!snap || !Array.isArray(snap.stocks)) return 0;
      return snap.stocks.filter(st => st && st.verified !== true && st.verifyGaveUp === true).length;
    } catch (e) { return 0; }
  },

  /** v5.15: 补漏止损——本轮真正尝试过但仍未核实才记一次失败，累计 5 次即放弃重试
   *  被跳过的（已核实/已放弃）不计数 */
  markVerifyFail(s) {
    try {
      if (!s || s.verified === true || s.verifyGaveUp === true) return;
      s._vtries = (s._vtries || 0) + 1;
      if (s._vtries >= 5) {
        s.verifyGaveUp = true;
        console.log('[核实止损] 放弃', s.code, '已重试', s._vtries, '次');
      }
    } catch (e) { /* 止损统计失败不影响核实主流程 */ }
  },

  /** v5.14: 计算 baseDate 之后第一根K线相对 baseDate 收盘价的涨跌幅（%）
   *  K线为空或基准日缺失时自动换更大条数重试一次；仍失败返回 null（不抛异常） */
  async resolveNextChange(code, baseDate, kCount) {
    const _try = (klines) => {
      if (!Array.isArray(klines) || klines.length === 0) return null;
      for (const k of klines) { k.date = Utils.normalizeDate(k.date); }
      const baseKline = klines.find(k => k.date === baseDate) || klines.filter(k => k.date <= baseDate).pop();
      if (!baseKline || !(baseKline.close > 0)) return null;
      const nextKline = klines.find(k => k.date > baseKline.date);
      if (!nextKline || !(nextKline.close > 0)) return null;
      return (nextKline.close - baseKline.close) / baseKline.close * 100;
    };
    try {
      const kc = Math.max(10, Number(kCount) || 30);
      let pct = _try(await DataAPI.fetchKline(code, kc));
      if (pct === null) {
        // v5.14: 首轮取不到（空数据或基准日缺失）→ 换更大条数再试一次
        const kc2 = Math.min(120, Math.max(kc + 10, kc * 2));
        pct = _try(await DataAPI.fetchKline(code, kc2));
      }
      return pct;
    } catch (e) { return null; }
  }
};

// ============================================================
// 3.5 HeavyTaskLock - 重任务串行锁（v5.6: 防止多个重任务并发导致接口雪崩）
// ============================================================
const HeavyTaskLock = {
  _busy: false,
  _runningNames: new Set(),
  async run(name, fn) {
    // 重入保护：同名任务正在运行则直接执行，避免自我死锁
    if (this._runningNames.has(name)) {
      console.log('[HeavyLock] 重入放行:', name);
      return await fn();
    }
    let waited = 0;
    while (this._busy && waited < 180000) {
      await new Promise(r => setTimeout(r, 800));
      waited += 800;
    }
    this._busy = true;
    this._runningNames.add(name);
    console.log('[HeavyLock] 开始:', name);
    try { return await fn(); }
    finally {
      this._busy = false;
      this._runningNames.delete(name);
      console.log('[HeavyLock] 结束:', name);
    }
  }
};

// ============================================================
// 3.6 ChannelManager - 数据通道自动扫描与健康度记忆（v5.14）
//   职责：只决定"先试哪条通道" + 跳过已知坏通道，不改动任何通道的请求/解析逻辑。
//   规则：连续失败 3 次 → 冷却 5 分钟；任意一次成功 → 立即恢复。
//   自身任何异常都必须被吞掉，绝不能因为它让行情/搜索链路失败。
// ============================================================
const ChannelManager = {
  LS_KEY: 'zhigu_channel_health_v1',
  FAIL_THRESHOLD: 3,
  COOLDOWN_MS: 5 * 60 * 1000,
  // 通道注册表（数组顺序 = 默认优先级）
  CHANNELS: {
    quote: ['tencent_qt', 'em_push2'],
    kline: ['tencent_ifzq', 'tencent_proxy', 'em_push2his'],
    search: ['em_jsonp', 'sina_suggest', 'tencent_smartbox'],
    industry: ['sina_hy_jsonp', 'local_cache']
  },
  _health: null,

  _blank() {
    return { failStreak: 0, okCount: 0, failCount: 0, lastOkAt: 0, lastFailAt: 0, avgLatency: 0, cooldownUntil: 0 };
  },

  /** 每次从 localStorage 读取（保证多标签页/外部改动即时生效），失败静默兜底 */
  _load() {
    let h = {};
    try {
      const raw = (typeof localStorage !== 'undefined') ? localStorage.getItem(this.LS_KEY) : null;
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') h = p;
      }
    } catch (e) { h = {}; }
    this._health = h;
    return h;
  },

  _save() {
    try {
      if (typeof localStorage === 'undefined' || !this._health) return;
      localStorage.setItem(this.LS_KEY, JSON.stringify(this._health));
    } catch (e) { /* 静默 */ }
  },

  /** 强制重新读取健康度（外部改了 localStorage 后调用） */
  reload() { this._health = null; return this._load(); },

  _entry(domain, name) {
    const h = this._load();
    const k = domain + ':' + name;
    let e = h[k];
    if (!e || typeof e !== 'object') { e = this._blank(); h[k] = e; }
    const b = this._blank();
    for (const f in b) { if (typeof e[f] !== 'number') e[f] = b[f]; }
    return e;
  },

  /** 通道当前是否可用（未处于冷却期） */
  isUsable(domain, name) {
    try {
      const h = this._load();
      const e = h[domain + ':' + name];
      if (!e) return true;
      const cd = Number(e.cooldownUntil) || 0;
      return !(cd > Date.now());
    } catch (e) { return true; }
  },

  /** 该域通道尝试顺序：可用通道按注册表顺序在前，冷却中的排到最后（保底仍会尝试） */
  ordered(domain) {
    try {
      const list = (this.CHANNELS[domain] || []).slice();
      const usable = [], cooled = [];
      for (const n of list) { (this.isUsable(domain, n) ? usable : cooled).push(n); }
      return usable.concat(cooled);
    } catch (e) {
      return (this.CHANNELS[domain] || []).slice();
    }
  },

  /** 返回当前该域首个未冷却通道；全部冷却时返回注册表第一个 */
  pick(domain) {
    try {
      const o = this.ordered(domain);
      return o.length > 0 ? o[0] : null;
    } catch (e) { return null; }
  },

  /** 上报一次通道调用结果，更新健康度并持久化 */
  report(domain, name, ok, latencyMs) {
    try {
      if (!domain || !name) return;
      const e = this._entry(domain, name);
      const lat = Math.max(0, Math.round(Number(latencyMs) || 0));
      const now = Date.now();
      if (ok) {
        e.okCount = (e.okCount || 0) + 1;
        e.failStreak = 0;
        e.cooldownUntil = 0;
        e.lastOkAt = now;
        e.avgLatency = (e.avgLatency > 0) ? Math.round(e.avgLatency * 0.7 + lat * 0.3) : lat;
      } else {
        e.failCount = (e.failCount || 0) + 1;
        e.failStreak = (e.failStreak || 0) + 1;
        e.lastFailAt = now;
        if (e.failStreak >= this.FAIL_THRESHOLD) {
          e.cooldownUntil = now + this.COOLDOWN_MS;
          console.warn('[ChannelManager] 通道进入冷却:', domain + '/' + name, '连续失败' + e.failStreak + '次');
        }
      }
      this._save();
    } catch (err) { /* 绝不能影响主链路 */ }
  },

  /** 完整状态快照（供自检面板展示） */
  getStatus() {
    const out = {};
    try {
      const h = this._load();
      const now = Date.now();
      for (const d of Object.keys(this.CHANNELS)) {
        out[d] = (this.CHANNELS[d] || []).map(n => {
          const e = h[d + ':' + n] || this._blank();
          const cd = Number(e.cooldownUntil) || 0;
          return {
            name: n,
            usable: !(cd > now),
            failStreak: e.failStreak || 0,
            okCount: e.okCount || 0,
            failCount: e.failCount || 0,
            avgLatency: e.avgLatency || 0,
            cooldownRemainSec: cd > now ? Math.ceil((cd - now) / 1000) : 0,
            lastOkAt: e.lastOkAt || 0,
            lastFailAt: e.lastFailAt || 0
          };
        });
      }
    } catch (e) { /* 返回空 */ }
    return out;
  },

  /** 单通道轻量探测（8 秒超时），返回 true=通 */
  async _probe(domain, name, timeoutMs) {
    const T = timeoutMs || 8000;
    const race = (p) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('probe timeout')), T))]);
    const _get = async (url, opts) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), T);
      try {
        const r = await fetch(url, Object.assign({ signal: ctrl.signal }, opts || {}));
        clearTimeout(timer);
        return r;
      } catch (e) { clearTimeout(timer); throw e; }
    };
    try {
      if (domain === 'quote') {
        if (name === 'tencent_qt') {
          const r = await _get(CONFIG.TENCENT_QUOTE + 'sh600519&_t=' + Date.now());
          if (!r || !r.ok) return false;
          const buf = await r.arrayBuffer();
          const txt = Utils.gbkToUtf8(buf);
          return txt.indexOf('~') > 0;
        }
        if (name === 'em_push2') {
          const r = await _get(CONFIG.EM_QUOTE + '?secid=1.600519&fields=f43,f57,f58&_t=' + Date.now());
          const j = await r.json();
          return !!(j && j.data && j.data.f43);
        }
      }
      if (domain === 'kline') {
        if (name === 'tencent_ifzq') {
          const r = await _get(CONFIG.TENCENT_KLINE + '?param=sh600519,day,,,5,qfq&_t=' + Date.now());
          const j = await r.json();
          const n = j && j.data && j.data['sh600519'];
          const arr = n ? (n.day || n.qfqday || []) : [];
          return arr.length > 0;
        }
        if (name === 'tencent_proxy') {
          const r = await _get('https://proxy.finance.qq.com/ifzqgtimg/appstock/app/newfqkline/get?param=sh600519,day,,,5,qfq&_t=' + Date.now(), { headers: { 'Referer': 'https://gu.qq.com/' } });
          const j = await r.json();
          const n = j && j.data && j.data['sh600519'];
          const arr = n ? (n.qfqday || n.day || []) : [];
          return arr.length > 0;
        }
        if (name === 'em_push2his') {
          const r = await _get('https://push2his.eastmoney.com/api/qt/stock/kline/get?secid=1.600519&fields1=f1,f2,f3,f4,f5,f6&fields2=f51,f52,f53,f54,f55,f56,f57,f58&klt=101&fqt=1&lmt=5&end=20500101&_t=' + Date.now());
          const j = await r.json();
          return !!(j && j.data && Array.isArray(j.data.klines) && j.data.klines.length > 0);
        }
      }
      if (domain === 'search') {
        if (name === 'em_jsonp') {
          const r = await race(DataAPI._searchEmJsonp('茅台'));
          return Array.isArray(r) && r.length > 0;
        }
        if (name === 'sina_suggest') {
          const r = await race(DataAPI._searchSinaSuggest('茅台'));
          return Array.isArray(r) && r.length > 0;
        }
        if (name === 'tencent_smartbox') {
          const url = CONFIG.TENCENT_SEARCH + '?t=all&q=' + encodeURIComponent('茅台');
          const raw = await race(DataAPI._jsonp(url, 'v_hint', T - 1000));
          return !!(raw && typeof raw === 'string' && raw !== 'N' && raw.indexOf('~') > 0);
        }
      }
      if (domain === 'industry') {
        if (name === 'sina_hy_jsonp') {
          const raw = await race(DataAPI._jsonp('https://vip.stock.finance.sina.com.cn/q/view/newSinaHy.php?_t=' + Date.now(), 'S_Finance_bankuai_sinaindustry', T - 1000));
          try { delete window.S_Finance_bankuai_sinaindustry; } catch (e2) {}
          return !!(raw && typeof raw === 'object' && Object.keys(raw).length > 0);
        }
        if (name === 'local_cache') {
          const ls = DataAPI._loadIndustryCacheLS();
          return Array.isArray(ls) && ls.length > 0;
        }
      }
      return false;
    } catch (e) {
      return false;
    }
  },

  /** 启动后异步探测各域首选通道：失败静默，不 toast、不阻塞 UI */
  async autoScan() {
    try {
      const domains = Object.keys(this.CHANNELS);
      for (const d of domains) {
        let name = null, ok = false, t0 = Date.now();
        try {
          name = this.pick(d);
          if (!name) continue;
          t0 = Date.now();
          ok = await this._probe(d, name);
        } catch (e) { ok = false; }
        try {
          if (name) this.report(d, name, ok, Date.now() - t0);
          console.log('[ChannelManager] 自动扫描 ' + d + '/' + name + ' → ' + (ok ? 'OK' : 'FAIL') + ' ' + (Date.now() - t0) + 'ms');
        } catch (e2) {}
      }
    } catch (e) { /* 完全静默 */ }
  }
};

// ============================================================
// 4. DataAPI - 数据获取API
// ============================================================
const DataAPI = {
  // === 数据缓存层 ===
  _cache: {},
  _cacheTTL: {
    quote: 15000,      // 实时行情15秒
    kline: 60000,      // K线60秒
    marketRanking: 30000, // 排行30秒
    capitalFlow: 30000,   // 资金流向30秒
    capitalFlowStock: 120000, // 个股资金流向2分钟
    news: 120000,     // 新闻120秒
    topMarketStocks: 300000, // 全市场活跃股5分钟（次日概率扫描用）
    financials: 21600000,   // v4.0 财报数据6小时（季度更新）
    dragonTiger: 1800000,   // v4.0 龙虎榜30分钟
    realtimeFlow: 30000,    // v4.0 实时资金流30秒
    marketBreadth: 300000,  // v4.1 大盘情绪/指数5分钟
    dragonTigerBatch: 1800000, // v4.1 全市场龙虎榜批量30分钟
    stockBatch: 120000,    // v4.2 批量行情快照(主力/行业,自选股次日评分)2分钟
    shareholder: 3600000   // v4.4 P36: 股东数据1小时（季度更新，减少重复请求）
  },
  _cacheGet(key, type) {
    const c = this._cache[key];
    if (!c) return null;
    const ttl = this._cacheTTL[type] || 30000;
    if (Date.now() - c.ts > ttl) return null;
    return c.data;
  },
  _cacheSet(key, type, data) {
    this._cache[key] = { ts: Date.now(), data };
  },

  /** JSONP请求（用于无CORS头的API，如腾讯smartbox） */
  _jsonp(url, globalVar, timeout) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error('JSONP timeout'));
      }, timeout || 8000);
      function cleanup() {
        clearTimeout(timer);
        if (script.parentNode) script.parentNode.removeChild(script);
      }
      script.onload = () => {
        try {
          const val = window[globalVar];
          cleanup();
          resolve(val || '');
        } catch (e) {
          cleanup();
          reject(e);
        }
      };
      script.onerror = () => { cleanup(); reject(new Error('JSONP load error')); };
      script.src = url;
      document.head.appendChild(script);
    });
  },

  /** JSONP回调模式（用于东财搜索等返回函数调用的API） */
  _jsonpCallback(url, cbName, timeout) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error('JSONP callback timeout'));
      }, timeout || 8000);
      function cleanup() {
        clearTimeout(timer);
        if (script.parentNode) script.parentNode.removeChild(script);
        try { delete window[cbName]; } catch(e) { window[cbName] = undefined; }
      }
      window[cbName] = (data) => {
        cleanup();
        resolve(data);
      };
      script.onerror = () => { cleanup(); reject(new Error('JSONP callback load error')); };
      script.src = url;
      document.head.appendChild(script);
    });
  },

  /** 新浪suggest3搜索（JSONP，支持北交所，主搜索源） */
  async _searchSinaSuggest(keyword) {
    const url = `${CONFIG.SINA_SUGGEST}${encodeURIComponent(keyword)}`;
    // 使用JSONP方式加载，绕过CORS限制
    const raw = await this._jsonp(url, 'suggestvalue', 8000);
    if (!raw || typeof raw !== 'string' || raw === 'N' || raw.trim() === '') return [];
    // 解析格式: "名称,类型,代码,完整代码,名称,...;..."
    return raw.split(';').map(entry => {
      const fields = entry.split(',');
      if (fields.length < 4) return null;
      const name = fields[0];
      const type = fields[1]; // 11=A股/北交所, 31=港股, 41/42=美股, 201=基金
      const code = fields[2];
      const fullCode = fields[3]; // 已含市场前缀: bj920627, sh600519, sz300750
      // 过滤非股票类型（基金/债券/指数等）
      if (type === '201' || type === '202' || type === '13' || type === '14') return null;
      // 确定市场
      let market;
      if (fullCode.startsWith('bj')) market = 'bj';
      else if (fullCode.startsWith('sh')) market = 'sh';
      else if (fullCode.startsWith('sz')) market = 'sz';
      else if (fullCode.startsWith('hk')) market = 'hk';
      else if (/^[A-Za-z]/.test(fullCode)) market = 'us';
      else {
        // 无前缀时按代码规则推断
        if (/^\d{6}$/.test(code)) {
          if (code.startsWith('6')) market = 'sh';
          else if (code.startsWith('0') || code.startsWith('3')) market = 'sz';
          else if (code.startsWith('8') || code.startsWith('4') || code.startsWith('9')) market = 'bj';
          else market = 'sz';
        } else return null;
      }
      // A股/北交所必须是6位数字
      if ((market === 'sh' || market === 'sz' || market === 'bj') && !/^\d{6}$/.test(code)) return null;
      // 港股4-5位数字
      if (market === 'hk' && !/^\d{4,5}$/.test(code)) return null;
      const finalCode = market === 'hk' ? code.padStart(5, '0') : code;
      const finalFullCode = market === 'hk' ? 'hk' + finalCode : (market === 'us' ? fullCode : fullCode);
      return {
        name: name || code,
        code: finalCode,
        market: market,
        fullName: `${name || code}(${finalCode})`,
        fullCode: finalFullCode
      };
    }).filter(Boolean);
  },

  /** 东财搜索JSONP模式（次搜索源，绕过CORS） */
  async _searchEmJsonp(keyword) {
    const cbName = 'zhiguEmSearchCb_' + Date.now();
    const url = `${CONFIG.EM_SEARCH}?input=${encodeURIComponent(keyword)}&type=14&token=D43BF722C8E33BDC906FB84D85E326E8&count=20&cb=${cbName}`;
    const data = await this._jsonpCallback(url, cbName, 8000);
    if (!data || !data.QuotationCodeTable || !data.QuotationCodeTable.Data) return [];
    return data.QuotationCodeTable.Data
      .filter(item => {
        const c = item.Code || '';
        return /^\d{5,6}$/.test(c) || /^\d{4}$/.test(c) || /^[A-Za-z.]{1,10}$/.test(c);
      })
      .map(item => {
        const code = item.Code;
        let prefix;
        const mkt = String(item.MktNum);
        const jys = String(item.JYS || '');
        const cls = String(item.Classify || '');
        if (mkt === '116' || jys === 'HK' || cls === 'HK') {
          prefix = 'hk';
        } else if (jys === 'US' || cls === 'US' || /^[A-Za-z.]{1,10}$/.test(code)) {
          prefix = 'us';
        } else if (mkt === '1') {
          prefix = 'sh';
        } else if (mkt === '0') {
          if (code.startsWith('8') || code.startsWith('9') || code.startsWith('43') || code.startsWith('4')) prefix = 'bj';
          else prefix = 'sz';
        } else {
          if (code.startsWith('6') || code.startsWith('5') || code.startsWith('11') || code.startsWith('9')) prefix = 'sh';
          else if (code.startsWith('8') || code.startsWith('4')) prefix = 'bj';
          else prefix = 'sz';
        }
        const fullCode = prefix === 'us' ? code : prefix + code;
        return {
          name: item.Name || code,
          code: code,
          market: prefix,
          fullName: `${item.Name || code}(${code})`,
          fullCode: fullCode
        };
      });
  },

  /** 获取腾讯实时行情（支持批量）——v5.14: 按通道健康度自动排序，腾讯/东财互为兜底 */
  async fetchQuotes(codes) {
    try {
      // v3.9: 入参统一规范化，兼容历史残留的不规范港股代码（如4位hk0981→hk00981）
      codes = (codes || []).map(c => Utils.normalizeCode(c) || c).filter(Boolean);
      if (codes.length === 0) return {};
      const results = {};

      // v5.14: ChannelManager 决定先试哪条通道（冷却中的通道排到最后，仍会尝试）
      const order = (typeof ChannelManager !== 'undefined')
        ? ChannelManager.ordered('quote')
        : ['tencent_qt', 'em_push2'];
      const _missing = () => codes.filter(c => {
        const r = results[c];
        return !r || !(r.price > 0 || r.prevClose > 0);
      });

      for (const ch of order) {
        const todo = _missing();
        if (todo.length === 0) break;
        const t0 = Date.now();
        let got = {};
        try {
          if (ch === 'tencent_qt') got = await this._quoteViaTencent(todo);
          else if (ch === 'em_push2') got = await this._quoteViaEm(todo);
        } catch (e) {
          console.warn('[fetchQuotes] 通道' + ch + '异常:', e && e.message);
          got = {};
        }
        const n = got ? Object.keys(got).length : 0;
        if (typeof ChannelManager !== 'undefined') {
          try { ChannelManager.report('quote', ch, n > 0, Date.now() - t0); } catch (e2) {}
        }
        if (n > 0) Object.assign(results, got);
      }

      // v5.13: 停牌/未开盘时 price 可能为 0，统一用 prevClose 兜底采纳
      Object.keys(results).forEach(k => {
        const r = results[k];
        if (r && !(r.price > 0) && r.prevClose > 0) r.price = r.prevClose;
      });
      return results;
    } catch (e) {
      console.error('fetchQuotes error:', e);
      return {};
    }
  },

  /** v5.14: 行情通道①——腾讯 qt.gtimg.cn（批量 + 缺失逐只重试 + 北交所单只重试） */
  async _quoteViaTencent(codes) {
    const results = {};
    // 分离北交所和其他股票
    const bjCodes = codes.filter(c => c.startsWith('bj'));
    const otherCodes = codes.filter(c => !c.startsWith('bj'));

      // v5.13: 腾讯行情单次请求封装（URL追加时间戳防SW/浏览器缓存 + 8s AbortController超时）
      const _fetchTencentBatch = async (codeList) => {
        const url = CONFIG.TENCENT_QUOTE + codeList.join(',') + '&_t=' + Date.now();
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 8000);
        try {
          const resp = await fetch(url, { signal: ctrl.signal });
          clearTimeout(timer);
          const buffer = await resp.arrayBuffer();
          const text = Utils.gbkToUtf8(buffer);
          const lines = text.split(';').filter(l => l.includes('v_'));
          const out = {};
          lines.forEach(line => {
            const codeMatch = line.match(/v_([a-z]{2}\d+)=/);
            if (codeMatch) {
              const parsed = Utils.parseTencentQuote(line);
              if (parsed) out[codeMatch[1]] = parsed;
            }
          });
          return out;
        } catch (e) {
          clearTimeout(timer);
          console.warn('[行情] 腾讯API超时或失败:', e && e.message);
          return null;
        }
      };

      // 腾讯API获取非北交所股票
      if (otherCodes.length > 0) {
        const batch = await _fetchTencentBatch(otherCodes);
        if (batch) Object.assign(results, batch);
        // v5.13: 批量失败/部分缺失时，对缺失股票逐只重试一次（单只URL+新时间戳）
        const missing = otherCodes.filter(c => {
          const r = results[c];
          return !r || !(r.price > 0 || r.prevClose > 0);
        });
        if (missing.length > 0) {
          console.warn('[行情] 腾讯批量缺失', missing.length, '只，逐只重试:', missing.join(','));
          for (const mc of missing) {
            const single = await _fetchTencentBatch([mc]);
            if (single && single[mc]) {
              const sp = single[mc];
              if (!(sp.price > 0) && sp.prevClose > 0) sp.price = sp.prevClose;
              results[mc] = sp;
            }
          }
        }
      }

      // v5.13: 北交所腾讯行情单次请求（时间戳防缓存 + 8s超时）
      const _fetchTencentSingleBJ = async (bjCode) => {
        const url = CONFIG.TENCENT_QUOTE + bjCode + '&_t=' + Date.now();
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 8000);
        try {
          const resp = await fetch(url, { signal: ctrl.signal });
          clearTimeout(timer);
          const buffer = await resp.arrayBuffer();
          const text = Utils.gbkToUtf8(buffer);
          if (text.includes('~') && !text.includes('pv_none_match')) {
            const parsed = Utils.parseTencentQuote(text);
            // v5.13: 停牌/未开盘时 price 可能为 0，用 prevClose 兜底采纳
            if (parsed && (parsed.price > 0 || parsed.prevClose > 0)) {
              if (!(parsed.price > 0) && parsed.prevClose > 0) parsed.price = parsed.prevClose;
              parsed.code = bjCode;
              return parsed;
            }
          }
          return null;
        } catch (e) {
          clearTimeout(timer);
          console.warn('[fetchQuotes] 腾讯API获取北交所失败:', bjCode, e && e.message);
          return null;
        }
      };

      // 北交所股票：先尝试腾讯（失败重试一次），仍失败则用东方财富备用API
      for (const code of bjCodes) {
        let bjParsed = await _fetchTencentSingleBJ(code);
        if (!bjParsed) {
          // v5.13: 重试一次（换新时间戳）
          bjParsed = await _fetchTencentSingleBJ(code);
        }
        if (bjParsed) {
          results[code] = bjParsed;
          continue;
        }

        // 东方财富备用API
        try {
          const emCode = code.substring(2);
          const secid = '0.' + emCode;
          const emUrl = CONFIG.EM_QUOTE + '?secid=' + secid + '&fields=f43,f44,f45,f46,f47,f48,f50,f51,f52,f55,f57,f58,f60,f116,f117,f162,f167,f170,f171&_t=' + Date.now();
          const emCtrl = new AbortController();
          const emTimer = setTimeout(() => emCtrl.abort(), 8000);
          let resp;
          try {
            resp = await fetch(emUrl, { signal: emCtrl.signal });
            clearTimeout(emTimer);
          } catch (emErr) {
            clearTimeout(emTimer);
            throw emErr;
          }
          const data = await resp.json();
          if (data && data.data) {
            const d = data.data;
            const price = (d.f43 || 0) / 100;
            const prevClose = (d.f60 || 0) / 100;
            const change = (d.f171 || 0) / 100;
            const changePct = (d.f170 || 0) / 100;
            results[code] = {
              name: d.f58 || code,
              code: emCode,
              price: price,
              prevClose: prevClose,
              open: (d.f46 || 0) / 100,
              high: (d.f44 || 0) / 100,
              low: (d.f45 || 0) / 100,
              volume: d.f47 || 0,
              amount: (d.f48 || 0) / 10000,
              change: change,
              changePct: changePct,
              turnover: d.f168 || (d.f167 || 0) / 100,
              pe: (d.f162 || 0) / 100,
              pb: (d.f167 || 0) / 100,
              marketCap: (d.f116 || 0) / 100000000,
              circCap: (d.f117 || 0) / 100000000,
              amplitude: (d.f50 || 0) / 100,
              time: ''
            };
          }
        } catch(e) { console.warn('[fetchQuotes] 东方财富API获取北交所失败:', code, e.message); }
      }

    return results;
  },

  /** v5.14: 行情通道②——东方财富 push2（A股/北交所/港股通用，逐只请求） */
  async _quoteViaEm(codes) {
    const results = {};
    for (const code of codes) {
      try {
        const isHK = code.startsWith('hk');
        const emCode = code.substring(2);
        let secid;
        if (isHK) secid = '116.' + emCode;
        else if (code.startsWith('sh')) secid = '1.' + emCode;
        else secid = '0.' + emCode;   // sz / bj
        const scale = isHK ? 1000 : 100;
        const emUrl = CONFIG.EM_QUOTE + '?secid=' + secid
          + '&fields=f43,f44,f45,f46,f47,f48,f50,f57,f58,f60,f116,f117,f162,f167,f168,f170,f171&_t=' + Date.now();
        const emCtrl = new AbortController();
        const emTimer = setTimeout(() => emCtrl.abort(), 8000);
        let resp;
        try {
          resp = await fetch(emUrl, { signal: emCtrl.signal });
          clearTimeout(emTimer);
        } catch (emErr) {
          clearTimeout(emTimer);
          throw emErr;
        }
        const data = await resp.json();
        if (!data || !data.data) continue;
        const d = data.data;
        if (!d.f43 && !d.f60) continue;
        results[code] = {
          name: d.f58 || code,
          code: code,
          isHK: isHK,
          price: (d.f43 || 0) / scale,
          prevClose: (d.f60 || 0) / scale,
          open: (d.f46 || 0) / scale,
          high: (d.f44 || 0) / scale,
          low: (d.f45 || 0) / scale,
          volume: d.f47 || 0,
          volumeShares: d.f47 || 0,
          amount: (d.f48 || 0) / 10000,
          change: (d.f171 || 0) / scale,
          changePct: (d.f170 || 0) / 100,
          turnover: (d.f168 || 0) / 100,
          pe: (d.f162 || 0) / 100,
          pb: (d.f167 || 0) / 100,
          marketCap: (d.f116 || 0) / 100000000,
          circCap: (d.f117 || 0) / 100000000,
          amplitude: (d.f50 || 0) / 100,
          time: ''
        };
      } catch (e) {
        console.warn('[fetchQuotes] 东财通道失败:', code, e && e.message);
      }
    }
    return results;
  },

  /** 获取单只股票行情 */
  async fetchQuote(code) {
    const results = await this.fetchQuotes([code]);
    const q = results[code];
    if (q) {
      // 确保code字段包含市场前缀（腾讯API返回的code可能只是6位数字）
      q.code = code;
      // 设置marketCap单位为亿
      if (q.marketCap > 0 && q.marketCap < 1000) q.marketCap = q.marketCap; // 已经是亿
    }
    // v5.13: 失败时打印诊断日志，便于定位是哪一环（网络/SW缓存/接口变更）出问题
    if (!q) console.error('[fetchQuote] 行情为空:', code);
    return q || null;
  },

  /** 获取日K线数据（A股/ETF/北交所/港股全支持，多通道容灾）
   *  v5.14: 通道顺序由 ChannelManager 决定（腾讯ifzq → 腾讯proxy → 东财push2his），新浪为最后兜底 */
  async fetchKline(code, count = 120) {
    try {
      const isHK = code.startsWith('hk');
      const order = (typeof ChannelManager !== 'undefined')
        ? ChannelManager.ordered('kline')
        : ['tencent_ifzq', 'tencent_proxy', 'em_push2his'];

      for (const ch of order) {
        if (ch === 'tencent_proxy' && isHK) continue;   // 腾讯proxy通道仅适用A股
        const t0 = Date.now();
        let rows = null;
        try {
          if (ch === 'tencent_ifzq') rows = await this._klineTencentIfzq(code, count, isHK);
          else if (ch === 'tencent_proxy') rows = await this._klineTencentProxy(code, count);
          else if (ch === 'em_push2his') rows = await this._klineEm(code, count, isHK);
        } catch (e) {
          console.warn('[K线] 通道' + ch + '异常:', e && e.message);
          rows = null;
        }
        const ok = Array.isArray(rows) && rows.length > 0;
        if (typeof ChannelManager !== 'undefined') {
          try { ChannelManager.report('kline', ch, ok, Date.now() - t0); } catch (e2) {}
        }
        if (ok) return rows;
      }

      // v5.7: 新浪日K线兑底（腾讯+东财均失败时启用。注意：浏览器端因CORS限制会失败，仅Node环境可用）
      if (!isHK) {
        try {
          const sinaCount = count > 250 ? 250 : count;
          const sinaUrl = 'https://quotes.sina.cn/cn/api/json_v2.php/CN_MarketDataService.getKLineData'
            + '?symbol=' + code + '&scale=240&ma=no&datalen=' + sinaCount;
          const sinaCtrl = new AbortController();
          const sinaTimer = setTimeout(() => sinaCtrl.abort(), 10000);
          const sinaResp = await fetch(sinaUrl, {
            signal: sinaCtrl.signal,
            headers: { 'Referer': 'https://finance.sina.com.cn' }
          });
          clearTimeout(sinaTimer);
          if (sinaResp.ok) {
            const sinaData = await sinaResp.json();
            if (Array.isArray(sinaData) && sinaData.length > 0) {
              console.log('[K线] 新浪兑底成功:', code, sinaData.length, '条');
              if (count > 250) {
                console.warn('[K线] 新浪限制250条，请求', count, '条时返回', sinaData.length, '条');
              }
              return sinaData.map(k => ({
                date: k.day, open: +k.open, high: +k.high, low: +k.low, close: +k.close, volume: +k.volume
              }));
            }
          }
        } catch (sinaErr) {
          console.warn('[K线] 新浪兑底失败:', code, sinaErr && sinaErr.message);
        }
      }

      return [];
    } catch (e) {
      console.error('fetchKline error:', e);
      return [];
    }
  },

  /** v5.14: K线通道①——腾讯 web.ifzq.gtimg.cn 主通道 */
  async _klineTencentIfzq(code, count, isHK) {
      // 港股腾讯K线接口为 hkfqkline（A股为 fqkline）
      const klineBase = isHK
        ? 'https://web.ifzq.gtimg.cn/appstock/app/hkfqkline/get'
        : CONFIG.TENCENT_KLINE;
      const url = `${klineBase}?param=${code},day,,,${count},qfq`;
      const klineCtrl = new AbortController();
      const klineTimer = setTimeout(() => klineCtrl.abort(), 8000);
      try {
        const resp = await fetch(url, { signal: klineCtrl.signal });
        clearTimeout(klineTimer);
        const data = await resp.json();
        if (data && data.data && data.data[code]) {
          const node = data.data[code];
          const kdata = node.day || node.qfqday || node.hkday || [];
          if (kdata.length > 0) {
            return kdata.map(k => ({
              date: k[0], open: +k[1], high: +k[2], low: +k[3], close: +k[4], volume: +k[5]
            }));
          }
        }
      } catch (e) {
        clearTimeout(klineTimer);
        console.warn('[K线] 腾讯API超时或失败:', e && e.message);
      }
      return [];
    },

  /** v5.14: K线通道②——腾讯 proxy.finance（CORS ✅，浏览器可用） */
  async _klineTencentProxy(code, count) {
      // v5.10: 腾讯proxy.finance K线备用通道（CORS ✅，浏览器可用，替代新浪K线兜底）
      try {
          const proxyUrl = 'https://proxy.finance.qq.com/ifzqgtimg/appstock/app/newfqkline/get?param='
            + code + ',day,,,' + count + ',qfq';
          const proxyCtrl = new AbortController();
          const proxyTimer = setTimeout(() => proxyCtrl.abort(), 10000);
          const proxyResp = await fetch(proxyUrl, {
            signal: proxyCtrl.signal,
            headers: { 'Referer': 'https://gu.qq.com/' }
          });
          clearTimeout(proxyTimer);
          if (proxyResp.ok) {
            const proxyData = await proxyResp.json();
            if (proxyData && proxyData.code === 0 && proxyData.data && proxyData.data[code]) {
              const pNode = proxyData.data[code];
              // 兼容 qfqday（前复权）和 day（不复权）两种字段名
              const pData = pNode.qfqday || pNode.day || [];
              if (pData.length > 0) {
                console.log('[K线] 腾讯proxy备用通道成功:', code, pData.length, '条');
                return pData.map(k => ({
                  date: k[0],
                  open: parseFloat(k[1]) || 0,
                  close: parseFloat(k[2]) || 0,
                  high: parseFloat(k[3]) || 0,
                  low: parseFloat(k[4]) || 0,
                  volume: parseFloat(k[5]) || 0,
                  amount: parseFloat(k[8]) || 0
                }));
              }
            }
          }
      } catch (proxyErr) {
        console.warn('[K线] 腾讯proxy备用通道失败:', proxyErr && proxyErr.message);
      }
      return [];

    },

  /** v5.14: K线通道③——东方财富 push2his/push2/82.push2 多域容灾 */
  async _klineEm(code, count, isHK) {
      // 腾讯无数据时，用东方财富K线多通道备用（push2his主，push2/82.push2备）
      // 港股 secid=116.xxxxx；沪市 1.xxx；深市/北交所 0.xxx
      const emCode = code.substring(2);
      let secid;
      if (isHK) secid = '116.' + emCode;
      else if (code.startsWith('sh')) secid = '1.' + emCode;
      else secid = '0.' + emCode; // sz / bj
      const emDomains = ['push2his.eastmoney.com', 'push2.eastmoney.com', '82.push2.eastmoney.com'];
      for (const dom of emDomains) {
        try {
          const emUrl = `https://${dom}/api/qt/stock/kline/get?secid=${secid}&fields1=f1,f2,f3,f4,f5,f6&fields2=f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61&klt=101&fqt=1&lmt=${count}&end=20500101`;
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 8000);
          const emResp = await fetch(emUrl, { signal: ctrl.signal });
          clearTimeout(timer);
          const emData = await emResp.json();
          if (emData && emData.data && Array.isArray(emData.data.klines) && emData.data.klines.length > 0) {
            return emData.data.klines.map(line => {
              const f = line.split(',');
              return {
                date: f[0], open: +f[1], close: +f[2], high: +f[3], low: +f[4],
                volume: +f[5], amount: +f[6]
              };
            });
          }
        } catch (e2) { continue; } // 该通道失败，切下一通道
      }

      return [];
    },

  /** 搜索股票 - 多通道按健康度排序：东财JSONP / 新浪suggest3 / 腾讯smartbox
   *  v5.14: 通道顺序由 ChannelManager 决定，任一通道命中即返回，全部失败返回空数组 */
  async searchStock(keyword) {
    const srcStatus = { sina: '未尝试', em: '未尝试', tencent: '未尝试' };
    const order = (typeof ChannelManager !== 'undefined')
      ? ChannelManager.ordered('search')
      : ['sina_suggest', 'em_jsonp', 'tencent_smartbox'];

    for (const ch of order) {
      const t0 = Date.now();
      let results = [];
      try {
        if (ch === 'em_jsonp') results = await this._searchEmJsonp(keyword);
        else if (ch === 'sina_suggest') results = await this._searchSinaSuggest(keyword);
        else if (ch === 'tencent_smartbox') results = await this._searchTencentSmartbox(keyword);
      } catch (e) {
        results = [];
        console.warn('[searchStock] 通道' + ch + '失败:', e && e.message);
      }
      const ok = Array.isArray(results) && results.length > 0;
      if (ch === 'em_jsonp') srcStatus.em = ok ? ('成功(' + results.length + '条)') : '无结果';
      else if (ch === 'sina_suggest') srcStatus.sina = ok ? ('成功(' + results.length + '条)') : '无结果';
      else if (ch === 'tencent_smartbox') srcStatus.tencent = ok ? ('成功(' + results.length + '条)') : '无结果';
      if (typeof ChannelManager !== 'undefined') {
        try { ChannelManager.report('search', ch, ok, Date.now() - t0); } catch (e2) {}
      }
      if (ok) {
        console.log('[searchStock] 通道' + ch + '命中:', results.length, '条');
        return results;
      }
    }
    console.warn('[searchStock] 全部通道无结果:', JSON.stringify(srcStatus), 'keyword:', keyword);
    return [];
  },

  /** v5.14: 搜索通道③——腾讯smartbox（JSONP方式，末位兜底，不支持北交所） */
  async _searchTencentSmartbox(keyword) {
      const url = `${CONFIG.TENCENT_SEARCH}?t=all&q=${encodeURIComponent(keyword)}`;
      const raw = await this._jsonp(url, 'v_hint', 6000);
      if (raw && typeof raw === 'string' && raw !== 'N') {
        const results = raw.split('^').map(line => {
          const parts = line.split('~');
          if (parts.length < 3) return null;
          const market = String(parts[0] || '').toLowerCase();
          const code = parts[1];
          const name = parts[2];
          if (market === 'jj' || market === 'hkjj' || market === 'of') return null;
          if (market === 'hk') {
            if (!/^\d{4,5}$/.test(code)) return null;
            const hkCode = code.padStart(5, '0');
            return { name: name || hkCode, code: hkCode, market: 'hk',
              fullName: `${name || hkCode}(${hkCode})`, fullCode: 'hk' + hkCode };
          }
          if (market === 'us') {
            if (!/^[A-Za-z.]{1,10}$/.test(code)) return null;
            return { name: name || code, code: code, market: 'us',
              fullName: `${name || code}(${code})`, fullCode: code };
          }
          if (!/^\d{6}$/.test(code)) return null;
          let prefix = market;
          if (market === 'sh' || market === 'sz' || market === 'bj') {
            // ok
          } else if (code.startsWith('6') || code.startsWith('5') || code.startsWith('11')) {
            prefix = 'sh';
          } else if (code.startsWith('8') || code.startsWith('4')) {
            prefix = 'bj';
          } else {
            prefix = 'sz';
          }
          return {
            name: name || code,
            code: code,
            market: prefix,
            fullName: `${name || code}(${code})`,
            fullCode: prefix + code
          };
        }).filter(Boolean);
        if (results.length > 0) return results;
      }
      return [];
  },

  /** 多通道请求东方财富clist接口（板块/排行/成分股容灾，主域失败自动切延时备份域，单通道8秒超时） */
  async _fetchEMClist(queryStr) {
    const channels = (CONFIG.EM_CLIST_CHANNELS && CONFIG.EM_CLIST_CHANNELS.length)
      ? CONFIG.EM_CLIST_CHANNELS
      : ['https://push2.eastmoney.com/api/qt/clist/get','https://push2delay.eastmoney.com/api/qt/clist/get'];
    try {
    for (let i = 0; i < channels.length; i++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        const resp = await fetch(channels[i] + '?' + queryStr, { signal: controller.signal });
        clearTimeout(timeoutId);
        const text = await resp.text();
        const json = this._parseEastMoneyResp(text);
        if (json && json.data && Array.isArray(json.data.diff)) {
          return json;
        }
      } catch (e) {
        console.warn('clist通道' + i + '失败:', e.message);
      }
    }
    } catch (e) { console.warn('_fetchEMClist 异常:', e.message); }
    return null;
  },

  /** 获取全市场股票排行（按成交额排序，取前N只） - 双域名容灾 + 重试 */
  async fetchMarketRanking(topN) {
    topN = topN || 300;
    const cacheKey = 'ranking_' + topN;
    const cached = this._cacheGet(cacheKey, 'marketRanking');
    if (cached) return cached;
    let data = null;
    try {
      const queryStr = 'pn=1&pz=' + topN + '&po=1&np=1&fltt=2&invt=2&fid=f6&fs=m:0+t:6,m:0+t:80,m:1+t:2,m:1+t:23,m:0+t:81&fields=f2,f3,f4,f5,f6,f7,f8,f9,f12,f14,f15,f16,f17,f18,f20,f21,f23,f62,f100';
      // 最多重试2次（共3次尝试）
      for (let attempt = 0; attempt < 3; attempt++) {
        data = await this._fetchEMClist(queryStr);
        if (data) break;
        if (attempt < 2) {
          console.warn('fetchMarketRanking 第' + (attempt + 1) + '次尝试失败，重试中...');
          await new Promise(r => setTimeout(r, 1000));
        }
      }
    } catch (emErr) {
      console.warn('[fetchMarketRanking] 东财异常:', emErr.message);
    }
    let result = [];
    try {
      if (data) {
        result = data.data.diff.map(item => {
          const code = item.f12;
          let prefix = 'sz';
          if (code.startsWith('6')) prefix = 'sh';
          else if (code.startsWith('8') || code.startsWith('4')) prefix = 'bj';
          else if (code.startsWith('0') || code.startsWith('3')) prefix = 'sz';
          return {
            code: prefix + code,
            name: item.f14 || code,
            price: item.f2 || 0,
            changePct: item.f3 || 0,
            change: item.f4 || 0,
            volume: item.f5 || 0,
            amount: (item.f6 || 0) / 10000,
            amplitude: item.f7 || 0,
            turnover: item.f8 || 0,
            pe: item.f9 || 0,
            high: item.f15 || 0,
            low: item.f16 || 0,
            open: item.f17 || 0,
            prevClose: item.f18 || 0,
            marketCap: (item.f20 || 0) / 100000000,
            circCap: (item.f21 || 0) / 100000000,
            pb: item.f23 || 0,
            mainFlow: parseFloat(item.f62) || 0,
            industry: String(item.f100 || '').trim() || ''
          };
        }).filter(d => d.price > 0 && d.name && !d.name.includes('ST'));
      }
      // v5.6: clist返回空时，先尝试新浪排行，再降级腾讯行情备用方案
      if (result.length === 0) {
        console.warn('[fetchMarketRanking] 东财result为空，尝试新浪兜底');
        const sina = await this._fetchSinaRanking(topN);
        if (sina && sina.length > 0) {
          this._cacheSet(cacheKey, 'marketRanking', sina);
          return sina;
        }
      }
      if (result.length === 0) {
        const fallback = await this._fetchMarketRankingFallback(topN);
        if (fallback && fallback.length > 0) {
          this._cacheSet(cacheKey, 'marketRanking', fallback);
          return fallback;
        }
      }
      this._cacheSet(cacheKey, 'marketRanking', result);
      return result;
    } catch (e) {
      console.error('fetchMarketRanking error:', e);
      return [];
    }
  },

  /** v4.4 P32: fetchMarketRanking备用方案——用腾讯行情批量接口获取高流动性股票排行 */
  async _fetchMarketRankingFallback(topN) {
    console.log('[fetchMarketRanking] clist全部失败，启用腾讯行情备用方案');
    // 高流动性A股池（覆盖沪深主要大盘+中盘活跃股，约400只）
    const FALLBACK_CODES = [
      'sh600519','sh601318','sz000858','sh600036','sz000333','sh601166','sz002594','sh600030',
      'sh601398','sh601288','sh600028','sh601857','sh600025','sh600000','sz000651','sh601398',
      'sh601628','sz002304','sh600309','sz002352','sh603288','sz300750','sh688981','sz002415',
      'sh601225','sh600104','sz000725','sh601899','sz002475','sh601012','sh600585','sz002714',
      'sh600276','sz000002','sh601601','sz002142','sh600016','sh601818','sz000001','sh600031',
      'sh601888','sh600900','sh601668','sz000568','sz002230','sh600104','sz000625','sh601211',
      'sh600887','sz002049','sz000776','sh601336','sz300059','sz002601','sh600050','sz000768',
      'sh601919','sz002027','sh600570','sz002460','sh601899','sz300015','sh600690','sz000538',
      'sh600346','sz002352','sh601117','sz000876','sh600436','sz002241','sh601688','sz000100',
      'sh600745','sz002008','sh600588','sz002271','sh601138','sz300274','sh600406','sz002371',
      'sh600703','sz002236','sh601009','sz000938','sh600048','sz000063','sh601988','sz002736',
      'sh600015','sz000423','sh601169','sz002050','sh600660','sz300760','sh600233','sz002555',
      'sh601006','sz002466','sh600176','sz002607','sh601877','sz300347','sh600918','sz000333',
      'sh601111','sz002001','sh600196','sz002179','sh600547','sz300033','sh601838','sz002594',
      'sh600061','sz000895','sh601328','sz002568','sh601816','sz300124','sh600298','sz002459',
      'sh601377','sz000661','sh601698','sz300529','sh600583','sz002032','sh601231','sz002311',
      'sh600183','sz002294','sh600674','sz300628','sh601198','sz002739','sh600763','sz000596',
      'sh600383','sz002078','sh600809','sz002304','sh601229','sz300142','sh600132','sz002507',
      'sh600535','sz002007','sh600741','sz000800','sh601100','sz300146','sh600089','sz002714',
      'sh601633','sz000963','sh600837','sz002493','sh600208','sz300413','sh601607','sz002602',
      'sh600332','sz000513','sh600655','sz002044','sh601186','sz300003','sh601998','sz000786',
      'sh600867','sz002557','sh601669','sz002841','sh600372','sz300408','sh600038','sz000066',
      'sh601288','sz002202','sh600011','sz000703','sh601939','sz300498','sh600516','sz002460',
      'sh600150','sz000671','sh601618','sz002506','sh600111','sz300750','sh601857','sz000625',
      'sh600989','sz002459','sh601088','sz000725','sh601808','sz002230','sh600585','sz300059',
      'sh601898','sz002601','sh600019','sz000800','sh601828','sz300146','sh601989','sz002049',
      'sh600438','sz002241','sh600760','sz300274','sh601318','sz000001','sh601688','sz000100',
      'sh600570','sz002460','sh601398','sz000651','sh600036','sz000333','sh600276','sz000002',
      'sh601166','sz002594','sh601888','sh600900','sh600030','sh601012','sh600519','sz000858',
      'sh601628','sz002304','sh600309','sz002352','sh603288','sz300750','sh688981','sz002415',
      'sh601225','sh600104','sz000725','sh601899','sz002475','sh601919','sz002027','sz000568',
      'sz002230','sh601009','sz000938','sh600048','sz000063','sh601988','sz002736','sh600015',
      'sz000423','sh601169','sz002050','sh600660','sz300760','sh600233','sz002555','sh601006',
      'sz002466','sh600176','sz002607','sh601877','sz300347','sh600918','sz000333','sh601111',
      'sz002001','sh600196','sz002179','sh600547','sz300033','sh601838','sz002594','sh600061',
      'sz000895','sh601328','sz002568','sh601816','sz300124','sh600298','sz002459','sh601377',
      'sz000661','sh601698','sz300529','sh600583','sz002032','sh601231','sz002311','sh600183',
      'sz002294','sh600674','sz300628','sh601198','sz002739','sh600763','sz000596','sh600383',
      'sz002078','sh600809','sz002304','sh601229','sz300142','sh600132','sz002507','sh600535',
      'sz002007','sh600741','sz000800','sh601100','sz300146','sh600089','sz002714','sh601633',
      'sz000963','sh600837','sz002493','sh600208','sz300413','sh601607','sz002602','sh600332',
      'sz000513','sh600655','sz002044','sh601186','sz300003','sh601998','sz000786','sh600867',
      'sz002557','sh601669','sz002841','sh600372','sz300408','sh600038','sz000066','sh600011',
      'sz000703','sh601939','sz300498','sh600516','sz002460','sh600150','sz000671','sh601618',
      'sz002506','sh600111','sz300750','sh600989','sz002459','sh601088','sz000725','sh601808',
      'sz002230','sh601898','sz002601','sh600019','sz000800','sh601828','sz300146','sh601989',
      'sz002049','sh600438','sz002241','sh600760','sz300274','sh600346','sz002352','sh601117',
      'sz000876','sh600436','sz002241','sh601688','sz000100','sh600745','sz002008','sh600588',
      'sz002271','sh601138','sz300274','sh600406','sz002371','sh600703','sz002236','sh600570',
      'sz002460','sh601919','sz002027','sh600690','sz000538','sh600887','sz002049','sz000776',
      'sh601336','sz300059','sz002601','sh600050','sz000768','sh600588','sz002271','sh601138',
      'sz000625','sh601211','sh601601','sz002142','sh600016','sh601818','sz000001','sh600031',
      'sz002142','sh600016','sh601818','sz300059','sz002601','sh600050','sz000768','sh601919',
      'sz002027','sh600570','sz002460','sh601899','sz300015','sh600690','sz000538','sh600346',
      'sz002352','sh601117','sz000876','sh600436','sz002241','sh601688','sz000100','sh600745'
    ];
    // 去重
    const uniqueCodes = [...new Set(FALLBACK_CODES)];
    // 分批获取（每批50只）
    const allQuotes = {};
    const batchSize = 50;
    for (let i = 0; i < uniqueCodes.length; i += batchSize) {
      const batch = uniqueCodes.slice(i, i + batchSize);
      try {
        const quotes = await this.fetchQuotes(batch);
        if (quotes) {
          Object.entries(quotes).forEach(([code, q]) => {
            if (q && q.price > 0) {
              allQuotes[code] = {
                code: code,
                name: q.name || code,
                price: q.price || 0,
                changePct: q.changePct || 0,
                change: q.change || 0,
                volume: q.volume || 0,
                amount: q.amount || 0,  // 万元
                amplitude: q.amplitude || 0,
                turnover: q.turnover || 0,
                pe: q.pe || 0,
                high: q.high || 0,
                low: q.low || 0,
                open: q.open || 0,
                prevClose: q.prevClose || 0,
                marketCap: q.marketCap || 0,
                circCap: q.circCap || 0,
                pb: q.pb || 0,
                mainFlow: 0,
                industry: ''
              };
            }
          });
        }
      } catch (e) {
        console.warn('[fallback] 批次获取失败:', e.message);
      }
    }
    // 按成交额降序排列，取前topN只
    const sorted = Object.values(allQuotes)
      .filter(d => d.price > 0 && d.amount > 0)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, topN);
    console.log('[fetchMarketRanking] 备用方案获取到' + sorted.length + '只股票');
    return sorted;
  },

  /** 多通道获取东方财富资金流向日K线（三通道容灾，返回 {klines, source} 或 null） */
  async _fetchEMCapitalKlines(secid, lmt, klt) {
    klt = klt || 101;
    const fields1 = 'f1,f2,f3,f7';
    const fields2 = 'f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61,f62,f63,f64,f65';
    const channels = (CONFIG.EM_CAPITAL_CHANNELS && CONFIG.EM_CAPITAL_CHANNELS.length)
      ? CONFIG.EM_CAPITAL_CHANNELS
      : ['https://push2.eastmoney.com/api/qt/stock/fflow/daykline/get','https://82.push2.eastmoney.com/api/qt/stock/fflow/daykline/get','https://push2his.eastmoney.com/api/qt/stock/fflow/daykline/get'];
    const labels = ['主通道', '备用通道1', '备用通道2'];
    let lastErr = null;

    for (let i = 0; i < channels.length; i++) {
      try {
        const url = `${channels[i]}?secid=${secid}&fields1=${fields1}&fields2=${fields2}&klt=${klt}&lmt=${lmt}`;
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 8000); // 8秒超时切下一通道
        const resp = await fetch(url, { signal: ctrl.signal });
        clearTimeout(timer);
        if (!resp.ok) { lastErr = new Error('HTTP ' + resp.status); continue; }
        const text = await resp.text();
        const data = this._parseEastMoneyResp(text);
        if (data && data.data && data.data.klines && data.data.klines.length > 0) {
          return { klines: data.data.klines, source: labels[i] };
        }
        lastErr = new Error('空数据');
      } catch (e) {
        lastErr = e;
        continue; // 立即切下一通道
      }
    }
    console.warn('所有资金流向通道均失败:', lastErr && lastErr.message);
    return null;
  },

  /** 获取资金流向（近20日，三通道容灾） */
  async fetchCapitalFlow(code) {
    const cacheKey = 'capitalFlow_' + code;
    const cached = this._cacheGet(cacheKey, 'capitalFlow');
    if (cached) return cached;
    let res = null;
    try {
      // 港股 secid=116.xxxxx；沪市 1.xxx；深市/北交所 0.xxx
      let secid;
      if (code.startsWith('hk')) secid = '116.' + code.substring(2);
      else if (code.startsWith('sh')) secid = '1.' + code.substring(2);
      else secid = '0.' + code.substring(2);
      res = await this._fetchEMCapitalKlines(secid, 20);
    } catch (emErr) {
      console.warn('[fetchCapitalFlow] 东财异常:', emErr.message);
    }
    let result = [];
    try {
      if (res) {
        result = res.klines.map(line => {
          const f = line.split(',');
          return {
            date: f[0],
            mainIn: +f[1],
            smallIn: +f[2],
            medIn: +f[3],
            bigIn: +f[4],
            superIn: +f[5]
          };
        });
        result._source = res.source; // 记录数据来源通道
      }
      // v5.7: 新浪资金流兑底
      if (result.length === 0 && !code.startsWith('hk')) {
        try {
          const sinaUrl = 'https://vip.stock.finance.sina.com.cn/quotes_service/api/json_v2.php/MoneyFlow.ssl_qsfx_zjlrqs'
            + '?page=1&num=20&sort=opendate&asc=0&daima=' + code;
          const sinaCtrl = new AbortController();
          const sinaTimer = setTimeout(() => sinaCtrl.abort(), 10000);
          const sinaResp = await fetch(sinaUrl, {
            signal: sinaCtrl.signal,
            headers: { 'Referer': 'https://finance.sina.com.cn' }
          });
          clearTimeout(sinaTimer);
          if (sinaResp.ok) {
            const sinaData = await sinaResp.json();
            if (Array.isArray(sinaData) && sinaData.length > 0) {
              console.log('[资金流] 新浪兑底成功:', code, sinaData.length, '条');
              // 新浪返回按日期降序，转为升序
              sinaData.reverse();
              result = sinaData.map(item => ({
                date: item.opendate,
                mainIn: parseFloat(item.netamount) || 0,  // 新浪只有主力净流入，映射到mainIn
                smallIn: 0,
                medIn: 0,
                bigIn: 0,
                superIn: parseFloat(item.netamount) || 0
              }));
              result._source = '新浪';
            }
          }
        } catch (sinaErr) {
          console.warn('[资金流] 新浪兑底失败:', code, sinaErr && sinaErr.message);
        }
      }
      this._cacheSet(cacheKey, 'capitalFlow', result);
      return result;
    } catch (e) {
      console.error('fetchCapitalFlow error:', e);
      return [];
    }
  },

  /** v4.0 获取F10财务主要指标（东方财富ZYZB，近9期）。A股专用，港股/北交所返回null */
  /** v4.4 P19: JSONP跨域修复 — 优先fetch，失败自动降级为JSONP（东财datacenter-web接口） */
  async fetchFinancials(code) {
    if (code.startsWith('hk') || code.startsWith('us')) return null;
    const cacheKey = 'financials_' + code;
    const cached = this._cacheGet(cacheKey, 'financials');
    if (cached) return cached;
    // 北交所(8/4开头)F10接口暂不支持，直接返回null
    const num = code.substring(2);
    if (/^(8|4|92)/.test(num)) return null;

    // 方案一：原始 fetch 方式（直连 emweb F10 接口）
    try {
      const prefix = code.startsWith('sh') ? 'SH' : 'SZ';
      const url = 'https://emweb.securities.eastmoney.com/PC_HSF10/NewFinanceAnalysis/ZYZBAjaxNew?type=0&code=' + prefix + num;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const resp = await fetch(url, {
        signal: ctrl.signal,
        headers: { 'Referer': 'https://emweb.securities.eastmoney.com/' }
      });
      clearTimeout(timer);
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.data && data.data.length > 0) {
          const result = this._parseFinancialsZYZB(data);
          if (result) {
            result._source = 'fetch_zyzb';
            this._cacheSet(cacheKey, 'financials', result);
            return result;
          }
        }
      }
    } catch (e) {
      console.warn('[财报] fetch失败，降级JSONP:', code, e && e.message);
    }

    // 方案二：JSONP 降级（东财 datacenter-web 接口，支持跨域）
    try {
      const result = await this._fetchFinancialsJSONP(code);
      if (result) {
        result._source = 'jsonp_datacenter';
        this._cacheSet(cacheKey, 'financials', result);
        return result;
      }
    } catch (e) {
      console.warn('[财报] JSONP也失败:', code, e && e.message);
    }

    return null;
  },

  /** v4.4 P19: 解析原始ZYZB接口返回（保持与旧版一致） */
  _parseFinancialsZYZB(data) {
    if (!data || !data.data || data.data.length === 0) return null;
    const r = data.data[0];
    const rYoy = data.data.find(x => x.REPORT_DATE_NAME && x.REPORT_DATE_NAME.indexOf(r.REPORT_DATE_NAME.replace(/^[0-9]+/, String(parseInt(r.REPORT_DATE_NAME) - 1))) === 0) || null;
    const numOrNull = v => {
        if (v === null || v === undefined || v === '') return null;
        const n = parseFloat(v);
        return isNaN(n) ? null : n;
      };
    return {
      period: r.REPORT_DATE_NAME,
      roe: numOrNull(r.ROEJQ),                  // 加权ROE %
      grossMargin: numOrNull(r.XSMLL),          // 销售毛利率 %
      netMargin: numOrNull(r.XSJLL),            // 销售净利率 %
      revGrowth: numOrNull(r.TOTALOPERATEREVETZ),   // 营收同比 %
      profitGrowth: numOrNull(r.PARENTNETPROFITTZ), // 归母净利同比 %
      deductedGrowth: numOrNull(r.KCFJCXSYJLRTZ),   // 扣非净利同比 %
      debtRatio: numOrNull(r.ZCFZL),            // 资产负债率 %
      eps: numOrNull(r.EPSJB),                  // 每股收益
      bps: numOrNull(r.BPS),                    // 每股净资产
      ocfps: numOrNull(r.MGJYXJJE),             // 每股经营现金流
      currentRatio: numOrNull(r.LD),            // 流动比率
      invTurnover: numOrNull(r.CHZZL),          // 存货周转率
      arTurnover: numOrNull(r.YSZKZZL),         // 应收账款周转率
      assetTurnover: numOrNull(r.TOAZZL),       // 总资产周转率
      cashToRevenue: numOrNull(r.JYXJLYYSR),    // 经营现金流/营收 %（盈利含金量）
      prevRevGrowth: rYoy ? numOrNull(rYoy.TOTALOPERATEREVETZ) : null,
      prevProfitGrowth: rYoy ? numOrNull(rYoy.PARENTNETPROFITTZ) : null
    };
  },

  /** v4.4 P19: JSONP方式获取财务数据（东财datacenter-web，支持跨域）
   *  合并 RPT_LICO_FN_CPD（主要指标）+ RPT_DMSK_FN_BALANCE（资产负债表）
   */
  _fetchFinancialsJSONP(code) {
    const num = code.substring(2);
    const encodedCode = encodeURIComponent('"' + num + '"');
    // 接口1：主要财务指标（ROE、EPS、BPS、营收增速、净利增速、毛利率、每股现金流）
    const urlMain = 'https://datacenter-web.eastmoney.com/api/data/v1/get?' +
      'reportName=RPT_LICO_FN_CPD' +
      '&columns=ALL' +
      '&filter=(SECURITY_CODE%3D' + encodedCode + ')' +
      '&pageSize=10&pageNumber=1' +
      '&sortColumns=REPORTDATE&sortTypes=-1' +
      '&source=WEB&client=WEB';

    return new Promise((resolve) => {
      const cbName = '__zg_fin_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
      let timer = null;
      let script = null;
      let done = false;

      const cleanup = () => {
        if (timer) { clearTimeout(timer); timer = null; }
        if (script && script.parentNode) {
          script.parentNode.removeChild(script);
          script = null;
        }
        try { delete window[cbName]; } catch (e) { window[cbName] = null; }
      };

      const finish = (result) => {
        if (done) return;
        done = true;
        cleanup();
        resolve(result);
      };

      window[cbName] = (resp) => {
        try {
          if (!resp || !resp.result || !resp.result.data || resp.result.data.length === 0) {
            finish(null);
            return;
          }
          const list = resp.result.data;
          // 取最新一期 + 去年同期
          const r = list[0];
          // 找去年同期（同报告期类型）
          const currentDate = r.REPORTDATE || '';
          const currentYear = parseInt(currentDate.substring(0, 4));
          const rYoy = list.find(x => {
            const d = x.REPORTDATE || '';
            return d.substring(0, 4) === String(currentYear - 1) &&
                   d.substring(4) === currentDate.substring(4) &&
                   x.QDATE && r.QDATE && x.QDATE.substring(4) === r.QDATE.substring(4);
          }) || null;

          const numOrNull = v => {
            if (v === null || v === undefined || v === '') return null;
            const n = parseFloat(v);
            return isNaN(n) ? null : n;
          };

          const result = {
            period: r.DATATYPE || (r.REPORTDATE ? r.REPORTDATE.substring(0, 10) : ''),
            roe: numOrNull(r.WEIGHTAVG_ROE),          // 加权ROE %
            grossMargin: numOrNull(r.XSMLL),          // 销售毛利率 %
            netMargin: null,                           // 该接口没有净利率
            revGrowth: numOrNull(r.YSTZ),              // 营收同比 %
            profitGrowth: numOrNull(r.SJLTZ),          // 归母净利同比 %
            deductedGrowth: null,                      // 该接口没有扣非增速
            debtRatio: null,                           // 后面从资产负债表接口补
            eps: numOrNull(r.BASIC_EPS),               // 基本每股收益
            bps: numOrNull(r.BPS),                     // 每股净资产
            ocfps: numOrNull(r.MGJYXJJE),              // 每股经营现金流
            currentRatio: null,                        // 后面从资产负债表接口补
            invTurnover: null,
            arTurnover: null,
            assetTurnover: null,
            cashToRevenue: null,
            prevRevGrowth: rYoy ? numOrNull(rYoy.YSTZ) : null,
            prevProfitGrowth: rYoy ? numOrNull(rYoy.SJLTZ) : null
          };

          // 继续用 JSONP 获取资产负债表数据（补全 debtRatio、currentRatio）
          const urlBalance = 'https://datacenter-web.eastmoney.com/api/data/v1/get?' +
            'reportName=RPT_DMSK_FN_BALANCE' +
            '&columns=SECURITY_CODE,REPORT_DATE,DEBT_ASSET_RATIO,CURRENT_RATIO,TOTAL_ASSETS,TOTAL_LIABILITIES,TOTAL_EQUITY' +
            '&filter=(SECURITY_CODE%3D' + encodedCode + ')' +
            '&pageSize=2&pageNumber=1' +
            '&sortColumns=REPORT_DATE&sortTypes=-1' +
            '&source=WEB&client=WEB';

          const cbName2 = '__zg_bal_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
          let timer2 = null;
          let script2 = null;
          let done2 = false;

          const cleanup2 = () => {
            if (timer2) { clearTimeout(timer2); timer2 = null; }
            if (script2 && script2.parentNode) {
              script2.parentNode.removeChild(script2);
              script2 = null;
            }
            try { delete window[cbName2]; } catch (e) { window[cbName2] = null; }
          };

          const finish2 = () => {
            if (done2) return;
            done2 = true;
            cleanup2();
            finish(result);
          };

          window[cbName2] = (resp2) => {
            try {
              if (resp2 && resp2.result && resp2.result.data && resp2.result.data.length > 0) {
                const bal = resp2.result.data[0];
                result.debtRatio = numOrNull(bal.DEBT_ASSET_RATIO);
                result.currentRatio = numOrNull(bal.CURRENT_RATIO);
              }
            } catch (e2) { /* ignore */ }
            finish2();
          };

          script2 = document.createElement('script');
          script2.src = urlBalance + '&callback=' + cbName2;
          script2.onerror = () => finish2();
          timer2 = setTimeout(() => finish2(), 6000);
          document.head.appendChild(script2);

        } catch (e) {
          console.warn('[财报] JSONP解析失败:', code, e && e.message);
          finish(null);
        }
      };

      script = document.createElement('script');
      script.src = urlMain + '&callback=' + cbName;
      script.onerror = () => finish(null);
      timer = setTimeout(() => finish(null), 8000);
      document.head.appendChild(script);
    });
  },

/** v4.0 获取龙虎榜历史（近90天上榜记录，含机构席位与上榜后表现）。A股专用 */
  async fetchDragonTiger(code) {
    if (code.startsWith('hk') || code.startsWith('us')) return null;
    const cacheKey = 'dragonTiger_' + code;
    const cached = this._cacheGet(cacheKey, 'dragonTiger');
    if (cached) return cached;
    try {
      const num = code.substring(2);
      const url = 'https://datacenter-web.eastmoney.com/api/data/v1/get?' +
        'reportName=RPT_DAILYBILLBOARD_DETAILS&sortColumns=TRADE_DATE&sortTypes=-1' +
        '&pageSize=5&pageNumber=1&columns=ALL' +
        '&filter=(SECURITY_CODE%3D%22' + num + '%22)(TRADE_DATE%3E%3D%27' +
        this._dateNDaysAgo(120) + '%27)';
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const resp = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!resp.ok) return null;
      const data = await resp.json();
      if (!data || !data.result || !data.result.data || data.result.data.length === 0) {
        this._cacheSet(cacheKey, 'dragonTiger', []);
        return [];
      }
      const list = data.result.data.map(d => ({
        date: (d.TRADE_DATE || '').substring(0, 10),
        reason: d.EXPLANATION || '',
        seatInfo: d.EXPLAIN || '',
        netBuy: d.BILLBOARD_NET_AMT || 0,        // 龙虎榜净买额（元）
        buy: d.BILLBOARD_BUY_AMT || 0,
        sell: d.BILLBOARD_SELL_AMT || 0,
        dealAmount: d.BILLBOARD_DEAL_AMT || 0,   // 龙虎榜成交额
        dealRatio: d.DEAL_AMOUNT_RATIO || 0,     // 龙虎榜成交占比 %
        changeRate: d.CHANGE_RATE || 0,          // 当日涨跌幅 %
        turnover: d.TURNOVERRATE || 0,
        d1: d.D1_CLOSE_ADJCHRATE,                // 上榜后1日
        d2: d.D2_CLOSE_ADJCHRATE,
        d5: d.D5_CLOSE_ADJCHRATE,
        d10: d.D10_CLOSE_ADJCHRATE
      }));
      this._cacheSet(cacheKey, 'dragonTiger', list);
      return list;
    } catch (e) {
      console.warn('[龙虎榜] 获取失败:', code, e && e.message);
      return null;
    }
  },

  /** v4.4 P3 大盘情绪增强：沪深创三大指数涨跌幅 + 总成交额 */
  async fetchMarketBreadth() {
    const cached = this._cacheGet('marketBreadth', 'marketBreadth');
    if (cached) return cached;
    try {
      // f2最新价 f3涨跌幅 f6成交额 f12代码 f14名称
      const url = 'https://push2.eastmoney.com/api/qt/ulist.np/get?fltt=2&invt=2'
        + '&fields=f2,f3,f6,f12,f14&secids=1.000001,0.399001,0.399006';
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      const resp = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timer);
      const data = await resp.json();
      if (data && data.data && Array.isArray(data.data.diff) && data.data.diff.length > 0) {
        const idx = data.data.diff.map(d => ({
          name: d.f14,
          changePct: parseFloat(d.f3) || 0,
          amount: parseFloat(d.f6) || 0
        }));
        const avg = idx.reduce((sum, x) => sum + x.changePct, 0) / idx.length;
        const totalAmount = idx.reduce((sum, x) => sum + x.amount, 0);
        const payload = { indexes: idx, avgChange: avg, totalAmount };
        this._cacheSet('marketBreadth', 'marketBreadth', payload);
        return payload;
      }
    } catch (e) {
      console.warn('[大盘情绪] 东财获取失败:', e && e.message);
    }
    // v5.6: 东财ulist失败/返回空时，兜底到腾讯指数接口
    try {
      console.warn('[大盘情绪] 东财失败，降级到腾讯指数');
      const tUrl = 'https://qt.gtimg.cn/q=sh000001,sz399001,sz399006';
      const ctrl2 = new AbortController();
      const timer2 = setTimeout(() => ctrl2.abort(), 8000);
      const resp2 = await fetch(tUrl, { signal: ctrl2.signal });
      clearTimeout(timer2);
      const buf = await resp2.arrayBuffer();
      const text = Utils.gbkToUtf8(buf);
      const lines = text.split('\n').filter(l => l.trim().length > 0);
      const idx = [];
      const nameMap = { '000001': '上证指数', '399001': '深证成指', '399006': '创业板指' };
      for (const line of lines) {
        // 格式: v_sh000001="1~上证指数~000001~3681.47~..."
        const m = line.match(/v_\w+="([^"]+)"/);
        if (!m) continue;
        const parts = m[1].split('~');
        if (parts.length < 38) continue;
        const code = parts[2] || '';
        const name = parts[1] || nameMap[code] || code;
        const changePct = parseFloat(parts[32]) || 0;
        // 腾讯索引37是成交额(万元)，现有amount口径为元，需*10000统一
        const amount = (parseFloat(parts[37]) || 0) * 10000;
        idx.push({ name, changePct, amount });
      }
      if (idx.length === 0) return null;
      const avg = idx.reduce((sum, x) => sum + x.changePct, 0) / idx.length;
      const totalAmount = idx.reduce((sum, x) => sum + x.amount, 0);
      const payload = { indexes: idx, avgChange: avg, totalAmount };
      this._cacheSet('marketBreadth', 'marketBreadth', payload);
      console.log('[大盘情绪] 腾讯指数兜底成功，获取到', idx.length, '个指数');
      return payload;
    } catch (e2) {
      console.warn('[大盘情绪] 腾讯指数兜底也失败:', e2 && e2.message);
      return null;
    }
  },

  /** v4.1 全市场龙虎榜批量（近3日，1次请求；返回 {code: record} 映射，用于事件催化因子） */
  async fetchDragonTigerBatch(days = 3) {
    const cacheKey = 'dtBatch_' + days;
    const cached = this._cacheGet(cacheKey, 'dragonTigerBatch');
    if (cached) return cached;
    try {
      const d = new Date();
      d.setDate(d.getDate() - days);
      const since = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const map = {};
      for (let pn = 1; pn <= 4; pn++) {
        const url = 'https://datacenter-web.eastmoney.com/api/data/v1/get?'
          + 'reportName=RPT_DAILYBILLBOARD_DETAILS&sortColumns=TRADE_DATE&sortTypes=-1'
          + '&pageSize=200&pageNumber=' + pn + '&columns=SECURITY_CODE,SECURITY_NAME_ABBR,TRADE_DATE,EXPLAIN,BILLBOARD_NET_AMT,CHANGE_RATE'
          + '&filter=(TRADE_DATE%3E%3D%27' + since + '%27)';
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 8000);
        const resp = await fetch(url, { signal: ctrl.signal });
        clearTimeout(timer);
        if (!resp.ok) break;
        const data = await resp.json();
        const rows = data && data.result && data.result.data;
        if (!rows || rows.length === 0) break;
        rows.forEach(r => {
          const code = String(r.SECURITY_CODE || '');
          if (!code) return;
          const date = (r.TRADE_DATE || '').substring(0, 10);
          const prev = map[code];
          // 同一股票多次上榜保留最新一条，净买额累加
          if (!prev) {
            map[code] = {
              date,
              seatInfo: r.EXPLAIN || '',
              netBuy: r.BILLBOARD_NET_AMT || 0,
              changeRate: r.CHANGE_RATE || 0,
              times: 1
            };
          } else {
            prev.netBuy += (r.BILLBOARD_NET_AMT || 0);
            prev.times += 1;
            if (date > prev.date) { prev.date = date; prev.seatInfo = r.EXPLAIN || prev.seatInfo; }
          }
        });
        if (data.result.pages && pn >= data.result.pages) break;
      }
      this._cacheSet(cacheKey, 'dragonTigerBatch', map);
      return map;
    } catch (e) {
      console.warn('[龙虎榜批量] 获取失败:', e && e.message);
      return {};
    }
  },

  /** v4.0 腾讯实时资金流（ff_前缀，今日主力净流入，单位万元）。作为东财日K的盘中补充 */
  async fetchRealtimeFlow(code) {
    const cacheKey = 'rtflow_' + code;
    const cached = this._cacheGet(cacheKey, 'realtimeFlow');
    if (cached) return cached;
    try {
      const prefix = code.startsWith('hk') ? 'hk' : (code.startsWith('sh') ? 'sh' : 'sz');
      const num = code.substring(2);
      const varName = 'v_ff_' + prefix + num;
      const txt = await new Promise((resolve, reject) => {
        const t = setTimeout(() => { cleanup(); reject(new Error('timeout')); }, 6000);
        const script = document.createElement('script');
        const cleanup = () => {
          clearTimeout(t);
          try { delete window[varName]; } catch(e) { window[varName] = undefined; }
          if (script.parentNode) script.parentNode.removeChild(script);
        };
        script.src = 'https://qt.gtimg.cn/q=ff_' + prefix + num;
        script.onload = () => { resolve(window[varName] || null); cleanup(); };
        script.onerror = () => { cleanup(); reject(new Error('load error')); };
        document.head.appendChild(script);
      });
      // v_ff_xx="主力流入,主力流出,主力净流入,主力净流入占比,..." 单位万元
      if (txt && typeof txt === 'string') {
        const f = txt.split('~').length > 1 ? txt.split('~') : txt.split(',');
        const mainNetWan = parseFloat(f[2]);
        if (!isNaN(mainNetWan)) {
          const result = { mainNet: mainNetWan * 1e4, mainNetWan, source: '腾讯实时' };
          this._cacheSet(cacheKey, 'realtimeFlow', result);
          return result;
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  },

  /** v4.0 N天前日期 YYYY-MM-DD */
  _dateNDaysAgo(n) {
    const d = new Date(Date.now() - n * 86400000);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },

  /** 获取公告新闻 */
  async fetchNews(code) {
    const cacheKey = 'news_' + code;
    const cached = this._cacheGet(cacheKey, 'news');
    if (cached) return cached;
    // 港股/美股公告接口与A股不同，暂不支持（返回空，不影响分析主流程）
    if (code.startsWith('hk') || code.startsWith('us')) {
      this._cacheSet(cacheKey, 'news', []);
      return [];
    }
    try {
      const stockCode = code.substring(2);
      const url = `${CONFIG.EM_NEWS}?sr=-1&page_size=10&page_index=1&ann_type=A&stock_list=${stockCode}&f_node=0&s_node=0`;
      const newsCtrl = new AbortController();
      const newsTimer = setTimeout(() => newsCtrl.abort(), 8000);
      const resp = await fetch(url, { signal: newsCtrl.signal });
      clearTimeout(newsTimer);
      const text = await resp.text();
      const data = this._parseEastMoneyResp(text);
      let result = [];
      if (data && data.data && data.data.list) {
        result = data.data.list.map(item => ({
          title: item.title || '',
          time: item.notice_date || '',
          type: item.columns ? item.columns[0]?.column_name : '公告'
        }));
      }
      this._cacheSet(cacheKey, 'news', result);
      return result;
    } catch (e) {
      console.error('fetchNews error:', e);
      return [];
    }
  },

  /** 通用解析东方财富API响应（兼容JSON/JSONP/带cb=/不带cb=等多种格式） */
  _parseEastMoneyResp(text) {
    if (!text) return null;
    let s = text.trim();
    // 移除开头/结尾空白
    s = s.replace(/^\s+|\s+$/g, '');
    // 移除 JSONP 回调: xxx({...}) 或 xxx({...});
    const m = s.match(/^\w+\s*\(\s*([\s\S]+?)\s*\);?$/);
    if (m) s = m[1];
    // 移除末尾分号
    s = s.replace(/;\s*$/, '');
    try {
      return JSON.parse(s);
    } catch (e) {
      console.warn('_parseEastMoneyResp JSON parse failed, raw=', text.substring(0, 200));
      return null;
    }
  },

  /** v5.0: 板块黑名单关键词（命中即剔除，含"融资融券""两融"等） */
  _EXCLUDED_BOARD_KEYWORDS: ['融资融券', '两融'],

  /** v5.0: 判断板块名称是否命中黑名单 */
  _isExcludedBoard(name) {
    if (!name) return false;
    return this._EXCLUDED_BOARD_KEYWORDS.some(kw => name.includes(kw));
  },

  /** v5.7: 板块数据兑底 - 从全市场行情聚合板块排行
   *  调用 fetchTopMarketStocks(300)（已有新浪兑底），按 industry 分组计算
   *  返回结构与 fetchSectorRank 一致（code/name/changePct/mainFlow/upCount/downCount/turnoverPct） */
  async _aggregateSectorsFromStocks(topN = 30) {
    try {
      const stocks = await this.fetchTopMarketStocks(300);
      if (!stocks || stocks.length === 0) return [];
      // 按 industry 分组
      const groups = {};
      for (const s of stocks) {
        const ind = (s.industry || '').trim();
        if (!ind) continue; // 无行业标签的跳过
        if (!groups[ind]) groups[ind] = [];
        groups[ind].push(s);
      }
      // 计算每组统计
      const sectors = Object.entries(groups).map(([name, members]) => {
        const changePct = members.reduce((sum, m) => sum + (m.changePct || 0), 0) / members.length;
        const mainFlow = members.reduce((sum, m) => sum + (m.mainFlow || 0), 0);
        const amount = members.reduce((sum, m) => sum + (m.amount || 0), 0);
        const upCount = members.filter(m => (m.changePct || 0) > 0).length;
        const downCount = members.filter(m => (m.changePct || 0) < 0).length;
        return {
          code: '',  // 聚合板块无单一代码
          name: name,
          changePct: Math.round(changePct * 100) / 100,
          mainFlow: Math.round(mainFlow),
          turnoverPct: 0,
          upCount: upCount,
          downCount: downCount,
          stockCount: members.length,
          amount: Math.round(amount)
        };
      });
      // 按涨幅降序
      sectors.sort((a, b) => b.changePct - a.changePct);
      console.log('[板块兑底] 聚合了', Object.keys(groups).length, '个行业，返回前', Math.min(topN, sectors.length), '个');
      return sectors.slice(0, topN);
    } catch (e) {
      console.warn('[_aggregateSectorsFromStocks] 失败:', e && e.message);
      return [];
    }
  },

  /** 获取板块排行（行业板块 m:90+t:2，按涨幅排序） */
  async fetchSectorRank(topN = 10) {
    const cacheKey = 'sectorRank_industry_' + topN;
    const cached = this._cacheGet(cacheKey, 'sectorRank');
    if (cached) return cached;
    let json = null;
    try {
      const fetchCount = topN + 5;
      const queryStr = `fid=f3&po=1&pz=${fetchCount}&pn=1&np=1&fltt=2&invt=2&ut=b2884a393a59ad64002292a3e90d46a5&fs=m:90+t:2&fields=f2,f3,f8,f12,f14,f62,f104,f105`;
      json = await this._fetchEMClist(queryStr);
    } catch (e) {
      console.warn('[fetchSectorRank] 东财异常:', e.message);
    }
    if (!json) {
      console.warn('fetchSectorRank 东财失败，启用行情聚合兑底');
      const agg = await this._aggregateSectorsFromStocks(topN);
      if (agg.length > 0) {
        this._cacheSet(cacheKey, 'sectorRank', agg);
        return agg;
      }
      return [];
    }
    try {
      const result = json.data.diff.map(item => ({
        code: String(item.f12 || ''),
        name: String(item.f14 || ''),
        changePct: parseFloat(item.f3) || 0,
        mainFlow: parseFloat(item.f62) || 0,
        turnoverPct: parseFloat(item.f8) || 0,
        upCount: parseInt(item.f104) || 0,
        downCount: parseInt(item.f105) || 0,
      })).filter(s => s.code && s.name && !this._isExcludedBoard(s.name)).slice(0, topN);
      this._cacheSet(cacheKey, 'sectorRank', result);
      return result;
    } catch (e) {
      console.error('fetchSectorRank error:', e);
      return [];
    }
  },

  /** v5.13: 行业列表 localStorage 兜底缓存（写入） */
  _saveIndustryCacheLS(list) {
    try {
      if (!list || !list.length) return;
      localStorage.setItem('zhigu_industry_cache_v1', JSON.stringify({ ts: Date.now(), data: list }));
    } catch (e) { /* 配额/隐私模式忽略 */ }
  },

  /** v5.13: 行业列表 localStorage 兜底缓存（读取，即使过期也返回） */
  _loadIndustryCacheLS() {
    try {
      const raw = localStorage.getItem('zhigu_industry_cache_v1');
      if (!raw) return [];
      const obj = JSON.parse(raw);
      if (obj && Array.isArray(obj.data) && obj.data.length > 0) {
        console.log('[新浪行业] localStorage兜底命中:', obj.data.length, '个, 缓存时间:', new Date(obj.ts).toLocaleString());
        return obj.data;
      }
    } catch (e) { /* ignore */ }
    return [];
  },

  /** v5.10: 获取新浪行业板块列表（JSONP，49个行业，CORS可用）
   *  返回按涨跌幅降序排列的数组：{code, name, stockCount, changePct, amount, leaderCode, leaderName, leaderChangePct} */
  async fetchSinaIndustryList() {
    const cacheKey = 'sinaIndustryList';
    const cached = this._cacheGet(cacheKey, 'sinaIndustry');
    if (cached) return cached;
    const _indT0 = Date.now();
    // v5.14: 通道健康度——sina_hy_jsonp 冷却期内直接走本地缓存，不再白等 10 秒超时
    if (typeof ChannelManager !== 'undefined' && !ChannelManager.isUsable('industry', 'sina_hy_jsonp')) {
      const lsCd = this._loadIndustryCacheLS();
      if (lsCd.length > 0) {
        console.log('[新浪行业] v5.14: sina_hy_jsonp 冷却中，直接使用localStorage缓存', lsCd.length, '个行业');
        try { ChannelManager.report('industry', 'local_cache', true, 0); } catch (e0) {}
        this._cacheSet(cacheKey, 'sinaIndustry', lsCd);
        return lsCd;
      }
    }
    try {
      // JSONP方式加载（GBK编码），使用已有的_jsonp方法
      const raw = await this._jsonp(
        'https://vip.stock.finance.sina.com.cn/q/view/newSinaHy.php',
        'S_Finance_bankuai_sinaindustry',
        10000
      );
      if (!raw || typeof raw !== 'object') {
        console.warn('[新浪行业] JSONP返回空或非对象');
        if (typeof ChannelManager !== 'undefined') { try { ChannelManager.report('industry', 'sina_hy_jsonp', false, Date.now() - _indT0); } catch (e0) {} }
        // 清理window上残留的变量
        try { delete window.S_Finance_bankuai_sinaindustry; } catch(e2) {}
        // v5.13: localStorage兜底
        const lsCacheEmpty = this._loadIndustryCacheLS();
        if (lsCacheEmpty.length > 0) {
          this._cacheSet(cacheKey, 'sinaIndustry', lsCacheEmpty);
          return lsCacheEmpty;
        }
        return [];
      }
      const result = [];
      for (const [nodeCode, valueStr] of Object.entries(raw)) {
        if (typeof valueStr !== 'string') continue;
        const parts = valueStr.split(',');
        if (parts.length < 13) continue;
        result.push({
          code: parts[0] || nodeCode,
          name: parts[1] || '',
          stockCount: parseInt(parts[2]) || 0,
          avgPrice: parseFloat(parts[3]) || 0,
          changeAmt: parseFloat(parts[4]) || 0,
          changePct: parseFloat(parts[5]) || 0,
          volume: parseInt(parts[6]) || 0,
          amount: parseFloat(parts[7]) || 0,
          leaderCode: parts[8] || '',
          leaderChangePct: parseFloat(parts[9]) || 0,
          leaderPrice: parseFloat(parts[10]) || 0,
          leaderName: parts[12] || ''
        });
      }
      // 清理window上残留的变量
      try { delete window.S_Finance_bankuai_sinaindustry; } catch(e2) {}
      // 按涨跌幅降序排列
      result.sort((a, b) => b.changePct - a.changePct);
      console.log('[新浪行业] 获取成功:', result.length, '个行业');
      if (typeof ChannelManager !== 'undefined') { try { ChannelManager.report('industry', 'sina_hy_jsonp', result.length > 0, Date.now() - _indT0); } catch (e0) {} }
      this._cacheSet(cacheKey, 'sinaIndustry', result);
      // v5.13: 成功后持久化到localStorage，避免单次JSONP失败导致模块二长期空白
      this._saveIndustryCacheLS(result);
      return result;
    } catch (e) {
      console.warn('[fetchSinaIndustryList] 失败:', e && e.message);
      if (typeof ChannelManager !== 'undefined') { try { ChannelManager.report('industry', 'sina_hy_jsonp', false, Date.now() - _indT0); } catch (e0) {} }
      try { delete window.S_Finance_bankuai_sinaindustry; } catch(e2) {}
      // v5.13: localStorage兜底（即使过期也返回）
      const lsCacheFail = this._loadIndustryCacheLS();
      if (lsCacheFail.length > 0) {
        this._cacheSet(cacheKey, 'sinaIndustry', lsCacheFail);
        return lsCacheFail;
      }
      return [];
    }
  },

  /** v5.10: 查询个股所属行业（三层兜底）
   *  第一层：CONFIG.SECTORS本地映射（立即返回）
   *  第二层：遍历新浪行业成分股接口匹配（缓存24小时到localStorage）
   *  第三层：DiagnosticEngine._inferSectorTypeFromName推断
   *  返回 {name, code, from} 或 null */
  async fetchStockIndustry(code) {
    // 第一层：本地映射
    if (CONFIG.SECTORS[code]) {
      return { name: CONFIG.SECTORS[code].name, code: code, from: 'local' };
    }
    // 第二层：从localStorage缓存读取
    const cacheKey = 'zhigu_industry_map_' + code;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.name && (Date.now() - parsed.ts < 86400000)) {
          return { name: parsed.name, code: code, from: 'cache' };
        }
      }
    } catch (e) { /* ignore */ }
    // 第三层：遍历新浪行业列表，逐个查成分股匹配
    try {
      const industries = await this.fetchSinaIndustryList();
      if (industries.length === 0) return null;
      // 按成交额从大到小排序（优先匹配成交额大的行业）
      const sorted = industries.slice().sort((a, b) => b.amount - a.amount);
      for (const ind of sorted) {
        try {
          const nodeCode = ind.code;
          const url = 'https://vip.stock.finance.sina.com.cn/quotes_service/api/json_v2.php/Market_Center.getHQNodeData'
            + '?page=1&num=100&sort=amount&asc=0&node=' + nodeCode;
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 8000);
          const resp = await fetch(url, { signal: ctrl.signal });
          clearTimeout(timer);
          if (!resp.ok) continue;
          const stocks = await resp.json();
          if (!Array.isArray(stocks)) continue;
          // 匹配：新浪返回的symbol格式为 sh600519 / sz000858
          const matched = stocks.find(s => {
            const sym = (s.symbol || '').toLowerCase();
            return sym === code || (s.code && (code.replace(/^(sh|sz|bj)/, '') === s.code));
          });
          if (matched) {
            // 缓存到localStorage 24小时
            try {
              localStorage.setItem(cacheKey, JSON.stringify({ name: ind.name, ts: Date.now() }));
            } catch(e2) { /* quota exceeded */ }
            return { name: ind.name, code: code, from: 'sina_component' };
          }
        } catch (e2) {
          // 单个行业查询失败，继续下一个
          continue;
        }
      }
    } catch (e) {
      console.warn('[fetchStockIndustry] 新浪行业匹配失败:', e && e.message);
    }
    return null;
  },

  /** 获取概念板块排行（m:90+t:3，行业板块失败时的降级方案） */
  async fetchConceptSectors(topN = 10) {
    const cacheKey = 'sectorRank_concept_' + topN;
    const cached = this._cacheGet(cacheKey, 'sectorRank');
    if (cached) return cached;
    let json = null;
    try {
      const fetchCount = topN + 5;
      const queryStr = `fid=f3&po=1&pz=${fetchCount}&pn=1&np=1&fltt=2&invt=2&ut=b2884a393a59ad64002292a3e90d46a5&fs=m:90+t:3&fields=f2,f3,f8,f12,f14,f62,f104,f105`;
      json = await this._fetchEMClist(queryStr);
    } catch (e) {
      console.warn('[fetchConceptSectors] 东财异常:', e.message);
    }
    if (!json) {
      // v5.7: 概念板块无法聚合，降级为行业聚合结果
      console.warn('fetchConceptSectors 东财失败，降级为行业聚合');
      const agg = await this._aggregateSectorsFromStocks(topN);
      if (agg.length > 0) {
        this._cacheSet(cacheKey, 'sectorRank', agg);
        return agg;
      }
      return [];
    }
    try {
      const result = json.data.diff.map(item => ({
        code: String(item.f12 || ''),
        name: String(item.f14 || ''),
        changePct: parseFloat(item.f3) || 0,
        mainFlow: parseFloat(item.f62) || 0,
        turnoverPct: parseFloat(item.f8) || 0,
        upCount: parseInt(item.f104) || 0,
        downCount: parseInt(item.f105) || 0,
      })).filter(s => s.code && s.name && !this._isExcludedBoard(s.name)).slice(0, topN);
      this._cacheSet(cacheKey, 'sectorRank', result);
      return result;
    } catch (e) {
      console.error('fetchConceptSectors error:', e);
      return [];
    }
  },

  /** 获取板块内成分股（按主力净流入排序） */
  async fetchSectorStocks(sectorCode, topN = 4) {
    const cacheKey = 'sectorStocks_' + sectorCode + '_' + topN;
    const cached = this._cacheGet(cacheKey, 'sectorStocks');
    if (cached) return cached;
    try {
      const queryStr = `fid=f62&po=1&pz=${topN}&pn=1&np=1&fltt=2&invt=2&ut=b2884a393a59ad64002292a3e90d46a5&fs=b:${sectorCode}+f:!50&fields=f2,f3,f5,f6,f7,f8,f9,f12,f14,f15,f16,f20,f23,f62`;
      const json = await this._fetchEMClist(queryStr);
      if (!json) {
        console.warn('fetchSectorStocks', sectorCode, '所有通道失败');
        return [];
      }
      const result = json.data.diff.map(item => {
        const rawCode = String(item.f12 || '');
        const price = parseFloat(item.f2);
        if (!rawCode || !(price > 0)) return null;
        let prefix = 'sz';
        if (rawCode.startsWith('6')) prefix = 'sh';
        else if (rawCode.startsWith('8') || rawCode.startsWith('4')) prefix = 'bj';
        return {
          code: prefix + rawCode,
          rawCode,
          name: String(item.f14 || ''),
          price,
          changePct: parseFloat(item.f3) || 0,
          volume: parseFloat(item.f5) || 0,
          amount: parseFloat(item.f6) || 0,
          amplitude: parseFloat(item.f7) || 0,
          turnover: parseFloat(item.f8) || 0,
          pe: parseFloat(item.f9) || 0,
          mainFlow: parseFloat(item.f62) || 0,
          pb: parseFloat(item.f23) || 0,
          marketCap: parseFloat(item.f20) ? parseFloat(item.f20) / 1e8 : 0,
          industry: String(item.f100 || '').trim() || '',
        };
      }).filter(Boolean);
      this._cacheSet(cacheKey, 'sectorStocks', result);
      return result;
    } catch (e) {
      console.error('fetchSectorStocks error:', e);
      return [];
    }
  },

  /** v4.4 P15: 板块三维热度评分（资金40 + 情绪30 + 趋势30 = 100分）
   * @param {Object} sector - 板块对象 {name, changePct, mainFlow, turnoverPct, upCount, downCount, ...}
   * @param {Object} [opts] - { prevSector: 昨日同板块快照, sectorAmount: 板块成交额估算 }
   * @returns {Object} { totalScore, fundScore, sentimentScore, trendScore, details }
   */
  calcSectorHeatScore(sector, opts) {
    opts = opts || {};
    const prev = opts.prevSector || null;
    const details = {};

    // ========== 资金维度（40分）==========
    let fundScore = 0;
    const mainFlow = sector.mainFlow || 0; // 单位：元（东财f62单位为元）
    const mainFlowYi = mainFlow / 1e8; // 转为亿元
    // 1) 主力净流入额（15分）：>5亿满分，线性递减
    const flowScore = Math.max(0, Math.min(15, (mainFlowYi / 5) * 15));
    fundScore += flowScore;
    details.mainFlowScore = flowScore;
    details.mainFlowYi = mainFlowYi;

    // 2) 主力净流入比（10分）：流入额/成交额，>3%满分
    // 板块成交额估算：换手率 × 流通市值（粗略估计用 turnoverPct 代替比例，或者从成分股估算）
    // 降级方案：用净流入/上涨家数粗略替代（因为没有板块总成交额），或直接给保守分
    let mainRatioScore = 5; // 无数据时给5分基准
    if (sector.amount && sector.amount > 0) {
      const ratio = (mainFlow / sector.amount) * 100;
      mainRatioScore = Math.max(0, Math.min(10, (ratio / 3) * 10));
    } else if (sector.upCount > 0) {
      // 用 净流入/上涨家数 粗略判断（亿元/只）
      const perStock = Math.abs(mainFlowYi) / Math.max(1, sector.upCount);
      if (mainFlowYi > 0) {
        mainRatioScore = Math.max(0, Math.min(10, perStock * 20)); // 每只0.5亿即满分
      } else {
        mainRatioScore = 0;
      }
    }
    fundScore += mainRatioScore;
    details.mainRatioScore = mainRatioScore;

    // 3) 板块上涨家数占比（10分）：上涨家数/(上涨+下跌)，>70%满分
    const totalActive = (sector.upCount || 0) + (sector.downCount || 0);
    let upRatioScore = 0;
    if (totalActive > 0) {
      const upRatio = sector.upCount / totalActive;
      upRatioScore = Math.max(0, Math.min(10, (upRatio / 0.7) * 10));
      details.upRatio = upRatio;
    } else {
      details.upRatio = 0.5;
      upRatioScore = 5; // 无数据保守估计
    }
    fundScore += upRatioScore;
    details.upRatioScore = upRatioScore;

    // 4) 板块换手率（5分）：3-8%健康区间满分
    const turnover = sector.turnoverPct || 0;
    let turnoverScore = 0;
    if (turnover >= 3 && turnover <= 8) {
      turnoverScore = 5;
    } else if (turnover > 8 && turnover <= 15) {
      turnoverScore = 3 + (15 - turnover) / 7 * 2; // 8-15%从3分到5分递减... 不对，过热应该减分
      turnoverScore = 5 - (turnover - 8) / 7 * 2; // 8-15%: 5→3
      turnoverScore = Math.max(2, turnoverScore);
    } else if (turnover > 15) {
      turnoverScore = 2; // 过热
    } else if (turnover > 0 && turnover < 3) {
      turnoverScore = Math.max(1, (turnover / 3) * 5); // 0-3%线性递增
    } else {
      turnoverScore = 2; // 无数据保守
    }
    fundScore += turnoverScore;
    details.turnoverScore = turnoverScore;
    details.fundScore = fundScore;

    // ========== 情绪维度（30分）==========
    let sentimentScore = 0;
    // 1) 板块涨幅（15分）：>3%满分，0-3%线性
    const chg = sector.changePct || 0;
    let chgScore = 0;
    if (chg > 0) {
      chgScore = Math.max(0, Math.min(15, (chg / 3) * 15));
    } else if (chg < -2) {
      chgScore = -5; // 大跌反向扣分
    } else {
      chgScore = 0;
    }
    sentimentScore += chgScore;
    details.chgScore = chgScore;

    // 2) 板块内涨停股数（10分）：>5只满分（从上涨家数和涨幅估算）
    // 东财板块API没有直接的涨停股数字段，用上涨家数×涨停率粗略估算
    // 估算：板块涨幅越大，涨停率越高；上涨家数越多，涨停数越多
    let limitUpEstimate = 0;
    if (sector.upCount > 0 && chg > 0) {
      // 粗略估算：板块涨幅每1%约有2%的个股涨停
      const limitUpRate = Math.min(0.15, chg * 0.02);
      limitUpEstimate = Math.round(sector.upCount * limitUpRate);
    }
    const limitUpScore = Math.max(0, Math.min(10, (limitUpEstimate / 5) * 10));
    sentimentScore += limitUpScore;
    details.limitUpEstimate = limitUpEstimate;
    details.limitUpScore = limitUpScore;

    // 3) 龙头领涨强度（5分）：板块内涨幅最大的几只平均涨幅
    // 没有成分股数据时，用板块涨幅×1.5作为龙头涨幅估计（龙头涨幅通常是板块平均的1.5-2倍）
    let leaderStrengthScore = 0;
    if (chg > 0) {
      const leaderChg = chg * 1.8;
      leaderStrengthScore = Math.max(0, Math.min(5, (leaderChg / 6) * 5)); // 6%涨幅满分
    }
    sentimentScore += leaderStrengthScore;
    details.leaderStrengthScore = leaderStrengthScore;
    sentimentScore = Math.max(0, sentimentScore); // 情绪不低于0
    details.sentimentScore = sentimentScore;

    // ========== 趋势维度（30分）==========
    let trendScore = 0;
    // 1) 连续上榜天数（10分）：从昨日快照推断
    let consecutiveDays = 1;
    if (prev && prev.consecutiveDays) {
      consecutiveDays = prev.consecutiveDays + 1;
    } else if (prev) {
      consecutiveDays = 2; // 昨日也在榜
    }
    const consecutiveScore = Math.min(10, consecutiveDays * 3); // 1天=3分，2天=6分，3天以上=10分
    trendScore += consecutiveScore;
    details.consecutiveDays = consecutiveDays;
    details.consecutiveScore = consecutiveScore;

    // 2) 涨幅加速度（10分）：今日涨幅 vs 昨日涨幅的变化
    let accelScore = 5; // 无历史数据给5分基准
    if (prev && prev.changePct != null) {
      const accel = chg - prev.changePct;
      if (accel > 0) {
        accelScore = Math.min(10, 5 + accel * 2); // 加速上涨加分
      } else {
        accelScore = Math.max(0, 5 + accel * 2); // 减速或转跌减分
      }
    }
    trendScore += accelScore;
    details.accelScore = accelScore;

    // 3) 量能放大（10分）：今日换手率 vs 前日换手率之比
    let volumeBoostScore = 5; // 无历史数据给5分基准
    if (prev && prev.turnoverPct && prev.turnoverPct > 0) {
      const ratio = turnover / prev.turnoverPct;
      if (ratio >= 1.5) {
        volumeBoostScore = 10; // 放量50%以上满分
      } else if (ratio >= 1.1) {
        volumeBoostScore = 7 + (ratio - 1.1) / 0.4 * 3; // 1.1-1.5: 7→10
      } else if (ratio >= 0.8) {
        volumeBoostScore = 5 + (ratio - 0.8) / 0.3 * 2; // 0.8-1.1: 5→7
      } else {
        volumeBoostScore = Math.max(1, ratio / 0.8 * 5); // <0.8: 缩量
      }
    }
    trendScore += volumeBoostScore;
    details.volumeBoostScore = volumeBoostScore;
    details.trendScore = trendScore;

    // ========== 总分 ==========
    const totalScore = Math.round(fundScore + sentimentScore + trendScore);

    return {
      totalScore,
      fundScore: Math.round(fundScore),
      sentimentScore: Math.round(sentimentScore),
      trendScore: Math.round(trendScore),
      details
    };
  },

  /** v4.4 P15: 行业-概念模糊匹配（判断概念板块与行业板块是否相关）
   * 采用关键词重叠+语义近似的降级方案
   */
  _matchConceptToIndustry(conceptName, industryName) {
    if (!conceptName || !industryName) return false;
    const c = conceptName.replace(/板块|概念|指数|ETF/g, '');
    const ind = industryName.replace(/行业|板块|指数/g, '');

    // 完全包含
    if (c.indexOf(ind) >= 0 || ind.indexOf(c) >= 0) return true;

    // 常见的行业-概念对应关系映射
    const mapping = [
      ['半导体', '芯片'],
      ['半导体', '集成电路'],
      ['半导体', '第三代半导体'],
      ['电子元件', '消费电子'],
      ['电子元件', 'PCB'],
      ['电子元件', 'MLCC'],
      ['通信设备', '5G'],
      ['通信设备', '6G'],
      ['通信设备', '算力'],
      ['计算机设备', 'AI'],
      ['计算机设备', '人工智能'],
      ['软件开发', 'AI'],
      ['软件开发', '人工智能'],
      ['软件开发', '信创'],
      ['软件开发', '国产软件'],
      ['互联网服务', 'AI'],
      ['互联网服务', '算力'],
      ['互联网服务', '大模型'],
      ['电力设备', '新能源'],
      ['电力设备', '光伏'],
      ['电力设备', '储能'],
      ['电力设备', '锂电池'],
      ['汽车整车', '新能源汽车'],
      ['汽车零部件', '新能源汽车'],
      ['汽车零部件', '汽车电子'],
      ['电池', '锂电池'],
      ['电池', '储能'],
      ['电池', '动力电池'],
      ['光伏设备', '光伏'],
      ['光伏设备', 'HJT'],
      ['风电设备', '风电'],
      ['风电设备', '海上风电'],
      ['环保', '碳中和'],
      ['环保', '碳交易'],
      ['钢铁', '特钢'],
      ['钢铁', '钢铁碳中和'],
      ['有色金属', '小金属'],
      ['有色金属', '稀土'],
      ['有色金属', '锂矿'],
      ['化学制品', '化工'],
      ['化学制品', '新材料'],
      ['医药商业', '医药电商'],
      ['中药', '中医药'],
      ['中药', '新冠药'],
      ['化学制药', '创新药'],
      ['化学制药', 'CRO'],
      ['医疗器械', '医疗设备'],
      ['医疗器械', '体外诊断'],
      ['生物制品', '生物科技'],
      ['生物制品', '疫苗'],
      ['证券', '券商'],
      ['证券', '大金融'],
      ['银行', '大金融'],
      ['保险', '大金融'],
      ['房地产开发', '房地产'],
      ['房地产开发', '保障房'],
      ['建筑装饰', '基建'],
      ['建筑材料', '基建'],
      ['水泥建材', '基建'],
      ['煤炭', '煤炭开采'],
      ['煤炭', '煤化工'],
      ['石油', '油气'],
      ['石油', '石油开采'],
      ['燃气', '天然气'],
      ['公用事业', '电力'],
      ['电力', '绿电'],
      ['电力', '核电'],
      ['航空机场', '民航'],
      ['航空机场', '免税'],
      ['航运港口', '航运'],
      ['航运港口', '一带一路'],
      ['物流', '快递'],
      ['物流', '跨境电商'],
      ['零售', '新零售'],
      ['零售', '免税'],
      ['食品饮料', '消费'],
      ['食品饮料', '白酒'],
      ['食品饮料', '调味品'],
      ['家电', '消费电子'],
      ['家电', '智能家居'],
      ['纺织服装', '纺织'],
      ['纺织服装', '消费'],
      ['农林牧渔', '乡村振兴'],
      ['农林牧渔', '养猪'],
      ['国防军工', '军工'],
      ['国防军工', '航天'],
      ['国防军工', '无人机'],
      ['造纸', '纸浆'],
      ['包装印刷', '包装'],
      ['传媒', '游戏'],
      ['传媒', 'AIGC'],
      ['传媒', '影视'],
      ['传媒', '短剧'],
      ['文化传媒', '游戏'],
      ['文化传媒', 'AI'],
      ['旅游酒店', '旅游'],
      ['旅游酒店', '酒店'],
      ['旅游酒店', '消费复苏'],
      ['教育', '在线教育'],
      ['教育', 'AI教育'],
      ['美容护理', '医美'],
      ['美容护理', '化妆品'],
      ['贵金属', '黄金'],
      ['贵金属', '白银'],
      ['工程建设', '一带一路'],
      ['工程建设', '中字头'],
      ['装修装饰', '装修'],
      ['交运设备', '高铁'],
      ['交运设备', '轨道交通'],
    ];
    for (const pair of mapping) {
      if (ind.indexOf(pair[0]) >= 0 && c.indexOf(pair[1]) >= 0) return true;
      if (c.indexOf(pair[0]) >= 0 && ind.indexOf(pair[1]) >= 0) return true;
    }

    // 单字重叠度（两个词共享≥2个汉字则认为相关）
    let shared = 0;
    for (let i = 0; i < c.length; i++) {
      if (ind.indexOf(c[i]) >= 0) shared++;
    }
    if (shared >= 2 && shared >= Math.min(c.length, ind.length) * 0.4) return true;

    return false;
  },

  /** v5.6: 新浪全市场排行（按成交额降序），东财clist不可达时的核心兜底源 */
  async _fetchSinaRanking(topN) {
    const cacheKey = 'sinaRanking_' + topN;
    const cached = this._cacheGet(cacheKey, 'topMarketStocks');
    if (cached) return cached;
    try {
      const pages = Math.ceil(topN / 100);
      let allRows = [];
      for (let p = 1; p <= pages; p++) {
        const url = 'https://vip.stock.finance.sina.com.cn/quotes_service/api/json_v2.php/Market_Center.getHQNodeData'
          + '?page=' + p + '&num=100&sort=amount&asc=0&node=hs_a&symbol=&_s_r_a=page';
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 10000);
        try {
          const resp = await fetch(url, {
            signal: ctrl.signal,
            headers: { 'Referer': 'https://finance.sina.com.cn' }
          });
          clearTimeout(timer);
          if (!resp.ok) { console.warn('[SinaRanking] page', p, 'HTTP', resp.status); break; }
          const text = await resp.text();
          // 新浪接口可能返回非标准JSON（如空时返回null），需容错
          let rows = null;
          try { rows = JSON.parse(text); } catch(pe) { console.warn('[SinaRanking] JSON parse error page', p); }
          if (!Array.isArray(rows) || rows.length === 0) break;
          allRows = allRows.concat(rows);
          if (rows.length < 100) break; // 末页
        } catch(pageErr) {
          clearTimeout(timer);
          console.warn('[SinaRanking] page', p, 'error:', pageErr.message);
          break;
        }
        // 页间间隔150ms，避免被限流
        if (p < pages) await new Promise(r => setTimeout(r, 150));
      }
      if (allRows.length === 0) return [];
      // 按amount降序（接口已排序），slice到topN
      const sliced = allRows.slice(0, topN);
      const result = sliced.map(item => {
        const sym = item.symbol || '';
        let code = sym;
        let rawCode = item.code || '';
        if (!code && rawCode) {
          // 自行补前缀
          let prefix = 'sz';
          if (rawCode.startsWith('6')) prefix = 'sh';
          else if (rawCode.startsWith('8') || rawCode.startsWith('4')) prefix = 'bj';
          code = prefix + rawCode;
        }
        if (!rawCode) rawCode = code.replace(/^(sh|sz|bj)/, '');
        const settlement = parseFloat(item.settlement) || 0;
        const high = parseFloat(item.high) || 0;
        const low = parseFloat(item.low) || 0;
        const amplitude = settlement > 0 ? ((high - low) / settlement * 100) : 0;
        // 行业映射：从 CONFIG.SECTORS 本地映射
        const sectorInfo = CONFIG.SECTORS[code] || null;
        const industry = sectorInfo ? sectorInfo.name : '';
        return {
          code: code,
          rawCode: rawCode,
          name: String(item.name || ''),
          price: parseFloat(item.trade) || 0,
          changePct: parseFloat(item.changepercent) || 0,
          change: parseFloat(item.pricechange) || 0,
          volume: parseFloat(item.volume) || 0,
          amount: parseFloat(item.amount) / 10000,  // 元→万元，与fetchMarketRanking口径一致
          amplitude: amplitude,
          turnover: parseFloat(item.turnoverratio) || 0,
          pe: parseFloat(item.per) || 0,
          pb: parseFloat(item.pb) || 0,
          marketCap: parseFloat(item.mktcap) / 10000 || 0,  // 万元→亿
          circCap: parseFloat(item.nmc) / 10000 || 0,       // 万元→亿
          high: high,
          low: low,
          open: parseFloat(item.open) || 0,
          prevClose: settlement,
          mainFlow: 0,
          industry: industry
        };
      }).filter(d => d.price > 0 && d.rawCode);
      this._cacheSet(cacheKey, 'topMarketStocks', result);
      console.log('[SinaRanking] 获取到', result.length, '只股票');
      return result;
    } catch (e) {
      console.error('[SinaRanking] error:', e);
      return [];
    }
  },

  /** 全市场活跃股（按成交额排序）—— 板块API全部失败时的最终降级 */
  async fetchTopMarketStocks(topN = 50) {  // v4.3: 调用方可传更大值（如500）以覆盖自选股行业/资金数据
    const cacheKey = 'topMarketStocks_' + topN;
    const cached = this._cacheGet(cacheKey, 'topMarketStocks');
    if (cached) return cached;
    let merged = [];
    let emFailed = false;
    try {
      // fs: 沪深A股（主板+创业板+科创板+北交所），双域名容灾
      // clist接口单页最多返回100条，topN>100时分页拉取合并（覆盖中小盘活跃股）
      const pageSize = 100;
      const pages = Math.max(1, Math.ceil(topN / pageSize));
      for (let pn = 1; pn <= pages; pn++) {
        const queryStr = `fid=f6&po=1&pz=${pageSize}&pn=${pn}&np=1&fltt=2&invt=2&ut=b2884a393a59ad64002292a3e90d46a5&fs=m:0+t:6,m:0+t:80,m:1+t:2,m:1+t:23,m:0+t:81&fields=f2,f3,f5,f6,f7,f8,f9,f12,f14,f15,f16,f20,f23,f62,f100`;
        const json = await this._fetchEMClist(queryStr);
        if (!json || !json.data || !Array.isArray(json.data.diff)) break;
        merged = merged.concat(json.data.diff);
        if (json.data.diff.length < pageSize) break; // 末页
      }
    } catch (emErr) {
      console.warn('[fetchTopMarketStocks] 东财异常:', emErr.message);
      emFailed = true;
    }
    if (merged.length === 0 || emFailed) {
      // v5.6: 东财clist不可达时，兜底到新浪排行→腾讯静态池
      console.warn('[fetchTopMarketStocks] 东财不可用，尝试新浪兜底');
      const sina = await this._fetchSinaRanking(topN);
      if (sina && sina.length > 0) {
        this._cacheSet(cacheKey, 'topMarketStocks', sina);
        return sina;
      }
      const fb = await this._fetchMarketRankingFallback(topN);
      if (fb && fb.length > 0) {
        this._cacheSet(cacheKey, 'topMarketStocks', fb);
        return fb;
      }
      return [];
    }
    try {
      const result = merged.map(item => {
        const rawCode = String(item.f12 || '');
        const price = parseFloat(item.f2);
        if (!rawCode || !(price > 0)) return null;
        let prefix = 'sz';
        if (rawCode.startsWith('6')) prefix = 'sh';
        else if (rawCode.startsWith('8') || rawCode.startsWith('4')) prefix = 'bj';
        return {
          code: prefix + rawCode,
          rawCode,
          name: String(item.f14 || ''),
          price,
          changePct: parseFloat(item.f3) || 0,
          volume: parseFloat(item.f5) || 0,
          amount: parseFloat(item.f6) || 0,
          amplitude: parseFloat(item.f7) || 0,
          turnover: parseFloat(item.f8) || 0,
          pe: parseFloat(item.f9) || 0,
          mainFlow: parseFloat(item.f62) || 0,
          pb: parseFloat(item.f23) || 0,
          marketCap: parseFloat(item.f20) ? parseFloat(item.f20) / 1e8 : 0,
          industry: String(item.f100 || '').trim() || '',
        };
      }).filter(Boolean).slice(0, topN);
      this._cacheSet(cacheKey, 'topMarketStocks', result);
      return result;
    } catch (e) {
      console.error('fetchTopMarketStocks error:', e);
      return [];
    }
  },

  /** v4.3 批量行情快照（东财clist，支持f62/f100字段）：主力净流入f62/成交额f6/行业f100/振幅f7/换手f8
   *  用于自选股次日概率评分；失败返回{}不阻塞主流程 */
  async fetchStockBatch(codes) {
    const today = new Date();
    const cacheKey = 'stockBatch_' + today.getFullYear() + String(today.getMonth() + 1).padStart(2, '0') + String(today.getDate()).padStart(2, '0')
      + '_' + codes.slice().sort().join(',');
    const cached = this._cacheGet(cacheKey, 'stockBatch');
    if (cached) return cached;
    const aCodes = codes.filter(c => !c.startsWith('hk'));
    if (aCodes.length === 0) return {};
    // v4.3: 改用 clist API（已验证支持f62/f100），按 b:secid 格式查询指定股票
    const fsParts = aCodes.map(c => {
      const raw = c.replace(/^(sh|sz|bj)/, '');
      return 'b:' + (c.startsWith('sh') ? '1.' : '0.') + raw;
    });
    const queryStr = 'fid=f6&po=1&pz=' + aCodes.length + '&pn=1&np=1&fltt=2&invt=2'
      + '&ut=b2884a393a59ad64002292a3e90d46a5'
      + '&fs=' + fsParts.join(',')
      + '&fields=f2,f3,f6,f7,f8,f12,f14,f62,f100';
    try {
      const json = await this._fetchEMClist(queryStr);
      const map = {};
      if (json && json.data && Array.isArray(json.data.diff)) {
        json.data.diff.forEach(item => {
          const rawCode = String(item.f12 || '');
          if (!rawCode) return;
          let prefix = 'sz';
          if (rawCode.startsWith('6')) prefix = 'sh';
          else if (rawCode.startsWith('8') || rawCode.startsWith('4')) prefix = 'bj';
          map[prefix + rawCode] = {
            mainFlow: parseFloat(item.f62) || 0,
            amount: parseFloat(item.f6) || 0,
            industry: String(item.f100 || '').trim() || '',
            amplitude: parseFloat(item.f7) || 0,
            turnover: parseFloat(item.f8) || 0,
            changePct: parseFloat(item.f3) || 0,
            name: String(item.f14 || '')
          };
        });
      }
      this._cacheSet(cacheKey, 'stockBatch', map);
      return map;
    } catch (e) {
      console.warn('[批量行情快照] 获取失败:', e && e.message);
      return {};
    }
  },

  /** 获取单只股票近N日主力资金流向（三通道容灾，用于近2日累计） */
  async fetchCapitalFlowStock(code, days = 3) {
    const cacheKey = 'cf_' + code + '_' + days;
    const cached = this._cacheGet(cacheKey, 'capitalFlowStock');
    if (cached) return cached;
    let res = null;
    try {
      const rawCode = code.replace(/^(sh|sz|bj)/, '');
      const secid = (code.startsWith('sh') ? '1.' : '0.') + rawCode;
      res = await this._fetchEMCapitalKlines(secid, days);
    } catch (emErr) {
      console.warn('[fetchCapitalFlowStock] 东财异常:', emErr.message);
    }
    try {
      // 解析每日数据: 日期,主力净流入,小单净流入,中单净流入,大单净流入,超大单净流入,...
      let flows = (res ? res.klines : []).map(line => {
        const parts = line.split(',');
        return {
          date: parts[0],
          main: parseFloat(parts[1]) || 0,       // 主力净流入
          small: parseFloat(parts[2]) || 0,      // 小单
          mid: parseFloat(parts[3]) || 0,        // 中单
          big: parseFloat(parts[4]) || 0,        // 大单
          superBig: parseFloat(parts[5]) || 0,   // 超大单
        };
      });
      let flowSource = res ? res.source : null;
      // v5.7: 新浪资金流兑底
      if (flows.length === 0 && !code.startsWith('hk')) {
        try {
          const sinaUrl = 'https://vip.stock.finance.sina.com.cn/quotes_service/api/json_v2.php/MoneyFlow.ssl_qsfx_zjlrqs'
            + '?page=1&num=' + days + '&sort=opendate&asc=0&daima=' + code;
          const sinaCtrl = new AbortController();
          const sinaTimer = setTimeout(() => sinaCtrl.abort(), 10000);
          const sinaResp = await fetch(sinaUrl, {
            signal: sinaCtrl.signal,
            headers: { 'Referer': 'https://finance.sina.com.cn' }
          });
          clearTimeout(sinaTimer);
          if (sinaResp.ok) {
            const sinaData = await sinaResp.json();
            if (Array.isArray(sinaData) && sinaData.length > 0) {
              console.log('[资金流Stock] 新浪兑底成功:', code, sinaData.length, '条');
              sinaData.reverse(); // 新浪默认降序，转为升序
              flows = sinaData.map(item => ({
                date: item.opendate,
                main: parseFloat(item.netamount) || 0,
                small: 0,
                mid: 0,
                big: 0,
                superBig: parseFloat(item.netamount) || 0
              }));
              flowSource = '新浪';
            }
          }
        } catch (sinaErr) {
          console.warn('[资金流Stock] 新浪兑底失败:', code, sinaErr && sinaErr.message);
        }
      }
      // 计算近2日主力累计
      const recent2 = flows.slice(-2);
      const mainFlowSum2 = recent2.reduce((s, f) => s + f.main, 0);
      // 今日主力/成交额（用行情估算）
      const today = flows.length > 0 ? flows[flows.length - 1] : null;
      const payload = { flows, mainFlowSum2, today, source: flowSource };
      this._cacheSet(cacheKey, 'capitalFlowStock', payload);
      return payload;
    } catch (e) {
      console.error('fetchCapitalFlowStock error:', e);
      return { flows: [], mainFlowSum2: 0, today: null };
    }
  },

  /** 通过名称查找代码 */
  findCodeByName(name) {
    return STOCK_MAP[name] || null;
  },

  /** 搜索股票（本地映射 + API，支持模糊搜索） */
  async searchStockFull(keyword) {
    // 先查本地映射（支持模糊匹配：名称或代码部分匹配）
    const localResults = [];
    const kw = keyword.trim().toLowerCase();

    // 支持直接输入代码搜索（A股6位 / 港股5位或hk前缀 / us前缀，统一走normalizeCode）
    const normCode = /^[a-z]{2}\d{4,6}$/.test(kw) || /^\d{4,6}$/.test(kw) || /^us[a-z]+$/i.test(kw)
      ? Utils.normalizeCode(kw) : null;
    let normCodeVerified = false;
    if (normCode) {
      if (CODE_TO_NAME[normCode]) {
        const prefix = normCode.substring(0, 2);
        let market = prefix === 'sh' ? '上证' : prefix === 'sz' ? '深证' : prefix === 'bj' ? '北交所' : prefix === 'hk' ? '港股' : '美股';
        localResults.push({ name: CODE_TO_NAME[normCode], code: normCode, market, fullCode: normCode });
        normCodeVerified = true;
      }
      // 本地没有，直接按规范化代码拉行情验证
      if (!CODE_TO_NAME[normCode]) {
        try {
          const resp = await fetch(CONFIG.TENCENT_QUOTE + normCode);
          const buffer = await resp.arrayBuffer();
          const text = Utils.gbkToUtf8(buffer);
          if (text.includes('~') && !text.includes('pv_none_match')) {
            const parsed = Utils.parseTencentQuote(text);
            if (parsed && parsed.name && parsed.price > 0) {
              CODE_TO_NAME[normCode] = parsed.name;
              const prefix = normCode.substring(0, 2);
              let market = prefix === 'sh' ? '上证' : prefix === 'sz' ? '深证' : prefix === 'bj' ? '北交所' : prefix === 'hk' ? '港股' : '美股';
              localResults.push({ name: parsed.name, code: normCode, market, fullCode: normCode });
              normCodeVerified = true;
            }
          }
        } catch(e) {}
      }
      // v5.12: normalizeCode结果行情验证失败时，用三源搜索纠正（尤其北交所代码可能被normalizeCode猜错市场前缀）
      if (!normCodeVerified && /^\d{6}$/.test(kw)) {
        try {
          const searchResults = await this.searchStock(kw);
          const matched = searchResults.find(r => r.code === kw || r.fullCode.endsWith(kw));
          if (matched) {
            const prefix = matched.fullCode.substring(0, 2);
            let market = prefix === 'sh' ? '上证' : prefix === 'sz' ? '深证' : prefix === 'bj' ? '北交所' : prefix === 'hk' ? '港股' : '美股';
            localResults.push({ name: matched.name, code: matched.code, market, fullCode: matched.fullCode });
            normCodeVerified = true;
          }
        } catch(e) {}
      }
    }

    // 本地模糊搜索
    Object.entries(STOCK_MAP).forEach(([name, code]) => {
      const nameLower = name.toLowerCase();
      const codeLower = code.toLowerCase();
      if (nameLower.includes(kw) || codeLower.includes(kw)) {
        let market = 'A股';
        if (code.startsWith('sh')) market = '上证';
        else if (code.startsWith('sz')) market = '深证';
        else if (code.startsWith('bj')) market = '北交所';
        else if (code.startsWith('hk')) market = '港股';
        else if (code.startsWith('us')) market = '美股';
        localResults.push({ name, code, market, fullCode: code });
      }
    });

    // 去重
    const seen = new Set();
    const deduped = [];
    localResults.forEach(r => {
      if (!seen.has(r.fullCode)) { seen.add(r.fullCode); deduped.push(r); }
    });
    localResults.length = 0;
    localResults.push(...deduped);

    // 再查东方财富API
    try {
      const apiResults = await this.searchStock(keyword);
      const codes = new Set(localResults.map(r => r.fullCode));
      apiResults.forEach(r => {
        if (!codes.has(r.fullCode)) {
          localResults.push({
            name: r.name, code: r.code,
            market: r.market === 'sh' ? '上证' : r.market === 'bj' ? '北交所' : r.market === 'hk' ? '港股' : r.market === 'us' ? '美股' : '深证',
            fullCode: r.fullCode
          });
          codes.add(r.fullCode);
        }
      });
    } catch (e) {}

    return localResults;
  },

  /** v4.4 P12: 获取股东人数历史数据（多期） */
  async fetchShareholderNum(code) {
    if (code.startsWith('hk') || code.startsWith('us')) return null;
    const cacheKey = 'shNum_' + code;
    const cached = this._cacheGet(cacheKey, 'shareholder');
    if (cached) return cached;
    try {
      const num = code.substring(2);
      const url = 'https://datacenter-web.eastmoney.com/api/data/v1/get?' +
        'sortColumns=END_DATE&sortTypes=-1&pageSize=10&pageNumber=1' +
        '&reportName=RPT_HOLDERNUM_DET&columns=ALL' +
        '&filter=(SECURITY_CODE%3D%22' + num + '%22)';
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const resp = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!resp.ok) return null;
      const data = await resp.json();
      if (!data || !data.result || !data.result.data || data.result.data.length === 0) return null;
      const list = data.result.data.map(d => ({
        endDate: (d.END_DATE || '').substring(0, 10),
        holderNum: d.HOLDER_NUM || 0,
        preHolderNum: d.PRE_HOLDER_NUM || 0,
        change: d.HOLDER_NUM_CHANGE || 0,
        changeRatio: d.HOLDER_NUM_RATIO || 0,
        intervalChrate: d.INTERVAL_CHRATE || 0,
        avgHoldNum: d.AVG_HOLD_NUM || 0,
        avgMarketCap: d.AVG_MARKET_CAP || 0,
        closePrice: d.CLOSE_PRICE || 0,
        totalMarketCap: d.TOTAL_MARKET_CAP || 0,
        totalAShares: d.TOTAL_A_SHARES || 0,
        changeShares: d.CHANGE_SHARES || 0,
        changeReason: d.CHANGE_REASON || ''
      }));
      this._cacheSet(cacheKey, 'shareholder', list);
      return list;
    } catch (e) {
      console.warn('[股东] 获取股东人数失败:', code, e && e.message);
      return null;
    }
  },

  /** v4.4 P12: 获取十大股东数据 */
  async fetchTopShareholders(code, endDate) {
    if (code.startsWith('hk') || code.startsWith('us')) return null;
    const cacheKey = 'shTop_' + code + '_' + endDate;
    const cached = this._cacheGet(cacheKey, 'shareholder');
    if (cached) return cached;
    try {
      const num = code.substring(2);
      const url = 'https://datacenter-web.eastmoney.com/api/data/v1/get?' +
        'sortColumns=HOLDER_RANK&sortTypes=1&pageSize=10&pageNumber=1' +
        '&reportName=RPT_F10_EH_HOLDERS&columns=ALL' +
        '&filter=(SECURITY_CODE%3D%22' + num + '%22)(END_DATE%3D%27' + endDate + '%27)';
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const resp = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!resp.ok) return null;
      const data = await resp.json();
      if (!data || !data.result || !data.result.data || data.result.data.length === 0) return null;
      const list = data.result.data.map(d => ({
        rank: d.HOLDER_RANK || 0,
        name: d.HOLDER_NAME || '',
        holdNum: d.HOLD_NUM || 0,
        holdRatio: d.HOLD_NUM_RATIO || 0,
        change: d.HOLD_NUM_CHANGE || '',
        changeRatio: d.CHANGE_RATIO || null,
        sharesType: d.SHARES_TYPE || '',
        isOrg: d.IS_HOLDORG === '1',
        holderMarketCap: d.HOLDER_MARKET_CAP || 0,
        newState: d.HOLDER_STATE_NEW || d.NEW_CHANGE_RATIO || ''
      }));
      this._cacheSet(cacheKey, 'shareholder', list);
      return list;
    } catch (e) {
      console.warn('[股东] 获取十大股东失败:', code, e && e.message);
      return null;
    }
  }
};

// ============================================================
// 5. Navigation - 页面导航（修复BUG：所有页面必须注册）
// ============================================================
const Navigation = {
  pages: {
    home: null,
    analysis: null,
    watchlist: null,
    screener: null,
    about: null,
    settings: null
  },
  currentPage: 'home',
  _historyReady: false,
  _swipeHint: null,

  init() {
    // 注册所有页面元素
    Object.keys(this.pages).forEach(key => {
      this.pages[key] = document.getElementById(`page-${key}`);
    });
    // v4.2 history栈：接管安卓返回键/浏览器后退/iOS系统边缘滑动
    if (window.history && window.history.pushState) {
      try {
        history.replaceState({ page: 'home' }, '', '');
        this._historyReady = true;
        window.addEventListener('popstate', (e) => {
          if (this.currentPage === 'home') {
            // 已在首页仍按返回：放回一条history，避免直接退出/无响应
            try { history.pushState({ page: 'home' }, '', ''); } catch(err) {}
            return;
          }
          const target = (e.state && e.state.page) || 'home';
          if (!this.pages[target]) {
            this._showPage('home');
            App._previousPage = 'home';
          } else {
            this._showPage(target);
          }
        });
      } catch(e) {}
    }
    this._initSwipeBack();
  },

  /** v4.2 左边缘右滑返回手势（跟手提示层，触发时走history返回） */
  _initSwipeBack() {
    try {
      this._swipeHint = document.createElement('div');
      this._swipeHint.className = 'swipe-back-hint';
      this._swipeHint.innerHTML = '<span class="sbh-arrow">&#x2039;</span><span class="sbh-text">返回</span>';
      document.body.appendChild(this._swipeHint);
    } catch(e) { this._swipeHint = null; }
    let sx = 0, sy = 0, tracking = false, swiped = false;
    document.addEventListener('touchstart', (e) => {
      if (this.currentPage === 'home') return;
      const t = e.touches[0];
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (t.clientX > 24) return; // 仅左边缘24px热区
      sx = t.clientX; sy = t.clientY; tracking = true; swiped = false;
    }, { passive: true });
    document.addEventListener('touchmove', (e) => {
      if (!tracking) return;
      const t = e.touches[0];
      const dx = t.clientX - sx, dy = t.clientY - sy;
      if (!swiped) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dy) > Math.abs(dx)) { tracking = false; this._moveHint(0); return; }
        if (dx <= 0) { tracking = false; this._moveHint(0); return; }
        swiped = true;
      }
      this._moveHint(Math.min(1, dx / Math.max(200, window.innerWidth * 0.55)));
    }, { passive: true });
    document.addEventListener('touchend', (e) => {
      if (!tracking) return;
      tracking = false;
      const t = e.changedTouches[0];
      const dx = t.clientX - sx;
      const ratio = Math.min(1, dx / Math.max(200, window.innerWidth * 0.55));
      this._moveHint(0);
      if (dx > 70 || ratio >= 0.7) {
        if (this._historyReady) try { history.back(); return; } catch(err) {}
        this.goBack();
      }
    }, { passive: true });
  },

  _moveHint(ratio) {
    if (!this._swipeHint) return;
    if (ratio <= 0.01) { this._swipeHint.classList.remove('show'); return; }
    this._swipeHint.classList.add('show');
    const w = window.innerWidth || 400;
    this._swipeHint.style.opacity = String(Math.min(0.9, ratio * 1.2));
    this._swipeHint.style.transform = 'translateX(' + (Math.min(1, ratio) * 60 - 60) + 'px)';
  },

  /** 纯DOM切页（不操作history栈） */
  _showPage(pageName) {
    if (!this.pages[pageName]) return;
    Object.values(this.pages).forEach(pg => {
      if (pg) pg.classList.remove('active');
    });
    this.pages[pageName].classList.add('active');
    document.querySelectorAll('#app-nav .nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === pageName);
    });
    if (this.currentPage !== pageName) App._previousPage = this.currentPage;
    this.currentPage = pageName;
    window.scrollTo(0, 0);
    // 页面切换副作用
    if (pageName === 'watchlist') { App.renderBookmarks(); Watchlist.render(); }
    if (pageName === 'settings') { Auth.initSettingsPage(); }
    if (pageName === 'home') {
      try { NextDayPrediction.renderLatest(); } catch(e) { console.warn('[NextDay] render error:', e); }
      try { if (typeof HomeLedger !== 'undefined') HomeLedger.render(); } catch(e) { console.warn('[HomeLedger] render error:', e); }
      try { NextDayPrediction._renderSectorHeatBar(); } catch(e) { console.warn('[板块热度榜] render error:', e); }
    }
  },

  /** 页面切换：压入history栈，支持手势/返回键回退 */
  switchTo(pageName) {
    if (!this.pages[pageName]) {
      console.error(`页面 ${pageName} 未注册！`);
      return;
    }
    this._showPage(pageName);
    if (this._historyReady) {
      try { history.pushState({ page: pageName }, '', ''); } catch(e) {}
    }
  },

  /** 返回上一页（手势/按钮统一入口；优先走history栈） */
  goBack() {
    if (this.currentPage === 'home') return;
    if (this._historyReady) {
      try { history.back(); return; } catch(e) {}
    }
    // 降级：无history时按记录的上一页
    this._showPage(App._previousPage || 'home');
  }
};

// ============================================================
// 6. Market - 全球市场数据
// ============================================================
const Market = {
  async loadGlobalMarket() {
    const container = document.getElementById('globalMarket');
    if (!container) return;
    try {
      // 腾讯API获取全球指数
      const codes = CONFIG.GLOBAL_INDICES.map(i => i.code);
      const url = CONFIG.TENCENT_QUOTE + codes.join(',');
      const resp = await fetch(url);
      const buffer = await resp.arrayBuffer();
      const text = Utils.gbkToUtf8(buffer);
      
      const lines = text.split(';').filter(l => l.includes('v_'));
      let html = '';
      CONFIG.GLOBAL_INDICES.forEach((item, idx) => {
        let price = '--', change = '--', cls = 'color-flat';
        const line = lines.find(l => l.includes(`v_${item.code}`));
        if (line) {
          const parsed = Utils.parseTencentQuote(line);
          if (parsed) {
            price = parsed.price.toFixed(2);
            const pct = parsed.changePct;
            cls = Utils.colorClass(pct);
            const sign = pct >= 0 ? '+' : '';
            change = `${sign}${pct.toFixed(2)}%`;
          }
        }
        html += `
          <div class="market-item">
            <div class="mi-name">${item.name}</div>
            <div class="mi-price ${cls}">${price}</div>
            <div class="mi-change ${cls}">${change}</div>
          </div>`;
      });
      container.innerHTML = html || '<div class="empty-tip">暂无数据</div>';
    } catch (e) {
      container.innerHTML = '<div class="empty-tip">全球市场数据加载失败</div>';
    }
  }
};

// ============================================================
// 7. Search - 股票搜索组件
// ============================================================
const Search = {
  debounceTimer: null,

  /** 通用搜索渲染 */
  async doSearch(keyword, containerId, onSelect) {
    const container = document.getElementById(containerId);
    if (!keyword || keyword.length < 1) {
      container.innerHTML = '';
      return;
    }

    container.innerHTML = '<div class="loading-pulse"><span class="loading-spinner"></span>搜索中...</div>';

    let results = [];
    // 纯数字/带前缀代码才走代码直接匹配，中文/拼音直接走搜索
    const isCodeLike = /^[a-z]{2}\d{5,6}$/i.test(keyword) || /^\d{5,6}$/.test(keyword);
    if (isCodeLike) {
      const normalized = Utils.normalizeCode(keyword);
      if (normalized) {
        const quote = await DataAPI.fetchQuote(normalized);
        if (quote) {
          const mkt = normalized.startsWith('sh') ? '上证' : normalized.startsWith('bj') ? '北交所' : normalized.startsWith('hk') ? '港股' : normalized.startsWith('us') ? '美股' : '深证';
          if (quote.name) CODE_TO_NAME[normalized] = quote.name;
          results = [{ name: quote.name, code: normalized, fullCode: normalized, market: mkt }];
        }
      }
    }
    // 如果代码没匹配到，搜索名称/拼音
    if (results.length === 0) {
      results = await DataAPI.searchStockFull(keyword);
    }

    if (results.length === 0) {
      console.warn('[searchUI] 搜索无结果:', keyword, '| 三源诊断:', JSON.stringify({
        keyword, isCodeLike, normalized: isCodeLike ? Utils.normalizeCode(keyword) : null
      }));
      container.innerHTML = '<div class="empty-tip">未找到匹配股票<br><span style="font-size:12px;color:var(--text-secondary)">请检查股票名称/代码是否正确，或尝试拼音搜索</span></div>';
      return;
    }

    container.innerHTML = results.slice(0, 8).map(r => `
      <div class="search-result-item" data-code="${r.fullCode || r.code}" onclick="(${onSelect})('${r.fullCode || r.code}')">
        <div class="sr-main">
          <span class="sr-name">${r.name}</span>${IndexMember.tagHtml(r.fullCode || r.code, { compact: true, limit: 2 })}
          <span class="sr-code">${r.code}</span>
        </div>
        <span class="sr-market">${r.market || ''}</span>
      </div>
    `).join('');
  },

  /** 绑定输入事件 */
  bindInput(inputId, containerId, onSelect) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.addEventListener('input', () => {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        this.doSearch(input.value.trim(), containerId, onSelect);
      }, 300);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        clearTimeout(this.debounceTimer);
        this.doSearch(input.value.trim(), containerId, onSelect);
      }
    });
  }
};

// ============================================================
// 8. SevenDimAnalyzer - 七维度评分引擎
// ============================================================
const SevenDimAnalyzer = {
  /** 计算七维度评分 */
  analyze(quote, klines, capitalFlow, financials) {
    const fundamental = this.scoreFundamental(quote, financials);
    const technical = this.scoreTechnical(klines, quote);
    const capital = this.scoreCapital(capitalFlow);
    const valuation = this.scoreValuation(quote);
    const sentiment = this.scoreSentiment(quote, klines);
    const scores = {
      fundamental, technical, capital, valuation, sentiment,
      message: this.scoreMessage(quote),
      macro: this.scoreMacro(),
      risk: this.scoreRisk(quote, klines, capitalFlow, financials)
    };
    const total = fundamental * 0.30 + technical * 0.25 + capital * 0.20 + valuation * 0.15 + sentiment * 0.10;
    scores.total = Math.round(Math.max(0, Math.min(100, total)));
    scores.dims = { fundamental, technical, capital, valuation, sentiment };
    return scores;
  },

  scoreValuation(quote) {
    let score = 50;
    if (quote.pe > 0 && quote.pe < 10) score += 30;
    else if (quote.pe >= 10 && quote.pe < 18) score += 20;
    else if (quote.pe >= 18 && quote.pe < 30) score += 8;
    else if (quote.pe >= 30 && quote.pe < 50) score -= 8;
    else if (quote.pe >= 50 || quote.pe < 0) score -= 25;
    if (quote.pb > 0 && quote.pb < 1) score += 20;
    else if (quote.pb >= 1 && quote.pb < 2) score += 12;
    else if (quote.pb >= 2 && quote.pb < 3.5) score += 5;
    else if (quote.pb >= 3.5 && quote.pb < 6) score -= 8;
    else if (quote.pb >= 6 || quote.pb < 0) score -= 18;
    if (quote.marketCap > 800) score += 10;
    else if (quote.marketCap > 300) score += 5;
    else if (quote.marketCap < 50) score -= 10;
    return Math.round(Math.max(0, Math.min(100, score)));
  },

  /** 基本面评分（v4.0：有真实财报时走"盈利成色四维验证"，无财报回退旧PE/PB逻辑） */
  scoreFundamental(quote, financials) {
    if (financials) return Math.round(Math.max(0, Math.min(100, this._fundamentalByReport(financials, quote))));
    let score = 50;
    // PE评分：合理区间10-25
    if (quote.pe > 0 && quote.pe < 15) score += 20;
    else if (quote.pe >= 15 && quote.pe < 25) score += 15;
    else if (quote.pe >= 25 && quote.pe < 40) score += 5;
    else if (quote.pe >= 40 || quote.pe < 0) score -= 15;
    // PB评分：合理区间1-3
    if (quote.pb > 0 && quote.pb < 1.5) score += 15;
    else if (quote.pb >= 1.5 && quote.pb < 3) score += 10;
    else if (quote.pb >= 3 && quote.pb < 5) score += 0;
    else if (quote.pb >= 5 || quote.pb < 0) score -= 10;
    // 市值评分：中大盘更稳定
    if (quote.marketCap > 500) score += 10;
    else if (quote.marketCap > 100) score += 5;
    else score -= 5;
    return Math.round(Math.max(0, Math.min(100, score)));
  },

  /** v4.0 基于真实财报的基本面评分（盈利质量+成长性+改善方向+财务稳健+现金流含金量） */
  _fundamentalByReport(f, quote) {
    let s = 40;
    // ① 盈利能力：ROE加权（满分25）
    if (f.roe !== null && f.roe !== undefined) {
      if (f.roe >= 15) s += 25;
      else if (f.roe >= 10) s += 20;
      else if (f.roe >= 8) s += 14;
      else if (f.roe >= 5) s += 8;
      else if (f.roe >= 0) s += 3;
      else s -= 10; // 净资产收益率为负
    } else s += 8;
    // ② 盈利空间：毛利率（满分15；银行保险等无毛利率口径，中性处理）
    if (f.grossMargin !== null && f.grossMargin !== undefined) {
      if (f.grossMargin >= 50) s += 15;
      else if (f.grossMargin >= 30) s += 12;
      else if (f.grossMargin >= 15) s += 8;
      else if (f.grossMargin >= 5) s += 4;
    }
    // ③ 盈利质量：净利率（满分10）
    if (f.netMargin !== null && f.netMargin !== undefined) {
      if (f.netMargin >= 25) s += 10;
      else if (f.netMargin >= 15) s += 8;
      else if (f.netMargin >= 5) s += 5;
      else if (f.netMargin >= 0) s += 2;
      else s -= 8;
    } else s += 3;
    // ④ 成长性：营收+净利双维验证（满分25，"多指标同步向好"加分，背离扣分）
    if (f.revGrowth !== null && f.revGrowth !== undefined) {
      if (f.revGrowth >= 30) s += 13;
      else if (f.revGrowth >= 15) s += 10;
      else if (f.revGrowth >= 5) s += 7;
      else if (f.revGrowth >= 0) s += 3;
      else s -= 6;
    }
    if (f.profitGrowth !== null && f.profitGrowth !== undefined) {
      if (f.profitGrowth >= 30) s += 12;
      else if (f.profitGrowth >= 15) s += 9;
      else if (f.profitGrowth >= 0) s += 5;
      else s -= 8;
    }
    // ⑤ 改善方向：同比增速环比变化（验证盈利趋势是否在加速）
    if (f.profitGrowth !== null && f.prevProfitGrowth !== null) {
      if (f.profitGrowth > f.prevProfitGrowth + 3) s += 5;       // 增速明显改善
      else if (f.profitGrowth < f.prevProfitGrowth - 5) s -= 5;  // 增速明显恶化
    }
    // ⑥ 财务稳健：资产负债率（金融行业天然高负债，豁免）
    if (f.debtRatio !== null && f.debtRatio !== undefined) {
      const isFinancial = (f.grossMargin === null || f.grossMargin === undefined) && f.debtRatio > 70;
      if (isFinancial) s += 5;
      else if (f.debtRatio >= 80) s -= 12;
      else if (f.debtRatio >= 65) s -= 6;
      else if (f.debtRatio <= 45) s += 8;
      else if (f.debtRatio <= 55) s += 4;
    }
    // ⑦ 现金流含金量：经营现金流/每股收益（验证利润真实性）
    if (f.ocfps !== null && f.ocfps !== undefined && f.eps !== null && f.eps !== undefined && f.eps > 0.05) {
      const ratio = f.ocfps / f.eps;
      if (ratio >= 1) s += 5;       // 现金流全额覆盖利润，盈利真实
      else if (ratio >= 0.6) s += 2;
      else if (ratio < 0) s -= 6;   // 经营现金流为负，纸面利润风险
    }
    return s;
  },

  /** 技术面评分 */
  scoreTechnical(klines, quote) {
    if (!klines || klines.length < 20) return 50;
    let score = 50;
    const closes = klines.map(k => k.close);
    const current = quote.price;
    // 均线多头排列
    const ma5 = Utils.calcMA(closes, 5);
    const ma10 = Utils.calcMA(closes, 10);
    const ma20 = Utils.calcMA(closes, 20);
    const ma60 = Utils.calcMA(closes, 60);
    if (ma5 && ma10 && ma20) {
      if (ma5 > ma10 && ma10 > ma20) score += 20; // 多头排列
      else if (ma5 < ma10 && ma10 < ma20) score -= 15; // 空头排列
      if (current > ma5) score += 5;
      if (current > ma20) score += 5;
    }
    // MACD
    const macd = Utils.calcMACD(closes);
    if (macd.dif > macd.dea && macd.macd > 0) score += 10;
    else if (macd.dif < macd.dea && macd.macd < 0) score -= 10;
    // RSI
    const rsi = Utils.calcRSI(closes);
    if (rsi > 30 && rsi < 70) score += 5;
    else if (rsi >= 80) score -= 10;
    else if (rsi <= 20) score += 5; // 超卖反弹机会
    return Math.round(Math.max(0, Math.min(100, score)));
  },

  /** 资金面评分 */
  scoreCapital(capitalFlow) {
    if (!capitalFlow || capitalFlow.length === 0) return 50;
    let score = 50;
    const recent5 = capitalFlow.slice(-5);
    const totalFlow = recent5.reduce((sum, d) => sum + d.mainIn, 0);
    if (totalFlow > 0) {
      score += Math.min(30, Math.round(totalFlow / 1e8 * 3));
    } else {
      score += Math.max(-30, Math.round(totalFlow / 1e8 * 3));
    }
    // 连续流入天数
    let consecIn = 0;
    for (let i = recent5.length - 1; i >= 0; i--) {
      if (recent5[i].mainIn > 0) consecIn++;
      else break;
    }
    if (consecIn >= 3) score += 10;
    if (consecIn === 0) score -= 5;
    return Math.round(Math.max(0, Math.min(100, score)));
  },

  /** 情绪面评分 */
  scoreSentiment(quote, klines) {
    let score = 50;
    if (!quote) return score;
    // 换手率分析
    const turnover = quote.turnover || 0;
    if (turnover > 3 && turnover < 10) score += 10; // 活跃但不过热
    else if (turnover >= 10) score -= 5; // 过热
    else if (turnover < 1) score -= 5; // 冷清
    // 量价关系
    if (klines && klines.length >= 5) {
      const recent = klines.slice(-5);
      const avgVol = recent.reduce((s, k) => s + k.volume, 0) / 5;
      const lastVol = recent[recent.length - 1].volume;
      const priceUp = recent[recent.length - 1].close > recent[0].close;
      if (priceUp && lastVol > avgVol * 1.2) score += 10; // 放量上涨
      if (!priceUp && lastVol > avgVol * 1.5) score -= 10; // 放量下跌
    }
    // 涨跌幅情绪
    if (quote.changePct > 5) score -= 5; // 短期过热
    if (quote.changePct < -5) score += 5; // 超跌
    return Math.round(Math.max(0, Math.min(100, score)));
  },

  /** 消息面评分（基于基本面指标推算，无独立新闻API） */
  scoreMessage(quote) {
    let score = 55;
    // 通过价格和成交量异动推算消息面
    if (quote.changePct > 3) score += 10;
    if (quote.changePct < -3) score -= 10;
    if (quote.turnover > 8) score += 5; // 高关注度
    return Math.round(Math.max(0, Math.min(100, score)));
  },

  /** 宏观面评分（基于固定宏观数据） */
  scoreMacro() {
    let score = 50;
    const m = CONFIG.MACRO_DATA;
    // PMI分析
    if (m.pmi > 50) score += 15; // 扩张
    else if (m.pmi < 49) score -= 10; // 收缩
    // CPI温和
    if (m.cpi > 0 && m.cpi < 3) score += 10;
    // 利率偏低利好股市
    if (m.lpr_5y < 4) score += 10;
    // GDP增速
    if (m.gdp > 5) score += 10;
    return Math.round(Math.max(0, Math.min(100, score)));
  },

  /** 风险面评分（越低风险越高） */
  scoreRisk(quote, klines, capitalFlow, financials) {
    let score = 70; // 从高分开始扣
    // PE过高风险
    if (quote.pe > 50) score -= 15;
    else if (quote.pe > 30) score -= 8;
    // 估值过高
    if (quote.pb > 5) score -= 10;
    // v4.0 财报排雷
    if (financials) {
      if (financials.roe !== null && financials.roe < 0) score -= 12;            // 亏损
      if (financials.profitGrowth !== null && financials.profitGrowth < -30) score -= 8; // 利润大幅下滑
      const isFin = (financials.grossMargin === null || financials.grossMargin === undefined) && financials.debtRatio > 70;
      if (!isFin && financials.debtRatio !== null && financials.debtRatio >= 80) score -= 8; // 高负债
      if (financials.ocfps !== null && financials.eps !== null && financials.eps > 0.05 && financials.ocfps < 0) score -= 8; // 现金流为负
    }
    // 资金流出风险
    if (capitalFlow && capitalFlow.length > 0) {
      const recent = capitalFlow.slice(-3);
      const totalOut = recent.reduce((s, d) => s + d.mainIn, 0);
      if (totalOut < -1e8) score -= 10;
    }
    // 技术破位风险
    if (klines && klines.length >= 20) {
      const closes = klines.map(k => k.close);
      const ma20 = Utils.calcMA(closes, 20);
      if (ma20 && quote.price < ma20 * 0.95) score -= 10;
    }
    return Math.round(Math.max(0, Math.min(100, score)));
  }
};

// ============================================================
// 9. DiagnosticEngine - 持仓诊断8大标准化模块
// ============================================================
const DiagnosticEngine = {
  /** 生成完整诊断报告 */
  generateReport(quote, klines, capitalFlow, news, scores, financials, dragonTiger) {
    const data = { quote, klines, capitalFlow, news, scores, financials, dragonTiger };
    return {
      mod1: this.module1_Financial(data),
      mod2: this.module2_Industry(data),
      mod3: this.module3_Capital(data),
      mod4: this.module4_Technical(data),
      mod5: this.module5_Risk(data),
      mod6: this.module6_Optimization(data),
      mod8: this.module8_Operation(data),
      riskSummary: this.riskSummary(data)
    };
  },

  /** 模块1：财务基本面校验（v4.0 接入真实财报数据） */
  module1_Financial({ quote, klines, capitalFlow, financials: fin }) {
    const q = quote;
    let html = '';
    // ===== v4.0 真实财报展示（中报/年报主要指标）=====
    if (fin) {
      const fmt = (v, unit, d) => (v === null || v === undefined) ? '--' : v.toFixed(d === undefined ? 2 : d) + (unit || '');
      const cls = v => v === null || v === undefined ? '' : (v >= 0 ? 'color-up' : 'color-down');
      const sign = v => (v === null || v === undefined) ? '--' : (v > 0 ? '+' : '') + v.toFixed(1) + '%';
      // 结论：盈利成色四维验证
      let verdict = '📊 财报数据中规中矩，建议结合技术面与资金面综合判断。';
      const goodSignals = [];
      const badSignals = [];
      if (fin.roe !== null && fin.roe !== undefined) { if (fin.roe >= 10) goodSignals.push('ROE ' + fin.roe.toFixed(1) + '%'); else if (fin.roe < 5) badSignals.push('ROE偏低'); }
      if (fin.grossMargin !== null && fin.grossMargin !== undefined && fin.grossMargin >= 30) goodSignals.push('毛利率' + fin.grossMargin.toFixed(0) + '%');
      if (fin.netMargin !== null && fin.netMargin !== undefined && fin.netMargin >= 15) goodSignals.push('净利率' + fin.netMargin.toFixed(0) + '%');
      if (fin.revGrowth !== null && fin.revGrowth !== undefined && fin.revGrowth >= 15) goodSignals.push('营收高增');
      if (fin.profitGrowth !== null && fin.profitGrowth !== undefined) {
        if (fin.profitGrowth >= 20) goodSignals.push('净利高增');
        if (fin.profitGrowth < 0) badSignals.push('净利同比下滑' + fin.profitGrowth.toFixed(0) + '%');
        else if (fin.revGrowth !== null && fin.revGrowth !== undefined && fin.profitGrowth > fin.revGrowth + 8) goodSignals.push('利润增速跑赢营收');
      }
      if (fin.debtRatio !== null && fin.debtRatio !== undefined && fin.debtRatio >= 70) {
        const isFin = (fin.grossMargin === null || fin.grossMargin === undefined);
        if (!isFin) badSignals.push('负债率' + fin.debtRatio.toFixed(0) + '%偏高');
      }
      if (fin.ocfps !== null && fin.ocfps !== undefined && fin.eps !== null && fin.eps !== undefined && fin.eps > 0.05 && fin.ocfps < 0) badSignals.push('经营现金流为负');
      if (goodSignals.length >= 3 && badSignals.length === 0) verdict = '✅ 盈利成色优秀：' + goodSignals.join('、') + '，多指标同步向好，基本面支撑扎实。';
      else if (goodSignals.length >= 2 && badSignals.length <= 1) verdict = '✅ 盈利质量较好：' + goodSignals.join('、') + (badSignals.length ? '，但需注意' + badSignals.join('、') : '') + '。';
      else if (badSignals.length >= 2) verdict = '⚠️ 盈利成色不足：' + badSignals.join('、') + '，基本面支撑偏弱，需控制仓位。';
      html += '<div class="conclusion">' + verdict + '</div>';

      html += '<p><strong>【最新财报：' + fin.period + '】</strong></p>';
      html += '<div class="fin-grid">';
      const row = (label, val, c) => '<div class="fin-cell"><span class="fin-label">' + label + '</span><span class="fin-val ' + (c || '') + '">' + val + '</span></div>';
      html += row('加权ROE', fmt(fin.roe, '%', 2));
      html += row('毛利率', fmt(fin.grossMargin, '%', 1));
      html += row('净利率', fmt(fin.netMargin, '%', 1));
      html += row('每股收益', fmt(fin.eps, '元', 2));
      html += row('营收同比', sign(fin.revGrowth), cls(fin.revGrowth));
      html += row('净利同比', sign(fin.profitGrowth), cls(fin.profitGrowth));
      html += row('扣非净利同比', sign(fin.deductedGrowth), cls(fin.deductedGrowth));
      html += row('资产负债率', fmt(fin.debtRatio, '%', 1));
      html += row('每股经营现金流', fmt(fin.ocfps, '元', 2));
      html += row('流动比率', fmt(fin.currentRatio, '', 2));
      html += '</div>';
      // 现金流验证
      if (fin.ocfps !== null && fin.ocfps !== undefined && fin.eps !== null && fin.eps !== undefined && fin.eps > 0.05) {
        const ratio = fin.ocfps / fin.eps;
        html += '<p>';
        if (ratio >= 1) html += '✅ 经营现金流/每股收益 = ' + ratio.toFixed(2) + '，现金全额覆盖账面利润，盈利含金量高。';
        else if (ratio >= 0.6) html += '📊 经营现金流/每股收益 = ' + ratio.toFixed(2) + '，利润变现能力尚可。';
        else if (ratio < 0) html += '⚠️ 经营现金流为负，账面利润未转化为现金，警惕利润虚增风险。';
        else html += '⚠️ 经营现金流/每股收益 = ' + ratio.toFixed(2) + '，利润含金量偏低，需关注回款情况。';
        html += '</p>';
      }
      // 增速改善方向
      if (fin.profitGrowth !== null && fin.prevProfitGrowth !== null) {
        if (fin.profitGrowth > fin.prevProfitGrowth + 3) html += '<p>📈 净利增速同比改善（' + fin.prevProfitGrowth.toFixed(1) + '% → ' + fin.profitGrowth.toFixed(1) + '%），盈利处于加速通道。</p>';
        else if (fin.profitGrowth < fin.prevProfitGrowth - 5) html += '<p>📉 净利增速同比回落（' + fin.prevProfitGrowth.toFixed(1) + '% → ' + fin.profitGrowth.toFixed(1) + '%），盈利动能减弱。</p>';
      }
      html += '<div class="data-source-tag"><span class="ds-badge ds-ok">数据来源：东方财富F10·' + fin.period + '</span></div>';
      return html;
    }
    // 旧逻辑（无财报时：港股/北交所/接口失败）
    let conclusion = '';
    if (q.pe > 0 && q.pe < 20 && q.pb > 0 && q.pb < 2) {
      conclusion = '✅ 基本面质地良好，估值合理偏低，具备长期持有价值。';
    } else if (q.pe > 40 || q.pb > 5) {
      conclusion = '⚠️ 估值偏高，基本面支撑力度不足，存在估值回调风险。';
    } else {
      conclusion = '📊 基本面中规中矩，估值处于合理区间，需结合其他维度综合判断。';
    }
    html += `<div class="conclusion">${conclusion}</div>`;

    // 盈利趋势
    html += '<p><strong>【盈利质量】</strong></p>';
    if (q.pe > 0 && q.pe < 15) {
      html += `<p>当前市盈率(PE) ${q.pe.toFixed(1)} 倍，处于低估区间，盈利质量较好。</p>`;
    } else if (q.pe >= 15 && q.pe < 30) {
      html += `<p>当前市盈率(PE) ${q.pe.toFixed(1)} 倍，处于合理区间。</p>`;
    } else if (q.pe >= 30) {
      html += `<p>当前市盈率(PE) ${q.pe.toFixed(1)} 倍，估值偏高，需警惕业绩不及预期风险。</p>`;
    } else if (q.pe < 0) {
      html += `<p>当前市盈率为负，说明公司已亏损，基本面存在较大风险。</p>`;
    }
    html += `<p>市净率(PB) ${q.pb ? q.pb.toFixed(2) : '--'} 倍。`;
    if (q.pb > 0 && q.pb < 1.5) html += '估值偏低，安全边际较高。';
    else if (q.pb > 3) html += '估值偏高，需关注资产质量。';
    html += '</p>';

    // 市值与赛道
    html += '<p><strong>【赛道与壁垒】</strong></p>';
    const sector = CONFIG.SECTORS[Object.keys(CONFIG.SECTORS).find(k => k === quote.code + '')] ||
                   CONFIG.SECTORS[quote.code] || null;
    if (sector) {
      html += `<p>所属行业：${sector.name}（${sector.type}板块）。</p>`;
      const typeDesc = {
        '消费': '消费赛道现金流稳定，具有较强品牌壁垒和提价能力。',
        '金融': '金融板块受宏观利率政策影响较大，需关注息差变化。',
        '科技': '科技赛道成长性高，但技术迭代风险大，需关注研发投入。',
        '新能源': '新能源赛道受政策支持，但产能过剩风险需警惕。',
        '医疗': '医疗赛道长期需求刚性，但受集采政策影响较大。',
        '周期': '周期板块与宏观经济高度相关，需关注大宗商品价格走势。',
        '能源': '能源板块受国际油价影响，具有较强周期性。',
        '制造': '制造业受原材料和出口需求双重影响，需关注成本端变化。',
        '服务': '服务业恢复向好但竞争激烈，需关注市场份额变化。',
        '地产': '地产板块受调控政策影响大，行业整体承压。',
        '农业': '农业板块受周期和天气影响，业绩波动较大。',
        '基建': '基建板块受财政政策驱动，关注订单和回款情况。'
      };
      html += `<p>${typeDesc[sector.type] || '该行业需结合产业政策综合判断。'}</p>`;
    } else {
      html += '<p>未能识别行业分类，建议查阅公司年报确认主营业务。</p>';
    }

    // 经营现金流（通过换手率和成交额推算）
    html += '<p><strong>【经营现金流评估】</strong></p>';
    if (q.turnover > 5) {
      html += '<p>近期换手率较高，市场交投活跃，需关注是否有大资金出货迹象。</p>';
    } else {
      html += '<p>换手率处于正常水平，筹码相对稳定。</p>';
    }
    return html;
  },


  /** v4.4 P33: 从行业名称推断type分类 */
  _inferSectorType(industryName) {
    if (!industryName) return '服务';
    const name = industryName;
    const techKW = ['半导体','芯片','电子','软件','计算机','通信','AI','人工智能','算力','信创','信息技术','互联网','数字经济','集成电路','元器件','消费电子','安防','数据','通信','5G','光纤','光缆','光电','显示','面板'];
    const financeKW = ['银行','证券','保险','金融','信托','期货','租赁'];
    const consumeKW = ['白酒','酿酒','食品','饮料','家电','服装','纺织','零售','百货','超市','餐饮','旅游','酒店','美容','化妆品','日用品','消费品'];
    const newEnergyKW = ['光伏','风电','锂电','储能','氢能','碳中和','新能源','电池','逆变','太阳能','风力'];
    const medicalKW = ['医药','医疗','生物','制药','疫苗','基因','CXO','CRO','CDMO','医疗器械','中药','保健','药业','药品'];
    const cycleKW = ['化工','钢铁','有色','水泥','建材','造纸','玻璃','钛白粉','稀土','矿'];
    const energyKW = ['石油','石化','煤炭','电力','天然气','能源','油气','核电'];
    const mfgKW = ['汽车','机械','装备','制造','工业','机器人','电气','电机','液压','轴承','模具','船舶','军工','航空','航天','国防'];
    const realestateKW = ['房地产','地产','物业','置业'];
    const agriKW = ['农业','畜牧','养殖','种业','饲料','农药','化肥','种植'];
    const infraKW = ['建筑','基建','铁路','公路','桥梁','水泥','工程','装饰'];
    
    for (const kw of techKW) if (name.indexOf(kw) >= 0) return '科技';
    for (const kw of financeKW) if (name.indexOf(kw) >= 0) return '金融';
    for (const kw of consumeKW) if (name.indexOf(kw) >= 0) return '消费';
    for (const kw of newEnergyKW) if (name.indexOf(kw) >= 0) return '新能源';
    for (const kw of medicalKW) if (name.indexOf(kw) >= 0) return '医疗';
    for (const kw of cycleKW) if (name.indexOf(kw) >= 0) return '周期';
    for (const kw of energyKW) if (name.indexOf(kw) >= 0) return '能源';
    for (const kw of mfgKW) if (name.indexOf(kw) >= 0) return '制造';
    for (const kw of realestateKW) if (name.indexOf(kw) >= 0) return '地产';
    for (const kw of agriKW) if (name.indexOf(kw) >= 0) return '农业';
    for (const kw of infraKW) if (name.indexOf(kw) >= 0) return '基建';
    return '服务';
  },

  /** v4.4 P34: 从股票名称推断行业类型（保底推断，用于quote.industry也为空时） */
  _inferSectorTypeFromName(stockName) {
    if (!stockName) return null;
    const nameKwMap = [
      { kw: ['银行','证券','保险','金融','信托'], type: '金融', name: '金融' },
      { kw: ['科技','信息','软件','网络','数字'], type: '科技', name: '信息技术' },
      { kw: ['医药','医疗','生物','制药','健康'], type: '医疗', name: '医药生物' },
      { kw: ['地产','置业','房产'], type: '地产', name: '房地产' },
      { kw: ['能源','电力','新能源'], type: '能源', name: '能源' },
      { kw: ['食品','饮料','白酒','消费'], type: '消费', name: '消费' },
      { kw: ['建设','建筑','工程'], type: '基建', name: '基建' },
      { kw: ['农业','牧业','养殖','种业'], type: '农业', name: '农业' },
      { kw: ['化工','化学'], type: '周期', name: '化工' },
      { kw: ['汽车','机械','制造','重工'], type: '制造', name: '装备制造' }
    ];
    for (const entry of nameKwMap) {
      for (const kw of entry.kw) {
        if (stockName.indexOf(kw) >= 0) {
          return { name: entry.name, type: entry.type };
        }
      }
    }
    return null;
  },

  /** 模块2：行业政策与成长性评估（v5.11：重构为始终输出reportCalendarTip+mod2PolicyBox+mod2AsyncData） */
  module2_Industry({ quote }) {
    // v4.4 P34: 四层兜底 - ①CONFIG.SECTORS ②quote.industry ③股票名称推断 ④异步增强
    let sector = CONFIG.SECTORS[quote.code] || null;
    let html = '';

    // 第二层兜底：使用腾讯quote接口返回的industry字段
    if (!sector && quote.industry) {
      const inferredType = this._inferSectorType(quote.industry);
      sector = { name: quote.industry, type: inferredType, _fromQuote: true };
    }

    // v4.4 P34: 第三层兜底 - 从股票名称推断行业（保底，至少能展示行业政策分析）
    if (!sector && quote.name) {
      const inferred = this._inferSectorTypeFromName(quote.name);
      if (inferred) {
        sector = { name: inferred.name, type: inferred.type, _fromStockName: true };
      }
    }

    // v5.11: 财报披露期提示条始终输出（移至最前）
    html += '<div id="reportCalendarTip" style="padding:6px 12px;margin:4px 0 6px;border-radius:6px;font-size:12px;background:rgba(255,255,255,0.03)"></div>';

    // v5.11: 政策评估区域（有sector时渲染真实政策，无sector时显示识别中）
    if (sector) {
      html += '<div id="mod2PolicyBox">' + this._renderIndustryPolicy(sector.name, sector.type) + '</div>';
    } else {
      html += '<div id="mod2PolicyBox"><div class="conclusion">📊 行业归属识别中…</div></div>';
    }

    // v4.4 P25: 异步数据占位容器（始终输出）
    html += '<div id="mod2AsyncData" class="mod2-async-placeholder"><div class="loading-pulse" style="padding:8px;font-size:12px">正在加载行业实时数据...</div></div>';

    return html;
  },

  /** v5.11: 独立渲染行业政策评估（返回HTML字符串），供 module2_Industry 和 _enhanceModule2 共用 */
  _renderIndustryPolicy(sectorName, sectorType) {
    const policyMap = {
      '消费': { policy: '正面', desc: '促消费政策持续发力，内需扩容政策利好消费龙头。', ceiling: '行业天花板较高，消费升级趋势明确。', fit: '高' },
      '金融': { policy: '中性', desc: '利率市场化推进中，金融监管趋严，但稳增长政策利好信贷。', ceiling: '增长平稳，主要看息差和资产质量。', fit: '中' },
      '科技': { policy: '强正面', desc: '国产替代、AI产业政策持续加码，科技创新为国家战略。', ceiling: '成长空间巨大，但技术路线不确定。', fit: '高' },
      '新能源': { policy: '正面转中性', desc: '补贴政策退坡，但碳中和目标支撑长期需求，需关注产能过剩。', ceiling: '市场空间广阔，但竞争加剧。', fit: '中高' },
      '医疗': { policy: '中性偏负', desc: '集采常态化压制药企利润，但老龄化趋势支撑长期需求。', ceiling: '需求刚性强，创新药有突破空间。', fit: '中' },
      '周期': { policy: '中性', desc: '供给侧改革后行业集中度提升，关注大宗商品价格周期。', ceiling: '受经济周期影响大，天花板取决于宏观经济。', fit: '中' },
      '能源': { policy: '中性偏负', desc: '能源转型长期利空传统能源，但短期供给紧张支撑价格。', ceiling: '传统能源长期面临替代压力。', fit: '低' },
      '制造': { policy: '正面', desc: '制造强国战略推进，高端制造受政策支持。', ceiling: '取决于技术水平和国际竞争力。', fit: '中高' },
      '服务': { policy: '正面', desc: '疫后消费复苏，服务业PMI回暖。', ceiling: '市场空间大但竞争格局分散。', fit: '中' },
      '地产': { policy: '负面', desc: '房住不炒基调不变，行业深度调整中。', ceiling: '行业整体规模见顶回落。', fit: '低' },
      '农业': { policy: '正面', desc: '种业振兴、粮食安全政策加码。', ceiling: '受周期和天气影响大。', fit: '中' },
      '基建': { policy: '正面', desc: '稳增长政策发力，基建投资加速。', ceiling: '受财政空间和地方债务约束。', fit: '中高' }
    };
    const info = policyMap[sectorType] || { policy: '中性', desc: '行业政策环境一般。', ceiling: '行业增长趋稳。', fit: '中' };
    let html = '';
    const conclusion = info.policy === '强正面' ? '✅' : info.policy === '正面' ? '✅' : info.policy.includes('负') ? '⚠️' : '📊';
    html += '<div class="conclusion">' + conclusion + ' 行业政策环境：' + info.policy + '。产业政策契合度：' + info.fit + '。</div>';
    html += '<p><strong>【产业政策影响】</strong></p>';
    html += '<p>' + info.desc + '</p>';
    html += '<p><strong>【行业天花板】</strong></p>';
    html += '<p>' + info.ceiling + '</p>';
    html += '<p><strong>【正/反向影响判断】</strong></p>';
    if (info.policy === '强正面' || info.policy === '正面') {
      html += '<p>当前产业政策对' + sectorName + '行业构成正向支撑，中长期发展逻辑清晰。但需关注政策执行力度和行业竞争格局变化。</p>';
    } else if (info.policy.includes('负')) {
      html += '<p>当前政策环境对' + sectorName + '行业构成反向压力，行业面临转型阵痛。建议密切关注政策边际变化。</p>';
    } else {
      html += '<p>政策对' + sectorName + '行业影响中性，行业更多依赖自身经营能力和市场竞争。</p>';
    }
    return html;
  },

  /** v4.4 P25+P34, v5.10: 异步增强模块二行业数据（板块排名+热度评分+个股行业对比+概念共振）
   *  v5.10: 优先使用新浪行业列表（CORS可用），东财/聚合链路作为降级方案；渲染适配新浪字段 */
  async _enhanceModule2(quote) {
    const container = document.getElementById('mod2AsyncData');
    if (!container) return;

    // v5.10: 渲染财报披露期提示条
    try {
      const calTip = document.getElementById('reportCalendarTip');
      if (calTip && typeof ReportCalendar !== 'undefined') {
        const calStatus = ReportCalendar.getStatus(new Date());
        let calText = '', calColor = '#888';
        if (calStatus.isInWindow) {
          calColor = '#ff9800';
          calText = '📅 当前处于' + calStatus.phase + '（' + calStatus.startDate + '~' + calStatus.endDate + '），距截止还有 ' + calStatus.daysLeft + ' 天';
          if (calStatus.alsoIn) {
            calText += '（同处' + calStatus.alsoIn + '）';
          }
        } else if (calStatus.daysToNext <= 15) {
          calColor = '#4a9eff';
          calText = '📅 距' + calStatus.nextReport + '披露期开始还有 ' + calStatus.daysToNext + ' 天（' + calStatus.nextWindowStart + ' 起）';
        } else {
          calColor = '#888';
          calText = '📅 当前为财报空窗期，下一披露期：' + calStatus.nextReport + '（' + calStatus.nextWindowStart + ' 起，还有 ' + calStatus.daysToNext + ' 天）';
        }
        // v5.11: 追加最近报告期信息
        const _reportDate = (quote && quote.REPORTDATE) || '';
        calText += ' · 最近报告期 ' + (_reportDate || '待获取');
        calTip.style.color = calColor;
        calTip.textContent = calText;
      }
    } catch (e) {
      console.warn('[模块2增强] 财报日历渲染失败:', e && e.message);
    }

    // 10秒超时保护：确保任何情况下容器都不会停在loading状态
    const timeoutGuard = setTimeout(() => {
      if (container && container.querySelector && container.querySelector('.loading-pulse')) {
        container.innerHTML = '<div style="padding:8px;font-size:12px;color:var(--text-muted,#888)">⏳ 行业数据加载超时，请稍后刷新</div>';
      }
    }, 10000);

    try {
      // v5.10: 优先使用新浪行业列表（CORS ✅ 浏览器可用）
      let allSectors = [];
      let topSectors = [];
      let useSinaData = false;

      try {
        const sinaIndustries = await DataAPI.fetchSinaIndustryList();
        if (sinaIndustries && sinaIndustries.length > 0) {
          // 将新浪数据映射为与 fetchSectorRank 一致的结构
          allSectors = sinaIndustries.map((s, idx) => ({
            code: s.code,
            name: s.name,
            changePct: s.changePct,
            mainFlow: 0,        // 新浪行业列表无主力资金字段
            turnoverPct: 0,     // 新浪行业列表无换手率字段
            upCount: 0,         // 新浪行业列表无涨跌家数字段
            downCount: 0,
            stockCount: s.stockCount || 0,
            amount: s.amount || 0,
            leaderCode: s.leaderCode || '',
            leaderName: s.leaderName || '',
            leaderChangePct: s.leaderChangePct || 0,
            _sinaRank: idx + 1,  // 基于涨跌幅的排名
            _fromSina: true
          }));
          topSectors = allSectors.slice(0, 50);
          useSinaData = true;
          console.log('[模块2增强] 使用新浪行业数据:', allSectors.length, '个行业');
        }
      } catch (e) {
        console.warn('[模块2增强] 新浪行业列表失败:', e && e.message);
      }

      // v5.10: 新浪失败时，回退到原有的东财/聚合链路（保留不删除）
      if (!useSinaData) {
        const fetchWithTimeout = async (limit) => {
          const timeoutPromise = new Promise((resolve) => {
            setTimeout(() => resolve([]), 10000);
          });
          try {
            return await Promise.race([
              DataAPI.fetchSectorRank(limit),
              timeoutPromise
            ]);
          } catch (e) {
            return [];
          }
        };
        const [top1, all1] = await Promise.all([
          fetchWithTimeout(50),
          fetchWithTimeout(200)
        ]);
        topSectors = top1;
        allSectors = all1;
        if (topSectors.length > 0) {
          console.log('[模块2增强] 回退到东财/聚合链路:', topSectors.length, '个板块');
        }
      }

      // v5.10: 彻底无数据时，显示灰色提示而非清空容器
      if (!topSectors.length && !allSectors.length) {
        container.innerHTML = '<div style="padding:8px;font-size:12px;color:var(--text-muted,#888)">行业数据源暂不可用（新浪/东财均未响应）</div>';
        clearTimeout(timeoutGuard);
        return;
      }

      // v5.10: 查找该股所属行业（增强兜底：加入 fetchStockIndustry）
      let sector = CONFIG.SECTORS[quote.code];
      let industryName = sector ? sector.name : '';
      // 第二层：quote.industry
      if (!industryName && quote.industry) {
        industryName = quote.industry;
        if (!sector) {
          const inferredType = DiagnosticEngine._inferSectorType(industryName);
          sector = { name: industryName, type: inferredType, _fromQuote: true };
        }
      }
      // v5.10: 第二层半：fetchStockIndustry（查新浪行业成分股匹配）
      if (!industryName) {
        try {
          const indResult = await DataAPI.fetchStockIndustry(quote.code);
          if (indResult && indResult.name) {
            industryName = indResult.name;
            sector = { name: indResult.name, type: DiagnosticEngine._inferSectorType(indResult.name), _fromSina: true };
          }
        } catch (e) {
          console.warn('[模块2增强] fetchStockIndustry失败:', e && e.message);
        }
      }
      // 第三层：模糊匹配全板块列表
      if (!industryName && allSectors.length > 0) {
        const stockName = quote.name || '';
        for (let i = 0; i < allSectors.length; i++) {
          if (stockName.length >= 2 && allSectors[i].name.indexOf(stockName.substring(0, 2)) >= 0) {
            industryName = allSectors[i].name;
            sector = { name: industryName, type: DiagnosticEngine._inferSectorType(industryName), _fromAsync: true };
            break;
          }
        }
      }
      // 第四层：股票名称关键词推断
      if (!industryName && quote.name) {
        const inferred = DiagnosticEngine._inferSectorTypeFromName(quote.name);
        if (inferred) {
          industryName = inferred.name;
          sector = { name: inferred.name, type: inferred.type, _fromStockName: true };
        }
      }

      // v5.11: 回填 mod2PolicyBox（如果仍处于「识别中」状态）
      if (sector && sector.name) {
        const policyBox = document.getElementById('mod2PolicyBox');
        if (policyBox && policyBox.querySelector && policyBox.querySelector('.conclusion') &&
            policyBox.textContent.indexOf('识别中') >= 0) {
          const _fillType = sector.type || (typeof DiagnosticEngine !== 'undefined' && DiagnosticEngine._inferSectorType ? DiagnosticEngine._inferSectorType(sector.name) : '服务');
          policyBox.innerHTML = (typeof DiagnosticEngine !== 'undefined' && DiagnosticEngine._renderIndustryPolicy)
            ? DiagnosticEngine._renderIndustryPolicy(sector.name, _fillType)
            : '<div class="conclusion">📊 ' + sector.name + '</div>';
        }
      }

      let matchedSector = null;
      let sectorRank = -1;

      if (industryName && allSectors.length > 0) {
        for (let i = 0; i < allSectors.length; i++) {
          if (allSectors[i].name.indexOf(industryName) >= 0 || industryName.indexOf(allSectors[i].name) >= 0) {
            matchedSector = allSectors[i];
            sectorRank = i + 1;
            break;
          }
        }
      }
      // v5.10: 若未匹配到，先按行业类型推断匹配（更准确），同类型时取名称最相似的
      if (!matchedSector && sector && sector.type && allSectors.length > 0) {
        // v5.10: 名称别名映射（CONFIG.SECTORS名称 → 新浪行业名称）
        const _nameAlias = {
          '白酒': '酿酒行业', '券商': '证券行业', '乳制品': '食品行业',
          '石油石化': '石油行业', '煤化工': '化工行业', '锂矿': '矿产行业',
          '消费电子': '电子器件', '互联网金融': '电子信息'
        };
        const aliasName = _nameAlias[industryName];
        if (aliasName) {
          for (let i = 0; i < allSectors.length; i++) {
            if (allSectors[i].name === aliasName || allSectors[i].name.indexOf(aliasName) >= 0) {
              matchedSector = allSectors[i];
              sectorRank = i + 1;
              break;
            }
          }
        }
        // 别名未命中时，按类型推断 + 名称相似度
        if (!matchedSector) {
          let bestCandidate = null;
          let bestRank = -1;
          let bestSimilarity = 0;
          for (let i = 0; i < allSectors.length; i++) {
            const inferred = DiagnosticEngine._inferSectorType(allSectors[i].name);
            if (inferred === sector.type) {
              let sim = 0;
              if (industryName) {
                for (const ch of industryName) { if (allSectors[i].name.indexOf(ch) >= 0) sim++; }
              }
              if (!bestCandidate || sim > bestSimilarity) {
                bestCandidate = allSectors[i];
                bestRank = i + 1;
                bestSimilarity = sim;
              }
            }
          }
          if (bestCandidate) {
            matchedSector = bestCandidate;
            sectorRank = bestRank;
          }
        }
      }
      // v5.10: 最后兜底 - 增强模糊匹配（短名称允许1个共同字符，长名称仍需2个）
      if (!matchedSector && industryName && allSectors.length > 0) {
        const minCommon = industryName.length <= 2 ? 1 : 2;
        for (let i = 0; i < allSectors.length; i++) {
          const sName = allSectors[i].name;
          if (sName.length >= 2 && industryName.length >= 2) {
            let common = 0;
            for (const ch of industryName) { if (sName.indexOf(ch) >= 0) common++; }
            if (common >= minCommon) { matchedSector = allSectors[i]; sectorRank = i + 1; break; }
          }
        }
      }

      let html = '<div class="mod2-enhance-section">';

      // 1) 行业基本面数据
      if (matchedSector) {
        const isSina = matchedSector._fromSina || useSinaData;
        html += '<div class="mod2-sub-title">📊 行业实时数据</div>';
        html += '<div class="mod2-industry-grid">';
        // 行业涨幅（两种数据源都有）
        html += `<div class="mod2-ind-item"><span class="mod2-ind-label">行业涨幅</span><span class="mod2-ind-val" style="color:${matchedSector.changePct >= 0 ? '#00e676' : '#ff5252'}">${matchedSector.changePct >= 0 ? '+' : ''}${matchedSector.changePct.toFixed(2)}%</span></div>`;
        // 主力资金（新浪数据无此字段，显示--）
        if (isSina && !matchedSector.mainFlow) {
          html += `<div class="mod2-ind-item"><span class="mod2-ind-label">主力资金</span><span class="mod2-ind-val" style="color:var(--text-muted,#888)">--</span></div>`;
        } else {
          html += `<div class="mod2-ind-item"><span class="mod2-ind-label">主力资金</span><span class="mod2-ind-val" style="color:${(matchedSector.mainFlow || 0) >= 0 ? '#00e676' : '#ff5252'}">${((matchedSector.mainFlow || 0) / 1e8).toFixed(2)}亿</span></div>`;
        }
        // 换手率（新浪数据无此字段，显示--）
        if (isSina && !matchedSector.turnoverPct) {
          html += `<div class="mod2-ind-item"><span class="mod2-ind-label">换手率</span><span class="mod2-ind-val" style="color:var(--text-muted,#888)">--</span></div>`;
        } else {
          html += `<div class="mod2-ind-item"><span class="mod2-ind-label">换手率</span><span class="mod2-ind-val">${(matchedSector.turnoverPct || 0).toFixed(2)}%</span></div>`;
        }
        // 涨跌家数 / 成分股数量
        if (isSina && matchedSector.stockCount > 0 && !matchedSector.upCount) {
          html += `<div class="mod2-ind-item"><span class="mod2-ind-label">成分股</span><span class="mod2-ind-val">${matchedSector.stockCount}只</span></div>`;
        } else {
          html += `<div class="mod2-ind-item"><span class="mod2-ind-label">涨/跌家数</span><span class="mod2-ind-val">${matchedSector.upCount || 0}↑ / ${matchedSector.downCount || 0}↓</span></div>`;
        }
        // 行业排名（新浪数据基于49行业排名）
        const totalIndustries = allSectors.length || 49;
        const rankDisplay = matchedSector._sinaRank || sectorRank;
        html += `<div class="mod2-ind-item"><span class="mod2-ind-label">行业排名</span><span class="mod2-ind-val" style="color:#ffd54f">第${rankDisplay}/${totalIndustries}名</span></div>`;
        html += '</div>';

        // v5.10: 领涨股信息（新浪数据专属）
        if (isSina && matchedSector.leaderName) {
          const ldrColor = (matchedSector.leaderChangePct || 0) >= 0 ? '#00e676' : '#ff5252';
          html += `<div style="padding:4px 0;font-size:12px;color:var(--text-secondary,#aaa)">领涨股：<span style="color:#e0e0e0">${matchedSector.leaderName}</span> <span style="color:${ldrColor}">${(matchedSector.leaderChangePct || 0) >= 0 ? '+' : ''}${(matchedSector.leaderChangePct || 0).toFixed(2)}%</span></div>`;
        }

        // 2) 行业热度三维评分（仅东财数据有完整字段时展示）
        if (!isSina) {
          const heatResult = DataAPI.calcSectorHeatScore(matchedSector);
          if (heatResult && heatResult.totalScore > 0) {
            html += '<div class="mod2-sub-title" style="margin-top:10px">🔥 行业热度三维评分</div>';
            const totalCls = heatResult.totalScore >= 70 ? '#00e676' : heatResult.totalScore >= 50 ? '#ffc107' : '#ff5252';
            html += '<div class="mod2-heat-scores">';
            html += `<div class="mod2-heat-bar"><span class="mod2-heat-label">资金</span><div class="mod2-heat-track"><div class="mod2-heat-fill" style="width:${heatResult.fundScore/40*100}%;background:#00d4ff"></div></div><span class="mod2-heat-val">${heatResult.fundScore}/40</span></div>`;
            html += `<div class="mod2-heat-bar"><span class="mod2-heat-label">情绪</span><div class="mod2-heat-track"><div class="mod2-heat-fill" style="width:${heatResult.sentimentScore/30*100}%;background:#00e676"></div></div><span class="mod2-heat-val">${heatResult.sentimentScore}/30</span></div>`;
            html += `<div class="mod2-heat-bar"><span class="mod2-heat-label">趋势</span><div class="mod2-heat-track"><div class="mod2-heat-fill" style="width:${heatResult.trendScore/30*100}%;background:#ffd54f"></div></div><span class="mod2-heat-val">${heatResult.trendScore}/30</span></div>`;
            html += `<div class="mod2-heat-total">综合热度：<span style="color:${totalCls};font-weight:700">${heatResult.totalScore}/100</span></div>`;
            html += '</div>';
          }
        }
      }

      // 3) 该股在行业中的位置（利用涨幅对比）
      if (matchedSector && quote.changePct !== undefined) {
        const stockChg = quote.changePct || 0;
        const vsSector = stockChg - matchedSector.changePct;
        let positionLabel = '', positionIcon = '', positionColor = '';
        if (vsSector > 2) { positionLabel = '龙头领涨（跑赢行业' + vsSector.toFixed(1) + '%）'; positionIcon = '🏆'; positionColor = '#00e676'; }
        else if (vsSector > 0) { positionLabel = '跟涨（略强于行业）'; positionIcon = '📈'; positionColor = '#00d4ff'; }
        else if (vsSector > -2) { positionLabel = '跟跌（略弱于行业）'; positionIcon = '📉'; positionColor = '#ffc107'; }
        else { positionLabel = '弱势（跑输行业' + Math.abs(vsSector).toFixed(1) + '%）'; positionIcon = '⚠️'; positionColor = '#ff5252'; }
        html += `<div class="mod2-sub-title" style="margin-top:10px">📍 行业内个股位置</div>`;
        html += `<div style="padding:8px 12px;background:rgba(255,255,255,0.03);border-radius:8px;font-size:13px;color:${positionColor}">${positionIcon} ${positionLabel}</div>`;
      }

      // 4) 相关概念板块共振（取前5热门板块）
      const displaySectors = useSinaData ? allSectors : topSectors;
      if (displaySectors.length >= 5) {
        const hotConcepts = displaySectors.slice(0, 5);
        html += '<div class="mod2-sub-title" style="margin-top:10px">🔗 热门板块共振</div>';
        html += '<div class="mod2-concept-row">';
        hotConcepts.forEach(s => {
          const chgColor = s.changePct >= 0 ? '#00e676' : '#ff5252';
          html += `<span class="mod2-concept-tag" style="border-color:${chgColor}33;color:${chgColor}">${s.name} ${s.changePct >= 0 ? '+' : ''}${s.changePct.toFixed(2)}%</span>`;
        });
        html += '</div>';
      }

      html += '</div>';
      container.innerHTML = html;
      // v5.11: 若 mod2PolicyBox 仍在「识别中」且最终 sector 确定，回填
      if (!sector && !industryName) {
        const policyBox = document.getElementById('mod2PolicyBox');
        if (policyBox && policyBox.textContent.indexOf('识别中') >= 0) {
          policyBox.innerHTML = '<div class="conclusion">📊 暂无法识别行业归属，建议查阅公司年报</div>';
        }
      }
      clearTimeout(timeoutGuard);

    } catch (e) {
      clearTimeout(timeoutGuard);
      console.warn('[模块2增强] 异步加载失败:', e);
      // v5.10: 降级显示（含股票名称兜底推断），不再清空容器
      const sector = CONFIG.SECTORS[quote.code];
      let fallbackName = sector ? sector.name : (quote.industry || '');
      if (!fallbackName && quote.name) {
        const inferred = DiagnosticEngine._inferSectorTypeFromName(quote.name);
        if (inferred) fallbackName = inferred.name;
      }
      // v5.11: 回填 mod2PolicyBox（异步降级路径）
      if (fallbackName) {
        container.innerHTML = '<div style="padding:8px;font-size:12px;color:var(--text-muted)">📊 行业：' + fallbackName + '（暂无更多行业数据）</div>';
        const policyBox = document.getElementById('mod2PolicyBox');
        if (policyBox && policyBox.textContent.indexOf('识别中') >= 0) {
          const _fbType = (typeof DiagnosticEngine !== 'undefined' && DiagnosticEngine._inferSectorType) ? DiagnosticEngine._inferSectorType(fallbackName) : '服务';
          policyBox.innerHTML = DiagnosticEngine._renderIndustryPolicy(fallbackName, _fbType);
        }
      } else {
        container.innerHTML = '<div style="padding:8px;font-size:12px;color:var(--text-muted)">行业数据源暂不可用（新浪/东财均未响应）</div>';
        // v5.11: 异步也拿不到行业 → mod2PolicyBox 最终提示
        const policyBox = document.getElementById('mod2PolicyBox');
        if (policyBox && policyBox.textContent.indexOf('识别中') >= 0) {
          policyBox.innerHTML = '<div class="conclusion">📊 暂无法识别行业归属，建议查阅公司年报</div>';
        }
      }
    }
  },

  /** 模块3：资金流向数据解读（v4.4-P24 大幅增强：多周期+行业对比+量价验证+控盘度+筹码趋势） */
  module3_Capital({ capitalFlow, dragonTiger, klines, quote }) {
    let html = '';
    // ===== v4.0 龙虎榜：机构/游资席位动向（独立于资金流向的第二主力来源）=====
    const dt = dragonTiger;
    if (dt && dt.length > 0) {
      html += '<p><strong>【🐯 龙虎榜席位动向】</strong></p>';
      dt.slice(0, 3).forEach(d => {
        const netWan = d.netBuy / 1e4;
        const netCls = d.netBuy >= 0 ? 'color-up' : 'color-down';
        const netStr = (d.netBuy >= 0 ? '净买入 ' : '净卖出 ') + Utils.formatAmount(Math.abs(d.netBuy));
        html += '<div class="dt-record">';
        html += '<div class="dt-head"><span class="dt-date">' + d.date + '</span><span class="dt-reason">' + (d.reason || '') + '</span></div>';
        html += '<div class="metric-row"><span class="metric-label">龙虎榜资金</span><span class="metric-val ' + netCls + '">' + netStr + '（占成交' + (d.dealRatio || 0).toFixed(1) + '%）</span></div>';
        if (d.seatInfo) html += '<div class="dt-seat">📋 ' + d.seatInfo.replace(/</g,'&lt;') + '</div>';
        // 上榜后表现（仅展示已到期的）
        const after = [];
        if (d.d1 !== null && d.d1 !== undefined) after.push('1日 ' + (d.d1 >= 0 ? '+' : '') + d.d1.toFixed(1) + '%');
        if (d.d5 !== null && d.d5 !== undefined) after.push('5日 ' + (d.d5 >= 0 ? '+' : '') + d.d5.toFixed(1) + '%');
        if (d.d10 !== null && d.d10 !== undefined) after.push('10日 ' + (d.d10 >= 0 ? '+' : '') + d.d10.toFixed(1) + '%');
        if (after.length) html += '<div class="dt-after">上榜后表现：' + after.join(' / ') + '</div>';
        html += '</div>';
      });
      // 席位结论
      const recent = dt[0];
      if (recent) {
        if (recent.netBuy > 0 && recent.seatInfo && recent.seatInfo.indexOf('机构') >= 0 && recent.seatInfo.indexOf('买入') >= 0) {
          html += '<p>✅ 最近上榜由机构席位净买入，机构资金认可度较高。</p>';
        } else if (recent.netBuy < 0 && recent.seatInfo && recent.seatInfo.indexOf('机构') >= 0 && recent.seatInfo.indexOf('卖出') >= 0) {
          html += '<p>⚠️ 最近上榜机构席位净卖出，主力撤退信号，需高度警惕。</p>';
        } else if (recent.netBuy > 5e7) {
          html += '<p>📊 最近上榜游资净买入较强，短线情绪活跃，注意游资快进快出风险。</p>';
        } else if (recent.netBuy < -5e7) {
          html += '<p>⚠️ 最近上榜资金净卖出明显，短线抛压较重。</p>';
        }
      }
    }
    if (!capitalFlow || capitalFlow.length === 0) {
      if (!html) {
        html += '<div class="conclusion">📊 暂无资金流向数据，无法判断主力动向。</div>';
        html += '<p>建议通过东方财富、同花顺等平台查看资金流向详情。</p>';
      } else {
        html += '<div class="conclusion">📊 日度资金流向暂不可用，上方为龙虎榜席位数据，可辅助判断主力动向。</div>';
      }
      if (dt && dt.length > 0) html += '<div class="data-source-tag"><span class="ds-badge ds-ok">数据来源：东方财富·龙虎榜</span></div>';
      return html;
    }

    // ===== v4.4-P24: 多周期资金流向汇总 =====
    const len = capitalFlow.length;
    const recent5 = capitalFlow.slice(-5);
    const recent10 = capitalFlow.slice(-10);
    const recent20 = capitalFlow.slice(-20);

    const sumPeriod = (arr, field) => arr.reduce((s, d) => s + (d[field] || 0), 0);
    const totalMain5 = sumPeriod(recent5, 'mainIn');
    const totalMain10 = sumPeriod(recent10, 'mainIn');
    const totalMain20 = sumPeriod(recent20, 'mainIn');
    const totalSuper5 = sumPeriod(recent5, 'superIn');
    const totalBig5 = sumPeriod(recent5, 'bigIn');
    const totalMed5 = sumPeriod(recent5, 'medIn');
    const totalSmall5 = sumPeriod(recent5, 'smallIn');

    // ===== 资金动能判断 =====
    let momentum = '', momentumIcon = '';
    const avg5 = totalMain5 / 5;
    const avg10 = totalMain10 / 10;
    const avg20 = totalMain20 / 20;
    if (avg5 > avg10 && avg5 > avg20 && avg5 > 0) {
      momentum = '加速流入'; momentumIcon = '🚀';
    } else if (avg5 > 0 && avg10 > 0) {
      momentum = '稳步流入'; momentumIcon = '📈';
    } else if (avg5 > avg10 && avg5 < 0 && avg10 < 0) {
      momentum = '加速流出'; momentumIcon = '🔻';
    } else if (avg5 < 0) {
      momentum = '转弱流出'; momentumIcon = '⚠️';
    } else if (avg5 > 0 && avg10 < 0) {
      momentum = '由流转入'; momentumIcon = '🔄';
    } else {
      momentum = '中性震荡'; momentumIcon = '📊';
    }

    // ===== 综合结论 =====
    let conclusion = '';
    if (totalMain5 > 5e7 && totalMain10 > 5e7) {
      conclusion = '✅ 近5日/10日主力资金持续净流入，主力做多意愿较强，资金动能：' + momentum + '。';
    } else if (totalMain5 < -5e7 && totalMain10 < -5e7) {
      conclusion = '⚠️ 近5日/10日主力资金大幅净流出，主力出货迹象明显，需高度警惕。';
    } else if (totalMain20 > 1e8) {
      conclusion = '📊 近20日主力资金累计净流入' + Utils.formatAmount(totalMain20) + '，中期资金面偏多。';
    } else if (totalMain20 < -1e8) {
      conclusion = '⚠️ 近20日主力资金累计净流出' + Utils.formatAmount(Math.abs(totalMain20)) + '，中期资金面偏空。';
    } else {
      conclusion = '📊 主力资金流向中性，多空博弈较为均衡，资金动能：' + momentum + '。';
    }
    html += `<div class="conclusion">${conclusion}</div>`;

    // ===== 多周期趋势对比 =====
    html += '<p><strong>【多周期资金趋势】</strong></p>';
    const fmtFlow = (v) => {
      const dir = v >= 0 ? '净流入' : '净流出';
      const cls = v >= 0 ? 'color-up' : 'color-down';
      return `<span class="${cls}">${Utils.formatAmount(Math.abs(v))} ${dir}</span>`;
    };
    html += `<div class="metric-row"><span class="metric-label">近5日主力</span><span class="metric-val">${fmtFlow(totalMain5)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">近10日主力</span><span class="metric-val">${fmtFlow(totalMain10)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">近20日主力</span><span class="metric-val">${fmtFlow(totalMain20)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">资金动能</span><span class="metric-val">${momentumIcon} ${momentum}</span></div>`;

    // 趋势加速/减速判断
    if (len >= 10) {
      const first5 = capitalFlow.slice(-10, -5);
      const second5 = recent5;
      const first5Main = sumPeriod(first5, 'mainIn');
      const second5Main = sumPeriod(second5, 'mainIn');
      if (first5Main > 0 && second5Main > 0 && second5Main > first5Main) {
        html += '<p>📈 资金流入呈加速态势（后5日流入量 > 前5日），主力买入力度增强。</p>';
      } else if (first5Main < 0 && second5Main < 0 && second5Main < first5Main) {
        html += '<p>🔻 资金流出呈加速态势（后5日流出量 > 前5日），抛压加大。</p>';
      } else if (first5Main < 0 && second5Main > 0) {
        html += '<p>🔄 资金流向由流转入，主力可能正在建仓吸筹。</p>';
      } else if (first5Main > 0 && second5Main < 0) {
        html += '<p>⚠️ 资金流向由入转出，主力可能正在减仓出货。</p>';
      } else if (first5Main > 0 && second5Main > 0 && second5Main < first5Main) {
        html += '<p>📊 资金仍在流入但力度减弱，上涨动能衰减。</p>';
      }
    }

    // ===== 近5日逐日明细 =====
    html += '<p><strong>【近5日逐日明细】</strong></p>';
    recent5.forEach(d => {
      const dir = d.mainIn >= 0 ? '流入' : '流出';
      const cls = d.mainIn >= 0 ? 'color-up' : 'color-down';
      html += `<div class="metric-row">
        <span class="metric-label">${d.date}</span>
        <span class="metric-val ${cls}">${Utils.formatAmount(Math.abs(d.mainIn))} ${dir}</span>
      </div>`;
    });

    // ===== 5日分类汇总 =====
    html += '<p><strong>【5日分层资金汇总】</strong></p>';
    html += `<div class="metric-row"><span class="metric-label">超大单净流向</span><span class="metric-val ${totalSuper5 >= 0 ? 'color-up' : 'color-down'}">${Utils.formatAmount(Math.abs(totalSuper5))} ${totalSuper5 >= 0 ? '净买入' : '净卖出'}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">大单净流向</span><span class="metric-val ${totalBig5 >= 0 ? 'color-up' : 'color-down'}">${Utils.formatAmount(Math.abs(totalBig5))} ${totalBig5 >= 0 ? '净买入' : '净卖出'}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">中单净流向</span><span class="metric-val ${totalMed5 >= 0 ? 'color-up' : 'color-down'}">${Utils.formatAmount(Math.abs(totalMed5))}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">小单(散户)净流向</span><span class="metric-val ${totalSmall5 >= 0 ? 'color-up' : 'color-down'}">${Utils.formatAmount(Math.abs(totalSmall5))}</span></div>`;

    // ===== 多空力量与主力控盘度 =====
    html += '<p><strong>【多空力量 & 主力控盘度】</strong></p>';
    const totalForce5 = Math.abs(totalSuper5) + Math.abs(totalBig5) + Math.abs(totalMed5) + Math.abs(totalSmall5);
    const mainForce = totalSuper5 + totalBig5;
    const retailForce = totalSmall5 + totalMed5;
    let bullDays = recent5.filter(d => d.mainIn > 0).length;
    const controlRatio = totalForce5 > 0 ? Math.abs(mainForce) / totalForce5 * 100 : 0;
    let controlLevel = '';
    if (controlRatio > 50) controlLevel = '高度控盘';
    else if (controlRatio > 30) controlLevel = '中度控盘';
    else if (controlRatio > 15) controlLevel = '低度控盘';
    else controlLevel = '散户主导';

    html += `<div class="metric-row"><span class="metric-label">主力净流入占比</span><span class="metric-val ${mainForce >= 0 ? 'color-up' : 'color-down'}">${mainForce >= 0 ? '' : '-'}${totalForce5 > 0 ? (Math.abs(mainForce)/totalForce5*100).toFixed(1) : 0}%</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">主力控盘度</span><span class="metric-val">${controlLevel}（${controlRatio.toFixed(0)}%）</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">多方活跃天数</span><span class="metric-val">${bullDays}/5日</span></div>`;

    if (bullDays >= 4) {
      html += '<p>近5日有' + bullDays + '日主力净流入，多方力量占优，短期偏多。</p>';
    } else if (bullDays <= 1) {
      html += '<p>近5日仅' + bullDays + '日主力净流入，空方力量占优，短期偏空。</p>';
    } else {
      html += '<p>多空力量交替，市场处于震荡博弈阶段，方向不明朗。</p>';
    }

    // ===== 散户筹码状态 =====
    html += '<p><strong>【散户筹码状态】</strong></p>';
    if (totalSmall5 > 0 && mainForce < 0) {
      html += '<p>⚠️ 散户净流入、主力净流出，典型的散户接盘格局，筹码从集中转向分散，后市看空。</p>';
    } else if (totalSmall5 < 0 && mainForce > 0) {
      html += '<p>✅ 散户净流出、主力净流入，筹码向主力集中，有利于后市拉升。</p>';
    } else {
      html += '<p>散户与主力流向同向，市场方向较为一致，需结合技术面判断。</p>';
    }

    // ===== v4.4-P24: 量价资金三维验证 =====
    if (klines && klines.length >= 5) {
      html += '<p><strong>【量价资金三维验证】</strong></p>';
      const kl5 = klines.slice(-5);
      const priceChg5 = (kl5[4].close - kl5[0].open) / kl5[0].open * 100;
      const vol5 = kl5.reduce((s, k) => s + k.volume, 0);
      const volPrev5 = klines.length >= 10 ? klines.slice(-10, -5).reduce((s, k) => s + k.volume, 0) : vol5;
      const volRatio = volPrev5 > 0 ? vol5 / volPrev5 : 1;
      const priceUp = priceChg5 > 0;
      const volUp = volRatio > 1.1;
      const mainIn = totalMain5 > 0;

      let vpVerdict = '', vpCls = '';
      if (priceUp && volUp && mainIn) {
        vpVerdict = '✅ 价涨量增+资金流入 → 健康上涨行情，趋势可持续';
        vpCls = 'color-up';
      } else if (priceUp && !volUp && !mainIn) {
        vpVerdict = '⚠️ 价涨量缩+资金流出 → 虚涨信号，警惕回调风险';
        vpCls = 'color-down';
      } else if (!priceUp && volUp && !mainIn) {
        vpVerdict = '⚠️ 价跌量增+资金流出 → 出货行情，建议减仓';
        vpCls = 'color-down';
      } else if (!priceUp && !volUp && mainIn) {
        vpVerdict = '📊 价跌量缩+资金流入 → 洗盘吸筹迹象，关注企稳信号';
        vpCls = '';
      } else if (priceUp && volUp && !mainIn) {
        vpVerdict = '📊 价涨量增但资金流出 → 可能是游资拉高出货，需谨慎';
        vpCls = 'color-down';
      } else if (priceUp && !volUp && mainIn) {
        vpVerdict = '📊 价涨量缩但资金流入 → 主力控盘拉升，筹码锁定良好';
        vpCls = 'color-up';
      } else if (!priceUp && volUp && mainIn) {
        vpVerdict = '📊 价跌量增但资金流入 → 可能是恐慌中主力吸筹，关注支撑';
        vpCls = '';
      } else {
        vpVerdict = '📊 量价资金信号混合，建议观望为主';
        vpCls = '';
      }
      html += `<p class="${vpCls}">${vpVerdict}</p>`;
      html += `<div class="metric-row"><span class="metric-label">5日涨跌幅</span><span class="metric-val ${priceUp ? 'color-up' : 'color-down'}">${priceChg5 >= 0 ? '+' : ''}${priceChg5.toFixed(2)}%</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">量能比（vs前5日）</span><span class="metric-val">${volRatio.toFixed(2)}（${volUp ? '放量' : '缩量'}）</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">5日主力净流向</span><span class="metric-val ${mainIn ? 'color-up' : 'color-down'}">${Utils.formatAmount(Math.abs(totalMain5))} ${mainIn ? '流入' : '流出'}</span></div>`;
    }

    // ===== v4.4-P24: 筹码集中度趋势 =====
    if (klines && klines.length >= 20) {
      html += '<p><strong>【筹码集中度趋势】</strong></p>';
      // 用5日/10日/20日窗口分别计算筹码分布
      const calcConc = (kl) => {
        if (kl.length < 5) return 99;
        let totalVol = 0, weightedSum = 0;
        const prices = kl.map(k => (k.high + k.low + k.close) / 3);
        const pMin = Math.min(...kl.map(k => k.low));
        const pMax = Math.max(...kl.map(k => k.high));
        if (pMax <= pMin) return 99;
        kl.forEach(k => {
          const typ = (k.open + k.high + k.low + k.close) / 4;
          totalVol += k.volume;
          weightedSum += typ * k.volume;
        });
        if (totalVol === 0) return 99;
        const avgCost = weightedSum / totalVol;
        // 计算加权标准差作为集中度指标
        let variance = 0;
        kl.forEach(k => {
          const typ = (k.open + k.high + k.low + k.close) / 4;
          variance += k.volume * (typ - avgCost) ** 2;
        });
        const stdDev = Math.sqrt(variance / totalVol);
        // 集中度 = 标准差 / 均价 * 100（越小越集中）
        return +(stdDev / avgCost * 100).toFixed(2);
      };
      const conc5 = calcConc(klines.slice(-5));
      const conc10 = calcConc(klines.slice(-10));
      const conc20 = calcConc(klines.slice(-20));
      html += `<div class="metric-row"><span class="metric-label">5日集中度</span><span class="metric-val">${conc5}%</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">10日集中度</span><span class="metric-val">${conc10}%</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">20日集中度</span><span class="metric-val">${conc20}%</span></div>`;
      if (conc5 < conc20 * 0.9) {
        html += '<p>✅ 筹码趋向集中（5日集中度显著低于20日），主力可能在吸筹。</p>';
      } else if (conc5 > conc20 * 1.1) {
        html += '<p>⚠️ 筹码趋向分散（5日集中度高于20日），主力可能在派发。</p>';
      } else {
        html += '<p>筹码集中度变化不大，维持稳定状态。</p>';
      }
    }

    // 数据来源标识
    const src = capitalFlow._source || '主通道';
    const badgeCls = src === '主通道' ? 'ds-badge ds-ok' : 'ds-badge ds-backup';
    html += `<div class="data-source-tag"><span class="${badgeCls}">数据来源：东方财富资金流向·${src}</span>`;
    if (dt && dt.length > 0) html += `<span class="ds-badge ds-ok" style="margin-left:6px">+龙虎榜席位</span>`;
    html += `</div>`;
    return html;
  },

  /** 模块4：日线技术盘面解析（v4.4-P24 大幅增强：KDJ/BOLL/DMI/CCI/WR/ATR + 量能 + 均线全排列 + 筹码 + 综合评分） */
  module4_Technical({ quote, klines, capitalFlow }) {
    let html = '';
    if (!klines || klines.length < 5) {
      html += '<div class="conclusion">📊 K线数据不足，无法进行技术面分析。</div>';
      return html;
    }

    const closes = klines.map(k => k.close);
    const highs = klines.map(k => k.high);
    const lows = klines.map(k => k.low);
    const volumes = klines.map(k => k.volume);
    const current = quote.price;
    const n = closes.length;

    // ===== 计算所有技术指标 =====
    const ma5 = Utils.calcMA(closes, 5);
    const ma10 = Utils.calcMA(closes, 10);
    const ma20 = Utils.calcMA(closes, 20);
    const ma60 = Utils.calcMA(closes, 60);
    const ma120 = Utils.calcMA(closes, 120);
    const ma250 = Utils.calcMA(closes, 250);
    const macd = Utils.calcMACD(closes);
    const rsi6 = Utils.calcRSI(closes, 6);
    const rsi14 = Utils.calcRSI(closes, 14);
    const kdj = Utils.calcKDJ_HLC(closes, highs, lows, 9);
    const boll = Utils.calcBOLL(closes, 20, 2);
    const sr = Utils.calcSupportResistance(klines, current);
    const chip = Utils.calcChipDistribution(klines, current);
    const vwap20 = Utils.calcVWAP(klines, 20);
    const vwap5 = Utils.calcVWAP(klines, 5);

    // 需要足够数据计算的指标
    let dmi = { pdi: 0, mdi: 0, adx: 0 };
    let cci = 0;
    let wr = 50;
    let atr = 0;
    if (n >= 16) {
      dmi = Utils.calcDMI(highs, lows, closes, 14);
      cci = Utils.calcCCI(highs, lows, closes, 14);
      wr = Utils.calcWR(highs, lows, closes, 14);
      atr = Utils.calcATR(highs, lows, closes, 14);
    }

    // ===== 量能分析 =====
    const vol5 = n >= 5 ? volumes.slice(-5).reduce((a, b) => a + b, 0) / 5 : 0;
    const vol20 = n >= 20 ? volumes.slice(-20).reduce((a, b) => a + b, 0) / 20 : vol5;
    const volRatio = vol20 > 0 ? vol5 / vol20 : 1;
    const todayVol = volumes[n - 1] || 0;
    const todayVolVsAvg = vol5 > 0 ? todayVol / vol5 : 1;
    let volTrend = '', volTrendIcon = '';
    if (volRatio > 1.3) { volTrend = '明显放量'; volTrendIcon = '🔊'; }
    else if (volRatio > 1.1) { volTrend = '温和放量'; volTrendIcon = '📢'; }
    else if (volRatio > 0.9) { volTrend = '量能平稳'; volTrendIcon = '📊'; }
    else if (volRatio > 0.7) { volTrend = '温和缩量'; volTrendIcon = '🔇'; }
    else { volTrend = '明显缩量'; volTrendIcon = '🔕'; }

    // 量价配合度
    const priceChg5 = n >= 5 ? (closes[n - 1] - closes[n - 5]) / closes[n - 5] * 100 : 0;
    let volPriceMatch = '';
    if (priceChg5 > 0 && volRatio > 1.05) volPriceMatch = '✅ 价涨量增，上涨有量能支撑';
    else if (priceChg5 > 0 && volRatio <= 0.95) volPriceMatch = '⚠️ 价涨量缩，上涨动能不足';
    else if (priceChg5 < 0 && volRatio > 1.05) volPriceMatch = '⚠️ 价跌量增，抛压较重';
    else if (priceChg5 < 0 && volRatio <= 0.95) volPriceMatch = '📊 价跌量缩，抛压减轻但买盘也弱';
    else volPriceMatch = '📊 量价关系中性';

    // 量能金叉/死叉
    let volCross = '';
    if (n >= 21) {
      const prevVol5 = volumes.slice(-6, -1).reduce((a, b) => a + b, 0) / 5;
      const prevVol20 = volumes.slice(-21, -1).reduce((a, b) => a + b, 0) / 20;
      if (prevVol5 <= prevVol20 && vol5 > vol20) volCross = '量能金叉（5日均量上穿20日均量）';
      else if (prevVol5 >= prevVol20 && vol5 < vol20) volCross = '量能死叉（5日均量下穿20日均量）';
    }

    // ===== 均线系统完整分析 =====
    const maValues = [
      { label: 'MA5', val: ma5 },
      { label: 'MA10', val: ma10 },
      { label: 'MA20', val: ma20 },
      { label: 'MA60', val: ma60 },
      { label: 'MA120', val: ma120 },
      { label: 'MA250', val: ma250 }
    ].filter(m => m.val !== null);

    let maAlignment = '', maAlignScore = 0; // -100到+100
    if (maValues.length >= 3) {
      const vals = maValues.map(m => m.val);
      let bullPairs = 0, totalPairs = 0;
      for (let i = 0; i < vals.length - 1; i++) {
        for (let j = i + 1; j < vals.length; j++) {
          totalPairs++;
          if (vals[i] > vals[j]) bullPairs++;
        }
      }
      maAlignScore = totalPairs > 0 ? (bullPairs / totalPairs * 200 - 100) : 0;
      if (maAlignScore > 60) maAlignment = '完全多头排列';
      else if (maAlignScore > 20) maAlignment = '偏多头排列';
      else if (maAlignScore > -20) maAlignment = '均线交织';
      else if (maAlignScore > -60) maAlignment = '偏空头排列';
      else maAlignment = '完全空头排列';
    }

    // 均线粘合度
    let maConvergence = 0;
    if (maValues.length >= 3) {
      const avgMA = maValues.reduce((s, m) => s + m.val, 0) / maValues.length;
      const deviations = maValues.map(m => Math.abs(m.val - avgMA) / avgMA * 100);
      const avgDev = deviations.reduce((a, b) => a + b, 0) / deviations.length;
      maConvergence = avgDev; // 越小越粘合
    }

    // ===== 趋势与波动率 =====
    const atrPct = current > 0 && atr > 0 ? (atr / current * 100) : 0;
    let volLevel = '';
    if (atrPct > 4) volLevel = '高波动';
    else if (atrPct > 2) volLevel = '中波动';
    else volLevel = '低波动';

    let trendStrength = '';
    if (dmi.adx > 40) trendStrength = '强趋势';
    else if (dmi.adx > 25) trendStrength = '中等趋势';
    else if (dmi.adx > 15) trendStrength = '弱趋势';
    else trendStrength = '震荡无趋势';

    // 20日最大回撤
    let maxDrawdown = 0;
    if (n >= 20) {
      const recent20 = closes.slice(-20);
      let peak = recent20[0];
      for (let i = 1; i < recent20.length; i++) {
        if (recent20[i] > peak) peak = recent20[i];
        const dd = (peak - recent20[i]) / peak * 100;
        if (dd > maxDrawdown) maxDrawdown = dd;
      }
    }

    // ===== 多层支撑阻力 =====
    // 第一支撑 = MA20 或 近期低点 取高者
    // 第二支撑 = MA60 或 20日最低点
    // 第一阻力 = 近期高点
    // 第二阻力 = 布林上轨或60日最高
    const support1 = Math.max(ma20 || 0, sr.support);
    const support2 = ma60 || sr.support * 0.95;
    const resistance1 = sr.resistance;
    const resistance2 = boll.upper > 0 ? Math.max(boll.upper, sr.resistance) : sr.resistance * 1.05;

    // ===== 短期K线逻辑 =====
    const recent5 = klines.slice(-5);
    const upDays = recent5.filter(k => k.close > k.open).length;

    // ===== 综合技术评分（0-100）=====
    let techScore = 50;
    // 均线系统（25分）
    techScore += maAlignScore * 0.15; // -15到+15
    // 价格vs均线（+10）
    if (current > ma5 && ma5 > ma20) techScore += 10;
    else if (current < ma5 && ma5 < ma20) techScore -= 10;
    else techScore += (current > ma20 ? 5 : -5);
    // MACD（15分）
    if (macd.dif > macd.dea) techScore += 8; else techScore -= 8;
    if (macd.macd > 0 && macd.macd > (Utils.calcMACD(closes.slice(0, -1)).macd || 0)) techScore += 7; // MACD柱放大
    else if (macd.macd < 0 && macd.macd < (Utils.calcMACD(closes.slice(0, -1)).macd || 0)) techScore -= 7;
    // KDJ（15分）
    if (kdj.k > kdj.d && kdj.k < 80) techScore += 10; // 金叉且未超买
    else if (kdj.k > 80) techScore -= 5; // 超买
    else if (kdj.k < kdj.d && kdj.k > 20) techScore -= 10; // 死叉且未超卖
    if (kdj.k < 20) techScore += 8; // 超卖反弹机会
    // 量能（15分）
    if (priceChg5 > 0 && volRatio > 1.05) techScore += 15;
    else if (priceChg5 > 0 && volRatio < 0.9) techScore -= 5;
    else if (priceChg5 < 0 && volRatio < 0.9) techScore += 5; // 缩量下跌，抛压减轻
    else if (priceChg5 < 0 && volRatio > 1.2) techScore -= 15;
    // 趋势强度（15分）
    if (dmi.adx > 25 && dmi.pdi > dmi.mdi) techScore += 15;
    else if (dmi.adx > 25 && dmi.pdi < dmi.mdi) techScore -= 15;
    // 位置（15分）- BOLL %B
    if (boll.pctB > 30 && boll.pctB < 70) techScore += 10; // 中轨附近，安全区
    else if (boll.pctB >= 100) techScore -= 10; // 突破上轨，超买
    else if (boll.pctB <= 0) techScore += 5; // 跌破下轨，超卖可能反弹

    techScore = Math.round(Math.max(0, Math.min(100, techScore)));
    let techRating = '', techRatingIcon = '';
    if (techScore >= 75) { techRating = '强势'; techRatingIcon = '🟢'; }
    else if (techScore >= 60) { techRating = '偏强'; techRatingIcon = '🔵'; }
    else if (techScore >= 40) { techRating = '偏弱'; techRatingIcon = '🟡'; }
    else { techRating = '弱势'; techRatingIcon = '🔴'; }

    // ===== 综合结论 =====
    let signal = '';
    if (techScore >= 75) signal = `✅ 技术面强势（${techScore}分），${maAlignment}，短期趋势向好。`;
    else if (techScore >= 60) signal = `📈 技术面偏强（${techScore}分），多数指标看多。`;
    else if (techScore >= 40) signal = `📊 技术面中性（${techScore}分），${maAlignment}，方向不明确。`;
    else signal = `⚠️ 技术面偏弱（${techScore}分），${maAlignment}，建议观望或减仓。`;
    html += `<div class="conclusion">${signal}</div>`;

    // ===== 技术面综合评分 =====
    html += '<p><strong>【📊 技术面综合评分】</strong></p>';
    html += `<div class="metric-row"><span class="metric-label">综合评分</span><span class="metric-val" style="font-size:18px;font-weight:bold">${techRatingIcon} ${techScore}分 · ${techRating}</span></div>`;
    // 评分条
    const scoreColor = techScore >= 75 ? '#22c55e' : techScore >= 60 ? '#3b82f6' : techScore >= 40 ? '#eab308' : '#ef4444';
    html += `<div style="background:rgba(255,255,255,0.1);border-radius:6px;height:8px;margin:6px 0 12px;overflow:hidden"><div style="background:${scoreColor};height:100%;width:${techScore}%;border-radius:6px;transition:width 0.5s"></div></div>`;

    // ===== 均线系统 =====
    html += '<p><strong>【均线系统】</strong></p>';
    html += `<div class="metric-row"><span class="metric-label">排列状态</span><span class="metric-val">${maAlignment}</span></div>`;
    maValues.forEach(m => {
      const diff = current > 0 ? ((current - m.val) / m.val * 100).toFixed(2) : '0';
      const cls = current >= m.val ? 'color-up' : 'color-down';
      html += `<div class="metric-row"><span class="metric-label">${m.label}</span><span class="metric-val ${cls}">${m.val.toFixed(2)}（${diff >= 0 ? '+' : ''}${diff}%）</span></div>`;
    });
    if (maConvergence < 2) {
      html += `<p>⚡ 均线粘合度高（偏离仅${maConvergence.toFixed(1)}%），变盘临近，关注突破方向。</p>`;
    } else if (maConvergence > 8) {
      html += `<p>📊 均线发散度较大（偏离${maConvergence.toFixed(1)}%），趋势较强。</p>`;
    }

    // ===== 关键价位 =====
    html += '<p><strong>【关键价位】</strong></p>';
    html += `<div class="metric-row"><span class="metric-label">第二支撑</span><span class="metric-val key-price">${support2.toFixed(2)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">第一支撑</span><span class="metric-val key-price">${support1.toFixed(2)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">第一阻力</span><span class="metric-val key-price">${resistance1.toFixed(2)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">第二阻力</span><span class="metric-val key-price">${resistance2.toFixed(2)}</span></div>`;

    // ===== 量能深度分析 =====
    html += '<p><strong>【量能分析】</strong></p>';
    html += `<div class="metric-row"><span class="metric-label">量能状态</span><span class="metric-val">${volTrendIcon} ${volTrend}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">5日/20日量比</span><span class="metric-val">${volRatio.toFixed(2)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">今日量/5日均量</span><span class="metric-val">${todayVolVsAvg.toFixed(2)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">量价配合</span><span class="metric-val">${volPriceMatch.split('，')[0]}</span></div>`;
    html += `<p>${volPriceMatch}</p>`;
    if (volCross) html += `<p>📌 ${volCross}</p>`;

    // ===== 短期K线逻辑 =====
    html += '<p><strong>【短期K线逻辑】</strong></p>';
    if (upDays >= 4) {
      html += '<p>近5日出现' + upDays + '根阳线，短期多头动能较强，但需警惕获利回吐压力。</p>';
    } else if (upDays <= 1) {
      html += '<p>近5日出现' + (5 - upDays) + '根阴线，短期空头占优，需关注下方支撑能否守住。</p>';
    } else {
      html += '<p>近5日K线阴阳交替，多空博弈激烈，方向选择临近。</p>';
    }

    // ===== MACD =====
    html += '<p><strong>【MACD指标】</strong></p>';
    html += `<div class="metric-row"><span class="metric-label">DIF</span><span class="metric-val">${macd.dif.toFixed(3)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">DEA</span><span class="metric-val">${macd.dea.toFixed(3)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">MACD柱</span><span class="metric-val ${macd.macd >= 0 ? 'color-up' : 'color-down'}">${macd.macd.toFixed(3)}</span></div>`;
    if (macd.dif > macd.dea) {
      html += '<p>DIF位于DEA上方，MACD金叉状态，短期偏多。</p>';
    } else {
      html += '<p>DIF位于DEA下方，MACD死叉状态，短期偏空。</p>';
    }

    // ===== KDJ =====
    html += '<p><strong>【KDJ指标】</strong></p>';
    html += `<div class="metric-row"><span class="metric-label">K值</span><span class="metric-val">${kdj.k.toFixed(1)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">D值</span><span class="metric-val">${kdj.d.toFixed(1)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">J值</span><span class="metric-val ${kdj.j > 100 || kdj.j < 0 ? 'color-down' : ''}">${kdj.j.toFixed(1)}</span></div>`;
    let kdjState = '';
    if (kdj.k > 80 && kdj.d > 80) kdjState = '⚠️ 超买区域，回调概率增大';
    else if (kdj.k < 20 && kdj.d < 20) kdjState = '📊 超卖区域，存在反弹机会';
    else if (kdj.k > kdj.d && kdj.k < 80) kdjState = '✅ KDJ金叉，短期偏多';
    else if (kdj.k < kdj.d && kdj.k > 20) kdjState = '⚠️ KDJ死叉，短期偏空';
    else kdjState = '📊 KDJ中性区域';
    html += `<p>${kdjState}</p>`;

    // ===== RSI =====
    html += '<p><strong>【RSI指标】</strong></p>';
    html += `<div class="metric-row"><span class="metric-label">RSI(6)</span><span class="metric-val">${rsi6.toFixed(1)}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">RSI(14)</span><span class="metric-val">${rsi14.toFixed(1)}</span></div>`;
    if (rsi14 > 80) html += '<p>⚠️ RSI进入超买区域，短期回调概率较大。</p>';
    else if (rsi14 > 60) html += '<p>RSI处于偏强区域，多头仍占优。</p>';
    else if (rsi14 > 40) html += '<p>RSI处于中性区域，多空均衡。</p>';
    else if (rsi14 > 20) html += '<p>RSI处于偏弱区域，空头占优。</p>';
    else html += '<p>⚠️ RSI进入超卖区域，存在技术性反弹机会。</p>';

    // ===== BOLL布林带 =====
    if (boll.upper > 0) {
      html += '<p><strong>【BOLL布林带】</strong></p>';
      html += `<div class="metric-row"><span class="metric-label">上轨</span><span class="metric-val key-price">${boll.upper}</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">中轨</span><span class="metric-val">${boll.mid}</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">下轨</span><span class="metric-val key-price">${boll.lower}</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">带宽</span><span class="metric-val">${boll.width}%</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">位置%B</span><span class="metric-val">${boll.pctB}%</span></div>`;
      if (boll.pctB > 100) html += '<p>⚠️ 股价突破布林上轨，短期超买，注意回调风险。</p>';
      else if (boll.pctB > 80) html += '<p>股价接近上轨，上涨空间有限，注意压力。</p>';
      else if (boll.pctB < 0) html += '<p>⚠️ 股价跌破布林下轨，短期超卖，关注反弹机会。</p>';
      else if (boll.pctB < 20) html += '<p>股价接近下轨，可能有支撑反弹。</p>';
      else html += '<p>股价在布林带中轨附近运行，波动正常。</p>';
    }

    // ===== DMI =====
    if (n >= 16 && dmi.adx > 0) {
      html += '<p><strong>【DMI趋向指标】</strong></p>';
      html += `<div class="metric-row"><span class="metric-label">+DI</span><span class="metric-val ${dmi.pdi > dmi.mdi ? 'color-up' : 'color-down'}">${dmi.pdi}</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">-DI</span><span class="metric-val ${dmi.mdi > dmi.pdi ? 'color-up' : 'color-down'}">${dmi.mdi}</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">ADX</span><span class="metric-val">${dmi.adx}</span></div>`;
      if (dmi.pdi > dmi.mdi && dmi.adx > 25) html += '<p>✅ +DI > -DI 且ADX>25，上升趋势明确。</p>';
      else if (dmi.pdi < dmi.mdi && dmi.adx > 25) html += '<p>⚠️ -DI > +DI 且ADX>25，下降趋势明确。</p>';
      else html += '<p>ADX<25，市场无明显趋势，处于震荡状态。</p>';
    }

    // ===== CCI =====
    if (n >= 16) {
      html += '<p><strong>【CCI顺势指标】</strong></p>';
      html += `<div class="metric-row"><span class="metric-label">CCI(14)</span><span class="metric-val ${cci > 100 ? 'color-up' : cci < -100 ? 'color-down' : ''}">${cci}</span></div>`;
      if (cci > 200) html += '<p>⚠️ CCI严重超买，短期回调压力大。</p>';
      else if (cci > 100) html += '<p>CCI进入超买区域，上涨动能较强但需警惕。</p>';
      else if (cci < -200) html += '<p>⚠️ CCI严重超卖，存在超跌反弹机会。</p>';
      else if (cci < -100) html += '<p>CCI进入超卖区域，可能迎来反弹。</p>';
      else html += '<p>CCI在正常区间运行。</p>';
    }

    // ===== WR =====
    if (n >= 15) {
      html += '<p><strong>【威廉指标WR】</strong></p>';
      html += `<div class="metric-row"><span class="metric-label">WR(14)</span><span class="metric-val ${wr < 20 ? 'color-up' : wr > 80 ? 'color-down' : ''}">${wr}</span></div>`;
      if (wr < 20) html += '<p>WR进入超买区域，短期注意回调。</p>';
      else if (wr > 80) html += '<p>WR进入超卖区域，关注反弹机会。</p>';
      else html += '<p>WR处于中性区间。</p>';
    }

    // ===== ATR 波动率 =====
    if (atr > 0) {
      html += '<p><strong>【波动率ATR】</strong></p>';
      html += `<div class="metric-row"><span class="metric-label">ATR(14)</span><span class="metric-val">${atr.toFixed(2)}</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">波动率</span><span class="metric-val">${atrPct.toFixed(2)}%（${volLevel}）</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">20日最大回撤</span><span class="metric-val color-down">${maxDrawdown.toFixed(1)}%</span></div>`;
      if (atrPct > 4) html += '<p>⚠️ 波动率较高，短线风险较大，建议控制仓位。</p>';
      else if (atrPct < 1.5) html += '<p>波动率较低，可能酝酿突破行情。</p>';
    }

    // ===== 筹码与成本分析 =====
    if (chip.avgCost > 0) {
      html += '<p><strong>【筹码与成本分析】</strong></p>';
      html += `<div class="metric-row"><span class="metric-label">获利盘比例</span><span class="metric-val ${chip.profitRatio > 70 ? 'color-up' : chip.profitRatio < 30 ? 'color-down' : ''}">${chip.profitRatio}%</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">筹码均价</span><span class="metric-val">${chip.avgCost}</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">VWAP(20日)</span><span class="metric-val">${vwap20}</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">VWAP(5日)</span><span class="metric-val">${vwap5}</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">90%集中度</span><span class="metric-val">${chip.concentration90}%</span></div>`;
      html += `<div class="metric-row"><span class="metric-label">筹码主峰</span><span class="metric-val">${chip.peakPrice}</span></div>`;
      const costPos = chip.avgCostDeviation > 5 ? '远高于成本' : chip.avgCostDeviation > 0 ? '高于成本' : chip.avgCostDeviation > -5 ? '略低于成本' : '远低于成本';
      html += `<div class="metric-row"><span class="metric-label">成本位置</span><span class="metric-val">${costPos}（偏离${chip.avgCostDeviation}%）</span></div>`;
      if (chip.profitRatio > 90) html += '<p>⚠️ 获利盘比例极高，随时可能引发集中抛压。</p>';
      else if (chip.profitRatio < 10) html += '<p>📊 套牢盘比例很高，上方抛压较重，需放量突破。</p>';
      if (chip.concentration90 < 8) html += '<p>✅ 筹码高度集中，主力控盘度较高。</p>';
    }

    // ===== 趋势强度总结 =====
    html += '<p><strong>【趋势与波动总结】</strong></p>';
    html += `<div class="metric-row"><span class="metric-label">趋势强度</span><span class="metric-val">${trendStrength}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">波动水平</span><span class="metric-val">${volLevel}</span></div>`;
    html += `<div class="metric-row"><span class="metric-label">趋势强度ADX</span><span class="metric-val">${dmi.adx || '--'}</span></div>`;

    return html;
  },

  /** 模块5：全维度风险量化排查 */
  module5_Risk({ quote, klines, capitalFlow }) {
    const risks = [];
    let html = '';

    // 1. 业绩暴雷风险
    if (quote.pe < 0) {
      risks.push({ level: 'high', title: '业绩亏损风险', desc: '当前PE为负，公司处于亏损状态，存在ST或退市风险。', transmit: '亏损→可能被ST→股价大幅下跌→投资者本金损失' });
    } else if (quote.pe > 60) {
      risks.push({ level: 'medium', title: '高估值回调风险', desc: `PE高达${quote.pe.toFixed(1)}倍，远超行业平均水平，业绩不达预期将面临戴维斯双杀。`, transmit: '高估值→业绩不达预期→估值+业绩双杀→股价大幅回调' });
    }

    // 2. 行业竞争风险
    const sector = CONFIG.SECTORS[quote.code];
    if (sector && ['消费', '科技', '新能源'].includes(sector.type)) {
      if (quote.marketCap && quote.marketCap < 100) {
        risks.push({ level: 'medium', title: '行业竞争加剧风险', desc: `作为${sector.name}中小企业，面临行业龙头挤压风险。`, transmit: '竞争加剧→市场份额下降→营收增长放缓→利润承压' });
      }
    }

    // 3. 政策变动风险
    if (sector) {
      if (['地产', '教育', '游戏'].includes(sector.type)) {
        risks.push({ level: 'high', title: '政策监管风险', desc: `${sector.name}行业受政策监管影响大，政策变化可能导致行业基本面恶化。`, transmit: '政策收紧→行业规模收缩→企业盈利下滑→股价下跌' });
      }
    }

    // 4. 估值回调风险
    if (quote.pb > 5) {
      risks.push({ level: 'medium', title: '估值偏高回调风险', desc: `PB=${quote.pb.toFixed(1)}倍，显著高于行业均值，一旦市场情绪转冷，估值面临收缩。`, transmit: '高PB→市场风险偏好下降→估值中枢下移→股价下跌' });
    }

    // 5. 资金出逃风险
    if (capitalFlow && capitalFlow.length > 0) {
      const recent3 = capitalFlow.slice(-3);
      const totalOut = recent3.reduce((s, d) => s + d.mainIn, 0);
      if (totalOut < -1e8) {
        risks.push({ level: 'high', title: '主力资金出逃风险', desc: `近3日主力净流出${Utils.formatAmount(Math.abs(totalOut))}，大资金离场信号明确。`, transmit: '主力出货→抛压增大→股价承压→技术破位→散户恐慌抛售' });
      }
    }

    // 6. 技术破位风险
    if (klines && klines.length >= 20) {
      const closes = klines.map(k => k.close);
      const ma20 = Utils.calcMA(closes, 20);
      const ma60 = Utils.calcMA(closes, 60);
      if (ma20 && quote.price < ma20 * 0.95) {
        risks.push({ level: 'medium', title: '技术面破位风险', desc: `股价跌破MA20均线(${ma20.toFixed(2)})超5%，技术形态走坏。`, transmit: '技术破位→止损盘涌出→加速下跌→更低支撑位测试' });
      }
      if (ma60 && quote.price < ma60) {
        risks.push({ level: 'medium', title: '跌破长期均线风险', desc: `股价在MA60(${ma60.toFixed(2)})下方运行，中长期趋势偏弱。`, transmit: '跌破生命线→中期趋势转空→机构减仓→筹码松动' });
      }
    }

    // 渲染
    if (risks.length === 0) {
      html += '<div class="conclusion">✅ 未发现重大风险信号，各维度指标正常。</div>';
      html += '<p>当前未发现明显风险因子，但仍需保持关注市场整体环境变化。</p>';
    } else {
      const highCount = risks.filter(r => r.level === 'high').length;
      if (highCount >= 2) {
        html += '<div class="conclusion">🚨 检测到多个高风险信号，建议降低仓位或离场观望！</div>';
      } else if (highCount >= 1) {
        html += '<div class="conclusion">⚠️ 检测到高风险信号，建议密切关注并做好风控准备。</div>';
      } else {
        html += '<div class="conclusion">📊 存在部分中等风险，需保持警惕。</div>';
      }
      risks.forEach(r => {
        const levelText = r.level === 'high' ? '高风险' : r.level === 'medium' ? '中风险' : '低风险';
        const levelCls = `risk-${r.level}`;
        html += `<div class="risk-item">
          <p><strong>${r.title}</strong> <span class="risk-level ${levelCls}">${levelText}</span></p>
          <p style="color:var(--text-secondary);margin-top:4px">${r.desc}</p>
          <p style="font-size:12px;color:var(--accent-orange);margin-top:4px">传导逻辑：${r.transmit}</p>
        </div>`;
      });
    }
    return { html, risks };
  },

  /** 模块6：持仓优化处置方案（v4.4 P25 精简版：直接给出仓位/时机/止盈止损/周期） */
  module6_Optimization(data) {
    const { quote, klines, scores } = data;
    const totalScore = scores.total;
    const current = quote.price;
    const sr = Utils.calcSupportResistance(klines, current);
    const stopLoss = Math.min(sr.support, current * 0.92);
    const takeProfit = sr.resistance;
    let html = '';

    // 处置建议
    let action = '', actionCls = '', detail = '';
    let positionPct = '', holdPeriod = '';
    if (totalScore >= 80) {
      action = '持有/加仓'; actionCls = 'action-hold';
      detail = '基本面与技术面均表现良好';
      positionPct = '60%-80%'; holdPeriod = '中长线（2周以上）';
    } else if (totalScore >= 65) {
      action = '逢低建仓'; actionCls = 'action-hold';
      detail = '量化评分较高，可分批入场';
      positionPct = '30%-50%'; holdPeriod = '短线波段（3-10个交易日）';
    } else if (totalScore >= 50) {
      action = '观望为主'; actionCls = 'action-reduce';
      detail = '部分指标偏弱，等待明确信号';
      positionPct = '≤20%'; holdPeriod = '短线（1-3日）或不入场';
    } else if (totalScore >= 35) {
      action = '谨慎减仓'; actionCls = 'action-reduce';
      detail = '多项指标偏弱，降低风险敞口';
      positionPct = '≤10%'; holdPeriod = '不建议持有';
    } else {
      action = '回避/止损'; actionCls = 'action-sell';
      detail = '风险因子较多，果断离场';
      positionPct = '0%（空仓）'; holdPeriod = '不适用';
    }

    html += `<div class="conclusion">🎯 处置建议：<span class="action-tag ${actionCls}">${action}</span></div>`;
    html += `<p style="font-size:12px;color:var(--text-secondary);margin:4px 0 10px">${detail}</p>`;

    // 核心操作四要素：简洁表格形式
    html += '<div class="mod6-action-grid">';
    html += `<div class="mod6-action-item">
      <div class="mod6-action-label">📊 仓位建议</div>
      <div class="mod6-action-val">${positionPct}</div>
    </div>`;
    html += `<div class="mod6-action-item">
      <div class="mod6-action-label">🎯 入场时机</div>
      <div class="mod6-action-val">${totalScore >= 65 ? (current <= sr.support * 1.02 ? '当前接近支撑位，可入场' : '等待回踩' + (sr.support * 1.01).toFixed(2) + '-' + (sr.support * 1.05).toFixed(2)) : (totalScore >= 50 ? '等待放量突破信号' : '暂勿入场')}</div>
    </div>`;
    html += `<div class="mod6-action-item">
      <div class="mod6-action-label">🛑 止损位</div>
      <div class="mod6-action-val" style="color:#ff5252">${stopLoss.toFixed(2)}（${((stopLoss/current - 1)*100).toFixed(1)}%）</div>
    </div>`;
    html += `<div class="mod6-action-item">
      <div class="mod6-action-label">✅ 止盈位</div>
      <div class="mod6-action-val" style="color:#00e676">${takeProfit.toFixed(2)}（+${((takeProfit/current - 1)*100).toFixed(1)}%）</div>
    </div>`;
    html += `<div class="mod6-action-item">
      <div class="mod6-action-label">⏱️ 持有周期</div>
      <div class="mod6-action-val">${holdPeriod}</div>
    </div>`;
    html += `<div class="mod6-action-item">
      <div class="mod6-action-label">📈 量化评分</div>
      <div class="mod6-action-val" style="color:${totalScore >= 70 ? '#00e676' : totalScore >= 50 ? '#ffc107' : '#ff5252'}">${totalScore}分</div>
    </div>`;
    html += '</div>';

    return html;
  },

  /** 模块7：仓位管理（止损/支撑/压力已在顶部摘要卡片显示，此处不重复） */
  module7_RiskControl({ quote }) {
    let html = '';
    // 单票仓位上限
    let maxPosition = 20;
    if (quote.marketCap && quote.marketCap > 500) maxPosition = 25;
    if (quote.pe > 40 || quote.pb > 5) maxPosition = Math.min(maxPosition, 15);
    html += `<div class="metric-row">
      <span class="metric-label">单票仓位上限</span>
      <span class="metric-val">${maxPosition}%</span>
    </div>`;
    if (quote.pe > 40 || quote.pb > 5) {
      html += '<p style="font-size:12px;color:var(--text-secondary)">⚠ 高估值个股（PE>40或PB>5），建议仓位降至15%以下。</p>';
    } else {
      html += '<p style="font-size:12px;color:var(--text-secondary)">单只股票建议不超过总资金20%，大盘蓝筹可放宽至25%。</p>';
    }
    // 总仓位管控
    html += `<div class="metric-row">
      <span class="metric-label">建议总仓位</span>
      <span class="metric-val">50%-70%</span>
    </div>`;
    html += '<p style="font-size:12px;color:var(--text-secondary)">保留30%-50%现金应对系统性风险，不追满仓操作。</p>';
    return html;
  },

  /** 模块8：分场景实操操作指引 */
  module8_Operation({ quote, klines }) {
    let html = '';
    const current = quote.price;
    const sr = Utils.calcSupportResistance(klines, current);
    const stopLoss = Math.min(sr.support, current * 0.92);

    // 场景1：空仓待入
    html += '<div class="scenario-block">';
    html += '<div class="scenario-title">📌 场景一：空仓待入（尚未买入）</div>';
    if (current <= sr.support * 1.02) {
      html += '<p>✅ 当前价格接近支撑位，可以考虑试探性建仓。</p>';
      html += `<p>建仓价位：${(current * 0.98).toFixed(2)} - ${current.toFixed(2)}</p>`;
      html += `<p>首次仓位：不超过计划仓位的1/3</p>`;
      html += `<p>止损设置：${stopLoss.toFixed(2)}（跌破立即止损）</p>`;
    } else if (current >= sr.resistance * 0.98) {
      html += '<p>⚠️ 当前价格接近压力位，不建议追高，等待回调至支撑位附近再考虑入场。</p>';
      html += `<p>理想买入区间：${(sr.support * 1.01).toFixed(2)} - ${(sr.support * 1.05).toFixed(2)}</p>`;
    } else {
      html += '<p>📊 当前价格处于中间位置，可小仓位试探，留足资金等待回调加仓或突破追入。</p>';
      html += `<p>首次仓位：不超过计划仓位的1/4</p>`;
    }
    html += '</div>';

    // 场景2：持仓浮盈
    html += '<div class="scenario-block">';
    html += '<div class="scenario-title">📌 场景二：持仓浮盈（已有盈利）</div>';
    html += `<p>✅ 持仓处于盈利状态，建议分批锁定利润。</p>`;
    html += `<p>操作方案：</p>`;
    html += `<p>① 股价到达压力位(${sr.resistance})附近 → 减仓1/3</p>`;
    html += `<p>② 将止损价上移至成本价上方 → 保本止损</p>`;
    html += `<p>③ 剩余仓位继续持有，趋势不破不下车</p>`;
    html += `<p>动态止损：当盈利超过10%时，止损价上移至成本价+5%位置</p>`;
    html += '</div>';

    // 场景3：深度套牢
    html += '<div class="scenario-block">';
    html += '<div class="scenario-title">📌 场景三：深度套牢（亏损超15%）</div>';
    const lossPct = -15; // 假设场景
    if (current > stopLoss) {
      html += `<p>⚠️ 持仓处于亏损状态，需冷静分析，避免情绪化操作。</p>`;
      html += `<p>操作方案：</p>`;
      html += `<p>① 评估持仓逻辑是否改变：如基本面恶化，果断止损</p>`;
      html += `<p>② 如仅因短期波动导致浮亏，可在支撑位(${sr.support})附近小幅补仓摊低成本</p>`;
      html += `<p>③ 补仓量不超过原仓位的1/3，避免越补越多</p>`;
      html += `<p>④ 严格止损线：${stopLoss.toFixed(2)}，跌破必须离场</p>`;
      html += `<p>⚠️ 严禁：在下跌趋势中不断补仓摊低成本，这是散户最大亏损根源。</p>`;
    } else {
      html += `<p>🚨 已跌破止损价(${stopLoss.toFixed(2)})，建议立即止损离场！</p>`;
      html += `<p>不要心存幻想，纪律比盈利更重要。留得青山在，不怕没柴烧。</p>`;
    }
    html += '</div>';
    return html;
  },

  /** 风险汇总清单 */
  riskSummary({ quote, klines, capitalFlow }) {
    const risks = [];
    // 汇总所有潜在下跌风险
    if (quote.pe > 40) risks.push(`高估值风险：PE=${quote.pe.toFixed(1)}，远超合理水平`);
    if (quote.pe < 0) risks.push('业绩亏损风险：公司处于亏损状态');
    if (quote.pb > 5) risks.push(`高PB风险：PB=${quote.pb.toFixed(1)}，资产溢价过高`);
    if (capitalFlow && capitalFlow.length > 0) {
      const r3 = capitalFlow.slice(-3).reduce((s, d) => s + d.mainIn, 0);
      if (r3 < -5e7) risks.push(`资金出逃：近3日主力净流出${Utils.formatAmount(Math.abs(r3))}`);
    }
    if (klines && klines.length >= 20) {
      const closes = klines.map(k => k.close);
      const ma20 = Utils.calcMA(closes, 20);
      if (ma20 && quote.price < ma20) risks.push(`均线压力：股价在MA20(${ma20.toFixed(2)})下方`);
      const rsi = Utils.calcRSI(closes);
      if (rsi > 80) risks.push(`RSI超买：RSI=${rsi.toFixed(0)}，短期回调概率大`);
    }
    const sector = CONFIG.SECTORS[quote.code];
    if (sector && ['地产', '教育'].includes(sector.type)) risks.push(`政策风险：${sector.name}行业监管趋严`);
    if (quote.turnover > 15) risks.push(`换手率过高：${quote.turnover.toFixed(1)}%，筹码松动`);
    if (quote.changePct < -5) risks.push(`短期大跌：跌幅${quote.changePct.toFixed(1)}%，可能继续探底`);

    let html = '';
    if (risks.length === 0) {
      html += '<p style="color:var(--accent-green)">✅ 当前未检测到明显的潜在下跌风险因子。</p>';
      html += '<p style="font-size:12px;color:var(--text-secondary)">但仍需持续关注大盘走势、行业政策变化和公司基本面动态。</p>';
    } else {
      html += `<p style="color:var(--accent-red);font-weight:700">共检测到 ${risks.length} 项潜在下跌风险：</p>`;
      risks.forEach((r, i) => {
        html += `<p style="padding:6px 0;border-bottom:1px dashed var(--border-color)">
          <span style="color:var(--accent-red);font-weight:700">风险${i + 1}：</span>${r}
        </p>`;
      });
    }
    return html;
  }
};

// ============================================================
// 10. Screener - 智能选股引擎
// ============================================================
const Screener = {
  results: [],

  /** 运行选股（全市场覆盖+五维评分+风控+行业分散+动量因子） */
  async run(strategy) {
    const container = document.getElementById('screenerResults');
    const infoEl = document.getElementById('screenerInfo');
    const card = document.getElementById('screenerResultCard');
    
    container.innerHTML = '<div class="loading-pulse"><span class="loading-spinner"></span>正在获取全市场数据并多维筛选...</div>';
    card.style.display = 'block';
    infoEl.textContent = '';

    try {
    await HeavyTaskLock.run('Screener.run', async () => {
    // === 全市场获取：扩大到1500只，覆盖所有类型 ===
    const fetchSize = strategy === 'msci' ? 1500 : 800;
    const marketRanking = await DataAPI.fetchMarketRanking(fetchSize);
    if (!marketRanking || marketRanking.length === 0) {
      container.innerHTML = '<div class="empty-tip" style="text-align:center;padding:20px">全市场数据获取失败<br><span style="font-size:12px;color:var(--text-secondary)">可能是网络问题或数据源暂时不可用</span><br><button onclick="App.runScreener()" style="margin-top:12px;padding:8px 24px;background:var(--accent-cyan);color:#0a0e17;border:none;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer">🔄 重新获取</button></div>';
      return;
    }
    
    const allQuotes = {};
    marketRanking.forEach(item => { allQuotes[item.code] = item; });
    infoEl.textContent = `已从全市场 ${marketRanking.length} 只股票中筛选`;

    // === 第一轮：风控过滤（纯数据，速度快） ===
    const riskFiltered = [];
    const riskStats = { ST: 0, limitUp: 0, limitDown: 0, abnormalTurnover: 0, lowPrice: 0 };
    Object.entries(allQuotes).forEach(([code, q]) => {
      if (q.name && (q.name.includes('ST') || q.name.includes('*ST'))) { riskStats.ST++; return; }
      if (!q.price || q.price <= 0 || q.volume <= 0) return;
      if (q.amount < 3000) return;
      if (q.changePct >= 9.9) { riskStats.limitUp++; return; }
      if (q.changePct <= -9.9) { riskStats.limitDown++; return; }
      if (q.turnover > 25) { riskStats.abnormalTurnover++; return; }
      if (q.price < 2) { riskStats.lowPrice++; return; }
      riskFiltered.push([code, q]);
    });

    // === 第二轮：快速预评分（不用K线，纯行情数据打分） ===
    const preScored = riskFiltered.map(([code, q]) => {
      let preScore = 0;
      const pe = q.pe || 999;
      const pb = q.pb || 999;
      const sector = CONFIG.SECTORS[code] || { name: '未知', type: '服务' };

      // 估值合理性
      if (pe > 0 && pe < 20) preScore += 15;
      else if (pe > 0 && pe < 35) preScore += 8;
      else if (pe >= 60 || pe < 0) preScore -= 10;
      if (pb > 0 && pb < 2) preScore += 10;
      else if (pb >= 5) preScore -= 5;

      // 市值（MSCI策略权重更高）
      if (strategy === 'msci') {
        if (q.marketCap > 2000) preScore += 25;
        else if (q.marketCap > 1000) preScore += 18;
        else if (q.marketCap > 500) preScore += 10;
        else if (q.marketCap > 200) preScore += 3;
      } else {
        if (q.marketCap > 500) preScore += 10;
        else if (q.marketCap > 200) preScore += 5;
      }

      // 换手率适中
      if (q.turnover > 1 && q.turnover < 10) preScore += 5;
      // 涨跌幅适中（不暴涨暴跌）
      if (Math.abs(q.changePct) < 3) preScore += 5;
      if (Math.abs(q.changePct) > 7) preScore -= 5;

      // 行业周期
      const cycle = CONFIG.INDUSTRY_CYCLE[sector.type] || 'mature';
      if (cycle === 'rising') preScore += 10;
      else if (cycle === 'cyclical_up') preScore += 6;
      else if (cycle === 'declining') preScore -= 5;

      return { code, q, preScore, sector, cycle };
    });

    // 按预评分排序，取前80名进入精细评估
    preScored.sort((a, b) => b.preScore - a.preScore);
    const topCandidates = preScored.slice(0, 80);

    // === 第三轮：精细五维评分（需要K线数据，只对top80获取） ===
    infoEl.textContent = `风控过滤后 ${riskFiltered.length} 只 → 精细评估前 ${topCandidates.length} 只（获取K线数据中...）`;
    
    const scoredCandidates = [];
    for (const { code, q, preScore, sector, cycle } of topCandidates) {
      let klines = [];
      try {
        klines = await DataAPI.fetchKline(code);
      } catch(e) { klines = []; }

      const quoteForScore = {
        code, name: q.name, price: q.price, changePct: q.changePct,
        pe: q.pe, pb: q.pb, marketCap: q.marketCap,
        turnover: q.turnover, volume: q.volume, amount: q.amount
      };

      const scores = Utils.fiveDimScore(quoteForScore, klines);

      // 动量因子（5日涨幅趋势）
      let momentumScore = 0;
      if (klines.length >= 5) {
        const recent5 = klines.slice(-5);
        const priceStart = recent5[0].open;
        const priceEnd = recent5[recent5.length - 1].close;
        const momentum5d = priceStart > 0 ? ((priceEnd - priceStart) / priceStart) * 100 : 0;
        if (momentum5d >= 2 && momentum5d <= 8) momentumScore = 8;
        else if (momentum5d > 0 && momentum5d < 2) momentumScore = 4;
        else if (momentum5d > 8 && momentum5d <= 15) momentumScore = 2;
        else if (momentum5d > 15) momentumScore = -5;
        else if (momentum5d >= -3 && momentum5d < 0) momentumScore = 0;
        else momentumScore = -3;
      }

      const totalScore = scores.total + momentumScore;
      const tags = [];
      if (scores.dims.fundamental >= 70) tags.push('📊基本面优');
      if (scores.dims.technical >= 70) tags.push('📈技术面强');
      if (scores.dims.capital >= 70) tags.push('💰资金流入');
      if (scores.dims.valuation >= 70) tags.push('💎估值合理');
      if (cycle === 'rising') tags.push('📈行业上升期');
      else if (cycle === 'cyclical_up') tags.push('🔄周期上行');
      
      // MSCI风格策略标签
      if (strategy === 'msci') {
        if (q.marketCap > 1000) tags.push('🏦大盘蓝筹');
        if (q.pe > 0 && q.pe < 20 && q.pb > 0 && q.pb < 2) tags.push('💎价值洼地');
        if (q.amount > 50000) tags.push('💧流动性佳');
        const capRank = marketRanking.filter(m => m.marketCap > q.marketCap).length + 1;
        if (capRank <= 50) tags.push('🏆MSCI龙头');
      }

      scoredCandidates.push({
        code, name: q.name, price: q.price,
        change: q.changePct,
        pe: q.pe || 999, pb: q.pb || 999,
        marketCap: q.marketCap,
        turnover: q.turnover,
        score: Math.round(totalScore),
        fiveDimScore: scores.total,
        momentum: momentumScore,
        sector: sector.name,
        sectorType: sector.type,
        cycle, tags,
        dims: scores.dims
      });
    }

    // === 第四轮：行业分散度控制 ===
    scoredCandidates.sort((a, b) => b.score - a.score);
    const sectorCount = {};
    const diversified = [];
    const maxPerSector = strategy === 'msci' ? 4 : 3;
    for (const c of scoredCandidates) {
      const sectorKey = c.sector;
      sectorCount[sectorKey] = (sectorCount[sectorKey] || 0) + 1;
      if (sectorCount[sectorKey] <= maxPerSector) {
        diversified.push(c);
      }
      if (diversified.length >= 30) break;
    }

    // 不足15只则放宽
    if (diversified.length < 15) {
      for (const c of scoredCandidates) {
        if (!diversified.find(d => d.code === c.code)) {
          diversified.push(c);
        }
        if (diversified.length >= 20) break;
      }
    }

    this.results = diversified.slice(0, 30);

    // 渲染结果
    const totalFiltered = riskStats.ST + riskStats.limitUp + riskStats.limitDown + riskStats.abnormalTurnover + riskStats.lowPrice;
    infoEl.innerHTML = `全市场 <b>${marketRanking.length}</b> 只 → 风控过滤 <b style="color:#ff6b81">${totalFiltered}</b> 只 → 预评取前80 → 五维精评 → 行业分散 → 精选 <b style="color:#00d4ff">${this.results.length}</b> 只`;
    
    if (this.results.length === 0) {
      container.innerHTML = '<div class="empty-tip">当前无符合条件的股票，市场风险较高</div>';
      return;
    }

    // 风控过滤摘要
    const riskParts = [];
    if (riskStats.ST > 0) riskParts.push('ST(' + riskStats.ST + ')');
    if (riskStats.limitUp > 0) riskParts.push('涨停(' + riskStats.limitUp + ')');
    if (riskStats.limitDown > 0) riskParts.push('跌停(' + riskStats.limitDown + ')');
    if (riskStats.abnormalTurnover > 0) riskParts.push('异常换手(' + riskStats.abnormalTurnover + ')');
    if (riskStats.lowPrice > 0) riskParts.push('低价股(' + riskStats.lowPrice + ')');
    let riskSummaryHtml = '';
    if (riskParts.length > 0) {
      riskSummaryHtml = '<div style="background:rgba(255,71,87,0.1);border-radius:8px;padding:8px 12px;margin-bottom:12px;font-size:11px;color:#ff6b81">' +
        '⚠️ 已自动过滤 ' + totalFiltered + ' 只风险股：' + riskParts.join('、') +
        '</div>';
    }

    container.innerHTML = riskSummaryHtml + this.results.map((s, i) => {
      const tagsHtml = s.tags.slice(0, 3).map(t => '<span class="sc-tag">' + t + '</span>').join('');
      const scoreColor = Utils.scoreColor(s.fiveDimScore);
      const opAdvice = Watchlist.getAdvice(s.fiveDimScore);
      const opBg = s.fiveDimScore >= 70 ? 'rgba(0,200,83,0.15)' : s.fiveDimScore >= 40 ? 'rgba(255,165,0,0.15)' : 'rgba(255,71,87,0.15)';
      const opColor = s.fiveDimScore >= 70 ? '#00c853' : s.fiveDimScore >= 40 ? '#ffa500' : '#ff4757';
      return `
      <div class="screener-item screener-item-v2" onclick="App.analyzeStock('${s.code}')">
        <div class="sc-rank">${i + 1}</div>
        <div class="sc-info">
          <div class="sc-name">${s.name}${IndexMember.tagHtml(s.code)}</div>
          <div class="sc-code">${s.code} · ${s.sector}</div>
          <div class="sc-tags">${tagsHtml}</div>
        </div>
        <div class="sc-metrics">
          <div class="sc-metric">
            <div class="sc-metric-val ${Utils.colorClass(s.change)}">${s.change > 0 ? '+' : ''}${s.change.toFixed(2)}%</div>
            <div class="sc-metric-label">涨跌</div>
          </div>
          <div class="sc-metric">
            <div class="sc-metric-val" style="color:${scoreColor}">${s.fiveDimScore}<span style="font-size:9px;margin-left:2px">${Utils.scoreLevel(s.fiveDimScore)}</span></div>
            <div class="sc-metric-label">量化分</div>
          </div>
          <div class="sc-metric">
            <div class="sc-metric-val" style="color:${opColor};font-size:11px">${opAdvice.icon}${opAdvice.text}</div>
            <div class="sc-metric-label">操作分</div>
          </div>
        </div>
        <div class="sc-score">
          <div class="sc-score-label">综合</div>
          <div class="sc-score-val" style="color:${scoreColor}">${s.score}</div>
          <div class="sc-score-stars">${Utils.scoreLevel(s.fiveDimScore)}</div>
        </div>
      </div>`;
    }).join('');

    }); // end HeavyTaskLock.run
    } catch (err) {
      // v4.4 P32: 外层兜底，防止任何同步/异步异常导致loading卡死
      console.error('[Screener] run异常:', err);
      container.innerHTML = '<div class="empty-tip" style="text-align:center;padding:20px">⚠️ 智能选股运行异常<br><span style="font-size:12px;color:var(--text-secondary)">' +
        (err && err.message ? err.message : '未知错误，请重试') +
        '</span><br><button onclick="App.runScreener()" style="margin-top:12px;padding:8px 24px;background:var(--accent-cyan);color:#0a0e17;border:none;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer">🔄 重新选股</button></div>';
    }
  }
};

// ============================================================
// 11. Watchlist - 自选股管理（增强版：评估信息+排序）
// ============================================================
const Watchlist = {
  STORAGE_KEY: 'zhigu_watchlist',
  GROUP_KEY: 'zhigu_watchlist_groups', // code -> group name 映射
  DEFAULT_GROUPS: ['默认'],              // 默认分组
  // 排序状态
  sortKey: 'score_desc', // 默认按量化评分降序
  // 当前选中的分组筛选（null=全部）
  _activeGroup: null,
  // 缓存评估数据 { code: { score, advice, vwap, quote } }
  _cache: {},
  // v4.2 次日上涨概率评分（内存缓存，按交易日失效）
  _ndCache: null,    // { date: 'YYYY-MM-DD', map: { code: { score, factors, risks } } }
  _ndRunning: false,

  /** 获取自选股列表（v3.9: 读取时自愈规范化历史不规范代码） */
  getList() {
    try {
      const raw = JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || [];
      const seen = new Set();
      const fixed = [];
      let dirty = false;
      for (const c of raw) {
        const n = Utils.normalizeCode(c);
        const out = n || c;
        if (out !== c) { dirty = true; console.log('[Watchlist] 代码规范化:', c, '->', out); }
        if (!seen.has(out)) { seen.add(out); fixed.push(out); }
        else if (out !== c) { dirty = true; }
      }
      // 若有规范化变更：同步迁移分组映射/添加时间等键名并重写存储
      if (dirty) {
        try {
          const map = this.getGroupMap();
          const newMap = {};
          Object.keys(map).forEach(k => {
            const nk = Utils.normalizeCode(k) || k;
            newMap[nk] = map[k];
          });
          this.saveGroupMap(newMap);
          try {
            const meta = JSON.parse(localStorage.getItem('zhigu_watchlist_meta') || '{}');
            if (meta) {
              const newMeta = {};
              Object.keys(meta).forEach(k => {
                const nk = Utils.normalizeCode(k) || k;
                newMeta[nk] = meta[k];
              });
              localStorage.setItem('zhigu_watchlist_meta', JSON.stringify(newMeta));
            }
          } catch (e) {}
          this.save(fixed);
        } catch (e) { console.warn('[Watchlist] 规范化迁移失败:', e); }
      }
      return fixed;
    } catch { return []; }
  },

  /** 保存自选股列表 */
  save(list) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list));
  },

  /** 获取分组映射 { code: groupName } */
  getGroupMap() {
    try {
      return JSON.parse(localStorage.getItem(this.GROUP_KEY)) || {};
    } catch { return {}; }
  },

  /** 保存分组映射 */
  saveGroupMap(map) {
    localStorage.setItem(this.GROUP_KEY, JSON.stringify(map));
  },

  /** 获取股票所在分组 */
  getGroup(code) {
    const map = this.getGroupMap();
    return map[code] || '默认';
  },

  /** 设置股票分组 */
  setGroup(code, group) {
    const map = this.getGroupMap();
    map[code] = group || '默认';
    this.saveGroupMap(map);
  },

  /** 获取所有分组列表（含默认 + 用户创建的） */
  getAllGroups() {
    const map = this.getGroupMap();
    const set = new Set(this.DEFAULT_GROUPS);
    Object.values(map).forEach(g => set.add(g));
    return [...set];
  },

  /** 删除分组（将该分组内所有股票移到"默认"） */
  deleteGroup(groupName) {
    if (this.DEFAULT_GROUPS.includes(groupName)) {
      Utils.toast('默认分组不可删除');
      return false;
    }
    const map = this.getGroupMap();
    Object.keys(map).forEach(k => {
      if (map[k] === groupName) map[k] = '默认';
    });
    this.saveGroupMap(map);
    if (this._activeGroup === groupName) this._activeGroup = null;
    Utils.toast('已删除分组，股票已移至「默认」');
    return true;
  },

  /** 新建分组（空分组：仅记录名称） */
  createGroup(name) {
    if (!name || !name.trim()) return false;
    const map = this.getGroupMap();
    // 已有同名则不创建
    const existing = new Set(this.DEFAULT_GROUPS.concat(Object.values(map)));
    if (existing.has(name.trim())) {
      Utils.toast('分组已存在');
      return false;
    }
    // 写入一个空条目占位（不关联具体股票）—— 通过 getAllGroups 自动发现
    // 这里只需在 map 中给一个不存在的 code 占位？不行，改 getAllGroups 直接扫描 map values
    // 因此我们用一个特殊键 _groups: [...] 存储分组清单
    let meta;
    try { meta = JSON.parse(localStorage.getItem(this.GROUP_KEY + '_meta') || '{}'); } catch { meta = {}; }
    meta.custom = (meta.custom || []).filter(n => n !== name.trim());
    meta.custom.push(name.trim());
    localStorage.setItem(this.GROUP_KEY + '_meta', JSON.stringify(meta));
    return true;
  },

  /** 重写 getAllGroups 合并 _meta.custom */
  getAllGroups() {
    const map = this.getGroupMap();
    let meta;
    try { meta = JSON.parse(localStorage.getItem(this.GROUP_KEY + '_meta') || '{}'); } catch { meta = {}; }
    const custom = (meta.custom || []).filter(n => !this.DEFAULT_GROUPS.includes(n));
    const fromMap = [...new Set(Object.values(map))].filter(n => !this.DEFAULT_GROUPS.includes(n));
    const set = new Set([...this.DEFAULT_GROUPS, ...custom, ...fromMap]);
    return [...set];
  },

  /** 切换当前筛选分组 */
  setActiveGroup(group) {
    this._activeGroup = (group === null || group === '全部') ? null : group;
    this.render();
  },

  /** 弹出分组选择菜单 */
  showGroupPicker(code) {
    const current = this.getGroup(code);
    const groups = this.getAllGroups();
    const mask = document.createElement('div');
    mask.className = 'batch-modal-mask';
    mask.id = 'groupPickerMask';
    mask.innerHTML = `
      <div class="batch-modal-box" style="max-width:360px" onclick="event.stopPropagation()">
        <div class="batch-modal-title">移动到其他分组</div>
        <div class="batch-modal-tip">当前：${current || '默认'}</div>
        <div class="gp-list" id="gpList">
          ${groups.map(g => `
            <div class="gp-item ${g === current ? 'active' : ''}" onclick="Watchlist._doMoveGroup('${code}','${g.replace(/'/g,"\\'")}')">
              <span>${g}</span>${g === current ? '<span style="color:#00d4ff;margin-left:8px">✓</span>' : ''}
            </div>
          `).join('')}
        </div>
        <div style="margin:12px 16px;padding-top:10px;border-top:1px solid var(--border-color)">
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px">新建分组</div>
          <div style="display:flex;gap:6px">
            <input type="text" id="gpNewName" placeholder="输入分组名" maxlength="10" style="flex:1;background:var(--input-bg);border:1px solid var(--border-color);color:var(--text);border-radius:6px;padding:6px 10px;font-size:13px">
            <button class="btn-primary" style="padding:6px 12px;font-size:12px" onclick="Watchlist._createAndMove('${code.replace(/'/g,"\\'")}')">新建并移动</button>
          </div>
        </div>
        <div class="batch-modal-btns">
          <button class="btn cancel" onclick="document.getElementById('groupPickerMask').remove()">取消</button>
        </div>
      </div>
    `;
    document.body.appendChild(mask);
    mask.addEventListener('click', () => mask.remove());
  },

  _doMoveGroup(code, group) {
    this.setGroup(code, group);
    Utils.toast('已移动到「' + group + '」');
    const mask = document.getElementById('groupPickerMask');
    if (mask) mask.remove();
    this.render();
    if (typeof App !== 'undefined' && Navigation.currentPage === 'watchlist') App.renderBookmarks();
  },

  _createAndMove(code) {
    const input = document.getElementById('gpNewName');
    const name = (input && input.value || '').trim();
    if (!name) { Utils.toast('请输入分组名'); return; }
    if (this.createGroup(name)) {
      this.setGroup(code, name);
      Utils.toast('已新建「' + name + '」并移动');
      const mask = document.getElementById('groupPickerMask');
      if (mask) mask.remove();
      this.render();
    }
  },

  /** 添加自选股（可带分组） */
  add(code, group) {
    const list = this.getList();
    if (list.includes(code)) {
      Utils.toast('已在自选股中');
      return false;
    }
    list.push(code);
    this.save(list);
    // 记录添加时间
    this._saveAddedAt(code);
    // 分组
    if (group) this.setGroup(code, group);
    Utils.toast(group ? '已添加到「' + group + '」' : '已添加到自选股');
    App.setDirty(true);
    return true;
  },

  /** 删除自选股 */
  remove(code) {
    let list = this.getList();
    list = list.filter(c => c !== code);
    this.save(list);
    delete this._cache[code];
    // 清理分组映射
    try {
      const map = this.getGroupMap();
      if (map[code]) { delete map[code]; this.saveGroupMap(map); }
    } catch {}
    Utils.toast('已从自选股移除');
    App.setDirty(true);
  },

  /** 检查是否在自选股中 */
  has(code) {
    return this.getList().includes(code);
  },

  /** 快速评估（简化版七维度，用于列表展示） */
  quickScore(quote, klines) {
    return Utils.fiveDimScore(quote, klines);
  },

  /** v4.0 财报预热：后台逐只拉取，拿到财报后若评分变化则静默刷新一次自选列表 */
  _finPreheating: false,
  // v4.4 P6: 点击防抖与重渲染安全门
  _clickDebounce: false,
  _analysisInProgress: false,

  /** v4.2 后台计算自选股次日上涨概率（复用 NextDayPrediction 六维模型，失败静默不阻塞） */
  async _computeNextDayScores(items) {
    if (this._ndRunning) return;
    const today = new Date();
    const todayStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    if (this._ndCache && this._ndCache.date === todayStr) return; // 今日已算
    // 需要计算的A股（跳过港股/无行情）
    const targets = (items || []).filter(it => it && !it.noQuote && !it.code.startsWith('hk'));
    if (targets.length === 0) { this._ndCache = { date: todayStr, map: {} }; return; }
    this._ndRunning = true;
    try {
      const codes = targets.map(it => it.code);
      // v4.3-fix: 拉取500只活跃股（含行业f100+主力f62），覆盖面更广；同时拉大盘/龙虎榜
      const [breadth, dtMap, topStocks, ranking] = await Promise.all([
        DataAPI.fetchMarketBreadth().catch(() => null),
        DataAPI.fetchDragonTigerBatch(3).catch(() => {}),
        DataAPI.fetchTopMarketStocks(500).catch(() => []),
        DataAPI.fetchMarketRanking(500).catch(() => []),
      ]);
      // 大盘情绪
      const upCount = (topStocks || []).filter(x => (x.changePct || 0) > 0).length;
      const upRatio = (topStocks && topStocks.length > 0) ? upCount / topStocks.length : 0.5;
      const mkt = NextDayPrediction._marketAdjust(breadth, upRatio);
      // 板块共振
      const hotInd = NextDayPrediction._hotIndustries(topStocks && topStocks.length >= 30 ? topStocks : []);
      const indMap = {};
      hotInd.forEach(x => { indMap[x.name] = x.score; });
      const dragonMap = dtMap || {};
      // v4.3-fix: 构建行业/资金查找表（topStocks 优先，ranking 兜底）
      const stockInfoMap = {};
      (ranking || []).forEach(s => { if (s && s.code) stockInfoMap[s.code] = s; });
      (topStocks || []).forEach(s => { if (s && s.code) stockInfoMap[s.code] = s; }); // topStocks 覆盖（含更完整字段）

      // 资金流：并发分批
      const cfMap = {};
      const cfCodes = codes.slice();
      const cfBatch = 8;
      for (let i = 0; i < cfCodes.length; i += cfBatch) {
        const chunk = cfCodes.slice(i, i + cfBatch);
        const res = await Promise.all(chunk.map(c => DataAPI.fetchCapitalFlowStock(c, 3).then(r => [c, r]).catch(() => [c, null])));
        res.forEach(([c, r]) => { cfMap[c] = r; });
      }

      const map = {};
      targets.forEach(it => {
        const kl = it._klines || [];
        const info = stockInfoMap[it.code] || {};
        // v4.3-fix: 行业 + 资金流 统一从 stockInfoMap 获取
        const industry = info.industry || '';
        const mainFlow = info.mainFlow || 0;
        // 成交额：info.amount 单位可能是万元(ranking)或元(topStocks)，统一转为元
        const aYuan = info.amount > 0 ? (info.amount > 1e8 ? info.amount : info.amount * 1e4) : (it.amountYuan || 0);
        const mainPct = aYuan > 0 ? mainFlow / aYuan * 100 : 0;
        const rawCode = it.code.replace(/^(sh|sz|bj)/, '');
        const v = NextDayPrediction._v2Score({
          price: it.price, changePct: it.changePct,
          amplitude: info.amplitude || 0,
          turnover: info.turnover || 0,
          mainFlow, mainPct,
          industry,
          _klines: kl,
          _cf: cfMap[it.code] || null,
          _dt: dragonMap[rawCode] || null,
          _indScore: industry ? (indMap[industry] || 0) : 0,
          _sectorPersistent: false,  // v4.4 P3: 自选股页暂不做持续性判断（无快照对比）
          _sectorNewHot: false
        });
        const final = Math.max(0, Math.min(100, v.score + mkt.adjust));
        map[it.code] = {
          score: final, factors: v.factors, risks: v.risks,
          dims: v.dims,
          data: {
            mainFlow: mainFlow,
            mainPct: mainPct,
            industry: industry,
            turnover: info.turnover || 0,
            amplitude: info.amplitude || 0,
            _hasData: !!info.industry,
            dataQuality: v.dataQuality || 'medium',
            qualityReasons: v.qualityReasons || [],
            sectorPersistent: false,
            sectorNewHot: false
          }
        };
      });

      this._ndCache = { date: todayStr, map };
      // 计算完成后：若仍停留在自选股页，静默重渲染（排序/徽标生效）
      // v4.4 P6: 有正在进行的分析请求时不打断点击；用 requestAnimationFrame 平滑重渲染
      if (typeof Navigation !== 'undefined' && Navigation.currentPage === 'watchlist' && !this._analysisInProgress) {
        if (typeof requestAnimationFrame !== 'undefined') {
          requestAnimationFrame(() => Watchlist.render());
        } else {
          Watchlist.render();
        }
      }
    } catch (e) {
      console.warn('[自选股次日概率] 计算失败:', e && e.message);
      this._ndCache = { date: todayStr, map: (this._ndCache && this._ndCache.map) || {} };
    } finally {
      this._ndRunning = false;
    }
  },

  // v4.3: 切换六维概率详情面板的展开/收起
  toggleNdDetail(code) {
    const el = document.getElementById('wl-nd-' + code);
    if (!el) return;
    const isOpen = el.style.display !== 'none';
    // 先关闭所有已展开的详情
    document.querySelectorAll('.wl-nd-detail').forEach(d => { d.style.display = 'none'; });
    // 同时重置所有箭头方向
    document.querySelectorAll('.wl-nd-arrow').forEach(a => { a.textContent = '▸'; });
    if (!isOpen) {
      el.style.display = 'block';
      // 找到对应的箭头并旋转
      const card = el.closest('.watchlist-item-v2');
      if (card) {
        const arrow = card.querySelector('.wl-nd-arrow');
        if (arrow) arrow.textContent = '▾';
      }
      // 滚动到可见
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  },

  async _preheatFinancials(items) {
    if (this._finPreheating) return;
    // 只处理有行情、且A股、且还没有财报缓存的
    const pending = items.filter(it => !it.noQuote && !it.code.startsWith('hk') && !it.code.startsWith('us')
      && !DataAPI._cacheGet('financials_' + it.code, 'financials'));
    if (pending.length === 0) return;
    this._finPreheating = true;
    let changed = 0;
    for (const it of pending) {
      try {
        const fin = await DataAPI.fetchFinancials(it.code);
        if (fin && this._cache[it.code] && this._cache[it.code].quote) {
          const oldScore = this._cache[it.code].score;
          const c = this._cache[it.code];
          const newResult = Utils.fiveDimScore(c.quote, null, fin);
          if (newResult.total !== oldScore) changed++;
        }
      } catch (e) { /* 单只失败不影响其他 */ }
    }
    this._finPreheating = false;
    // 有评分变化且用户仍停留在自选页时，静默重渲染
    if (changed > 0 && Navigation.currentPage === 'watchlist') {
      console.log('[v4.0] 财报预热完成，', changed, '只评分更新，静默刷新');
      this.render();
    }
  },

  /** 根据评分生成建议操作 */
  getAdvice(score) {
    if (score >= 70) return { text: '持有/加仓', icon: '✅', cls: 'advice-buy' };
    if (score >= 55) return { text: '逢低建仓', icon: '📈', cls: 'advice-wait' };
    if (score >= 40) return { text: '观望为主', icon: '📊', cls: 'advice-hold' };
    if (score >= 25) return { text: '减仓观望', icon: '⚠️', cls: 'advice-sell' };
    return { text: '回避/止损', icon: '🚫', cls: 'advice-avoid' };
  },

  /** 计算筹码成本（20日VWAP） */
  calcChipCost(klines) {
    if (!klines || klines.length < 5) return 0;
    const slice = klines.slice(-20);
    let totalAmt = 0, totalVol = 0;
    slice.forEach(k => {
      const price = (k.open + k.high + k.low + k.close) / 4;
      totalAmt += price * k.volume;
      totalVol += k.volume;
    });
    return totalVol > 0 ? +(totalAmt / totalVol).toFixed(2) : 0;
  },

  /** 切换排序方式（支持点击同一按钮切换升降序） */
  setSort(key) {
    // 如果点击的是当前排序字段，切换升降序
    const baseKey = key.replace(/_(asc|desc)$/, '');
    const currentBase = this.sortKey.replace(/_(asc|desc)$/, '');
    if (baseKey === currentBase && this.sortKey.endsWith('_desc')) {
      this.sortKey = baseKey + '_asc';
    } else if (baseKey === currentBase && this.sortKey.endsWith('_asc')) {
      this.sortKey = baseKey + '_desc';
    } else {
      this.sortKey = key;
    }
    // v4.2: 次日概率为后台异步计算，首次切换时分数可能还在计算
    if (this.sortKey.replace(/_(asc|desc)$/, '') === 'nextday') {
      const m = this._ndCache && this._ndCache.map ? this._ndCache.map : {};
      const cnt = Object.keys(m).length;
      const list = this.getList().filter(c => !c.startsWith('hk')).length;
      if (cnt < Math.max(1, list)) {
        if (Utils.toast) Utils.toast(cnt === 0 ? '正在计算次日上涨概率，请稍候（约需1分钟）' : '次日概率计算中（' + cnt + '/' + list + '），完成后自动排序');
      }
    }
    this.render();
  },

  /** 获取股票添加时间 */
  getAddedAt(code) {
    try {
      const meta = JSON.parse(localStorage.getItem('zhigu_watchlist_meta') || '{}');
      return meta[code] || 0;
    } catch { return 0; }
  },

  /** 保存股票添加时间 */
  _saveAddedAt(code) {
    try {
      const meta = JSON.parse(localStorage.getItem('zhigu_watchlist_meta') || '{}');
      if (!meta[code]) {
        meta[code] = Date.now();
        localStorage.setItem('zhigu_watchlist_meta', JSON.stringify(meta));
      }
    } catch {}
  },

  /** 对数据进行排序 */
  applySort(items) {
    const key = this.sortKey;
    const ndMap = (this._ndCache && this._ndCache.map) || {};
    const ndVal = (it) => {
      // v4.2: 次日概率分；港股/无行情/未算出视为null
      if (it.noQuote) return null;
      const v = ndMap[it.code];
      return v ? v.score : null;
    };
    return items.sort((a, b) => {
      // 无行情的排到最后
      if (a.noQuote && !b.noQuote) return 1;
      if (!a.noQuote && b.noQuote) return -1;
      if (key === 'nextday_desc' || key === 'nextday_asc') {
        const va = ndVal(a), vb = ndVal(b);
        if (va == null && vb == null) return 0;
        if (va == null) return 1;   // 未算出/港股排最后
        if (vb == null) return -1;
        return key === 'nextday_desc' ? vb - va : va - vb;
      }
      if (key === 'score_desc') return (b.score || 0) - (a.score || 0);
      if (key === 'score_asc') return (a.score || 0) - (b.score || 0);
      if (key === 'name') return (a.name || '').localeCompare(b.name || '', 'zh-CN');
      if (key === 'cost_desc') return (b.vwap || 0) - (a.vwap || 0);
      if (key === 'cost_asc') return (a.vwap || 0) - (b.vwap || 0);
      if (key === 'price_desc') return (b.price || 0) - (a.price || 0);
      if (key === 'price_asc') return (a.price || 0) - (b.price || 0);
      if (key === 'change_desc') return (b.changePct || 0) - (a.changePct || 0);
      if (key === 'change_asc') return (a.changePct || 0) - (b.changePct || 0);
      if (key === 'added_desc') return (b.addedAt || 0) - (a.addedAt || 0);
      if (key === 'added_asc') return (a.addedAt || 0) - (b.addedAt || 0);
      return 0;
    });
  },

  /** 渲染排序按钮 */
  renderSortBar() {
    const sorts = [
      { key: 'score', label: '🏆量化评分', defaultDir: 'desc' },
      { key: 'nextday', label: '🎯次日概率', defaultDir: 'desc' },
      { key: 'price', label: '💰价格', defaultDir: 'desc' },
      { key: 'change', label: '📊涨跌幅', defaultDir: 'desc' },
      { key: 'cost', label: '🎯成本', defaultDir: 'desc' },
      { key: 'name', label: '🔤名称', defaultDir: 'asc' },
      { key: 'added', label: '🕐时间', defaultDir: 'desc' }
    ];
    return '<div class="wl-sort-bar">' + sorts.map(s => {
      const activeKey = this.sortKey.replace(/_(asc|desc)$/, '');
      const dir = this.sortKey.endsWith('_asc') ? 'asc' : 'desc';
      const isActive = activeKey === s.key;
      let arrow = '';
      if (isActive) arrow = dir === 'desc' ? ' ↓' : ' ↑';
      const cls = isActive ? ' active' : '';
      const clickKey = s.key === 'name' ? 'name' : s.key + '_' + s.defaultDir;
      return '<button class="wl-sort-btn' + cls + '" onclick="Watchlist.setSort(\'' + clickKey + '\')">' + s.label + arrow + '</button>';
    }).join('') + '</div>';
  },

  /** 批量导入：解析粘贴文本，返回 {codes, invalid} */
  batchParse(text) {
    if (!text) return { codes: [], invalid: [] };
    const tokens = text
      .replace(/[（）()]/g, ' ')   // 去掉括号（港股标注等）
      .replace(/(?<![\d.])(\d{4,5})[ \t]*[\.\u00b7]?[ \t]*[Hh][Kk](?![A-Za-z])/g, ' hk$1 ')  // 00981.HK / 09880.hk → hk00981（不跨行、数字前须为边界）
      .split(/[\s,;，；、\n\r\t.。:：]+/)
      .map(t => t.replace(/[\u200b\ufeff]/g, '').trim())
      .filter(Boolean);
    const codes = [];
    const seen = new Set(this.getList());
    const invalid = [];
    let lastNum = '';
    for (const tk of tokens) {
      // 港股 hkXXXXX 形式（含上一步转换的）
      let m = tk.match(/^hk(\d{4,5})$/i);
      if (m) {
        const code = 'hk' + m[1].padStart(5, '0');
        if (!seen.has(code)) { seen.add(code); codes.push(code); }
        lastNum = '';
        continue;
      }
      // 纯4-5位数字：港股代码（A股/ETF均为6位，不冲突）
      if (/^\d{4,5}$/.test(tk)) {
        const code = 'hk' + tk.padStart(5, '0');
        if (!seen.has(code)) { seen.add(code); codes.push(code); }
        lastNum = '';
        continue;
      }
      // A股/ETF：6位数字（可带sh/sz/bj前缀）
      m = tk.match(/^(?:sh|sz|bj)?(\d{6})$/i);
      if (m) {
        const code = Utils.normalizeCode(m[1]);
        if (code && !seen.has(code)) { seen.add(code); codes.push(code); }
        lastNum = '';
        continue;
      }
      // 名称片段里夹带的6位/5位数字（如"湘电股份：600416"冒号被吃后的情况兜底）
      m = tk.match(/(\d{6})/);
      if (m) {
        const code = Utils.normalizeCode(m[1]);
        if (code && !seen.has(code)) { seen.add(code); codes.push(code); }
        lastNum = '';
        continue;
      }
      // 纯中文/英文名称：查内置股票表
      const name = tk.replace(/^[*ＳＴST]+/, '').trim();
      if (name && /[\u4e00-\u9fa5a-zA-Z]/.test(tk)) {
        if (CODE_TO_NAME) {
          // 精确匹配
          let hit = Object.entries(CODE_TO_NAME).find(([n]) => n === tk || n === name || n.replace(/^[*ST]+/, '') === name);
          if (hit && !seen.has(hit[1])) { seen.add(hit[1]); codes.push(hit[1]); lastNum = ''; continue; }
          // 模糊包含匹配（如"每日互动"匹配"每日互动"）
          hit = Object.entries(CODE_TO_NAME).find(([n]) => n.includes(name) || name.includes(n.replace(/^[*ST]+/, '')));
          if (hit && hit[0].length >= 2 && name.length >= 2 && !seen.has(hit[1])) { seen.add(hit[1]); codes.push(hit[1]); lastNum = ''; continue; }
        }
        lastNum = tk;
        continue;
      }
      if (tk && !/^\d+$/.test(tk)) invalid.push(tk);
    }
    return { codes, invalid };
  },

  /** 批量导入入库（带行情校验），返回结果对象 */
  async batchImport(codes) {
    if (!codes || codes.length === 0) return { added: 0, dup: 0, failed: [], failedNames: [] };
    const list = this.getList();
    const existing = new Set(list);
    const fresh = codes.filter(c => !existing.has(c));
    const dupCount = codes.length - fresh.length;
    if (fresh.length === 0) return { added: 0, dup: dupCount, failed: [], failedNames: [] };

    // 行情校验：能拉到行情的才入库（防止无效代码）
    const quotes = await DataAPI.fetchQuotes(fresh);
    const okCodes = [];
    const failed = [];
    for (const c of fresh) {
      const q = quotes[c];
      if (q && (q.price > 0 || (q.name && q.name !== c))) {
        okCodes.push(c);
      } else {
        failed.push(c);
      }
    }
    // 名称映射（行情返回的名字记入 CODE_TO_NAME，方便展示）
    okCodes.forEach(c => {
      const q = quotes[c];
      if (q && q.name) CODE_TO_NAME[c] = q.name;
      this._saveAddedAt(c);
    });
    const merged = list.concat(okCodes);
    this.save(merged);
    App.setDirty(true);
    return {
      added: okCodes.length,
      dup: dupCount,
      failed,
      failedNames: failed.map(c => (quotes[c] && quotes[c].name) || CODE_TO_NAME[c] || c)
    };
  },

  /** 打开批量导入弹窗 */
  showBatchModal() {
    let mask = document.getElementById('batchModalMask');
    if (mask) mask.remove();
    mask = document.createElement('div');
    mask.id = 'batchModalMask';
    mask.className = 'batch-modal-mask';
    mask.innerHTML =
      '<div class="batch-modal-box">' +
        '<div class="batch-modal-title">📥 批量导入自选股</div>' +
        '<div class="batch-modal-tip">粘贴股票清单（支持「名称：代码」、纯代码、00981.HK 港股、ETF等格式，自动去重识别）：</div>' +
        '<textarea id="batchImportText" class="batch-modal-textarea" placeholder="例如：\n湘电股份：600416\n中芯国际（港股）：00981.HK\n科创创业50ETF：159783\n也可以直接粘贴整段文字，代码会自动识别"></textarea>' +
        '<div id="batchImportResult" class="batch-modal-result"></div>' +
        '<div class="batch-modal-btns">' +
          '<button class="batch-modal-btn cancel" onclick="Watchlist.closeBatchModal()">取消</button>' +
          '<button id="batchImportDoBtn" class="batch-modal-btn primary" onclick="Watchlist.doBatchImport()">开始导入</button>' +
        '</div>' +
      '</div>';
    mask.addEventListener('click', (e) => { if (e.target === mask) this.closeBatchModal(); });
    document.body.appendChild(mask);
    setTimeout(() => { const ta = document.getElementById('batchImportText'); if (ta) ta.focus(); }, 100);
  },

  closeBatchModal() {
    const mask = document.getElementById('batchModalMask');
    if (mask) mask.remove();
  },

  /** 执行批量导入（弹窗按钮） */
  async doBatchImport() {
    const ta = document.getElementById('batchImportText');
    const resultEl = document.getElementById('batchImportResult');
    const btn = document.getElementById('batchImportDoBtn');
    if (!ta) return;
    const { codes, invalid } = this.batchParse(ta.value);
    if (codes.length === 0) {
      if (resultEl) resultEl.innerHTML = '<span style="color:#ffa500">未识别到有效股票代码，请检查格式（如 600416 或 00981.HK）</span>';
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = '导入中...'; }
    if (resultEl) resultEl.innerHTML = '<span style="color:#8ab4f8">识别到 ' + codes.length + ' 只，正在校验行情...</span>';
    const res = await this.batchImport(codes);
    if (btn) { btn.disabled = false; btn.textContent = '开始导入'; }
    let html = '<div style="line-height:1.9">';
    html += '<div style="color:#00c853;font-size:15px">✅ 成功导入 ' + res.added + ' 只</div>';
    if (res.dup > 0) html += '<div style="color:#8ab4f8">ℹ️ ' + res.dup + ' 只已在自选股中，自动跳过</div>';
    if (res.failed.length > 0) html += '<div style="color:#ff4757">⚠️ ' + res.failed.length + ' 只校验失败未入库：' + res.failedNames.join('、') + '</div>';
    if (invalid.length > 0) html += '<div style="color:#999;font-size:12px">未识别片段：' + invalid.slice(0, 5).join('、') + (invalid.length > 5 ? ' 等' : '') + '</div>';
    html += '</div>';
    if (resultEl) resultEl.innerHTML = html;
    Utils.toast('批量导入完成：新增' + res.added + '只');
    if (res.added > 0) {
      setTimeout(() => {
        this.closeBatchModal();
        if (Navigation.currentPage === 'watchlist') this.render();
        else App.switchPage('watchlist');
      }, 1200);
    }
  },

  /** URL参数静默导入：?import=sh600416,hk00981,... */
  async importFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('import');
      if (!raw) return;
      const codes = raw.split(',').map(c => Utils.normalizeCode(c.trim())).filter(Boolean);
      if (codes.length === 0) return;
      const res = await this.batchImport(codes);
      if (res.added > 0) {
        Utils.toast('已自动导入 ' + res.added + ' 只自选股');
        if (Navigation.currentPage === 'watchlist') this.render();
      }
      // 清掉URL参数，避免刷新重复导入
      window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
    } catch (e) { console.warn('[importFromUrl]', e); }
  },

  /** 渲染自选股页面 */
  async render() {
    const container = document.getElementById('watchlistContent');
    const list = this.getList();

    if (list.length === 0) {
      container.innerHTML = '<div class="empty-tip">暂无自选股，请在上方搜索添加</div>';
      if (typeof App !== 'undefined') App.renderBookmarks();
      return;
    }

    container.innerHTML = this.renderSortBar() + '<div class="loading-pulse"><span class="loading-spinner"></span>加载行情与评估数据...</div>';

    // 批量获取行情
    const quotes = await DataAPI.fetchQuotes(list);
    
    if (Object.keys(quotes).length === 0) {
      container.innerHTML = this.renderSortBar() + '<div class="empty-tip">行情加载失败，请下拉刷新</div>';
      if (typeof App !== 'undefined') App.renderBookmarks();
      return;
    }

    // 逐只获取K线并计算评估信息
    const items = [];
    const failedCodes = [];
    for (const code of list) {
      const q = quotes[code];
      if (!q) {
        // fallback：无法获取行情时仍显示该股票
        const fallbackName = CODE_TO_NAME[code] || code;
        console.warn('[Watchlist] 行情获取失败:', code);
        failedCodes.push(code);
        const noDataAdvice = { text: '暂无数据', icon: '⚠️', cls: 'advice-hold' };
        const noDims = { fundamental: 0, technical: 0, capital: 0, valuation: 0, sentiment: 0 };
        this._cache[code] = { score: 0, dims: noDims, advice: noDataAdvice, vwap: 0, quote: null };
        items.push({ code, name: fallbackName, price: 0, changePct: 0, score: 0, dims: noDims, advice: noDataAdvice, vwap: 0, noQuote: true, addedAt: this.getAddedAt(code) });
        continue;
      }
      let klines = [];
      try { klines = await DataAPI.fetchKline(code, 120); } catch(e) { // v4.2: 120日供次日概率模型MA60
        console.warn('[Watchlist] K线获取失败:', code, e.message);
      }
      // v4.0: 有已缓存财报时直接用真实财报评分（无缓存先用旧分，后台预热后静默刷新）
      const cachedFin = DataAPI._cacheGet('financials_' + code, 'financials');
      const scoreResult = Utils.fiveDimScore(q, klines, cachedFin);
      const score = scoreResult.total;
      const dims = scoreResult.dims;
      const advice = this.getAdvice(score);
      const vwap = this.calcChipCost(klines);
      this._cache[code] = { score, dims, advice, vwap, quote: q };
      const amountYuan = code.startsWith('hk') ? 0 : (q.amount || 0) * 1e4; // 腾讯A股成交额单位万元→元（v4.2次日概率主力净占比兜底）
      items.push({ code, name: q.name, price: q.price, changePct: q.changePct, score, dims, advice, vwap, addedAt: this.getAddedAt(code), _klines: klines, amountYuan });
    }
    if (failedCodes.length > 0) {
      console.log('[Watchlist] 行情获取失败的股票:', failedCodes.join(', '));
    }

    // 排序
    const sorted = this.applySort(items);

    // ===== 分组标签条 =====
    const groupMap = this.getGroupMap();
    const allGroups = this.getAllGroups();
    const groupCounts = {};
    allGroups.forEach(g => groupCounts[g] = 0);
    sorted.forEach(item => {
      const g = groupMap[item.code] || '默认';
      if (!(g in groupCounts)) groupCounts[g] = 0;
      groupCounts[g]++;
    });
    let groupBarHtml = '<div class="wl-group-bar">';
    groupBarHtml += '<button class="wl-group-btn' + (this._activeGroup === null ? ' active' : '') + '" onclick="Watchlist.setActiveGroup(null)">全部(' + sorted.length + ')</button>';
    allGroups.forEach(g => {
      const isActive = this._activeGroup === g;
      const cnt = groupCounts[g] || 0;
      const deleteBtn = (g !== '默认' && cnt === 0) ? ' <span class="wl-group-del" onclick="event.stopPropagation();Watchlist._delGroupByName(\'' + g.replace(/'/g,'\'') + '\')" title="删除空分组">✕</span>' : '';
      groupBarHtml += '<button class="wl-group-btn' + (isActive ? ' active' : '') + '" onclick="Watchlist.setActiveGroup(\'' + g.replace(/'/g,'\'') + '\')">' + g + '(' + cnt + ')' + deleteBtn + '</button>';
    });
    groupBarHtml += '</div>';

    // 按当前分组筛选
    const visible = this._activeGroup
      ? sorted.filter(it => (groupMap[it.code] || '默认') === this._activeGroup)
      : sorted;

    // 按分组聚合（仅"全部"视图显示分组分隔）
    const showGrouped = this._activeGroup === null && allGroups.length > 1;

    let html = groupBarHtml + this.renderSortBar();
    if (failedCodes.length > 0) {
      html += '<div class="wl-debug-tip">⚠️ ' + failedCodes.length + '只股票行情获取失败</div>';
    }

    const renderItem = (item) => {
      const cls = Utils.colorClass(item.changePct);
      const scoreColor = Utils.scoreColor(item.score);
      const advice = item.advice;
      const vwapStr = item.vwap > 0 ? item.vwap.toFixed(2) : '--';
      // 价格与成本比较
      let costDiff = '';
      if (item.vwap > 0 && item.price > 0) {
        const diff = ((item.price - item.vwap) / item.vwap * 100).toFixed(1);
        const diffCls = diff >= 0 ? 'color-up' : 'color-down';
        costDiff = '<span class="wl-cost-diff ' + diffCls + '">' + (diff >= 0 ? '+' : '') + diff + '%</span>';
      }
      // v4.0: 整卡可点击跳转分析页（操作按钮 stopPropagation 拦截）
      html += '<div class="watchlist-item watchlist-item-v2 clickable" onclick="App.analyzeStock(\'' + item.code + '\')">';
      html += '<div class="wl-left">';
      html += '<div class="wl-name">' + item.name + IndexMember.tagHtml(item.code, { compact: true }) + '</div>';
      // v4.3: 行业标签
      const ndMap0 = (this._ndCache && this._ndCache.map) || {};
      const nd0 = ndMap0[item.code];
      const indName = (nd0 && nd0.data && nd0.data.industry) || '';
      if (indName) {
        html += '<div class="wl-industry-tag">' + indName + '</div>';
      }
      html += '<div class="wl-code">' + item.code + '</div>';
      html += '</div>';
      html += '<div class="wl-middle">';
      // 筹码成本
      html += '<div class="wl-info-block">';
      html += '<span class="wl-info-label">筹码成本</span>';
      html += '<span class="wl-info-val">' + vwapStr + costDiff + '</span>';
      html += '</div>';
      // v4.3: 资金流向
      if (nd0 && nd0.data && nd0.data._hasData && typeof nd0.data.mainFlow === 'number' && !item.code.startsWith('hk')) {
        const mf = nd0.data.mainFlow;
        const mp = nd0.data.mainPct;
        const mfStr = Utils.formatAmount(Math.abs(mf));
        const mfSign = mf >= 0 ? '+' : '-';
        const mfColor = mf >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';
        html += '<div class="wl-info-block">';
        html += '<span class="wl-info-label">主力资金</span>';
        html += '<span class="wl-info-val" style="color:' + mfColor + '">' + mfSign + mfStr + ' <small>' + (mp >= 0 ? '+' : '') + mp.toFixed(1) + '%</small></span>';
        html += '</div>';
      }
      html += '</div>';
      // 末尾：量化评分 + 操作分 + 价格
      const starLevel = Utils.scoreLevel(item.score);
      html += '<div class="wl-right">';
      html += '<div class="wl-price ' + cls + '">' + (item.noQuote ? '--' : item.price.toFixed(2)) + '</div>';
      html += '<div class="wl-change ' + cls + '">';
      html += (item.changePct > 0 ? '+' : '') + item.changePct.toFixed(2) + '%';
      html += '</div>';
      html += '<div class="wl-tail-scores">';
      html += '<div class="wl-quant-score" style="color:' + scoreColor + '"><span class="wl-qs-num">' + item.score + '</span><span class="wl-qs-stars">' + starLevel + '</span></div>';
      // v4.3: 次日上涨概率徽标（可点击展开六维详情）
      if (item.code.startsWith('hk')) {
        html += '<div class="wl-nd-score" style="color:var(--text-muted)" title="次日概率模型暂仅支持沪深A股">🎯 港股不评</div>';
      } else {
        const ndMap = (this._ndCache && this._ndCache.map) || {};
        const nd = ndMap[item.code];
        if (nd && typeof nd.score === 'number') {
          const lv = NextDayPrediction._level(nd.score);
          html += '<div class="wl-nd-score wl-nd-clickable" style="color:' + lv.color + '" onclick="event.stopPropagation();Watchlist.toggleNdDetail(\'' + item.code + '\')" title="点击展开六维详情">🎯' + nd.score + ' ' + lv.label + ' <span class="wl-nd-arrow">▸</span></div>';
        } else {
          html += '<div class="wl-nd-score wl-nd-loading">🎯 计算中…</div>';
        }
      }
      const opBg = item.score >= 70 ? 'rgba(0,200,83,0.2)' : item.score >= 40 ? 'rgba(255,165,0,0.2)' : 'rgba(255,71,87,0.2)';
      const opColor = item.score >= 70 ? '#00c853' : item.score >= 40 ? '#ffa500' : '#ff4757';
      html += '<div class="wl-op-score" style="background:' + opBg + ';color:' + opColor + '">' + advice.icon + item.advice.text + '</div>';
      html += '</div>';
      html += '<button class="wl-move-group" title="移动到分组" onclick="event.stopPropagation();Watchlist.showGroupPicker(\'' + item.code + '\')">📂</button>';
      html += '<button class="wl-delete" onclick="event.stopPropagation();Watchlist.removeAndRefresh(\'' + item.code + '\')">✕</button>';
      html += '</div>';
      // v4.3: 六维概率详情面板（可展开）
      if (!item.code.startsWith('hk')) {
        const ndMap2 = (this._ndCache && this._ndCache.map) || {};
        const nd2 = ndMap2[item.code];
        if (nd2 && typeof nd2.score === 'number') {
          const dims = nd2.dims || {};
          const data = nd2.data || {};
          const dimDefs = [
            { key: 'capital', name: '💰资金流向', max: 20, val: dims.capital || 0 },
            { key: 'volume', name: '📊量价结构', max: 22, val: dims.volume || 0 },
            { key: 'trend', name: '📈趋势形态', max: 20, val: dims.trend || 0 },
            { key: 'momentum', name: '🚀动量指标', max: 18, val: dims.momentum || 0 },
            { key: 'sector', name: '🏷板块热度', max: 14, val: dims.sector || 0 },
            { key: 'dragon', name: '🐉龙虎榜', max: 8, val: dims.dragon || 0 }
          ];
          let detailHtml = '<div class="wl-nd-detail" id="wl-nd-' + item.code + '" style="display:none">';
          detailHtml += '<div class="wl-nd-detail-header">📊 六维概率分析 · ' + (data.industry || '未知行业');
          // v4.4-P2: 数据可信度徽章
          if (data.dataQuality === 'high') {
            detailHtml += ' <span class="wl-nd-quality wl-nd-quality-high" title="' + (data.qualityReasons ? data.qualityReasons.join('、') : '双源验证一致') + '">✓ 数据可信</span>';
          } else if (data.dataQuality === 'low') {
            detailHtml += ' <span class="wl-nd-quality wl-nd-quality-low" title="' + (data.qualityReasons ? data.qualityReasons.join('、') : '数据源存在分歧') + '">⚠ 数据存疑</span>';
          }
          // v4.4-P3: 板块持续性徽章
          if (data.sectorPersistent) {
            detailHtml += ' <span class="wl-nd-quality wl-nd-quality-high" title="所属板块连续2日进入热门TOP5，资金抱团持续性强">🔥 板块持续</span>';
          } else if (data.sectorNewHot) {
            detailHtml += ' <span class="wl-nd-quality" style="background:rgba(255,152,0,0.15);color:#ff9800" title="所属板块今日新登热门榜，题材刚启动，需观察持续性">✨ 新热门板块</span>';
          }
          detailHtml += '</div>';
          detailHtml += '<div class="wl-nd-bars">';
          for (const d of dimDefs) {
            const pct = d.max > 0 ? Math.round(d.val / d.max * 100) : 0;
            const barColor = pct >= 70 ? 'var(--accent-green)' : pct >= 40 ? 'var(--accent-orange)' : 'var(--accent-red)';
            detailHtml += '<div class="wl-nd-bar-row">';
            detailHtml += '<span class="wl-nd-bar-label">' + d.name + '</span>';
            detailHtml += '<div class="wl-nd-bar-track"><div class="wl-nd-bar-fill" style="width:' + pct + '%;background:' + barColor + '"></div></div>';
            detailHtml += '<span class="wl-nd-bar-val">' + d.val + '/' + d.max + '</span>';
            detailHtml += '</div>';
          }
          detailHtml += '</div>';
          // 关键数据
          detailHtml += '<div class="wl-nd-facts">';
          if (typeof data.mainFlow === 'number') {
            const mfSign = data.mainFlow >= 0 ? '+' : '-';
            detailHtml += '<span class="wl-nd-fact">💰 主力净流入 ' + mfSign + Utils.formatAmount(Math.abs(data.mainFlow)) + ' (' + (data.mainPct >= 0 ? '+' : '') + data.mainPct.toFixed(1) + '%)</span>';
          }
          if (data.turnover) detailHtml += '<span class="wl-nd-fact">🔄 换手 ' + data.turnover.toFixed(1) + '%</span>';
          if (data.amplitude) detailHtml += '<span class="wl-nd-fact">📏 振幅 ' + data.amplitude.toFixed(1) + '%</span>';
          detailHtml += '</div>';
          // 因子与风险
          if (nd2.factors && nd2.factors.length > 0) {
            detailHtml += '<div class="wl-nd-section">🔑 <b>上涨因子</b>：' + nd2.factors.join('；') + '</div>';
          }
          if (nd2.risks && nd2.risks.length > 0) {
            detailHtml += '<div class="wl-nd-section wl-nd-risks">⚠️ <b>下跌风险</b>：' + nd2.risks.join('；') + '</div>';
          }
          detailHtml += '</div>';
          html += detailHtml;
        }
      }
    };

    if (visible.length === 0) {
      html += '<div class="empty-tip">该分组下暂无股票</div>';
    } else if (showGrouped) {
      // 分组视图：按组渲染，每组一个小节
      const groups = allGroups.filter(g => g !== '默认');
      groups.unshift('默认'); // 默认分组在最前
      groups.forEach(g => {
        const sub = visible.filter(it => (groupMap[it.code] || '默认') === g);
        if (sub.length === 0) return;
        html += '<div class="wl-group-header">📂 ' + g + '<span class="wl-group-count">' + sub.length + '</span></div>';
        sub.forEach(it => renderItem(it));
      });
    } else {
      visible.forEach(it => renderItem(it));
    }

    container.innerHTML = html || this.renderSortBar() + '<div class="empty-tip">暂无数据</div>';
    App.setDirty(false);

    // v3.91: 行情名回填后刷新书签（书签首次进入时可能只有代码）
    for (const it of items) {
      if (it && it.name && it.code && CODE_TO_NAME[it.code] !== it.name) CODE_TO_NAME[it.code] = it.name;
    }
    // v4.0: 财报预热——后台逐只拉取财报（缓存6h），有新财报且分数变化时静默重渲染
    this._preheatFinancials(items);
    // v4.2: 后台计算自选股次日上涨概率（复用六维模型，完成后自动重渲染/排序生效）
    this._computeNextDayScores(items);
    if (typeof App !== 'undefined' && Navigation.currentPage === 'watchlist') App.renderBookmarks();
  },

  /** 删除空分组（从分组条调用） */
  _delGroupByName(name) {
    this.deleteGroup(name);
    this.render();
  },

  /** 删除并刷新 */
  removeAndRefresh(code) {
    this.remove(code);
    this.render();
    if (typeof App !== 'undefined' && Navigation.currentPage === 'watchlist') App.renderBookmarks();
  },

  /** v4.4 P21: 自选股风险扫描 */
  async startRiskScan() {
    const container = document.getElementById('riskScanResult');
    if (!container) return;
    const list = this.getList();
    if (list.length === 0) {
      Utils.toast('自选股为空，请先添加');
      return;
    }

    const btn = document.getElementById('riskScanBtn');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ 扫描中...'; }
    container.style.display = '';
    container.innerHTML = '<div class="loading-pulse" style="padding:16px;font-size:12px">正在扫描 ' + list.length + ' 只自选股的风险状况...</div>';

    try {
      const quotes = await DataAPI.fetchQuotes(list);
      const results = [];

      for (const code of list) {
        const q = quotes[code];
        if (!q || q.price <= 0) continue;

        let klines = [], capitalFlow = [], financials = null;
        try { klines = await DataAPI.fetchKline(code, 60); } catch(e) {}
        try { capitalFlow = await DataAPI.fetchCapitalFlow(code); } catch(e) {}
        const cachedFin = DataAPI._cacheGet('financials_' + code, 'financials');
        if (cachedFin) financials = cachedFin;

        let sectorFlow = null;
        try { sectorFlow = RiskRadar.getSectorFlowForStock(q); } catch(e) {}

        const result = RiskRadar.calcRiskScore(q, klines, capitalFlow, financials, { sectorFlow });
        results.push({
          code,
          name: q.name || code,
          price: q.price,
          changePct: q.changePct || 0,
          riskScore: result.totalScore,
          riskLevel: result.level,
          riskIcon: result.levelInfo.icon,
          riskLabel: result.levelInfo.label,
          riskColor: result.levelInfo.color,
          topRisks: result.topRisks.slice(0, 2)
        });
      }

      // 按风险从高到低排序（分数越低风险越高）
      results.sort((a, b) => a.riskScore - b.riskScore);

      let html = '<div class="rs-header">⚠️ 风险扫描结果（' + results.length + '只）</div>';
      if (results.length === 0) {
        html += '<div class="empty-tip">无有效数据</div>';
      } else {
        html += '<div class="rs-list">';
        results.forEach(r => {
          const chgCls = Utils.colorClass(r.changePct);
          html += '<div class="rs-item" onclick="App.analyzeStock(\'' + r.code + '\')">';
          html += '<div class="rs-left">';
          html += '<span class="rs-badge" style="background:' + r.riskColor + '20;color:' + r.riskColor + ';border:1px solid ' + r.riskColor + '40">' + r.riskIcon + '</span>';
          html += '<div class="rs-info">';
          html += '<div class="rs-name">' + r.name + IndexMember.tagHtml(r.code) + '</div>';
          html += '<div class="rs-code">' + r.code + '</div>';
          if (r.topRisks.length > 0) {
            html += '<div class="rs-risk-tags">';
            r.topRisks.forEach(tr => {
              html += '<span class="rs-risk-tag">' + tr.name + '</span>';
            });
            html += '</div>';
          }
          html += '</div></div>';
          html += '<div class="rs-right">';
          html += '<div class="rs-score" style="color:' + r.riskColor + '">' + r.riskScore + '</div>';
          html += '<div class="rs-label">' + r.riskLabel + '</div>';
          html += '<div class="' + chgCls + '" style="font-size:11px">' + (r.changePct > 0 ? '+' : '') + r.changePct.toFixed(2) + '%</div>';
          html += '</div>';
          html += '</div>';
        });
        html += '</div>';
      }
      html += '<div class="rs-disclaimer">⚠️ 风险扫描结果仅供参考，不构成投资建议</div>';
      container.innerHTML = html;
    } catch (e) {
      console.error('[风险扫描] 异常:', e);
      container.innerHTML = '<div class="empty-tip">风险扫描失败：' + (e.message || '未知错误') + '</div>';
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '⚠️ 风险扫描'; }
    }
  }
};

// ============================================================
// 11.5 NextDayPrediction - 次日上涨概率TOP10（v4.1 六维模型 v2：盘后扫描+隔日核实）
// ============================================================
/**
 * 【短线上涨原因总结 → 模型方法论】
 * A股个股次日上涨，本质是六类力量的共振，本模型逐一刻画：
 *  1. 资金面（20分）：主力当日大幅净流入 + 近2日资金连续性（一日脉冲易熄火，连续流入是主力建仓）
 *  2. 量价动能（22分）：温和放量（量比1.5-3）+ 收在全天高位（光头阳）+ 阳线实体饱满；
 *     缩量上涨=跟风不足，放巨量滞涨=主力出货，涨停/过热=次日兑现压力
 *  3. 趋势技术（20分）：MA5/10/20/60多头排列、MACD零轴上金叉、KDJ/RSI强势但未超买、
 *     股价运行于布林中上轨之间——趋势中的股票次日延续概率最高
 *  4. 位置与动量（18分）：突破20日平台/新高、回踩均线企稳、近5日小阳爬升；
 *     乖离率过大（短线暴涨远离均线）则均值回归风险
 *  5. 板块共振（12分）：个股所属行业板块今日领涨、同板块多股齐涨——资金抱团板块，
 *     龙头次日溢价；孤股上涨无板块支撑，持续性差
 *  6. 事件催化（8分）：近3日登龙虎榜且机构/知名席位净买入——游资和机构真金白银投票，
 *     是最强的短线信号之一；机构净卖出则反向扣分
 * 另设【大盘情绪】全局加减分（±10）：三大指数均涨+全市场普涨→加分；指数大跌+普跌→扣分并提示系统性风险。
 * 反向排雷（不进候选）：ST/退市、当日下跌、一字板、主力大幅流出、超买暴涨、巨量长上影。
 * 只标注概率等级，不预测涨幅；每只附2+条专属下跌风险。盘后扫描，隔日可核实胜率。
 */
const NextDayPrediction = {
  STORAGE_KEY: 'zhigu_nextday_snapshots',
  MAX_SNAPSHOTS: 30,
  scanning: false,
  marketTag: '',
  _ndBoardMeta: null,   // v5.17: 首页次日榜归属（盘中/定稿/补算）

  // ---------- 存储 ----------
  _loadSnapshots() {
    try { return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || []; }
    catch (e) { return []; }
  },
  _saveSnapshots(list) {
    try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, this.MAX_SNAPSHOTS))); }
    catch (e) { console.warn('快照保存失败（存储空间不足）', e); }
  },
  _todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },

  /** v4.4 P35: 获取最近一个已核实的快照（用于首页胜率标识） */
  getLatestVerified() {
    try {
      const snaps = this._loadSnapshots();
      for (const s of snaps) {
        if (s.verified === true && s.winRate != null) return s;
      }
      return null;
    } catch (e) { return null; }
  },
  /** v4.4 P27 / v5.23: 返回下一个交易日的日期字符串（跳过周末与法定节假日，不再按星期硬算） */
  _nextTradingDayStr(date) {
    let d;
    if (!date) {
      d = new Date();
    } else if (date instanceof Date) {
      d = new Date(date);
    } else {
      const str = String(date);
      d = new Date(str.indexOf('T') >= 0 || str.indexOf(' ') >= 0 ? str : str + 'T00:00:00');
    }
    if (isNaN(d.getTime())) d = new Date();
    return TradingCalendar.ymd(TradingCalendar.nextTradingDay(d));
  },
  _boardTag(code) {
    if (code.startsWith('hk')) return '港股';
    const raw = code.replace(/^(sh|sz|bj)/, '');
    if (code.startsWith('bj') || raw.startsWith('8') || raw.startsWith('4') || raw.startsWith('92')) return '北交所';
    if (raw.startsWith('688')) return '科创板';
    if (raw.startsWith('30')) return '创业板';
    return '主板';
  },

  // ---------- 入口：扫描 ----------
  async scan(silent = false, baseDate, opts) {
    if (this.scanning) return;
    this.scanning = true;
    // v5.17: 事后补算判定——显式 opts.backfill，或「指定了非今日的基准日」（补漏路径）；
    //        silent 只静默 loading 状态文本，不覆盖页面榜单，故另设 noRender 独立开关
    const _scanOpts = opts || {};
    const isBackfill = _scanOpts.backfill === true
      || !!(baseDate && baseDate !== this._todayStr());
    const noRender = isBackfill || _scanOpts.noRender === true;
    const body = document.getElementById('nextDayBody');
    const setStatus = (t) => {
      if (silent) { console.log('[NextDay]', t); return; }
      if (body) body.innerHTML = '<div class="loading-pulse">' + t + '</div>';
    };

    try {
      await HeavyTaskLock.run('NextDayPrediction.scan', async () => {
      setStatus('第1步/5：拉取全市场成交额前200只活跃股...');
      const [stocks, breadth, dtMap] = await Promise.all([
        DataAPI.fetchTopMarketStocks(200),
        DataAPI.fetchMarketBreadth().catch(() => null),
        DataAPI.fetchDragonTigerBatch(3).catch(() => {})
      ]);
      if (!stocks || stocks.length === 0) {
        if (!silent && body) body.innerHTML = '<div class="empty-tip">全市场数据获取失败（网络问题或数据源暂时不可用），请稍后重试。</div>';
        return;
      }
      const dragonMap = dtMap || {};

      // v4.4 P3: 提前加载上一交易日快照（用于量能对比和板块持续性判断）
      const prevSnap = this._loadSnapshots()[0] || null;
      // 大盘情绪
      const upCount = stocks.filter(s => (s.changePct || 0) > 0).length;
      const upRatio = upCount / stocks.length;
      // v4.4 P3: 涨停/跌停家数（赚钱效应）
      const limitUpCount = stocks.filter(s => (s.changePct || 0) >= 9.5).length;
      const limitDownCount = stocks.filter(s => (s.changePct || 0) <= -9.5).length;
      // v4.4 P3: 成交额变化（与前一交易日快照对比）
      const totalAmt = stocks.reduce((sum, s) => sum + (s.amount || 0), 0);
      let amountRatio = null;
      if (prevSnap && prevSnap.totalAmount) {
        amountRatio = totalAmt / prevSnap.totalAmount;
      }
      const mktExtra = { limitUpCount, limitDownCount, amountRatio };
      const mkt = this._marketAdjust(breadth, upRatio, mktExtra);
      this.marketTag = mkt.tag;

      // 极端弱势：提示系统性风险，不出榜
      const idxAvg = breadth ? breadth.avgChange : 0;
      if (breadth && idxAvg <= -1.5 && upRatio < 0.25) {
        if (!silent && body) body.innerHTML = '<div class="empty-tip">📉 今日大盘系统性走弱：三大指数平均' + idxAvg.toFixed(2)
          + '%，活跃股仅' + Math.round(upRatio * 100) + '%上涨。<br><br>覆巢之下无完卵，次日个股上涨概率整体偏低，'
          + '建议空仓观望或等待企稳，本模型今日不出具排名。</div>';
        return;
      }

      // 热门行业统计（板块共振用）v4.4 P15: 三维热度版
      const hotIndustries = this._hotIndustries(stocks, { prevSnap });
      const indMap = {};
      const industryHeatMap = {}; // 行业名 → 完整热度数据
      hotIndustries.forEach(x => {
        indMap[x.name] = x.score;
        industryHeatMap[x.name] = x;
      });
      // v4.4 P3: 板块持续性判断（对比昨日快照热门行业TOP8）
      const persistentSet = new Set();
      const newHotSet = new Set();
      const top5Today = hotIndustries.slice(0, 5).map(x => x.name);
      if (prevSnap && prevSnap.hotIndustries && prevSnap.hotIndustries.length) {
        const top5Prev = prevSnap.hotIndustries.slice(0, 5).map(x => x.name);
        top5Today.forEach(name => {
          if (top5Prev.includes(name)) persistentSet.add(name);
          else newHotSet.add(name);
        });
      } else {
        // 无历史数据时，今日全算新上榜
        top5Today.forEach(name => newHotSet.add(name));
      }

      // v4.4 P15: 获取概念板块用于概念共振叠加
      let conceptSectors = [];
      try {
        conceptSectors = await DataAPI.fetchConceptSectors(30);
      } catch (e) { console.warn('概念板块获取失败', e); conceptSectors = []; }
      // TOP10热门概念
      const topConcepts = conceptSectors.slice(0, 10);
      // 行业→相关热门概念映射
      const industryToConcepts = {};
      hotIndustries.forEach(ind => {
        industryToConcepts[ind.name] = [];
        topConcepts.forEach(concept => {
          if (DataAPI._matchConceptToIndustry(concept.name, ind.name)) {
            industryToConcepts[ind.name].push(concept.name);
          }
        });
      });

      setStatus('第2步/5：资金面与量价初筛（' + stocks.length + '只）...');
      const scored = [];
      for (const s of stocks) {
        const pre = this._preScore(s);
        if (pre === null) continue; // 排除：ST/一字板/停牌/主力大幅流出/当日下跌
        scored.push(Object.assign({}, s, { preScore: pre.score, risks: pre.risks, mainPct: pre.mainPct }));
      }
      scored.sort((a, b) => b.preScore - a.preScore);
      const candidates = scored.slice(0, 80);

      // K线 + 近2日资金流（并行）
      setStatus('第3步/5：逐只计算量价/趋势/动量因子（K线+资金流，共' + candidates.length + '只）...');
      const batchSize = 8;
      for (let i = 0; i < candidates.length; i += batchSize) {
        const batch = candidates.slice(i, i + batchSize);
        await Promise.all(batch.map(async (s) => {
          try {
            const [klines, cf, rtFlow] = await Promise.all([
              DataAPI.fetchKline(s.code, 120),
              DataAPI.fetchCapitalFlowStock(s.code, 3).catch(() => null),
              DataAPI.fetchRealtimeFlow(s.code).catch(() => null)
            ]);
            s.klineOk = klines && klines.length >= 30;
            s._klines = klines || [];
            s._cf = cf;
            s._realtimeFlow = rtFlow;  // v4.4-P2: 腾讯实时资金流（双源验证用）
            s._dt = dragonMap[s.rawCode] || null;
            s._indScore = s.industry ? (indMap[s.industry] || 0) : 0;
            // v4.4 P3: 板块持续性标记
            s._sectorPersistent = s.industry ? persistentSet.has(s.industry) : false;
            s._sectorNewHot = s.industry ? newHotSet.has(s.industry) : false;
            // v4.4 P15: 板块三维热度数据
            s._sectorHeat = s.industry ? (industryHeatMap[s.industry] || null) : null;
            // v4.4 P15: 概念共振匹配（该行业命中的热门概念数）
            s._matchedConcepts = s.industry ? (industryToConcepts[s.industry] || []) : [];
            s._mktBreadth = upRatio; // v4.4 P33: 传递市场上涨比例给评分模型
            const v = this._v2Score(s);
            s.techScore = v.score;
            s.techRisks = v.risks;
            s.factors = v.factors;
            s.marketAdj = mkt.adjust;
            s.finalScore = Math.max(0, Math.min(100, v.score + mkt.adjust));
            s._dataQuality = v.dataQuality || 'medium';
            s._qualityReasons = v.qualityReasons || [];
            s._dims = v.dims || {};
          } catch (e) {
            s.techScore = 0; s.techRisks = []; s.klineOk = false; s.factors = []; s.finalScore = 0;
            s._dataQuality = 'medium'; s._qualityReasons = []; s._dims = {};
          }
        }));
        setStatus('第3步/5：因子计算中 ' + Math.min(i + batchSize, candidates.length) + '/' + candidates.length);
      }

      setStatus('第4步/5：结合大盘情绪（' + mkt.tag + '）综合排名...');
      const scoredList = candidates
        .filter(s => s.klineOk)
        .map(s => {
          const risks = this._mergeRisks(s.risks, s.techRisks, s);
          if (mkt.adjust < 0 && !risks.some(r => r.indexOf('大盘') >= 0)) {
            risks.unshift('大盘情绪偏弱（' + mkt.tag + '），系统性风险下个股难独善其身');
          }
          const item = {
            code: s.code, name: s.name, board: this._boardTag(s.code),
            price: s.price, changePct: s.changePct, turnover: s.turnover,
            mainFlow: s.mainFlow, mainPct: s.mainPct,
            industry: s.industry || '',
            factors: s.factors || [],
            marketAdjust: mkt.adjust,
            baseScore: s.techScore,
            score: s.finalScore,
            level: this._level(s.finalScore),
            risks: risks,
            verified: null, nextChangePct: null,
            sectorPersistent: s._sectorPersistent || false,  // v4.4 P3: 板块连续走强
            sectorNewHot: s._sectorNewHot || false,
            dataQuality: s._dataQuality || 'medium',
            qualityReasons: s._qualityReasons || [],
            dims: s._dims || {}
          };
          // v4.4 P13: 预计算量化筛选属性（用于快速过滤）
          item._quantFilter = this._buildQuantFilter(s);
          return item;
        })
        .filter(x => x.score >= 50)
        .sort((a, b) => b.score - a.score);

      // v4.4 P13: 先用量化筛选取TOP10，再逐级放宽
      let finalList = this._applyQuantFilter(scoredList, 10);
      let threshold = 50;

      // 保底：高分过滤后不足10只时，逐级降低分数门槛
      if (finalList.length < 10) {
        for (const t of [45, 40, 35]) {
          const lower = candidates
            .filter(s => s.klineOk)
            .map(s => {
              const item = {
                code: s.code, name: s.name, board: this._boardTag(s.code),
                price: s.price, changePct: s.changePct, turnover: s.turnover,
                mainFlow: s.mainFlow, mainPct: s.mainPct,
                industry: s.industry || '',
                factors: s.factors || [],
                marketAdjust: mkt.adjust,
                baseScore: s.techScore,
                score: s.finalScore,
                level: this._level(s.finalScore),
                risks: this._mergeRisks(s.risks, s.techRisks, s),
                verified: null, nextChangePct: null,
                sectorPersistent: s._sectorPersistent || false,
                sectorNewHot: s._sectorNewHot || false,
                dataQuality: s._dataQuality || 'medium',
                qualityReasons: s._qualityReasons || [],
                dims: s._dims || {}
              };
              item._quantFilter = this._buildQuantFilter(s);
              return item;
            })
            .filter(x => x.score >= t)
            .sort((a, b) => b.score - a.score);
          const filtered = this._applyQuantFilter(lower, 10);
          if (filtered.length >= 10) { threshold = t; finalList = filtered; break; }
          else if (filtered.length > finalList.length) { threshold = t; finalList = filtered; }
        }
      }

      setStatus('第5步/5：保存快照...');
      if (finalList.length === 0) {
        if (!noRender && body) {
          body.innerHTML = '<div class="empty-tip">今日全市场无符合条件的高概率标的（资金/技术/板块共振个股不足，'
            + mkt.tag + '），这本身是偏弱信号，建议控制仓位观望。</div>';
        }
        return;
      }

      // v4.4 P27: 快照date使用下一个交易日（预测目标日），周五生成的是下周一预测
      const base = baseDate || this._todayStr(); const targetDate = this._nextTradingDayStr(base);
      const snapshot = {
        date: targetDate,
        baseDate: base,  // v4.4 P27: 数据基准日（实际扫描日）
        ts: Date.now(),
        marketTag: mkt.tag,
        marketAdjust: mkt.adjust,
        totalAmount: totalAmt,  // v4.4 P3: 当日成交总额（活跃股口径）
        hotIndustries: hotIndustries.slice(0, 8),  // v4.4 P3: 当日热门行业TOP8
        limitUpCount,  // v4.4 P3: 涨停家数
        limitDownCount,
        stocks: finalList
      };
      // v5.17: 事后补算标记——区分「正常收盘后生成的当日预测」与「事后补算的历史预测」
      if (isBackfill) {
        snapshot.backfilled = true;
        snapshot.backfilledAt = Date.now();
        console.log('[NextDay] v5.17: 事后补算快照 baseDate=' + base + '（胜率不计入整体胜率）');
      }
      const snaps = this._loadSnapshots().filter(x => x.date !== snapshot.date && x.baseDate !== base);
      snaps.unshift(snapshot);
      this._saveSnapshots(snaps);

      // v5.17: 补算路径不重渲染首页次日榜、不改当前展示数据
      if (noRender) {
        console.log('[NextDay] v5.17: 事后补算/静默不渲染模式，不覆盖首页次日榜');
      } else {
        this._renderList(snapshot);
      }
      if (!silent && !noRender) { Utils.toast ? Utils.toast('已保存 ' + targetDate + ' 预测排名，开盘后可核实') : null; }
      }); // end HeavyTaskLock.run
    } catch (e) {
      console.error('NextDayPrediction.scan error:', e);
      if (!silent && body) body.innerHTML = '<div class="empty-tip">扫描失败：' + (e.message || e) + '，请稍后重试。</div>';
    } finally {
      this.scanning = false;
    }
  },

  // ---------- 大盘情绪调整（±10）v4.4 P3增强 ----------
  _marketAdjust(breadth, upRatio, extra) {
    const idxAvg = breadth ? breadth.avgChange : null;
    let adjust = 0;
    let parts = [];
    if (idxAvg !== null) {
      if (idxAvg >= 1) { adjust += 5; parts.push('指数均涨' + idxAvg.toFixed(1) + '%'); }
      else if (idxAvg >= 0.3) { adjust += 3; parts.push('指数小涨' + idxAvg.toFixed(1) + '%'); }
      else if (idxAvg <= -1.5) { adjust -= 6; parts.push('指数均跌' + idxAvg.toFixed(1) + '%'); }
      else if (idxAvg <= -0.5) { adjust -= 3; parts.push('指数走弱' + idxAvg.toFixed(1) + '%'); }
    }
    if (upRatio >= 0.7) { adjust += 4; parts.push('普涨' + Math.round(upRatio * 100) + '%'); }
    else if (upRatio >= 0.55) { adjust += 2; parts.push('多数上涨' + Math.round(upRatio * 100) + '%'); }
    else if (upRatio <= 0.25) { adjust -= 4; parts.push('普跌仅' + Math.round(upRatio * 100) + '%上涨'); }
    else if (upRatio <= 0.4) { adjust -= 2; parts.push('多数下跌' + Math.round(upRatio * 100) + '%上涨'); }
    // v4.4 P3: 涨停家数（赚钱效应）
    const limitUp = extra && extra.limitUpCount;
    if (limitUp != null && idxAvg !== null && idxAvg > 0) {
      if (limitUp >= 80) { adjust += 2; parts.push('涨停' + limitUp + '家'); }
      else if (limitUp <= 20) { adjust -= 1; parts.push('涨停仅' + limitUp + '家'); }
    }
    // v4.4 P3: 成交额变化（量能持续性，仅在指数上涨时加分，下跌时量增反而利空）
    const amountRatio = extra && extra.amountRatio;
    if (amountRatio != null && idxAvg !== null) {
      if (idxAvg > 0 && amountRatio >= 1.15) { adjust += 1; parts.push('放量上涨'); }
      else if (idxAvg < 0 && amountRatio >= 1.15) { adjust -= 1; parts.push('放量下跌'); }
    }
    adjust = Math.max(-10, Math.min(9, adjust));
    const tag = parts.length ? parts.join('，') : '市场中性';
    return { adjust, tag };
  },

  // ---------- 热门行业（板块共振·v4.4 P15 三维热度版） ----------
  _hotIndustries(stocks, opts) {
    opts = opts || {};
    const map = {};
    for (const s of stocks) {
      const ind = s.industry;
      if (!ind) continue;
      if (!map[ind]) map[ind] = { name: ind, count: 0, chgSum: 0, amount: 0, flow: 0, upCount: 0, downCount: 0, turnoverSum: 0 };
      const m = map[ind];
      m.count++;
      m.chgSum += (s.changePct || 0);
      m.amount += (s.amount || 0);
      m.flow += (s.mainFlow || 0);
      if ((s.changePct || 0) > 0) m.upCount++;
      else m.downCount++;
      m.turnoverSum += (s.turnover || 0);
    }
    const prevSnap = opts.prevSnap || null;
    const prevHot = prevSnap && prevSnap.hotIndustries ? prevSnap.hotIndustries : [];
    const prevMap = {};
    prevHot.forEach(p => { prevMap[p.name] = p; });

    const list = Object.values(map)
      .filter(m => m.count >= 3)
      .map(m => {
        const avgChg = m.chgSum / m.count;
        const avgTurnover = m.turnoverSum / m.count;
        // 构造板块对象传入三维评分
        const sectorObj = {
          name: m.name,
          changePct: avgChg,
          mainFlow: m.flow,
          turnoverPct: avgTurnover,
          upCount: m.upCount,
          downCount: m.downCount,
          amount: m.amount
        };
        const prev = prevMap[m.name] || null;
        const heat = DataAPI.calcSectorHeatScore(sectorObj, { prevSector: prev });
        return {
          name: m.name,
          avgChg,
          avgTurnover,
          count: m.count,
          totalFlow: m.flow,
          upCount: m.upCount,
          downCount: m.downCount,
          totalAmount: m.amount,
          // v4.4 P15: 三维热度评分
          heatScore: heat.totalScore,
          fundScore: heat.fundScore,
          sentimentScore: heat.sentimentScore,
          trendScore: heat.trendScore,
          heatDetails: heat.details,
          consecutiveDays: heat.details.consecutiveDays || 1,
          // 保留旧版score字段，向下兼容
          score: heat.totalScore * 0.2 + avgChg * 2 + Math.min(6, m.count * 0.5) + (m.flow > 0 ? 2 : 0)
        };
      })
      .sort((a, b) => b.heatScore - a.heatScore)
      .slice(0, 10);

    return list;
  },

  // ---------- 预筛打分（当日资金面+量价，仅用于初筛排序） ----------
  _preScore(s) {
    const risks = [];
    if (!s.name || s.name.includes('ST') || s.name.includes('退')) return null;
    if (!(s.price > 0)) return null;
    const amp = s.amplitude || 0;
    if (amp < 0.5 && Math.abs(s.changePct) > 9) return null; // 一字板

    let score = 0;
    const amount = s.amount || 0;
    const mainFlow = s.mainFlow || 0;
    const mainPct = amount > 0 ? mainFlow / amount * 100 : 0;

    if (mainPct >= 15) score += 15;
    else if (mainPct >= 10) score += 12;
    else if (mainPct >= 6) score += 9;
    else if (mainPct >= 3) score += 5;
    else if (mainPct >= 0) score += 2;
    if (mainPct < -5) return null; // 主力大幅流出淘汰

    if (mainFlow >= 3e8) score += 10;
    else if (mainFlow >= 1.5e8) score += 8;
    else if (mainFlow >= 7e7) score += 6;
    else if (mainFlow >= 3e7) score += 4;
    else if (mainFlow >= 1e7) score += 2;

    const cp = s.changePct || 0;
    if (cp >= 2 && cp < 6) score += 8;
    else if (cp >= 1 && cp < 2) score += 6;
    else if (cp >= 6 && cp < 9.5) score += 4;
    else if (cp >= 9.5) score += 2;
    else if (cp >= 0 && cp < 1) score += 3;
    else return null;

    const to = s.turnover || 0;
    if (to >= 3 && to < 10) score += 7;
    else if (to >= 10 && to < 18) score += 5;
    else if (to >= 18) score += 3;
    else if (to >= 1.5 && to < 3) score += 5;
    else if (to >= 0.5) score += 2;

    return { score, risks, mainPct };
  },

  // ---------- v2 六维综合打分（满分100 + 大盘±10） ----------
  _v2Score(s) {
    const risks = [];
    const factors = [];
    const kl = s._klines || [];
    if (!kl || kl.length < 30) return { score: 0, risks: ['K线数据不足，技术形态无法确认'], factors };
    const closes = kl.map(k => k.close);
    const highs = kl.map(k => k.high);
    const lows = kl.map(k => k.low);
    const vols = kl.map(k => k.volume);
    const n = closes.length;
    const last = closes[n - 1];
    const kLast = kl[n - 1];
    let score = 0;

    // ===== 维度1：资金面（20分）=====
    let f1 = 0;
    const mainPct = s.mainPct || 0;
    const mainFlow = s.mainFlow || 0;
    if (mainPct >= 15) f1 += 8;
    else if (mainPct >= 10) f1 += 6;
    else if (mainPct >= 6) f1 += 4;
    else if (mainPct >= 3) f1 += 2;
    if (mainFlow >= 3e8) f1 += 5;
    else if (mainFlow >= 1.5e8) f1 += 4;
    else if (mainFlow >= 7e7) f1 += 3;
    else if (mainFlow >= 3e7) f1 += 1;
    // 近3日资金加速度（v4.4 P1增强：趋势比单点更重要）
    const cf = s._cf;
    if (cf && cf.flows && cf.flows.length >= 2) {
      const fl = cf.flows;
      const f0 = fl[fl.length - 1].main; // 今日（最新）
      const f1d = fl.length >= 2 ? fl[fl.length - 2].main : 0; // 昨日
      const f2d = fl.length >= 3 ? fl[fl.length - 3].main : null; // 前日
      if (f0 > 0 && f1d > 0) {
        // 连续2日以上净流入
        if (f2d !== null && f2d > 0 && f0 > f1d && f1d > f2d) {
          f1 += 7; factors.push('主力连续3日加速净流入');
        } else if (f0 >= f1d) {
          f1 += 5; factors.push('主力连续2日净流入且放量');
        } else {
          f1 += 2; risks.push('主力连续流入但今日缩量，资金接力减弱');
        }
      } else if (f0 > 0) {
        f1 += 3; // 仅今日流入
      } else if (f0 < 0 && f1d > 0) {
        f1 += 0; risks.push('前一日主力流入今日转为流出，资金接力存疑');
      } else if (f0 < 0 && f1d < 0) {
        f1 -= 2; risks.push('主力连续2日净流出，短线资金出逃明显');
      } else {
        f1 += 1;
      }
    } else { f1 += 3; } // 数据缺失给中性分
    if (mainPct < 0) risks.push('主力资金今日净流出，占比' + mainPct.toFixed(1) + '%，机构在撤而非在进');
    // ===== v4.4-P2 龙虎榜一致性校验 =====
    const lhbDt = s._dt;
    if (lhbDt && lhbDt.netBuy != null) {
      const lhbNet = lhbDt.netBuy || 0;
      const flowAgree = (lhbNet > 0 && mainFlow > 0) || (lhbNet < 0 && mainFlow < 0);
      const flowContradict = (lhbNet > 0 && mainFlow < -1e7) || (lhbNet < -1e7 && mainFlow > 0);
      if (flowContradict) {
        f1 -= 3;
        if (lhbNet > 0) {
          risks.push('龙虎榜机构净买入但当日主力资金流出，榜内资金可能借榜出货，需警惕');
        } else {
          risks.push('龙虎榜机构净卖出但当日显示资金流入，数据存在矛盾，可信度降低');
        }
      } else if (flowAgree && Math.abs(lhbNet) > 5e7 && Math.abs(mainFlow) > 5e7) {
        f1 += 2;
        factors.push('龙虎榜与资金流向一致，数据可信度高');
      }
    }
    // ===== v4.4-P2 腾讯实时资金流双源验证 =====
    const rtFlow = s._realtimeFlow;
    if (rtFlow && rtFlow.mainNet != null && Math.abs(mainFlow) > 1e7 && Math.abs(rtFlow.mainNet) > 1e7) {
      const sameDir = (mainFlow > 0 && rtFlow.mainNet > 0) || (mainFlow < 0 && rtFlow.mainNet < 0);
      // 计算偏差比例（相对较大值）
      const maxAbs = Math.max(Math.abs(mainFlow), Math.abs(rtFlow.mainNet));
      const diffRatio = Math.abs(Math.abs(mainFlow) - Math.abs(rtFlow.mainNet)) / maxAbs;
      if (sameDir && diffRatio < 0.3) {
        // 同向且偏差<30% → 高可信度
        f1 += 2;
        factors.push('东财/腾讯双源一致，资金数据可信度高');
      } else if (sameDir && diffRatio < 0.6) {
        // 同向但偏差30-60% → 中等可信度
        f1 += 0;
      } else if (!sameDir) {
        // 反向 → 低可信度，降档
        f1 -= 3;
        risks.push('东财与腾讯资金流向数据方向相反（东财' + (mainFlow > 0 ? '流入' : '流出') + '，腾讯' + (rtFlow.mainNet > 0 ? '流入' : '流出') + '），数据存疑需谨慎');
      } else {
        // 同向但偏差大 → 标记
        f1 -= 1;
        risks.push('两源资金数据偏差较大（' + Math.round(diffRatio * 100) + '%），绝对金额仅供参考');
      }
    }
    // ===== v4.4-P8: 资金流向精细化——超大单/大单分层 & 主力结构纯度 =====
    // 东方财富 fetchCapitalFlowStock 返回的 flows 中已有 superBig/big/mid/small 分层
    if (cf && cf.flows && cf.flows.length >= 1) {
      const _fl = cf.flows;
      const today = _fl[_fl.length - 1];
      const superBig = today.superBig || 0;  // 超大单净流入
      const big = today.big || 0;            // 大单净流入
      const mid = today.mid || 0;            // 中单净流入
      const small = today.small || 0;        // 小单净流入
      const totalMain = superBig + big;
      const totalAll = Math.abs(superBig) + Math.abs(big) + Math.abs(mid) + Math.abs(small) || 1;
      
      // 主力结构纯度：超大单在主力净流入中的占比（越大说明机构资金越主导，而非游资大单对倒）
      if (totalMain > 0 && mainFlow > 0) {
        const superBigRatio = superBig / totalMain;
        if (superBigRatio >= 0.6) {
          f1 += 2;
          factors.push('超大单主导流入，机构资金纯度高');
        } else if (superBigRatio >= 0.4) {
          f1 += 1;
        } else if (superBigRatio < 0.2 && totalMain > 0) {
          // 大单主导但超大单少 → 游资/对倒嫌疑
          f1 -= 1;
          risks.push('主力流入以大单为主，超大单占比偏低，需警惕游资对倒');
        }
      }
      // 散户接盘信号：主力流入但小单也大幅流入 → 散户跟风，易回调
      if (mainFlow > 0 && small > 0) {
        const smallPct = small / totalAll * 100;
        if (smallPct > 30) {
          f1 -= 1;
          risks.push('小单资金大幅流入，散户跟风明显，短期回调压力增大');
        }
      }
      // 主力流出但中单承接 → 可能是机构换庄，不是单边出逃
      if (mainFlow < 0 && mid > 0) {
        const midAbsRatio = mid / Math.abs(mainFlow);
        if (midAbsRatio > 0.5) {
          f1 += 1;
        }
      }
      // v4.4-P8: 近3日超大单趋势（超大单是最真实的机构资金信号）
      if (_fl.length >= 3) {
        let superBigPositive = 0;
        let superBigSum = 0;
        for (let fi = _fl.length - 3; fi < _fl.length; fi++) {
          const sb = _fl[fi].superBig || 0;
          if (sb > 0) superBigPositive++;
          superBigSum += sb;
        }
        if (superBigPositive >= 3 && superBigSum > 0) {
          f1 += 1;
          if (!factors.some(f => f.indexOf('超大单') >= 0)) {
            factors.push('超大单连续3日净流入，机构持续建仓');
          }
        } else if (superBigPositive === 0 && superBigSum < 0) {
          f1 -= 1;
          risks.push('超大单连续3日净流出，机构资金持续撤离');
        }
      }
    }
    f1 = Math.max(-2, Math.min(22, f1));  // 维度1基础上限22

    // ===== v4.4-P13: 资金撬动效率因子（+3分上限） =====
    // 资金撬动效率 = 当日主力净流入 / 流通市值
    const quote = s._quote || {};
    let circMktCap = quote.circulatingMarketCap || 0;
    if (!circMktCap && quote.totalMarketCap) circMktCap = quote.totalMarketCap * 0.7;
    // 若无quote数据，用成交额/换手率反推（换手率%）
    if (!circMktCap && s.amount && s.turnover && s.turnover > 0) {
      circMktCap = s.amount / (s.turnover / 100);
    }
    if (mainFlow > 0 && circMktCap > 0) {
      const leverageEff = mainFlow / circMktCap * 100;
      if (leverageEff > 2) {
        f1 += 3;
        factors.push('资金撬动效率极高（' + leverageEff.toFixed(2) + '%），主力控盘度强');
      } else if (leverageEff >= 1) {
        f1 += 2;
        factors.push('资金撬动效率高（' + leverageEff.toFixed(2) + '%）');
      } else if (leverageEff >= 0.5) {
        f1 += 1;
      }
    }

    // ===== v4.4-P13: 高控盘/散户跟风过滤（+2/-2分） =====
    const turnoverRate = s.turnover || 0;
    if (cf && cf.flows && cf.flows.length >= 1) {
      const todayFlow = cf.flows[cf.flows.length - 1];
      const smallFlow = todayFlow.small || 0;
      // 高控盘特征：主力流入比>10% + 换手率<3% + 主力流入>0
      if (mainPct > 10 && turnoverRate > 0 && turnoverRate < 3 && mainFlow > 0) {
        f1 += 2;
        factors.push('高控盘特征：主力大幅流入但换手低，筹码锁定度高');
      }
      // 散户跟风：主力流入但小单净流入极高
      if (mainFlow > 0 && smallFlow > 0 && smallFlow > mainFlow * 0.5) {
        f1 -= 2;
        risks.push('主力流入但散户跟风盘重，警惕主力借散户情绪出货');
      }
    }
    f1 = Math.max(-4, Math.min(27, f1));  // 维度1上限：22+3撬动效率+2高控盘=27
    score += f1;

    // ===== 维度2：量价动能（22分）=====
    let f2 = 0;
    const vol5 = vols.slice(-6, -1).reduce((a, b) => a + b, 0) / 5;
    const volRatio = vol5 > 0 ? vols[n - 1] / vol5 : 1;
    if (volRatio >= 1.5 && volRatio <= 3) { f2 += 6; factors.push('温和放量' + volRatio.toFixed(1) + '倍'); }
    else if (volRatio > 3 && volRatio <= 5) { f2 += 4; risks.push('今日放量' + volRatio.toFixed(1) + '倍偏大，若股价滞涨需防主力出货'); }
    else if (volRatio > 5) { f2 += 2; risks.push('巨量' + volRatio.toFixed(1) + '倍成交，多空分歧剧烈，次日方向不确定'); }
    else if (volRatio >= 0.8 && volRatio < 1.5) f2 += 4;
    else if (volRatio >= 0.5) f2 += 1;
    else risks.push('今日缩量明显（量比' + volRatio.toFixed(2) + '），上涨缺乏跟风资金');
    // 收盘位置
    const dayRange = (kLast.high - kLast.low) || 1;
    const closePos = (last - kLast.low) / dayRange;
    if (closePos >= 0.8) { f2 += 6; factors.push('收在全天高位'); }
    else if (closePos >= 0.5) f2 += 4;
    else if (closePos >= 0.3) { f2 += 2; risks.push('收盘位置偏低（' + Math.round(closePos * 100) + '%分位），尾盘有抛压'); }
    else { risks.push('收盘接近全天最低，长上影/光头阴，次日低开概率大'); }
    // K线实体
    const body = (last - kLast.open) / (kLast.open || 1) * 100;
    const upperShadow = (kLast.high - Math.max(last, kLast.open)) / (kLast.open || 1) * 100;
    if (body >= 3) f2 += 3;
    else if (body >= 1) f2 += 2;
    else if (body >= 0) f2 += 1;
    if (upperShadow >= 4) risks.push('今日上影线' + upperShadow.toFixed(1) + '%，冲高回落显示上方套牢盘抛压重');
    // 涨幅强度（温和上涨最优）
    const cp = s.changePct || 0;
    if (cp >= 2 && cp < 6) f2 += 2;
    else if (cp >= 1 && cp < 2) f2 += 2;
    else if (cp >= 6 && cp < 9.5) { f2 += 1; risks.push('今日涨幅' + cp.toFixed(1) + '%偏大，短线获利盘堆积，次日高开易遭兑现'); }
    else if (cp >= 9.5) { f2 += 0; risks.push('今日涨停，次日溢价不确定性高，炸板或低开风险大'); }
    // 筹码结构（v4.4 P1增强：套牢盘压力决定拉升难度）
    // v4.4-P8增强：新增筹码集中度(90/70)、平均成本偏离度因子
    const chip = Utils.calcChipDistribution(kl, last);
    const trapRatio = chip && chip.profitRatio != null ? (100 - chip.profitRatio) : 50;
    if (trapRatio < 20) { f2 += 4; factors.push('套牢盘仅' + trapRatio + '%，上方压力极轻'); }
    else if (trapRatio < 40) { f2 += 3; factors.push('套牢盘' + trapRatio + '%，拉升阻力较小'); }
    else if (trapRatio < 60) { f2 += 2; }
    else if (trapRatio < 80) { f2 += 0; risks.push('套牢盘' + trapRatio + '%，上方解套抛压较重'); }
    else { f2 -= 2; risks.push('套牢盘高达' + trapRatio + '%，层层解套盘压制上涨空间'); }
    
    // v4.4-P8: 筹码集中度因子（集中度越高=筹码越集中在少数人手里=拉升阻力越小）
    // concentration90值越小越集中（价格区间越窄）
    const conc90 = chip && chip.concentration90 ? chip.concentration90 : 30;
    const conc70 = chip && chip.concentration70 ? chip.concentration70 : 20;
    if (conc90 > 0) {
      if (conc90 <= 15) { f2 += 2; factors.push('筹码高度集中（90%集中度' + conc90 + '%）'); }
      else if (conc90 <= 25) { f2 += 1; }
      else if (conc90 >= 50) { f2 -= 1; risks.push('筹码高度分散（90%集中度' + conc90 + '%），拉升需要大量资金'); }
    }
    // 70%集中度更能反映核心筹码的紧凑程度
    if (conc70 > 0 && conc70 <= 10 && trapRatio < 50) {
      f2 += 1;
      if (!factors.some(f => f.indexOf('筹码') >= 0)) {
        factors.push('核心筹码集中');
      }
    }
    
    // v4.4-P8: 平均成本偏离度因子
    // 偏离度为小正值（0~5%）最优：刚突破成本区，获利盘不多抛压小
    // 偏离度过大（>15%）：获利盘丰厚，抛压大
    // 偏离度为负但不大（-5~0%）：回踩成本区有支撑
    const costDev = chip && chip.avgCostDeviation != null ? chip.avgCostDeviation : 0;
    if (costDev > 0) {
      if (costDev <= 5) {
        f2 += 1;
      } else if (costDev > 15) {
        f2 -= 1;
        risks.push('股价偏离平均筹码成本' + costDev.toFixed(1) + '%，获利盘丰厚抛压大');
      } else if (costDev > 10) {
        risks.push('股价偏离平均成本' + costDev.toFixed(1) + '%，短线获利盘累积');
      }
    } else if (costDev < 0 && costDev >= -5) {
      // 略低于成本区，接近平均成本有支撑
      f2 += 1;
    } else if (costDev < -10) {
      // 深度套牢，上方压力沉重
      f2 -= 1;
    }
    f2 = Math.max(-2, Math.min(24, f2));  // 维度2基础上限24

    // ===== v4.4-P13: 换手率健康度因子（+2/-2分） =====
    const f2Turnover = s.turnover || 0;
    const f2MainFlow = s.mainFlow || 0;
    const f2Chg = s.changePct || 0;
    if (f2Turnover > 0) {
      if (f2Turnover >= 3 && f2Turnover <= 8 && f2MainFlow > 0) {
        f2 += 2;
        factors.push('健康换手放量，资金承接好');
      } else if (f2Turnover >= 1 && f2Turnover < 3) {
        f2 += 1; // 温和换手
      } else if (f2Turnover < 1) {
        f2 -= 1;
        risks.push('换手率过低（' + f2Turnover.toFixed(2) + '%），流动性不足');
      }
      if (f2Turnover > 15 && f2MainFlow < 0) {
        f2 -= 2;
        risks.push('高换手+主力流出，放量出货风险');
      } else if (f2Turnover > 12 && f2Chg > 5) {
        f2 -= 1;
        risks.push('高换手高波动，情绪过热');
      }
    }
    // ===== v4.4-P16: 拥挤度因子（+3/-3分） =====
    // 拥挤度 = 近20日累计成交额 / 流通市值，近似为近20日换手率累加
    let crowd20 = 0;
    let crowdLevel = '';
    const f2Quote = s._quote || {};
    const f2CircMktCap = f2Quote.circulatingMarketCap || (f2Quote.totalMarketCap ? f2Quote.totalMarketCap * 0.7 : 0);
    if (n >= 20 && f2CircMktCap > 0) {
      // 用近20日成交额累加 ÷ 流通市值
      let amt20 = 0;
      for (let ci = n - 20; ci < n; ci++) {
        amt20 += kl[ci].volume * kl[ci].close;
      }
      crowd20 = amt20 / f2CircMktCap;
    } else if (n >= 20 && s.turnover > 0) {
      // 降级：用当日换手率 * 20 日量比近似（粗略估计）
      // 更准确：计算20日成交量之和 / 流通股数 = 换手率累加
      const vol20 = vols.slice(-20).reduce((a, b) => a + b, 0);
      // 流通股 = 今日成交额 / (收盘价 * 今日换手率%)
      const todayAmt = vols[n - 1] * last;
      const circShares = s.turnover > 0 ? todayAmt / (last * s.turnover / 100) : 0;
      if (circShares > 0) crowd20 = vol20 / circShares;
    }
    if (crowd20 > 0) {
      const chgPct = s.changePct || 0;
      if (crowd20 < 0.3 && chgPct > 0) {
        f2 += 3;
        factors.push('低拥挤度（' + crowd20.toFixed(2) + '），筹码未过热，上行空间充足');
        crowdLevel = '低';
      } else if (crowd20 < 0.5) {
        f2 += 2;
        crowdLevel = '较低';
      } else if (crowd20 < 0.8) {
        f2 += 1;
        crowdLevel = '中';
      } else if (crowd20 < 1.2) {
        crowdLevel = '偏高';
      } else if (crowd20 < 1.8) {
        f2 -= 1;
        risks.push('拥挤度偏高（' + crowd20.toFixed(2) + '），筹码交换频繁，需警惕多杀多');
        crowdLevel = '高';
      } else {
        f2 -= 3;
        risks.push('严重拥挤（' + crowd20.toFixed(2) + '），高位换手率极高，短期回调风险大');
        crowdLevel = '严重';
      }
      s._crowd20 = crowd20;
      s._crowdLevel = crowdLevel;
    }

    // ===== v4.4-P16: 量能突破因子（+3/-1分） =====
    // 当日成交额 > 5日均额 × 1.2 倍 = 放量突破
    let amtRatio = 1;
    if (n >= 6) {
      const todayAmt = vols[n - 1] * last;
      let sumAmt5 = 0;
      for (let ai = n - 6; ai < n - 1; ai++) {
        sumAmt5 += vols[ai] * closes[ai];
      }
      const avgAmt5 = sumAmt5 / 5;
      if (avgAmt5 > 0) amtRatio = todayAmt / avgAmt5;
    }
    const isYang = kLast.close >= kLast.open;
    const f3Ma20_v2 = Utils.calcMASeries(closes, 20);
    const f3v20 = f3Ma20_v2[n - 1];
    const aboveMa20 = f3v20 && last > f3v20;
    if (amtRatio >= 1.2) {
      if (isYang && aboveMa20) {
        f2 += 3;
        factors.push('放量突破（量比' + amtRatio.toFixed(2) + '倍），右侧资金进场信号明确');
      } else if (isYang) {
        f2 += 2;
      }
      // 放量+收阴 不加分（0分）
    } else if (amtRatio < 0.8 && isYang) {
      f2 -= 1;
      risks.push('缩量上涨（量比' + amtRatio.toFixed(2) + '倍），量价背离，持续性存疑');
    }
    s._amtRatio5 = amtRatio;
    s._aboveMa20_v2 = aboveMa20;

    f2 = Math.max(-8, Math.min(32, f2));  // v4.4-P16: 维度2上限26+拥挤度3+量能3=32
    score += f2;

    // ===== 维度3：趋势技术（20分）=====
    let f3 = 0;
    const ma5 = Utils.calcMASeries(closes, 5);
    const ma6 = Utils.calcMASeries(closes, 6);
    const ma10 = Utils.calcMASeries(closes, 10);
    const ma20 = Utils.calcMASeries(closes, 20);
    const ma60 = Utils.calcMASeries(closes, 60);
    const v5 = ma5[n - 1], v6 = ma6[n - 1], v10 = ma10[n - 1], v20 = ma20[n - 1], v60 = ma60[n - 1];
    if (v5 && v10 && v20) {
      if (v5 > v10 && v10 > v20 && last > v5) { f3 += 6; factors.push('均线多头排列'); }
      else if (v5 > v10 && last > v5) f3 += 4;
      else if (last > v20) f3 += 2;
      else if (last < v20) risks.push('股价收在20日均线下方，中期趋势偏弱');
      if (v60 && v20 > v60) f3 += 3;
      else if (v60 && v20 < v60) risks.push('20日线在60日线下方，中期趋势仍受压制');
      else f3 += 1;
    }
    const macd = Utils.calcMACDSeries(closes);
    const dif = macd.dif[n - 1], dea = macd.dea[n - 1];
    const difPrev = macd.dif[n - 2], deaPrev = macd.dea[n - 2];
    if (dif != null && dea != null) {
      if (dif > dea && dif > 0) f3 += 4;
      else if (dif > dea) f3 += 2;
      if (difPrev != null && deaPrev != null && difPrev <= deaPrev && dif > dea) { f3 += 3; factors.push('MACD金叉'); }
      if (macd.macd[n - 1] < 0 && dif < 0) risks.push('MACD处于零轴下方绿柱区，空头动能未释放完');
    }
    const kdj = Utils.calcKDJSeries(closes, highs, lows);
    const k = kdj.k[n - 1], j = kdj.j[n - 1];
    if (k != null) {
      if (k > kdj.d[n - 1] && k < 80) f3 += 2;
      else if (k > kdj.d[n - 1]) f3 += 1;
      if (j > 100) risks.push('KDJ的J值' + j.toFixed(0) + '超买，短线技术性回调概率上升');
      else if (k < 30) f3 += 1;
    }
    const rsi6 = Utils.calcRSISeries(closes, 6)[n - 1];
    const rsi14 = Utils.calcRSISeries(closes, 14)[n - 1];
    if (rsi6 != null) {
      if (rsi6 >= 50 && rsi6 < 80) f3 += 1;
      if (rsi6 >= 85) risks.push('6日RSI达' + rsi6.toFixed(0) + '进入超买区，追高风险大');
      else if (rsi14 != null && rsi14 >= 45 && rsi14 < 70) f3 += 1;
    }
    // ===== v4.4-P8: BOLL带位置因子 =====
    // 研究表明：股价在布林带中轨上方但未突破上轨时，次日延续性较好
    // 突破上轨则短期超买，回调概率增大
    const boll = Utils.calcBOLLSeries(closes, 20, 2);
    const bollUp = boll.upper[n - 1];
    const bollMid = boll.mid[n - 1];
    const bollLow = boll.lower[n - 1];
    if (bollUp && bollMid && bollLow && bollUp !== bollLow) {
      const bollPos = (last - bollLow) / (bollUp - bollLow);
      if (bollPos > 0.5 && bollPos <= 0.85) {
        f3 += 2;  // 中上轨之间，趋势健康
        factors.push('布林带中上轨运行，趋势稳健');
      } else if (bollPos > 0.85 && bollPos <= 1) {
        f3 += 1;  // 接近上轨，有上攻动能但需警惕突破
      } else if (bollPos > 1) {
        f3 -= 1;  // 突破上轨，超买信号
        risks.push('股价突破布林上轨，短期超买需警惕技术性回调');
      } else if (bollPos >= 0.3 && bollPos <= 0.5) {
        f3 += 1;  // 中轨附近有支撑
      } else if (bollPos < 0.15) {
        f3 += 1;  // 接近下轨，超跌反弹概率（反转因子）
      }
      // 布林带收窄/扩张（波动率变化）
      const bollWidth = (bollUp - bollLow) / bollMid * 100;
      const prevWidthIdx = Math.max(0, n - 6);
      const prevBollUp = boll.upper[prevWidthIdx];
      const prevBollLow = boll.lower[prevWidthIdx];
      const prevBollMid = boll.mid[prevWidthIdx];
      if (prevBollUp && prevBollLow && prevBollMid && prevBollUp !== prevBollLow) {
        const prevWidth = (prevBollUp - prevBollLow) / prevBollMid * 100;
        if (prevWidth > 0) {
          const widthChg = (bollWidth - prevWidth) / prevWidth * 100;
          if (widthChg > 20 && last > bollMid) {
            // 布林带扩张+股价在上轨=突破行情启动
            f3 += 1;
          }
        }
      }
    }
    
    // ===== v4.4-P8: CCI顺势指标因子 =====
    // CCI>100为强势但可能超买；-100~100之间为常态；<-100为弱势
    // 研究显示CCI刚进入强势区（100~150）延续性较好，>200则超买
    const cciSeries = Utils.calcCCISeries(highs, lows, closes, 14);
    const cci = cciSeries[n - 1];
    if (cci != null) {
      const cciPrev = cciSeries[n - 2];
      if (cci > 100 && cci <= 180) {
        f3 += 2;  // 强势区但未超买
      } else if (cci > 180) {
        f3 -= 1;  // 严重超买
        risks.push('CCI达' + cci.toFixed(0) + '严重超买，短线回调风险大');
      } else if (cci > 0 && cci <= 100) {
        f3 += 1;  // 偏强运行
      } else if (cci < -150) {
        f3 += 1;  // 极度超卖，反弹概率高（反转）
      }
      // CCI从下往上穿越+100（强势启动信号）
      if (cciPrev != null && cciPrev <= 100 && cci > 100) {
        f3 += 1;
        factors.push('CCI突破100，强势启动');
      }
    }
    
    // ===== v4.4-P8 / v5.20: DMI趋势强度因子（v5.20 起改为纯强度分档，见下）=====
    const dmi = Utils.calcDMISeries(highs, lows, closes, 14);
    const pdi = dmi.pdi[n - 1];
    const mdi = dmi.mdi[n - 1];
    const adx = dmi.adx[n - 1];
    if (pdi != null && mdi != null && adx != null) {
      // ===== v5.20 外部校准：ADX 强度独立分档，不再与 PDI/MDI 方向绑定 =====
      // 校准口径：40只沪深300成分股 × 2025-10~2026-12 × 233交易日，逐日截面 RankIC + 时间分半样本外验证
      // 实证结论：原「方向×强度」组合打分前后半段秩相关均为负（-0.013 / -0.081），方向无稳定预测力；
      //          ADX>=30 不分方向前后半段超额均为正；ADX 15-20 前后半段超额均为负。
      //          故按强度独立打分，方向仅作风险提示。
      if (adx >= 30) {
        f3 += 2;  // 强趋势延续
        factors.push('ADX趋势强度充足（ADX' + adx.toFixed(0) + '），趋势延续概率较高');
      } else if (adx >= 15 && adx < 20) {
        f3 -= 1;  // 弱趋势：方向易反复
        risks.push('ADX偏弱（ADX' + adx.toFixed(0) + '），趋势不明确，方向易反复');
      }
      if (pdi < mdi && adx >= 25) {
        risks.push('DMI呈下降方向（PDI' + pdi.toFixed(0) + '<MDI' + mdi.toFixed(0) + '），注意趋势向下风险');
      }
    }
    f3 = Math.max(-2, Math.min(24, f3));  // 维度3基础上限24

    // ===== v4.4-P13: RSI14 黄金区校准（+2/-2分） =====
    if (rsi14 != null) {
      if (rsi14 >= 45 && rsi14 <= 60) {
        f3 += 2;
        factors.push('RSI处于黄金区（' + rsi14.toFixed(0) + '），多空平衡未过热');
      } else if (rsi14 > 60 && rsi14 <= 70) {
        f3 += 1; // 强势但未超买
      } else if (rsi14 > 75) {
        f3 -= 2;
        risks.push('RSI14超买（' + rsi14.toFixed(0) + '），技术性回调概率上升');
      } else if (rsi14 < 25) {
        f3 += 1; // 超跌反弹机会
      }
    }
    f3 = Math.max(-4, Math.min(26, f3));  // 维度3上限24+2RSI黄金区=26

    // ===== v4.4-P16: 20日生命线趋势确认（+2/-2分，刚突破额外+1） =====
    // 收盘价 > 20日均线 且 5日均线 > 20日均线 → +2
    // 刚站上20日线（昨日在下方今日站上）→ 额外+1
    // 跌破20日线 → -2
    const ma5_v3 = Utils.calcMASeries(closes, 5);
    const ma20_v3 = Utils.calcMASeries(closes, 20);
    const v5_v3 = ma5_v3[n - 1];
    const v20_v3 = ma20_v3[n - 1];
    const prevV20 = n >= 2 ? ma20_v3[n - 2] : null;
    const prevClose = n >= 2 ? closes[n - 2] : null;
    if (v20_v3 > 0) {
      const bias20 = (last - v20_v3) / v20_v3 * 100;
      s._ma20Bias = bias20;
      s._ma20Status = last > v20_v3 ? '站上' : '跌破';
      if (last > v20_v3 && v5_v3 > v20_v3) {
        f3 += 2;
        factors.push('站稳20日生命线，短期趋势多头');
      }
      // 刚突破：昨日还在20日线下方，今日站上
      if (prevClose != null && prevV20 != null && prevClose <= prevV20 && last > v20_v3) {
        f3 += 1;
        factors.push('刚突破20日线，趋势转强拐点');
        s._ma20Breakout = true;
      }
      // 刚跌破：昨日还在上方，今日跌破
      if (prevClose != null && prevV20 != null && prevClose > prevV20 && last <= v20_v3) {
        f3 -= 2;
        risks.push('跌破20日生命线，短期趋势转弱');
        s._ma20Breakdown = true;
      }
    }

    f3 = Math.max(-6, Math.min(29, f3));  // v4.4-P16: 维度3上限26+2生命线+1突破=29
    score += f3;

    // ===== 维度4：位置与动量（18分）=====
    let f4 = 0;
    const high20 = Math.max.apply(null, highs.slice(-21, -1));
    const low20 = Math.min.apply(null, lows.slice(-21, -1));
    if (v20) {
      const bias = (last - v20) / v20 * 100;
      if (bias >= 3 && bias <= 12) { f4 += 6; factors.push('站稳20日线上方' + bias.toFixed(1) + '%'); }
      else if (bias > 12 && bias <= 20) { f4 += 3; risks.push('股价偏离20日线' + bias.toFixed(1) + '%，乖离偏大，回踩均线风险'); }
      else if (bias > 20) { f4 += 1; risks.push('短线暴涨偏离20日线' + bias.toFixed(1) + '%，均值回归压力大，追高风险极高'); }
      else if (bias >= 0 && bias < 3) f4 += 3;
      else if (bias >= -3 && bias < 0) f4 += 2;
      else risks.push('股价在20日线下方' + bias.toFixed(1) + '%，未站上中期均线');
    }
    if (last > high20) { f4 += 5; factors.push('突破20日新高'); }
    else if (last >= high20 * 0.97) f4 += 3;
    if (last <= low20 * 1.05 && last > low20) f4 += 2; // 低位企稳
    // 近5日小阳爬升
    let upDays = 0, c5 = 0;
    for (let i = n - 5; i < n; i++) {
      if (i > 0 && closes[i] > closes[i - 1]) upDays++;
    }
    if (n >= 6 && closes[n - 6] > 0) c5 = (closes[n - 1] - closes[n - 6]) / closes[n - 6] * 100;
    if (upDays >= 4 && c5 > 2 && c5 < 12) { f4 += 4; factors.push('5日小阳爬升' + c5.toFixed(1) + '%'); }
    else if (upDays >= 3) f4 += 2;
    // 回踩MA10企稳
    if (v10 && lows[n - 1] <= v10 * 1.01 && last > v10 && (s.changePct || 0) > 0) f4 += 3;
    
    // ===== v4.4-P8: 均值回归校准 =====
    // Skill研究表明：短期动量因子IC为负，说明A股短线反转效应强
    // 核心发现：BIAS6 IC=-0.082（最强反向因子），KDJ超买/VR强均为反向信号
    // 因此需要对"过度强势"的股票做降权，对"适度回调"的股票做加权
    // v5.20 修复：此处原用 MA10 计算却命名为 bias6/提示「6日乖离」，与实际不符，改为真正的 6 日均线乖离。
    // 因 6 日线比 10 日线更贴近价格、乖离波动更小（实测标准差 3.33% vs 4.50%），
    // 阈值由 12/8/-8/-5 同比收紧为 9/6/-6/-4，使各档触发频率与原实现基本持平（1.5%/3.9%/3.5%/9.1%）。
    const bias6 = v6 ? ((last - v6) / v6 * 100) : 0;
    if (bias6 > 0) {
      if (bias6 > 9) {
        // 短期暴涨：均值回归风险大，大幅扣分
        f4 -= 3;
        if (!risks.some(r => r.indexOf('乖离') >= 0 && r.indexOf('6日') >= 0)) {
          risks.push('6日乖离率' + bias6.toFixed(1) + '%过高，短线获利盘沉重，均值回归压力大');
        }
      } else if (bias6 > 6) {
        f4 -= 1;
      }
    }
    // 超跌反弹信号：6日乖离率<-6% 且 今日收阳（反转因子）
    if (bias6 < -6 && (s.changePct || 0) > 0) {
      f4 += 2;
      factors.push('6日乖离率' + bias6.toFixed(1) + '%超跌，今日企稳反弹概率高');
    } else if (bias6 < -4 && (s.changePct || 0) > 0) {
      f4 += 1;
    }
    
    // 连续上涨天数校准：连涨3天以上需警惕回调（反转效应）
    if (n >= 4) {
      let consecUp = 0;
      for (let i = n - 1; i >= 0 && i >= n - 5; i--) {
        if (closes[i] > (i > 0 ? closes[i - 1] : closes[i])) consecUp++;
        else break;
      }
      if (consecUp >= 4) {
        f4 -= 2;
        risks.push('连续' + consecUp + '日上涨，短线回调概率增大');
      } else if (consecUp === 3) {
        f4 -= 1;
      }
    }
    
    // 近10日涨跌幅校准（中期动量 vs 短期反转的平衡）
    if (n >= 11 && closes[n - 11] > 0) {
      const c10 = (closes[n - 1] - closes[n - 11]) / closes[n - 11] * 100;
      if (c10 > 20) {
        f4 -= 1;
        risks.push('10日累计涨幅' + c10.toFixed(1) + '%，短期过热需谨慎');
      } else if (c10 < -15 && (s.changePct || 0) > 0) {
        f4 += 1;  // 深度回调后企稳
      }
    }
    f4 = Math.max(-2, Math.min(20, f4));  // 维度4基础上限20

    // ===== v4.4-P13: 5日振幅波动过滤（+2/-3分） =====
    if (n >= 6) {
      const hi5 = Math.max.apply(null, highs.slice(n - 5, n));
      const lo5 = Math.min.apply(null, lows.slice(n - 5, n));
      const close5dAgo = closes[n - 6];
      const amp5d = close5dAgo > 0 ? (hi5 - lo5) / close5dAgo * 100 : 0;
      const todayChg = s.changePct || 0;
      if (amp5d > 25) {
        f4 -= 3;
        risks.push('5日振幅达' + amp5d.toFixed(1) + '%，波动剧烈属妖股特征，追高风险极大');
      } else if (amp5d > 20) {
        f4 -= 2;
        risks.push('5日振幅过大（' + amp5d.toFixed(1) + '%），短期波动剧烈');
      } else if (amp5d >= 8 && amp5d <= 15 && todayChg >= 0 && todayChg <= 5) {
        f4 += 2;
        factors.push('5日振幅适中（' + amp5d.toFixed(1) + '%），横盘蓄势');
      } else if (amp5d < 8 && todayChg > 0) {
        f4 += 1;
        factors.push('低波蓄势，上方抛压轻');
      }
    }
    f4 = Math.max(-5, Math.min(22, f4));  // 维度4上限20+2振幅加分=22，下限-5
    score += f4;

    // ===== 维度5：板块共振（v4.4 P15 三维增强版，上限22分）=====
    let f5 = 0;
    const indScore = s._indScore || 0;
    const heat = s._sectorHeat || null;
    const changePct = s.changePct || 0;
    const sectorChg = heat ? heat.avgChg : 0;

    // 基础分（板块强弱，原12分体系）
    if (s.industry && indScore >= 18) { f5 += 12; factors.push('所属「' + s.industry + '」板块今日领涨'); }
    else if (s.industry && indScore >= 12) { f5 += 8; factors.push('「' + s.industry + '」板块偏强'); }
    else if (s.industry && indScore >= 6) f5 += 4;
    else if (s.industry) f5 += 0;

    // v4.4 P3: 板块持续性加分（连续2日出现在热门板块TOP5）
    if (s.industry && s._sectorPersistent === true) {
      f5 += 2;
      if (!factors.some(f => f.indexOf(s.industry) >= 0)) {
        factors.push('「' + s.industry + '」板块连续走强');
      } else {
        factors.push('板块连续领涨，资金抱团持续性强');
      }
    } else if (s.industry && s._sectorNewHot === true) {
      factors.push('「' + s.industry + '」为新启动热门板块');
    }

    // v4.4 P15 增强1：板块赚钱效应因子（+3分上限）
    if (heat && heat.upCount != null && heat.downCount != null) {
      const total = heat.upCount + heat.downCount;
      if (total > 0) {
        const upRatio = heat.upCount / total;
        if (upRatio > 0.8) {
          f5 += 3;
          factors.push('板块赚钱效应极强，几乎普涨');
        } else if (upRatio >= 0.6) {
          f5 += 2;
          factors.push('板块赚钱效应好，多数个股上涨');
        } else if (upRatio >= 0.4) {
          f5 += 1;
        } else if (upRatio >= 0.2) {
          f5 += 0;
        } else if (sectorChg > 0) {
          f5 -= 1;
          risks.push('板块指数涨但个股普跌，属权重股拉抬，持续性存疑');
        }
      }
    }

    // v4.4 P15 增强2：多重概念共振（+3分上限）
    const matchedConcepts = s._matchedConcepts || [];
    // 行业本身在TOP10的情况下，叠加相关热门概念
    const indInTop10 = s._sectorNewHot === true || s._sectorPersistent === true || indScore >= 12;
    if (s.industry && indInTop10 && matchedConcepts.length > 0) {
      const conceptCount = matchedConcepts.length + 1; // +1 行业本身
      if (conceptCount >= 3) {
        f5 += 3;
        factors.push('多概念叠加共振（' + s.industry + '+' + matchedConcepts.slice(0, 2).join('+') + '等）');
      } else if (conceptCount >= 2) {
        f5 += 2;
        factors.push('多重概念共振：' + s.industry + '+' + matchedConcepts[0]);
      }
    }

    // v4.4 P15 增强3：板块龙头/跟风识别（+2/-2分）
    if (s.industry && sectorChg !== 0) {
      if (sectorChg > 2 && changePct > sectorChg * 1.5) {
        f5 += 2;
        factors.push('板块领涨龙头');
      } else if (sectorChg > 2 && changePct < sectorChg * 0.5 && changePct > 0) {
        f5 -= 1;
        risks.push('板块强但个股弱，非领涨品种');
      } else if (sectorChg < 0 && changePct > 0) {
        f5 += 1;
        factors.push('逆势走强，独立于板块');
      }
    }

    // ===== v4.4-P16: 科技成长属性 + 研发加成（+2分） =====
    // 判断是否属于科技赛道：行业名称包含科技相关关键词
    const techKeywords = ['半导体', '芯片', '电子', '软件', '计算机', '通信', 'AI', '人工智能', '算力', '信创', '新能源', '光伏', '锂电', '军工', '医药', '生物', '创新药', '机器人', '高端制造', '航空航天', '信息技术', '互联网', '数字经济', '集成电路', '元器件', '消费电子'];
    const f5Industry = s.industry || '';
    const f5Name = s.name || '';
    let isTechStock = false;
    let matchedTechTag = '';
    for (let ki = 0; ki < techKeywords.length; ki++) {
      if (f5Industry.indexOf(techKeywords[ki]) >= 0) {
        isTechStock = true;
        matchedTechTag = techKeywords[ki];
        break;
      }
    }
    // 也用名称中关键词判断（补漏）
    if (!isTechStock) {
      for (let kn = 0; kn < techKeywords.length; kn++) {
        if (f5Name.indexOf(techKeywords[kn]) >= 0) {
          isTechStock = true;
          matchedTechTag = techKeywords[kn];
          break;
        }
      }
    }
    s._isTechStock = isTechStock;
    if (isTechStock) {
      // 高毛利率近似高研发壁垒：毛利率 > 30% 视为有研发属性
      // 纯前端无研发收入比数据，降级为行业属性 + 毛利率判断
      const f5Quote = s._quote || {};
      let highMargin = false;
      let marginVal = 0;
      // 尝试从financials或quote获取毛利率
      if (f5Quote.grossProfitMargin != null) {
        marginVal = f5Quote.grossProfitMargin;
        highMargin = marginVal > 30;
      } else if (s._financials && s._financials.grossMargin) {
        marginVal = s._financials.grossMargin;
        highMargin = marginVal > 30;
      } else if (f5Quote.pe && f5Quote.pb && f5Quote.pe > 0) {
        // ROE = PB/PE 估算，ROE>10%近似优质成长
        const roeEst = f5Quote.pb / f5Quote.pe * 100;
        highMargin = roeEst > 10;
      }
      if (highMargin) {
        f5 += 2;
        factors.push('科技成长赛道+高研发属性，成长弹性大');
        s._techTag = '高研发壁垒';
      } else {
        f5 += 1;
        factors.push('科技成长赛道，具备行业Beta弹性');
        s._techTag = '科技属性';
      }
    }

    f5 = Math.max(-2, Math.min(24, f5)); // v4.4-P16: 维度5上限22+科技成长2=24
    score += f5;

    // ===== 维度6：事件催化（8分）=====
    let f6 = 0;
    const dt = s._dt;
    if (dt) {
      const seat = dt.seatInfo || '';
      const isInstBuy = seat.indexOf('机构买入') >= 0 || seat.indexOf('机构净买入') >= 0;
      const isInstSell = seat.indexOf('机构卖出') >= 0 || seat.indexOf('机构净卖出') >= 0;
      const isLHB = seat.indexOf('知名') >= 0 || seat.indexOf('游资') >= 0;
      if (dt.netBuy > 0 && (isInstBuy || isLHB)) { f6 += 8; factors.push('龙虎榜' + (isInstBuy ? '机构' : '游资') + '净买入'); }
      else if (dt.netBuy > 0) f6 += 5;
      else if (dt.netBuy < 0 && isInstSell) { f6 -= 4; risks.push('近3日龙虎榜机构净卖出' + Utils.formatAmount(Math.abs(dt.netBuy)) + '，主力借榜出货'); }
      else if (dt.netBuy < 0) f6 += 0;
      if (dt.times >= 2) factors.push('3日' + dt.times + '次登榜');
      
      // v4.4-P8: 龙虎榜信号强化
      // 1. 机构净买入占比（机构净买入/成交额）——占比越高，机构态度越坚决
      const lhbAmount = s.amount || 1;
      const netBuyRatio = lhbAmount > 0 ? (dt.netBuy || 0) / lhbAmount * 100 : 0;
      if (dt.netBuy > 0 && isInstBuy) {
        if (netBuyRatio >= 5) {
          f6 += 2;
          factors.push('机构净买入占成交额' + netBuyRatio.toFixed(1) + '%，态度坚决');
        } else if (netBuyRatio >= 2) {
          f6 += 1;
        }
      }
      
      // 2. 买卖力量对比（净买入/买入总额）——比例越高说明买方实力碾压卖方
      if (dt.buyAmount && dt.buyAmount > 0) {
        const buyStrength = (dt.netBuy || 0) / dt.buyAmount;
        if (dt.netBuy > 0 && buyStrength > 0.3) {
          f6 += 1;
        } else if (dt.netBuy < 0 && Math.abs(buyStrength) > 0.3) {
          f6 -= 1;
        }
      }
      
      // 3. 三日榜持续性：多次登榜且净买入方向一致 → 游资/机构持续做盘
      if (dt.times >= 2 && dt.netBuy > 0) {
        f6 += 1;
        if (!factors.some(f => f.indexOf('连续登榜') >= 0)) {
          factors.push('连续登榜，资金持续性强');
        }
      } else if (dt.times >= 3 && dt.netBuy < 0) {
        f6 -= 1;
        risks.push('连续3日登榜且机构净卖出，主力持续出货');
      }
    }
    f6 = Math.max(-6, Math.min(12, f6));  // 维度6上限8+额外4分龙虎榜强化加分
    score += f6;

        // v4.4-P2: 数据可信度评估
    let dataQuality = 'medium';
    let qualityReasons = [];
    const hasRT = rtFlow && rtFlow.mainNet != null;
    const hasDT = lhbDt && lhbDt.netBuy != null;
    const rtAgree = hasRT && ((mainFlow > 0 && rtFlow.mainNet > 0) || (mainFlow < 0 && rtFlow.mainNet < 0));
    const dtAgree = hasDT && ((mainFlow > 0 && lhbDt.netBuy > 0) || (mainFlow < 0 && lhbDt.netBuy < 0));
    if (rtAgree && dtAgree) { dataQuality = 'high'; qualityReasons.push('三源一致'); }
    else if (rtAgree || dtAgree) { dataQuality = 'high'; qualityReasons.push('双源一致'); }
    else if (hasRT && !rtAgree) { dataQuality = 'low'; qualityReasons.push('双源分歧'); }
    else if (hasDT && !dtAgree && Math.abs(lhbDt.netBuy) > 5e7) { dataQuality = 'low'; qualityReasons.push('龙虎榜矛盾'); }
    
    // ===== v4.4 P33: 市场状态自适应权重调整 =====
    // 根据大盘情绪（upRatio）动态调整各维度权重
    let adjF1 = f1, adjF2 = f2, adjF3 = f3, adjF4 = f4, adjF5 = f5, adjF6 = f6;
    const _mktBreadth = s._mktBreadth || null; // 上涨家数比例，由scan传入
    if (_mktBreadth !== null && _mktBreadth !== undefined) {
      const upR = _mktBreadth;
      if (upR < 0.4) {
        // 大盘低迷：提高资金面和筹码面权重（+15%），降低动量权重
        const adj = 1.15;
        adjF1 = Math.round(f1 * adj);
        adjF2 = Math.round(f2 * adj);
        adjF4 = Math.round(f4 * 0.85); // 低迷时动量效应减弱
      } else if (upR > 0.6) {
        // 大盘高涨：提高动量和板块共振权重（+15%），降低资金面权重
        const adj = 1.15;
        adjF4 = Math.round(f4 * adj);
        adjF5 = Math.round(f5 * adj);
        adjF1 = Math.round(f1 * 0.85); // 高涨时资金面边际效用递减
      }
      // 确保调整幅度在±20%以内
      adjF1 = Math.max(Math.round(f1 * 0.8), Math.min(Math.round(f1 * 1.2), adjF1));
      adjF2 = Math.max(Math.round(f2 * 0.8), Math.min(Math.round(f2 * 1.2), adjF2));
      adjF3 = Math.max(Math.round(f3 * 0.8), Math.min(Math.round(f3 * 1.2), adjF3));
      adjF4 = Math.max(Math.round(f4 * 0.8), Math.min(Math.round(f4 * 1.2), adjF4));
      adjF5 = Math.max(Math.round(f5 * 0.8), Math.min(Math.round(f5 * 1.2), adjF5));
      adjF6 = Math.max(Math.round(f6 * 0.8), Math.min(Math.round(f6 * 1.2), adjF6));
    }
    const adjScore = adjF1 + adjF2 + adjF3 + adjF4 + adjF5 + adjF6;

    return { 
      score: Math.max(0, Math.min(100, adjScore)), 
      risks, factors: factors.slice(0, 4), 
      dims: { capital: adjF1, volume: adjF2, trend: adjF3, momentum: adjF4, sector: adjF5, dragon: adjF6 },
      dataQuality, qualityReasons
    };
  },

  // ---------- v4.4 P13: 量化筛选——前置过滤 ----------
  // 给候选股添加 _quantFilter 属性，并按阈值过滤取TOP N
  _buildQuantFilter(s) {
    const name = s.name || '';
    const chg = s.changePct || 0;
    const turnover = s.turnover || 0;
    const kl = s._klines || [];
    const n = kl.length;
    let amp5d = 0;
    if (n >= 6) {
      const hi5 = Math.max.apply(null, kl.slice(n - 5, n).map(k => k.high));
      const lo5 = Math.min.apply(null, kl.slice(n - 5, n).map(k => k.low));
      const close5dAgo = kl[n - 6].close;
      amp5d = close5dAgo > 0 ? (hi5 - lo5) / close5dAgo * 100 : 0;
    }
    // 市值（亿元）：优先流通市值，否则用成交额/换手率反推
    let mktCap = 0;
    const q = s._quote || {};
    if (q.circulatingMarketCap) mktCap = q.circulatingMarketCap;
    else if (q.totalMarketCap) mktCap = q.totalMarketCap * 0.7;
    else if (s.amount && turnover > 0) mktCap = s.amount / (turnover / 100);
    mktCap = mktCap / 1e8; // 亿元
    return {
      isST: name.indexOf('ST') >= 0 || name.indexOf('*ST') >= 0,
      isLimitUp: chg >= 9.8,
      isLimitDown: chg <= -9.8,
      amplitude5d: amp5d,
      turnoverRate: turnover,
      marketCap: mktCap
    };
  },

  // 应用量化筛选并取TOP N，自动逐级放宽阈值
  _applyQuantFilter(list, topN) {
    const withFilter = list.map(s => {
      s._quantFilter = s._quantFilter || this._buildQuantFilter(s);
      return s;
    });

    const thresholds = [
      { amp: 25, turnover: 18, label: '严格' },
      { amp: 30, turnover: 25, label: '放宽' },
      { amp: 40, turnover: 35, label: '再放宽' },
      { amp: 999, turnover: 999, label: '全部' }
    ];

    for (let ti = 0; ti < thresholds.length; ti++) {
      const th = thresholds[ti];
      const filtered = withFilter.filter(s => {
        const f = s._quantFilter;
        if (f.isST) return false;
        if (f.isLimitUp || f.isLimitDown) return false;
        if (f.amplitude5d > th.amp) return false;
        if (f.turnoverRate > th.turnover) return false;
        if (f.marketCap > 0 && f.marketCap < 20) return false;
        // 低可信度且分数>75的排除
        if (s.dataQuality === 'low' && (s.score || 0) > 75) return false;
        return true;
      });
      if (filtered.length >= topN) return filtered.slice(0, topN);
      if (ti === thresholds.length - 1) return filtered.slice(0, topN);
    }
    return withFilter.slice(0, topN);
  },

  // ---------- 风险合并（保证≥2条） ----------
  _mergeRisks(preRisks, techRisks, s) {
    const all = [];
    (preRisks || []).forEach(r => { if (!all.includes(r)) all.push(r); });
    (techRisks || []).forEach(r => { if (!all.includes(r)) all.push(r); });
    if (all.length < 2) {
      all.push('大盘系统性风险：若次日指数低开或板块轮动退潮，个股难独善其身');
      if (all.length < 2) all.push('本排名为短线概率参考，突发利空/业绩/减持公告可能直接改变走势');
    }
    return all.slice(0, 4);
  },

  _level(score) {
    if (score >= 80) return { label: '高概率', color: '#ff5252' };
    if (score >= 65) return { label: '较高概率', color: '#ff9800' };
    if (score >= 50) return { label: '中等概率', color: '#00d4ff' };
    return { label: '概率偏低', color: '#8a8e9b' };
  },

  // ---------- v5.17: 榜单归属 + 事后补算标识 ----------
  /** v5.17: 时间戳格式化为 HH:MM */
  _fmtHM(ts) {
    if (!ts) return '--:--';
    try {
      const d = new Date(ts);
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    } catch (e) { return '--:--'; }
  },

  /** v5.17: 计算当前首页次日榜归属 { date, kind: intraday|finalized|backfilled } */
  _getBoardMeta() {
    const rendered = this._ndBoardMeta;
    if (rendered && rendered.date) {
      return { date: rendered.date, kind: rendered.kind || 'intraday' };
    }
    // 无渲染信息 → 按台账推断
    let today = '';
    try { today = this._todayStr(); } catch (e) { today = new Date().toISOString().slice(0, 10); }
    let snaps = [];
    try { snaps = this._loadSnapshots() || []; } catch (e) { snaps = []; }
    const todaySnap = snaps.find(x => (x.baseDate || x.date) === today) || null;
    if (todaySnap) {
      return { date: today, kind: todaySnap.backfilled === true ? 'backfilled' : 'finalized' };
    }
    return { date: today, kind: 'intraday' };
  },

  /** v5.17: 归属标识文案（对应短线榜 v5.16 的 _shortTermBoardMetaLabel） */
  _boardMetaLabel(meta) {
    const m = meta || this._getBoardMeta();
    const mmdd = (m.date || '').slice(5) || '--';
    if (m.kind === 'finalized') return '📅 ' + mmdd + ' 收盘定稿榜 · 已入台账';
    if (m.kind === 'backfilled') return '📅 ' + mmdd + ' 事后补算榜 · 已入台账';
    return '📅 ' + mmdd + ' 盘中实时榜 · 未入台账（15:00 收盘后自动入账）';
  },

  /** v5.17: 事后补算灰字提示（仅 backfilled 快照显示） */
  _renderBackfillLine(s) {
    if (!s || s.backfilled !== true) return '';
    return '<div class="nd-backfill-note" style="font-size:11px;color:#8a8e9b;margin:0 0 6px">⚠️ 事后补算（'
      + this._fmtHM(s.backfilledAt || s.ts) + ' 用当时可得行情推算），该快照胜率不计入「平均胜率」</div>';
  },

  // ---------- 渲染 ----------
  _renderList(snapshot) {
    // v5.17: 记录「榜单归属」（盘中/定稿/补算），供 _getBoardMeta 使用
    try {
      const _b = snapshot.baseDate || snapshot.date || '';
      const _t = this._todayStr();
      let _inLedger = false;
      try {
        _inLedger = (this._loadSnapshots() || []).some(x => (x.baseDate || x.date) === _b);
      } catch (e2) { _inLedger = false; }
      let _kind = 'intraday';
      if (snapshot.backfilled === true) _kind = 'backfilled';
      else if (_inLedger && _b === _t) _kind = 'finalized';
      this._ndBoardMeta = { date: _kind === 'intraday' ? _t : _b, kind: _kind };
    } catch (e) { /* 归属计算失败不影响渲染 */ }
    const body = document.getElementById('nextDayBody');
    // v5.14: 股票级待补核实数量
    const _ndPendingCnt = Utils.countPendingStocks(snapshot);
    // v5.15: 数据永久缺失、已停止重试的股票数量
    const _ndGaveUpCnt = Utils.countGaveUpStocks(snapshot);
    const _ndPendingBadge = (_ndPendingCnt > 0
      ? ' <span style="color:#ff9800;font-size:12px;font-weight:600">⚠️ ' + _ndPendingCnt + ' 只待补核实</span>'
      : '') + (_ndGaveUpCnt > 0
      ? ' <span style="color:#8a8e9b;font-size:11px">（另有 ' + _ndGaveUpCnt + ' 只数据缺失，已停止重试）</span>'
      : '');
    const verifyBadge = snapshot.verified != null
      ? (snapshot.verified
        ? '<span style="color:#00e676;font-size:12px">✅ 已核实：' + snapshot.hitCount + '/' + (snapshot.resolvedCount || snapshot.stocks.length) + ' 只次日收涨（胜率' + snapshot.winRate + '%）</span>' + _ndPendingBadge
        : '<span style="color:#8a8e9b;font-size:12px">⏳ 次日尚未开盘/数据未更新，开盘后可核实</span>' + _ndPendingBadge)
      : '';
    const mktLine = snapshot.marketTag
      ? '<div style="font-size:11px;color:var(--text-secondary);margin:2px 0 8px">🌡️ 大盘情绪：' + snapshot.marketTag
        + (snapshot.marketAdjust ? '（全局' + (snapshot.marketAdjust > 0 ? '+' : '') + snapshot.marketAdjust + '分）' : '') + '</div>'
      : '';
    // v5.1: 统一措辞——预测基准日 + 次日核实目标日
    const dateLabel = snapshot.baseDate
      ? '📅 预测基准日 ' + snapshot.baseDate + ' · 次日(' + snapshot.date + ')核实'
      : '📅 预测基准日 ' + snapshot.date + '（盘后）';
    let html = '<div style="font-size:12px;color:var(--text-secondary);margin-bottom:6px">' + dateLabel + ' · 共' + snapshot.stocks.length + '只 ' + verifyBadge + '</div>';
    // v5.17: 榜单归属标识（对应短线榜 v5.16 的 _shortTermBoardMetaLabel）
    try {
      html += '<div style="margin:0 0 6px"><span class="nd-board-owner" style="font-size:11px;color:#00d4ff;background:rgba(0,212,255,0.10);border:1px solid rgba(0,212,255,0.35);border-radius:6px;padding:1px 6px;display:inline-block">'
        + this._boardMetaLabel(this._getBoardMeta()) + '</span></div>';
    } catch (e) { /* 标识渲染失败不影响榜单 */ }
    html += this._renderBackfillLine(snapshot);
    html += mktLine;
    html += '<div class="hot-stocks-list">';
    snapshot.stocks.forEach((s, idx) => {
      const rankCls = idx < 3 ? 'rank-top3' : 'rank-normal';
      // v5.14: 防御性处理——已标记verified但缺 nextChangePct 的历史脏数据不再导致渲染崩溃
      const _ndChgVal = (s.nextChangePct == null || isNaN(s.nextChangePct)) ? null : s.nextChangePct;
      const chgColor = (s.verified === true && _ndChgVal !== null) ? (_ndChgVal >= 0 ? '#ff4757' : '#00e676') : (s.changePct >= 0 ? '#ff4757' : '#00e676');
      const verify = (s.verified === true && _ndChgVal !== null)
        ? '<div style="font-size:11px;color:' + (_ndChgVal >= 0 ? '#ff4757' : '#00e676') + '">次日实际：' + (_ndChgVal >= 0 ? '+' : '') + _ndChgVal.toFixed(2) + '%</div>'
        : '';
      const factorLine = (s.factors && s.factors.length)
        ? '<div style="font-size:10px;color:#ffd54f;margin-top:2px">🔑 ' + s.factors.join(' · ') + '</div>'
        : '';
      const indLine = s.industry
        ? '<span style="font-size:10px;color:var(--text-muted);font-weight:400">[' + s.board + '·' + s.industry + ']</span>'
        : '<span style="font-size:10px;color:var(--text-muted);font-weight:400">[' + s.board + ']</span>';
      // v4.4 P21: 风险等级徽标
      const riskBadge = RiskRadar.quickRiskLevel({ name: s.name, price: s.price || 0, pe: s.pe || 0, pb: s.pb || 0, marketCap: s.marketCap || 0, turnover: s.turnover || 0, changePct: s.changePct || 0 });
      // v4.4 P33: 预计算复制文本
      const _copyCode = s.code.replace(/^(sh|sz|bj)/, '').toUpperCase();
      const _copyText = s.name + ' ' + _copyCode;
      html += '<div class="hot-stock-item st-card" onclick="App.analyzeStock(\'' + s.code + '\')">'
        + '<div class="rank ' + rankCls + '">' + (idx + 1) + '</div>'
        + '<div class="hs-info">'
        +   '<div class="hs-name">' + s.name + IndexMember.tagHtml(s.code, { compact: true }) + ' <span class="copy-stock-btn" onclick="event.stopPropagation();Utils.copyToClipboard(\'' + _copyText + '\')" title="复制股票名称和代码">📋</span> <span class="risk-badge risk-' + riskBadge.level + '">' + riskBadge.icon + '</span> ' + indLine + '</div>'
        +   '<div class="hs-code">' + _copyCode + ' · 换手' + (s.turnover || 0).toFixed(1) + '% · 主力' + (s.mainFlow >= 0 ? '净流入' : '净流出') + Utils.formatAmount(Math.abs(s.mainFlow || 0)) + '</div>'
        +   factorLine
        +   verify
        + '</div>'
        + '<div class="hs-price">'
        +   '<div class="hs-price-val" style="color:' + chgColor + '">' + (s.changePct >= 0 ? '+' : '') + s.changePct.toFixed(2) + '%</div>'
        +   '<div class="hs-change-val" style="color:' + s.level.color + ';font-weight:600">' + s.level.label + '</div>'
        + '</div>'
        + '<div class="hs-score">'
        +   '<div class="hs-score-val" style="color:' + s.level.color + '">' + s.score + '</div>'
        +   '<div class="hs-score-label">概率分</div>'
        + '</div>'
        + '</div>';
      html += '<div style="padding:0 0 10px 38px;font-size:11px;line-height:1.6;color:#ffab91;border-bottom:1px solid var(--border-color)">'
        + '⚠️ 下跌风险：' + s.risks.slice(0, 2).join('；') + '</div>';
    });
    html += '</div>';
    html += '<div style="margin:10px 0 4px;display:flex;gap:8px"><button onclick="NextDayPrediction.showLedger()" class="btn-primary" style="flex:1;padding:8px 12px;font-size:12px;background:rgba(0,212,255,0.12);border:1px solid rgba(0,212,255,0.4);color:#00d4ff">📊 历史验证台账（胜率统计 · 因子IC · 单股回溯）</button></div>';
    html += '<div style="font-size:11px;color:var(--text-muted);line-height:1.6">六维模型v4.4 P16：资金分层25（含撬动效率+高控盘识别） · 量价筹码32（含拥挤度风控+量能突破+换手健康度） · 趋势技术29（含20日生命线+BOLL/CCI/DMI/RSI黄金区） · 位置动量22（含5日振幅过滤+均值回归校准） · 板块共振24（科技成长加成+三维评分+赚钱效应+概念共振+龙头识别） · 龙虎榜催化12，大盘情绪全局±10。前置量化筛选：剔除ST/涨跌停/妖股/情绪过热/低市值。因子权重经外部独立校准：40只沪深300成分股 × 2025-10~2026-12 × 233交易日，逐日截面RankIC + 时间分半样本外验证；校准显示量价类因子预测力随市场风格切换明显漂移，故趋势技术维度按ADX强度独立分档、方向仅作风险提示。点击个股进入详细分析。排名仅为基于公开数据的短线概率统计，不构成投资建议；不预测具体涨幅。历史快照保存在本机，最多留存30个交易日。</div>';
    body.innerHTML = html;
  },

  // ---------- 页面加载时渲染最新快照 ----------
  renderLatest() {
    const body = document.getElementById('nextDayBody');
    if (!body) return;
    const snaps = this._loadSnapshots();
    if (snaps.length === 0) return; // 保留HTML中的默认提示
    // v4.4 P28: 跳过周末快照，展示最近的交易日预测
    const nonTradingFiltered = (typeof AutoVerify !== 'undefined' && AutoVerify._filterNonTradingSnaps)
      ? AutoVerify._filterNonTradingSnaps(snaps) : snaps;
    if (nonTradingFiltered.length === 0) return;
    this._renderList(nonTradingFiltered[0]);
  },

  // ---------- v4.4 P15: 首页板块热度榜 ----------
  async _renderSectorHeatBar() {
    const scroller = document.getElementById('sectorHeatScroller');
    if (!scroller) return;
    scroller.innerHTML = '<div class="loading-pulse" style="padding:16px;font-size:12px">加载中...</div>';

    try {
      // 优先用行业板块排行（真实数据），失败降级到从快照取
      let sectors = [];
      try {
        sectors = await DataAPI.fetchSectorRank(20);
      } catch (e) { console.warn('板块热度榜：行业板块获取失败', e); }

      if (sectors.length === 0) {
        // 降级：从本地快照取热门行业
        const snaps = this._loadSnapshots();
        if (snaps.length > 0 && snaps[0].hotIndustries) {
          sectors = snaps[0].hotIndustries.map(h => ({
            name: h.name,
            changePct: h.avgChg || 0,
            mainFlow: h.totalFlow || 0,
            turnoverPct: h.avgTurnover || 0,
            upCount: h.upCount || 0,
            downCount: h.downCount || 0,
            code: 'snap_' + h.name
          }));
        }
      }

      if (sectors.length === 0) {
        scroller.innerHTML = '<div style="padding:16px;font-size:12px;color:var(--text-muted)">暂无板块数据</div>';
        return;
      }

      // 取昨日快照用于持续性判断
      const snaps = this._loadSnapshots();
      const prevSnap = snaps[1] || snaps[0] || null;
      const prevMap = {};
      if (prevSnap && prevSnap.hotIndustries) {
        prevSnap.hotIndustries.forEach(h => { prevMap[h.name] = h; });
      }

      // 计算每个板块的三维热度分
      const heatSectors = sectors.map((sec, idx) => {
        const prev = prevMap[sec.name] || null;
        const heat = DataAPI.calcSectorHeatScore(sec, { prevSector: prev });
        return { ...sec, heat, rank: idx + 1 };
      }).sort((a, b) => b.heat.totalScore - a.heat.totalScore);

      const top8 = heatSectors.slice(0, 8);

      let html = '';
      top8.forEach(sec => {
        const heatScore = sec.heat.totalScore;
        // 热度颜色：红→黄→绿
        let heatColor = '#ff6b6b';
        if (heatScore < 60) heatColor = '#ffd93d';
        if (heatScore < 40) heatColor = '#6bcb77';
        const chgColor = sec.changePct >= 0 ? 'var(--color-up)' : 'var(--color-down)';
        const flowStr = Utils.formatAmount(Math.abs(sec.mainFlow || 0));
        const flowDir = (sec.mainFlow || 0) >= 0 ? '流入' : '流出';
        const flowColor = (sec.mainFlow || 0) >= 0 ? 'var(--color-up)' : 'var(--color-down)';

        html += '<div class="sector-heat-card" onclick="NextDayPrediction._showSectorPopup(\'' + sec.code + '\',\'' + sec.name.replace(/'/g, '\\\'') + '\')">'
          + '<div class="shc-header">'
          +   '<span class="shc-name" title="' + sec.name + '">' + sec.name + '</span>'
          +   '<span class="shc-chg" style="color:' + chgColor + '">' + (sec.changePct >= 0 ? '+' : '') + sec.changePct.toFixed(2) + '%</span>'
          + '</div>'
          + '<div class="shc-flow" style="color:' + flowColor + '">主力' + flowDir + flowStr + '</div>'
          // 三维进度条
          + '<div class="shc-heat-bars">'
          +   '<div class="shc-bar-row"><span class="shc-bar-label">资金</span><div class="shc-bar-bg"><div class="shc-bar-fill" style="width:' + (sec.heat.fundScore / 40 * 100) + '%;background:linear-gradient(90deg,#ff6b6b,#ffa502)"></div></div><span class="shc-bar-val">' + sec.heat.fundScore + '/40</span></div>'
          +   '<div class="shc-bar-row"><span class="shc-bar-label">情绪</span><div class="shc-bar-bg"><div class="shc-bar-fill" style="width:' + (sec.heat.sentimentScore / 30 * 100) + '%;background:linear-gradient(90deg,#ffa502,#ffd93d)"></div></div><span class="shc-bar-val">' + sec.heat.sentimentScore + '/30</span></div>'
          +   '<div class="shc-bar-row"><span class="shc-bar-label">趋势</span><div class="shc-bar-bg"><div class="shc-bar-fill" style="width:' + (sec.heat.trendScore / 30 * 100) + '%;background:linear-gradient(90deg,#00d4ff,#6bcb77)"></div></div><span class="shc-bar-val">' + sec.heat.trendScore + '/30</span></div>'
          + '</div>'
          + '<div class="shc-score-row">'
          +   '<span class="shc-total-label">热度分</span>'
          +   '<span class="shc-total-val" style="color:' + heatColor + '">' + heatScore + '</span>'
          +   '<span class="shc-rank-badge">TOP' + sec.rank + '</span>'
          + '</div>'
          + '</div>';
      });

      scroller.innerHTML = html;
    } catch (e) {
      console.warn('[板块热度榜] 渲染失败:', e);
      scroller.innerHTML = '<div style="padding:16px;font-size:12px;color:var(--text-muted)">加载失败</div>';
    }
  },

  // ---------- v4.4 P15: 板块热度卡片点击弹出板块内个股 ----------
  _sectorPopupVisible: false,
  async _showSectorPopup(sectorCode, sectorName) {
    // 移除已有浮层
    const old = document.getElementById('sectorHeatPopup');
    if (old) old.remove();

    const popup = document.createElement('div');
    popup.id = 'sectorHeatPopup';
    popup.className = 'sector-heat-popup';
    popup.innerHTML = '<div class="shp-header"><span class="shp-title">' + sectorName + ' · 成分股TOP5</span><button class="shp-close" onclick="document.getElementById(\'sectorHeatPopup\').remove()">✕</button></div>'
      + '<div class="shp-body"><div class="loading-pulse">加载中...</div></div>';
    document.body.appendChild(popup);

    try {
      let stocks = [];
      if (sectorCode.startsWith('snap_')) {
        stocks = []; // 快照模式下无成分股数据
      } else {
        stocks = await DataAPI.fetchSectorStocks(sectorCode, 5);
      }
      const body = popup.querySelector('.shp-body');
      if (!stocks || stocks.length === 0) {
        body.innerHTML = '<div style="padding:16px;font-size:12px;color:var(--text-muted);text-align:center">暂无成分股数据</div>';
        return;
      }
      let html = '';
      stocks.forEach(s => {
        const chgColor = s.changePct >= 0 ? 'var(--color-up)' : 'var(--color-down)';
        html += '<div class="shp-stock" onclick="NextDayPrediction._closeSectorPopup();App.analyzeStock(\'' + s.code + '\')">'
          + '<div class="shp-stock-name">' + s.name + IndexMember.tagHtml(s.code, { compact: true }) + '</div>'
          + '<div class="shp-stock-code">' + s.rawCode + '</div>'
          + '<div class="shp-stock-chg" style="color:' + chgColor + '">' + (s.changePct >= 0 ? '+' : '') + s.changePct.toFixed(2) + '%</div>'
          + '</div>';
      });
      body.innerHTML = html;
    } catch (e) {
      console.warn('板块成分股加载失败:', e);
      const body = popup.querySelector('.shp-body');
      if (body) body.innerHTML = '<div style="padding:16px;font-size:12px;color:var(--text-muted);text-align:center">加载失败</div>';
    }
  },
  _closeSectorPopup() {
    const p = document.getElementById('sectorHeatPopup');
    if (p) p.remove();
  },

  // ---------- 隔日核实 ----------
  async verifyAll() {
    const snaps = this._loadSnapshots();
    if (snaps.length === 0) {
      Utils.toast ? Utils.toast('还没有保存过排名，请先扫描生成') : null;
      return;
    }
    const body = document.getElementById('nextDayBody');
    body.innerHTML = '<div class="loading-pulse">正在拉取最新行情核实昨日排名...</div>';

    const today = this._todayStr();
    // v5.14: 优先未核实快照；已核实但存在"股票级漏核实"的，作为补漏快照重新选中
    let target = snaps.find(x => x.date <= today && (x.verified !== true || Utils.countPendingStocks(x) > 0));
    if (!target) {
      this._renderList(snaps[0]);
      // v5.11: 带原因提示
      const unverified = snaps.filter(x => x.verified !== true);
      const futureSnaps = unverified.filter(x => x.date > today);
      if (futureSnaps.length > 0) {
        const nearest = futureSnaps.sort((a,b) => a.date.localeCompare(b.date))[0];
        Utils.toast ? Utils.toast('有 ' + futureSnaps.length + ' 个快照目标日未到（最近：' + (nearest.baseDate||'?') + '→' + nearest.date + '）') : null;
      } else {
        Utils.toast ? Utils.toast('暂无待核实的排名（今日快照需等下一交易日）') : null;
      }
      return;
    }

    // v5.14: 补漏模式标记（快照级已核实，仅补齐个别未核实股票）
    const _isTopUp = (target.verified === true);
    // v5.11: 动态K线条数（按baseDate与今天的日差计算）
    const _vaBaseDate = target.baseDate || target.date;
    const _vaDayDiff = Math.max(1, Math.ceil((Date.parse(today) - Date.parse(_vaBaseDate)) / 86400000));
    const _vaKCount = Math.min(60, Math.max(10, Math.ceil(_vaDayDiff * 0.75) + 5));
    const list = target.stocks || [];
    const _vaPendingBefore = Utils.countPendingStocks(target);
    const batchSize = 10;
    for (let i = 0; i < list.length; i += batchSize) {
      const batch = list.slice(i, i + batchSize);
      await Promise.all(batch.map(async (s) => {
        try {
          // v5.14: 已核实股票不再重复请求（补漏模式只对未核实的发请求）
          // v5.15: 已放弃重试的股票直接跳过（不再发请求）
          if (!s || s.verified === true || s.verifyGaveUp === true) return;
          const pct = await Utils.resolveNextChange(s.code, _vaBaseDate, _vaKCount);
          if (pct !== null) { s.nextChangePct = pct; s.verified = true; }
        } catch (e) { /* 单只失败不影响整体 */ }
        // v5.15: 补漏止损——尝试后仍未核实则累计失败次数
        Utils.markVerifyFail(s);
      }));
    }

    // v5.14: hit/resolved 按全量已核实股票重算（补漏后统计不会被漏算股票拉低）
    const _vaDone = list.filter(st => st && st.verified === true);
    const hit = _vaDone.filter(st => (st.nextChangePct || 0) > 0).length;
    const resolved = _vaDone.length;

    if (resolved === 0) {
      // v5.11: 打印诊断信息到控制台
      const _vaSampleKlines = await (async () => { try { const kl = await DataAPI.fetchKline((list[0]||{}).code||'sh000001', 5); return kl||[]; } catch(e) { return []; } })();
      console.warn('[verifyAll] resolved=0, 基准日:' + _vaBaseDate + ', 目标日:' + target.date + ', 系统日期:' + today + ', K线条数:' + _vaKCount + ', K线日期范围:' + (_vaSampleKlines.length > 0 ? _vaSampleKlines[0].date + '~' + _vaSampleKlines[_vaSampleKlines.length-1].date : '空'));
      body.innerHTML = '<div class="empty-tip">次日行情尚未更新（非交易时间或数据延迟），请在交易时段或收盘后再核实。<br><br>最近一次排名基准日：' + _vaBaseDate + '（目标日 ' + target.date + '）</div>';
      return;
    }

    target.verified = true;
    target.hitCount = hit;
    target.resolvedCount = resolved;
    target.winRate = Math.round(hit / resolved * 100);
    target.verifyDate = this._todayStr();
    target.pendingCount = Utils.countPendingStocks(target);   // v5.14: 供UI显示待补核实数
    this._saveSnapshots(snaps);
    this._renderList(target);
    if (_isTopUp) {
      console.log('[核实补漏] 快照', _vaBaseDate, '补核', Math.max(0, _vaPendingBefore - target.pendingCount), '只');
      Utils.toast ? Utils.toast('补漏核实完成：已补齐' + Math.max(0, _vaPendingBefore - target.pendingCount) + '只，仍剩' + target.pendingCount + '只待补核实') : null;
    } else {
      Utils.toast ? Utils.toast('核实完成：' + hit + '/' + resolved + ' 只次日收涨，胜率' + target.winRate + '%') : null;
    }
  },

  // ---------- v4.4 P4: 历史验证台账 ----------
  async verifyAllPending() {
    const snaps = this._loadSnapshots();
    const today = this._todayStr();
    // v4.4 P27 / v5.14: 目标日已过才可核实；快照级已核实但存在股票级漏核实的，纳入补漏队列
    const pending = snaps.filter(s => {
      const due = s.baseDate ? (s.date <= today) : true;
      if (!due) return false;
      if (s.verified !== true) return true;
      return Utils.countPendingStocks(s) > 0;
    });
    if (pending.length === 0) {
      // v5.11: 带原因提示
      const unverified = snaps.filter(s => s.verified !== true);
      const futureSnaps = unverified.filter(s => {
        if (s.baseDate) return s.date > today;
        return s.date > today;
      });
      if (futureSnaps.length > 0) {
        const nearest = futureSnaps.sort((a,b) => a.date.localeCompare(b.date))[0];
        Utils.toast ? Utils.toast('有 ' + futureSnaps.length + ' 个快照目标日未到（最近：' + (nearest.baseDate||'?') + '→' + nearest.date + '）') : null;
      } else if (unverified.length > 0) {
        Utils.toast ? Utils.toast('有 ' + unverified.length + ' 个快照已到期但K线数据可能缺失') : null;
      } else {
        Utils.toast ? Utils.toast('所有排名都已核实') : null;
      }
      return;
    }
    // 关闭弹窗
    this.closeLedger();
    const body = document.getElementById('nextDayBody');
    body.innerHTML = '<div class="loading-pulse">正在批量核实 ' + pending.length + ' 个交易日的排名...</div>';

    let totalHit = 0, totalResolved = 0, topUpStocks = 0;
    for (let si = 0; si < pending.length; si++) {
      const target = pending[si];
      const displayDate = target.baseDate ? target.baseDate + '→' + target.date : ('→' + target.date);
      body.innerHTML = '<div class="loading-pulse">核实中：' + displayDate + '（' + (si + 1) + '/' + pending.length + '）</div>';
      const _isTopUp = (target.verified === true);
      const _pendingBefore = Utils.countPendingStocks(target);
      // v5.11: 动态K线条数
      const _vapBase = target.baseDate || target.date;
      const _vapDayDiff = Math.max(1, Math.ceil((Date.parse(today) - Date.parse(_vapBase)) / 86400000));
      const _vapKCount = Math.min(60, Math.max(10, Math.ceil(_vapDayDiff * 0.75) + 5));
      const list = target.stocks || [];
      const batchSize = 10;
      for (let i = 0; i < list.length; i += batchSize) {
        const batch = list.slice(i, i + batchSize);
        await Promise.all(batch.map(async (s) => {
          try {
            // v5.14: 已核实股票不再重复请求
            // v5.15: 已放弃重试的股票直接跳过
            if (!s || s.verified === true || s.verifyGaveUp === true) return;
            const pct = await Utils.resolveNextChange(s.code, _vapBase, _vapKCount);
            if (pct !== null) { s.nextChangePct = pct; s.verified = true; }
          } catch (e) { /* 单只失败不影响 */ }
          // v5.15: 补漏止损
          Utils.markVerifyFail(s);
        }));
      }
      // v5.14: 按全量已核实股票重算统计
      const _vapDone = list.filter(st => st && st.verified === true);
      const hit = _vapDone.filter(st => (st.nextChangePct || 0) > 0).length;
      const resolved = _vapDone.length;
      if (resolved > 0) {
        target.verified = true;
        target.hitCount = hit;
        target.resolvedCount = resolved;
        target.winRate = Math.round(hit / resolved * 100);
        target.verifyDate = this._todayStr();
        target.pendingCount = Utils.countPendingStocks(target);
        totalHit += hit;
        totalResolved += resolved;
        if (_isTopUp) {
          const _fixed = Math.max(0, _pendingBefore - target.pendingCount);
          topUpStocks += _fixed;
          console.log('[核实补漏] 快照', _vapBase, '补核', _fixed, '只');
        }
      }
    }
    this._saveSnapshots(snaps);
    // 重新打开台账
    const updated = this._loadSnapshots();
    this._renderList(updated[0] || { stocks: [] });
    this.showLedger();
    if (totalResolved === 0 && pending.length > 0) {
      // v5.11: 打印诊断
      const _vapDiag = pending[0];
      const _vapDiagBase = _vapDiag.baseDate || _vapDiag.date;
      console.warn('[verifyAllPending] resolved=0, 系统日期:' + today + ', 快照基准日:' + _vapDiagBase + ', 目标日:' + _vapDiag.date + ', 快照数:' + pending.length);
      Utils.toast ? Utils.toast('核实未成功：K线数据获取异常，请稍后重试') : null;
    } else {
      Utils.toast ? Utils.toast('批量核实完成：共' + totalHit + '/' + totalResolved + '只收涨') : null;
    }
  },

  showLedger() {
    const snaps = this._loadSnapshots();
    // v4.4 P28: 过滤掉周末快照（仅显示过滤，不删除数据）
    const filtered = (typeof AutoVerify !== 'undefined' && AutoVerify._filterNonTradingSnaps)
      ? AutoVerify._filterNonTradingSnaps(snaps) : snaps;
    if (filtered.length === 0) {
      Utils.toast ? Utils.toast('暂无历史排名，请先生成') : null;
      return;
    }
    // 创建弹窗
    let overlay = document.getElementById('nd-ledger-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'nd-ledger-overlay';
      overlay.className = 'modal-overlay';
      overlay.onclick = (e) => { if (e.target === overlay) this.closeLedger(); };
      document.body.appendChild(overlay);
    }
    overlay.innerHTML = this._renderLedger(filtered);
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  },

  closeLedger() {
    const overlay = document.getElementById('nd-ledger-overlay');
    if (overlay) overlay.style.display = 'none';
    document.body.style.overflow = '';
  },

  _ledgerTab: 'verify',

  switchLedgerTab(tab) {
    this._ledgerTab = tab;
    const snaps = this._loadSnapshots();
    // v4.4 P28: 过滤周末快照
    const filtered = (typeof AutoVerify !== 'undefined' && AutoVerify._filterNonTradingSnaps)
      ? AutoVerify._filterNonTradingSnaps(snaps) : snaps;
    const overlay = document.getElementById('nd-ledger-overlay');
    if (overlay) overlay.innerHTML = this._renderLedger(filtered);
  },

  _renderLedger(snaps) {
    const tab = this._ledgerTab || 'verify';
    const verifiedSnaps = snaps.filter(s => s.verified === true);
    const totalWinRate = verifiedSnaps.length
      ? Math.round(verifiedSnaps.reduce((sum, s) => sum + (s.winRate || 0), 0) / verifiedSnaps.length)
      : 0;

    let html = '<div class="modal-card ledger-modal">';
    html += '<div class="modal-header">';
    html += '<span>📊 历史验证台账</span>';
    html += '<div style="display:flex;gap:6px;align-items:center">';
    html += '<button onclick="event.stopPropagation();NextDayPrediction.closeLedger();NextDayPrediction.showModelDiagnostic()" style="padding:4px 8px;font-size:11px;background:rgba(255,213,79,0.12);border:1px solid rgba(255,213,79,0.3);color:#ffd54f;border-radius:4px;cursor:pointer">🔬 模型诊断</button>';
    html += '<button class="modal-close" onclick="NextDayPrediction.closeLedger()">✕</button>';
    html += '</div></div>';
    // v5.1: 副标题说明图标含义
    html += '<div style="font-size:11px;color:var(--text-muted);padding:0 16px 4px;text-align:center">🔮=预测基准日 🎯=次日准确率核实日</div>';
    // Tab 切换
    html += '<div class="ledger-tabs">';
    html += '<div class="ledger-tab' + (tab === 'verify' ? ' active' : '') + '" onclick="NextDayPrediction.switchLedgerTab(\'verify\')">📈 胜率统计</div>';
    html += '<div class="ledger-tab' + (tab === 'ic' ? ' active' : '') + '" onclick="NextDayPrediction.switchLedgerTab(\'ic\')">🧪 因子IC</div>';
    html += '<div class="ledger-tab' + (tab === 'stock' ? ' active' : '') + '" onclick="NextDayPrediction.switchLedgerTab(\'stock\')">🔍 单股回溯</div>';
    html += '</div>';
    html += '<div class="ledger-body">';

    if (tab === 'verify') {
      html += this._renderVerifyTab(snaps, verifiedSnaps, totalWinRate);
    } else if (tab === 'ic') {
      html += this._renderIcTab(snaps);
    } else {
      html += this._renderStockTab(snaps);
    }

    html += '</div></div>';
    return html;
  },

  _renderVerifyTab(snaps, verifiedSnaps, totalWinRate) {
    const stats = this._calcTierStats(snaps);
    // v5.17: 「事后补算」快照（backfilled）胜率不计入「平均胜率」口径，单列灰字提示
    const _ndBfVerified = (snaps || []).filter(s => s.verified === true && s.backfilled === true);
    const _ndRateVerified = (verifiedSnaps || []).filter(s => s.backfilled !== true);
    const _ndAvgRate = (_ndBfVerified.length > 0)
      ? (_ndRateVerified.length > 0
        ? Math.round(_ndRateVerified.reduce((a, s) => a + (s.winRate || 0), 0) / _ndRateVerified.length)
        : 0)
      : totalWinRate;
    let html = '';
    // 统计概览卡片
    html += '<div class="ledger-stats-row">';
    html += '<div class="ledger-stat-card"><div class="ls-num">' + snaps.length + '</div><div class="ls-label">累计交易日</div></div>';
    html += '<div class="ledger-stat-card"><div class="ls-num">' + verifiedSnaps.length + '</div><div class="ls-label">已核实</div></div>';
    html += '<div class="ledger-stat-card"><div class="ls-num" style="color:#00e676">' + _ndAvgRate + '%</div><div class="ls-label">平均胜率</div></div>';
    html += '</div>';
    if (_ndBfVerified.length > 0) {
      html += '<div style="font-size:10px;color:#8a8e9b;text-align:center;padding:2px 0 4px;line-height:1.5">⚠️ 另有 '
        + _ndBfVerified.length + ' 个「事后补算」快照已核实，其基准日行情为事后推算，胜率不计入上方平均胜率，仅供单日参考</div>';
    }

    // 档位胜率
    html += '<div class="ledger-section-title">📈 档位胜率统计</div>';
    html += '<div class="tier-stats">';
    const tiers = [
      { key: 'high', label: '高概率 (80+)', color: '#ff5252' },
      { key: 'highMid', label: '较高概率 (65-80)', color: '#ff9800' },
      { key: 'mid', label: '中等概率 (50-65)', color: '#00d4ff' },
    ];
    tiers.forEach(t => {
      const st = stats[t.key];
      const rate = st.total > 0 ? Math.round(st.win / st.total * 100) : 0;
      html += '<div class="tier-stat-item">';
      html += '<div class="tier-stat-label" style="color:' + t.color + '">' + t.label + '</div>';
      html += '<div class="tier-stat-bar"><div class="tier-stat-fill" style="width:' + rate + '%;background:' + t.color + '"></div></div>';
      html += '<div class="tier-stat-num">' + st.win + '/' + st.total + ' · ' + rate + '%</div>';
      html += '</div>';
    });
    html += '</div>';

    // 待核实提示 + 批量核实按钮（v5.14: 增加"股票级补漏"统计；v5.15: 区分已停止重试）
    const pending = snaps.filter(s => s.verified !== true);
    const _ndTopUpSnaps = snaps.filter(s => s.verified === true && Utils.countPendingStocks(s) > 0);
    const _ndTopUpCount = _ndTopUpSnaps.reduce((a, s) => a + Utils.countPendingStocks(s), 0);
    const _ndGaveUpCount = snaps.reduce((a, s) => a + Utils.countGaveUpStocks(s), 0);
    if (pending.length > 0 || _ndTopUpCount > 0 || _ndGaveUpCount > 0) {
      const _ndTips = [];
      if (pending.length > 0) _ndTips.push(pending.length + '个交易日待核实');
      if (_ndTopUpCount > 0) _ndTips.push('<span style="color:#ff9800">' + _ndTopUpSnaps.length + '个快照含' + _ndTopUpCount + '只待补核实</span>');
      if (_ndGaveUpCount > 0) _ndTips.push('<span style="color:#8a8e9b">' + _ndGaveUpCount + ' 只数据缺失，已停止重试</span>');
      html += '<div style="margin:8px 0 12px;display:flex;gap:8px;align-items:center">';
      html += '<span style="font-size:11px;color:var(--text-muted)">⏳ ' + _ndTips.join(' · ') + '</span>';
      if (pending.length > 0 || _ndTopUpCount > 0) {
        html += '<button onclick="NextDayPrediction.verifyAllPending()" class="btn-primary" style="flex:1;padding:8px 12px;font-size:12px;background:rgba(0,230,118,0.15);border:1px solid rgba(0,230,118,0.4);color:#00e676">一键核实全部'
          + (_ndTopUpCount > 0 ? '（含 ' + _ndTopUpCount + ' 只补漏）' : '')
          + '</button>';
      }
      html += '</div>';
    }
    // 最近交易日列表
    html += '<div class="ledger-section-title">📅 历史排名（' + snaps.length + '个交易日）</div>';
    html += '<div class="ledger-list">';
    snaps.forEach((s, idx) => {
      const isVerified = s.verified === true;
      const wr = s.winRate || 0;
      const total = s.resolvedCount || (s.stocks ? s.stocks.length : 0);
      html += '<div class="ledger-item" onclick="NextDayPrediction._showSnapshotFromLedger(' + idx + ')">';
      // v5.1: 统一日期标注——预测基准日 + 核实目标日
      const _ndBase = s.baseDate || '';
      const _ndTarget = s.date;
      html += '<div class="ledger-date nd-ledger-dates">';
      if (_ndBase) {
        html += '<div class="nd-date-predict">🔮 预测 ' + _ndBase.slice(5) + '</div>';
      }
      html += '<div class="nd-date-verify">🎯 核实 ' + _ndTarget.slice(5) + '</div>';
      html += '</div>';
      html += '<div class="ledger-info">';
      html += '<span class="ledger-count">' + (s.stocks ? s.stocks.length : 0) + '只</span>';
      if (s.marketTag) html += '<span class="ledger-tag">🌡 ' + s.marketTag + '</span>';
      // v5.14: 待补核实徽标
      const _ndItemPending = Utils.countPendingStocks(s);
      if (_ndItemPending > 0) html += '<span class="ledger-tag" style="color:#ff9800;border-color:rgba(255,152,0,0.45)">⚠️ ' + _ndItemPending + '只待补</span>';
      // v5.15: 已停止重试徽标
      const _ndItemGaveUp = Utils.countGaveUpStocks(s);
      if (_ndItemGaveUp > 0) html += '<span class="ledger-tag" style="color:#8a8e9b;border-color:rgba(138,142,155,0.45)">' + _ndItemGaveUp + '只数据缺失</span>';
      // v5.17: 事后补算徽标（与短线榜 v5.16 口径一致）
      if (s.backfilled === true) html += '<span class="ledger-tag" style="color:#8a8e9b;border-color:rgba(138,142,155,0.45)">⚠️ 事后补算</span>';
      html += '</div>';
      if (isVerified) {
        const wrColor = wr >= 70 ? '#00e676' : wr >= 50 ? '#ff9800' : '#ff5252';
        html += '<div class="ledger-winrate" style="color:' + wrColor + '">✅ ' + wr + '%</div>';
      } else {
        html += '<div class="ledger-winrate" style="color:#8a8e9b">⏳ 待核实</div>';
      }
      html += '</div>';
    });
    html += '</div>';
    html += '<div style="font-size:11px;color:var(--text-muted);text-align:center;padding:12px 0 4px;line-height:1.6">数据全部保存在本机，最多留存30个交易日，可点击任意日期查看详细排名及核实结果</div>';
    return html;
  },

  // ---------- v4.4 P5: 六维因子IC分析 ----------
  _calcIcAnalysis(snaps) {
    const dimDefs = [
      { key: 'capital', name: '资金面', icon: '💰' },
      { key: 'volume', name: '量价筹码', icon: '📊' },
      { key: 'trend', name: '趋势技术', icon: '📈' },
      { key: 'momentum', name: '位置动量', icon: '🚀' },
      { key: 'sector', name: '板块共振', icon: '🏷' },
      { key: 'dragon', name: '龙虎榜催化', icon: '🐉' },
      { key: 'total', name: '总分', icon: '🎯' },
    ];
    const samples = [];
    snaps.forEach(snap => {
      if (snap.verified !== true) return;
      (snap.stocks || []).forEach(s => {
        if (s.verified !== true || s.nextChangePct == null) return;
        const dims = s.dims || {};
        samples.push({
          capital: dims.capital || 0,
          volume: dims.volume || 0,
          trend: dims.trend || 0,
          momentum: dims.momentum || 0,
          sector: dims.sector || 0,
          dragon: dims.dragon || 0,
          total: s.score || 0,
          ret: s.nextChangePct || 0,
        });
      });
    });

    const result = {};
    dimDefs.forEach(d => {
      const vals = samples.map(s => s[d.key]);
      const rets = samples.map(s => s.ret);
      const ic = this._spearmanCorr(vals, rets);
      const sortedIdx = vals.map((v, i) => i).sort((a, b) => vals[b] - vals[a]);
      const topN = Math.max(1, Math.floor(samples.length * 0.3));
      const topIdx = sortedIdx.slice(0, topN);
      const botIdx = sortedIdx.slice(-topN);
      const topWin = topIdx.filter(i => rets[i] > 0).length;
      const botWin = botIdx.filter(i => rets[i] > 0).length;
      const topAvg = topIdx.reduce((sum, i) => sum + rets[i], 0) / (topIdx.length || 1);
      const botAvg = botIdx.reduce((sum, i) => sum + rets[i], 0) / (botIdx.length || 1);
      result[d.key] = {
        name: d.name, icon: d.icon,
        ic: ic,
        icAbs: Math.abs(ic),
        totalSamples: samples.length,
        topWinRate: topIdx.length ? Math.round(topWin / topIdx.length * 100) : 0,
        botWinRate: botIdx.length ? Math.round(botWin / botIdx.length * 100) : 0,
        topAvgRet: topAvg,
        botAvgRet: botAvg,
        spread: topAvg - botAvg,
      };
    });
    result._sorted = dimDefs.map(d => d.key).sort((a, b) => result[b].icAbs - result[a].icAbs);
    return result;
  },

  _spearmanCorr(x, y) {
    const n = Math.min(x.length, y.length);
    if (n < 3) return 0;
    const rankX = this._rankArray(x);
    const rankY = this._rankArray(y);
    let sum = 0;
    for (let i = 0; i < n; i++) sum += (rankX[i] - rankY[i]) ** 2;
    return 1 - 6 * sum / (n * (n * n - 1));
  },

  _rankArray(arr) {
    const sorted = arr.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
    const ranks = new Array(arr.length);
    let i = 0;
    while (i < sorted.length) {
      let j = i;
      while (j < sorted.length && sorted[j].v === sorted[i].v) j++;
      const avg = (i + j - 1) / 2 + 1;
      for (let k = i; k < j; k++) ranks[sorted[k].i] = avg;
      i = j;
    }
    return ranks;
  },


  // ---------- v4.4 P33: 六维维度IC深度分析（Pearson + 分档胜率 + TOP10贡献度） ----------
  _calcFactorICAnalysis(snaps) {
    const dimDefs = [
      { key: 'capital', name: '资金面', icon: '💰', baseWeight: 25 },
      { key: 'volume', name: '量价筹码', icon: '📊', baseWeight: 32 },
      { key: 'trend', name: '趋势技术', icon: '📈', baseWeight: 29 },
      { key: 'momentum', name: '位置动量', icon: '🚀', baseWeight: 22 },
      { key: 'sector', name: '板块共振', icon: '🏷', baseWeight: 24 },
      { key: 'dragon', name: '龙虎榜催化', icon: '🐉', baseWeight: 12 },
    ];
    const samples = [];
    snaps.forEach(snap => {
      if (snap.verified !== true) return;
      (snap.stocks || []).forEach(s => {
        if (s.verified !== true || s.nextChangePct == null) return;
        const dims = s.dims || {};
        samples.push({
          capital: dims.capital || 0, volume: dims.volume || 0,
          trend: dims.trend || 0, momentum: dims.momentum || 0,
          sector: dims.sector || 0, dragon: dims.dragon || 0,
          total: s.score || 0, ret: s.nextChangePct || 0,
          name: s.name || '', code: s.code || ''
        });
      });
    });
    if (samples.length < 5) return { totalSamples: samples.length, dims: {}, suggestions: [], tooFew: true };

    // Pearson相关系数
    const pearson = (xs, ys) => {
      const n = xs.length;
      if (n < 3) return 0;
      const mx = xs.reduce((a,b) => a+b, 0) / n;
      const my = ys.reduce((a,b) => a+b, 0) / n;
      let num = 0, dx = 0, dy = 0;
      for (let i = 0; i < n; i++) {
        const xi = xs[i] - mx, yi = ys[i] - my;
        num += xi * yi; dx += xi * xi; dy += yi * yi;
      }
      const denom = Math.sqrt(dx * dy);
      return denom > 0 ? num / denom : 0;
    };

    // 分档胜率
    const bins = [[0,30],[30,50],[50,65],[65,80],[80,100]];
    const binLabels = ['0-30','30-50','50-65','65-80','80-100'];

    const result = { totalSamples: samples.length, dims: {}, suggestions: [], tooFew: false };
    const rets = samples.map(s => s.ret);

    dimDefs.forEach(d => {
      const vals = samples.map(s => s[d.key]);
      const ic = pearson(vals, rets);
      // 分档统计
      const tierStats = bins.map((bin, bi) => {
        const matched = samples.filter(s => s[d.key] >= bin[0] && s[d.key] < bin[1]);
        if (matched.length === 0) return { label: binLabels[bi], count: 0, winRate: 0, avgRet: 0 };
        const wins = matched.filter(s => s.ret > 0).length;
        const avgR = matched.reduce((a,s) => a + s.ret, 0) / matched.length;
        return { label: binLabels[bi], count: matched.length, winRate: Math.round(wins/matched.length*100), avgRet: avgR };
      });
      // TOP10贡献度
      const sorted = [...samples].sort((a,b) => b[d.key] - a[d.key]);
      const top10 = sorted.slice(0, Math.min(10, sorted.length));
      const top10Wins = top10.filter(s => s.ret > 0).length;
      const top10AvgRet = top10.reduce((a,s) => a + s.ret, 0) / top10.length;

      result.dims[d.key] = {
        name: d.name, icon: d.icon, baseWeight: d.baseWeight,
        ic: ic, tierStats,
        top10WinRate: Math.round(top10Wins / top10.length * 100),
        top10AvgRet: top10AvgRet
      };
      // 建议
      if (ic < 0.05 && ic >= -0.05) {
        result.suggestions.push({ dim: d.name, icon: d.icon, level: 'weak', msg: d.name + '维度IC偏低（' + (ic*100).toFixed(1) + '%），预测力弱，建议降低权重' });
      } else if (ic < 0) {
        result.suggestions.push({ dim: d.name, icon: d.icon, level: 'negative', msg: d.name + '维度IC为负（' + (ic*100).toFixed(1) + '%），存在反向预测，建议反转使用或剔除' });
      } else if (ic > 0.15) {
        result.suggestions.push({ dim: d.name, icon: d.icon, level: 'strong', msg: d.name + '维度IC较高（' + (ic*100).toFixed(1) + '%），预测力强，可考虑提高权重' });
      }
    });

    // 总分IC
    const totalVals = samples.map(s => s.total);
    result.totalIC = pearson(totalVals, rets);
    result.suggestions.sort((a,b) => {
      const order = { negative: 0, weak: 1, strong: 2 };
      return (order[a.level] || 3) - (order[b.level] || 3);
    });
    return result;
  },

  // ---------- v4.4 P33: 渲染IC深度分析弹窗 ----------
  showModelDiagnostic() {
    const snaps = this._loadSnapshots();
    const verifiedSnaps = snaps.filter(s => s.verified === true);
    if (verifiedSnaps.length === 0) {
      Utils.toast ? Utils.toast('暂无已核实数据，请先核实历史排名') : null;
      return;
    }
    const analysis = this._calcFactorICAnalysis(snaps);
    if (analysis.tooFew) {
      Utils.toast ? Utils.toast('已核实样本不足（需至少5只），请继续积累数据') : null;
      return;
    }

    let overlay = document.getElementById('nd-diagnostic-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'nd-diagnostic-overlay';
      overlay.className = 'modal-overlay';
      overlay.onclick = (e) => { if (e.target === overlay) this.closeModelDiagnostic(); };
      document.body.appendChild(overlay);
    }

    let html = '<div class="modal-card" style="max-width:520px;max-height:85vh;overflow-y:auto">';
    html += '<div class="modal-header"><span>🔬 模型诊断 - 六维IC深度分析</span>';
    html += '<button class="modal-close" onclick="NextDayPrediction.closeModelDiagnostic()">✕</button></div>';
    html += '<div style="padding:12px">';

    // 概览
    html += '<div style="font-size:11px;color:var(--text-muted);margin-bottom:10px;line-height:1.6">';
    html += '基于 ' + analysis.totalSamples + ' 只已核实样本，Pearson相关系数分析。总分IC=' + (analysis.totalIC * 100).toFixed(1) + '%</div>';

    // 六维条形雷达图（CSS模拟）
    html += '<div style="margin:12px 0">';
    html += '<div style="font-size:13px;font-weight:600;margin-bottom:8px">📊 六维IC条形图</div>';
    const dimKeys = ['capital','volume','trend','momentum','sector','dragon'];
    const maxIC = Math.max(0.3, ...dimKeys.map(k => Math.abs(analysis.dims[k].ic)));
    dimKeys.forEach(k => {
      const d = analysis.dims[k];
      const ic = d.ic;
      const barW = Math.min(100, Math.round(Math.abs(ic) / maxIC * 80));
      const icColor = ic >= 0.15 ? '#00e676' : ic >= 0.05 ? '#ffd54f' : ic >= 0 ? '#ff9800' : '#ff5252';
      const barBg = ic >= 0 ? 'linear-gradient(90deg,' + icColor + ',' + icColor + '88)' : 'linear-gradient(90deg,#ff5252,#ff525288)';
      html += '<div style="display:flex;align-items:center;margin:4px 0;gap:6px">';
      html += '<span style="width:70px;font-size:11px;text-align:right">' + d.icon + d.name + '</span>';
      html += '<div style="flex:1;height:16px;background:rgba(255,255,255,0.05);border-radius:4px;overflow:hidden">';
      html += '<div style="width:' + barW + '%;height:100%;background:' + barBg + ';border-radius:4px;transition:width 0.3s"></div>';
      html += '</div>';
      html += '<span style="width:55px;font-size:10px;color:' + icColor + '">' + (ic >= 0 ? '+' : '') + (ic * 100).toFixed(1) + '%</span>';
      html += '</div>';
    });
    html += '</div>';

    // 分档胜率表
    html += '<div style="font-size:13px;font-weight:600;margin:12px 0 8px">📈 各维度分档胜率</div>';
    html += '<div style="overflow-x:auto">';
    html += '<table style="width:100%;border-collapse:collapse;font-size:10px">';
    html += '<tr style="border-bottom:1px solid var(--border-color)"><th style="padding:4px;text-align:left">维度</th>';
    ['0-30','30-50','50-65','65-80','80-100'].forEach(l => {
      html += '<th style="padding:4px;text-align:center">' + l + '</th>';
    });
    html += '<th style="padding:4px;text-align:center">TOP10</th></tr>';
    dimKeys.forEach(k => {
      const d = analysis.dims[k];
      html += '<tr style="border-bottom:1px solid var(--border-color)">';
      html += '<td style="padding:4px">' + d.icon + d.name + '</td>';
      d.tierStats.forEach(ts => {
        const wrColor = ts.winRate >= 60 ? '#00e676' : ts.winRate >= 50 ? '#ffd54f' : ts.winRate >= 40 ? '#ff9800' : '#ff5252';
        html += '<td style="padding:4px;text-align:center;color:' + wrColor + '">' + (ts.count > 0 ? ts.winRate + '%(' + ts.count + ')' : '-') + '</td>';
      });
      const t10Color = d.top10WinRate >= 60 ? '#00e676' : d.top10WinRate >= 50 ? '#ffd54f' : '#ff5252';
      html += '<td style="padding:4px;text-align:center;color:' + t10Color + ';font-weight:600">' + d.top10WinRate + '%</td>';
      html += '</tr>';
    });
    html += '</table></div>';

    // 优化建议
    if (analysis.suggestions.length > 0) {
      html += '<div style="font-size:13px;font-weight:600;margin:12px 0 8px">💡 优化建议</div>';
      analysis.suggestions.forEach(s => {
        const bgColor = s.level === 'strong' ? 'rgba(0,230,118,0.1)' : s.level === 'weak' ? 'rgba(255,152,0,0.1)' : 'rgba(255,82,82,0.1)';
        const borderColor = s.level === 'strong' ? 'rgba(0,230,118,0.3)' : s.level === 'weak' ? 'rgba(255,152,0,0.3)' : 'rgba(255,82,82,0.3)';
        const icon = s.level === 'strong' ? '✅' : s.level === 'weak' ? '⚠️' : '❌';
        html += '<div style="padding:8px 10px;margin:4px 0;background:' + bgColor + ';border:1px solid ' + borderColor + ';border-radius:6px;font-size:11px;line-height:1.5">';
        html += icon + ' ' + s.msg + '</div>';
      });
    }

    // 市场自适应说明
    html += '<div style="margin-top:12px;padding:10px;background:rgba(0,212,255,0.06);border:1px solid rgba(0,212,255,0.2);border-radius:8px;font-size:11px;line-height:1.6;color:var(--text-muted)">';
    html += '🔄 <b>市场状态自适应</b>已启用：当大盘情绪低迷（上涨家数<40%）时，自动提高资金面和筹码面权重（+15%）；当大盘情绪高涨（上涨家数>60%）时，自动提高动量和板块共振权重（+15%）。调整幅度控制在±20%以内。</div>';

    html += '</div></div>';
    overlay.innerHTML = html;
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  },

  closeModelDiagnostic() {
    const overlay = document.getElementById('nd-diagnostic-overlay');
    if (overlay) overlay.style.display = 'none';
    document.body.style.overflow = '';
  },

  _renderIcTab(snaps) {
    const verifiedCount = snaps.filter(s => s.verified === true).length;
    let html = '';
    html += '<div class="ledger-section-title">🧪 六维因子信息系数（IC）分析</div>';
    if (verifiedCount === 0) {
      html += '<div class="empty-tip">暂无已核实数据，请先核实历史排名后再查看因子IC分析</div>';
      return html;
    }
    const analysis = this._calcIcAnalysis(snaps);
    const totalSamples = analysis.total.totalSamples;
    html += '<div style="font-size:11px;color:var(--text-muted);margin-bottom:10px;line-height:1.6">基于 ' + totalSamples + ' 只已核实样本（' + verifiedCount + ' 个交易日），计算各维度分数与次日涨跌幅的秩相关系数（Spearman IC）。IC 绝对值越大，因子预测力越强；正值表示正相关。</div>';

    html += '<div class="ic-rank-list">';
    analysis._sorted.forEach((key, rankIdx) => {
      const a = analysis[key];
      const icVal = a.ic;
      const icColor = icVal >= 0 ? '#ff4757' : '#00e676';
      const barW = Math.min(100, Math.round(a.icAbs * 500));
      html += '<div class="ic-rank-item">';
      html += '<div class="ic-rank-header">';
      html += '<span class="ic-rank-no" style="color:' + (rankIdx < 2 ? '#ffd54f' : '#8a8e9b') + '">#' + (rankIdx + 1) + '</span>';
      html += '<span class="ic-rank-name">' + a.icon + ' ' + a.name + '</span>';
      html += '<span class="ic-rank-val" style="color:' + icColor + '">IC=' + (icVal * 100).toFixed(1) + '%</span>';
      html += '</div>';
      html += '<div class="ic-bar-track"><div class="ic-bar-fill" style="width:' + barW + '%;background:' + icColor + '"></div></div>';
      html += '<div class="ic-rank-meta">';
      html += '<span>高分组胜率：<b style="color:#00e676">' + a.topWinRate + '%</b> vs 低分组：<b style="color:#ff5252">' + a.botWinRate + '%</b></span>';
      html += '<span>收益差：<b style="color:' + (a.spread >= 0 ? '#ff4757' : '#00e676') + '">' + (a.spread >= 0 ? '+' : '') + a.spread.toFixed(2) + '%</b></span>';
      html += '</div>';
      html += '</div>';
    });
    html += '</div>';

    html += '<div style="font-size:10px;color:var(--text-muted);text-align:center;padding:8px 0 4px;line-height:1.5">注：样本量较少时 IC 波动较大，建议累计 10+ 个交易日后再参考。因子排名用于后续模型迭代优化方向。</div>';

    // ===== v4.4-P13: 量化因子分档胜率统计 =====
    html += '<div class="ledger-section-title">📊 量化因子分档胜率</div>';
    const quantResult = this._calcQuantFactorStats(snaps);

    // 资金撬动效率
    html += '<div class="quant-factor-block">';
    html += '<div class="quant-factor-title">💰 资金撬动效率（主力净流入/流通市值）</div>';
    html += this._renderQuantFactorTable(quantResult.leverage);
    html += '</div>';

    // 5日振幅
    html += '<div class="quant-factor-block">';
    html += '<div class="quant-factor-title">📐 5日振幅（波动特征）</div>';
    html += this._renderQuantFactorTable(quantResult.amplitude);
    html += '</div>';

    // 换手率健康度
    html += '<div class="quant-factor-block">';
    html += '<div class="quant-factor-title">🔄 换手率健康度（流动性）</div>';
    html += this._renderQuantFactorTable(quantResult.turnover);
    html += '</div>';

    return html;
  },

  // ---------- v4.4 P13: 量化因子分档统计 ----------
  _calcQuantFactorStats(snaps) {
    const samples = [];
    snaps.forEach(snap => {
      if (snap.verified !== true) return;
      (snap.stocks || []).forEach(s => {
        if (s.verified !== true || s.nextChangePct == null) return;
        const qf = s._quantFilter || {};
        // 资金撬动效率：mainFlow / 流通市值
        const mainFlow = s.mainFlow || 0;
        const mktCap = qf.marketCap || 0;
        let leverage = 0;
        if (mktCap > 0) leverage = mainFlow / (mktCap * 1e8) * 100;
        samples.push({
          ret: s.nextChangePct || 0,
          leverage: leverage,
          amplitude: qf.amplitude5d || 0,
          turnover: qf.turnoverRate || 0
        });
      });
    });

    const buildStats = (items, key, bins) => {
      return bins.map(bin => {
        const matched = items.filter(it => {
          const v = it[key];
          if (bin.min !== undefined && bin.min !== null && v < bin.min) return false;
          if (bin.max !== undefined && bin.max !== null && v >= bin.max) return false;
          return true;
        });
        const total = matched.length;
        const win = matched.filter(x => x.ret > 0).length;
        const avgRet = total ? matched.reduce((s, x) => s + x.ret, 0) / total : 0;
        const winRate = total ? Math.round(win / total * 100) : 0;
        return { label: bin.label, total, win, winRate, avgRet };
      });
    };

    return {
      leverage: buildStats(samples, 'leverage', [
        { label: '> 2%', min: 2 },
        { label: '1-2%', min: 1, max: 2 },
        { label: '0.5-1%', min: 0.5, max: 1 },
        { label: '< 0.5%', max: 0.5 }
      ]),
      amplitude: buildStats(samples, 'amplitude', [
        { label: '< 8%', max: 8 },
        { label: '8-15%', min: 8, max: 15 },
        { label: '15-20%', min: 15, max: 20 },
        { label: '20-25%', min: 20, max: 25 },
        { label: '> 25%', min: 25 }
      ]),
      turnover: buildStats(samples, 'turnover', [
        { label: '< 1%', max: 1 },
        { label: '1-3%', min: 1, max: 3 },
        { label: '3-8%', min: 3, max: 8 },
        { label: '8-12%', min: 8, max: 12 },
        { label: '12-15%', min: 12, max: 15 },
        { label: '> 15%', min: 15 }
      ])
    };
  },

  _renderQuantFactorTable(rows) {
    let html = '<table class="quant-factor-table">';
    html += '<thead><tr><th>分档</th><th>样本数</th><th>胜率</th><th>平均涨跌幅</th></tr></thead>';
    html += '<tbody>';
    rows.forEach(r => {
      if (r.total < 10) {
        html += '<tr><td>' + r.label + '</td><td colspan="3" style="text-align:center;color:var(--text-muted)">样本不足（' + r.total + '），待累计</td></tr>';
      } else {
        const retColor = r.avgRet >= 0 ? '#ff4757' : '#00e676';
        const wrColor = r.winRate >= 60 ? '#00e676' : r.winRate >= 50 ? '#ff9800' : '#ff5252';
        html += '<tr>';
        html += '<td>' + r.label + '</td>';
        html += '<td>' + r.total + '</td>';
        html += '<td style="color:' + wrColor + '">' + r.winRate + '%</td>';
        html += '<td style="color:' + retColor + '">' + (r.avgRet >= 0 ? '+' : '') + r.avgRet.toFixed(2) + '%</td>';
        html += '</tr>';
      }
    });
    html += '</tbody></table>';
    return html;
  },

  // ---------- v4.4 P5: 单股历史回溯 ----------
  _backtrackInput: '',
  _backtrackCode: null,

  setBacktrackInput(val) {
    this._backtrackInput = val;
  },

  doBacktrack() {
    const val = (this._backtrackInput || '').trim();
    if (!val) { Utils.toast ? Utils.toast('请输入股票代码或名称') : null; return; }
    let code = Utils.normalizeCode(val);
    if (!code) code = DataAPI.findCodeByName(val);
    if (!code) { Utils.toast ? Utils.toast('未找到该股票') : null; return; }
    this._backtrackCode = code;
    const snaps = this._loadSnapshots();
    // v4.4 P28: 过滤周末快照
    const filtered = (typeof AutoVerify !== 'undefined' && AutoVerify._filterNonTradingSnaps)
      ? AutoVerify._filterNonTradingSnaps(snaps) : snaps;
    const overlay = document.getElementById('nd-ledger-overlay');
    if (overlay) overlay.innerHTML = this._renderLedger(filtered);
  },

  _calcStockBacktest(snaps, code) {
    const hits = [];
    snaps.forEach(snap => {
      const s = (snap.stocks || []).find(x => x.code === code);
      if (s) hits.push({ snap, stock: s });
    });
    if (hits.length === 0) return null;
    const verified = hits.filter(h => h.stock.verified === true);
    const winCount = verified.filter(h => (h.stock.nextChangePct || 0) > 0).length;
    const avgRet = verified.length
      ? verified.reduce((sum, h) => sum + (h.stock.nextChangePct || 0), 0) / verified.length
      : 0;
    const maxRet = verified.length ? Math.max(...verified.map(h => h.stock.nextChangePct || 0)) : 0;
    const minRet = verified.length ? Math.min(...verified.map(h => h.stock.nextChangePct || 0)) : 0;
    const avgScore = hits.reduce((sum, h) => sum + (h.stock.score || 0), 0) / hits.length;
    return {
      code,
      name: hits[0].stock.name || code,
      totalHits: hits.length,
      verifiedCount: verified.length,
      winCount,
      winRate: verified.length ? Math.round(winCount / verified.length * 100) : 0,
      avgRet,
      maxRet,
      minRet,
      avgScore: Math.round(avgScore),
      hits: hits,
    };
  },

  _renderStockTab(snaps) {
    let html = '';
    html += '<div class="ledger-section-title">🔍 单股上榜历史回溯</div>';
    html += '<div style="font-size:11px;color:var(--text-muted);margin-bottom:10px;line-height:1.6">输入股票代码/名称，查询其近30个交易日内在次日榜的上榜次数、得分变化及次日实际表现。</div>';
    html += '<div class="backtrack-input-row">';
    html += '<input id="backtrackInput" type="text" placeholder="输入股票代码或名称，如 600519 / 贵州茅台" oninput="NextDayPrediction.setBacktrackInput(this.value)" onkeydown="if(event.key===\'Enter\')NextDayPrediction.doBacktrack()" class="backtrack-input">';
    html += '<button onclick="NextDayPrediction.doBacktrack()" class="btn-primary" style="padding:8px 14px;font-size:12px">查询</button>';
    html += '</div>';

    if (this._backtrackCode) {
      const result = this._calcStockBacktest(snaps, this._backtrackCode);
      if (!result) {
        html += '<div class="empty-tip">近30个交易日内该股票未进入次日榜TOP10</div>';
      } else {
        html += '<div class="backtrack-summary">';
        html += '<div class="backtrack-sum-header">📌 ' + result.name + IndexMember.tagHtml(result.code) + '（' + result.code + '）</div>';
        html += '<div class="ledger-stats-row" style="margin-top:10px;margin-bottom:0">';
        html += '<div class="ledger-stat-card"><div class="ls-num">' + result.totalHits + '</div><div class="ls-label">上榜次数</div></div>';
        html += '<div class="ledger-stat-card"><div class="ls-num" style="color:#00e676">' + result.winRate + '%</div><div class="ls-label">次日胜率</div></div>';
        html += '<div class="ledger-stat-card"><div class="ls-num" style="color:' + (result.avgRet >= 0 ? '#ff4757' : '#00e676') + '">' + (result.avgRet >= 0 ? '+' : '') + result.avgRet.toFixed(2) + '%</div><div class="ls-label">平均涨幅</div></div>';
        html += '</div>';
        html += '<div style="display:flex;gap:8px;margin-top:8px;font-size:11px;color:var(--text-secondary);flex-wrap:wrap">';
        html += '<span>最大次日涨幅：<b style="color:#ff4757">+' + result.maxRet.toFixed(2) + '%</b></span>';
        html += '<span>最大次日跌幅：<b style="color:#00e676">' + result.minRet.toFixed(2) + '%</b></span>';
        html += '<span>均值得分：<b>' + result.avgScore + '</b></span>';
        html += '</div>';
        html += '</div>';

        html += '<div class="ledger-section-title" style="margin-top:14px">📋 上榜明细</div>';
        html += '<div class="ledger-list">';
        result.hits.forEach(h => {
          const s = h.stock;
          const isV = s.verified === true;
          const chgColor = isV ? ((s.nextChangePct || 0) >= 0 ? '#ff4757' : '#00e676') : '#8a8e9b';
          html += '<div class="backtrack-item" onclick="NextDayPrediction._showSnapshotFromBacktrack(\'' + h.snap.date + '\')">';
          html += '<div class="bt-date">' + h.snap.date + '</div>';
          html += '<div class="bt-info">';
          html += '<span class="bt-score" style="color:' + s.level.color + '">🎯 ' + s.score + '分</span>';
          if (s.industry) html += '<span class="bt-ind">' + s.industry + '</span>';
          html += '</div>';
          if (isV) {
            html += '<div class="bt-ret" style="color:' + chgColor + '">' + ((s.nextChangePct || 0) >= 0 ? '+' : '') + s.nextChangePct.toFixed(2) + '%</div>';
          } else {
            html += '<div class="bt-ret" style="color:#8a8e9b">⏳ 待核实</div>';
          }
          html += '</div>';
        });
        html += '</div>';
      }
    }
    return html;
  },

  _showSnapshotFromBacktrack(date) {
    const snaps = this._loadSnapshots();
    const idx = snaps.findIndex(s => s.date === date);
    if (idx < 0) return;
    this.closeLedger();
    const snap = snaps[idx];
    this._renderList(snap);
    const body = document.getElementById('nextDayBody');
    if (body) body.scrollTop = 0;
    Utils.toast ? Utils.toast('已展示 ' + date + ' 排名') : null;
  },

  _calcTierStats(snaps) {
    const result = {
      high: { win: 0, total: 0 },      // 80+
      highMid: { win: 0, total: 0 },   // 65-80
      mid: { win: 0, total: 0 },       // 50-65
    };
    snaps.forEach(snap => {
      if (snap.verified !== true) return;
      (snap.stocks || []).forEach(s => {
        if (s.verified !== true) return;
        const sc = s.score || 0;
        let tier = null;
        if (sc >= 80) tier = 'high';
        else if (sc >= 65) tier = 'highMid';
        else if (sc >= 50) tier = 'mid';
        if (!tier) return;
        result[tier].total++;
        if ((s.nextChangePct || 0) > 0) result[tier].win++;
      });
    });
    return result;
  },

  // ---------- v4.4 P14: 六维分数档位胜率统计（合并次日榜+短线榜） ----------
  _calcScoreBucketStats() {
    const ndSnaps = (typeof NextDayPrediction !== 'undefined' ? NextDayPrediction._loadSnapshots() : []);
    const stSnaps = (typeof ShortTermLedger !== 'undefined' ? ShortTermLedger._loadSnapshots() : []);
    const allSnaps = [...ndSnaps, ...stSnaps];

    const buckets = [
      { label: '90-100', min: 90, max: Infinity, total: 0, win: 0, retSum: 0 },
      { label: '80-89', min: 80, max: 90, total: 0, win: 0, retSum: 0 },
      { label: '70-79', min: 70, max: 80, total: 0, win: 0, retSum: 0 },
      { label: '60-69', min: 60, max: 70, total: 0, win: 0, retSum: 0 },
      { label: '50-59', min: 50, max: 60, total: 0, win: 0, retSum: 0 },
      { label: '<50', min: -Infinity, max: 50, total: 0, win: 0, retSum: 0 },
    ];

    allSnaps.forEach(snap => {
      if (snap.verified !== true) return;
      (snap.stocks || []).forEach(s => {
        if (s.verified !== true || s.nextChangePct == null) return;
        const sc = s.score || 0;
        for (const b of buckets) {
          if (sc >= b.min && sc < b.max) {
            b.total++;
            if (s.nextChangePct > 0) b.win++;
            b.retSum += s.nextChangePct;
            break;
          }
        }
      });
    });

    // 计算胜率和平均涨跌幅
    return buckets.map(b => ({
      label: b.label,
      total: b.total,
      win: b.win,
      winRate: b.total > 0 ? Math.round(b.win / b.total * 100) : 0,
      avgRet: b.total > 0 ? b.retSum / b.total : 0
    }));
  },

  _showSnapshotFromLedger(idx) {
    const snaps = this._loadSnapshots();
    // v4.4 P28: 过滤周末快照（与台账列表保持一致）
    const filtered = (typeof AutoVerify !== 'undefined' && AutoVerify._filterNonTradingSnaps)
      ? AutoVerify._filterNonTradingSnaps(snaps) : snaps;
    const snap = filtered[idx];
    if (!snap) return;
    this.closeLedger();
    // 渲染该日排名
    this._renderList(snap);
    // 滚动到顶部
    const body = document.getElementById('nextDayBody');
    if (body) body.scrollTop = 0;
    Utils.toast ? Utils.toast('已展示 ' + snap.date + ' 排名') : null;
  },
};

// ============================================================
// 11.6 ShortTermLedger - 短线潜力榜历史验证台账（v4.4 P6）
// ============================================================
const ShortTermLedger = {
  STORAGE_KEY: 'zhigu_shortterm_snapshots',
  MAX_SNAPSHOTS: 30,
  _ledgerTab: 'verify',
  _backtrackInput: '',
  _backtrackCode: null,
  _expandedIdx: null,

  // ---------- 存储 ----------
  _loadSnapshots() {
    try { return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || []; }
    catch (e) { return []; }
  },
  _saveSnapshots(list) {
    try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, this.MAX_SNAPSHOTS))); }
    catch (e) { console.warn('短线快照保存失败', e); }
  },
  _todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },
  /** v5.1: 获取快照的预测基准日（选股日） */
  _getBaseDate(snap) {
    return snap.baseDate || snap.date || '';
  },
  /** v5.1: 获取快照的核实目标日（下一交易日） */
  _getTargetDate(snap) {
    if (snap.targetDate) return snap.targetDate;
    const base = this._getBaseDate(snap);
    if (!base) return '';
    try {
      if (typeof NextDayPrediction !== 'undefined' && NextDayPrediction._nextTradingDayStr) {
        return NextDayPrediction._nextTradingDayStr(base);
      }
    } catch (e) { /* 降级返回空 */ }
    return '';
  },

  /** v5.16: 时间戳格式化为 HH:MM（台账版本行展示用） */
  _fmtHM(ts) {
    if (!ts) return '--:--';
    try {
      const d = new Date(ts);
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    } catch (e) { return '--:--'; }
  },
  // ---------- 保存当日快照（v5.16：定稿 + 版本机制，彻底替换失效的 v4.4 P41） ----------
  saveSnapshot(topStocks, topSectors, fallbackMode, afterClose, baseDate, extra) {
    const today = baseDate || this._todayStr();
    const nowTs = Date.now();
    const isBackfill = !!(extra && extra.backfilled);
    const stocks = (topStocks || []).map(s => ({
      code: s.code, name: s.name, price: s.price, changePct: s.changePct,
      sectorName: s.sectorName || '', total: s.total || 0,
      capitalScore: s.capitalScore || 0, sectorScore: s.sectorScore || 0,
      policyScore: s.policyScore || 0, newsScore: s.newsScore || 0,
      quantScore: s.quantScore || 0, probTag: s.probTag || '',
      category: s.category || '', verified: null, nextChangePct: null
    }));
    // v5.16: 同交易日已有快照 → 允许覆盖，但版本号递增、保留首次定稿时间、记录上一版代码
    const prev = this._loadSnapshots().find(x => (x.baseDate || x.date) === today) || null;
    let rev = 1;
    let finalizedAt = nowTs;
    let createdAt = nowTs;
    let prevCodes = null;
    const carry = {};
    if (prev) {
      prevCodes = (prev.stocks || []).map(s => s.code);
      rev = (prev.rev || 1) + 1;
      finalizedAt = prev.finalizedAt || prev.ts || nowTs;
      createdAt = prev.createdAt || prev.ts || nowTs;
      // 榜单代码集合完全没变时，沿用已有核实结果，避免刷新把核实成果冲掉
      const _prevKey = prevCodes.slice().sort().join(',');
      const _newKey = stocks.map(s => s.code).sort().join(',');
      if (prev.verified === true && _prevKey === _newKey) {
        const _vMap = {};
        (prev.stocks || []).forEach(ps => { _vMap[ps.code] = { verified: ps.verified, nextChangePct: ps.nextChangePct }; });
        stocks.forEach(s => { if (_vMap[s.code]) { s.verified = _vMap[s.code].verified; s.nextChangePct = _vMap[s.code].nextChangePct; } });
        carry.verified = true;
        carry.winRate = prev.winRate;
        carry.hitCount = prev.hitCount;
        carry.resolvedCount = prev.resolvedCount;
        carry.verifyDate = prev.verifyDate;
        carry.verifiedAt = prev.verifiedAt;
        carry.pendingCount = prev.pendingCount;
      }
    }
    const snapshot = {
      date: today,
      baseDate: today,
      targetDate: (typeof NextDayPrediction !== 'undefined' && NextDayPrediction._nextTradingDayStr) ? NextDayPrediction._nextTradingDayStr(today) : '',
      ts: nowTs,
      createdAt: createdAt,
      updatedAt: nowTs,
      rev: rev,
      finalizedAt: finalizedAt,
      prevCodes: prevCodes,
      topSectors: topSectors || [],
      fallbackMode: fallbackMode || 'normal',
      afterClose: !!afterClose,
      backfilled: isBackfill,
      backfilledAt: isBackfill ? nowTs : null,
      stocks: stocks
    };
    Object.keys(carry).forEach(k => { snapshot[k] = carry[k]; });
    if (rev > 1) console.log('[ShortTermLedger] v5.16: 同交易日快照覆盖 date=' + today + ' rev=' + rev);
    if (isBackfill) console.log('[ShortTermLedger] v5.16: 事后补算快照 date=' + today + '（胜率不计入整体胜率）');
    const snaps = this._loadSnapshots().filter(x => (x.baseDate || x.date) !== today);
    snaps.unshift(snapshot);
    this._saveSnapshots(snaps);
  },

  /** v5.16: 台账明细顶部「版本/定稿时间/补算」信息行 */
  _renderSnapshotVersionLine(s) {
    let html = '';
    const rev = s.rev || 1;
    const _finTs = s.finalizedAt || s.ts;
    const parts = ['第 ' + rev + ' 版'];
    parts.push('定稿 ' + this._fmtHM(_finTs));
    if (s.updatedAt && (s.updatedAt !== _finTs || rev > 1)) parts.push('最后更新 ' + this._fmtHM(s.updatedAt));
    html += '<div style="font-size:11px;color:var(--text-muted);padding:2px 0 0">🗂 ' + parts.join(' · ') + '</div>';
    if (rev > 1) {
      html += '<div style="font-size:11px;color:#ff9800;padding:2px 0 0">⚠️ 本日快照已更新 ' + (rev - 1) + ' 次（当前为第 ' + rev + ' 版，台账以本版为准）</div>';
    }
    if (s.backfilled) {
      html += '<div style="font-size:11px;color:#8a8e9b;padding:2px 0 0">⚠️ 事后补算（' + this._fmtHM(s.backfilledAt || s.ts) + ' 用当时可得行情推算），该快照胜率不计入「TOP10整体胜率」</div>';
    }
    return html;
  },

  /** v5.16: 台账明细顶部「与当前页面榜」对照行 */
  _renderSnapshotBoardCompare(s) {
    const snapBase = this._getBaseDate(s);
    let pageMeta = null;
    let pageCodes = [];
    try {
      if (typeof App !== 'undefined') {
        pageMeta = (typeof App._getShortTermBoardMeta === 'function') ? App._getShortTermBoardMeta() : null;
        pageCodes = (App._shortTermAll || []).map(x => x.code).filter(Boolean);
      }
    } catch (e) { /* 降级 */ }
    if (!pageCodes.length) {
      return '<div style="font-size:11px;color:#8a8e9b;padding:2px 0 0">ℹ️ 当前页面尚未加载短线榜，无法对照</div>';
    }
    const pageDate = (pageMeta && pageMeta.date) ? pageMeta.date : '';
    if (!pageDate || pageDate !== snapBase) {
      return '<div style="font-size:11px;color:#8a8e9b;padding:2px 0 0">ℹ️ 当前页面榜为 ' + (pageDate || '未知日期') + '，非本日快照</div>';
    }
    const snapCodes = (s.stocks || []).map(x => x.code).filter(Boolean);
    const snapSet = {};
    snapCodes.forEach(c => { snapSet[c] = 1; });
    const pageSet = {};
    pageCodes.forEach(c => { pageSet[c] = 1; });
    const pageOnly = pageCodes.filter(c => !snapSet[c]);
    const snapOnly = snapCodes.filter(c => !pageSet[c]);
    const same = snapCodes.filter(c => pageSet[c]).length;
    const diffN = Math.max(pageOnly.length, snapOnly.length);
    if (diffN === 0) {
      return '<div style="font-size:11px;color:#00e676;padding:2px 0 0">✅ 与当前页面榜一致（' + same + '/' + snapCodes.length + ' 只相同）</div>';
    }
    const _short = (arr) => arr.map(c => String(c).replace(/^(sh|sz|bj)/, '').toUpperCase()).join('、');
    let html = '<div style="font-size:11px;color:#ff9800;padding:2px 0 0">⚠️ 与当前页面榜有 ' + diffN + ' 只不同';
    if (pageOnly.length) html += '；页面独有：' + _short(pageOnly);
    if (snapOnly.length) html += '；快照独有：' + _short(snapOnly);
    html += '（' + same + '/' + snapCodes.length + ' 只相同）</div>';
    return html;
  },

  // ---------- 弹窗控制 ----------
  showLedger() {
    const snaps = this._loadSnapshots();
    // v4.4 P28: 过滤掉周末快照（仅显示过滤，不删除数据）
    const filtered = (typeof AutoVerify !== 'undefined' && AutoVerify._filterNonTradingSnaps)
      ? AutoVerify._filterNonTradingSnaps(snaps) : snaps;
    if (filtered.length === 0) {
      Utils.toast ? Utils.toast('暂无历史快照，请先加载短线榜') : null;
      return;
    }
    let overlay = document.getElementById('st-ledger-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'st-ledger-overlay';
      overlay.className = 'modal-overlay st-ledger-overlay';
      overlay.onclick = (e) => { if (e.target === overlay) this.closeLedger(); };
      document.body.appendChild(overlay);
    }
    overlay.innerHTML = this._renderLedger(filtered);
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  },

  closeLedger() {
    const overlay = document.getElementById('st-ledger-overlay');
    if (overlay) overlay.style.display = 'none';
    document.body.style.overflow = '';
  },

  switchLedgerTab(tab) {
    this._ledgerTab = tab;
    const snaps = this._loadSnapshots();
    // v4.4 P28: 过滤周末快照
    const filtered = (typeof AutoVerify !== 'undefined' && AutoVerify._filterNonTradingSnaps)
      ? AutoVerify._filterNonTradingSnaps(snaps) : snaps;
    const overlay = document.getElementById('st-ledger-overlay');
    if (overlay) overlay.innerHTML = this._renderLedger(filtered);
  },

  // ---------- 渲染 ----------
  _renderLedger(snaps) {
    const tab = this._ledgerTab || 'verify';
    // v5.16: 「事后补算」快照不计入整体胜率口径
    const verifiedSnaps = snaps.filter(s => s.verified === true && s.backfilled !== true);
    const totalWinRate = verifiedSnaps.length
      ? Math.round(verifiedSnaps.reduce((sum, s) => sum + (s.winRate || 0), 0) / verifiedSnaps.length)
      : 0;

    let html = '<div class="modal-card ledger-modal st-ledger-modal">';
    html += '<div class="modal-header">';
    html += '<span>📊 短线潜力历史台账</span>';
    html += '<button class="modal-close" onclick="ShortTermLedger.closeLedger()">✕</button>';
    html += '</div>';
    // v5.1: 副标题说明图标含义
    html += '<div style="font-size:11px;color:var(--text-muted);padding:0 16px 4px;text-align:center">🔮=预测基准日 🎯=次日准确率核实日</div>';
    html += '<div class="ledger-tabs">';
    html += '<div class="ledger-tab' + (tab === 'verify' ? ' active' : '') + '" onclick="ShortTermLedger.switchLedgerTab(\'verify\')">📋 台账明细</div>';
    html += '<div class="ledger-tab' + (tab === 'stock' ? ' active' : '') + '" onclick="ShortTermLedger.switchLedgerTab(\'stock\')">🔍 单股回溯</div>';
    html += '</div>';
    html += '<div class="ledger-body">';

    if (tab === 'verify') {
      html += this._renderVerifyTab(snaps, verifiedSnaps, totalWinRate);
    } else {
      html += this._renderStockTab(snaps);
    }

    html += '</div></div>';
    return html;
  },

  _renderVerifyTab(snaps, verifiedSnaps, totalWinRate) {
    // v5.16: 「事后补算」快照（backfilled）胜率不计入「TOP10整体胜率」口径，单列提示
    const verifiedAll = snaps.filter(s => s.verified === true);
    const verifiedForRate = verifiedAll.filter(s => s.backfilled !== true);
    const backfilledVerifiedCnt = verifiedAll.length - verifiedForRate.length;
    // TOP10整体胜率计算
    let totalHit = 0, totalResolved = 0;
    if (verifiedForRate.length > 0) {
      verifiedForRate.forEach(s => { totalHit += (s.hitCount || 0); totalResolved += (s.resolvedCount || 0); });
    }
    const overallRate = totalResolved > 0 ? Math.round(totalHit / totalResolved * 100) : 0;

    let html = '';
    // 紧凑统计卡片
    html += '<div class="ledger-stats-row st-ledger-stats">';
    html += '<div class="ledger-stat-card"><div class="ls-num">' + snaps.length + '</div><div class="ls-label">累计交易日</div></div>';
    html += '<div class="ledger-stat-card"><div class="ls-num">' + verifiedAll.length + '</div><div class="ls-label">已核实</div></div>';
    html += '<div class="ledger-stat-card"><div class="ls-num" style="color:#00e676">' + totalWinRate + '%</div><div class="ls-label">平均胜率</div></div>';
    html += '</div>';

    // 待核实提示 + 批量核实按钮（紧凑行，v5.14: 含股票级补漏；v5.15: 区分已停止重试）
    const pending = snaps.filter(s => s.verified !== true);
    const _stTopUpSnaps = snaps.filter(s => s.verified === true && Utils.countPendingStocks(s) > 0);
    const _stTopUpCount = _stTopUpSnaps.reduce((a, s) => a + Utils.countPendingStocks(s), 0);
    const _stGaveUpCount = snaps.reduce((a, s) => a + Utils.countGaveUpStocks(s), 0);
    if (pending.length > 0 || _stTopUpCount > 0 || _stGaveUpCount > 0) {
      const _stTips = [];
      if (pending.length > 0) _stTips.push(pending.length + '个交易日待核实');
      if (_stTopUpCount > 0) _stTips.push('<span style="color:#ff9800">' + _stTopUpSnaps.length + '个快照含' + _stTopUpCount + '只待补核实</span>');
      if (_stGaveUpCount > 0) _stTips.push('<span style="color:#8a8e9b">' + _stGaveUpCount + ' 只数据缺失，已停止重试</span>');
      html += '<div class="st-ledger-pending-bar">';
      html += '<span class="st-ledger-pending-tip">⏳ ' + _stTips.join(' · ') + '</span>';
      if (pending.length > 0 || _stTopUpCount > 0) {
        html += '<button onclick="ShortTermLedger.verifyAllPending()" class="btn-primary st-ledger-verify-btn">一键核实全部'
          + (_stTopUpCount > 0 ? '（含 ' + _stTopUpCount + ' 只补漏）' : '')
          + '</button>';
      }
      html += '</div>';
    }

    // 整体胜率小标签（已核实有数据时显示）
    if (verifiedForRate.length > 0) {
      html += '<div class="st-ledger-overall-bar">';
      html += '<span>🎯 TOP10整体胜率 <b style="color:#00e676">' + overallRate + '%</b></span>';
      html += '<span class="st-ledger-overall-sub">' + totalHit + '/' + totalResolved + ' 只次日收涨</span>';
      html += '</div>';
    }
    if (backfilledVerifiedCnt > 0) {
      html += '<div style="font-size:10px;color:#8a8e9b;text-align:center;padding:2px 0 4px;line-height:1.5">⚠️ 另有 ' + backfilledVerifiedCnt + ' 个「事后补算」快照已核实，其基准日行情为事后推算，胜率不计入上方整体胜率，仅供单日参考</div>';
    }

    // 历史日期列表（主体）
    html += '<div class="ledger-list st-ledger-list">';
    snaps.forEach((s, idx) => {
      const isVerified = s.verified === true;
      const wr = s.winRate || 0;
      const isExpanded = this._expandedIdx === idx;
      // 热门板块前2个
      const sectors = s.topSectors || [];
      const sectorTags = sectors.slice(0, 2).map(sec => {
        const name = typeof sec === 'string' ? sec : (sec.name || sec);
        return '<span class="ledger-tag st-sector-tag">🔥 ' + name + '</span>';
      }).join('');

      html += '<div class="ledger-item st-ledger-item' + (isExpanded ? ' expanded' : '') + '" onclick="ShortTermLedger._showSnapshotDetail(' + idx + ')">';
      html += '<div class="st-ledger-item-main">';
      // v5.1: 统一日期标注——预测基准日 + 核实目标日
      const _stBase = this._getBaseDate(s);
      const _stTarget = this._getTargetDate(s);
      html += '<div class="ledger-date st-ledger-dates">';
      html += '<div class="st-date-predict">🔮 预测 ' + (_stBase ? _stBase.slice(5) : s.date.slice(5)) + '</div>';
      if (_stTarget) { html += '<div class="st-date-verify">🎯 核实 ' + _stTarget.slice(5) + '</div>'; }
      html += '</div>';
      html += '<div class="ledger-info">';
      html += '<span class="ledger-count">' + (s.stocks ? s.stocks.length : 0) + '只</span>';
      if (s.fallbackMode && s.fallbackMode !== 'normal') {
        const modeTag = { concept: '🟡 概念', market: '🟠 全市场', static: '⚪ 静态' }[s.fallbackMode] || '';
        if (modeTag) html += '<span class="ledger-tag">' + modeTag + '</span>';
      }
      // v5.14: 待补核实徽标
      const _stItemPending = Utils.countPendingStocks(s);
      if (_stItemPending > 0) html += '<span class="ledger-tag" style="color:#ff9800;border-color:rgba(255,152,0,0.45)">⚠️ ' + _stItemPending + '只待补</span>';
      // v5.15: 已停止重试徽标
      const _stItemGaveUp = Utils.countGaveUpStocks(s);
      if (_stItemGaveUp > 0) html += '<span class="ledger-tag" style="color:#8a8e9b;border-color:rgba(138,142,155,0.45)">' + _stItemGaveUp + '只数据缺失</span>';
      html += sectorTags;
      html += '</div>';
      if (isVerified) {
        const wrColor = wr >= 70 ? '#00e676' : wr >= 50 ? '#ff9800' : '#ff5252';
        html += '<div class="ledger-winrate" style="color:' + wrColor + '">✅ ' + wr + '%</div>';
      } else {
        html += '<div class="ledger-winrate" style="color:#8a8e9b">⏳ 待核实</div>';
      }
      html += '<div class="st-ledger-expand-icon">' + (isExpanded ? '▲' : '▼') + '</div>';
      html += '</div>';

      // 展开的明细
      if (isExpanded) {
        html += '<div class="st-ledger-detail">';
        html += '<div class="st-ledger-detail-header">';
        html += '<span class="st-ledger-detail-date">📅 预测基准日 ' + this._getBaseDate(s) + ' · 次日(' + (this._getTargetDate(s) || '?') + ')核实 TOP10 完整榜单</span>';
        // v5.16: 版本/定稿时间/事后补算 信息行
        html += this._renderSnapshotVersionLine(s);
        // v5.16: 与当前页面榜对照行
        html += this._renderSnapshotBoardCompare(s);
        html += '<div style="font-size:10px;color:var(--text-muted);padding:2px 0 0">ℹ️ 下方名次为「综合分排名」（保存时按综合分降序），切换其他排序方式后页面名次会不同</div>';
        if (s.topSectors && s.topSectors.length > 0) {
          const allSectors = s.topSectors.map(sec => {
            const name = typeof sec === 'string' ? sec : (sec.name || sec);
            return '<span class="st-detail-sector-tag">🔥 ' + name + '</span>';
          }).join('');
          html += '<div class="st-ledger-detail-sectors">' + allSectors + '</div>';
        }
        html += '</div>';
        html += '<div class="st-ledger-detail-list">';
        (s.stocks || []).forEach((stock, sIdx) => {
          const rank = sIdx + 1;
          const rankCls = rank <= 3 ? 'top' + rank : '';
          const isV = stock.verified === true;
          const nextChg = stock.nextChangePct;
          const chgColor = isV
            ? ((nextChg || 0) >= 0 ? '#ff4757' : '#00e676')
            : '#8a8e9b';
          const chgStr = isV
            ? ((nextChg >= 0 ? '+' : '') + nextChg.toFixed(2) + '%')
            : '待核实';
          const score = stock.total || stock.score || 0;
          const scoreColor = rank <= 3 ? '#ff5252' : rank <= 6 ? '#ff9800' : '#00d4ff';

          html += '<div class="hot-stock-item st-card st-detail-stock-item" onclick="event.stopPropagation();App.analyzeStock(\'' + stock.code + '\')">';
          html += '<div class="rank ' + rankCls + '">' + rank + '</div>';
          html += '<div class="hs-info">';
          html += '<div class="hs-name">' + stock.name + IndexMember.tagHtml(stock.code, { compact: true }) + ' <span style="font-size:10px;color:var(--text-muted);font-weight:400">[' + (stock.sectorName || '-') + ']</span></div>';
          html += '<div class="hs-code">' + stock.code.replace(/^(sh|sz|bj)/, '').toUpperCase() + ' · 次日' + chgStr + '</div>';
          html += '</div>';
          html += '<div class="hs-score">';
          html += '<div class="hs-score-val" style="color:' + scoreColor + '">' + score + '</div>';
          html += '<div class="hs-score-label">得分</div>';
          html += '</div>';
          html += '<div class="st-detail-nextchg" style="color:' + chgColor + '">';
          html += '<div class="hs-price-val" style="color:' + chgColor + ';font-size:14px">' + (isV ? (nextChg >= 0 ? '+' : '') + nextChg.toFixed(2) + '%' : '—') + '</div>';
          html += '<div class="hs-score-label" style="font-size:10px">次日涨跌幅</div>';
          html += '</div>';
          html += '</div>';
        });
        html += '</div>';
        html += '</div>';
      }
      html += '</div>';
    });
    html += '</div>';
    html += '<div style="font-size:11px;color:var(--text-muted);text-align:center;padding:12px 0 4px;line-height:1.6">数据全部保存在本机，最多留存30个交易日，点击日期展开/收起当日TOP10明细</div>';
    return html;
  },

  // ---------- v4.4 P14: 六维分数档位胜率统计 ----------
  _renderScoreBuckets() {
    const buckets = NextDayPrediction._calcScoreBucketStats();
    let html = '';
    html += '<div class="ledger-section-title">📊 六维分数档位胜率（合并次日榜+短线榜）</div>';
    html += '<table class="score-bucket-table">';
    html += '<thead><tr><th>分数档</th><th>样本数</th><th>上涨数</th><th>胜率</th><th>平均涨跌幅</th></tr></thead>';
    html += '<tbody>';
    let hasData = false;
    buckets.forEach(b => {
      if (b.total > 0) hasData = true;
      if (b.total === 0) {
        html += '<tr><td>' + b.label + '</td><td colspan="4" style="text-align:center;color:var(--text-muted)">—</td></tr>';
      } else {
        const wrColor = b.winRate >= 60 ? '#ff5252' : b.winRate >= 40 ? '#ff9800' : '#00e676';
        const retColor = b.avgRet >= 0 ? '#ff4757' : '#00e676';
        html += '<tr>';
        html += '<td>' + b.label + '</td>';
        html += '<td>' + b.total + '</td>';
        html += '<td>' + b.win + '</td>';
        html += '<td style="color:' + wrColor + ';font-weight:600">' + b.winRate + '%</td>';
        html += '<td style="color:' + retColor + '">' + (b.avgRet >= 0 ? '+' : '') + b.avgRet.toFixed(2) + '%</td>';
        html += '</tr>';
      }
    });
    html += '</tbody></table>';
    if (!hasData) {
      html += '<div style="font-size:11px;color:var(--text-muted);text-align:center;padding:8px 0">暂无已核实数据，明日开盘后自动统计</div>';
    } else {
      html += '<div style="font-size:10px;color:var(--text-muted);text-align:center;padding:4px 0;line-height:1.5">注：所有已核实的次日榜和短线榜股票合并统计，均使用六维模型打分。胜率列：&gt;60%红色、&lt;40%绿色。</div>';
    }
    return html;
  },

  // ---------- v4.4 P14: 次日榜 vs 短线榜 胜率对比 ----------
  _renderRankCompareCard() {
    const calcTypeStats = (snaps) => {
      const verified = snaps.filter(s => s.verified === true);
      const hit = verified.reduce((sum, s) => sum + (s.hitCount || 0), 0);
      const resolved = verified.reduce((sum, s) => sum + (s.resolvedCount || 0), 0);
      return {
        days: verified.length,
        hit,
        resolved,
        rate: resolved > 0 ? Math.round(hit / resolved * 100) : 0
      };
    };
    const nd = calcTypeStats(NextDayPrediction._loadSnapshots());
    const st = calcTypeStats(ShortTermLedger._loadSnapshots());

    let html = '';
    html += '<div class="rank-compare-card">';
    html += '<div class="rank-compare-title">⚔️ 双榜胜率对比</div>';
    html += '<div class="rank-compare-grid">';

    html += '<div class="rank-compare-item">';
    html += '<div class="rc-label">🎯 次日榜</div>';
    html += '<div class="rc-rate" style="color:#00d4ff">' + nd.rate + '%</div>';
    html += '<div class="rc-sub">' + nd.hit + '/' + nd.resolved + '只 · ' + nd.days + '个交易日</div>';
    html += '</div>';

    html += '<div class="rank-compare-vs">VS</div>';

    html += '<div class="rank-compare-item">';
    html += '<div class="rc-label">⚡ 短线榜</div>';
    html += '<div class="rc-rate" style="color:#ff9800">' + st.rate + '%</div>';
    html += '<div class="rc-sub">' + st.hit + '/' + st.resolved + '只 · ' + st.days + '个交易日</div>';
    html += '</div>';

    html += '</div>';
    html += '</div>';
    return html;
  },

  _renderStockTab(snaps) {
    let html = '';
    html += '<div class="ledger-section-title">🔍 单股上榜历史回溯</div>';
    html += '<div style="font-size:11px;color:var(--text-muted);margin-bottom:10px;line-height:1.6">输入股票代码/名称，查询其近30个交易日内在短线潜力榜的上榜次数、得分及次日实际表现。</div>';
    html += '<div class="backtrack-input-row">';
    html += '<input id="stBacktrackInput" type="text" placeholder="输入股票代码或名称，如 600519 / 贵州茅台" oninput="ShortTermLedger.setBacktrackInput(this.value)" onkeydown="if(event.key===\'Enter\')ShortTermLedger.doBacktrack()" class="backtrack-input">';
    html += '<button onclick="ShortTermLedger.doBacktrack()" class="btn-primary" style="padding:8px 14px;font-size:12px">查询</button>';
    html += '</div>';

    if (this._backtrackCode) {
      const result = this._calcStockBacktest(snaps, this._backtrackCode);
      if (!result) {
        html += '<div class="empty-tip">近30个交易日内该股票未进入短线潜力榜TOP10</div>';
      } else {
        html += '<div class="backtrack-summary">';
        html += '<div class="backtrack-sum-header">📌 ' + result.name + IndexMember.tagHtml(result.code) + '（' + result.code + '）</div>';
        html += '<div class="ledger-stats-row" style="margin-top:10px;margin-bottom:0">';
        html += '<div class="ledger-stat-card"><div class="ls-num">' + result.totalHits + '</div><div class="ls-label">上榜次数</div></div>';
        html += '<div class="ledger-stat-card"><div class="ls-num" style="color:#00e676">' + result.winRate + '%</div><div class="ls-label">次日胜率</div></div>';
        html += '<div class="ledger-stat-card"><div class="ls-num" style="color:' + (result.avgRet >= 0 ? '#ff4757' : '#00e676') + '">' + (result.avgRet >= 0 ? '+' : '') + result.avgRet.toFixed(2) + '%</div><div class="ls-label">平均涨幅</div></div>';
        html += '</div>';
        if (result.verifiedCount > 0) {
          html += '<div style="display:flex;gap:8px;margin-top:8px;font-size:11px;color:var(--text-secondary);flex-wrap:wrap">';
          html += '<span>最大次日涨幅：<b style="color:#ff4757">+' + result.maxRet.toFixed(2) + '%</b></span>';
          html += '<span>最大次日跌幅：<b style="color:#00e676">' + result.minRet.toFixed(2) + '%</b></span>';
          html += '<span>均值得分：<b>' + result.avgScore + '</b></span>';
          html += '</div>';
        }
        html += '</div>';

        html += '<div class="ledger-section-title" style="margin-top:14px">📋 上榜明细</div>';
        html += '<div class="ledger-list">';
        result.hits.forEach(h => {
          const s = h.stock;
          const isV = s.verified === true;
          const chgColor = isV ? ((s.nextChangePct || 0) >= 0 ? '#ff4757' : '#00e676') : '#8a8e9b';
          html += '<div class="backtrack-item">';
          html += '<div class="bt-date">' + h.snap.date + '</div>';
          html += '<div class="bt-info">';
          html += '<span class="bt-score" style="color:#ff9800">⚡ ' + s.total + '分</span>';
          if (s.sectorName) html += '<span class="bt-ind">' + s.sectorName + '</span>';
          html += '</div>';
          if (isV) {
            html += '<div class="bt-ret" style="color:' + chgColor + '">' + ((s.nextChangePct || 0) >= 0 ? '+' : '') + s.nextChangePct.toFixed(2) + '%</div>';
          } else {
            html += '<div class="bt-ret" style="color:#8a8e9b">⏳ 待核实</div>';
          }
          html += '</div>';
        });
        html += '</div>';
      }
    }
    return html;
  },

  setBacktrackInput(val) {
    this._backtrackInput = val;
  },

  doBacktrack() {
    const val = (this._backtrackInput || '').trim();
    if (!val) { Utils.toast ? Utils.toast('请输入股票代码或名称') : null; return; }
    let code = Utils.normalizeCode(val);
    if (!code && typeof DataAPI !== 'undefined' && DataAPI.findCodeByName) code = DataAPI.findCodeByName(val);
    if (!code) { Utils.toast ? Utils.toast('未找到该股票') : null; return; }
    this._backtrackCode = code;
    const snaps = this._loadSnapshots();
    // v4.4 P28: 过滤周末快照
    const filtered = (typeof AutoVerify !== 'undefined' && AutoVerify._filterNonTradingSnaps)
      ? AutoVerify._filterNonTradingSnaps(snaps) : snaps;
    const overlay = document.getElementById('st-ledger-overlay');
    if (overlay) overlay.innerHTML = this._renderLedger(filtered);
  },

  _calcStockBacktest(snaps, code) {
    const hits = [];
    snaps.forEach(snap => {
      const s = (snap.stocks || []).find(x => x.code === code);
      if (s) hits.push({ snap, stock: s });
    });
    if (hits.length === 0) return null;
    const verified = hits.filter(h => h.stock.verified === true);
    const winCount = verified.filter(h => (h.stock.nextChangePct || 0) > 0).length;
    const avgRet = verified.length
      ? verified.reduce((sum, h) => sum + (h.stock.nextChangePct || 0), 0) / verified.length
      : 0;
    const maxRet = verified.length ? Math.max(...verified.map(h => h.stock.nextChangePct || 0)) : 0;
    const minRet = verified.length ? Math.min(...verified.map(h => h.stock.nextChangePct || 0)) : 0;
    const avgScore = hits.reduce((sum, h) => sum + (h.stock.total || 0), 0) / hits.length;
    return {
      code,
      name: hits[0].stock.name || code,
      totalHits: hits.length,
      verifiedCount: verified.length,
      winCount,
      winRate: verified.length ? Math.round(winCount / verified.length * 100) : 0,
      avgRet, maxRet, minRet,
      avgScore: Math.round(avgScore),
      hits: hits,
    };
  },

  // ---------- 核实 ----------
  async verifyAllPending() {
    const snaps = this._loadSnapshots();
    const today = this._todayStr();
    // v5.1 / v5.14: 目标日已到才可核实；快照级已核实但存在股票级漏核实的，纳入补漏队列
    const pending = snaps.filter(s => {
      const td = this._getTargetDate(s);
      const due = td ? (td <= today) : (s.date <= today);
      if (!due) return false;
      if (s.verified !== true) return true;
      return Utils.countPendingStocks(s) > 0;
    });
    if (pending.length === 0) {
      // v5.11: 带原因提示
      const unverified = snaps.filter(s => s.verified !== true);
      if (unverified.length > 0) {
        const futureSnaps = unverified.filter(s => {
          const td = this._getTargetDate(s);
          return (td || s.date) > today;
        });
        if (futureSnaps.length > 0) {
          const nearest = futureSnaps.sort((a,b) => (a.date||'').localeCompare(b.date||''))[0];
          Utils.toast ? Utils.toast('有 ' + futureSnaps.length + ' 个快照目标日未到（最近：' + (nearest.baseDate||nearest.date) + '→' + (this._getTargetDate(nearest)||'?') + '）') : null;
        } else {
          Utils.toast ? Utils.toast('有 ' + unverified.length + ' 个快照已到期但K线数据可能缺失') : null;
        }
      } else {
        Utils.toast ? Utils.toast('暂无待核实的快照') : null;
      }
      return;
    }
    this.closeLedger();
    const container = document.getElementById('hotStocks');
    if (container) container.innerHTML = '<div class="loading-pulse">正在批量核实 ' + pending.length + ' 个交易日的短线榜...</div>';

    let totalHit = 0, totalResolved = 0, failDays = 0, topUpStocks = 0;
    for (let si = 0; si < pending.length; si++) {
      const target = pending[si];
      // v5.1: 显示基准→目标日期
      const _vBase = this._getBaseDate(target);
      const _vTarget = this._getTargetDate(target);
      const _vLabel = _vTarget ? (_vBase + '→' + _vTarget) : target.date;
      if (container) container.innerHTML = '<div class="loading-pulse">核实中：' + _vLabel + '（' + (si + 1) + '/' + pending.length + '）</div>';
      // v5.14: 补漏模式
      const _isTopUp = (target.verified === true);
      const _pendingBefore = Utils.countPendingStocks(target);
      const list = target.stocks || [];
      const _stlBase = this._getBaseDate(target) || target.date;
      const _stlDayDiff = Math.max(1, Math.ceil((Date.parse(today) - Date.parse(_stlBase)) / 86400000));
      const _stlKCount = Math.min(60, Math.max(10, Math.ceil(_stlDayDiff * 0.75) + 5));
      const batchSize = 8;
      for (let i = 0; i < list.length; i += batchSize) {
        const batch = list.slice(i, i + batchSize);
        await Promise.all(batch.map(async (s) => {
          try {
            // v5.14: 已核实股票不再重复请求
            // v5.15: 已放弃重试的股票直接跳过
            if (!s || s.verified === true || s.verifyGaveUp === true) return;
            if (typeof DataAPI !== 'undefined' && DataAPI.fetchKline) {
              // v5.14: K线取不到时换更大条数重试一次
              const pct = await Utils.resolveNextChange(s.code, _stlBase, _stlKCount);
              if (pct !== null) { s.nextChangePct = pct; s.verified = true; }
            }
          } catch (e) { console.warn('[ShortTermLedger] 核实单股异常:', s.code, e && e.message); }
          // v5.15: 补漏止损
          Utils.markVerifyFail(s);
        }));
      }
      // v5.14: 按全量已核实股票重算统计
      const _stlDone = list.filter(st => st && st.verified === true);
      const hit = _stlDone.filter(st => (st.nextChangePct || 0) > 0).length;
      const resolved = _stlDone.length;
      if (resolved > 0) {
        target.verified = true;
        target.hitCount = hit;
        target.resolvedCount = resolved;
        target.winRate = Math.round(hit / resolved * 100);
        target.verifyDate = this._todayStr();
        target.pendingCount = Utils.countPendingStocks(target);   // v5.14
        totalHit += hit;
        totalResolved += resolved;
        if (_isTopUp) {
          const _fixed = Math.max(0, _pendingBefore - target.pendingCount);
          topUpStocks += _fixed;
          console.log('[核实补漏] 快照', _stlBase, '补核', _fixed, '只');
        }
      } else {
        failDays++;
      }
    }
    this._saveSnapshots(snaps);
    // 恢复短线榜渲染并重新打开台账
    if (typeof App !== 'undefined' && App.loadHotStocks) App.loadHotStocks();
    const updated = this._loadSnapshots();
    this.showLedger();
    // v4.4 P31: 区分成功/失败提示
    if (totalResolved === 0 && failDays > 0) {
      Utils.toast ? Utils.toast('核实未成功：K线数据获取异常，请稍后重试') : null;
    } else {
      Utils.toast ? Utils.toast('批量核实完成：共' + totalHit + '/' + totalResolved + '只次日收涨' + (failDays > 0 ? '，' + failDays + '天失败' : '')) : null;
    }
  },

  _showSnapshotDetail(idx) {
    // 展开/收起当日明细：同一时间只展开一个
    this._expandedIdx = (this._expandedIdx === idx) ? null : idx;
    const snaps = this._loadSnapshots();
    // v4.4 P28: 过滤周末快照
    const filtered = (typeof AutoVerify !== 'undefined' && AutoVerify._filterNonTradingSnaps)
      ? AutoVerify._filterNonTradingSnaps(snaps) : snaps;
    const overlay = document.getElementById('st-ledger-overlay');
    if (overlay) overlay.innerHTML = this._renderLedger(filtered);
  },
};

// ============================================================
// 11.7 AutoVerify - 每日自动核实（v4.4 P11）
// ============================================================
const AutoVerify = {
  _done: false,
  _lastVerifyResult: null,  // 最近一次自动核实结果
  _persistKey: 'zhigu_autoverify_last',
  _schedulerInterval: null,  // v4.4 P34: 15:00调度器定时器ID

  /** 判断当前是否为交易日（v5.23: 周末 + 法定节假日） */
  _isTradingDay(date = new Date()) {
    return TradingCalendar.isTradingDay(date);
  },

  /** 判断当前是否在交易时段（9:30-11:30, 13:00-15:00） */
  _isTradingHours(date = new Date()) {
    const h = date.getHours();
    const m = date.getMinutes();
    const t = h * 60 + m;
    if (t >= 9 * 60 + 30 && t <= 11 * 60 + 30) return true;  // 上午
    if (t >= 13 * 60 && t <= 15 * 60) return true;            // 下午
    return false;
  },

  /** v4.4 P28 / v5.23: 判断日期字符串是否为非交易日（周末或法定节假日） */
  _isNonTradingDate(dateStr) {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      if (isNaN(d.getTime())) return false;
      return !TradingCalendar.isTradingDay(d);
    } catch (e) { return false; }
  },

  /** v4.4 P28 / v5.23: 过滤掉非交易日的快照（仅用于显示和统计，不删除数据） */
  _filterNonTradingSnaps(snaps) {
    return snaps.filter(s => !this._isNonTradingDate(s.date));
  },

  /** v4.4 P41: 是否应当执行收盘核实（仅交易日15:00-23:00） */
  _shouldVerifyNow() {
    const now = new Date();
    if (!this._isTradingDay(now)) return false;
    const h = now.getHours(), m = now.getMinutes();
    const t = h * 60 + m;
    if (t < 15 * 60) return false;   // 15:00前不核实
    if (h >= 23) return false;        // 23:00后不核实
    return true;
  },

  /** v4.4 P41: 判断当前是否为盘中时段（9:30-15:00交易日） */
  _isIntradayPeriod(date = new Date()) {
    if (!this._isTradingDay(date)) return false;
    const t = date.getHours() * 60 + date.getMinutes();
    return t >= 9 * 60 + 30 && t < 15 * 60;
  },

  /** v4.4 P41: 判断当前是否为定型窗口（14:45-15:00） */
  _isFinalizationWindow(date = new Date()) {
    const t = date.getHours() * 60 + date.getMinutes();
    return t >= 14 * 60 + 45 && t < 15 * 60;
  },

  /** v4.4 P41: 检查今日预测是否已最终定型 */
  _isPredictFinalized() {
    const today = new Date().toISOString().slice(0, 10);
    return !!localStorage.getItem('zhigu_predict_finalized_' + today);
  },

  /** v4.4 P41: 标记今日预测已最终定型 */
  _setPredictFinalized() {
    const today = new Date().toISOString().slice(0, 10);
    localStorage.setItem('zhigu_predict_finalized_' + today, '1');
    console.log('[AutoVerify] 已标记今日预测定型:', today);
  },

  /** v4.4 P41: 重置今日定型标记（手动触发时使用） */
  _resetPredictFinalized() {
    const today = new Date().toISOString().slice(0, 10);
    localStorage.removeItem('zhigu_predict_finalized_' + today);
  },

  /** 加载持久化的最近核实结果 */
  _loadLastResult() {
    try {
      const s = localStorage.getItem(this._persistKey);
      return s ? JSON.parse(s) : null;
    } catch (e) { return null; }
  },

  /** 保存持久化 */
  _saveLastResult(r) {
    try { localStorage.setItem(this._persistKey, JSON.stringify(r)); } catch (e) {}
  },

  /** v4.4 P41: 判断今天是否已经完成收盘核实（仅15:00后的最终核实才阻止重复） */
  _alreadyVerifiedToday() {
    const last = this._loadLastResult();
    if (!last) return false;
    const today = new Date().toISOString().slice(0, 10);
    if (last.verifyDate !== today) return false;
    return !!last.finalVerified;
  },

  /** v5.14: 是否存在"快照级已核实但股票级仍有漏核实"的补漏任务 */
  _hasTopUpPending() {
    try {
      const today = NextDayPrediction._todayStr();
      const nd = (NextDayPrediction._loadSnapshots() || []).filter(s => {
        if (s.verified !== true) return false;
        if (s.baseDate) { if (s.date > today) return false; }
        else { if (s.date >= today) return false; }
        return Utils.countPendingStocks(s) > 0;
      });
      const st = (ShortTermLedger._loadSnapshots() || []).filter(s => {
        if (s.verified !== true) return false;
        if (s.date > today) return false;
        return Utils.countPendingStocks(s) > 0;
      });
      if (nd.length + st.length > 0) {
        console.log('[AutoVerify] v5.14 补漏任务：次日榜' + nd.length + '个快照, 短线榜' + st.length + '个快照');
        return true;
      }
      return false;
    } catch (e) { return false; }
  },

  /** v4.4 P41: APP初始化/调度器入口——按时段分流预测生成与收盘核实 */
  async silentVerify() {
    if (this._done) return;
    this._done = true;

    const now = new Date();
    const h = now.getHours(), m = now.getMinutes();
    const t = h * 60 + m;

    if (!this._isTradingDay(now)) {
      // v5.5: 非交易日（周末）——补漏上一交易日预测 + 顺势核实已到期预测
      console.log('[AutoVerify] v5.5: 非交易日，执行补漏+核实');
      try { await this._backfillMissingPredictions(); } catch(e) { console.warn('[AutoVerify] v5.5: 补漏异常:', e); }
      try { await this.runCloseVerification(); } catch(e) { console.warn('[AutoVerify] v5.5: 周末核实异常:', e); }
      return;
    }

    if (t < 9 * 60 + 30) {
      // v5.5: 交易日9:30前——补漏上一交易日预测
      console.log('[AutoVerify] v5.5: 交易日9:30前，执行补漏');
      try { await this._backfillMissingPredictions(); } catch(e) { console.warn('[AutoVerify] v5.5: 补漏异常:', e); }
      return;
    }

    if (t < 15 * 60) {
      // v5.4: 盘中(9:30-15:00)不生成预测，等待15:00收盘后自动生成
      console.log('[AutoVerify] v5.4: 盘中不生成预测，等待15:00收盘后自动生成');
      return;
    }

    // v5.5: 收盘后(>=15:00)：核实+生成下一交易日预测（去掉23点上限）
    try { await this.runCloseVerification(); } catch(e) { console.warn('[AutoVerify] runCloseVerification异常:', e); }
  },


  /** v5.4: 已废弃——预测改为收盘后生成，盘中不再调用。保留签名兼容遗漏调用方 */
  async ensurePredictionForToday() {
    console.log('[AutoVerify] v5.4: 预测已改为收盘后生成，盘中跳过');
    return;
  },

  /** v5.5: 返回严格早于 now 当天日期的最近一个交易日（v5.23: 跳过周末与法定节假日） */
  _lastTradingDateStr(now) {
    return TradingCalendar.ymd(TradingCalendar.prevTradingDay(now));
  },

  /** v5.5: 补漏——检查上一交易日基准的次日榜/短线榜预测是否缺失，缺失则补生成 */
  async _backfillMissingPredictions() {
    const now = new Date();
    const base = this._lastTradingDateStr(now);
    // v5.16: 短线榜补算只能用「上一交易日收盘数据」——仅允许 9:30 前或非交易日执行；
    //        9:30 之后（盘中/收盘后）实时行情已不是上一交易日收盘数据，补算会伪造历史快照
    const _bfMins = now.getHours() * 60 + now.getMinutes();
    const _bfNonTrading = !TradingCalendar.isTradingDay(now);  // v5.23: 非交易日（含节假日）
    const _bfStAllowed = _bfNonTrading || (_bfMins < 9 * 60 + 30);
    if (!_bfStAllowed) {
      console.log('[AutoVerify] v5.16: 当前 ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ' 不在「9:30 前/非交易日」窗口，实时行情≠上一交易日收盘数据，跳过短线榜补算');
    }
    // v5.17: 次日榜补算同理——NextDayPrediction.scan 内部取数走的是实时行情接口，
    //        baseDate 只被当作日期标签；盘中/收盘后补算会用当前时刻行情伪造历史快照
    const _bfNdAllowed = _bfNonTrading || (_bfMins < 9 * 60 + 30);
    if (!_bfNdAllowed) {
      console.log('[AutoVerify] v5.17: 当前 ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ' 不在「9:30 前/非交易日」窗口，实时行情≠上一交易日收盘数据，跳过次日榜补算');
    }
    const backfillKey = 'zhigu_backfill_done_' + base;
    try { if (localStorage.getItem(backfillKey) === '1') { console.log('[AutoVerify] v5.5: 补漏已完成(base=' + base + ')，跳过'); return; } } catch(e) {}
    console.log('[AutoVerify] v5.5: 开始补漏检查，base=' + base);
    const target = (typeof NextDayPrediction !== 'undefined' && NextDayPrediction._nextTradingDayStr) ? NextDayPrediction._nextTradingDayStr(base) : '';
    // v5.6: 改为条件写入——只有次日榜和短线榜都成功才标记完成，否则下次继续重试
    let ndOk = true;
    let stOk = true;
    // 次日榜幂等检查（v5.17: 仅 9:30 前/非交易日允许补算，且静默入库不覆盖首页榜单）
    if (!_bfNdAllowed) {
      console.log('[AutoVerify] v5.17: 跳过次日榜补算(base=' + base + ')，当日榜由收盘后 ensureAfterClosePredictions 负责');
    } else {
    try {
      if (typeof NextDayPrediction !== 'undefined') {
        const ndSnaps = NextDayPrediction._loadSnapshots();
        const exists = ndSnaps.some(s => s.baseDate === base || (!s.baseDate && s.date === target));
        if (!exists) {
          console.log('[AutoVerify] v5.6: 次日榜缺失(base=' + base + ')，补生成');
          await NextDayPrediction.scan(true, base, { backfill: true });
          // scan成功后再检查是否真的存在了
          const ndSnaps2 = NextDayPrediction._loadSnapshots();
          const nowExists = ndSnaps2.some(s => s.baseDate === base || (!s.baseDate && s.date === target));
          if (!nowExists) { ndOk = false; console.warn('[AutoVerify] v5.6: 次日榜补生成后仍不存在'); }
        } else {
          console.log('[AutoVerify] v5.6: 次日榜已存在(base=' + base + ')，跳过');
        }
      }
    } catch(e) { ndOk = false; console.warn('[AutoVerify] v5.6: 次日榜补漏异常:', e); }
    } // end if (_bfNdAllowed)
    // 短线榜幂等检查（v5.16: 仅 9:30 前/非交易日允许补算，且静默入库不覆盖首页榜单）
    if (!_bfStAllowed) {
      console.log('[AutoVerify] v5.16: 跳过短线榜补算(base=' + base + ')，当日榜由收盘后 ensureAfterClosePredictions 负责');
    } else {
    try {
      if (typeof ShortTermLedger !== 'undefined') {
        const stSnaps = ShortTermLedger._loadSnapshots();
        const exists = stSnaps.some(s => (s.baseDate || s.date) === base);
        if (!exists) {
          console.log('[AutoVerify] v5.6: 短线榜缺失(base=' + base + ')，补生成（静默：不覆盖首页榜单）');
          if (typeof App !== 'undefined' && App.loadHotStocks) {
            await App.loadHotStocks({ autoRefresh: true, force: true, baseDate: base, silent: true });
          }
          // loadHotStocks成功后再检查是否真的存在了
          const stSnaps2 = ShortTermLedger._loadSnapshots();
          const nowExists = stSnaps2.some(s => (s.baseDate || s.date) === base);
          if (!nowExists) { stOk = false; console.warn('[AutoVerify] v5.6: 短线榜补生成后仍不存在'); }
        } else {
          console.log('[AutoVerify] v5.6: 短线榜已存在(base=' + base + ')，跳过');
        }
      }
    } catch(e) { stOk = false; console.warn('[AutoVerify] v5.6: 短线榜补漏异常:', e); }
    } // end if (_bfStAllowed)
    // v5.6: 只有两者都成功才标记完成，否则下次继续重试
    // v5.16: 短线榜被时段拦截时不得标记完成，否则次日上午不会再补
    if (ndOk && stOk && _bfStAllowed && _bfNdAllowed) {
      try { localStorage.setItem(backfillKey, '1'); } catch(e) {}
      console.log('[AutoVerify] v5.6: 补漏全部完成');
    } else {
      console.warn('[AutoVerify] v5.6: 补漏部分失败(ndOk=' + ndOk + ', stOk=' + stOk + ')，不标记，下次重试');
    }
  },

  /** v5.4: 收盘后生成下一交易日预测（次日榜+短线榜），幂等 */
  async ensureAfterClosePredictions() {
    console.log('[AutoVerify] v5.4: 收盘后开始生成下一交易日预测');

    // 状态栏提示
    try {
      const bar = document.getElementById('homeVerifyStatusBar');
      if (bar) {
        bar.innerHTML = '⏳ 正在基于今日收盘数据生成明日预测（次日榜+短线榜）...';
        bar.className = 'verify-status-bar verifying';
        bar.style.display = '';
        bar.style.opacity = '1';
      }
    } catch(e) {}

    // a. 次日榜：若目标交易日预测不存在 → 触发scan
    try {
      if (typeof AutoScan !== 'undefined' && !AutoScan._hasTodayNextDay()) {
        console.log('[AutoVerify] v5.4: 次日预测不存在，触发scan');
        await NextDayPrediction.scan(true);
      } else {
        console.log('[AutoVerify] v5.4: 次日预测已存在，跳过scan');
      }
    } catch(e) { console.warn('[AutoVerify] v5.4: 次日scan异常:', e); }

    // b. 短线榜：若今日无收盘后快照 → 触发loadHotStocks（isAfterClose=true）
    try {
      const hasAfterClose = (typeof AutoScan !== 'undefined' && typeof AutoScan._hasTodayAfterCloseSnapshot === 'function')
        ? AutoScan._hasTodayAfterCloseSnapshot() : false;
      if (!hasAfterClose) {
        console.log('[AutoVerify] v5.4: 今日无收盘短线快照，触发loadHotStocks');
        if (typeof App !== 'undefined' && App.loadHotStocks) {
          await App.loadHotStocks({ autoRefresh: true, force: true });
        }
      } else {
        console.log('[AutoVerify] v5.4: 今日收盘短线快照已存在，跳过');
      }
    } catch(e) { console.warn('[AutoVerify] v5.4: 短线loadHotStocks异常:', e); }

    console.log('[AutoVerify] v5.4: 收盘后预测生成完成');
  },

  /** v4.4 P41: 收盘后台账核实（15:00-23:00调用） */
  async runCloseVerification() {
    if (this._alreadyVerifiedToday()) {
      // v5.14: 今日已核实，但若仍有股票级漏核实，则继续执行补漏核实
      if (!this._hasTopUpPending()) {
        console.log('[AutoVerify] 今日已完成收盘核实');
        const last = this._loadLastResult();
        this._lastVerifyResult = last;
        this._showHomeVerifyResult(last, true);
        return;
      }
      console.log('[AutoVerify] v5.14: 今日已核实，但存在待补核实股票，继续执行补漏核实');
    }

    try {
      this._showVerifyingBanner();

      const ndBefore = NextDayPrediction._loadSnapshots().filter(s => s.verified === true).length;
      const stBefore = ShortTermLedger._loadSnapshots().filter(s => s.verified === true).length;

      await this._verifyNextDay();
      await this._verifyShortTerm();

      const ndAfter = NextDayPrediction._loadSnapshots().filter(s => s.verified === true).length;
      const stAfter = ShortTermLedger._loadSnapshots().filter(s => s.verified === true).length;
      const newDays = (ndAfter - ndBefore) + (stAfter - stBefore);

      const stats = this.getStats();
      const today = NextDayPrediction._todayStr();
      this._lastVerifyResult = {
        date: today,
        verifyDate: today,
        finalVerified: true,
        totalHit: stats.totalHit,
        totalResolved: stats.totalResolved,
        winRate: stats.totalWinRate,
        newDays: newDays
      };
      this._saveLastResult(this._lastVerifyResult);
      this._showHomeVerifyResult(this._lastVerifyResult, newDays <= 0);

      // v5.4: 核实完成后，基于收盘数据生成下一交易日预测（幂等）
      if (typeof AutoScan !== 'undefined' && AutoScan._isTradingDay()) {
        try { await this.ensureAfterClosePredictions(); } catch(e) { console.warn('[AutoVerify] v5.4: 收盘后生成预测异常:', e); }
      }
    } catch (e) {
      console.warn('[AutoVerify] 收盘核实异常:', e);
      this._hideVerifyingBanner();
    }
  },

  /** 显示核实中状态条（首页顶部） */
  _showVerifyingBanner() {
    const bar = document.getElementById('homeVerifyStatusBar');
    if (!bar) return;
    bar.innerHTML = '📊 正在核实昨日预测准确率（次日榜+短线榜）...';
    bar.className = 'verify-status-bar verifying';
    bar.style.display = '';
  },

  _hideVerifyingBanner() {
    // v4.4 P36: 不隐藏，改为显示当前状态文本（常驻状态条）
    try { this._showInitialStatus(); } catch(e) {}
  },

  /** 显示核实完成结果到首页状态条 */
  _showHomeVerifyResult(r, fromCache) {
    const bar = document.getElementById('homeVerifyStatusBar');
    if (!bar) return;
    // v4.4 P41: 收盘核实后显示结果，不再显示"正在生成"
    const stats = this.getStats();
    bar.innerHTML = '✅ 昨日预测胜率 <b style="color:#00e676">' + (r.winRate != null ? r.winRate : stats.totalWinRate) + '%</b>' +
      (r.newDays > 0 ? ' · 今日新核实' + r.newDays + '个交易日' : ' · 今日已核实') +
      ' <span style="cursor:pointer;font-size:11px;color:var(--text-muted);margin-left:6px;padding:1px 6px;border:1px solid rgba(255,255,255,0.15);border-radius:4px" onclick="AutoVerify._manualTrigger()" title="手动重新核实/生成">🔄</span>';
    bar.className = 'verify-status-bar success';
    bar.style.display = '';
    bar.style.opacity = '1';
  },

  /** v5.4: 获取当前状态描述文本（收盘后生成新时序） */
  _getStatusText() {
    const now = new Date();
    const h = now.getHours(), m = now.getMinutes();
    const t = h * 60 + m;
    const isTradingDay = this._isTradingDay(now);
    const last = this._loadLastResult();
    const today = now.toISOString().slice(0, 10);
    const refreshBtn = ' <span style="cursor:pointer;font-size:11px;color:var(--text-muted);margin-left:6px;padding:1px 6px;border:1px solid rgba(255,255,255,0.15);border-radius:4px" onclick="AutoVerify._manualTrigger()" title="手动重新核实/生成">🔄</span>';

    if (!isTradingDay) {
      // v5.5: 非交易日——补漏+核实状态
      var backfillDone = false;
      try {
        var tmpD = TradingCalendar.prevTradingDay(now);  // v5.23: 跳过周末与节假日
        var tmpBase = TradingCalendar.ymd(tmpD);
        backfillDone = localStorage.getItem('zhigu_backfill_done_' + tmpBase) === '1';
      } catch(e) {}
      const nextTd = TradingCalendar.nextTradingDay(now);  // v5.23: 跳过周末与节假日
      const nextStr = (nextTd.getMonth() + 1) + '月' + nextTd.getDate() + '日';
      if (backfillDone) {
        return '📅 休市中·已补齐最近交易日预测，下个交易日 ' + nextStr + ' 15:00后自动更新';
      }
      return '📅 今日休市，正在补齐最近交易日预测...下个交易日 ' + nextStr + ' 15:00后自动更新';
    }


    if (t < 9 * 60 + 30) {
      return '⏳ 今日预测将在15:00收盘后自动生成';
    }

    if (t < 15 * 60) {
      // 盘中 9:30-15:00：不生成预测
      return '📈 交易中 · 今日预测将在15:00收盘后基于收盘价自动生成' + refreshBtn;
    }

    // 15:00后：收盘后核实+生成
    if (last && last.finalVerified && last.verifyDate === today) {
      let predictionExists = false;
      try { predictionExists = (typeof AutoScan !== 'undefined' && AutoScan._hasTodayNextDay()); } catch(e) {}
      const stats = this.getStats();
      if (predictionExists) {
        return '✅ 昨日预测胜率 <b style="color:#00e676">' + stats.totalWinRate + '%</b> · 明日预测已生成（基于今日收盘）' + refreshBtn;
      }
      return '✅ 昨日预测胜率 <b style="color:#00e676">' + stats.totalWinRate + '%</b> · 正在生成明日预测...' + refreshBtn;
    }
    return '⏳ 收盘后正在核实并生成明日预测...' + refreshBtn;
  },

  /** v5.4: 手动触发——按时段执行对应动作（盘中=仅生成次日榜，收盘后=核实+生成） */
  _manualTrigger() {
    this._done = false;
    if (typeof AutoScan !== 'undefined') {
      AutoScan._done = false;
      AutoScan._shortTermRefreshed = false;
    }
    const bar = document.getElementById('homeVerifyStatusBar');
    const now = new Date();
    const t = now.getHours() * 60 + now.getMinutes();

    if (this._isTradingDay(now) && t >= 9 * 60 + 30 && t < 15 * 60) {
      // v5.4: 盘中手动触发 → 仅scan次日榜 + toast提示短线15:00后生成
      if (bar) {
        bar.innerHTML = '📊 正在生成次日榜预测（短线预测将在15:00后生成）...';
        bar.className = 'verify-status-bar verifying';
        bar.style.display = '';
        bar.style.opacity = '1';
      }
      NextDayPrediction.scan(true).then(() => {
        this._showInitialStatus();
        if (typeof Utils !== 'undefined' && Utils.toast) Utils.toast('次日榜已生成，短线预测将在15:00收盘后自动生成');
      }).catch(e => { console.warn('[AutoVerify] v5.4 手动scan异常:', e); this._showInitialStatus(); });
    } else if (this._isTradingDay(now) && t >= 15 * 60) {
      // 收盘后：重新核实+重新生成
      if (bar) {
        bar.innerHTML = '📊 正在重新核实并生成预测...';
        bar.className = 'verify-status-bar verifying';
        bar.style.display = '';
        bar.style.opacity = '1';
      }
      // 重置已核实标记以允许重新核实
      const last = this._loadLastResult();
      if (last) { last.finalVerified = false; this._saveLastResult(last); }
      this.runCloseVerification().then(() => {
        this._showInitialStatus();
      }).catch(e => { console.warn('[AutoVerify] 手动核实异常:', e); this._showInitialStatus(); });
    } else {
      // 非交易时段
      if (bar) {
        bar.innerHTML = '📅 当前非交易时段，无法操作';
        bar.className = 'verify-status-bar';
        bar.style.display = '';
        bar.style.opacity = '1';
      }
    }
  },

  /** v4.4 P36: 初始化时显示状态条（即使未开始核实） */
  _showInitialStatus() {
    const bar = document.getElementById('homeVerifyStatusBar');
    if (!bar) return;
    const statusText = this._getStatusText();
    bar.innerHTML = statusText;
    bar.className = 'verify-status-bar';
    bar.style.display = '';
    bar.style.opacity = '1';
  },

  /** 显示核实完成顶部提示条（保留旧版兼容） */
  _showVerifyBanner() {
    const r = this._lastVerifyResult;
    if (!r) return;
    let banner = document.getElementById('verifyResultBanner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'verifyResultBanner';
      document.body.appendChild(banner);
    }
    banner.innerHTML = '✅ 已自动核实昨日TOP10，胜率 <b style="color:#00e676">' + r.winRate + '%</b>';
    banner.classList.add('show');
    setTimeout(() => banner.classList.remove('show'), 3000);
  },

  /** v4.4 P20: 触发自动扫描（异步，不阻塞） */
  _triggerAutoScan() {
    if (typeof AutoScan === 'undefined') return;
    setTimeout(() => {
      try { AutoScan.startAfterVerify(); } catch(e) { console.warn('[AutoScan] trigger error:', e); }
    }, 500);
  },

  /** 计算累计/近7日/近30日/最佳单日等准确率统计 */
  getStats() {
    const ndSnaps = (typeof NextDayPrediction !== 'undefined' ? NextDayPrediction._loadSnapshots() : [])
      .map(s => ({ ...s, _type: 'nextday' }));
    const stSnaps = (typeof ShortTermLedger !== 'undefined' ? ShortTermLedger._loadSnapshots() : [])
      .map(s => ({ ...s, _type: 'shortterm' }));
    // v5.1: 统一用"预测基准日"做去重和排序，修复两榜日期口径错位一天的问题
    const _getBase = (s) => s.baseDate || s.date || '';
    const all = [...ndSnaps, ...stSnaps].map(s => ({ ...s, _baseDate: _getBase(s) }))
      .filter(s => !this._isNonTradingDate(s._baseDate));
    const verified = all.filter(s => s.verified === true);

    // 累计
    const totalHit = verified.reduce((sum, s) => sum + (s.hitCount || 0), 0);
    const totalResolved = verified.reduce((sum, s) => sum + (s.resolvedCount || 0), 0);
    const totalWinRate = totalResolved > 0 ? Math.round(totalHit / totalResolved * 100) : 0;

    // v5.1: 去重基于预测基准日_baseDate（同日次日+短线只算一天）
    const uniqueDays = new Set(verified.map(s => s._baseDate)).size;

    // v5.1: 按预测基准日倒序排列
    const sorted = [...verified];
    sorted.sort((a, b) => b._baseDate.localeCompare(a._baseDate));

    // 近7日/近30日（基于交易日数量，不是自然日）
    const pickWeighted = (days) => {
      const recent = sorted.slice(0, days);
      const h = recent.reduce((sum, s) => sum + (s.hitCount || 0), 0);
      const r = recent.reduce((sum, s) => sum + (s.resolvedCount || 0), 0);
      return { hit: h, resolved: r, rate: r > 0 ? Math.round(h / r * 100) : 0, days: recent.length };
    };
    const last7 = pickWeighted(7);
    const last30 = pickWeighted(30);

    // 最佳单日（按 winRate 排序，相同比样本量）
    let bestDay = null;
    if (verified.length > 0) {
      let best = verified[0];
      for (const s of verified) {
        if (s.winRate > best.winRate ||
            (s.winRate === best.winRate && (s.resolvedCount || 0) > (best.resolvedCount || 0))) {
          best = s;
        }
      }
      bestDay = { date: best._baseDate, winRate: best.winRate, hitCount: best.hitCount, resolvedCount: best.resolvedCount };
    }

    return {
      totalHit,
      totalResolved,
      totalWinRate,
      uniqueDays,
      totalStockCount: totalResolved,
      last7,
      last30,
      bestDay
    };
  },

  async _verifyNextDay() {
    const snaps = NextDayPrediction._loadSnapshots();
    const today = NextDayPrediction._todayStr();
    // v4.4 P27: 兼容新旧快照格式
    // 旧格式: snapshot.date = 扫描日，验证时找 date 之后第一天的涨跌
    // 新格式: snapshot.date = 预测目标日, snapshot.baseDate = 扫描日，验证时比较 baseDate 和 date
    const pending = snaps.filter(s => {
      // 新格式：目标日已到或已过（target date <= today）才可核实
      if (s.baseDate) { if (s.date > today) return false; }
      else { if (s.date >= today) return false; }
      if (!s.verified) return true;
      // v4.4 P32: 当天核实过的允许重新核实（盘中→收盘数据更新）
      if (s.verifyDate === today) return true;
      // v5.14: 快照级已核实但存在股票级漏核实 → 纳入补漏队列
      if (Utils.countPendingStocks(s) > 0) return true;
      return false;
    });
    if (pending.length === 0) return;

    let totalResolved = 0, totalFailDays = 0, totalTopUp = 0;
    for (const target of pending) {
      const _vndBase = target.baseDate || target.date;
      const _isTopUp = (target.verified === true);
      const _pendingBefore = Utils.countPendingStocks(target);
      const list = target.stocks || [];
      const _vndDayDiff = Math.max(1, Math.ceil((Date.parse(today) - Date.parse(_vndBase)) / 86400000));
      const _vndKCount = Math.min(60, Math.max(10, Math.ceil(_vndDayDiff * 0.75) + 5));
      const batchSize = 10;
      for (let i = 0; i < list.length; i += batchSize) {
        const batch = list.slice(i, i + batchSize);
        await Promise.all(batch.map(async (s) => {
          try {
            // v5.14: 已核实股票不再重复请求（补漏模式只对未核实的发请求）
            // v5.15: 已放弃重试的股票直接跳过
            if (!s || s.verified === true || s.verifyGaveUp === true) return;
            // v5.14: K线取不到时换更大条数重试一次
            const pct = await Utils.resolveNextChange(s.code, _vndBase, _vndKCount);
            if (pct !== null) { s.nextChangePct = pct; s.verified = true; }
            else { console.warn('[AutoVerify] 次日榜核实失败:', s.code, 'baseDate:' + _vndBase); }
          } catch (e) { console.warn('[AutoVerify] 次日榜核实单股异常:', s.code, e && e.message); }
          // v5.15: 补漏止损
          Utils.markVerifyFail(s);
        }));
      }
      // v5.14: 按全量已核实股票重算统计（避免补漏后胜率被漏算股票拉低）
      const _vndDone = list.filter(st => st && st.verified === true);
      const hit = _vndDone.filter(st => (st.nextChangePct || 0) > 0).length;
      const resolved = _vndDone.length;
      if (resolved > 0) {
        target.verified = true;
        target.hitCount = hit;
        target.resolvedCount = resolved;
        target.winRate = Math.round(hit / resolved * 100);
        target.verifyDate = today;
        target.pendingCount = Utils.countPendingStocks(target);   // v5.14
        totalResolved += resolved;
        if (_isTopUp) {
          const _fixed = Math.max(0, _pendingBefore - target.pendingCount);
          totalTopUp += _fixed;
          console.log('[核实补漏] 快照', _vndBase, '补核', _fixed, '只');
        }
      } else {
        totalFailDays++;
        console.warn('[AutoVerify] 次日榜核实失败:', target.date, '- K线日期可能不匹配');
      }
    }
    NextDayPrediction._saveSnapshots(snaps);
    console.log('[AutoVerify] 次日榜核实完成，共' + pending.length + '个交易日' + (totalTopUp > 0 ? '，其中补漏' + totalTopUp + '只' : ''));
  },

  async _verifyShortTerm() {
    const snaps = ShortTermLedger._loadSnapshots();
    const today = ShortTermLedger._todayStr();
    console.log('[AutoVerify][P35] _verifyShortTerm 开始，快照总数:' + snaps.length + ', today:' + today);
    const pending = snaps.filter(s => {
      if (s.date > today) return false;  // v5.11: > instead of >= to allow today's target
      if (!s.verified) return true;
      // v4.4 P32: 当天核实过的允许重新核实（盘中→收盘数据更新）
      if (s.verifyDate === today) return true;
      // v5.14: 快照级已核实但存在股票级漏核实 → 纳入补漏队列
      if (Utils.countPendingStocks(s) > 0) return true;
      return false;
    });
    console.log('[AutoVerify][P35] 待核实快照数:' + pending.length + ', 日期:' + pending.map(s => s.date).join(','));
    if (pending.length === 0) { console.log('[AutoVerify][P35] 无需核实，跳过'); return; }

    let totalResolved = 0, totalFailDays = 0, totalTopUp = 0;
    for (const target of pending) {
      const _vstBase = target.baseDate || target.date;
      const _isTopUp = (target.verified === true);
      const _pendingBefore = Utils.countPendingStocks(target);
      const list = target.stocks || [];
      console.log('[AutoVerify][P35] 核实快照 date:' + target.date + ', 股票数:' + list.length + (_isTopUp ? '（补漏模式）' : ''));
      const _vstDayDiff = Math.max(1, Math.ceil((Date.parse(today) - Date.parse(_vstBase)) / 86400000));
      const _vstKCount = Math.min(60, Math.max(10, Math.ceil(_vstDayDiff * 0.75) + 5));
      const batchSize = 10;
      for (let i = 0; i < list.length; i += batchSize) {
        const batch = list.slice(i, i + batchSize);
        await Promise.all(batch.map(async (s) => {
          try {
            // v5.14: 已核实股票不再重复请求
            // v5.15: 已放弃重试的股票直接跳过
            if (!s || s.verified === true || s.verifyGaveUp === true) return;
            // v5.14: K线取不到时换更大条数重试一次
            const pct = await Utils.resolveNextChange(s.code, _vstBase, _vstKCount);
            if (pct !== null) { s.nextChangePct = pct; s.verified = true; }
            else { console.warn('[AutoVerify][P35] 核实失败(K线base/next缺失):', s.code, 'baseDate:' + _vstBase); }
          } catch (e) { console.warn('[AutoVerify] 短线核实单股异常:', s.code, e && e.message); }
          // v5.15: 补漏止损
          Utils.markVerifyFail(s);
        }));
      }
      // v5.14: 按全量已核实股票重算统计
      const _vstDone = list.filter(st => st && st.verified === true);
      const hit = _vstDone.filter(st => (st.nextChangePct || 0) > 0).length;
      const resolved = _vstDone.length;
      if (resolved > 0) {
        target.verified = true;
        target.hitCount = hit;
        target.resolvedCount = resolved;
        target.winRate = Math.round(hit / resolved * 100);
        target.verifyDate = today;
        target.pendingCount = Utils.countPendingStocks(target);   // v5.14
        totalResolved += resolved;
        if (_isTopUp) {
          const _fixed = Math.max(0, _pendingBefore - target.pendingCount);
          totalTopUp += _fixed;
          console.log('[核实补漏] 快照', _vstBase, '补核', _fixed, '只');
        }
        console.log('[AutoVerify][P35] 快照' + target.date + '核实完成：hit=' + hit + '/' + resolved + ', winRate=' + target.winRate + '%');
      } else {
        totalFailDays++;
        console.warn('[AutoVerify] 短线榜核实失败:', target.date, '- K线日期可能不匹配，样例date:', list.length > 0 ? '(已获取K线但未匹配)' : '(无股票)');
      }
    }
    ShortTermLedger._saveSnapshots(snaps);
    console.log('[AutoVerify] 短线榜核实完成，共' + pending.length + '个交易日，成功resolve:' + totalResolved + '只，失败天数:' + totalFailDays);
    // v4.4 P31: 核实全部失败时给用户反馈
    if (totalResolved === 0 && totalFailDays > 0) {
      console.warn('[AutoVerify] 短线榜所有待核实日均核实失败，可能K线数据获取异常');
      if (typeof Utils !== 'undefined' && Utils.toast) Utils.toast('短线榜核实失败，可能网络或数据源异常');
    }
    // v4.4 P35: 核实完成后刷新首页胜率标识
    if (typeof App !== 'undefined' && App._refreshShortTermLedgerHint) {
      try { App._refreshShortTermLedgerHint(); } catch(e) { console.warn('[P35] 刷新胜率标识异常:', e); }
    }
    return { totalResolved, totalFailDays };
  },

  /** v4.4 P41: 统一调度器（交易日9:30-23:00，每5分钟巡检，按时段分流） */
  _startScheduler() {
    if (this._schedulerInterval) return; // 避免重复启动
    console.log('[AutoVerify] v5.5: 统一调度器已启动（全天候，每5分钟）');
    this._schedulerInterval = setInterval(() => {
      const now = new Date();
      const h = now.getHours(), m = now.getMinutes();
      const t = h * 60 + m;

      // 重置_done以允许执行
      this._done = false;
      if (typeof AutoScan !== 'undefined') {
        AutoScan._done = false;
        AutoScan._shortTermRefreshed = false;
      }

      if (!this._isTradingDay(now)) {
        // v5.5: 非交易日——仅补漏（方法内部自身幂等，localStorage去重）
        console.log('[AutoVerify] v5.5 调度器-非交易日，执行补漏');
        this._backfillMissingPredictions().catch(e => console.warn('[AutoVerify] v5.5: 调度器补漏异常:', e));
        return;
      }

      if (t < 9 * 60 + 30) {
        // v5.5: 交易日9:30前——补漏上一交易日预测
        console.log('[AutoVerify] v5.5 调度器-9:30前，执行补漏');
        this._backfillMissingPredictions().catch(e => console.warn('[AutoVerify] v5.5: 调度器补漏异常:', e));
        return;
      }

      if (t < 15 * 60) {
        // v5.4: 盘中(9:30-15:00)：只做日志巡检，不生成预测
        console.log('[AutoVerify] v5.4 调度器-盘中巡检（不生成预测，等待15:00）');
      } else {
        // 收盘后(>=15:00)：核实（v5.5: 去掉23点上限）
        if (!this._alreadyVerifiedToday() || this._hasTopUpPending()) {
          console.log('[AutoVerify] 调度器-收盘后核实');
          const bar = document.getElementById('homeVerifyStatusBar');
          if (bar) {
            bar.innerHTML = '🕐 15:00已到，正在核实并生成明日预测...';
            bar.className = 'verify-status-bar verifying';
            bar.style.display = '';
            bar.style.opacity = '1';
          }
          this.runCloseVerification();
        }
      }
    }, 5 * 60 * 1000); // 每5分钟检查一次
  },


  /** v4.4 P34: 停止调度器 */
  _stopScheduler() {
    if (this._schedulerInterval) {
      clearInterval(this._schedulerInterval);
      this._schedulerInterval = null;
    }
  }
};


// ============================================================
// 11.9 AutoScan - 每日自动扫描榜单（v4.4 P20）
// ============================================================
const AutoScan = {
  _done: false,
  _scanning: false,
  _shortTermRefreshed: false,  // v4.4 P30: 当日收盘后短线榜是否已刷新
  _settingKey: 'zhigu_auto_scan',

  /** 读取开关设置（默认开启） */
  _isEnabled() {
    try {
      const v = localStorage.getItem(this._settingKey);
      return v === null ? true : v === 'true';
    } catch (e) { return true; }
  },

  /** v4.4 P27: 是否已有当前目标交易日的次日预测榜单（检查下一个交易日的快照） */
  _hasTodayNextDay() {
    try {
      const snaps = NextDayPrediction._loadSnapshots();
      const targetDate = NextDayPrediction._nextTradingDayStr();
      return snaps.length > 0 && snaps[0].date === targetDate;
    } catch (e) { return false; }
  },

  /** 判断是否为交易日（与 AutoVerify 一致：非周末） */
  _isTradingDay(date = new Date()) {
    return TradingCalendar.isTradingDay(date);  // v5.23: 周末 + 法定节假日
  },

  /** v4.4 P26b: 判断当前是否已收盘（>=15:00） */
  _isAfterClose(date = new Date()) {
    const t = date.getHours() * 60 + date.getMinutes();
    return t >= 15 * 60;
  },

  /** v4.4 P30: 检查今日短线快照是否已是收盘后生成 */
  _hasTodayAfterCloseSnapshot(baseDate) {
    try {
      const snaps = ShortTermLedger._loadSnapshots();
      const today = baseDate || ShortTermLedger._todayStr();
      const todaySnap = snaps.find(s => s.date === today);
      return todaySnap && todaySnap.afterClose === true;
    } catch (e) { return false; }
  },

  /** v4.4 P41: 已废弃——收盘后不再重新生成短线预测快照（预测已在盘中定型）
   *  保留方法签名兼容，但内部为空操作 */
  async _refreshShortTermAfterClose() {
    console.log('[AutoScan] P41: _refreshShortTermAfterClose 已废弃，跳过');
    this._shortTermRefreshed = true;
  },

  /** v4.4 P41: 启动自动扫描（仅在盘中被调用，收盘后不再生成预测）
   *  盘中：确保次日预测存在
   *  收盘后：不做任何事（预测已在盘中完成，核实由runCloseVerification负责）
   */
  async startAfterVerify() {
    if (this._done) return;
    this._done = true;

    if (!this._isEnabled()) {
      console.log('[AutoScan] 用户已关闭自动扫描，跳过');
      return;
    }

    // v4.4 P41: 收盘后不再触发扫描和短线刷新（预测已在盘中完成）
    if (this._isAfterClose()) {
      console.log('[AutoScan] P41: 收盘后不再生成预测，跳过');
      return;
    }

    // v4.4 P27: 周末不生成次日预测榜单
    if (!this._isTradingDay()) {
      console.log('[AutoScan] 非交易日（周末），跳过次日预测扫描');
      this._showClosedBanner();
      return;
    }

    // 当前目标交易日已有榜单，不重复扫描
    if (this._hasTodayNextDay()) {
      console.log('[AutoScan] 目标交易日榜单已存在，跳过扫描');
      return;
    }

    try {
      this._scanning = true;
      this._showScanningBanner();

      console.log('[AutoScan] 开始自动扫描预测榜单（目标日：' + NextDayPrediction._nextTradingDayStr() + '）...');
      const result = await NextDayPrediction.scan(true); // silent模式

      if (result === false) {
        this._showScanResultBanner(0, true);
      } else {
        const count = this._countTodayStocks();
        this._showScanResultBanner(count, false);
      }
    } catch (e) {
      console.warn('[AutoScan] 自动扫描失败，不影响使用：', e);
      this._hideBanner();
    } finally {
      this._scanning = false;
    }
  },

  _countTodayStocks() {
    try {
      const snaps = NextDayPrediction._loadSnapshots();
      if (snaps.length === 0) return 0;
      // v4.4 P27: 检查目标交易日（下一个交易日）的快照
      const targetDate = NextDayPrediction._nextTradingDayStr();
      if (snaps[0].date !== targetDate) return 0;
      return (snaps[0].stocks || []).length;
    } catch (e) { return 0; }
  },

  _showScanningBanner() {
    const bar = document.getElementById('homeVerifyStatusBar');
    if (!bar) return;
    // v4.4 P27: 显示预测目标日
    const targetDate = NextDayPrediction._nextTradingDayStr();
    const today = NextDayPrediction._todayStr();
    const isTargetTomorrow = targetDate === TradingCalendar.ymd(new Date(Date.now() + 86400000));
    let msg;
    if (!isTargetTomorrow) {
      msg = '📊 收盘啦，正在生成下个交易日（' + targetDate + '）预测榜单...';
    } else if (this._isAfterClose()) {
      msg = '📊 收盘啦，正在生成明日（' + targetDate + '）预测榜单...';
    } else {
      msg = '🔍 正在生成今日预测榜单...';
    }
    bar.innerHTML = msg;
    bar.className = 'verify-status-bar auto-scanning';
    bar.style.display = '';
    bar.style.opacity = '1';
  },

  _showScanResultBanner(count, noRanking) {
    const bar = document.getElementById('homeVerifyStatusBar');
    if (!bar) return;
    // v4.4 P27: 显示预测目标日
    const targetDate = NextDayPrediction._nextTradingDayStr();
    const isTargetTomorrow = targetDate === TradingCalendar.ymd(new Date(Date.now() + 86400000));
    const label = !isTargetTomorrow ? '下个交易日（' + targetDate + '）' : (this._isAfterClose() ? '明日（' + targetDate + '）' : '今日');
    if (noRanking) {
      bar.innerHTML = '⚠️ ' + label + '大盘偏弱，未出具排名';
      bar.className = 'verify-status-bar';
    } else {
      bar.innerHTML = '✅ ' + label + '预测榜单已生成，共TOP' + count;
      bar.className = 'verify-status-bar success';
    }
    bar.style.display = '';
    bar.style.opacity = '1';
  },

  /** v4.4 P27: 收盘后打开APP，榜单已存在时显示提示 */
  _showAlreadyGeneratedBanner() {
    const bar = document.getElementById('homeVerifyStatusBar');
    if (!bar) return;
    const count = this._countTodayStocks();
    const targetDate = NextDayPrediction._nextTradingDayStr();
    const isTargetTomorrow = targetDate === TradingCalendar.ymd(new Date(Date.now() + 86400000));
    const label = isTargetTomorrow ? '明日（' + targetDate + '）' : '下个交易日（' + targetDate + '）';
    bar.innerHTML = '💡 已生成' + label + '预测榜单' + (count > 0 ? '，共TOP' + count : '') + ' · 正在更新短线榜...';
    bar.className = 'verify-status-bar success';
    bar.style.display = '';
    bar.style.opacity = '1';
  },

  /** v4.4 P27 / v5.23: 非交易日休市提示（周末或法定节假日） */
  _showClosedBanner() {
    const bar = document.getElementById('homeVerifyStatusBar');
    if (!bar) return;
    const now = new Date();
    const day = now.getDay();
    const nextTd = TradingCalendar.nextTradingDay(now);
    const nextStr = (nextTd.getMonth() + 1) + '月' + nextTd.getDate() + '日';
    let msg;
    if (TradingCalendar.isHoliday(now)) {
      msg = '📅 今日休市（法定节假日），次日预测榜单将在 ' + nextStr + ' 开盘前自动生成';
    } else if (day === 6) {
      msg = '📅 今日周六休市，次日预测榜单将在 ' + nextStr + ' 开盘前自动生成';
    } else {
      msg = '📅 今日周日休市，次日预测榜单将在 ' + nextStr + ' 开盘前自动生成';
    }
    bar.innerHTML = msg;
    bar.className = 'verify-status-bar';
    bar.style.display = '';
    bar.style.opacity = '1';
  },

  _hideBanner() {
    const bar = document.getElementById('homeVerifyStatusBar');
    if (!bar) return;
    // 如果当前显示的是扫描中状态，才隐藏；否则保留核实结果
    if (bar.classList.contains('auto-scanning')) {
      bar.style.display = 'none';
    }
  },
};

// ============================================================
// 11.8 HomeLedger - 首页台账Tab（v4.4 P11）
// ============================================================
const HomeLedger = {
  _expandedIdx: null,  // 当前展开的 idx，格式 "type-date"
  _filterType: 'all',  // all / nextday / shortterm
  _exportTextAll: '',
  _exportCodesCsv: '',

  /** 渲染首页准确率卡片（仪表盘风格） */
  _renderAccuracyCard() {
    const stats = AutoVerify.getStats();
    let html = '';

    if (stats.uniqueDays === 0) {
      html += '<div class="accuracy-card">';
      html += '<div class="accuracy-empty">暂无核实数据，明日开盘后自动统计</div>';
      html += '</div>';
      return html;
    }

    html += '<div class="accuracy-card">';
    html += '<div class="accuracy-card-header">🎯 模型准确率总览</div>';
    html += '<div class="accuracy-grid">';

    // 累计胜率（大数字金色）
    html += '<div class="accuracy-item accuracy-item--main">';
    html += '<div class="accuracy-value">' + stats.totalWinRate + '%</div>';
    html += '<div class="accuracy-label">累计胜率</div>';
    html += '</div>';

    // 累计样本
    html += '<div class="accuracy-item">';
    html += '<div class="accuracy-value-sm">' + stats.uniqueDays + '天 / ' + stats.totalStockCount + '只</div>';
    html += '<div class="accuracy-label">累计样本</div>';
    html += '</div>';

    // 近7日胜率
    const last7Color = stats.last7.rate >= 70 ? '#00e676' : stats.last7.rate >= 50 ? '#ff9800' : '#ff5252';
    html += '<div class="accuracy-item">';
    html += '<div class="accuracy-value-sm" style="color:' + last7Color + '">' + stats.last7.rate + '%</div>';
    html += '<div class="accuracy-label">近' + stats.last7.days + '日胜率</div>';
    html += '</div>';

    // 近30日胜率
    const last30Color = stats.last30.rate >= 70 ? '#00e676' : stats.last30.rate >= 50 ? '#ff9800' : '#ff5252';
    html += '<div class="accuracy-item">';
    html += '<div class="accuracy-value-sm" style="color:' + last30Color + '">' + stats.last30.rate + '%</div>';
    html += '<div class="accuracy-label">近' + stats.last30.days + '日胜率</div>';
    html += '</div>';

    // 最佳单日
    if (stats.bestDay) {
      html += '<div class="accuracy-item">';
      html += '<div class="accuracy-value-sm" style="color:#ffd54f">' + stats.bestDay.winRate + '%</div>';
      html += '<div class="accuracy-label">🏆 最佳单日 · ' + stats.bestDay.date + '</div>';
      html += '</div>';
    }

    html += '</div>'; // accuracy-grid
    html += '</div>'; // accuracy-card

    return html;
  },

  /** 渲染首页台账内容 */
  render() {
    const container = document.getElementById('homeLedgerBody');
    if (!container) return;

    const ndSnaps = (typeof NextDayPrediction !== 'undefined' ? NextDayPrediction._loadSnapshots() : [])
      .map(s => ({ ...s, _type: 'nextday' }));
    const stSnaps = (typeof ShortTermLedger !== 'undefined' ? ShortTermLedger._loadSnapshots() : [])
      .map(s => ({ ...s, _type: 'shortterm' }));
    // v4.4 P28: 过滤掉周末的快照（不删除数据，仅显示时过滤）
    const ndFiltered = ndSnaps.filter(s => !AutoVerify._isNonTradingDate(s.date));
    const stFiltered = stSnaps.filter(s => !AutoVerify._isNonTradingDate(s.date));

    if (ndFiltered.length === 0 && stFiltered.length === 0) {
      container.innerHTML = '<div class="empty-tip">暂无历史台账数据<br><span style="font-size:11px;color:var(--text-muted)">短线榜加载后自动生成快照，次日上涨概率需手动扫描生成</span></div>';
      return;
    }

    // 合并并按日期倒序
    const all = [...ndFiltered, ...stFiltered];
    // 统计
    const totalDays = new Set(all.map(s => s.date)).size;
    const verifiedSnaps = all.filter(s => s.verified === true);
    const totalHit = verifiedSnaps.reduce((sum, s) => sum + (s.hitCount || 0), 0);
    const totalResolved = verifiedSnaps.reduce((sum, s) => sum + (s.resolvedCount || 0), 0);
    const avgRate = totalResolved > 0 ? Math.round(totalHit / totalResolved * 100) : 0;

    // 待核实数（v4.4 P27: 兼容新旧快照格式）
    const todayStr = NextDayPrediction._todayStr();
    const pendingCount = all.filter(s => {
      if (s.verified === true) return false;
      // 新格式（次日榜）：目标日 <= 今天 才可核实
      if (s.baseDate) return s.date <= todayStr;
      // 旧格式 / 短线榜：日期不是今天就可核实
      return s.date !== todayStr;
    }).length;

    let html = '';

    // v4.4 P25: 准确率总览卡片已从首页移除（保留台账页面详细统计）

    // 筛选Tab
    html += '<div class="toplist-tabs" style="margin-bottom:10px">';
    html += '<button class="toplist-tab' + (this._filterType === 'all' ? ' active' : '') + '" onclick="HomeLedger.setFilter(\'all\')" style="font-size:12px;padding:8px 4px">全部</button>';
    html += '<button class="toplist-tab' + (this._filterType === 'nextday' ? ' active' : '') + '" onclick="HomeLedger.setFilter(\'nextday\')" style="font-size:12px;padding:8px 4px">🎯 次日榜</button>';
    html += '<button class="toplist-tab' + (this._filterType === 'shortterm' ? ' active' : '') + '" onclick="HomeLedger.setFilter(\'shortterm\')" style="font-size:12px;padding:8px 4px">⚡ 短线榜</button>';
    html += '</div>';

    // 统计卡片
    html += '<div class="home-ledger-stats">';
    html += '<div class="home-ledger-stat"><div class="hl-num">' + totalDays + '</div><div class="hl-label">交易日</div></div>';
    html += '<div class="home-ledger-stat"><div class="hl-num">' + verifiedSnaps.length + '</div><div class="hl-label">已核实</div></div>';
    html += '<div class="home-ledger-stat"><div class="hl-num" style="color:#00e676">' + avgRate + '%</div><div class="hl-label">平均胜率</div></div>';
    html += '<div class="home-ledger-stat"><div class="hl-num" style="color:#ff9800">' + pendingCount + '</div><div class="hl-label">待核实</div></div>';
    html += '</div>';

    // 核实按钮
    if (pendingCount > 0) {
      html += '<div style="display:flex;gap:8px;margin-bottom:12px">';
      html += '<button onclick="HomeLedger.verifyAllFromHome()" class="btn-primary" style="flex:1;padding:10px;font-size:12px;background:rgba(0,230,118,0.15);border:1px solid rgba(0,230,118,0.4);color:#00e676">✅ 核实全部待核实（' + pendingCount + '）</button>';
      html += '</div>';
    }

    // 日期列表（按日期分组，同日可能有次日+短线两条）
    const filtered = this._filterType === 'all' ? all : all.filter(s => s._type === this._filterType);
    // 按日期倒序排列
    filtered.sort((a, b) => b.date.localeCompare(a.date) || (b.ts || 0) - (a.ts || 0));

    html += '<div class="home-ledger-date-list">';
    filtered.forEach((s, idx) => {
      const uniqueKey = s._type + '-' + s.date + '-' + (s.ts || idx);
      const isExpanded = this._expandedIdx === uniqueKey;
      const typeLabel = s._type === 'nextday' ? '次日' : '短线';
      const typeCls = s._type === 'nextday' ? 'nd' : 'st';
      const stockCount = s.stocks ? s.stocks.length : 0;

      html += '<div class="home-ledger-item" onclick="HomeLedger.toggleExpand(\'' + uniqueKey + '\')">';
      html += '<div class="hli-date">' + s.date + '</div>';
      html += '<span class="hli-type ' + typeCls + '">' + typeLabel + '</span>';
      html += '<div class="hli-count">' + stockCount + '只</div>';
      if (s.verified === true) {
        const wr = s.winRate || 0;
        const wrColor = wr >= 70 ? '#00e676' : wr >= 50 ? '#ff9800' : '#ff5252';
        html += '<div class="hli-winrate" style="color:' + wrColor + '">✅ ' + wr + '%</div>';
      } else {
        html += '<div class="hli-winrate" style="color:#8a8e9b">⏳</div>';
      }
      html += '</div>';

      if (isExpanded) {
        html += '<div class="home-ledger-detail">';
        (s.stocks || []).forEach((stock, sIdx) => {
          const isV = stock.verified === true;
          const chgColor = isV
            ? ((stock.nextChangePct || 0) >= 0 ? '#ff4757' : '#00e676')
            : '#8a8e9b';
          const chgStr = isV
            ? ((stock.nextChangePct >= 0 ? '+' : '') + stock.nextChangePct.toFixed(2) + '%')
            : '待核实';
          const codeClean = (stock.code || '').replace(/^(sh|sz|bj)/, '').toUpperCase();

          html += '<div class="hld-stock" onclick="event.stopPropagation();App.analyzeStock(\'' + stock.code + '\')">';
          html += '<div class="hld-rank">' + (sIdx + 1) + '</div>';
          html += '<div class="hld-name">' + (stock.name || codeClean) + IndexMember.tagHtml(stock.code, { compact: true }) + '</div>';
          html += '<div class="hld-code">' + codeClean + '</div>';
          html += '<div class="hld-chg" style="color:' + chgColor + '">' + chgStr + '</div>';
          html += '</div>';
        });
        // 导出按钮
        html += '<div style="text-align:center;padding:8px 0 4px">';
        html += '<button onclick="event.stopPropagation();HomeLedger.exportDayStocks(\'' + s._type + '\',' + idx + ')" class="btn-primary" style="padding:6px 16px;font-size:11px;background:rgba(0,212,255,0.12);border:1px solid rgba(0,212,255,0.3);color:#00d4ff">📋 导出股票</button>';
        html += '</div>';
        html += '</div>';
      }
    });
    html += '</div>';

    container.innerHTML = html;
  },

  setFilter(type) {
    this._filterType = type;
    this._expandedIdx = null;
    this.render();
  },

  toggleExpand(key) {
    this._expandedIdx = (this._expandedIdx === key) ? null : key;
    this.render();
  },

  /** 从首页台账发起批量核实（v4.4 P41: 使用runCloseVerification） */
  async verifyAllFromHome() {
    const container = document.getElementById('homeLedgerBody');
    if (container) container.innerHTML = '<div class="loading-pulse">正在核实所有待核实数据...</div>';
    // v4.4 P41: 直接使用runCloseVerification，不再走silentVerify分发
    AutoVerify._done = false;
    await AutoVerify.runCloseVerification();
    this.render();
    Utils.toast ? Utils.toast('核实完成') : null;
  },

  /** 导出台账中某日的股票 */
  exportDayStocks(type, idx) {
    const snaps = type === 'nextday'
      ? NextDayPrediction._loadSnapshots()
      : ShortTermLedger._loadSnapshots();
    // 重新排序保持一致
    snaps.sort((a, b) => b.date.localeCompare(a.date) || (b.ts || 0) - (a.ts || 0));
    const snap = snaps[idx];
    if (!snap || !snap.stocks) return;
    this._showExportPopup(snap.stocks, snap.date + (type === 'nextday' ? ' 次日榜' : ' 短线榜'));
  },

  /** 导出当前展示的TOP10榜单 */
  exportCurrentList(which) {
    let stocks = [];
    let label = '';
    if (which === 'shortterm') {
      // 取当前渲染的短线榜数据
      const snaps = ShortTermLedger._loadSnapshots();
      if (snaps.length > 0) {
        stocks = snaps[0].stocks || [];
        label = snaps[0].date + ' 短线潜力TOP10';
      } else {
        // 尝试从 DOM 获取当前加载的
        Utils.toast ? Utils.toast('暂无短线榜数据') : null;
        return;
      }
    } else {
      const snaps = NextDayPrediction._loadSnapshots();
      if (snaps.length > 0) {
        stocks = snaps[0].stocks || [];
        label = snaps[0].date + ' 次日上涨概率TOP10';
      } else {
        Utils.toast ? Utils.toast('暂无次日榜数据') : null;
        return;
      }
    }
    if (stocks.length === 0) {
      Utils.toast ? Utils.toast('榜单暂无股票数据') : null;
      return;
    }
    this._showExportPopup(stocks, label);
  },

  _showExportPopup(stocks, title) {
    // 移除旧的
    const old = document.getElementById('export-popup-overlay');
    if (old) old.remove();

    const overlay = document.createElement('div');
    overlay.id = 'export-popup-overlay';
    overlay.className = 'export-popup-overlay';
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

    const codeClean = stocks.map(s => (s.code || '').replace(/^(sh|sz|bj)/, '').toUpperCase());
    const textLines = stocks.map((s, i) => {
      const code = codeClean[i];
      return code + ' ' + (s.name || '');
    });
    // 暂存到对象属性，避免在onclick里编码长字符串
    this._exportTextAll = textLines.join('\n');
    this._exportCodesCsv = codeClean.join(',');

    overlay.innerHTML = '<div class="export-popup">'
      + '<h3>📋 ' + (title || '导出股票') + '</h3>'
      + '<button class="ep-btn" onclick="HomeLedger._doCopy(\'text\')">'
      + '<span class="ep-icon">📝</span>复制名称+代码（每行一个）</button>'
      + '<button class="ep-btn" onclick="HomeLedger._doCopy(\'csv\')">'
      + '<span class="ep-icon">🔢</span>仅复制代码（逗号分隔）</button>'
      + '<button class="ep-cancel" onclick="document.getElementById(\'export-popup-overlay\').remove()">取消</button>'
      + '</div>';
    document.body.appendChild(overlay);
  },

  async _doCopy(type) {
    const text = type === 'csv' ? this._exportCodesCsv : this._exportTextAll;
    try {
      await navigator.clipboard.writeText(text);
      Utils.toast ? Utils.toast('已复制到剪贴板') : null;
    } catch (e) {
      // fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); Utils.toast ? Utils.toast('已复制到剪贴板') : null; }
      catch (e2) { Utils.toast ? Utils.toast('复制失败，请手动复制') : null; }
      document.body.removeChild(ta);
    }
    const overlay = document.getElementById('export-popup-overlay');
    if (overlay) overlay.remove();
  }
};

// ============================================================
// 12. App - 主入口
// ============================================================
const App = {
  currentStock: null,
  klineChart: null,
  techChart: null,
  sevenDimChart: null,
  _klineData: null,    // 当前K线原始数据（用于切换指标重绘）
  _klineQuote: null,   // 当前行情
  _klineOverlay: 'ma', // K线主图叠加：ma / boll / none
  _klineCount: 60,     // K线加载根数

  /** 初始化应用 */
  _isDirty: false, // 是否有未保存的编辑操作
  _previousPage: 'home', // 上一个页面

  init() {
    // 初始化导航
    Navigation.init();
    
    // 注册Service Worker
    this.registerSW();

    // v4.4 P29: 初始化版本号显示
    this.initVersionDisplay();

    // 绑定搜索事件
    Search.bindInput('homeSearchInput', 'homeSearchResults', 'App.selectFromHomeSearch');
    Search.bindInput('analysisSearchInput', 'analysisSearchResults', 'App.selectFromAnalysisSearch');
    Search.bindInput('watchlistSearchInput', 'watchlistSearchResults', 'App.selectFromWatchlistSearch');

    // 更新时间
    this.updateTime();
    setInterval(() => this.updateTime(), 1000);

    // 加载首页数据
    this.loadHotStocks();

    // v4.4 P40: 启动短线榜智能自动刷新
    try { this._startAutoRefresh(); } catch(e) { console.warn('[P40] startAutoRefresh init error:', e); }

    // v4.4 P11: 静默自动核实昨日及更早未核实数据（异常隔离，不影响主功能）
    // v4.4 P36: 1秒后启动（更快响应） + 立即显示初始状态条
    setTimeout(() => {
      try { AutoVerify._showInitialStatus(); } catch(e) {}
      try { AutoVerify.silentVerify(); } catch(e) { console.warn('[AutoVerify] init error:', e); }
      // v4.4 P34: 启动15:00自动核实调度器
      try { AutoVerify._startScheduler(); } catch(e) { console.warn('[AutoVerify] scheduler init error:', e); }
    }, 1000);

    // v5.14: 数据通道自动扫描（延后3秒，避免抢占首屏请求；失败静默、不 toast、不阻塞 UI）
    setTimeout(() => {
      try {
        if (typeof ChannelManager !== 'undefined') ChannelManager.autoScan();
      } catch(e) { console.warn('[ChannelManager] autoScan init error:', e); }
    }, 3000);

    // v4.4 P17: 价值投资模块——静默刷新价值榜单 + 长期持仓价格（异常隔离）
    setTimeout(() => {
      try { ValueScreener.autoRefreshIfNeeded(); } catch(e) { console.warn('[ValueScreener] init error:', e); }
      try { LongTermPortfolio.refreshPrices(); } catch(e) { console.warn('[LongTerm] init error:', e); }
    }, 5000);

    // v4.4 P40: 定时刷新（5分钟）— 仅自选股列表，短线榜由智能自动刷新接管
    setInterval(() => {
      if (Navigation.currentPage === 'watchlist') {
        Watchlist.render();
      }
    }, 300000);

    // 退出确认：防止误关闭
    window.addEventListener('beforeunload', (e) => {
      if (this._isDirty || Auth.isLoggedIn()) {
        e.preventDefault();
        e.returnValue = '确定退出智股分析？';
        return e.returnValue;
      }
    });
  },

  /** 标记页面有未保存修改 */
  setDirty(dirty) {
    this._isDirty = dirty;
  },

  /** 返回上一页（v4.2：history栈，兼容边缘滑动手势/安卓返回键/浏览器后退） */
  goBack() {
    if (Navigation.currentPage === 'home') return; // 首页不处理
    // 如果在编辑状态，确认退出
    if (this._isDirty) {
      if (!confirm('您有未完成的编辑操作，确定要返回吗？')) return;
      this._isDirty = false;
    }
    Navigation.goBack();
  },

  /** 注册Service Worker（便携版/非http协议下跳过） */
  registerSW() {
    if (window.__PORTABLE__) return; // 单文件便携版不注册SW
    if (location.protocol === 'file:') return;
    if ('serviceWorker' in navigator) {
      // v4.4 P30: 检测新SW安装完成
      let swUpdateReady = false;
      navigator.serviceWorker.register('./sw.js').then(reg => {
        // 检测到新版本SW已下载
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // 有新版本等待安装
              swUpdateReady = true;
              console.log('[SW] 新版本就绪，等待用户确认更新');
              const statusEl = document.getElementById('updateStatus');
              const btnEl = document.getElementById('checkUpdateBtn');
              if (statusEl) {
                statusEl.innerHTML = '<span style="color:#00e676">✅ 发现新版本，点击下方按钮更新</span>';
              }
              if (btnEl) {
                btnEl.textContent = '立即更新';
                btnEl.style.borderColor = '#00e676';
                btnEl.style.color = '#00e676';
                btnEl.onclick = () => {
                  newWorker.postMessage({ type: 'SKIP_WAITING' });
                };
              }
            }
          });
        });
        // SW controller变更时自动刷新
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          window.location.reload();
        });
        // 启动时静默检查一次更新
        reg.update();
      }).catch(err => {
        console.log('SW registration failed:', err);
      });
    }
  },

  /** v4.4 P29: 手动检查更新 */
  checkUpdate() {
    const statusEl = document.getElementById('updateStatus');
    const btnEl = document.getElementById('checkUpdateBtn');
    if (!('serviceWorker' in navigator)) {
      if (statusEl) statusEl.innerHTML = '<span style="color:#ff5252">当前浏览器不支持Service Worker</span>';
      return;
    }
    if (statusEl) statusEl.innerHTML = '<span style="color:var(--text-secondary)">正在检查更新...</span>';
    if (btnEl) { btnEl.disabled = true; btnEl.textContent = '检查中...'; }
    navigator.serviceWorker.getRegistration().then(reg => {
      if (!reg) {
        if (statusEl) statusEl.innerHTML = '<span style="color:#ff5252">未注册Service Worker</span>';
        if (btnEl) { btnEl.disabled = false; btnEl.textContent = '检查更新'; }
        return;
      }
      // 先检查是否有waiting的SW
      if (reg.waiting) {
        if (statusEl) statusEl.innerHTML = '<span style="color:#00e676">✅ 发现新版本，点击更新</span>';
        if (btnEl) {
          btnEl.disabled = false;
          btnEl.textContent = '立即更新';
          btnEl.style.borderColor = '#00e676';
          btnEl.style.color = '#00e676';
          btnEl.onclick = () => { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); };
        }
        return;
      }
      // 触发更新检查
      reg.update().then(() => {
        // 等待2秒看是否有新SW进入waiting
        setTimeout(() => {
          if (reg.waiting) {
            if (statusEl) statusEl.innerHTML = '<span style="color:#00e676">✅ 发现新版本，点击更新</span>';
            if (btnEl) {
              btnEl.disabled = false;
              btnEl.textContent = '立即更新';
              btnEl.style.borderColor = '#00e676';
              btnEl.style.color = '#00e676';
              btnEl.onclick = () => { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); };
            }
          } else if (reg.installing) {
            if (statusEl) statusEl.innerHTML = '<span style="color:var(--text-secondary)">正在下载新版本...</span>';
            if (btnEl) { btnEl.disabled = false; btnEl.textContent = '检查更新'; }
          } else {
            if (statusEl) statusEl.innerHTML = '<span style="color:var(--text-secondary)">✅ 当前已是最新版本</span>';
            if (btnEl) { btnEl.disabled = false; btnEl.textContent = '检查更新'; }
          }
        }, 2000);
      }).catch(() => {
        if (statusEl) statusEl.innerHTML = '<span style="color:#ff5252">检查更新失败，请稍后重试</span>';
        if (btnEl) { btnEl.disabled = false; btnEl.textContent = '检查更新'; }
      });
    }).catch(() => {
      if (statusEl) statusEl.innerHTML = '<span style="color:#ff5252">检查更新失败，请稍后重试</span>';
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = '检查更新'; }
    });
  },

  /** v4.4 P29: 初始化版本号显示 */
  initVersionDisplay() {
    const ver = CONFIG.VERSION || 'unknown';
    // 设置页版本号
    const settingsVer = document.getElementById('settingsVersion');
    if (settingsVer) settingsVer.textContent = ver;
    // 关于页版本号
    const aboutVer = document.getElementById('aboutVersion');
    if (aboutVer) aboutVer.textContent = '智股分析 ' + ver;
  },

  /** v4.4 P11: 首页主Tab切换（明日预测 / 历史台账 / 价值投资 v4.4 P17） */
  switchMainTab(tab) {
    const tabPredict = document.getElementById('mainTabPredict');
    const tabLedger = document.getElementById('mainTabLedger');
    const tabValue = document.getElementById('mainTabValue');
    const panePredict = document.getElementById('mainPanePredict');
    const paneLedger = document.getElementById('mainPaneLedger');
    const paneValue = document.getElementById('mainPaneValue');
    if (!tabPredict || !tabLedger) return;

    // 重置所有
    [tabPredict, tabLedger, tabValue].forEach(t => t && t.classList.remove('active'));
    [panePredict, paneLedger, paneValue].forEach(p => p && (p.style.display = 'none'));

    if (tab === 'ledger') {
      tabLedger.classList.add('active');
      paneLedger.style.display = '';
      HomeLedger.render();
    } else if (tab === 'value') {
      if (tabValue) tabValue.classList.add('active');
      if (paneValue) paneValue.style.display = '';
      try { ValueScreener.renderLatest(); } catch(e) { console.warn('[ValueScreener] render error:', e); }
    } else {
      tabPredict.classList.add('active');
      panePredict.style.display = '';
    }
  },

  /** 首页双榜Tab切换（v4.1：短线潜力 / 次日上涨概率） */
  switchTopList(tab) {
    const tabHot = document.getElementById('tabHot');
    const tabNext = document.getElementById('tabNext');
    const paneHot = document.getElementById('paneHot');
    const paneNext = document.getElementById('paneNext');
    if (!tabHot || !tabNext) return;
    if (tab === 'next') {
      tabHot.classList.remove('active');
      tabNext.classList.add('active');
      paneHot.style.display = 'none';
      paneNext.style.display = '';
      // 首次切到次日榜：有快照直接展示，无快照保留默认提示
      NextDayPrediction.renderLatest();
    } else {
      tabNext.classList.remove('active');
      tabHot.classList.add('active');
      paneNext.style.display = 'none';
      paneHot.style.display = '';
    }
  },

  /** 更新时间显示 */
  updateTime() {
    const now = new Date();
    const str = now.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    document.getElementById('headerTime').textContent = str;
  },

  /** 页面切换（统一入口；副作用在 Navigation._showPage，history回退时同样触发） */
  switchPage(pageName) {
    Navigation.switchTo(pageName);
  },

  /** 加载短线潜力TOP10（板块热度+主力资金+量价技术）
   *  多数据源多级降级：行业板块 → 概念板块 → 全市场活跃股 → 腾讯静态热门 */
  async loadHotStocks(opts) {
    const isAutoRefresh = opts && opts.autoRefresh;
    // v5.16: 静默模式——仅供「事后补算」使用，只取数打分入库，绝不覆盖首页榜单/滚动位置
    const isSilent = !!(opts && opts.silent);
    const container = document.getElementById('hotStocks');
    const savedScroll = isAutoRefresh ? (document.documentElement.scrollTop || document.body.scrollTop) : 0;
    if (!isAutoRefresh && !isSilent) {
      container.innerHTML = '<div class="loading-pulse">正在扫描热门板块与主力资金...</div>';
    }

    let hotSectors = [];
    let candidates = [];
    let fallbackMode = 'normal';  // normal / concept / market / static

    // v4.4 P40: 强制刷新时清除板块/排行相关缓存，确保拿到最新数据
    if (opts && opts.force) {
      const cache = DataAPI._cache || {};
      for (const key of Object.keys(cache)) {
        if (key.startsWith('sectorRank_') || key.startsWith('topMarketStocks') || key.startsWith('capitalFlow')) {
          delete cache[key];
        }
      }
    }

    try {
      await HeavyTaskLock.run('App.loadHotStocks', async () => {
      // ====== 第1步：多源获取板块数据（带降级）======
      // 源1：行业板块
      let sectors = await DataAPI.fetchSectorRank(10).catch(e => { console.warn('行业板块失败', e); return []; });
      if (sectors.length > 0) {
        hotSectors = sectors.filter(s => s.changePct > 0 || s.mainFlow > 0).slice(0, 8);
      }
      // 源2：概念板块（行业板块失败时降级）
      if (hotSectors.length === 0) {
        console.warn('[短线TOP10] 行业板块为空，降级到概念板块');
        const concepts = await DataAPI.fetchConceptSectors(12).catch(e => { console.warn('概念板块失败', e); return []; });
        if (concepts.length > 0) {
          hotSectors = concepts.filter(s => s.changePct > 0 || s.mainFlow > 0).slice(0, 8);
          fallbackMode = 'concept';
        }
      }
      // 源3：全市场活跃股（概念板块也失败时的最终降级）
      if (hotSectors.length === 0) {
        console.warn('[短线TOP10] 板块接口全部失败，降级到全市场活跃股');
        const topStocks = await DataAPI.fetchTopMarketStocks(100).catch(e => { console.warn('全市场排行失败', e); return []; });
        if (topStocks.length > 0) {
          // 用本地SECTORS映射给每只股票补板块信息
          const stockSectorMap = {};  // sectorName -> {name, changePct, mainFlow, upCount, downCount}
          for (const st of topStocks) {
            const sectorInfo = CONFIG.SECTORS[st.code];
            const sectorName = sectorInfo ? sectorInfo.name : '全市场活跃';
            st.sectorName = sectorName;
            st.sectorCode = 'fallback_' + sectorName;
            if (!stockSectorMap[sectorName]) {
              stockSectorMap[sectorName] = {
                name: sectorName, changePct: st.changePct || 0,
                mainFlow: st.mainFlow || 0, upCount: 0, downCount: 0
              };
            } else {
              stockSectorMap[sectorName].upCount++;
            }
          }
          hotSectors = Object.values(stockSectorMap)
            .sort((a, b) => (b.mainFlow || 0) - (a.mainFlow || 0))
            .slice(0, 8);
          candidates = topStocks.slice(0, 40);
          fallbackMode = 'market';
        }
      }

      // 源4：腾讯静态热门（所有API都失败时的最后保底）
      if (hotSectors.length === 0) {
        console.warn('[短线TOP10] 所有接口失败，最终降级到静态热门池');
        const quotes = await DataAPI.fetchQuotes(CONFIG.HOT_STOCKS).catch(e => []);
        const arr = [];
        for (const [code, q] of Object.entries(quotes || {})) {
          if (!q.price || q.price <= 0) continue;
          const sectorInfo = CONFIG.SECTORS[code];
          arr.push({
            code, name: q.name, price: q.price,
            changePct: q.changePct || 0,
            volume: q.volume || 0,
            amount: q.amount || 0,
            amplitude: Math.abs(q.changePct || 0) * 1.2,
            turnover: q.turnover || 0,
            pe: q.pe || 0,
            mainFlow: 0,
            pb: q.pb || 0,
            marketCap: q.marketCap || 0,
            sectorName: sectorInfo ? sectorInfo.name : '热门蓝筹',
            sectorCode: 'static',
          });
        }
        candidates = arr;
        hotSectors = [{ name: '热门蓝筹', changePct: 0, mainFlow: 0, upCount: 0, downCount: 0 }];
        fallbackMode = 'static';
      }

      // ====== 第2步：从板块获取成分股（仅 normal/concept 模式）======
      const sectorInfoMap = {};  // 保存板块完整信息用于评分
      if (fallbackMode === 'normal' || fallbackMode === 'concept') {
        const sectorStockMap = {};
        const stockMap = {};
        for (const sec of hotSectors) {
          sectorInfoMap[sec.code] = sec;  // 保存板块对象
          const stocks = await DataAPI.fetchSectorStocks(sec.code, 8).catch(e => {
            console.warn('板块', sec.name, '成分股失败', e); return [];
          });
          if (stocks.length > 0) {
            sectorStockMap[sec.code] = { sector: sec, stocks };
            for (const st of stocks) {
              if (!stockMap[st.code]) {
                stockMap[st.code] = { ...st, sectorCode: sec.code, sectorName: sec.name };
              }
            }
          }
        }
        candidates = Object.values(stockMap);

        // 板块成分股全部失败时，再降级到全市场活跃股
        if (candidates.length === 0) {
          console.warn('[短线TOP10] 板块成分股全部失败，降级到全市场活跃股');
          const topStocks = await DataAPI.fetchTopMarketStocks(100).catch(e => []);
          if (topStocks.length > 0) {
            candidates = topStocks.map(st => {
              const sectorInfo = CONFIG.SECTORS[st.code];
              return {
                ...st,
                sectorName: sectorInfo ? sectorInfo.name : '全市场活跃',
                sectorCode: 'market_fallback'
              };
            });
            fallbackMode = 'market';
            hotSectors = [{ name: '全市场活跃', changePct: 0, mainFlow: 0, upCount: 0, downCount: 0 }];
          }
        }
      }

      if (candidates.length === 0) {
        if (!isSilent) {
          container.innerHTML = `
          <div class="empty-tip">
            未获取到行情数据，可能网络或数据源异常<br>
            <button class="st-retry-btn" onclick="App.loadHotStocks()">🔄 点击重试</button>
          </div>`;
        }
        return;
      }

      // ====== 第3步：拉K线+资金流+新闻，计算四维评分 ======
      const klinePromises = candidates.map(c => DataAPI.fetchKline(c.code, 60).catch(() => null));
      const flowPromises = candidates.map(c => DataAPI.fetchCapitalFlowStock(c.code, 3).catch(() => null));
      const newsPromises = candidates.map(c => DataAPI.fetchNews(c.code).catch(() => []));
      const [klinesArr, flowsArr, newsArr] = await Promise.all([
        Promise.all(klinePromises), Promise.all(flowPromises), Promise.all(newsPromises)
      ]);

      const scored = [];
      for (let i = 0; i < candidates.length; i++) {
        const c = candidates[i];
        const klines = klinesArr[i];
        const flowData = flowsArr[i];
        const news = newsArr[i] || [];
        // 构造板块信息用于评分（优先用真实板块，降级模式构造虚拟板块）
        let sector = sectorInfoMap[c.sectorCode] || null;
        if (!sector) {
          sector = {
            name: c.sectorName || '全市场',
            changePct: c.changePct || 0,
            mainFlow: c.mainFlow || 0,
            upCount: 10,
            downCount: 5,
          };
        }
        const capitalScore = this._scoreCapitalMovement(c, flowData);
        const sectorScore = this._scoreSectorTrend(sector, klines);
        const policyScore = this._scorePolicyImpact(news);
        const newsScore = this._scoreCompanyNews(news, c);
        // 筹码结构 + 压力位分析
        const chip = Utils.calcChipDistribution(klines, c.price);
        const sr = Utils.calcSupportResistance(klines, c.price);
        // 筹码调整因子（-8 ~ +8）：获利盘适中+集中度高+有上涨空间加分；高位获利盘过多/上方重压扣分
        let chipAdj = 0;
        if (chip.profitRatio >= 50 && chip.profitRatio <= 80) chipAdj += 4;          // 获利盘适中，健康
        else if (chip.profitRatio > 90) chipAdj -= 6;                               // 获利盘过多，抛压风险
        else if (chip.profitRatio < 20) chipAdj -= 3;                               // 套牢盘过多，上行阻力大
        if (chip.concentration > 0 && chip.concentration < 15) chipAdj += 3;         // 筹码集中，主力控盘
        else if (chip.concentration > 30) chipAdj -= 2;                             // 筹码分散
        if (chip.pressureDistance >= 5 && chip.pressureDistance <= 15) chipAdj += 3; // 距上方筹码压力有合理空间
        else if (chip.pressureDistance > 0 && chip.pressureDistance < 2) chipAdj -= 4; // 紧贴压力位
        if (sr.resistance > c.price) {
          const distSR = (sr.resistance - c.price) / c.price * 100;
          if (distSR >= 3 && distSR <= 12) chipAdj += 2;
          else if (distSR < 1.5) chipAdj -= 3;
        }
        const rawTotal = capitalScore * 0.30 + sectorScore * 0.25 + policyScore * 0.25 + newsScore * 0.20;
        const total = Math.max(0, Math.min(100, Math.round(rawTotal + chipAdj)));

        let probTag = '观望';
        if (total >= 85) probTag = '强势';
        else if (total >= 75) probTag = '偏强';
        else if (total >= 60) probTag = '中性偏强';
        else if (total >= 45) probTag = '中性';

        let category = '波段';
        if (c.turnover >= 5 && c.amplitude >= 4 && total >= 65) category = '日内';
        else if (klines && klines.length >= 10) {
          const last3 = klines.slice(-3);
          let cum3 = 0;
          for (let j = 1; j < last3.length; j++) {
            cum3 += (last3[j].close - last3[j-1].close) / last3[j-1].close * 100;
          }
          if (cum3 > 6) category = '波段';
        }

        const risks = this._getShortTermRisks(c, klines, flowData, chip, sr);
        const logic = this._getShortTermLogic(c, sector, flowData, klines, capitalScore, sectorScore, policyScore, newsScore, news, chip, sr);

        // 计算五维量化分和操作分
        const fiveDim = Utils.fiveDimScore(c, klines);
        const quantScore = fiveDim.total;
        const opAdvice = Watchlist.getAdvice(quantScore);

        scored.push({
          code: c.code, name: c.name, price: c.price, changePct: c.changePct,
          sectorName: c.sectorName || '全市场',
          turnover: c.turnover, amount: c.amount, pe: c.pe, marketCap: c.marketCap,
          total, capitalScore, sectorScore, policyScore, newsScore,
          chip, sr,
          probTag, category, risks, logic,
          quantScore, opAdvice
        });
      }

      // ====== 第4步：排序取TOP10并渲染 ======
      scored.sort((a, b) => b.total - a.total);
      const top10 = scored.slice(0, 10);
      // v5.16: 先保存快照（定稿/版本/补算语义），再渲染——渲染才能拿到准确的「榜单归属」标识
      let _boardMeta = null;
      if (typeof ShortTermLedger !== 'undefined') {
        try {
          _boardMeta = this._persistShortTermSnapshot(top10, hotSectors.slice(0, 5), fallbackMode, opts);
        } catch (e) { console.warn('保存短线快照失败', e); }
      }
      // v5.16: 静默补算——取数+打分+入库已完成，不渲染首页、不改 this._shortTermAll
      if (isSilent) {
        console.log('[短线快照] v5.16 静默补算完成，不渲染首页榜单');
        return;
      }
      this._shortTermAll = top10;            // 保存全量供排序切换
      this._shortTermSortKey = 'composite';  // 默认综合排序
      this._shortTermCtx = { topSectors: hotSectors.slice(0, 5), fallbackMode };
      this._shortTermBoardMeta = _boardMeta; // v5.16: 榜单归属（盘中/定稿/补算）
      this.renderShortTermTop10(top10, this._shortTermCtx.topSectors, this._shortTermCtx.fallbackMode);

      // v4.4 P40: 自动刷新后恢复滚动位置 + 更新状态时间
      if (isAutoRefresh && savedScroll) {
        requestAnimationFrame(() => { window.scrollTo(0, savedScroll); });
      }
      App._lastRefreshTime = new Date();
      App._updateAutoRefreshInfo();
      }); // end HeavyTaskLock.run
    } catch (e) {
      console.error('[短线TOP10] 整体异常:', e);
      if (!isSilent) {
        container.innerHTML = `
        <div class="empty-tip">
          加载异常：${e.message || '未知错误'}<br>
          <button class="st-retry-btn" onclick="App.loadHotStocks()">🔄 点击重试</button>
        </div>`;
      }
    }
  },

  /** v4.4 P35: 刷新首页短线榜胜率标识（核实完成后调用） */
  _refreshShortTermLedgerHint() {
    const container = document.getElementById('hotStocks');
    if (!container) return;
    const sourceMode = container.querySelector('.st-source-mode');
    if (!sourceMode) return;
    // 移除旧的badge
    const oldBadge = document.getElementById('stWinRateBadge');
    if (oldBadge) oldBadge.remove();
    // 读取最新已核实快照
    try {
      const latest = ShortTermLedger.getLatestVerified();
      if (latest) {
        const badge = document.createElement('span');
        badge.id = 'stWinRateBadge';
        badge.className = 'st-winrate-badge';
        badge.title = '最近核实：' + latest.date;
        badge.innerHTML = '📈 胜率 ' + latest.winRate + '%（' + latest.date.slice(5) + '）';
        sourceMode.appendChild(badge);
      }
    } catch(e) { console.warn('[P35] 刷新胜率标识异常:', e); }
  },

  // ====== v4.4 P40: 短线榜智能自动刷新系统 ======
  _autoRefreshTimer: null,
  _lastRefreshTime: null,
  _autoRefreshTickTimer: null,

  /** 启动智能自动刷新（在 init 中调用一次） */
  _startAutoRefresh() {
    // 清除已有定时器（幂等）
    if (this._autoRefreshTimer) clearInterval(this._autoRefreshTimer);
    if (this._autoRefreshTickTimer) clearInterval(this._autoRefreshTickTimer);

    // 每15秒tick一次，判断是否到刷新点
    this._autoRefreshTimer = setInterval(() => {
      try { this._tickAutoRefresh(); } catch(e) { console.warn('[P40] tick异常:', e); }
    }, 15000);

    // 每秒更新倒计时显示
    this._autoRefreshTickTimer = setInterval(() => {
      try { this._updateCountdownDisplay(); } catch(e) {}
    }, 1000);

    // 监听页面可见性变化
    document.addEventListener('visibilitychange', () => {
      try {
        if (!document.hidden) {
          // 页面重新可见，检查是否需要补刷
          this._tickAutoRefresh(true);
        }
      } catch(e) { console.warn('[P40] visibilitychange异常:', e); }
    });

    // 初始化状态显示
    this._updateAutoRefreshInfo();
    console.log('[P40] 智能自动刷新已启动');
  },

  /** 单次tick判断：是否满足刷新条件 */
  _tickAutoRefresh(fromVisible) {
    try {
      const now = new Date();

      // 页面不可见时跳过
      if (document.hidden && !fromVisible) return;

      // 不在首页时跳过
      if (typeof Navigation !== 'undefined' && Navigation.currentPage !== 'home') return;

      // 有弹窗/详情打开时跳过
      if (this._isModalOpen()) return;

      // 判断时段策略
      const interval = this._getRefreshInterval(now);
      if (interval <= 0) return; // 非交易时段，不刷新

      // 距上次刷新是否满间隔
      if (!this._lastRefreshTime) {
        // 首次启动，立即刷新
        this._doAutoRefresh();
        return;
      }

      const elapsed = (now - this._lastRefreshTime) / 1000;
      if (elapsed >= interval || fromVisible) {
        this._doAutoRefresh();
      }
    } catch(e) {
      console.warn('[P40] _tickAutoRefresh异常:', e);
    }
  },

  /** 获取当前时段对应的刷新间隔（秒），0表示不刷新 */
  _getRefreshInterval(now) {
    const isTradingDay = (typeof AutoVerify !== 'undefined' && AutoVerify._isTradingDay)
      ? AutoVerify._isTradingDay(now) : this._isTradingDaySimple(now);
    if (!isTradingDay) {
      // 周末不刷新
      return 0;
    }

    const isTradingHours = (typeof AutoVerify !== 'undefined' && AutoVerify._isTradingHours)
      ? AutoVerify._isTradingHours(now) : false;

    if (isTradingHours) return 60; // 盘中：60秒

    const h = now.getHours();
    if (h >= 15 && h < 23) return 300; // 收盘后15:00-23:00：5分钟

    return 0; // 夜间不刷新
  },

  /** 简易交易日判断（兜底；v5.23: 周末 + 法定节假日） */
  _isTradingDaySimple(date) {
    return TradingCalendar.isTradingDay(date);
  },

  /** 执行自动刷新（静默，不弹toast） */
  async _doAutoRefresh() {
    try {
      console.log('[P40] 自动刷新短线榜...');
      await this.loadHotStocks({ autoRefresh: true, force: true });
    } catch(e) {
      console.warn('[P40] 自动刷新失败:', e);
    }
  },

  /** 检测是否有弹窗/详情弹层打开 */
  _isModalOpen() {
    // 检查各类modal-overlay是否可见
    const overlays = document.querySelectorAll('.modal-overlay, .batch-modal-mask');
    for (const el of overlays) {
      if (el && el.style.display === 'flex') return true;
    }
    // 检查分析页是否正在展示（用户可能在查看详情）
    if (typeof Navigation !== 'undefined' && Navigation.currentPage === 'analysis') return true;
    return false;
  },

  /** 更新自动刷新状态信息 */
  _updateAutoRefreshInfo() {
    const el = document.getElementById('st-auto-refresh-info');
    if (!el) return;

    const now = new Date();
    const interval = this._getRefreshInterval(now);
    let infoHtml = '';

    if (this._lastRefreshTime) {
      const t = this._lastRefreshTime;
      const timeStr = String(t.getHours()).padStart(2,'0') + ':' +
                      String(t.getMinutes()).padStart(2,'0') + ':' +
                      String(t.getSeconds()).padStart(2,'0');
      infoHtml = '<span class="st-ar-time">🕒 ' + timeStr + '</span>';
    }

    if (interval > 0 && this._lastRefreshTime) {
      const elapsed = (now - this._lastRefreshTime) / 1000;
      const remaining = Math.max(0, Math.ceil(interval - elapsed));
      infoHtml += ' <span class="st-ar-next">· ' + remaining + 's后刷新</span>';
    } else if (interval === 300) {
      infoHtml += ' <span class="st-ar-status">· 收盘后每5分钟刷新</span>';
    } else if (interval === 0) {
      infoHtml += ' <span class="st-ar-status">· 当前非交易时段</span>';
    }

    el.innerHTML = infoHtml;
  },

  /** 每秒更新倒计时显示 */
  _updateCountdownDisplay() {
    const el = document.getElementById('st-auto-refresh-info');
    if (!el || !this._lastRefreshTime) return;

    const now = new Date();
    const interval = this._getRefreshInterval(now);

    if (interval > 0) {
      const elapsed = (now - this._lastRefreshTime) / 1000;
      const remaining = Math.max(0, Math.ceil(interval - elapsed));
      const nextEl = el.querySelector('.st-ar-next');
      if (nextEl) {
        nextEl.textContent = '· ' + remaining + 's后刷新';
      } else if (this._lastRefreshTime) {
        // 还没有next元素，刷新完整info
        this._updateAutoRefreshInfo();
      }
    } else {
      // 非交易时段，更新状态文案
      this._updateAutoRefreshInfo();
    }
  },


  /** 主力动向评分（0-100）：权重30% — 今日主力净流入+连续流入+大单占比+加速流入 */
  _scoreCapitalMovement(stock, flowData) {
    let s = 35;
    const amt = (stock && stock.amount) || 1;
    const flows = (flowData && flowData.flows) || [];
    const today = flowData && flowData.today;

    // 1) 今日主力净流入金额/占比（最重要）
    const todayMain = (today && today.main) || 0;
    const todayRatio = todayMain / amt;
    if (todayRatio > 0.15) s += 25;
    else if (todayRatio > 0.10) s += 20;
    else if (todayRatio > 0.05) s += 15;
    else if (todayRatio > 0.02) s += 10;
    else if (todayRatio > 0) s += 5;
    else if (todayRatio > -0.05) s -= 5;
    else if (todayRatio > -0.10) s -= 12;
    else s -= 20;

    // 2) 连续净流入天数加分
    if (flows.length >= 2) {
      let contDays = 0;
      for (let i = flows.length - 1; i >= 0; i--) {
        if (flows[i].main > 0) contDays++;
        else break;
      }
      if (contDays >= 3) s += 15;
      else if (contDays === 2) s += 10;
      else if (contDays === 1) s += 3;
      else s -= 5; // 连续流出
    }

    // 3) 超大单+大单占比（主力强度）
    if (today) {
      const superBig = today.superBig || 0;
      const big = today.big || 0;
      const bigTotal = superBig + big;
      const bigRatio = amt > 0 ? bigTotal / amt : 0;
      if (bigRatio > 0.12) s += 12;
      else if (bigRatio > 0.08) s += 8;
      else if (bigRatio > 0.04) s += 4;
      else if (bigRatio < -0.08) s -= 8;
    }

    // 4) 资金流入加速（今日>昨日>前日）加分
    if (flows.length >= 3) {
      const d0 = flows[flows.length - 1].main;
      const d1 = flows[flows.length - 2].main;
      const d2 = flows[flows.length - 3].main;
      if (d0 > d1 && d1 > d2 && d0 > 0) s += 10;
      else if (d0 > d1 && d0 > 0) s += 5;
      else if (d0 < d1 && d1 < d2 && d0 < 0) s -= 8;
    }

    return Math.max(0, Math.min(100, Math.round(s)));
  },

  /** 板块趋势评分（0-100）：权重25% — 板块涨幅+资金+涨家数占比+个股共振 */
  _scoreSectorTrend(sector, klines) {
    if (!sector) return 35;
    let s = 40;
    const chg = sector.changePct || 0;

    // 1) 板块当日涨跌幅（温和上涨1-3%最佳，暴涨防回调）
    if (chg >= 1 && chg <= 3) s += 20;          // 温和上涨最佳
    else if (chg > 3 && chg <= 5) s += 15;      // 偏强
    else if (chg > 5) s += 8;                   // 暴涨扣分防回调
    else if (chg >= 0.3 && chg < 1) s += 10;    // 小涨
    else if (chg >= 0 && chg < 0.3) s += 4;     // 平盘偏强
    else if (chg >= -1) s -= 5;                 // 小跌
    else if (chg >= -3) s -= 12;                // 偏弱
    else s -= 20;                               // 大跌

    // 2) 板块主力净流入
    const flow = sector.mainFlow || 0;
    if (flow > 5e9) s += 15;        // 50亿+
    else if (flow > 2e9) s += 10;   // 20亿+
    else if (flow > 5e8) s += 6;    // 5亿+
    else if (flow > 0) s += 2;
    else if (flow < -5e8) s -= 8;
    else if (flow < -2e9) s -= 12;

    // 3) 板块上涨家数占比
    const up = sector.upCount || 0;
    const down = sector.downCount || 0;
    const total = up + down;
    if (total > 0) {
      const upRatio = up / total;
      if (upRatio >= 0.8) s += 15;
      else if (upRatio >= 0.65) s += 10;
      else if (upRatio >= 0.5) s += 5;
      else if (upRatio < 0.3) s -= 8;
    }

    // 4) 个股K线与板块共振（板块上涨+个股也上涨=共振加分）
    if (klines && klines.length >= 2) {
      const last = klines[klines.length - 1];
      const prev = klines[klines.length - 2];
      const stockChg = (last.close - prev.close) / prev.close * 100;
      if (chg > 0 && stockChg > 0) {
        // 共振上涨
        if (stockChg <= chg * 1.2 && stockChg >= chg * 0.5) s += 8;  // 跟涨
        else if (stockChg > chg * 1.2) s += 5;                       // 强于板块
      } else if (chg > 0 && stockChg < 0) {
        s -= 4;  // 板块涨个股跌，背离
      } else if (chg < 0 && stockChg > 0) {
        s += 6;  // 逆势上涨，独立行情
      }
    }

    return Math.max(0, Math.min(100, Math.round(s)));
  },

  /** 政策影响评分（0-100）：权重25% — 新闻标题关键词匹配政策利好/利空 */
  _scorePolicyImpact(news) {
    let s = 40; // 无相关新闻给基础分40
    if (!news || news.length === 0) return s;

    const policyGoodKeywords = [
      '国务院', '央行', '证监会', '发改委', '财政部',
      '支持', '鼓励', '扶持', '补贴', '减税', '降准', '降息',
      '新能源', '人工智能', '数字经济', '绿色', '碳中和',
      '改革', '开放', '创新', '发展战略', '规划', '意见', '通知', '指导意见'
    ];
    const policyBadKeywords = [
      '监管收紧', '限制', '禁止', '处罚', '整改', '核查'
    ];

    let goodCount = 0;
    let badCount = 0;
    const matchedGood = new Set();
    const matchedBad = new Set();

    for (const item of news) {
      const title = (item.title || '');
      // 政策利好匹配
      for (const kw of policyGoodKeywords) {
        if (title.includes(kw)) {
          matchedGood.add(kw);
          goodCount++;
        }
      }
      // 政策利空匹配
      for (const kw of policyBadKeywords) {
        if (title.includes(kw)) {
          matchedBad.add(kw);
          badCount++;
        }
      }
    }

    // 利好加分（每条6-10分，设上限）
    if (goodCount >= 3) s += 25;
    else if (goodCount === 2) s += 18;
    else if (goodCount === 1) s += 10;

    // 关键词多样性加分（不同类型政策）
    if (matchedGood.size >= 4) s += 8;
    else if (matchedGood.size >= 2) s += 4;

    // 利空扣分
    if (badCount >= 2) s -= 20;
    else if (badCount === 1) s -= 12;

    // 总上限：最高不超过95
    return Math.max(0, Math.min(95, Math.round(s)));
  },

  /** 公司消息评分（0-100）：权重20% — 新闻标题关键词匹配公司利好/利空 */
  _scoreCompanyNews(news, stock) {
    let s = 35; // 无相关新闻给基础分35
    if (!news || news.length === 0) return s;

    const companyGoodKeywords = [
      '业绩预增', '扭亏', '超预期', '净利润增长', '中标', '合同',
      '订单', '签约', '增持', '回购', '股权激励', '获批', '通过',
      '认定', '突破', '机构调研', '评级上调', '买入', '战略合作', '分红', '送转'
    ];
    const companyBadKeywords = [
      '减持', '亏损', '下滑', '下降', '处罚', '违规', '警示',
      '退市风险', '诉讼', '纠纷', '质押', '冻结'
    ];

    let goodCount = 0;
    let badCount = 0;

    for (const item of news) {
      const title = (item.title || '');
      let isGood = false;
      let isBad = false;
      for (const kw of companyGoodKeywords) {
        if (title.includes(kw)) { isGood = true; break; }
      }
      for (const kw of companyBadKeywords) {
        if (title.includes(kw)) { isBad = true; break; }
      }
      if (isGood) goodCount++;
      if (isBad) badCount++;
    }

    // 每条利好+8~12分（数量越多单条越高，但递减）
    if (goodCount >= 3) s += 28;
    else if (goodCount === 2) s += 20;
    else if (goodCount === 1) s += 10;

    // 每条利空-8~-12分
    if (badCount >= 2) s -= 22;
    else if (badCount === 1) s -= 12;

    // 多空抵消后极端值限制
    return Math.max(0, Math.min(95, Math.round(s)));
  },

  /** 板块热度评分（0-100） */
  _scoreSectorHeat(sector) {
    if (!sector) return 30;
    let s = 40;
    const chg = sector.changePct || 0;
    // 板块涨幅
    if (chg >= 4) s += 30;
    else if (chg >= 3) s += 25;
    else if (chg >= 2) s += 20;
    else if (chg >= 1) s += 15;
    else if (chg >= 0.3) s += 8;
    else if (chg >= 0) s += 3;
    else s -= 10;
    // 板块内上涨家数（越多越热）
    const up = sector.upCount || 0;
    const down = sector.downCount || 0;
    if (up >= 20 && up > down * 3) s += 20;      // 板块普涨+涨停家数多
    else if (up >= 15 && up > down * 2) s += 15;
    else if (up >= 10) s += 10;
    else if (up >= 5) s += 5;
    else s -= 5;
    // 板块主力净流入
    const flow = sector.mainFlow || 0;
    if (flow > 5e9) s += 10;       // 50亿以上
    else if (flow > 2e9) s += 7;   // 20亿以上
    else if (flow > 5e8) s += 4;   // 5亿以上
    else if (flow > 0) s += 1;
    else s -= 8;
    return Math.max(0, Math.min(100, s));
  },

  /** 主力资金评分（0-100）：近2日主力累计 + 游资活跃度（换手率） + 板块资金配合 */
  _scoreCapitalFlow(stock, flowData, sector) {
    let s = 40;
    // 近2日主力累计净流入
    const flowSum = (flowData && flowData.mainFlowSum2) || 0;
    const amt = stock.amount || 1;
    const flowRatio = flowSum / amt;  // 主力净流入 / 成交额
    if (flowRatio > 0.3) s += 30;        // 主力净流入占成交额30%+
    else if (flowRatio > 0.2) s += 25;
    else if (flowRatio > 0.1) s += 20;
    else if (flowRatio > 0.05) s += 15;
    else if (flowRatio > 0) s += 8;
    else if (flowRatio > -0.05) s += 0;
    else if (flowRatio > -0.15) s -= 10;
    else s -= 25;

    // 当日主力净流入占比
    const todayFlow = (flowData && flowData.today && flowData.today.main) || 0;
    const todayRatio = todayFlow / amt;
    if (todayRatio > 0.15) s += 10;
    else if (todayRatio > 0.05) s += 6;
    else if (todayRatio < -0.1) s -= 8;

    // 游资席位活跃度（换手率）
    const tr = stock.turnover || 0;
    if (tr >= 3 && tr <= 10) s += 10;        // 活跃健康
    else if (tr >= 10 && tr <= 18) s += 5;   // 活跃偏高
    else if (tr > 18) s -= 5;                // 过度换手，风险
    else if (tr >= 1 && tr < 3) s += 2;
    else s -= 8;

    // 板块主力资金配合
    if (sector && sector.mainFlow > 1e9) s += 5;
    else if (sector && sector.mainFlow > 0) s += 2;
    else if (sector && sector.mainFlow < -5e8) s -= 5;

    return Math.max(0, Math.min(100, s));
  },

  /** 量价技术评分（0-100）：5/10日线企稳 + 缩量回调温和放量 + 不破短期支撑 + MACD绿柱缩短即将金叉 */
  _scoreShortTermTech(klines, stock) {
    if (!klines || klines.length < 15) return 40;
    let s = 40;
    const closes = klines.map(k => k.close);
    const vols = klines.map(k => k.volume);
    const current = closes[closes.length - 1];
    const prev = closes[closes.length - 2];

    const ma5 = closes.slice(-5).reduce((a, b) => a + b, 0) / 5;
    const ma10 = closes.slice(-10).reduce((a, b) => a + b, 0) / 10;
    const ma20 = closes.length >= 20 ? closes.slice(-20).reduce((a, b) => a + b, 0) / 20 : null;

    // 1) 股价回踩5/10日线企稳（关键）
    const distMA5 = ma5 > 0 ? (current - ma5) / ma5 * 100 : 0;
    const distMA10 = ma10 > 0 ? (current - ma10) / ma10 * 100 : 0;
    // 当前价贴近MA5/MA10（-2%到+3%之间视为企稳）
    if (distMA5 >= -2 && distMA5 <= 3) s += 10;
    if (distMA10 >= -3 && distMA10 <= 4) s += 8;
    // 今日是上涨（企稳反弹确认）
    if (current > prev) s += 4;
    // 跌破MA5且继续走弱 -> 扣分
    if (distMA5 < -3 && current < prev) s -= 10;

    // 2) 缩量回调后温和放量
    if (klines.length >= 6) {
      const volAvg5 = vols.slice(-5).reduce((a, b) => a + b, 0) / 5;
      const volAvg10 = vols.slice(-10).reduce((a, b) => a + b, 0) / 10;
      const volToday = vols[vols.length - 1];
      const volYesterday = vols[vols.length - 2];
      const volPrev2 = vols[vols.length - 3];
      // 前几日缩量、今日温和放量（0.8-1.5倍5日均量）
      if (volYesterday < volAvg10 * 0.85 && volToday >= volAvg5 * 0.85 && volToday <= volAvg5 * 1.6) {
        s += 10;
      }
      // 连续2日缩量、今日放量（完美形态）
      if (volPrev2 < volAvg10 * 0.8 && volYesterday < volAvg10 * 0.85 && volToday > volAvg5 * 1.0) {
        s += 6;
      }
      // 持续放量（量比>2）但涨幅不大 -> 警惕出货
      if (volToday > volAvg5 * 2.2 && Math.abs(stock.changePct || 0) < 1.5) s -= 8;
    }

    // 3) 不破关键短期支撑（MA20或近10日低点）
    if (ma20 && current >= ma20) s += 5;
    else if (ma20 && current < ma20) s -= 10;
    const recentLow = Math.min(...closes.slice(-10));
    if (current > recentLow * 1.01) s += 3;
    else s -= 5;

    // 4) MACD绿柱缩短、即将金叉
    const macd = this.calcMACD(closes);
    if (macd) {
      // 绿柱缩短：MACD柱由大负数变小
      if (macd.macd < 0 && macd.macd > -0.3) s += 8;
      if (macd.macd > 0 && macd.dif > macd.dea) s += 6;   // 已金叉
      // DIF上穿DEA -> 即将金叉
      if (macd.dif > 0 && macd.dea > 0 && macd.dif > macd.dea) s += 5;
      // 但仍在零轴下方空头区
      if (macd.dif < 0 && macd.dea < 0 && macd.macd < -0.5) s -= 6;
    }

    // 5) RSI不要超买
    const rsi = this.calcRSI(closes, 6);
    if (rsi >= 40 && rsi <= 65) s += 4;
    else if (rsi > 75) s -= 8;

    return Math.max(0, Math.min(100, s));
  },

  /** 趋势动量评分（0-100）：预判未来上涨概率的核心指标 */
  _scoreTrendMomentum(klines, stock) {
    if (!klines || klines.length < 20) return 40;
    let s = 45;
    const closes = klines.map(k => k.close);
    const vols = klines.map(k => k.volume);
    const current = closes[closes.length - 1];
    const prev = closes[closes.length - 2];

    // 1) 短期价格动量（近3日涨幅方向+加速度）
    const chg1 = prev > 0 ? (current - prev) / prev * 100 : 0;
    const chg3 = closes.length >= 4 && closes[closes.length - 4] > 0
      ? (current - closes[closes.length - 4]) / closes[closes.length - 4] * 100
      : chg1;
    // 温和上涨最佳（每日0.5%-3%），避免暴涨暴跌
    if (chg1 > 0 && chg1 <= 3 && chg3 > 0 && chg3 <= 8) s += 15;
    else if (chg1 > 0 && chg3 > 0) s += 8;
    else if (chg1 < -3) s -= 12;
    else if (chg1 < 0) s -= 5;

    // 2) MACD柱变化趋势（核心预判信号）
    const macd = this.calcMACD(closes);
    if (macd) {
      // 绿柱缩短→红柱将至（最典型的上攻信号）
      if (macd.macd < 0 && macd.macd > -0.25) s += 12;
      // 金叉且DIF向上
      if (macd.dif > macd.dea && macd.macd > 0) s += 10;
      // 刚金叉（DIF刚超DEA）
      if (macd.dif > 0 && macd.dea > -0.1 && macd.dif > macd.dea) s += 6;
      // 零轴上方死叉前兆（DIF下穿DEA风险）
      if (macd.dif < macd.dea && macd.dif > 0 && macd.macd < 0) s -= 8;
      // 零轴下方持续恶化
      if (macd.dif < 0 && macd.dea < 0 && macd.macd < -0.5) s -= 8;
    }

    // 3) KDJ金叉（比MACD更灵敏的短期信号）
    const kdj = this.calcKDJ(closes);
    // 金叉：K上穿D，且J值合理（非超买区）
    if (kdj.k > kdj.d && kdj.j < 80) s += 10;
    // J值从超卖区回升（J<0后开始拐头）
    if (kdj.j < 20 && kdj.k > kdj.d) s += 8;
    // 超买风险
    if (kdj.j > 100) s -= 6;
    // KDJ死叉
    if (kdj.k < kdj.d && kdj.j > 80) s -= 5;

    // 4) 量能趋势（量价配合）
    if (klines.length >= 6) {
      const volAvg5 = vols.slice(-5).reduce((a, b) => a + b, 0) / 5;
      const volToday = vols[vols.length - 1];
      const volYesterday = vols[vols.length - 2];
      const volRatio = volToday / (volYesterday || 1);
      // 今日放量+价格上涨（有效放量）
      if (volRatio > 1.3 && chg1 > 0) s += 10;
      // 缩量且价格下跌（弱势）
      else if (volRatio < 0.7 && chg1 < 0) s -= 8;
      // 温和放量（健康）
      else if (volRatio > 1.0 && volRatio < 2.0 && chg1 > 0) s += 5;
      // 暴涨放量（警惕出货）
      if (volRatio > 3 && chg1 > 5) s -= 5;
    }

    // 5) 均线多头排列（趋势方向确认）
    const ma5 = this.calcMA(closes, 5);
    const ma10 = this.calcMA(closes, 10);
    const ma20 = this.calcMA(closes, 20);
    if (ma5 && ma10 && ma20) {
      // 完美多头排列
      if (ma5 > ma10 && ma10 > ma20 && current > ma5) s += 12;
      // MA5上穿MA10（即将多头排列）
      else if (ma5 > ma10 && current > ma5) s += 8;
      // 空头排列
      else if (ma5 < ma10 && ma10 < ma20) s -= 10;
      // 价格在MA20之下
      if (current < ma20) s -= 5;
    }

    // 6) 连续阳线（短线强势信号）
    if (klines.length >= 3) {
      const upDays = [0, 1, 2].filter(i => {
        const c = closes[closes.length - 1 - i];
        const p = closes[closes.length - 2 - i];
        return c > p;
      }).length;
      if (upDays === 3) s += 6;       // 三连阳
      else if (upDays === 2) s += 3;
      const downDays = [0, 1, 2].filter(i => {
        const c = closes[closes.length - 1 - i];
        const p = closes[closes.length - 2 - i];
        return c < p;
      }).length;
      if (downDays === 3) s -= 6;
    }

    return Math.max(0, Math.min(100, s));
  },

  /** 综合趋势预测评分（0-100）：预判未来上涨概率 */
  _scoreTrendPrediction(klines, stock, flowData) {
    let s = 0;
    // 动量信号（最重要）
    const momentum = this._scoreTrendMomentum(klines, stock);
    s += momentum * 0.55;
    // 资金面配合（主力资金方向验证）
    if (flowData && flowData.flows && flowData.flows.length > 0) {
      const flows = flowData.flows;
      const mainSum = flows.reduce((acc, f) => acc + (f.main || 0), 0);
      const todayMain = flows.length > 0 ? flows[flows.length - 1].main : 0;
      // 连续多日主力净流入（强势蓄力）
      const inflowDays = flows.filter(f => f.main > 0).length;
      if (inflowDays === flows.length && flows.length >= 3) s += 20;
      else if (inflowDays >= flows.length * 0.66) s += 12;
      else if (mainSum > 0) s += 6;
      else s -= 8;
      // 今日主力资金方向与动量一致（加分）
      if (todayMain > 0 && momentum >= 60) s += 8;
      else if (todayMain < -1e8 && momentum < 40) s -= 5;
    } else {
      s += 40 * 0.45; // 无资金数据时给中性分
    }
    return Math.max(0, Math.min(100, Math.round(s)));
  },

  /** 短线上涨逻辑（对应新四维度：主力动向+板块趋势+政策影响+公司消息） */
  _getShortTermLogic(stock, sector, flowData, klines, capitalScore, sectorScore, policyScore, newsScore, news, chip, sr) {
    const lines = [];
    // 主力动向逻辑
    const todayMain = (flowData && flowData.today && flowData.today.main) || 0;
    const todayYi = (todayMain / 1e8).toFixed(2);
    if (capitalScore >= 75) lines.push(`主力资金大幅净流入${todayYi}亿，超大单大单持续抢筹，资金加速进场`);
    else if (capitalScore >= 60) lines.push(`主力资金净流入${todayYi}亿，筹码集中度提升，资金面偏多`);
    else if (capitalScore >= 40) lines.push(`主力资金整体中性，多空力量相对均衡`);
    else lines.push(`主力资金呈净流出态势，需警惕筹码松动风险`);
    // 板块趋势逻辑
    if (sectorScore >= 75) lines.push(`所属【${sector ? sector.name : ''}】板块趋势向好，资金+涨家数共振，板块效应强`);
    else if (sectorScore >= 55) lines.push(`所属【${sector ? sector.name : ''}】板块偏强，行业景气度较高`);
    else lines.push(`板块趋势一般，主要依赖个股自身驱动`);
    // 政策影响逻辑
    if (policyScore >= 75) lines.push(`政策面利好密集催化，顶层政策+产业规划双重加持`);
    else if (policyScore >= 60) lines.push(`有相关政策利好支持，行业发展环境改善`);
    else if (policyScore >= 45) lines.push(`政策面整体中性，暂无明显利好或利空`);
    else lines.push(`政策面存在一定利空因素，需关注监管风险`);
    // 公司消息逻辑
    if (newsScore >= 70) {
      const goodNews = (news || []).filter(n => {
        const kws = ['业绩预增', '扭亏', '超预期', '净利润增长', '中标', '合同', '订单', '签约', '增持', '回购', '股权激励', '获批', '突破', '战略合作'];
        return kws.some(kw => (n.title || '').includes(kw));
      });
      if (goodNews.length > 0) {
        lines.push(`公司消息面利好：${goodNews[0].title.substring(0, 25)}，基本面催化明确`);
      } else {
        lines.push(`公司基本面出现积极信号，消息面偏多`);
      }
    } else if (newsScore >= 50) {
      lines.push(`公司消息面整体平稳，暂无重大利好或利空`);
    } else {
      const badNews = (news || []).filter(n => {
        const kws = ['减持', '亏损', '下滑', '下降', '处罚', '违规', '警示', '退市风险', '诉讼', '质押', '冻结'];
        return kws.some(kw => (n.title || '').includes(kw));
      });
      if (badNews.length > 0) {
        lines.push(`公司消息面需谨慎：${badNews[0].title.substring(0, 25)}`);
      } else {
        lines.push(`公司消息面偏空，需关注潜在风险`);
      }
    }
    // 筹码结构逻辑
    if (chip) {
      const pr = chip.profitRatio;
      const conc = chip.concentration;
      const rChip = chip.resistanceChip;
      const cur = stock.price;
      if (pr >= 50 && pr <= 80 && conc > 0 && conc < 15) {
        lines.push(`筹码结构健康：获利盘${pr}%，筹码集中（集中度${conc}%），主力控盘明显`);
      } else if (pr > 90) {
        lines.push(`获利盘高达${pr}%，短线获利盘丰厚，注意获利回吐`);
      } else if (pr < 30) {
        lines.push(`上方套牢盘较多（获利盘仅${pr}%），反弹需放量突破`);
      } else if (conc > 0 && conc < 15) {
        lines.push(`筹码集中度${conc}%，主力吸筹迹象明显`);
      }
      if (rChip > cur) {
        const dist = ((rChip - cur) / cur * 100).toFixed(1);
        if (dist < 2) lines.push(`当前价紧贴上方筹码峰${rChip.toFixed(2)}，突破需放量确认`);
        else if (dist <= 8) lines.push(`上方第一压力位${rChip.toFixed(2)}（+${dist}%），空间内阻力较小`);
      }
    }
    return lines;
  },

  /** 短线下跌风险（至少2条） */
  _getShortTermRisks(stock, klines, flowData, chip, sr) {
    const risks = [];
    const tr = stock.turnover || 0;
    const chg = stock.changePct || 0;
    const amt = (stock.amount || 0) / 1e8;  // 成交额（亿）
    const flowSum = (flowData && flowData.mainFlowSum2) || 0;
    const pe = stock.pe || 0;

    // 1) 板块题材兑现风险
    if (chg >= 5) risks.push('个股当日大涨，短线获利盘丰厚，次日题材兑现易遭获利回吐');
    else if (chg >= 2) risks.push('短线已有一定浮盈，盘中震荡洗盘概率上升');

    // 2) 主力出货风险
    if (tr > 15) risks.push('换手率过高（' + tr.toFixed(1) + '%），游资接力失败风险大，谨防高位砸盘');
    else if (tr > 10) risks.push('换手率偏高，主力分歧加大，追高易成接盘');

    // 3) 资金流出风险
    if (flowSum < -1e8) risks.push('近2日主力累计净流出，资金已在离场，反弹持续性存疑');
    else if (flowSum < 0) risks.push('主力资金小幅流出，筹码松动需警惕');

    // 4) 筹码结构风险
    if (chip) {
      if (chip.profitRatio > 92) risks.push('获利盘' + chip.profitRatio + '%，高位筹码松动，获利回吐压力大');
      else if (chip.profitRatio < 25) risks.push('套牢盘占比高（获利盘仅' + chip.profitRatio + '%），反弹易遭解套抛压');
      if (chip.resistanceChip > stock.price) {
        const gap = ((chip.resistanceChip - stock.price) / stock.price * 100).toFixed(1);
        if (gap < 2) risks.push('上方' + chip.resistanceChip.toFixed(2) + '处筹码峰密集，强压力位需放量突破');
      }
    }

    // 5) 技术位压力（与筹码压力互为补充）
    if (klines && klines.length >= 20) {
      const closes = klines.map(k => k.close);
      const high20 = Math.max(...closes.slice(-20));
      if (stock.price >= high20 * 0.98) risks.push('股价接近近20日高点，上方套牢盘和获利盘双重压力');
    }
    if (sr && sr.resistance > stock.price) {
      const gap = (sr.resistance - stock.price) / stock.price * 100;
      if (gap < 1.5) risks.push('当前价距技术压力位' + sr.resistance.toFixed(2) + '仅' + gap.toFixed(1) + '%，上行空间有限');
    }

    // 6) 估值风险
    if (pe > 80 || pe < 0) risks.push('当前PE极高或亏损，题材炒作一旦退潮跌幅剧烈');
    else if (pe > 50) risks.push('估值偏高，业绩证伪后易补跌');

    // 7) 大盘系统性风险（普适）
    risks.push('若大盘跳水或板块整体走弱，个股难以独善其身');

    // 8) 量能衰减
    if (klines && klines.length >= 5) {
      const vols = klines.slice(-5).map(k => k.volume);
      if (vols[4] < vols[3] * 0.7 && vols[3] < vols[2] * 0.7) {
        risks.push('连续缩量，量能持续萎缩下反弹难以为继');
      }
    }

    // 9) 市值/流动性风险
    if (stock.marketCap && stock.marketCap < 50 && tr < 2) risks.push('小市值低流动性，易被游资快进快出');

    // 保底至少2条
    if (risks.length < 2) {
      risks.push('短线波动剧烈，情绪反转可能带来快速回落');
      if (risks.length < 2) risks.push('市场整体环境存在不确定性，系统性风险需防范');
    }
    return risks.slice(0, 5);  // 最多5条（新增筹码风险）
  },

  // ====== v5.16: 短线榜「榜单归属」标识 + 快照落库 ======
  _shortTermBoardMeta: null,

  /** v5.16: 计算当前首页短线榜归属 { date, kind: intraday|finalized|backfilled, rev, stale } */
  _getShortTermBoardMeta() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const isNonTradingDay = !TradingCalendar.isTradingDay(now);  // v5.23: 非交易日（含法定节假日）
    let today = '';
    try { today = ShortTermLedger._todayStr(); } catch (e) { today = now.toISOString().slice(0, 10); }
    let snaps = [];
    try { snaps = ShortTermLedger._loadSnapshots() || []; } catch (e) { snaps = []; }
    const todaySnap = snaps.find(x => (x.baseDate || x.date) === today) || null;
    const rendered = this._shortTermBoardMeta || null;
    // 1) 补算生成的快照被页面呈现
    if (rendered && rendered.kind === 'backfilled') {
      return { date: rendered.date, kind: 'backfilled', rev: rendered.rev || 1, stale: false };
    }
    // 2) 渲染时已确定为收盘定稿
    if (rendered && rendered.kind === 'finalized' && rendered.date === today) {
      return { date: today, kind: 'finalized', rev: (todaySnap && todaySnap.rev) || rendered.rev || 1, stale: false };
    }
    // 3) 渲染时是盘中实时榜（若此后台账已定稿，标 stale 提示刷新对齐）
    if (rendered && rendered.date) {
      const _finalized = !!(todaySnap && todaySnap.afterClose === true && !isNonTradingDay && mins >= 15 * 60);
      return { date: rendered.date, kind: 'intraday', rev: (todaySnap && todaySnap.rev) || 0, stale: _finalized };
    }
    // 4) 无渲染信息 → 按当前时段推断
    if (!isNonTradingDay && mins >= 15 * 60 && todaySnap && todaySnap.afterClose === true) {
      return { date: today, kind: 'finalized', rev: todaySnap.rev || 1, stale: false };
    }
    return { date: today, kind: 'intraday', rev: 0, stale: false };
  },

  /** v5.16: 归属标识文案 */
  _shortTermBoardMetaLabel(meta) {
    const m = meta || this._getShortTermBoardMeta();
    const mmdd = (m.date || '').slice(5) || '--';
    if (m.kind === 'finalized') {
      return '📅 ' + mmdd + ' 收盘定稿榜 · 已入台账' + ((m.rev || 1) > 1 ? '（第 ' + m.rev + ' 版）' : '');
    }
    if (m.kind === 'backfilled') {
      return '📅 ' + mmdd + ' 事后补算榜 · 已入台账';
    }
    return '📅 ' + mmdd + ' 盘中实时榜 · 未入台账（15:00 收盘后自动入账）' + (m.stale ? '｜台账今日已定稿，点🔄刷新对齐' : '');
  },

  /** v5.16: 保存短线快照并返回榜单归属（定稿/版本/补算语义集中在此） */
  _persistShortTermSnapshot(top10, sectors, fallbackMode, opts) {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const isNonTradingDay = !TradingCalendar.isTradingDay(now);  // v5.23: 非交易日（含法定节假日）
    let todayStr = '';
    try { todayStr = ShortTermLedger._todayStr(); } catch (e) { todayStr = now.toISOString().slice(0, 10); }
    const optionsBase = opts && opts.baseDate;
    const silent = !!(opts && opts.silent);
    // 场景1：事后补算（静默模式，或显式 baseDate 且非今日）——入库但不影响页面
    if (silent || (optionsBase && optionsBase !== todayStr)) {
      const base = optionsBase || todayStr;
      try {
        ShortTermLedger.saveSnapshot(top10, sectors, fallbackMode, true, base, { backfilled: true });
      } catch (e) { console.warn('保存短线快照失败', e); }
      return { date: base, kind: 'backfilled', rev: 1, stale: false };
    }
    // 场景2：非交易日不产生快照（避免污染台账）
    if (isNonTradingDay) {
      console.log('[短线快照] v5.16: 非交易日不保存预测快照');
      return { date: todayStr, kind: 'intraday', rev: 0, stale: false };
    }
    // 场景3：盘中实时浏览不产生快照
    if (mins < 15 * 60) {
      console.log('[短线快照] 盘中不保存预测快照，等待15:00收盘后生成');
      return { date: todayStr, kind: 'intraday', rev: 0, stale: false };
    }
    // 场景4：收盘后定稿（同交易日重复保存 → rev 递增，保留首次 finalizedAt）
    let rev = 1;
    try {
      ShortTermLedger.saveSnapshot(top10, sectors, fallbackMode, true, undefined);
      const cur = (ShortTermLedger._loadSnapshots() || []).find(x => (x.baseDate || x.date) === todayStr);
      if (cur && cur.rev) rev = cur.rev;
    } catch (e) { console.warn('保存短线快照失败', e); }
    return { date: todayStr, kind: 'finalized', rev: rev, stale: false };
  },

  /** 切换短线TOP10排序方式 */
  resortShortTerm(sortKey) {
    if (!this._shortTermAll || !this._shortTermAll.length) return;
    this._shortTermSortKey = sortKey;
    const list = this._shortTermAll.slice();
    switch (sortKey) {
      case 'capital':   // 主力动向
        list.sort((a, b) => (b.capitalScore || 0) - (a.capitalScore || 0));
        break;
      case 'sector':    // 板块趋势
        list.sort((a, b) => (b.sectorScore || 0) - (a.sectorScore || 0));
        break;
      case 'policy':    // 政策影响
        list.sort((a, b) => (b.policyScore || 0) - (a.policyScore || 0));
        break;
      case 'news':      // 公司消息
        list.sort((a, b) => (b.newsScore || 0) - (a.newsScore || 0));
        break;
      case 'quant':     // 量化分
        list.sort((a, b) => (b.quantScore || 0) - (a.quantScore || 0));
        break;
      case 'change':    // 涨幅
        list.sort((a, b) => (b.changePct || 0) - (a.changePct || 0));
        break;
      case 'profit':    // 获利盘（低到高=套牢少到多，筹码健康度反向不好定义；这里按获利盘适中优先）
        list.sort((a, b) => {
          const pa = a.chip ? a.chip.profitRatio : 50;
          const pb = b.chip ? b.chip.profitRatio : 50;
          // 离健康中枢65越近越靠前
          return Math.abs(pb - 65) - Math.abs(pa - 65);
        });
        break;
      case 'composite': // 综合（默认）
      default:
        list.sort((a, b) => (b.total || 0) - (a.total || 0));
        break;
    }
    const ctx = this._shortTermCtx || { topSectors: [], fallbackMode: 'normal' };
    this.renderShortTermTop10(list, ctx.topSectors, ctx.fallbackMode, sortKey);
  },

  /** 渲染短线TOP10列表 */
  renderShortTermTop10(top10, topSectors, fallbackMode, sortKey) {
    sortKey = sortKey || this._shortTermSortKey || 'composite';
    const container = document.getElementById('hotStocks');
    if (!top10 || top10.length === 0) {
      container.innerHTML = '<div class="empty-tip">未筛选到符合条件的短线标的，建议观望</div>';
      return;
    }
    // 数据源标签
    const modeLabel = {
      'normal': '🟢 行业板块数据',
      'concept': '🟡 概念板块数据（行业板块降级）',
      'market': '🟠 全市场活跃股（板块接口降级）',
      'static': '⚪ 静态热门池（全部接口降级）'
    }[fallbackMode] || '🟢 行业板块数据';
    // v5.16: 榜单归属标识（盘中实时榜 / 收盘定稿榜 / 事后补算榜）
    const _boardMeta = this._getShortTermBoardMeta();
    const boardTagHtml = '<span class="st-board-owner" style="font-size:11px;color:#00d4ff;background:rgba(0,212,255,0.10);border:1px solid rgba(0,212,255,0.35);border-radius:6px;padding:1px 6px;margin-left:4px;display:inline-block">' + this._shortTermBoardMetaLabel(_boardMeta) + '</span>';
    // 板块标签
    const sectorHtml = topSectors.map((s, i) => {
      const chgCls = s.changePct > 0 ? 'up' : s.changePct < 0 ? 'down' : '';
      return `<span class="sector-tag"><b>${s.name}</b> <span class="${chgCls}">${s.changePct > 0 ? '+' : ''}${s.changePct.toFixed(2)}%</span></span>`;
    }).join('');

    // 股票卡片
    const stockHtml = top10.map((s, i) => {
      const rankCls = i < 3 ? 'rank-top3' : 'rank-normal';
      const catTag = s.category === '日内'
        ? '<span class="st-cat-tag cat-day">日内超短</span>'
        : '<span class="st-cat-tag cat-wave">3-5日波段</span>';
      const change = s.changePct || 0;
      const cls = Utils.colorClass(change);
      const changeStr = (change > 0 ? '+' : '') + change.toFixed(2) + '%';

      const logicHtml = s.logic.map(l => `<div class="st-logic-item">· ${l}</div>`).join('');
      const riskHtml = s.risks.map(r => `<div class="st-risk-item">⚠ ${r}</div>`).join('');

      // 筹码结构 + 压力位信息
      const chip = s.chip || {};
      const sr = s.sr || {};
      const profitRatio = chip.profitRatio != null ? chip.profitRatio : 50;
      const profitColor = profitRatio >= 50 && profitRatio <= 80 ? '#00c853' : profitRatio > 90 ? '#ef4444' : profitRatio < 20 ? '#ff8c00' : '#ffa500';
      const concentration = chip.concentration || 0;
      const concText = concentration > 0 && concentration < 15 ? '集中' : concentration > 30 ? '分散' : concentration > 0 ? '适中' : '--';
      const concColor = concentration > 0 && concentration < 15 ? '#00c853' : concentration > 30 ? '#ff8c00' : '#ffa500';
      const supportChip = chip.supportChip || 0;
      const resistanceChip = chip.resistanceChip || 0;
      const pressureDistance = chip.pressureDistance || 0;
      const srResistance = sr.resistance || 0;
      const srSupport = sr.support || 0;
      // 取最近且更保守的压力位
      const nearestResistance = (resistanceChip > 0 && srResistance > 0)
        ? Math.min(resistanceChip, srResistance)
        : (resistanceChip || srResistance || 0);
      const nearestSupport = (supportChip > 0 && srSupport > 0)
        ? Math.max(supportChip, srSupport)
        : (supportChip || srSupport || 0);
      const chipHtml = `
        <div class="st-chip-row">
          <div class="st-chip-item">
            <span class="st-chip-label">获利盘</span>
            <span class="st-chip-val" style="color:${profitColor}">${profitRatio}%</span>
          </div>
          <div class="st-chip-item">
            <span class="st-chip-label">筹码</span>
            <span class="st-chip-val" style="color:${concColor}">${concText}</span>
          </div>
          <div class="st-chip-item">
            <span class="st-chip-label">筹码支撑</span>
            <span class="st-chip-val" style="color:#00c853">${supportChip ? supportChip.toFixed(2) : '--'}</span>
          </div>
          <div class="st-chip-item">
            <span class="st-chip-label">压力位</span>
            <span class="st-chip-val" style="color:#ef4444">${nearestResistance ? nearestResistance.toFixed(2) : '--'}</span>
          </div>
          ${pressureDistance > 0 ? `<div class="st-chip-item"><span class="st-chip-label">上行空间</span><span class="st-chip-val" style="color:#00d4ff">+${pressureDistance}%</span></div>` : ''}
        </div>`;

      // 量化分和操作分（统一阈值80/65/50/35）
      const quantScore = s.quantScore || 0;
      const quantColor = Utils.scoreColor(quantScore);
      const quantStars = Utils.scoreLevel(quantScore);
      const opAdvice = s.opAdvice || { icon: '⚖️', text: '观望' };
      const opBg = quantScore >= 80 ? 'rgba(0,200,83,0.15)' : quantScore >= 65 ? 'rgba(0,200,83,0.1)' : quantScore >= 50 ? 'rgba(255,165,0,0.15)' : quantScore >= 35 ? 'rgba(255,120,0,0.15)' : 'rgba(255,71,87,0.15)';
      const opColor = Utils.scoreColor(quantScore);

      // v4.4 P21: 风险等级徽标
      const riskBadge = RiskRadar.quickRiskLevel({ name: s.name, price: s.price, pe: s.pe || 0, pb: s.pb || 0, marketCap: s.marketCap || 0, turnover: s.turnover || 0, changePct: s.changePct || 0 });
      // v4.4 P33: 预计算复制文本
      const _hotCopyCode = s.code.replace(/^(sh|sz|bj)/, '').toUpperCase();
      const _hotCopyText = s.name + ' ' + _hotCopyCode;

      return `
        <div class="hot-stock-item st-card" onclick="App.analyzeStock('${s.code}')">
          <div class="st-head">
            <div class="rank ${rankCls}">${i + 1}</div>
            <div class="hs-info">
              <div class="hs-name">${s.name}${IndexMember.tagHtml(s.code, { compact: true })} <span class="copy-stock-btn" onclick="event.stopPropagation();Utils.copyToClipboard('${_hotCopyText}')" title="复制股票名称和代码">📋</span> ${catTag}<span class="risk-badge risk-${riskBadge.level}" title="风险：${riskBadge.level === 'low' ? '低' : riskBadge.level === 'medium' ? '中' : riskBadge.level === 'high' ? '较高' : '高'}">${riskBadge.icon}</span></div>
              <div class="hs-code">${s.code} · ${s.sectorName}</div>
            </div>
            <div class="hs-price">
              <div class="hs-price-val ${cls}">${s.price.toFixed(2)}</div>
              <div class="hs-change-val ${cls}">${changeStr}</div>
            </div>
          </div>
          <div class="st-quant-op-col">
            <div class="st-quant-box-col">
              <div class="st-qb-label">量化分</div>
              <div class="st-qb-val" style="color:${quantColor}">${quantScore}<span class="st-qb-stars">${quantStars}</span></div>
            </div>
            <div class="st-op-box-col" style="background:${opBg};color:${opColor}">
              <span class="st-ob-val">${opAdvice.icon} ${opAdvice.text}</span>
            </div>
          </div>
          ${chipHtml}
          <div class="st-section">
            <div class="st-section-title st-logic-title">📈 上涨逻辑</div>
            ${logicHtml}
          </div>
          <div class="st-section">
            <div class="st-section-title st-risk-title">📉 下跌风险（必读）</div>
            ${riskHtml}
          </div>
        </div>
      `;
    }).join('');

    // 统一风控规则
    const riskControlHtml = `
      <div class="st-risk-control">
        <div class="st-rc-title">🛡️ 统一短线风控规则</div>
        <div class="st-rc-row"><span class="st-rc-label">单只仓位上限</span><span class="st-rc-val">不超过总资金的 <b>10%</b></span></div>
        <div class="st-rc-row"><span class="st-rc-label">日内超短入场</span><span class="st-rc-val">回踩5日线附近低吸，<b>不追涨</b></span></div>
        <div class="st-rc-row"><span class="st-rc-label">3-5日波段入场</span><span class="st-rc-val">回踩10日线/布林中轨企稳再介入</span></div>
        <div class="st-rc-row"><span class="st-rc-label">硬性止损点位</span><span class="st-rc-val">跌破买入价 <b style="color:#ef4444">-3%</b> 立即止损，不抱幻想</span></div>
        <div class="st-rc-row"><span class="st-rc-label">止盈离场标准</span><span class="st-rc-val">日内+5%分批止盈；波段+10%或放量滞涨离场</span></div>
        <div class="st-rc-row"><span class="st-rc-label">总账户仓位</span><span class="st-rc-val">短线总仓位不超过 <b>50%</b>，保留现金应对突发</span></div>
        <div class="st-rc-tip">⚠ 所有标的仅为短线逻辑梳理，<b>不构成投资建议</b>。严格执行止损，不抗单。</div>
      </div>
    `;

    // 排序工具栏
    const sortBtns = [
      { key: 'composite', label: '综合' },
      { key: 'capital', label: '主力' },
      { key: 'sector', label: '板块' },
      { key: 'policy', label: '政策' },
      { key: 'news', label: '消息' },
      { key: 'quant', label: '量化分' },
      { key: 'change', label: '涨幅' },
      { key: 'profit', label: '筹码' }
    ];
    const sortBarHtml = `
      <div class="st-sort-bar">
        <span class="st-sort-label">排序：</span>
        ${sortBtns.map(b => `
          <button class="st-sort-btn ${sortKey === b.key ? 'active' : ''}"
                  onclick="App.resortShortTerm('${b.key}')">${b.label}</button>
        `).join('')}
      </div>`;
    // v5.16: 非综合排序时提示「台账按综合分排名」，避免与台账对比时误判
    const _sortLabelMap = { composite: '综合', capital: '主力', sector: '板块', policy: '政策', news: '消息', quant: '量化分', change: '涨幅', profit: '筹码' };
    const sortTipHtml = (sortKey && sortKey !== 'composite')
      ? '<div class="st-sort-tip" style="font-size:11px;color:#ff9800;padding:4px 12px 0;line-height:1.5">ℹ️ 当前按「' + (_sortLabelMap[sortKey] || sortKey) + '」排序；台账记录的是综合分排名</div>'
      : '';

    // v4.4 P35: 读取最近已核实快照的胜率，显示在顶部
    let stWinRateHtml = '';
    try {
      const latest = ShortTermLedger.getLatestVerified();
      if (latest) {
        stWinRateHtml = '<span id="stWinRateBadge" class="st-winrate-badge" title="最近核实：' + latest.date + '">📈 胜率 ' + latest.winRate + '%（' + latest.date.slice(5) + '）</span>';
      }
    } catch(e) {}

    container.innerHTML = `
      <div class="st-source-mode">${modeLabel} <button class="st-retry-btn" onclick="App.loadHotStocks();App._lastRefreshTime=new Date();App._updateAutoRefreshInfo()">🔄 刷新</button> <button class="st-ledger-btn" onclick="ShortTermLedger.showLedger()">📊 台账</button>${boardTagHtml}${stWinRateHtml}<span id="st-auto-refresh-info" class="st-auto-refresh-info"></span></div>
      <div class="st-top-sectors">${sectorHtml}</div>
      ${sortBarHtml}
      ${sortTipHtml}
      ${stockHtml}
      ${riskControlHtml}
    `;
  },

  /** 首页搜索 - 选择股票（回调函数） */
  selectFromHomeSearch(code) {
    this.currentStock = code;
    // 切换到分析页并自动开始分析
    this.switchPage('analysis');
    document.getElementById('analysisSearchInput').value = code;
    this.startAnalysis();
  },

  /** 分析页搜索 - 选择股票 */
  selectFromAnalysisSearch(code) {
    this.currentStock = code;
    document.getElementById('analysisSearchInput').value = code;
    this.startAnalysis();
  },

  /** 自选股搜索 - 选择股票 */
  selectFromWatchlistSearch(code) {
    Watchlist.add(code);
    document.getElementById('watchlistSearchInput').value = '';
    document.getElementById('watchlistSearchResults').innerHTML = '';
    Watchlist.render();
  },

  /** 首页搜索按钮 */
  handleHomeSearch() {
    const input = document.getElementById('homeSearchInput');
    const keyword = input.value.trim();
    if (!keyword) return;
    
    // 尝试解析代码
    const normalized = Utils.normalizeCode(keyword);
    if (normalized) {
      this.selectFromHomeSearch(normalized);
      return;
    }
    // 搜索名称
    const code = DataAPI.findCodeByName(keyword);
    if (code) {
      this.selectFromHomeSearch(code);
    } else {
      Search.doSearch(keyword, 'homeSearchResults', 'App.selectFromHomeSearch');
    }
  },

  /** 开始分析 */
  async startAnalysis() {
    const input = document.getElementById('analysisSearchInput');
    let keyword = input.value.trim();
    if (!keyword && this.currentStock) keyword = this.currentStock;
    if (!keyword) {
      Utils.toast('请输入股票代码或名称');
      return;
    }

    // 解析代码
    let code = Utils.normalizeCode(keyword);
    if (!code) code = DataAPI.findCodeByName(keyword);
    if (!code) {
      // 尝试从搜索结果获取
      const results = await DataAPI.searchStockFull(keyword);
      if (results.length > 0) {
        code = results[0].fullCode || results[0].code;
      }
    }
    if (!code) {
      Utils.toast('未找到该股票，请检查输入');
      return;
    }

    this.currentStock = code;
    await this.runAnalysis(code);
  },

  /** 从其他页面跳转分析（v4.4 P6: 增加防抖 + 标记分析进行中防重渲染打断） */
  async analyzeStock(code) {
    // 防抖：300ms内重复点击忽略
    if (this._analyzeDebouncing) return;
    this._analyzeDebouncing = true;
    setTimeout(() => { this._analyzeDebouncing = false; }, 300);
    // 标记分析进行中，防止 Watchlist 后台重渲染打断点击手感
    if (typeof Watchlist !== 'undefined') Watchlist._analysisInProgress = true;
    try {
      this.currentStock = code;
      this.switchPage('analysis');
      document.getElementById('analysisSearchInput').value = code;
      await this.runAnalysis(code);
    } finally {
      // 分析完成/失败后释放锁（延迟一点，让页面切换完成）
      setTimeout(() => {
        if (typeof Watchlist !== 'undefined') Watchlist._analysisInProgress = false;
      }, 800);
    }
  },

  /** 渲染自选股页关注书签（自选股按分组展示，点击直接分析） */
  renderBookmarks() {
    const box = document.getElementById('watchlistBookmarks');
    if (!box) return;
    const card = document.getElementById('bookmarkCard');
    const list = Watchlist.getList();
    if (!list || list.length === 0) {
      if (card) card.style.display = 'none';
      box.innerHTML = '';
      return;
    }
    if (card) card.style.display = '';
    const groupMap = Watchlist.getGroupMap();
    const groups = Watchlist.getAllGroups();
    // 分组顺序：默认在最前
    const ordered = ['默认'].concat(groups.filter(g => g !== '默认'));
    let html = '';
    ordered.forEach(g => {
      const members = list.filter(c => (groupMap[c] || '默认') === g);
      if (members.length === 0) return;
      if (groups.length > 1) html += '<div class="bk-group-title">📂 ' + g.replace(/</g,'&lt;') + '</div>';
      html += '<div class="bk-row">';
      members.forEach(code => {
        const name = CODE_TO_NAME[code] || code;
        const active = this.currentStock === code ? ' active' : '';
        html += '<button class="bk-chip' + active + '" onclick="App.analyzeStock(\'' + code + '\')" title="' + code + '">' +
                name.replace(/</g,'&lt;') + '</button>';
      });
      html += '</div>';
    });
    box.innerHTML = html || '<div class="bk-empty">暂无关注股票</div>';
  },

  /** 更新关注按钮状态 */
  _updateWatchlistBtn(code) {
    const btn = document.getElementById('btnWatchlist');
    const icon = document.getElementById('watchlistIcon');
    const text = document.getElementById('watchlistText');
    if (!btn || !icon || !text) return;
    if (Watchlist.has(code)) {
      btn.classList.add('active');
      icon.textContent = '★';
      text.textContent = '已在自选';
    } else {
      btn.classList.remove('active');
      icon.textContent = '☆';
      text.textContent = '加入自选';
    }
  },

  /** 分析页切换关注状态（长按/点★加分组；再次点击取消） */
  toggleWatchlistFromAnalysis() {
    const code = this.currentStock;
    if (!code) return;
    if (Watchlist.has(code)) {
      Watchlist.remove(code);
    } else {
      // 添加并弹出分组选择
      Watchlist.add(code);
      Watchlist.showGroupPicker(code);
    }
    this._updateWatchlistBtn(code);
    this.renderBookmarks();
  },

  /** 执行分析 */
  async runAnalysis(code) {
    // 显示加载状态
    this.showSection('stockSummary', true);
    document.getElementById('stockName').textContent = '加载中...';
    document.getElementById('stockCode').textContent = code;
    document.getElementById('stockPrice').textContent = '--';
    document.getElementById('stockChange').textContent = '';
    document.getElementById('stockMeta').innerHTML = '';

    // 隐藏之前的分析结果
    ['sevenDimCard', 'diagnosticResult', 'newsCard', 'conclusionCard', 'techChartCard', 'longTermTrendCard', 'riskAlertCard', 'klineCard', 'shareholderCard', 'sectorHeatCard', 'techGrowthCard'].forEach(id => {
      this.showSection(id, false);
    });
    for (let i = 1; i <= 8; i++) {
      const el = document.getElementById(`diagMod${i}`);
      if (el) el.style.display = 'none';
    }
    document.getElementById('riskSummaryCard').style.display = 'none';

    try {
      // 并行获取数据（所有请求加 .catch 兜底，防止单个接口异常阻塞整个分析）
      let [quote, klines, capitalFlow, news, financials, dragonTiger] = await Promise.all([
        DataAPI.fetchQuote(code).catch(e => { console.warn('[分析] fetchQuote异常:', e && e.message); return null; }),
        DataAPI.fetchKline(code, 300).catch(e => { console.warn('[分析] fetchKline异常:', e && e.message); return []; }),
        DataAPI.fetchCapitalFlow(code).catch(e => { console.warn('[分析] fetchCapitalFlow异常:', e && e.message); return []; }),
        DataAPI.fetchNews(code).catch(e => { console.warn('[分析] fetchNews异常:', e && e.message); return []; }),
        DataAPI.fetchFinancials(code).catch(() => null),
        DataAPI.fetchDragonTiger(code).catch(() => null)
      ]);

      // v5.13: 首次行情为空时同步重试一次（缓存/网络抖动兜底）
      if (!quote) {
        console.warn('[分析] 首次行情为空，同步重试一次:', code);
        quote = await DataAPI.fetchQuote(code).catch(() => null);
      }

      if (!quote) {
        console.error('[分析] 行情为空:', code);
        Utils.toast('获取行情失败[' + code + ']，请下拉重试');
        return;
      }

      // 渲染股票概要
      try { this.renderStockSummary(quote, code); } catch(e) { console.warn('[分析] renderStockSummary异常:', e); }

      // K线图（主图：MA/BOLL叠加 + 成交量副图）
      if (klines && klines.length > 10) {
        try { this.renderKline(klines, quote, { count: this._klineCount || 60, overlay: this._klineOverlay || 'ma' }); } catch(e) { console.warn('[分析] renderKline异常:', e); }
      }

      // 七维度评分
      let scores;
      try {
        scores = SevenDimAnalyzer.analyze(quote, klines, capitalFlow, financials);
        scores.financials = financials; // 供诊断模块展示
      } catch(e) {
        console.warn('[分析] 七维度评分异常:', e);
        scores = { total: 50, dims: { fundamental: 50, technical: 50, capital: 50, valuation: 50, sentiment: 50 }, message: '', macro: 50, risk: 50 };
      }

      // 持仓诊断
      let report;
      try {
        report = DiagnosticEngine.generateReport(quote, klines, capitalFlow, news, scores, financials, dragonTiger);
      } catch(e) {
        console.warn('[分析] 诊断报告异常:', e);
        report = { mod1: '', mod2: '', mod3: '', mod4: '', mod5: { html: '', risks: [] }, mod6: '', mod8: '', riskSummary: '' };
      }

      // ===== 结论前置：先渲染操作建议摘要和主力成本 =====
      try { this.renderConclusionSummary(quote, klines, capitalFlow, scores); } catch(e) { console.warn('[分析] renderConclusionSummary异常:', e); }

      // 然后渲染七维度评分
      try { this.renderSevenDim(scores); } catch(e) { console.warn('[分析] renderSevenDim异常:', e); }

      // 渲染技术指标图表
      if (klines && klines.length > 10) {
        try { this.renderTechnicalCharts(klines, quote); } catch(e) { console.warn('[分析] renderTechnicalCharts异常:', e); }
      }

      // v4.4 P20: 长期趋势研判
      if (klines && klines.length >= 20) {
        try { this._renderLongTermTrend(klines); } catch(e) { console.warn('[分析] 长期趋势研判异常:', e); }
      }

      // 风险预警检测
      try { this.renderRiskWarning(quote, klines); } catch(e) { console.warn('[分析] renderRiskWarning异常:', e); }

      // 持仓诊断详细模块
      try { this.renderDiagnostic(report); } catch(e) { console.warn('[分析] renderDiagnostic异常:', e); }

      // v4.4 P25: 模块二行业数据异步增强（不阻塞其他模块显示）
      try { this._enhanceModule2(quote).catch(e => console.warn('[分析] 模块二增强异常:', e)); } catch(e) { console.error('[分析] 模块二增强同步异常:', e); }

      // 新闻公告
      if (news && news.length > 0) {
        try { this.renderNews(news); } catch(e) { console.warn('[分析] renderNews异常:', e); }
      }

      // v4.4 P12: 股东结构分析（异步，不阻塞主流程）
      try { this.renderShareholder(code, klines).catch(e => console.warn('[分析] renderShareholder异常:', e)); } catch(e) { console.error('[分析] renderShareholder同步异常:', e); }

      // v4.4 P15: 板块热度详情（异步，不阻塞主流程）
      try { this._renderSectorHeatDetail(quote, code).catch(e => console.warn('[分析] 板块热度详情异常:', e)); } catch(e) { console.error('[分析] 板块热度详情同步异常:', e); }

      // v4.4 P16: 科技成长因子诊断（仅科技股显示）
      try { this._renderTechGrowthCard(quote, klines, capitalFlow, financials); } catch(e) { console.warn('[分析] 科技成长卡片异常:', e); }

      // v4.4 P17: 巴菲特价值评分（有财务数据才显示）
      try { this._renderBuffettValueCard(quote, financials); } catch(e) { console.warn('[分析] 巴菲特价值评分异常:', e); }

      // v4.4 P21: 全维度风险雷达
      try { this._renderRiskRadarCard(quote, klines, capitalFlow, financials); } catch(e) { console.warn('[分析] 风险雷达异常:', e); }

    } catch (e) {
      console.error('[分析] runAnalysis异常:', e && e.message, e && e.stack);
      // v4.4 P27: 不覆盖已渲染成功的模块，仅在底部追加错误提示
      Utils.toast('部分分析模块加载异常：' + (e && e.message || '未知错误') + '，已渲染模块不受影响');
    }
  },

  /** 显示/隐藏区块 */
  showSection(id, show) {
    document.getElementById(id).style.display = show ? '' : 'none';
  },

  /** 渲染操作分摘要（操作建议+主力成本，结论前置） */
  renderConclusionSummary(quote, klines, capitalFlow, scores) {
    this.showSection('conclusionCard', true);
    const current = quote.price;
    const sr = Utils.calcSupportResistance(klines, current);
    const stopLoss = Math.min(sr.support, current * 0.92);
    const totalScore = scores.total;

    // 计算VWAP
    let vwap20 = 0;
    if (klines.length >= 20) {
      vwap20 = Utils.calcVWAP(klines.slice(-20).map(k => [k.date, k.open, k.high, k.low, k.close, k.volume]));
    }

    // 统一使用 getAdvice 判断操作建议
    const advice = Watchlist.getAdvice(totalScore);
    const adviceIcon = advice.icon;
    const adviceType = advice.text;
    let adviceDetail = '';
    if (totalScore >= 80) {
      adviceDetail = '基本面和技术面表现优秀，建议持有并分批锁定利润，动态止损上移至成本价上方。';
    } else if (totalScore >= 65) {
      adviceDetail = '量化评分较高，可逢低分批建仓。建议以20日VWAP为参考成本线，分2-3次买入降低风险。';
    } else if (totalScore >= 50) {
      adviceDetail = '量化评分中等，观望为主。等待放量突破或回踩支撑位再决策，设好止损。';
    } else if (totalScore >= 35) {
      adviceDetail = '量化评分偏低，存在一定风险。持仓者可逢高减仓降低风险，空仓者暂勿入场。';
    } else {
      adviceDetail = '量化评分较低，风险因子较多。已持有建议果断止损离场，未持有暂时观望等待企稳。';
    }

    // 判断当前价与主力成本关系
    let costRelation = '';
    if (vwap20 > 0) {
      const diff = ((current - vwap20) / vwap20 * 100).toFixed(1);
      if (current > vwap20) {
        costRelation = `当前价高于20日主力成本${diff}%，主力整体获利。`;
      } else {
        costRelation = `当前价低于20日主力成本${Math.abs(diff)}%，主力可能存在浮亏。`;
      }
    }

    const el = document.getElementById('conclusionContent');
    el.innerHTML = `
      <div class="conclusion-summary">
        <div class="cs-advice">
          <div class="cs-advice-header">
            <span class="cs-advice-icon">${adviceIcon}</span>
            <span class="cs-advice-type">${adviceType}</span>
            <span class="cs-score-badge" style="color:${Utils.scoreColor(totalScore)}">${totalScore}分 ${Utils.scoreLevel(totalScore)}</span>
          </div>
          <p class="cs-advice-detail">${adviceDetail}</p>
        </div>
        <div class="cs-cost">
          <div class="cs-cost-header">
            <span class="cs-cost-icon">🏦</span>
            <span class="cs-cost-title">主力成本区间</span>
          </div>
          <div class="cs-cost-grid">
            <div class="cs-cost-item">
              <span class="cs-cost-label">5日成本</span>
              <span class="cs-cost-val">${klines.length >= 5 ? Utils.calcVWAP(klines.slice(-5).map(k => [k.date, k.open, k.high, k.low, k.close, k.volume])).toFixed(2) : '--'}</span>
            </div>
            <div class="cs-cost-item">
              <span class="cs-cost-label">20日成本</span>
              <span class="cs-cost-val">${vwap20 > 0 ? vwap20.toFixed(2) : '--'}</span>
            </div>
            <div class="cs-cost-item">
              <span class="cs-cost-label">60日成本</span>
              <span class="cs-cost-val">${klines.length >= 60 ? Utils.calcVWAP(klines.slice(-60).map(k => [k.date, k.open, k.high, k.low, k.close, k.volume])).toFixed(2) : '--'}</span>
            </div>
            <div class="cs-cost-item">
              <span class="cs-cost-label">止损价</span>
              <span class="cs-cost-val" style="color:var(--accent-red)">${stopLoss.toFixed(2)}</span>
            </div>
          </div>
          <p class="cs-cost-relation">${costRelation}</p>
        </div>
        <div class="cs-key-prices">
          <div class="cs-kp-item"><span class="cs-kp-label">支撑位</span><span class="cs-kp-val color-up">${sr.support}</span></div>
          <div class="cs-kp-item"><span class="cs-kp-label">压力位</span><span class="cs-kp-val color-down">${sr.resistance}</span></div>
        </div>
      </div>
    `;
  },

  /** 渲染股票概要 */
  renderStockSummary(quote, code) {
    document.getElementById('stockName').textContent = quote.name;
    document.getElementById('stockCode').textContent = code;
    // v5.19: 指数成分标签（独立容器，避免对 quote.name 使用 innerHTML）
    const _idxTagsEl = document.getElementById('stockIndexTags');
    if (_idxTagsEl) _idxTagsEl.innerHTML = IndexMember.tagHtml(code);
    
    const priceEl = document.getElementById('stockPrice');
    priceEl.textContent = quote.price.toFixed(2);
    priceEl.className = 'stock-price ' + Utils.colorClass(quote.changePct);

    const changeEl = document.getElementById('stockChange');
    const sign = quote.changePct >= 0 ? '+' : '';
    changeEl.textContent = `${sign}${quote.change.toFixed(2)}  ${sign}${quote.changePct.toFixed(2)}%`;
    changeEl.className = 'stock-change ' + Utils.colorClass(quote.changePct);

    // 更新关注按钮状态
    this._updateWatchlistBtn(code);

    // 元数据
    const isHKStock = !!quote.isHK;
    const volUnit = isHKStock ? '万股' : '万手';
    const volShow = isHKStock
      ? ((quote.volumeShares || quote.volume * 100) / 10000).toFixed(0)
      : (quote.volume / 10000).toFixed(0);
    const capUnit = isHKStock ? '亿港元' : '亿';
    document.getElementById('stockMeta').innerHTML = `
      <div class="meta-item"><span class="meta-label">开盘</span><span class="meta-val">${quote.open.toFixed(2)}</span></div>
      <div class="meta-item"><span class="meta-label">最高</span><span class="meta-val color-up">${quote.high.toFixed(2)}</span></div>
      <div class="meta-item"><span class="meta-label">最低</span><span class="meta-val color-down">${quote.low.toFixed(2)}</span></div>
      <div class="meta-item"><span class="meta-label">昨收</span><span class="meta-val">${quote.prevClose.toFixed(2)}</span></div>
      <div class="meta-item"><span class="meta-label">成交量</span><span class="meta-val">${volShow}${volUnit}</span></div>
      <div class="meta-item"><span class="meta-label">成交额</span><span class="meta-val">${(quote.amount / 10000).toFixed(1)}亿</span></div>
      <div class="meta-item"><span class="meta-label">换手率</span><span class="meta-val">${quote.turnover > 0 ? quote.turnover.toFixed(2) + '%' : '--'}</span></div>
      <div class="meta-item"><span class="meta-label">PE</span><span class="meta-val">${quote.pe > 0 ? quote.pe.toFixed(1) : '--'}</span></div>
      <div class="meta-item"><span class="meta-label">PB</span><span class="meta-val">${quote.pb > 0 ? quote.pb.toFixed(2) : '--'}</span></div>
      <div class="meta-item"><span class="meta-label">总市值</span><span class="meta-val">${quote.marketCap > 0 ? quote.marketCap.toFixed(0) + capUnit : '--'}</span></div>
      <div class="meta-item"><span class="meta-label">流通市值</span><span class="meta-val">${quote.circCap > 0 ? quote.circCap.toFixed(0) + capUnit : '--'}</span></div>
      <div class="meta-item"><span class="meta-label">振幅</span><span class="meta-val">${quote.amplitude.toFixed(2)}%</span></div>
    `;
  },

  /** 渲染七维度评分 */
  renderSevenDim(scores) {
    this.showSection('sevenDimCard', true);
    const dimNames = {
      fundamental: '基本面', technical: '技术面', capital: '资金面',
      valuation: '估值面', sentiment: '情绪面'
    };
    const dimIcons = {
      fundamental: '📊', technical: '📈', capital: '💰',
      valuation: '💎', sentiment: '🎭'
    };
    const dimWeights = { fundamental: '30%', technical: '25%', capital: '20%', valuation: '15%', sentiment: '10%' };
    const dimDesc = {
      fundamental: '盈利·成长·规模',
      technical: '均线·位置·动量',
      capital: '换手·量能·流向',
      valuation: 'PE·PB·市值',
      sentiment: '波动·量价·强弱'
    };

    // 量化评分大数字
    const totalScore = scores.total;
    const starLevel = Utils.scoreLevel(totalScore);
    const levelText = Utils.scoreLevelText(totalScore);
    const sColor = Utils.scoreColor(totalScore);
    // 操作分（基于量化评分的操作建议）
    const opAdvice = Watchlist.getAdvice(totalScore);
    const opBg = totalScore >= 80 ? 'rgba(0,200,83,0.15)' : totalScore >= 65 ? 'rgba(0,200,83,0.1)' : totalScore >= 50 ? 'rgba(255,165,0,0.15)' : totalScore >= 35 ? 'rgba(255,120,0,0.15)' : 'rgba(255,71,87,0.15)';
    document.getElementById('totalScore').innerHTML =
      '<div class="total-score-display" style="flex-direction:row;gap:16px;align-items:center;justify-content:center;">' +
      '<div style="text-align:center"><div class="total-score-big" style="color:' + sColor + '">' + totalScore + '</div>' +
      '<div class="total-score-stars">' + starLevel + '</div>' +
      '<div class="total-score-level" style="color:' + sColor + '">量化评分</div></div>' +
      '<div style="width:1px;height:48px;background:rgba(255,255,255,0.1)"></div>' +
      '<div style="text-align:center"><div style="font-size:22px;font-weight:700;color:' + sColor + '">' + opAdvice.icon + '</div>' +
      '<div style="font-size:13px;font-weight:600;color:' + sColor + '">' + opAdvice.text + '</div>' +
      '<div style="font-size:11px;color:#8a8e9b;margin-top:2px">操作分</div></div>' +
      '</div>';

    // 五维评分条
    let gridHtml = '';
    Object.entries(dimNames).forEach(([key, name]) => {
      const val = scores.dims ? scores.dims[key] : scores[key];
      const barColor = Utils.scoreColor(val);
      gridHtml += '<div class="dim-score-item-v2">';
      gridHtml += '<div class="dim-header">';
      gridHtml += '<span class="dim-icon">' + dimIcons[key] + '</span>';
      gridHtml += '<span class="dim-name">' + name + '</span>';
      gridHtml += '<span class="dim-weight">' + dimWeights[key] + '</span>';
      gridHtml += '<span class="dim-val" style="color:' + barColor + '">' + val + '分</span>';
      gridHtml += '</div>';
      gridHtml += '<div class="dim-bar-wrap"><div class="dim-bar" style="width:' + val + '%;background:' + barColor + '"></div></div>';
      gridHtml += '<div class="dim-desc">' + dimDesc[key] + '</div>';
      gridHtml += '</div>';
    });
    document.getElementById('sevenDimScores').innerHTML = gridHtml;

    // ECharts五维雷达图
    if (this.sevenDimChart) this.sevenDimChart.dispose();
    const chartDom = document.getElementById('sevenDimChart');
    this.sevenDimChart = echarts.init(chartDom, 'dark');
    const dimValues = Object.keys(dimNames).map(k => scores.dims ? scores.dims[k] : scores[k]);
    this.sevenDimChart.setOption({
      backgroundColor: 'transparent',
      radar: {
        indicator: Object.values(dimNames).map(name => ({ name, max: 100 })),
        shape: 'polygon',
        splitNumber: 4,
        axisName: { color: '#8a8e9b', fontSize: 11 },
        splitLine: { lineStyle: { color: 'rgba(42,46,62,0.8)' } },
        splitArea: { areaStyle: { color: ['rgba(26,31,46,0.3)', 'rgba(26,31,46,0.5)'] } },
        axisLine: { lineStyle: { color: 'rgba(42,46,62,0.8)' } }
      },
      series: [{
        type: 'radar',
        data: [{
          value: dimValues,
          name: '五维评分',
          areaStyle: { color: 'rgba(0,212,255,0.15)' },
          lineStyle: { color: '#00d4ff', width: 2 },
          itemStyle: { color: '#00d4ff' }
        }]
      }]
    });
  },

  /** 渲染K线图
   * @param {Array} klines K线数组
   * @param {Object} quote 行情
   * @param {Object} opts { count: 加载根数, overlay: 'ma'|'boll'|'none', reset: 是否重置工具栏状态 }
   */
  renderKline(klines, quote, opts) {
    if (!klines || klines.length === 0) return;
    this.showSection('klineCard', true);
    this._klineData = klines;
    this._klineQuote = quote;
    if (opts) {
      if (opts.count) this._klineCount = opts.count;
      if (opts.overlay) this._klineOverlay = opts.overlay;
    }

    if (this.klineChart) { this.klineChart.dispose(); this.klineChart = null; }
    const chartDom = document.getElementById('klineChart');
    if (!chartDom) return;
    this.klineChart = echarts.init(chartDom, 'dark');

    const dates = klines.map(k => k.date);
    const ohlc = klines.map(k => [k.open, k.close, k.low, k.high]);
    const volumes = klines.map(k => k.volume);
    const closes = klines.map(k => k.close);
    const highs = klines.map(k => k.high);
    const lows = klines.map(k => k.low);

    // 主图叠加指标
    const overlaySeries = [];
    let legendHtml = '';
    if (this._klineOverlay === 'ma') {
      const ma5 = Utils.calcMASeries(closes, 5);
      const ma10 = Utils.calcMASeries(closes, 10);
      const ma20 = Utils.calcMASeries(closes, 20);
      const ma60 = closes.length >= 60 ? Utils.calcMASeries(closes, 60) : null;
      overlaySeries.push(
        { name: 'MA5', type: 'line', data: ma5, xAxisIndex: 0, yAxisIndex: 0, smooth: true, showSymbol: false, lineStyle: { width: 1.1, color: '#ffd54f' } },
        { name: 'MA10', type: 'line', data: ma10, xAxisIndex: 0, yAxisIndex: 0, smooth: true, showSymbol: false, lineStyle: { width: 1.1, color: '#00d4ff' } },
        { name: 'MA20', type: 'line', data: ma20, xAxisIndex: 0, yAxisIndex: 0, smooth: true, showSymbol: false, lineStyle: { width: 1.1, color: '#b388ff' } }
      );
      if (ma60) overlaySeries.push({ name: 'MA60', type: 'line', data: ma60, xAxisIndex: 0, yAxisIndex: 0, smooth: true, showSymbol: false, lineStyle: { width: 1.1, color: '#ff8a65' } });
      const last = (arr) => { for (let i = arr.length - 1; i >= 0; i--) if (arr[i] != null) return arr[i]; return null; };
      const f = (v) => v == null ? '--' : v.toFixed(2);
      legendHtml = `<span style="color:#ffd54f">MA5 ${f(last(ma5))}</span> <span style="color:#00d4ff">MA10 ${f(last(ma10))}</span> <span style="color:#b388ff">MA20 ${f(last(ma20))}</span>` + (ma60 ? ` <span style="color:#ff8a65">MA60 ${f(last(ma60))}</span>` : '');
    } else if (this._klineOverlay === 'boll') {
      const boll = Utils.calcBOLLSeries(closes, 20, 2);
      overlaySeries.push(
        { name: 'MID', type: 'line', data: boll.mid, xAxisIndex: 0, yAxisIndex: 0, smooth: true, showSymbol: false, lineStyle: { width: 1.1, color: '#ffd54f' } },
        { name: 'UPPER', type: 'line', data: boll.upper, xAxisIndex: 0, yAxisIndex: 0, smooth: true, showSymbol: false, lineStyle: { width: 1.0, color: '#b388ff' }, areaStyle: { color: 'rgba(179,136,255,0.05)', origin: 'start' } },
        { name: 'LOWER', type: 'line', data: boll.lower, xAxisIndex: 0, yAxisIndex: 0, smooth: true, showSymbol: false, lineStyle: { width: 1.0, color: '#00d4ff' } }
      );
      const last = (arr) => { for (let i = arr.length - 1; i >= 0; i--) if (arr[i] != null) return arr[i]; return null; };
      const f = (v) => v == null ? '--' : v.toFixed(2);
      const lastClose = closes[closes.length - 1];
      const up = last(boll.upper), lo = last(boll.lower), mid = last(boll.mid);
      let pos = '中轨附近';
      if (up != null && lo != null && up > lo) {
        const pct = (lastClose - lo) / (up - lo) * 100;
        if (pct > 90) pos = '触及上轨，警惕回调';
        else if (pct > 60) pos = '中轨上方偏强';
        else if (pct < 10) pos = '触及下轨，关注反弹';
        else if (pct < 40) pos = '中轨下方偏弱';
      }
      legendHtml = `<span style="color:#b388ff">UPPER ${f(up)}</span> <span style="color:#ffd54f">MID ${f(mid)}</span> <span style="color:#00d4ff">LOWER ${f(lo)}</span> <span style="color:#8a8e9b">| ${pos}</span>`;
    }

    const legendEl = document.getElementById('klineLegend');
    if (legendEl) legendEl.innerHTML = legendHtml;

    this.klineChart.setOption({
      backgroundColor: 'transparent',
      animation: false,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross', link: [{ xAxisIndex: 'all' }] },
        backgroundColor: 'rgba(19,23,34,0.95)',
        borderColor: '#2a2e3e',
        textStyle: { color: '#e1e3ea', fontSize: 12 }
      },
      axisPointer: { link: [{ xAxisIndex: 'all' }] },
      grid: [
        { left: '8%', right: '4%', top: '6%', height: '60%' },
        { left: '8%', right: '4%', top: '74%', height: '18%' }
      ],
      xAxis: [
        { type: 'category', data: dates, gridIndex: 0, axisLabel: { show: false }, axisLine: { lineStyle: { color: '#2a2e3e' } } },
        { type: 'category', data: dates, gridIndex: 1, axisLabel: { fontSize: 10, color: '#5a5e6b' }, axisLine: { lineStyle: { color: '#2a2e3e' } } }
      ],
      yAxis: [
        { scale: true, gridIndex: 0, splitLine: { lineStyle: { color: 'rgba(42,46,62,0.5)' } }, axisLabel: { fontSize: 10, color: '#5a5e6b' } },
        { scale: true, gridIndex: 1, splitLine: { show: false }, axisLabel: { show: false } }
      ],
      dataZoom: [
        { type: 'inside', xAxisIndex: [0, 1], start: 50, end: 100 },
        { type: 'slider', xAxisIndex: [0, 1], bottom: '1%', height: 14, borderColor: '#2a2e3e', backgroundColor: '#131722', fillerColor: 'rgba(0,212,255,0.12)', handleStyle: { color: '#00d4ff' }, textStyle: { color: '#5a5e6b' } }
      ],
      series: [
        {
          name: 'K线',
          type: 'candlestick',
          data: ohlc,
          xAxisIndex: 0, yAxisIndex: 0,
          itemStyle: {
            color: '#ff4757', color0: '#00e676',
            borderColor: '#ff4757', borderColor0: '#00e676'
          }
        },
        ...overlaySeries,
        {
          name: '成交量',
          type: 'bar',
          data: volumes.map((v, i) => ({
            value: v,
            itemStyle: { color: klines[i].close >= klines[i].open ? 'rgba(255,71,87,0.55)' : 'rgba(0,230,118,0.55)' }
          })),
          xAxisIndex: 1, yAxisIndex: 1
        }
      ]
    });

    this._bindKlineToolbar();
    // P23: 渲染价位整合面板
    this._renderKlinePricePanel(klines, quote);
  },

  /** 绑定K线工具栏（周期切换、主图叠加切换） */
  _bindKlineToolbar() {
    if (this._klineToolbarBound) return;
    this._klineToolbarBound = true;
    const periodBox = document.getElementById('klinePeriods');
    const indBox = document.getElementById('klineIndicators');
    if (periodBox) {
      periodBox.addEventListener('click', async (e) => {
        const btn = e.target.closest('.kline-period');
        if (!btn) return;
        periodBox.querySelectorAll('.kline-period').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const count = parseInt(btn.dataset.count, 10) || 60;
        this._klineCount = count;
        if (!this.currentStock) return;
        try {
          Utils.toast('加载K线...', 800);
          const klines = await DataAPI.fetchKline(this.currentStock, count);
          if (klines && klines.length > 0) this.renderKline(klines, this._klineQuote, { count, overlay: this._klineOverlay });
        } catch (err) { console.warn('[K线] 周期切换失败', err); }
      });
    }
    if (indBox) {
      indBox.addEventListener('click', (e) => {
        const btn = e.target.closest('.kline-ind');
        if (!btn) return;
        indBox.querySelectorAll('.kline-ind').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const overlay = btn.dataset.ind || 'ma';
        this._klineOverlay = overlay;
        if (this._klineData) this.renderKline(this._klineData, this._klineQuote, { count: this._klineCount, overlay });
      });
    }
  },

  /** v4.4 P23: 渲染K线价位整合面板（主力成本+关键均线+支撑阻力） */
  _renderKlinePricePanel(klines, quote) {
    const panel = document.getElementById('klinePricePanel');
    if (!panel || !klines || klines.length < 10) { if (panel) panel.innerHTML = ''; return; }

    const current = quote.price;
    const closes = klines.map(k => k.close);

    // ① 主力成本：60日VWAP + 筹码分布
    const vwap60 = klines.length >= 60
      ? Utils.calcVWAP(klines.slice(-60).map(k => [k.date, k.open, k.high, k.low, k.close, k.volume]))
      : Utils.calcVWAP(klines.map(k => [k.date, k.open, k.high, k.low, k.close, k.volume]));
    const vwapChg = vwap60 > 0 ? ((current - vwap60) / vwap60 * 100) : 0;
    const chip = Utils.calcChipDistribution(klines, current);

    // ② 关键均线
    const calcMA = (period) => {
      if (closes.length < period) return null;
      const s = Utils.calcMASeries(closes, period);
      const v = s[s.length - 1];
      return v != null ? { value: v, bias: ((current - v) / v * 100) } : null;
    };
    const ma20 = calcMA(20);
    const ma60 = calcMA(60);
    const ma120 = calcMA(120);
    const ma250 = calcMA(250);

    // ③ 支撑阻力
    const sr = Utils.calcSupportResistance(klines, current);
    const chipSupport = chip.supportChip || sr.support;
    const chipResistance = chip.resistanceChip || sr.resistance;
    // 第二支撑/阻力（更早期极值）
    const recent30 = klines.slice(-30);
    const s2 = Math.min(...recent30.map(k => k.low)) * 1.005;
    const r2 = Math.max(...recent30.map(k => k.high)) * 0.995;
    const support1 = Math.max(chipSupport, sr.support);
    const support2 = Math.min(chipSupport, sr.support, s2);
    const resistance1 = Math.min(chipResistance, sr.resistance);
    const resistance2 = Math.max(chipResistance, sr.resistance, r2);
    const pricePos = (resistance2 - support2) > 0
      ? ((current - support2) / (resistance2 - support2) * 100) : 50;

    // 渲染辅助函数
    const fmt = v => v == null ? '--' : v.toFixed(2);
    const biasColor = v => v >= 0 ? '#ff5252' : '#00e676';
    const posMark = v => v >= 0 ? '🟢' : '🔴';
    const maRow = (label, ma) => {
      if (!ma) return `<div class="kpp-ma-row"><span class="kpp-ma-name">${label}</span><span class="kpp-ma-val" style="color:#5a5e6b">数据不足</span></div>`;
      return `<div class="kpp-ma-row">` +
        `<span class="kpp-ma-name">${label}</span>` +
        `<span class="kpp-ma-val">${fmt(ma.value)}</span>` +
        `<span class="kpp-ma-bias" style="color:${biasColor(ma.bias)}">${ma.bias >= 0 ? '+' : ''}${ma.bias.toFixed(2)}% ${posMark(ma.bias)}</span>` +
      `</div>`;
    };

    // 主力成本判断
    const costVerdict = current < vwap60
      ? '<span style="color:#00e676">低于主力成本，有安全边际</span>'
      : '<span style="color:#ff5252">高于主力成本，注意回调风险</span>';

    let html = '<div class="kline-price-panel">';

    // ① 主力成本区
    html += '<div class="kpp-section">';
    html += '<div class="kpp-title">🏦 主力成本</div>';
    html += '<div class="kpp-cost-main">';
    html += `<span class="kpp-cost-label">60日VWAP</span>`;
    html += `<span class="kpp-cost-price">${fmt(vwap60)}</span>`;
    html += `<span class="kpp-cost-chg" style="color:${biasColor(vwapChg)}">${vwapChg >= 0 ? '+' : ''}${vwapChg.toFixed(2)}%</span>`;
    html += '</div>';
    html += `<div class="kpp-cost-detail">获利 <b>${chip.profitRatio}%</b> · 集中度 <b>${chip.concentration70 > 0 ? chip.concentration70.toFixed(1) : '--'}%</b></div>`;
    html += `<div class="kpp-verdict">${costVerdict}</div>`;
    html += '</div>';

    // ② 关键均线区
    html += '<div class="kpp-section">';
    html += '<div class="kpp-title">📊 关键均线支撑</div>';
    html += '<div class="kpp-ma-list">';
    html += maRow('MA20 短期', ma20);
    html += maRow('MA60 中期', ma60);
    html += maRow('MA120 半年', ma120);
    html += maRow('MA250 年线', ma250);
    html += '</div>';
    html += '</div>';

    // ③ 支撑阻力区
    html += '<div class="kpp-section">';
    html += '<div class="kpp-title">🎯 支撑/阻力位</div>';
    html += '<div class="kpp-sr-list">';
    html += `<div class="kpp-sr-row kpp-sr-resist"><span class="kpp-sr-label">阻力2</span><span class="kpp-sr-val">${fmt(resistance2)}</span></div>`;
    html += `<div class="kpp-sr-row kpp-sr-resist"><span class="kpp-sr-label">阻力1</span><span class="kpp-sr-val">${fmt(resistance1)}</span></div>`;
    html += `<div class="kpp-sr-row kpp-sr-current"><span class="kpp-sr-label">当前价</span><span class="kpp-sr-val" style="color:#00d4ff;font-weight:700">${current.toFixed(2)}</span></div>`;
    html += `<div class="kpp-sr-row kpp-sr-support"><span class="kpp-sr-label">支撑1</span><span class="kpp-sr-val">${fmt(support1)}</span></div>`;
    html += `<div class="kpp-sr-row kpp-sr-support"><span class="kpp-sr-label">支撑2</span><span class="kpp-sr-val">${fmt(support2)}</span></div>`;
    html += '</div>';
    // 位置条
    const barPct = Math.max(5, Math.min(95, pricePos));
    html += '<div class="kpp-pos-bar">';
    html += `<div class="kpp-pos-fill" style="width:${barPct}%"></div>`;
    html += `<span class="kpp-pos-text">当前位置 ${barPct.toFixed(0)}%</span>`;
    html += '</div>';
    html += '</div>';

    html += '</div>';
    panel.innerHTML = html;
  },

  /** 渲染技术指标图表（MACD/KDJ/RSI/BOLL/量能） */
  renderTechnicalCharts(klines, quote) {
    this.showSection('techChartCard', true);
    const chartDom = document.getElementById('techChartContent');
    const infoEl = document.getElementById('techChartInfo');
    
    // 取最近120个交易日用于指标计算（显示时再截取最近60根，保证指标warm-up充分）
    const data = klines.slice(-120);
    const closesAll = data.map(k => k.close);
    const highsAll = data.map(k => k.high);
    const lowsAll = data.map(k => k.low);
    const volumesAll = data.map(k => k.volume);

    // MACD序列
    const macdSeries = Utils.calcMACDSeries(closesAll);
    // RSI序列
    const rsi6All = Utils.calcRSISeries(closesAll, 6);
    const rsi14All = Utils.calcRSISeries(closesAll, 14);
    // KDJ序列
    const kdjAll = Utils.calcKDJSeries(closesAll, highsAll, lowsAll, 9);
    // BOLL序列
    const bollAll = Utils.calcBOLLSeries(closesAll, 20, 2);
    // 成交量MA5
    const volMa5All = Utils.calcMASeries(volumesAll, 5);

    // 显示最近60根
    const VIEW = 60;
    const dates = data.slice(-VIEW).map(k => k.date ? k.date.slice(5) : '');
    const sliceArr = (arr) => arr.slice(-VIEW);
    const macdBars = sliceArr(macdSeries.macd);
    const difLine = sliceArr(macdSeries.dif);
    const deaLine = sliceArr(macdSeries.dea);
    const rsi6Arr = sliceArr(rsi6All);
    const rsi14Arr = sliceArr(rsi14All);
    const kArr = sliceArr(kdjAll.k);
    const dArr = sliceArr(kdjAll.d);
    const jArr = sliceArr(kdjAll.j);
    const bollUpper = sliceArr(bollAll.upper);
    const bollMid = sliceArr(bollAll.mid);
    const bollLower = sliceArr(bollAll.lower);
    const closesView = sliceArr(closesAll);
    const volumes = sliceArr(volumesAll);
    const ma5vol = sliceArr(volMa5All);

    // 当前数值（用于信息栏）
    const lastNum = (arr) => { for (let i = arr.length - 1; i >= 0; i--) if (arr[i] != null && !isNaN(arr[i])) return arr[i]; return null; };
    const curMacd = lastNum(macdSeries.macd) || 0;
    const curDif = lastNum(macdSeries.dif) || 0;
    const curDea = lastNum(macdSeries.dea) || 0;
    const curRsi6 = lastNum(rsi6All) || 50;
    const curRsi14 = lastNum(rsi14All) || 50;
    const curK = lastNum(kdjAll.k) || 50;
    const curD = lastNum(kdjAll.d) || 50;
    const curJ = lastNum(kdjAll.j) || 50;
    const curBollUp = lastNum(bollAll.upper);
    const curBollMid = lastNum(bollAll.mid);
    const curBollLow = lastNum(bollAll.lower);

    if (this.techChart) this.techChart.dispose();
    this.techChart = echarts.init(chartDom, 'dark');

    let currentTab = 'macd';

    const renderChart = (tab) => {
      let option = {};
      const baseGrid = { left: '8%', right: '4%', top: '12%', bottom: '15%' };
      const baseXAxis = { type: 'category', data: dates, axisLabel: { fontSize: 9, color: '#8a8e9b', interval: Math.floor(dates.length/6) }, axisLine: { lineStyle: { color: '#2a2e3e' } } };
      const baseYAxis = { splitLine: { lineStyle: { color: 'rgba(42,46,62,0.5)' } }, axisLabel: { fontSize: 9, color: '#8a8e9b' } };

      if (tab === 'macd') {
        // MACD金叉/死叉标记
        const markPoints = [];
        for (let i = 1; i < macdBars.length; i++) {
          const prev = macdBars[i-1], cur = macdBars[i];
          if (prev != null && cur != null) {
            if (prev <= 0 && cur > 0) markPoints.push({ xAxis: i, yAxis: cur, value: '金叉', itemStyle: { color: '#ff4757' }, label: { show: true, formatter: '金', color: '#fff', fontSize: 9, position: 'top' } });
            else if (prev >= 0 && cur < 0) markPoints.push({ xAxis: i, yAxis: cur, value: '死叉', itemStyle: { color: '#00e676' }, label: { show: true, formatter: '死', color: '#fff', fontSize: 9, position: 'bottom' } });
          }
        }
        option = {
          backgroundColor: 'transparent',
          grid: baseGrid,
          tooltip: { trigger: 'axis', axisPointer: { type: 'cross' }, backgroundColor: 'rgba(26,31,46,0.9)', borderColor: '#00d4ff', textStyle: { color: '#fff', fontSize: 11 } },
          xAxis: baseXAxis,
          yAxis: { ...baseYAxis, scale: true },
          series: [
            { name: 'MACD', type: 'bar', data: macdBars.map(v => ({ value: v, itemStyle: { color: v == null ? 'transparent' : (v >= 0 ? 'rgba(255,71,87,0.7)' : 'rgba(0,230,118,0.7)') } })), barWidth: '60%', markPoint: { symbol: 'pin', symbolSize: 28, data: markPoints } },
            { name: 'DIF', type: 'line', data: difLine, lineStyle: { width: 1.5, color: '#00d4ff' }, symbol: 'none', smooth: true },
            { name: 'DEA', type: 'line', data: deaLine, lineStyle: { width: 1.5, color: '#ffa500' }, symbol: 'none', smooth: true }
          ]
        };
        // 状态判断（用上一根与当前根的DIF/DEA）
        const lastIdx = difLine.length - 1;
        let state = '';
        if (difLine[lastIdx] != null && deaLine[lastIdx] != null && difLine[lastIdx-1] != null && deaLine[lastIdx-1] != null) {
          if (difLine[lastIdx-1] <= deaLine[lastIdx-1] && difLine[lastIdx] > deaLine[lastIdx]) state = '🔴 MACD金叉，短期偏多';
          else if (difLine[lastIdx-1] >= deaLine[lastIdx-1] && difLine[lastIdx] < deaLine[lastIdx]) state = '🟢 MACD死叉，短期偏空';
          else if (difLine[lastIdx] > deaLine[lastIdx]) state = '🔴 多头区域（DIF在DEA上方）';
          else state = '🟢 空头区域（DIF在DEA下方）';
        } else state = curDif > curDea ? '🔴 多头区域' : '🟢 空头区域';
        infoEl.textContent = `MACD(12,26,9) | DIF: ${curDif.toFixed(3)} | DEA: ${curDea.toFixed(3)} | MACD: ${curMacd.toFixed(3)} | ${state}`;
      } else if (tab === 'kdj') {
        option = {
          backgroundColor: 'transparent',
          grid: baseGrid,
          tooltip: { trigger: 'axis', axisPointer: { type: 'cross' }, backgroundColor: 'rgba(26,31,46,0.9)', borderColor: '#00d4ff', textStyle: { color: '#fff', fontSize: 11 } },
          xAxis: baseXAxis,
          yAxis: { ...baseYAxis, min: -10, max: 110 },
          series: [
            { name: 'K', type: 'line', data: kArr, lineStyle: { width: 1.5, color: '#00d4ff' }, symbol: 'none', smooth: true },
            { name: 'D', type: 'line', data: dArr, lineStyle: { width: 1.5, color: '#ffa500' }, symbol: 'none', smooth: true },
            { name: 'J', type: 'line', data: jArr, lineStyle: { width: 1.2, color: '#b388ff', type: 'dashed' }, symbol: 'none', smooth: true },
            { name: '超买', type: 'line', data: [], markLine: { silent: true, lineStyle: { color: 'rgba(255,71,87,0.5)', type: 'dashed' }, data: [{ yAxis: 80 }], label: { formatter: '超买80', color: '#ff6b81', fontSize: 9 } } },
            { name: '超卖', type: 'line', data: [], markLine: { silent: true, lineStyle: { color: 'rgba(0,230,118,0.5)', type: 'dashed' }, data: [{ yAxis: 20 }], label: { formatter: '超卖20', color: '#00e676', fontSize: 9 } } }
          ]
        };
        let state = '';
        if (curJ >= 100) state = '⚠️ J值超买(≥100)，短线过热警惕回调';
        else if (curK >= 80 && curD >= 80) state = '🔴 K/D高位超买区，注意风险';
        else if (curJ <= 0) state = '⚠️ J值超卖(≤0)，存在反弹可能但需确认';
        else if (curK <= 20 && curD <= 20) state = '🟢 K/D低位超卖区，关注金叉信号';
        else if (curK > curD) state = '🔴 K在D上方，短线偏多';
        else state = '🟢 K在D下方，短线偏空';
        infoEl.textContent = `KDJ(9,3,3) | K: ${curK.toFixed(1)} | D: ${curD.toFixed(1)} | J: ${curJ.toFixed(1)} | ${state}`;
      } else if (tab === 'rsi') {
        option = {
          backgroundColor: 'transparent',
          grid: baseGrid,
          tooltip: { trigger: 'axis', axisPointer: { type: 'cross' }, backgroundColor: 'rgba(26,31,46,0.9)', borderColor: '#00d4ff', textStyle: { color: '#fff', fontSize: 11 } },
          xAxis: baseXAxis,
          yAxis: { ...baseYAxis, min: 0, max: 100 },
          series: [
            { name: 'RSI(6)', type: 'line', data: rsi6Arr, lineStyle: { width: 1.5, color: '#00d4ff' }, symbol: 'none', smooth: true },
            { name: 'RSI(14)', type: 'line', data: rsi14Arr, lineStyle: { width: 1.5, color: '#ffa500' }, symbol: 'none', smooth: true },
            { name: '超买线', type: 'line', markLine: { silent: true, lineStyle: { color: 'rgba(255,71,87,0.5)', type: 'dashed' }, data: [{ yAxis: 70 }], label: { formatter: '超买70', color: '#ff6b81', fontSize: 9 } }, data: [] },
            { name: '超卖线', type: 'line', markLine: { silent: true, lineStyle: { color: 'rgba(0,230,118,0.5)', type: 'dashed' }, data: [{ yAxis: 30 }], label: { formatter: '超卖30', color: '#00e676', fontSize: 9 } }, data: [] }
          ]
        };
        let rsiState = '';
        if (curRsi14 >= 80) rsiState = '⚠️ 极度超买，回调风险极高';
        else if (curRsi14 >= 70) rsiState = '🔴 超买区域，注意回调风险';
        else if (curRsi14 <= 20) rsiState = '⚠️ 极度超卖，可能存在反弹机会';
        else if (curRsi14 <= 30) rsiState = '🟢 超卖区域，关注反弹信号';
        else rsiState = '⚖️ RSI中性区域';
        infoEl.textContent = `RSI(6)≈${curRsi6.toFixed(1)} | RSI(14)≈${curRsi14.toFixed(1)} | ${rsiState}`;
      } else if (tab === 'boll') {
        option = {
          backgroundColor: 'transparent',
          grid: baseGrid,
          tooltip: { trigger: 'axis', axisPointer: { type: 'cross' }, backgroundColor: 'rgba(26,31,46,0.9)', borderColor: '#00d4ff', textStyle: { color: '#fff', fontSize: 11 } },
          xAxis: baseXAxis,
          yAxis: { ...baseYAxis, scale: true },
          series: [
            { name: '收盘价', type: 'line', data: closesView, lineStyle: { width: 1.5, color: '#fff' }, symbol: 'none', smooth: false },
            { name: 'MID', type: 'line', data: bollMid, lineStyle: { width: 1.2, color: '#ffd54f' }, symbol: 'none', smooth: true },
            { name: 'UPPER', type: 'line', data: bollUpper, lineStyle: { width: 1.0, color: '#b388ff' }, symbol: 'none', smooth: true, areaStyle: { color: 'rgba(179,136,255,0.06)', origin: 'start' } },
            { name: 'LOWER', type: 'line', data: bollLower, lineStyle: { width: 1.0, color: '#00d4ff' }, symbol: 'none', smooth: true }
          ]
        };
        const lastClose = closesView[closesView.length - 1];
        let bollState = '';
        if (curBollUp != null && curBollLow != null && curBollUp > curBollLow) {
          const pct = (lastClose - curBollLow) / (curBollUp - curBollLow) * 100;
          const width = ((curBollUp - curBollLow) / curBollMid * 100).toFixed(1);
          if (lastClose >= curBollUp) bollState = `⚠️ 突破上轨，超强势但警惕回调 | 带宽${width}%`;
          else if (pct > 70) bollState = `🔴 上轨附近运行，偏强但有压力 | 带宽${width}%`;
          else if (lastClose <= curBollLow) bollState = `⚠️ 跌破下轨，超弱势但可能反弹 | 带宽${width}%`;
          else if (pct < 30) bollState = `🟢 下轨附近运行，偏弱关注支撑 | 带宽${width}%`;
          else bollState = `⚖️ 中轨附近震荡 | 带宽${width}%`;
        } else bollState = '数据不足';
        infoEl.textContent = `BOLL(20,2) | UP: ${curBollUp!=null?curBollUp.toFixed(2):'--'} | MID: ${curBollMid!=null?curBollMid.toFixed(2):'--'} | LOW: ${curBollLow!=null?curBollLow.toFixed(2):'--'} | ${bollState}`;
      } else if (tab === 'vol') {
        const volColors = data.slice(-VIEW).map(k => k.close >= k.open ? 'rgba(255,71,87,0.6)' : 'rgba(0,230,118,0.6)');
        option = {
          backgroundColor: 'transparent',
          grid: baseGrid,
          tooltip: { trigger: 'axis', backgroundColor: 'rgba(26,31,46,0.9)', borderColor: '#00d4ff', textStyle: { color: '#fff', fontSize: 11 } },
          xAxis: baseXAxis,
          yAxis: { ...baseYAxis, axisLabel: { formatter: (v) => (v/10000).toFixed(0) + '万' } },
          series: [
            { name: '成交量', type: 'bar', data: volumes.map((v, i) => ({ value: v, itemStyle: { color: volColors[i] } })), barWidth: '60%' },
            { name: 'MA5均量', type: 'line', data: ma5vol, lineStyle: { width: 1.5, color: '#ffa500' }, symbol: 'none', smooth: true }
          ]
        };
        const validVol = volumes.filter(v => v != null);
        const avgVol = validVol.slice(-5).reduce((a,b)=>a+b,0) / Math.min(5, validVol.slice(-5).length || 1);
        const prev = validVol.slice(-10, -5);
        const prevAvgVol = prev.length > 0 ? prev.reduce((a,b)=>a+b,0) / prev.length : avgVol;
        const volChange = prevAvgVol > 0 ? ((avgVol - prevAvgVol) / prevAvgVol * 100) : 0;
        const volState = volChange > 30 ? '🔥 显著放量' : volChange > 10 ? '📈 温和放量' : volChange < -30 ? '📉 明显缩量' : volChange < -10 ? '⬇️ 温和缩量' : '⚖️ 量能平稳';
        infoEl.textContent = `近5日均量: ${(avgVol/10000).toFixed(0)}万手 | 较前5日: ${volChange > 0 ? '+' : ''}${volChange.toFixed(1)}% | ${volState}`;
      }
      this.techChart.setOption(option, true);
    };

    renderChart(currentTab);

    // Tab切换事件
    document.querySelectorAll('.tech-tab').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.tech-tab').forEach(b => {
          b.style.background = 'rgba(255,255,255,0.05)';
          b.style.borderColor = 'rgba(255,255,255,0.1)';
          b.style.color = '#8a8e9b';
          b.classList.remove('active');
        });
        btn.style.background = 'rgba(0,212,255,0.15)';
        btn.style.borderColor = 'rgba(0,212,255,0.3)';
        btn.style.color = '#00d4ff';
        btn.classList.add('active');
        currentTab = btn.dataset.tab;
        renderChart(currentTab);
      };
    });
  },

  /** 渲染风险预警 */

  /** v4.4 P20: 长期趋势研判（基于250日K线） */
  _calcLongTermTrend(klines) {
    if (!klines || klines.length < 20) {
      return null;
    }
    const closes = klines.map(k => k.close);
    const n = closes.length;
    const current = closes[n - 1];

    // 计算各周期均线（MA20/MA60/MA120/MA250）
    const calcMA = (period) => {
      if (n < period) return null;
      let sum = 0;
      for (let i = n - period; i < n; i++) sum += closes[i];
      return sum / period;
    };

    const ma20 = calcMA(20);
    const ma60 = calcMA(60);
    const ma120 = calcMA(120);
    const ma250 = calcMA(250);

    // 均线排列状态判断
    let maAlignment = 'unknown';
    let alignmentText = '数据不足';
    const mas = [ma20, ma60, ma120, ma250].filter(v => v !== null);
    if (mas.length >= 4) {
      if (ma20 > ma60 && ma60 > ma120 && ma120 > ma250) {
        maAlignment = 'bull';
        alignmentText = '多头排列';
      } else if (ma20 < ma60 && ma60 < ma120 && ma120 < ma250) {
        maAlignment = 'bear';
        alignmentText = '空头排列';
      } else {
        maAlignment = 'mixed';
        alignmentText = '混合排列（震荡整理）';
      }
    } else if (mas.length >= 3) {
      const a = mas[0], b = mas[1], c = mas[2];
      if (a > b && b > c) { maAlignment = 'bull-ish'; alignmentText = '偏多头排列'; }
      else if (a < b && b < c) { maAlignment = 'bear-ish'; alignmentText = '偏空头排列'; }
      else { maAlignment = 'mixed'; alignmentText = '混合排列（震荡整理）'; }
    }

    // 乖离率计算
    const bias = (ma) => ma ? ((current - ma) / ma * 100) : null;

    // ===== 长期趋势评分（0-100分） =====
    let score = 40; // 基准分

    // 1) 均线多空排列：40分
    if (maAlignment === 'bull') score += 40;
    else if (maAlignment === 'bull-ish') score += 30;
    else if (maAlignment === 'mixed') score += 15;
    else if (maAlignment === 'bear-ish') score -= 10;
    else if (maAlignment === 'bear') score -= 20;

    // 2) 价格位置（相对250日线/年线）：20分
    if (ma250 !== null) {
      if (current > ma250) score += 20;
      else score -= 10;
    } else if (ma120 !== null) {
      if (current > ma120) score += 15;
      else score -= 5;
    }

    // 3) 250日涨跌幅：20分
    if (n >= 250 && closes[n - 250] > 0) {
      const change250 = (current - closes[n - 250]) / closes[n - 250] * 100;
      if (change250 > 30) score += 20;
      else if (change250 > 0) score += 10;
      else if (change250 > -20) score += 0;
      else score -= 10;
    } else if (n >= 120 && closes[n - 120] > 0) {
      const change120 = (current - closes[n - 120]) / closes[n - 120] * 100;
      if (change120 > 20) score += 15;
      else if (change120 > 0) score += 8;
      else score -= 5;
    }

    // 4) 60日趋势方向（60日均线斜率）：20分
    if (ma60 !== null && n >= 120) {
      // 计算60日均线的近期斜率（对比30天前的60日均线）
      let ma60Prev = 0;
      for (let i = n - 90; i < n - 30; i++) ma60Prev += closes[i];
      ma60Prev /= 60;
      const slopePct = (ma60 - ma60Prev) / ma60Prev * 100;
      if (slopePct > 2) score += 20;
      else if (slopePct > 0.5) score += 12;
      else if (slopePct > -1) score += 4;
      else score -= 10;
    }

    score = Math.max(0, Math.min(100, Math.round(score)));

    // 五级评定
    let level, levelText;
    if (score >= 85) { level = 'strong-up'; levelText = '强劲上涨'; }
    else if (score >= 65) { level = 'moderate-up'; levelText = '温和上涨'; }
    else if (score >= 40) { level = 'sideways'; levelText = '震荡整理'; }
    else if (score >= 20) { level = 'weak'; levelText = '趋势偏弱'; }
    else { level = 'down'; levelText = '下跌趋势'; }

    // 一句话总结
    let summary = '';
    const aboveYear = ma250 !== null && current > ma250;
    const aboveHalf = ma120 !== null && current > ma120;

    if (score >= 85) {
      summary = '股价站上年线，均线多头排列，长期趋势强劲，适合持有或逢低布局。';
    } else if (score >= 65) {
      if (ma250 !== null && aboveYear) {
        summary = '股价在年线上方运行，均线偏多排列，长期趋势向好，可分批建仓持有。';
      } else {
        summary = '长期趋势温和向上，但尚未完全站稳年线，关注突破有效性。';
      }
    } else if (score >= 40) {
      if (ma250 !== null) {
        summary = '股价在年线附近震荡，长期方向不明确，等待趋势明朗后再决策。';
      } else {
        summary = '均线交织缠绕，长期处于震荡整理阶段，建议观望等待突破。';
      }
    } else if (score >= 20) {
      summary = '股价跌破半年线，长期趋势转弱，建议以观望为主，避免抄底。';
    } else {
      summary = '股价跌破年线且均线空头排列，长期下跌趋势明确，应坚决回避。';
    }

    return {
      score,
      level,
      levelText,
      ma20, ma60, ma120, ma250,
      bias20: bias(ma20),
      bias60: bias(ma60),
      bias120: bias(ma120),
      bias250: bias(ma250),
      maAlignment,
      alignmentText,
      summary,
      current,
      dataPoints: n,
      dataSufficient: n >= 250
    };
  },

  /** v4.4 P20: 渲染长期趋势研判卡片 */
  _renderLongTermTrend(klines) {
    const trend = this._calcLongTermTrend(klines);
    if (!trend) {
      this.showSection('longTermTrendCard', false);
      return;
    }
    this.showSection('longTermTrendCard', true);

    const scoreColor = trend.score >= 65 ? '#00e676' : trend.score >= 40 ? '#ff9800' : '#ff5252';
    const lvlColor = trend.level === 'strong-up' ? '#00e676' :
                     trend.level === 'moderate-up' ? '#66ff99' :
                     trend.level === 'sideways' ? '#ffd54f' :
                     trend.level === 'weak' ? '#ff9800' : '#ff5252';

    const maRow = (label, value, biasVal) => {
      if (value === null) return '<div class="lt-ma-row"><span class="lt-ma-label">' + label + '</span><span class="lt-ma-val" style="color:#8a8e9b">数据不足</span></div>';
      const biasStr = (biasVal >= 0 ? '+' : '') + biasVal.toFixed(2) + '%';
      return '<div class="lt-ma-row">' +
        '<span class="lt-ma-label">' + label + '</span>' +
        '<span class="lt-ma-val">' + value.toFixed(2) + '</span>' +
        '<span class="lt-ma-bias" style="color:' + (biasVal >= 0 ? '#ff5252' : '#00e676') + '">' + biasStr + '</span>' +
      '</div>';
    };

    let html = '<div class="lt-trend-header">';
    html += '<div class="lt-score-circle" style="border-color:' + scoreColor + '">';
    html += '<div class="lt-score-num" style="color:' + scoreColor + '">' + trend.score + '</div>';
    html += '<div class="lt-score-label">长期趋势分</div>';
    html += '</div>';
    html += '<div class="lt-trend-info">';
    html += '<div class="lt-trend-level" style="color:' + lvlColor + '">' + trend.levelText + '</div>';
    const alignColor = trend.maAlignment === 'bull' || trend.maAlignment === 'bull-ish' ? '#ff5252' :
                       trend.maAlignment === 'bear' || trend.maAlignment === 'bear-ish' ? '#00e676' : '#ffd54f';
    html += '<div class="lt-trend-align">均线状态：<span style="color:' + alignColor + '">' + trend.alignmentText + '</span></div>';
    html += '<div class="lt-trend-summary">' + trend.summary + '</div>';
    if (!trend.dataSufficient) {
      html += '<div class="lt-data-tip">⚠️ K线数据不足' + trend.dataPoints + '根，年线分析仅供参考</div>';
    }
    html += '</div></div>';

    html += '<div class="lt-section-title">📊 多周期均线系统</div>';
    html += '<div class="lt-ma-grid">';
    html += maRow('MA20 月线', trend.ma20, trend.bias20);
    html += maRow('MA60 生命线', trend.ma60, trend.bias60);
    html += maRow('MA120 半年线', trend.ma120, trend.bias120);
    html += maRow('MA250 年线', trend.ma250, trend.bias250);
    html += '</div>';

    const container = document.getElementById('longTermTrendContent');
    if (container) container.innerHTML = html;
  },

    renderRiskWarning(quote, klines) {
    const alerts = [];
    const closes = klines.map(k => k.close);
    const volumes = klines.map(k => k.volume);
    const changes = klines.map(k => k.changePct || 0);

    // === 风险1: 连续跌停检测 ===
    let consecutiveLimitDown = 0;
    for (let i = klines.length - 1; i >= Math.max(0, klines.length - 10); i--) {
      if (klines[i].changePct <= -9.5) consecutiveLimitDown++;
      else break;
    }
    if (consecutiveLimitDown >= 2) {
      alerts.push({ level: 'critical', icon: '🔴', title: '连续跌停', desc: `连续${consecutiveLimitDown}个交易日跌停，流动性极差，切勿抄底` });
    } else if (consecutiveLimitDown === 1) {
      alerts.push({ level: 'warning', icon: '🟠', title: '今日跌停', desc: '当日跌停封板，明日存在继续低开风险' });
    }

    // === 风险2: 异常换手率 ===
    if (quote.turnover > 20) {
      alerts.push({ level: 'critical', icon: '🔴', title: '异常换手率', desc: `换手率${quote.turnover.toFixed(1)}%远超正常水平，可能是游资对倒或主力出货，风险极高` });
    } else if (quote.turnover > 12) {
      alerts.push({ level: 'warning', icon: '🟠', title: '换手率偏高', desc: `换手率${quote.turnover.toFixed(1)}%处于高位，筹码松动，注意控制仓位` });
    }

    // === 风险3: RSI极端值 ===
    if (closes.length >= 15) {
      const rsi = Utils.calcRSI(closes, 14);
      if (rsi >= 85) {
        alerts.push({ level: 'critical', icon: '🔴', title: 'RSI极度超买', desc: `RSI(14)=${rsi.toFixed(1)}，处于极度超买区域，短期回调概率极高` });
      } else if (rsi >= 75) {
        alerts.push({ level: 'warning', icon: '🟠', title: 'RSI超买', desc: `RSI(14)=${rsi.toFixed(1)}，已进入超买区域，追高风险加大` });
      } else if (rsi <= 15) {
        alerts.push({ level: 'warning', icon: '🟡', title: 'RSI极度超卖', desc: `RSI(14)=${rsi.toFixed(1)}，极度超卖但可能是基本面恶化，不宜盲目抄底` });
      }
    }

    // === 风险4: 跌破关键支撑位 ===
    if (klines.length >= 20) {
      const sr = Utils.calcSupportResistance(klines);
      const current = quote.price;
      if (sr.support && current < sr.support) {
        const breakPct = ((current - sr.support) / sr.support * 100).toFixed(1);
        alerts.push({ level: 'critical', icon: '🔴', title: '跌破支撑位', desc: `当前价${current.toFixed(2)}已跌破关键支撑${sr.support.toFixed(2)}，跌幅${breakPct}%，下方缺乏有效支撑` });
      }
    }

    // === 风险5: 放量下跌 ===
    if (klines.length >= 5) {
      const recent3 = klines.slice(-3);
      const avgVol3 = recent3.reduce((s, k) => s + k.volume, 0) / 3;
      const prevVol5 = klines.slice(-8, -3);
      const avgVolPrev = prevVol5.length > 0 ? prevVol5.reduce((s, k) => s + k.volume, 0) / prevVol5.length : avgVol3;
      const isDown3 = recent3.every(k => k.close < k.open);
      if (isDown3 && avgVol3 > avgVolPrev * 1.5) {
        alerts.push({ level: 'critical', icon: '🔴', title: '放量连续下跌', desc: '近3日持续下跌且成交量显著放大，空方力量集中释放，短期不宜介入' });
      }
    }

    // === 风险6: 高位长上影线 ===
    if (klines.length >= 20) {
      const last = klines[klines.length - 1];
      const body = Math.abs(last.close - last.open);
      const upperShadow = last.high - Math.max(last.close, last.open);
      const high20 = Math.max(...klines.slice(-20).map(k => k.high));
      const isNearHigh = last.high >= high20 * 0.97;
      if (upperShadow > body * 2 && isNearHigh && body > 0) {
        alerts.push({ level: 'warning', icon: '🟠', title: '高位长上影线', desc: '股价触及近期高点后大幅回落，上方抛压沉重，短线见顶信号' });
      }
    }

    // === 风险7: MA5跌破MA20（死叉）===
    if (closes.length >= 20) {
      const ma5 = closes.slice(-5).reduce((a,b) => a+b, 0) / 5;
      const ma20 = closes.slice(-20).reduce((a,b) => a+b, 0) / 20;
      const prevCloses = closes.slice(0, -1);
      if (prevCloses.length >= 20) {
        const prevMa5 = prevCloses.slice(-5).reduce((a,b) => a+b, 0) / 5;
        const prevMa20 = prevCloses.slice(-20).reduce((a,b) => a+b, 0) / 20;
        if (prevMa5 >= prevMa20 && ma5 < ma20) {
          alerts.push({ level: 'warning', icon: '🟠', title: '均线死叉', desc: 'MA5下穿MA20形成死叉，短期趋势转弱' });
        }
      }
    }

    // 渲染
    if (alerts.length === 0) {
      this.showSection('riskAlertCard', false);
      return;
    }

    this.showSection('riskAlertCard', true);
    const levelColors = { critical: '#ff4757', warning: '#ffa502', info: '#ffc312' };
    const levelBg = { critical: 'rgba(255,71,87,0.08)', warning: 'rgba(255,165,2,0.08)', info: 'rgba(255,195,18,0.08)' };
    const html = alerts.map(a => `
      <div style="background:${levelBg[a.level]};border-left:3px solid ${levelColors[a.level]};border-radius:6px;padding:10px 12px;margin-bottom:8px">
        <div style="font-size:13px;font-weight:600;color:${levelColors[a.level]}">${a.icon} ${a.title}</div>
        <div style="font-size:11px;color:#a0a4b0;margin-top:4px;line-height:1.5">${a.desc}</div>
      </div>
    `).join('');
    document.getElementById('riskAlertContent').innerHTML = html;
  },

  /** 渲染诊断报告 */
  renderDiagnostic(report) {
    this.showSection('diagnosticResult', true);
    // 模块1-4和6是HTML字符串（模块7已删除，模块8已合并到模块6，不再单独显示）
    const htmlModules = { 1: report.mod1, 2: report.mod2, 3: report.mod3, 4: report.mod4, 6: report.mod6 };
    Object.entries(htmlModules).forEach(([num, html]) => {
      const modEl = document.getElementById(`diagMod${num}`);
      const contentEl = document.getElementById(`mod${num}Content`);
      if (modEl && contentEl) {
        modEl.style.display = '';
        contentEl.innerHTML = html;
      }
    });
    // 隐藏模块7（已删除）和模块8（内容已并入模块6）
    const mod7El = document.getElementById('diagMod7');
    if (mod7El) mod7El.style.display = 'none';
    document.getElementById('diagMod8').style.display = 'none';
    // 模块5特殊处理（返回{html, risks}）
    document.getElementById('diagMod5').style.display = '';
    document.getElementById('mod5Content').innerHTML = report.mod5.html;
    // 风险汇总
    this.showSection('riskSummaryCard', true);
    document.getElementById('riskSummaryContent').innerHTML = report.riskSummary;
  },

  /** 渲染新闻公告 */
  renderNews(news) {
    this.showSection('newsCard', true);
    document.getElementById('newsContent').innerHTML = news.slice(0, 10).map(n => `
      <div class="news-item">
        <div class="news-title">${n.title}</div>
        <div class="news-time">${n.time} ${n.type || ''}</div>
      </div>
    `).join('') || '<div class="empty-tip">暂无公告</div>';
  },

  /** v4.4 P12: 渲染股东结构分析（v4.4 P25: 增加日度筹码活跃度趋势） */
  async renderShareholder(code, klines) {
    try {
      // 并行获取股东人数和十大股东
      const [holderNumData, latestEndDate] = await (async () => {
        const hData = await DataAPI.fetchShareholderNum(code);
        if (!hData || hData.length === 0) return [null, null];
        const latest = hData[0].endDate;
        return [hData, latest];
      })();

      let topHolders = null;
      if (latestEndDate) {
        topHolders = await DataAPI.fetchTopShareholders(code, latestEndDate);
      }

      if (!holderNumData && !topHolders) {
        console.warn('[股东] 无数据');
        return;
      }

      this.showSection('shareholderCard', true);

      // === v4.4 P36: 显示数据时效信息 + 刷新按钮 ===
      const shDateInfo = document.getElementById('shDataDateInfo');
      const shRefreshBtn = document.getElementById('shRefreshBtn');
      if (shDateInfo && latestEndDate) {
        const qLabel = this._getQuarterLabel(latestEndDate);
        const daysAgo = Math.floor((Date.now() - new Date(latestEndDate + 'T00:00:00').getTime()) / 86400000);
        let dateHtml = '<span style="color:#00d4ff;font-weight:600">📅 数据截止：' + latestEndDate + '（' + qLabel + '）</span>';
        dateHtml += ' <span style="color:var(--text-muted);font-size:11px">距今 ' + daysAgo + ' 天</span>';
        if (daysAgo > 30) {
          dateHtml += '<div style="color:var(--text-muted);font-size:11px;margin-top:2px">💡 股东数据按季度披露，请关注最新财报</div>';
        }
        shDateInfo.innerHTML = dateHtml;
        shDateInfo.style.display = '';
      }
      if (shRefreshBtn) shRefreshBtn.style.display = '';

      // === 1. 股东人数变化 ===
      if (holderNumData && holderNumData.length > 0) {
        const periods = holderNumData.slice(0, 10); // 最近10期

        // ECharts 趋势图
        const chartDom = document.getElementById('shHolderNumChart');
        if (chartDom && typeof echarts !== 'undefined') {
          const dates = periods.map(p => p.endDate.substring(0, 7));
          const nums = periods.map(p => p.holderNum);
          const avgHolds = periods.map(p => Math.round(p.avgHoldNum));

          if (this._shChart) this._shChart.dispose();
          this._shChart = echarts.init(chartDom, 'dark');
          this._shChart.setOption({
            backgroundColor: 'transparent',
            grid: { left: '12%', right: '12%', top: '15%', bottom: '18%' },
            tooltip: { trigger: 'axis', backgroundColor: 'rgba(26,31,46,0.9)', borderColor: '#00d4ff', textStyle: { color: '#fff', fontSize: 11 } },
            legend: { data: ['股东户数', '人均持股'], textStyle: { color: '#8a8e9b', fontSize: 10 }, top: 0 },
            xAxis: { type: 'category', data: dates, axisLabel: { fontSize: 9, color: '#8a8e9b', rotate: 30 }, axisLine: { lineStyle: { color: '#2a2e3e' } } },
            yAxis: [
              { type: 'value', name: '户数', splitLine: { lineStyle: { color: 'rgba(42,46,62,0.5)' } }, axisLabel: { fontSize: 9, color: '#8a8e9b', formatter: v => v >= 10000 ? (v/10000).toFixed(1)+'万' : v } },
              { type: 'value', name: '人均', splitLine: { show: false }, axisLabel: { fontSize: 9, color: '#8a8e9b' } }
            ],
            series: [
              { name: '股东户数', type: 'bar', data: nums, barWidth: '50%', itemStyle: { color: (params) => { const i = params.dataIndex; return i < periods.length - 1 && nums[i] > nums[i+1] ? 'rgba(255,71,87,0.7)' : 'rgba(0,230,118,0.7)'; } } },
              { name: '人均持股', type: 'line', yAxisIndex: 1, data: avgHolds, lineStyle: { width: 2, color: '#00d4ff' }, symbol: 'circle', symbolSize: 5, itemStyle: { color: '#00d4ff' } }
            ]
          });
        }

        // 表格（最近5期）
        const tablePeriods = periods.slice(0, 5);
        let tableHtml = '<table class="sh-table"><thead><tr><th>日期</th><th>股东户数</th><th>增减</th><th>增减%</th><th>人均持股</th></tr></thead><tbody>';
        tablePeriods.forEach(p => {
          const changeClass = p.change > 0 ? 'sh-change-up' : p.change < 0 ? 'sh-change-down' : 'sh-change-neutral';
          const changeStr = p.change > 0 ? '+' + p.change.toLocaleString() : p.change.toLocaleString();
          const ratioStr = p.changeRatio > 0 ? '+' + p.changeRatio.toFixed(2) + '%' : p.changeRatio.toFixed(2) + '%';
          tableHtml += `<tr>
            <td>${p.endDate}</td>
            <td>${p.holderNum.toLocaleString()}</td>
            <td class="${changeClass}">${changeStr}</td>
            <td class="${changeClass}">${ratioStr}</td>
            <td>${Math.round(p.avgHoldNum).toLocaleString()}</td>
          </tr>`;
        });
        tableHtml += '</tbody></table>';
        document.getElementById('shHolderNumTable').innerHTML = tableHtml;

        // 趋势文字总结
        const latest = periods[0];
        const prev = periods.length > 1 ? periods[1] : null;
        let trendText = '';
        if (latest) {
          const direction = latest.change > 0 ? '增加' : latest.change < 0 ? '减少' : '不变';
          const absChange = Math.abs(latest.change);
          const absRatio = Math.abs(latest.changeRatio).toFixed(2);
          trendText += `截至${latest.endDate}，股东总户数 <span class="sh-focus-text">${latest.holderNum.toLocaleString()}</span> 户，较上期（${prev ? prev.endDate : '上期'}）${direction} <span class="${latest.change > 0 ? 'sh-up-text' : 'sh-down-text'}">${absChange.toLocaleString()}</span> 户（${absRatio}%）；`;
          trendText += `户均持股 <span class="sh-focus-text">${Math.round(latest.avgHoldNum).toLocaleString()}</span> 股。`;

          // 筹码集中度判断
          if (latest.change < 0) {
            trendText += `<br>📈 <span class="sh-down-text">股东户数下降 → 筹码趋于集中</span>，通常视为主力资金收集筹码信号，对股价构成潜在支撑。`;
          } else if (latest.change > 0) {
            const bigIncrease = latest.changeRatio > 10;
            trendText += `<br>📉 <span class="sh-up-text">股东户数上升 → 筹码趋于分散</span>${bigIncrease ? '，增幅较大，可能意味着主力出货或散户大量涌入' : ''}，需警惕股价下行压力。`;
          } else {
            trendText += `<br>⚖️ 股东户数基本不变，筹码结构稳定。`;
          }
        }
        document.getElementById('shHolderNumSummary').innerHTML = trendText;
      }

      // === 2. 十大股东 ===
      if (topHolders && topHolders.length > 0) {
        let thHtml = '<table class="sh-table"><thead><tr><th>#</th><th>股东名称</th><th>持股数</th><th>占比%</th><th>变动</th></tr></thead><tbody>';
        topHolders.forEach(h => {
          const tag = this._classifyShareholder(h.name);
          const changeDisplay = this._formatHolderChange(h.change, h.newState);
          const nameDisplay = h.name.length > 18 ? h.name.substring(0, 18) + '...' : h.name;
          thHtml += `<tr>
            <td>${h.rank}</td>
            <td class="sh-name-cell" title="${this._escHtml(h.name)}">${this._escHtml(nameDisplay)}${tag}</td>
            <td>${this._formatBigNum(h.holdNum)}</td>
            <td>${h.holdRatio.toFixed(2)}%</td>
            <td class="${changeDisplay.cls}">${changeDisplay.text}</td>
          </tr>`;
        });
        thHtml += '</tbody></table>';
        document.getElementById('shTopHoldersTable').innerHTML = thHtml;

        // 十大股东摘要
        const topTotal = topHolders.reduce((s, h) => s + (h.holdRatio || 0), 0);
        const orgCount = topHolders.filter(h => this._classifyShareholder(h.name) !== '').length;
        let thSummary = `十大股东合计持股占比 <span class="sh-focus-text">${topTotal.toFixed(2)}%</span>`;
        if (orgCount > 0) thSummary += `，其中 <span class="sh-focus-text">${orgCount}</span> 家机构股东`;
        document.getElementById('shTopHoldersSummary').innerHTML = thSummary;
      }

      // === 3. v4.4 P25: 日度筹码活跃度趋势（基于近20日换手和量价变化估算） ===
      if (klines && klines.length >= 20) {
        this._renderChipActivity(klines);
      }

      // === 4. 综合分析结论 ===
      this._renderShareholderAnalysis(holderNumData, topHolders);

    } catch (e) {
      console.warn('[股东] renderShareholder异常:', e);
    }
  },

  /** v4.4 P25: 日度筹码活跃度趋势（基于近20日换手和量价关系估算筹码集中/分散） */
  _renderChipActivity(klines) {
    const section = document.getElementById('shChipActivitySection');
    const chartDom = document.getElementById('shChipActivityChart');
    const summaryDom = document.getElementById('shChipActivitySummary');
    if (!section || !chartDom || !summaryDom) return;

    const n = klines.length;
    if (n < 20) return;

    const last20 = klines.slice(-20);
    const last5 = klines.slice(-5);

    // 计算每日换手率（使用成交量/流通股本估算，若无流通股本则用相对换手）
    const vols = last20.map(k => k.volume);
    const closes = last20.map(k => k.close);
    const changes = last20.map(k => k.changePct || 0);

    // 近5日/近20日平均成交量比
    const avgVol5 = last5.reduce((s, k) => s + k.volume, 0) / 5;
    const avgVol20 = vols.reduce((s, v) => s + v, 0) / 20;
    const volRatio = avgVol20 > 0 ? avgVol5 / avgVol20 : 1;

    // 近5日涨跌方向
    const last5Change = last5.reduce((s, k) => s + (k.changePct || 0), 0);
    const priceDirection = last5Change > 0 ? 'up' : last5Change < 0 ? 'down' : 'flat';

    // 量价配合判断每日筹码状态
    const chipStates = []; // 'concentrate' | 'disperse' | 'active' | 'watch'
    const chipValues = []; // -1(分散) 到 +1(集中)
    const dates = [];

    for (let i = 0; i < 20; i++) {
      const k = last20[i];
      const chg = k.changePct || 0;
      // 相对量能：当日成交量 / 20日均量
      const relVol = avgVol20 > 0 ? k.volume / avgVol20 : 1;

      let state, value;
      if (relVol < 0.8 && chg > 0) {
        state = 'concentrate'; value = 0.7; // 缩量上涨 → 筹码集中
      } else if (relVol > 1.3 && chg < 0) {
        state = 'disperse'; value = -0.7; // 放量下跌 → 筹码分散
      } else if (relVol > 1.2 && chg > 0) {
        state = 'active'; value = 0.2; // 放量上涨 → 换手充分
      } else if (relVol < 0.8 && chg < 0) {
        state = 'watch'; value = -0.2; // 缩量下跌 → 观望
      } else {
        state = 'neutral'; value = 0;
      }
      chipStates.push(state);
      chipValues.push(value);
      dates.push(k.date ? k.date.substring(5) : (i + 1));
    }

    // 显示section
    section.style.display = '';

    // ECharts柱状图（正值为集中，负值为分散）
    if (typeof echarts !== 'undefined') {
      if (this._chipChart) this._chipChart.dispose();
      this._chipChart = echarts.init(chartDom, 'dark');
      const colors = chipValues.map(v => v > 0.3 ? 'rgba(0,230,118,0.8)' : v > 0 ? 'rgba(0,212,255,0.6)' : v > -0.3 ? 'rgba(255,193,7,0.6)' : 'rgba(255,82,82,0.8)');
      this._chipChart.setOption({
        backgroundColor: 'transparent',
        grid: { left: '10%', right: '5%', top: '12%', bottom: '18%' },
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(26,31,46,0.95)',
          borderColor: '#00d4ff',
          textStyle: { color: '#fff', fontSize: 11 },
          formatter: function(params) {
            const p = params[0];
            const stateNames = { 0.7: '📈 缩量上涨→筹码集中', 0.2: '📊 放量上涨→换手充分', 0: '⚖️ 量能平稳', '-0.2': '📉 缩量下跌→观望', '-0.7': '⚠️ 放量下跌→筹码分散' };
            const label = stateNames[String(p.value)] || '中性';
            return p.name + '<br/>' + label;
          }
        },
        xAxis: { type: 'category', data: dates, axisLabel: { fontSize: 9, color: '#8a8e9b', rotate: 45 }, axisLine: { lineStyle: { color: '#2a2e3e' } } },
        yAxis: { type: 'value', name: '筹码方向', min: -1, max: 1, splitLine: { lineStyle: { color: 'rgba(42,46,62,0.5)' } }, axisLabel: { fontSize: 9, color: '#8a8e9b' } },
        series: [{
          type: 'bar',
          data: chipValues.map((v, i) => ({ value: v, itemStyle: { color: colors[i] } })),
          barWidth: '60%'
        }]
      });
    }

    // 综合判断文字
    let trendSummary = '';
    const stateCounts = { concentrate: 0, disperse: 0, active: 0, watch: 0, neutral: 0 };
    chipStates.forEach(s => stateCounts[s]++);

    if (stateCounts.concentrate >= 8) {
      trendSummary = '📈 <span style="color:#00e676;font-weight:600">近20日筹码明显集中</span>：缩量上涨天数较多，主力资金持续收集筹码，对股价构成较强支撑。';
    } else if (stateCounts.disperse >= 8) {
      trendSummary = '⚠️ <span style="color:#ff5252;font-weight:600">近20日筹码明显分散</span>：放量下跌天数较多，主力可能在出货，需警惕下行风险。';
    } else if (stateCounts.active >= 8) {
      trendSummary = '📊 <span style="color:#00d4ff;font-weight:600">近20日换手充分</span>：放量上涨较多，多空分歧较大但多方占优，关注后续能否持续。';
    } else if (stateCounts.watch >= 8) {
      trendSummary = '📉 <span style="color:#ffc107;font-weight:600">近20日观望情绪浓</span>：缩量下跌为主，市场参与度低，等待方向选择。';
    } else {
      trendSummary = '⚖️ <span style="color:#94a3b8;font-weight:600">近20日筹码状态混合</span>：集中与分散交替，多空博弈中，建议等待明确方向。';
    }

    // 附加量比信息
    const volRatioText = volRatio > 1.5 ? '近5日量能较20日均量放大' + ((volRatio - 1) * 100).toFixed(0) + '%' : volRatio < 0.7 ? '近5日量能较20日均量萎缩' + ((1 - volRatio) * 100).toFixed(0) + '%' : '近5日量能与20日均量基本持平';
    trendSummary += `<br>📊 ${volRatioText}；近5日累计涨跌 <span style="color:${last5Change >= 0 ? '#00e676' : '#ff5252'}">${last5Change >= 0 ? '+' : ''}${last5Change.toFixed(2)}%</span>`;

    summaryDom.innerHTML = trendSummary;
  },

  /** v4.4 P16: 渲染科技成长因子诊断卡片（仅科技股显示） */
  _renderTechGrowthCard(quote, klines, capitalFlow, financials) {
    const card = document.getElementById('techGrowthCard');
    if (!card) return;
    const industry = quote.industry || '';
    const name = quote.name || '';
    const techKeywords = ['半导体', '芯片', '电子', '软件', '计算机', '通信', 'AI', '人工智能', '算力', '信创', '新能源', '光伏', '锂电', '军工', '医药', '生物', '创新药', '机器人', '高端制造', '航空航天', '信息技术', '互联网', '数字经济', '集成电路', '元器件', '消费电子'];
    let isTech = false;
    let techTag = '';
    for (let i = 0; i < techKeywords.length; i++) {
      if (industry.indexOf(techKeywords[i]) >= 0) { isTech = true; techTag = techKeywords[i]; break; }
    }
    if (!isTech) {
      for (let j = 0; j < techKeywords.length; j++) {
        if (name.indexOf(techKeywords[j]) >= 0) { isTech = true; techTag = techKeywords[j]; break; }
      }
    }
    if (!isTech) return;
    this.showSection('techGrowthCard', true);
    const container = document.getElementById('techGrowthContent');
    if (!container || !klines || klines.length < 20) return;
    const n = klines.length;
    const last = klines[n - 1].close;
    const closes = klines.map(k => k.close);
    const vols = klines.map(k => k.volume);
    // 1) 拥挤度
    let crowd20 = 0;
    let crowdLevel = '';
    let crowdColor = '';
    const circMktCap = quote.circulatingMarketCap || (quote.totalMarketCap ? quote.totalMarketCap * 0.7 : 0);
    if (circMktCap > 0) {
      let amt20 = 0;
      for (let ci = n - 20; ci < n; ci++) { amt20 += klines[ci].volume * klines[ci].close; }
      crowd20 = amt20 / circMktCap;
    } else {
      const vol20 = vols.slice(-20).reduce((a, b) => a + b, 0);
      const todayAmt = vols[n - 1] * last;
      const turnover = quote.turnover || quote.turnoverRate || 0;
      const circShares = turnover > 0 ? todayAmt / (last * turnover / 100) : 0;
      if (circShares > 0) crowd20 = vol20 / circShares;
    }
    if (crowd20 < 0.3) { crowdLevel = '低'; crowdColor = '#00c853'; }
    else if (crowd20 < 0.8) { crowdLevel = '中'; crowdColor = '#ffc107'; }
    else if (crowd20 < 1.8) { crowdLevel = '高'; crowdColor = '#ff9800'; }
    else { crowdLevel = '严重'; crowdColor = '#ff5252'; }

    // 2) 量能：5日量比
    let amtRatio = 1;
    let amtStatus = '';
    let amtColor = '';
    if (n >= 6) {
      const todayAmt = vols[n - 1] * last;
      let sumAmt5 = 0;
      for (let ai = n - 6; ai < n - 1; ai++) { sumAmt5 += vols[ai] * closes[ai]; }
      const avgAmt5 = sumAmt5 / 5;
      if (avgAmt5 > 0) amtRatio = todayAmt / avgAmt5;
    }
    if (amtRatio >= 1.2) { amtStatus = '放量'; amtColor = 'var(--accent-red)'; }
    else if (amtRatio < 0.8) { amtStatus = '缩量'; amtColor = 'var(--accent-green)'; }
    else { amtStatus = '均衡'; amtColor = 'var(--text-secondary)'; }

    // 3) 20日生命线
    const ma20Arr = Utils.calcMASeries(closes, 20);
    const ma20 = ma20Arr[n - 1];
    let ma20Status = '';
    let ma20Color = '';
    let bias20 = 0;
    if (ma20 > 0) {
      bias20 = (last - ma20) / ma20 * 100;
      if (last > ma20) { ma20Status = '站上'; ma20Color = 'var(--accent-red)'; }
      else { ma20Status = '跌破'; ma20Color = 'var(--accent-green)'; }
    }

    // 4) 科技属性标签
    let attrLabel = '科技属性';
    // 用毛利率近似研发壁垒
    if (financials && financials.grossMargin > 30) attrLabel = '高研发壁垒';
    else if (quote.grossProfitMargin > 30) attrLabel = '高研发壁垒';

    // 5) 一句话结论
    let conclusion = '';
    let conclusionCls = '';
    const posSignals = [];
    const negSignals = [];
    if (crowd20 > 0 && crowd20 < 0.8) posSignals.push('低拥挤度');
    if (crowd20 >= 1.2) negSignals.push('拥挤度偏高');
    if (amtRatio >= 1.2 && klines[n - 1].close >= klines[n - 1].open) posSignals.push('放量突破');
    if (amtRatio < 0.8 && klines[n - 1].close >= klines[n - 1].open) negSignals.push('缩量上涨');
    if (ma20Status === '站上') posSignals.push('站稳生命线');
    if (ma20Status === '跌破') negSignals.push('跌破生命线');
    if (posSignals.length >= 3) {
      conclusion = posSignals.join('+') + '，科技成长属性明确，右侧信号强';
      conclusionCls = 'tech-conclusion-strong';
    } else if (posSignals.length >= 2) {
      conclusion = posSignals.join('+') + '，科技成长属性较好，可逢低关注';
      conclusionCls = 'tech-conclusion-good';
    } else if (negSignals.length >= 2) {
      conclusion = negSignals.join('+') + '，短期风险偏多，需等待企稳信号';
      conclusionCls = 'tech-conclusion-weak';
    } else {
      conclusion = '科技成长属性明确，但技术信号中性，建议观望等待右侧确认';
      conclusionCls = 'tech-conclusion-neutral';
    }

    const crowdDisplay = crowd20 > 0 ? crowd20.toFixed(2) : '未获取';
    const amtDisplay = amtRatio.toFixed(2);
    const biasDisplay = ma20 > 0 ? bias20.toFixed(2) + '%' : '--';

    container.innerHTML = `
      <div class="tech-grid">
        <div class="tech-item">
          <div class="tech-item-label">🧪 拥挤度</div>
          <div class="tech-item-val" style="color:${crowdColor}">${crowdDisplay} <span class="tech-item-sub">（${crowdLevel}）</span></div>
        </div>
        <div class="tech-item">
          <div class="tech-item-label">📊 量能</div>
          <div class="tech-item-val" style="color:${amtColor}">量比 ${amtDisplay}倍 <span class="tech-item-sub">（${amtStatus}）</span></div>
        </div>
        <div class="tech-item">
          <div class="tech-item-label">💡 20日生命线</div>
          <div class="tech-item-val" style="color:${ma20Color}">${ma20Status} <span class="tech-item-sub">（乖离率 ${biasDisplay}）</span></div>
        </div>
        <div class="tech-item">
          <div class="tech-item-label">🏷️ 科技成长属性</div>
          <div class="tech-item-val"><span class="tech-tag">${techTag}</span> <span class="tech-tag tech-tag-attr">${attrLabel}</span></div>
        </div>
      </div>
      <div class="tech-conclusion ${conclusionCls}">
        <span class="tech-conclusion-icon">💡</span>
        <span class="tech-conclusion-text">${conclusion}</span>
      </div>
      <div class="tech-disclaimer">
        ⚠️ 科技股波动较大，受估值、政策、产业周期、研发失败等影响；拥挤度与量能信号仅为短线技术面参考，不构成投资建议。
      </div>
    `;
  },

  /** v4.4 P17: 渲染巴菲特价值评分卡片 */
  _renderBuffettValueCard(quote, financials) {
    const card = document.getElementById('buffettValueCard');
    if (!card) return;
    // 无财务数据（港股/美股/北交所）不显示
    if (!financials || financials.roe === null || financials.roe === undefined) {
      card.style.display = 'none';
      return;
    }
    const result = ValueInvestor.calcBuffettScore(quote, financials);
    const dims = result.dims;

    // 显示卡片
    this.showSection('buffettValueCard', true);

    // 总分和等级
    const scoreEl = document.getElementById('bvScoreBig');
    const levelEl = document.getElementById('bvLevelBadge');
    if (scoreEl) {
      scoreEl.textContent = result.totalScore;
      scoreEl.style.background = this._getLevelGradient(result.level);
      scoreEl.style.webkitBackgroundClip = 'text';
      scoreEl.style.webkitTextFillColor = 'transparent';
    }
    if (levelEl) {
      levelEl.textContent = result.levelText;
      const colors = {
        excellent: { bg: 'rgba(255,215,0,0.1)', color: '#ffd700', border: 'rgba(255,215,0,0.3)' },
        great: { bg: 'rgba(0,230,118,0.1)', color: '#00e676', border: 'rgba(0,230,118,0.3)' },
        good: { bg: 'rgba(0,212,255,0.1)', color: '#00d4ff', border: 'rgba(0,212,255,0.3)' },
        average: { bg: 'rgba(255,152,0,0.1)', color: '#ff9800', border: 'rgba(255,152,0,0.3)' },
        avoid: { bg: 'rgba(255,82,82,0.1)', color: '#ff5252', border: 'rgba(255,82,82,0.3)' }
      };
      const c = colors[result.level] || colors.good;
      levelEl.style.background = c.bg;
      levelEl.style.color = c.color;
      levelEl.style.border = '1px solid ' + c.border;
    }

    // 总结
    const sumEl = document.getElementById('bvSummary');
    if (sumEl) sumEl.textContent = result.summary;

    // 六维进度条
    const dimsEl = document.getElementById('bvDims');
    if (dimsEl) {
      const dimNames = ValueInvestor.DIM_NAMES;
      const dimWeights = ValueInvestor.DIM_WEIGHTS;
      let html = '';
      const dimKeys = ['roe', 'margin', 'growth', 'safety', 'cashflow', 'valuation'];
      dimKeys.forEach(key => {
        const score = dims[key] || 0;
        const max = dimWeights[key];
        const pct = Math.max(0, Math.min(100, (score / max) * 100));
        html += '<div class="bv-dim-row">';
        html += '<div class="bv-dim-name">' + dimNames[key] + '</div>';
        html += '<div class="bv-dim-bar"><div class="bv-dim-fill" style="width:' + pct + '%;background:' + this._getDimBarColor(score, max) + '"></div></div>';
        html += '<div class="bv-dim-score">' + score + '/' + max + '</div>';
        html += '</div>';
      });
      dimsEl.innerHTML = html;
    }

    // 关键财务指标
    const gridEl = document.getElementById('bvFinGrid');
    if (gridEl) {
      const items = [
        { label: 'ROE', val: this._fmtPct(financials.roe) },
        { label: '毛利率', val: this._fmtPct(financials.grossMargin) },
        { label: '净利率', val: this._fmtPct(financials.netMargin) },
        { label: '营收增长', val: this._fmtPct(financials.revGrowth) },
        { label: '利润增长', val: this._fmtPct(financials.profitGrowth) },
        { label: '负债率', val: this._fmtPct(financials.debtRatio) },
        { label: '现金流/营收', val: this._fmtPct(financials.cashToRevenue) },
        { label: 'PE', val: quote.pe && quote.pe > 0 ? quote.pe.toFixed(1) : (quote.pe < 0 ? '亏损' : '--') },
        { label: 'PB', val: quote.pb && quote.pb > 0 ? quote.pb.toFixed(2) : '--' }
      ];
      let html = '';
      items.forEach(it => {
        html += '<div class="bv-fin-item"><div class="bv-fin-label">' + it.label + '</div><div class="bv-fin-val">' + it.val + '</div></div>';
      });
      gridEl.innerHTML = html;
    }

    // 风险提示
    const riskEl = document.getElementById('bvRiskTip');
    if (riskEl) {
      const tips = ValueInvestor.getRiskTips(dims, financials);
      if (tips.length > 0 && result.totalScore < 55) {
        riskEl.style.display = '';
        riskEl.innerHTML = '⚠️ <b>风险提示：</b>' + tips.join('；') + '。价值投资需谨慎，以上仅供长线参考。';
      } else {
        riskEl.style.display = 'none';
      }
    }
  },

  _getLevelGradient(level) {
    const map = {
      excellent: 'linear-gradient(135deg, #ffd700, #ff9800)',
      great: 'linear-gradient(135deg, #00e676, #00c853)',
      good: 'linear-gradient(135deg, #00d4ff, #2196f3)',
      average: 'linear-gradient(135deg, #ff9800, #ff5722)',
      avoid: 'linear-gradient(135deg, #ff5252, #d32f2f)'
    };
    return map[level] || map.good;
  },

  _getDimBarColor(score, max) {
    const ratio = score / max;
    if (ratio >= 0.8) return 'linear-gradient(90deg, #00e676, #00c853)';
    if (ratio >= 0.6) return 'linear-gradient(90deg, #00d4ff, #2196f3)';
    if (ratio >= 0.4) return 'linear-gradient(90deg, #ffc107, #ff9800)';
    if (ratio >= 0) return 'linear-gradient(90deg, #ff9800, #ff5252)';
    return 'linear-gradient(90deg, #ff5252, #d32f2f)';
  },

  _fmtPct(v) {
    if (v === null || v === undefined || isNaN(v)) return '--';
    return v.toFixed(1) + '%';
  },

  /** v4.4 P21: 渲染风险雷达卡片（分析页，巴菲特卡片下方） */
  _renderRiskRadarCard(quote, klines, capitalFlow, financials) {
    const card = document.getElementById('riskRadarCard');
    if (!card) return;

    // 获取板块资金流向
    let sectorFlow = null;
    try { sectorFlow = RiskRadar.getSectorFlowForStock(quote); } catch(e) {}

    // v4.4 P27: calcRiskScore 加 try-catch 防护，避免冒泡导致整个分析页崩溃
    let result;
    try {
      result = RiskRadar.calcRiskScore(quote, klines, capitalFlow, financials, { sectorFlow });
    } catch(e) {
      console.error('[风险雷达] calcRiskScore异常:', e && e.message);
      return; // 静默跳过该模块，不影响其他模块
    }
    this.showSection('riskRadarCard', true);

    const lvl = result.levelInfo;

    // 综合评分
    const scoreEl = document.getElementById('rrScoreBig');
    if (scoreEl) {
      scoreEl.textContent = result.totalScore;
      scoreEl.style.color = lvl.color;
    }
    const levelEl = document.getElementById('rrLevelBadge');
    if (levelEl) {
      levelEl.textContent = lvl.icon + ' ' + lvl.label;
      levelEl.style.background = lvl.bg;
      levelEl.style.color = lvl.color;
      levelEl.style.border = '1px solid ' + lvl.color + '40';
    }
    const sumEl = document.getElementById('rrSummary');
    if (sumEl) sumEl.textContent = result.summary;

    // 四维雷达图（Canvas）
    this._drawRadarChart('rrCanvas', result.dims);

    // 四维进度条
    const dimsEl = document.getElementById('rrDims');
    if (dimsEl) {
      let html = '';
      const dimKeys = ['financial', 'capital', 'price', 'compliance'];
      dimKeys.forEach(key => {
        const sc = result.dims[key] || 0;
        const pct = Math.round(sc / 25 * 100);
        const color = pct >= 80 ? '#00e676' : pct >= 60 ? '#00d4ff' : pct >= 40 ? '#ff9800' : '#ff5252';
        html += '<div class="rr-dim-row">';
        html += '<div class="rr-dim-name">' + RiskRadar.DIM_NAMES[key] + '</div>';
        html += '<div class="rr-dim-bar"><div class="rr-dim-fill" style="width:' + pct + '%;background:' + color + '"></div></div>';
        html += '<div class="rr-dim-score" style="color:' + color + '">' + sc + '/25</div>';
        html += '</div>';
      });
      dimsEl.innerHTML = html;
    }

    // TOP3关键风险点
    const risksEl = document.getElementById('rrTopRisks');
    if (risksEl) {
      if (result.topRisks.length > 0) {
        let html = '<div class="rr-risks-title">⚠️ 关键风险点</div>';
        result.topRisks.forEach(r => {
          const rColor = r.riskLevel === 'critical' ? '#ff5252' : r.riskLevel === 'high' ? '#ff9800' : r.riskLevel === 'medium' ? '#ffc107' : '#00e676';
          const rIcon = r.riskLevel === 'critical' ? '🔴' : r.riskLevel === 'high' ? '🟠' : r.riskLevel === 'medium' ? '🟡' : '🟢';
          html += '<div class="rr-risk-item">';
          html += '<span class="rr-risk-icon">' + rIcon + '</span>';
          html += '<span class="rr-risk-name">' + r.name + '</span>';
          html += '<span class="rr-risk-val" style="color:' + rColor + '">' + r.value + '</span>';
          if (r.desc) html += '<div class="rr-risk-desc">' + r.desc + '</div>';
          html += '</div>';
        });
        risksEl.innerHTML = html;
        risksEl.style.display = '';
      } else {
        risksEl.style.display = 'none';
      }
    }

    // 行业提示
    const policyEl = document.getElementById('rrPolicyTip');
    if (policyEl) {
      const tips = [];
      if (sectorFlow !== null) {
        if (sectorFlow < -2e8) tips.push('所属板块资金大幅流出，行业承压明显');
        else if (sectorFlow < 0) tips.push('所属板块资金小幅流出，关注板块轮动');
        else tips.push('所属板块资金净流入，行业景气度尚可');
      }
      if (result.dimDetails && result.dimDetails.compliance && result.dimDetails.compliance.isST) {
        tips.push('⛔ ST股票存在退市风险，请高度警惕');
      }
      if (tips.length > 0) {
        policyEl.innerHTML = '📋 <b>行业提示：</b>' + tips.join('；');
        policyEl.style.display = '';
      } else {
        policyEl.style.display = 'none';
      }
    }
  },

  /** 绘制四维雷达图（Canvas 2D，不依赖第三方库） */
  _drawRadarChart(canvasId, dims) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 200;
    const h = canvas.clientHeight || 200;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2, cy = h / 2;
    const r = Math.min(cx, cy) - 20;
    const dimKeys = ['financial', 'capital', 'price', 'compliance'];
    const labels = ['💰', '🔄', '📈', '🛡️'];
    const dimLabels = ['财务', '资金', '价格', '合规'];
    const values = dimKeys.map(k => Math.max(0, Math.min(25, dims[k] || 0)) / 25);
    const n = 4;
    const angleStep = (Math.PI * 2) / n;
    const startAngle = -Math.PI / 2; // 从顶部开始

    // 画网格（3层同心四边形）
    [0.33, 0.66, 1.0].forEach(scale => {
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const angle = startAngle + i * angleStep;
        const x = cx + r * scale * Math.cos(angle);
        const y = cy + r * scale * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // 画轴线
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.stroke();
    }

    // 画数据区域
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const idx = i % n;
      const angle = startAngle + idx * angleStep;
      const x = cx + r * values[idx] * Math.cos(angle);
      const y = cy + r * values[idx] * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(0,212,255,0.15)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,212,255,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 画数据点
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      const x = cx + r * values[i] * Math.cos(angle);
      const y = cy + r * values[i] * Math.sin(angle);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = values[i] >= 0.6 ? '#00e676' : values[i] >= 0.4 ? '#ff9800' : '#ff5252';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 画标签
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '12px sans-serif';
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      const lx = cx + (r + 16) * Math.cos(angle);
      const ly = cy + (r + 16) * Math.sin(angle);
      ctx.fillStyle = '#8a8e9b';
      ctx.fillText(labels[i] + dimLabels[i], lx, ly);
    }
  },

  /** v4.4 P15: 渲染板块热度详情（分析页） */
  async _renderSectorHeatDetail(quote, code) {
    const card = document.getElementById('sectorHeatCard');
    const container = document.getElementById('sectorHeatDetail');
    if (!card || !container) return;

    try {
      // 获取行业板块排行
      const allSectors = await DataAPI.fetchSectorRank(50).catch(() => []);
      if (allSectors.length === 0) {
        // 降级：从快照热门行业匹配
        const snaps = NextDayPrediction._loadSnapshots();
        if (snaps.length > 0 && snaps[0].hotIndustries) {
          const matched = snaps[0].hotIndustries.find(h => quote.industry && h.name === quote.industry);
          if (matched) {
            this._renderSectorHeatFromSnapshot(matched, quote, snaps[0].hotIndustries.length);
            return;
          }
        }
        card.style.display = 'none';
        return;
      }

      // 找到该股票所属行业板块
      const industry = quote.industry || '';
      let sector = null;
      let rank = -1;
      for (let i = 0; i < allSectors.length; i++) {
        // 模糊匹配：板块名包含行业名或行业名包含板块名
        if (industry && (allSectors[i].name.indexOf(industry) >= 0 || industry.indexOf(allSectors[i].name) >= 0)) {
          sector = allSectors[i];
          rank = i + 1;
          break;
        }
      }

      if (!sector) {
        card.style.display = 'none';
        return;
      }

      // 获取昨日快照用于持续性判断
      const snaps = NextDayPrediction._loadSnapshots();
      const prevSnap = snaps[1] || snaps[0] || null;
      let prev = null;
      if (prevSnap && prevSnap.hotIndustries) {
        prev = prevSnap.hotIndustries.find(h => h.name === sector.name || sector.name.indexOf(h.name) >= 0) || null;
      }

      // 计算三维热度分
      const heat = DataAPI.calcSectorHeatScore(sector, { prevSector: prev });
      const totalSectors = allSectors.length;

      // 渲染
      this.showSection('sectorHeatCard', true);
      const heatScore = heat.totalScore;
      let heatLabel = '冷';
      let heatColor = '#6bcb77';
      if (heatScore >= 70) { heatLabel = '火热'; heatColor = '#ff4757'; }
      else if (heatScore >= 50) { heatLabel = '偏热'; heatColor = '#ffa502'; }
      else if (heatScore >= 30) { heatLabel = '温和'; heatColor = '#ffd93d'; }

      const upRatio = (sector.upCount + sector.downCount) > 0 ? (sector.upCount / (sector.upCount + sector.downCount) * 100).toFixed(0) : '--';
      const consecDays = heat.details.consecutiveDays || 1;
      const persistentTag = consecDays >= 3 ? '<span class="shd-tag hot">连续' + consecDays + '日在榜</span>'
        : consecDays >= 2 ? '<span class="shd-tag warm">连续' + consecDays + '日在榜</span>'
        : '<span class="shd-tag new">新上榜</span>';

      container.innerHTML = `
        <div class="shd-top">
          <div class="shd-sector-name">${sector.name}
            ${persistentTag}
          </div>
          <div class="shd-rank">板块排名 <span class="shd-rank-num">${rank}</span> / ${totalSectors}</div>
        </div>
        <div class="shd-heat-ring">
          <div class="shd-ring-score" style="color:${heatColor}">${heatScore}</div>
          <div class="shd-ring-label">三维热度总分</div>
          <div class="shd-ring-sub" style="color:${heatColor}">${heatLabel}</div>
        </div>
        <div class="shd-dim-grid">
          <div class="shd-dim-item">
            <div class="shd-dim-header">
              <span class="shd-dim-icon">💰</span>
              <span class="shd-dim-name">资金维度</span>
              <span class="shd-dim-val">${heat.fundScore}/40</span>
            </div>
            <div class="shd-dim-bar"><div class="shd-dim-fill fund" style="width:${heat.fundScore / 40 * 100}%"></div></div>
            <div class="shd-dim-sub">主力净流入 · 上涨家数占比 · 换手率</div>
          </div>
          <div class="shd-dim-item">
            <div class="shd-dim-header">
              <span class="shd-dim-icon">🔥</span>
              <span class="shd-dim-name">情绪维度</span>
              <span class="shd-dim-val">${heat.sentimentScore}/30</span>
            </div>
            <div class="shd-dim-bar"><div class="shd-dim-fill sentiment" style="width:${heat.sentimentScore / 30 * 100}%"></div></div>
            <div class="shd-dim-sub">板块涨幅 · 涨停股数估算 · 龙头强度</div>
          </div>
          <div class="shd-dim-item">
            <div class="shd-dim-header">
              <span class="shd-dim-icon">📈</span>
              <span class="shd-dim-name">趋势维度</span>
              <span class="shd-dim-val">${heat.trendScore}/30</span>
            </div>
            <div class="shd-dim-bar"><div class="shd-dim-fill trend" style="width:${heat.trendScore / 30 * 100}%"></div></div>
            <div class="shd-dim-sub">连续上榜 · 涨幅加速度 · 量能放大</div>
          </div>
        </div>
        <div class="shd-stats">
          <div class="shd-stat-item">
            <span class="shd-stat-label">板块涨幅</span>
            <span class="shd-stat-val" style="color:${sector.changePct >= 0 ? 'var(--color-up)' : 'var(--color-down)'}">${sector.changePct >= 0 ? '+' : ''}${sector.changePct.toFixed(2)}%</span>
          </div>
          <div class="shd-stat-item">
            <span class="shd-stat-label">主力净流入</span>
            <span class="shd-stat-val" style="color:${sector.mainFlow >= 0 ? 'var(--color-up)' : 'var(--color-down)'}">${Utils.formatAmount(sector.mainFlow)}</span>
          </div>
          <div class="shd-stat-item">
            <span class="shd-stat-label">上涨/下跌</span>
            <span class="shd-stat-val"><span style="color:var(--color-up)">${sector.upCount}只</span> / <span style="color:var(--color-down)">${sector.downCount}只</span></span>
          </div>
          <div class="shd-stat-item">
            <span class="shd-stat-label">上涨占比</span>
            <span class="shd-stat-val">${upRatio}%</span>
          </div>
          <div class="shd-stat-item">
            <span class="shd-stat-label">换手率</span>
            <span class="shd-stat-val">${(sector.turnoverPct || 0).toFixed(2)}%</span>
          </div>
        </div>
        <div class="shd-tip">💡 热度分越高，说明板块资金、情绪、趋势三者共振越强，板块内个股次日延续上涨概率相对更高。</div>
      `;
    } catch (e) {
      console.warn('[板块热度详情] 渲染失败:', e);
      card.style.display = 'none';
    }
  },

  _renderSectorHeatFromSnapshot(matched, quote, totalCount) {
    // 降级：用快照数据渲染简化版
    const card = document.getElementById('sectorHeatCard');
    const container = document.getElementById('sectorHeatDetail');
    if (!card || !container || !matched) { card.style.display = 'none'; return; }
    this.showSection('sectorHeatCard', true);
    const heatScore = matched.heatScore || 0;
    const fund = matched.fundScore || 0;
    const sent = matched.sentimentScore || 0;
    const trend = matched.trendScore || 0;
    const upRatio = (matched.upCount + matched.downCount) > 0
      ? (matched.upCount / (matched.upCount + matched.downCount) * 100).toFixed(0) : '--';
    container.innerHTML = `
      <div class="shd-top">
        <div class="shd-sector-name">${matched.name}<span class="shd-tag warm">快照数据</span></div>
        <div class="shd-rank">热门榜第 ${heatScore > 0 ? 'N' : '--'} 名</div>
      </div>
      <div class="shd-heat-ring">
        <div class="shd-ring-score">${heatScore}</div>
        <div class="shd-ring-label">三维热度总分</div>
      </div>
      <div class="shd-dim-grid">
        <div class="shd-dim-item">
          <div class="shd-dim-header"><span class="shd-dim-icon">💰</span><span class="shd-dim-name">资金维度</span><span class="shd-dim-val">${fund}/40</span></div>
          <div class="shd-dim-bar"><div class="shd-dim-fill fund" style="width:${fund / 40 * 100}%"></div></div>
        </div>
        <div class="shd-dim-item">
          <div class="shd-dim-header"><span class="shd-dim-icon">🔥</span><span class="shd-dim-name">情绪维度</span><span class="shd-dim-val">${sent}/30</span></div>
          <div class="shd-dim-bar"><div class="shd-dim-fill sentiment" style="width:${sent / 30 * 100}%"></div></div>
        </div>
        <div class="shd-dim-item">
          <div class="shd-dim-header"><span class="shd-dim-icon">📈</span><span class="shd-dim-name">趋势维度</span><span class="shd-dim-val">${trend}/30</span></div>
          <div class="shd-dim-bar"><div class="shd-dim-fill trend" style="width:${trend / 30 * 100}%"></div></div>
        </div>
      </div>
      <div class="shd-stats">
        <div class="shd-stat-item"><span class="shd-stat-label">平均涨幅</span><span class="shd-stat-val" style="color:var(--color-up)">+${(matched.avgChg || 0).toFixed(2)}%</span></div>
        <div class="shd-stat-item"><span class="shd-stat-label">上涨/下跌</span><span class="shd-stat-val"><span style="color:var(--color-up)">${matched.upCount || 0}只</span> / <span style="color:var(--color-down)">${matched.downCount || 0}只</span></span></div>
        <div class="shd-stat-item"><span class="shd-stat-label">上涨占比</span><span class="shd-stat-val">${upRatio}%</span></div>
      </div>
    `;
  },

  /** v4.4 P12: 股东类型标签 */
  _classifyShareholder(name) {
    if (!name) return '';
    // 国家队
    if (/汇金|中央结算|证金|社保基金|国资委|国有资本|财政/.test(name)) return '<span class="sh-tag sh-tag-state">国家队</span>';
    // 外资
    if (/香港中央结算|QFII|陆股通|沪股通|深股通|外资/.test(name)) return '<span class="sh-tag sh-tag-foreign">外资</span>';
    // 基金
    if (/基金|ETF|证券投资基金|投资混合|投资股票/.test(name)) return '<span class="sh-tag sh-tag-fund">基金</span>';
    // 保险
    if (/保险|人寿|平安.*集团|太平洋.*保险|泰康|新华.*保险/.test(name)) return '<span class="sh-tag sh-tag-insurance">险资</span>';
    // 券商/私募
    if (/证券.*公司|资产管理|私募|投资合伙|投资中心|信托/.test(name)) return '<span class="sh-tag sh-tag-private">机构</span>';
    // 一般机构
    if (/银行|集团|控股|实业|投资/.test(name)) return '<span class="sh-tag sh-tag-org">法人</span>';
    return '';
  },

  /** v4.4 P12: 格式化股东变动 */
  _formatHolderChange(change, newState) {
    if (!change && !newState) return { text: '--', cls: 'sh-change-neutral' };
    if (typeof change === 'string') {
      if (change === '不变') return { text: '不变', cls: 'sh-change-neutral' };
      if (change === '新进') return { text: '🆕 新进', cls: 'sh-change-up' };
      return { text: change, cls: 'sh-change-neutral' };
    }
    if (change > 0) return { text: '↑ 增持', cls: 'sh-change-up' };
    if (change < 0) return { text: '↓ 减持', cls: 'sh-change-down' };
    return { text: '不变', cls: 'sh-change-neutral' };
  },

  /** v4.4 P12: 大数字格式化 */
  _formatBigNum(n) {
    if (n >= 100000000) return (n / 100000000).toFixed(2) + '亿';
    if (n >= 10000) return (n / 10000).toFixed(0) + '万';
    return n.toLocaleString();
  },

  /** v4.4 P12: HTML转义 */
  _escHtml(s) {
    return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  },

  /** v4.4 P12: 生成股东结构综合分析结论 */
  _renderShareholderAnalysis(holderNumData, topHolders) {
    const points = [];

    // 1. 筹码集中度分析
    if (holderNumData && holderNumData.length >= 2) {
      const latest = holderNumData[0];
      const prev = holderNumData[1];
      const ratio = latest.changeRatio;
      if (ratio < -10) {
        points.push({ cls: 'bullish', text: `<b>筹码显著集中：</b>最近一期股东户数环比下降${Math.abs(ratio).toFixed(1)}%，降幅较大，表明筹码加速向少数投资者集中，主力资金介入迹象明显，通常对股价形成正向支撑。` });
      } else if (ratio < 0) {
        points.push({ cls: 'bullish', text: `<b>筹码趋于集中：</b>股东户数环比下降${Math.abs(ratio).toFixed(1)}%，筹码集中度有所提升，有利于股价稳定上行。` });
      } else if (ratio > 10) {
        points.push({ cls: 'bearish', text: `<b>筹码明显分散：</b>股东户数环比增加${ratio.toFixed(1)}%，增幅显著，可能意味着主力资金派发或散户大量涌入，对股价构成下行压力。` });
      } else if (ratio > 0) {
        points.push({ cls: 'bearish', text: `<b>筹码有所分散：</b>股东户数环比增加${ratio.toFixed(1)}%，持股趋于分散，需关注后续变化。` });
      } else {
        points.push({ cls: 'neutral', text: `<b>筹码结构稳定：</b>股东户数基本持平，持股格局未发生明显变化。` });
      }

      // 多期趋势
      if (holderNumData.length >= 3) {
        const recent3 = holderNumData.slice(0, 3);
        const allDecrease = recent3.every(p => p.change < 0);
        const allIncrease = recent3.every(p => p.change > 0);
        if (allDecrease) {
          points.push({ cls: 'bullish', text: `<b>连续集中趋势：</b>近3期股东户数持续下降，筹码集中度稳步提升，中长期偏多信号。` });
        } else if (allIncrease) {
          points.push({ cls: 'bearish', text: `<b>持续分散趋势：</b>近3期股东户数持续增加，筹码不断分散，中长期偏空信号。` });
        }
      }
    }

    // 2. 机构动向
    if (topHolders && topHolders.length > 0) {
      const orgIncreases = [];
      const orgDecreases = [];
      const newEntrants = [];
      const exits = [];

      topHolders.forEach(h => {
        const tag = this._classifyShareholder(h.name);
        if (!tag) return;
        const isIncrease = (typeof h.change === 'number' && h.change > 0) || h.newState === '增持';
        const isDecrease = (typeof h.change === 'number' && h.change < 0) || h.newState === '减持';
        const isNew = h.change === '新进' || h.newState === '新进';

        if (isNew) newEntrants.push(h.name.substring(0, 12));
        else if (isIncrease) orgIncreases.push(h.name.substring(0, 12));
        else if (isDecrease) orgDecreases.push(h.name.substring(0, 12));
      });

      if (newEntrants.length > 0) {
        points.push({ cls: 'bullish', text: `<b>机构新进：</b>${newEntrants.join('、')}等新进十大股东，机构认可度提升。` });
      }
      if (orgIncreases.length > 0) {
        points.push({ cls: 'bullish', text: `<b>机构增持：</b>${orgIncreases.join('、')}等增持，显示机构看好。` });
      }
      if (orgDecreases.length > 0) {
        points.push({ cls: 'bearish', text: `<b>机构减持：</b>${orgDecreases.join('、')}等减持，需关注减仓原因。` });
      }
      if (newEntrants.length === 0 && orgIncreases.length === 0 && orgDecreases.length === 0) {
        points.push({ cls: 'neutral', text: `<b>机构持仓稳定：</b>十大股东中机构持仓变动不大，市场情绪平稳。` });
      }
    }

    // 3. 综合判断
    let overallScore = 0;
    if (holderNumData && holderNumData.length > 0) {
      const ratio = holderNumData[0].changeRatio;
      if (ratio < -5) overallScore += 2;
      else if (ratio < 0) overallScore += 1;
      else if (ratio > 5) overallScore -= 2;
      else if (ratio > 0) overallScore -= 1;
    }
    if (topHolders) {
      const orgChanges = topHolders.filter(h => this._classifyShareholder(h.name) !== '');
      const increases = orgChanges.filter(h => (typeof h.change === 'number' && h.change > 0) || h.newState === '增持' || h.newState === '新进').length;
      const decreases = orgChanges.filter(h => (typeof h.change === 'number' && h.change < 0) || h.newState === '减持').length;
      if (increases > decreases) overallScore += 1;
      else if (decreases > increases) overallScore -= 1;
    }

    let overallText = '';
    if (overallScore >= 3) overallText = '综合偏多 — 筹码集中+机构增持，对股价形成较强支撑';
    else if (overallScore >= 1) overallText = '偏多 — 股东结构改善，筹码向集中方向发展';
    else if (overallScore <= -3) overallText = '综合偏空 — 筹码分散+机构减持，股价承压明显';
    else if (overallScore <= -1) overallText = '偏空 — 筹码有所分散，需关注后续变化';
    else overallText = '中性 — 股东结构变化不大，需结合其他维度综合判断';

    points.push({ cls: overallScore > 0 ? 'bullish' : overallScore < 0 ? 'bearish' : 'neutral', text: `<b>综合判断：</b>${overallText}` });

    // 风险提示
    points.push({ cls: 'risk', text: '<b>⚠️ 风险提示：</b>股东数据按季度披露（一季报/中报/三季报/年报），存在1-3个月滞后性。股东人数变化仅为参考指标，不构成投资建议，需结合行情走势、资金流向、基本面等多维度综合判断。' });

    let html = '';
    points.forEach(p => {
      html += `<div class="sh-point ${p.cls}">${p.text}</div>`;
    });
    document.getElementById('shAnalysisContent').innerHTML = html;
  },

  /** v4.4 P36: 根据日期获取季度标签 */
  _getQuarterLabel(dateStr) {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      if (m <= 3) return y + '年一季报';
      if (m <= 6) return y + '年中报';
      if (m <= 9) return y + '年三季报';
      return y + '年年报';
    } catch (e) { return ''; }
  },

  /** v4.4 P36: 清除股东数据缓存并重新加载 */
  async _refreshShareholderData() {
    if (!this.currentStock) return;
    const code = this.currentStock.code;
    const btn = document.getElementById('shRefreshBtn');
    if (btn) { btn.style.opacity = '0.5'; btn.textContent = '🔄 刷新中...'; }
    // 清除股东缓存
    const keysToRemove = [];
    for (const key in DataAPI._cache) {
      if (key.startsWith('shNum_') || key.startsWith('shTop_')) keysToRemove.push(key);
    }
    keysToRemove.forEach(k => delete DataAPI._cache[k]);
    console.log('[股东] P36: 已清除' + keysToRemove.length + '条缓存，重新加载...');
    // 重新获取K线并重新渲染
    try {
      const klines = this._klineData;
      await this.renderShareholder(code, klines);
      Utils.toast('股东数据已刷新');
    } catch (e) {
      console.warn('[股东] 刷新失败:', e);
      Utils.toast('刷新失败，请稍后重试');
    }
    if (btn) { btn.style.opacity = '1'; btn.innerHTML = '🔄 刷新'; }
  },

  /** 添加自选股 */
  addToWatchlist() {
    const input = document.getElementById('watchlistSearchInput');
    const keyword = input.value.trim();
    if (!keyword) {
      Utils.toast('请输入股票代码或名称');
      return;
    }
    const code = Utils.normalizeCode(keyword);
    if (code) {
      Watchlist.add(code);
      input.value = '';
      document.getElementById('watchlistSearchResults').innerHTML = '';
      Watchlist.render();
      return;
    }
    const found = DataAPI.findCodeByName(keyword);
    if (found) {
      Watchlist.add(found);
      input.value = '';
      document.getElementById('watchlistSearchResults').innerHTML = '';
      Watchlist.render();
    } else {
      Search.doSearch(keyword, 'watchlistSearchResults', 'App.selectFromWatchlistSearch');
    }
  },

  /** 运行智能选股 */
  runScreener() {
    const strategy = document.getElementById('screenerStrategy').value;
    Screener.run(strategy);
  }
};

// ============================================================
// 13. Auth - 授权登录模块（v3.0 跨设备授权管理）
// ============================================================
const Auth = {
  STORAGE_KEY: 'zhigu_auth',
  SESSION_KEY: 'zhigu_session',
  RATE_LIMIT_KEY: 'zhigu_rl',
  SESSION_DURATION: 7 * 24 * 60 * 60 * 1000,   // 7天
  SHORT_SESSION: 24 * 60 * 60 * 1000,          // 24小时（未勾选记住）
  ACT_CODE_HASH: 'h1_ntr9g0_14',               // 授权码哈希（原始码由主人分发）
  ACT_CODE_VERSION: '20260917',                // 授权版本（换码时更新，旧激活自动失效）
  MAX_ATTEMPTS: 5,                              // 最大失败次数
  LOCK_DURATION: 15 * 60 * 1000,                // 锁定15分钟
  DEVICE_KEY: 'zhigu_device_id',                // 设备ID存储key
  MAX_DEVICES: 5,                               // 最大授权设备数
  MIGRATION_TTL: 24 * 60 * 60 * 1000,           // 迁移码有效期24小时

  /** 简单hash（用于密码/授权码存储，非安全加密） */
  _hash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return 'h1_' + Math.abs(hash).toString(36) + '_' + str.length;
  },

  /** 获取授权数据 */
  _getAuth() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        // v2.9安全迁移：无codeVersion或版本不匹配，一律视为未授权，需重新激活
        if (!parsed.codeVersion || parsed.codeVersion !== this.ACT_CODE_VERSION) {
          return null;
        }
        return parsed;
      }
    } catch(e) {}
    return null;
  },

  /** 保存授权数据 */
  _saveAuth(auth) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(auth));
  },

  // ===== 设备指纹系统 =====

  /** 生成UUID v4 */
  _generateUUID() {
    if (crypto && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    // 降级方案
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  },

  /** 获取或创建设备ID */
  _getDeviceId() {
    let deviceId = localStorage.getItem(this.DEVICE_KEY);
    if (!deviceId) {
      deviceId = this._generateUUID();
      localStorage.setItem(this.DEVICE_KEY, deviceId);
    }
    return deviceId;
  },

  /** 检测设备类型 */
  _getDeviceType() {
    const ua = navigator.userAgent;
    if (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)) return '平板';
    if (/Mobile|Android|iPhone|iPod|Windows Phone/i.test(ua)) return '手机';
    return '桌面';
  },

  /** 检测浏览器 */
  _getBrowser() {
    const ua = navigator.userAgent;
    if (/Edg\//i.test(ua)) return 'Edge';
    if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return 'Chrome';
    if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return 'Safari';
    if (/Firefox\//i.test(ua)) return 'Firefox';
    if (/Opera|OPR\//i.test(ua)) return 'Opera';
    return '未知浏览器';
  },

  /** 生成默认设备名 */
  _getDefaultDeviceName() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let suffix = '';
    for (let i = 0; i < 4; i++) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return '设备-' + suffix;
  },

  /** 获取当前设备完整信息 */
  _getCurrentDeviceInfo() {
    const deviceId = this._getDeviceId();
    const now = new Date().toISOString();
    // 从授权数据中获取设备名（如果有的话）
    const auth = this._getAuth();
    let deviceName = this._getDefaultDeviceName();
    let activatedAt = now;
    if (auth && auth.devices) {
      const existing = auth.devices.find(d => d.id === deviceId);
      if (existing) {
        deviceName = existing.name || deviceName;
        activatedAt = existing.activatedAt || now;
      }
    }
    return {
      id: deviceId,
      name: deviceName,
      type: this._getDeviceType(),
      browser: this._getBrowser(),
      activatedAt: activatedAt,
      lastActive: now
    };
  },

  /** 获取设备列表 */
  _getDevices() {
    const auth = this._getAuth();
    return (auth && auth.devices) ? auth.devices : [];
  },

  /** 保存设备列表 */
  _saveDevices(devices) {
    const auth = this._getAuth() || {};
    auth.devices = devices;
    auth.codeVersion = this.ACT_CODE_VERSION;
    this._saveAuth(auth);
  },

  /** 检查是否达到设备上限 */
  _isDeviceLimitReached() {
    const devices = this._getDevices();
    const deviceId = this._getDeviceId();
    // 如果当前设备已在列表中，不算新增
    const isCurrentInList = devices.some(d => d.id === deviceId);
    if (isCurrentInList) return false;
    return devices.length >= this.MAX_DEVICES;
  },

  /** 将当前设备加入列表（激活时调用） */
  _registerCurrentDevice() {
    const devices = this._getDevices();
    const deviceId = this._getDeviceId();
    const existing = devices.find(d => d.id === deviceId);
    if (existing) {
      // 已存在，更新最后活跃时间
      existing.lastActive = new Date().toISOString();
    } else {
      // 新设备，添加
      devices.push(this._getCurrentDeviceInfo());
    }
    this._saveDevices(devices);
    return !existing; // 返回是否为新设备
  },

  /** 撤销设备授权 */
  _revokeDevice(deviceId) {
    const devices = this._getDevices();
    const filtered = devices.filter(d => d.id !== deviceId);
    this._saveDevices(filtered);
    return filtered.length;
  },

  /** 重命名设备 */
  _renameDevice(deviceId, newName) {
    const devices = this._getDevices();
    const device = devices.find(d => d.id === deviceId);
    if (device) {
      device.name = newName.trim().substring(0, 20) || device.name;
      this._saveDevices(devices);
      return true;
    }
    return false;
  },

  // ===== AES 加密/解密（Web Crypto API） =====

  /** 将字符串转为 Uint8Array */
  _strToBytes(str) {
    return new TextEncoder().encode(str);
  },

  /** 将 Uint8Array 转为字符串 */
  _bytesToStr(bytes) {
    return new TextDecoder().decode(bytes);
  },

  /** 将 Uint8Array 转为 Base64 */
  _bytesToBase64(bytes) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  },

  /** 将 Base64 转为 Uint8Array */
  _base64ToBytes(base64) {
    const binary = atob(base64.replace(/\s+/g, ''));
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  },

  /** 从密码派生密钥（PBKDF2） */
  async _deriveKey(password, salt) {
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      this._strToBytes(password),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    return await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  },

  /** AES-GCM 加密 */
  async _encryptData(plaintext, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await this._deriveKey(password, salt);
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv },
      key,
      this._strToBytes(plaintext)
    );
    // 组合: salt(16) + iv(12) + ciphertext
    const result = new Uint8Array(16 + 12 + encrypted.byteLength);
    result.set(salt, 0);
    result.set(iv, 16);
    result.set(new Uint8Array(encrypted), 28);
    return this._bytesToBase64(result);
  },

  /** AES-GCM 解密 */
  async _decryptData(base64Data, password) {
    const data = this._base64ToBytes(base64Data);
    const salt = data.slice(0, 16);
    const iv = data.slice(16, 28);
    const ciphertext = data.slice(28);
    const key = await this._deriveKey(password, salt);
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv },
      key,
      ciphertext
    );
    return this._bytesToStr(decrypted);
  },

  // ===== 授权迁移 =====

  /** 生成迁移码（导出） */
  async generateMigrationCode(password) {
    const auth = this._getAuth();
    if (!auth || !auth.users || auth.users.length === 0) {
      throw new Error('当前设备无授权数据');
    }
    const deviceId = this._getDeviceId();
    const payload = {
      v: 1,                     // 迁移格式版本
      t: Date.now(),            // 生成时间戳
      d: deviceId,              // 源设备ID
      cv: auth.codeVersion,     // 授权版本
      u: auth.users,            // 用户列表
      ds: auth.devices || []    // 设备列表
    };
    const plaintext = JSON.stringify(payload);
    const encrypted = await this._encryptData(plaintext, password);
    // 加版本前缀便于校验
    return 'ZG' + encrypted;
  },

  /** 验证并导入迁移码 */
  async importMigrationCode(code, password) {
    const cleanCode = (code || '').trim().replace(/\s+/g, '');
    if (!cleanCode.startsWith('ZG') && !cleanCode.startsWith('ZG'.toLowerCase())) {
      // 兼容两种前缀
      if (!cleanCode.startsWith('zg')) {
        throw new Error('迁移码格式无效，请检查输入');
      }
    }
    // 去掉前缀
    const encryptedPart = cleanCode.substring(2);
    try {
      const decrypted = await this._decryptData(encryptedPart, password);
      const payload = JSON.parse(decrypted);
      
      // 校验有效期
      if (!payload.t || Date.now() - payload.t > this.MIGRATION_TTL) {
        throw new Error('迁移码已过期（有效期24小时）');
      }
      
      // 校验授权版本
      if (payload.cv !== this.ACT_CODE_VERSION) {
        throw new Error('授权版本不匹配，无法迁移');
      }
      
      // 校验数据完整性
      if (!payload.u || !Array.isArray(payload.u) || payload.u.length === 0) {
        throw new Error('迁移数据无效');
      }

      // 写入授权数据
      const currentDevice = this._getCurrentDeviceInfo();
      const newAuth = {
        codeVersion: payload.cv,
        users: payload.u,
        devices: payload.ds || []
      };

      // 将当前设备加入设备列表（如果不在列表中）
      const deviceId = currentDevice.id;
      const exists = newAuth.devices.some(d => d.id === deviceId);
      if (!exists) {
        // 检查设备数上限
        if (newAuth.devices.length >= this.MAX_DEVICES) {
          throw new Error('已达到最大授权设备数（' + this.MAX_DEVICES + '台），请在旧设备上撤销后再试');
        }
        newAuth.devices.push(currentDevice);
      } else {
        // 更新最后活跃时间
        const dev = newAuth.devices.find(d => d.id === deviceId);
        if (dev) dev.lastActive = currentDevice.lastActive;
      }

      this._saveAuth(newAuth);
      return {
        userCount: payload.u.length,
        deviceCount: newAuth.devices.length,
        sourceDevice: payload.d
      };
    } catch (e) {
      if (e.message && e.message.includes('迁移码') ) throw e;
      if (e.message && e.message.includes('授权') ) throw e;
      if (e.message && e.message.includes('设备数') ) throw e;
      // 解密失败通常是密码错误
      throw new Error('迁移码或密码错误，请检查后重试');
    }
  },

  /** 获取登录限速记录 */
  _getRateLimit() {
    try {
      const data = localStorage.getItem(this.RATE_LIMIT_KEY);
      if (data) return JSON.parse(data);
    } catch(e) {}
    return { attempts: 0, lockUntil: 0 };
  },

  _saveRateLimit(rl) {
    localStorage.setItem(this.RATE_LIMIT_KEY, JSON.stringify(rl));
  },

  _clearRateLimit() {
    localStorage.removeItem(this.RATE_LIMIT_KEY);
  },

  /** 检查是否被锁定 */
  _isLocked() {
    const rl = this._getRateLimit();
    if (rl.lockUntil && rl.lockUntil > Date.now()) {
      const mins = Math.ceil((rl.lockUntil - Date.now()) / 60000);
      return { locked: true, minutes: mins };
    }
    if (rl.lockUntil && rl.lockUntil <= Date.now()) {
      this._clearRateLimit(); // 锁定期过，清除
    }
    return { locked: false };
  },

  _recordFailedAttempt() {
    const rl = this._getRateLimit();
    rl.attempts = (rl.attempts || 0) + 1;
    if (rl.attempts >= this.MAX_ATTEMPTS) {
      rl.lockUntil = Date.now() + this.LOCK_DURATION;
      rl.attempts = 0;
    }
    this._saveRateLimit(rl);
    return rl;
  },

  /** 获取session */
  _getSession() {
    try {
      const data = localStorage.getItem(this.SESSION_KEY);
      if (data) {
        const session = JSON.parse(data);
        if (session.expires > Date.now()) return session;
      }
    } catch(e) {}
    return null;
  },

  /** 保存session */
  _saveSession(phone, remember) {
    const session = {
      phone,
      expires: remember ? Date.now() + this.SESSION_DURATION : Date.now() + this.SHORT_SESSION
    };
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
  },

  /** 验证激活码 */
  _verifyActCode(code) {
    const normalized = (code || '').trim().toUpperCase().replace(/\s+/g, '');
    return this._hash(normalized) === this.ACT_CODE_HASH;
  },

  /** 验证密码 */
  _verifyPassword(phone, password) {
    const auth = this._getAuth();
    if (!auth || !auth.users) return false;
    const hashedPwd = this._hash(password);
    const user = auth.users.find(u => u.phone === phone);
    return !!(user && user.password === hashedPwd);
  },

  /** 检查是否已登录且授权有效 */
  isLoggedIn() {
    const session = this._getSession();
    if (!session) return false;
    // 授权数据必须存在且版本匹配
    const auth = this._getAuth();
    if (!auth || !auth.users) return false;
    // 用户必须仍在授权列表中
    return !!auth.users.find(u => u.phone === session.phone);
  },

  /** 获取当前登录手机号 */
  getCurrentUser() {
    const session = this._getSession();
    return session ? session.phone : null;
  },

  /** 显示UI */
  _showApp() {
    document.getElementById('page-login').style.display = 'none';
    document.getElementById('app-header').style.display = '';
    document.getElementById('app-content').style.display = '';
    document.getElementById('app-nav').style.display = '';
  },

  _showLoginPage() {
    document.getElementById('page-login').style.display = 'flex';
    document.getElementById('app-header').style.display = 'none';
    document.getElementById('app-content').style.display = 'none';
    document.getElementById('app-nav').style.display = 'none';
  },

  /** 切换到激活表单 */
  showActivate() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('activateForm').style.display = 'block';
    const err = document.getElementById('actError');
    if (err) err.style.display = 'none';
  },

  /** 切换到登录表单 */
  showLogin() {
    document.getElementById('activateForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
    const err = document.getElementById('loginError');
    if (err) err.style.display = 'none';
  },

  /** 切换激活Tab：code / invite */
  switchActivateTab(tab) {
    const tabCode = document.getElementById('actTabCode');
    const tabInvite = document.getElementById('actTabInvite');
    const paneCode = document.getElementById('actPaneCode');
    const paneInvite = document.getElementById('actPaneInvite');
    if (!tabCode || !tabInvite || !paneCode || !paneInvite) return;

    // 切换时处理 required 属性，避免隐藏 pane 的空 input 阻止表单提交
    const codeInputs = paneCode.querySelectorAll('input[required]');
    const inviteInputs = paneInvite.querySelectorAll('input');

    if (tab === 'invite') {
      tabInvite.classList.add('active');
      tabCode.classList.remove('active');
      paneInvite.style.display = '';
      paneCode.style.display = 'none';
      // 禁用授权码 pane 的 required，启用邀请码的
      codeInputs.forEach(inp => inp.removeAttribute('required'));
      inviteInputs.forEach(inp => {
        if (inp.id === 'inviteCodeInput' || inp.id === 'invitePhone' || inp.id === 'invitePassword' || inp.id === 'inviteConfirm') {
          inp.setAttribute('required', '');
        }
      });
    } else {
      tabCode.classList.add('active');
      tabInvite.classList.remove('active');
      paneCode.style.display = '';
      paneInvite.style.display = 'none';
      // 启用授权码 pane 的 required，禁用邀请码的
      codeInputs.forEach(inp => inp.setAttribute('required', ''));
      inviteInputs.forEach(inp => inp.removeAttribute('required'));
    }
  },

  /** 初始化：检查登录状态 */
  init() {
    if (this.isLoggedIn()) {
      this._showApp();
    } else {
      // 清除过期session
      localStorage.removeItem(this.SESSION_KEY);
      this._showLoginPage();
      // 如果没有任何授权记录，直接显示激活表单
      const auth = this._getAuth();
      if (!auth || !auth.users || auth.users.length === 0) {
        this.showActivate();
      }
    }
  },

  /** 处理激活（自动判断授权码/邀请码模式） */
  handleActivate(event) {
    event.preventDefault();
    // 判断当前激活Tab
    const tabInvite = document.getElementById('actTabInvite');
    if (tabInvite && tabInvite.classList.contains('active')) {
      return this._handleInviteActivate(event);
    }
    return this._handleCodeActivate(event);
  },

  /** 授权码激活（原有逻辑） */
  _handleCodeActivate(event) {
    const code = document.getElementById('actCode').value;
    const phone = document.getElementById('actPhone').value.trim();
    const password = document.getElementById('actPassword').value;
    const confirm = document.getElementById('actConfirm').value;
    const errorEl = document.getElementById('actError');

    const showErr = (msg) => {
      errorEl.textContent = msg;
      errorEl.style.display = 'block';
    };

    // 限速检查
    const lockCheck = this._isLocked();
    if (lockCheck.locked) {
      showErr('尝试次数过多，请' + lockCheck.minutes + '分钟后再试');
      return false;
    }

    // 验证激活码
    if (!this._verifyActCode(code)) {
      this._recordFailedAttempt();
      showErr('授权码无效，请确认后重新输入');
      return false;
    }

    // 验证手机号
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      showErr('请输入正确的11位手机号');
      return false;
    }

    // 验证密码
    if (password.length < 6) {
      showErr('密码至少6位');
      return false;
    }
    if (password !== confirm) {
      showErr('两次输入的密码不一致');
      return false;
    }

    // 检查是否已有该用户
    let auth = this._getAuth();
    if (auth && auth.users && auth.users.find(u => u.phone === phone)) {
      showErr('该手机号已激活，请直接登录');
      return false;
    }

    // 检查设备数上限（仅当已有授权且当前设备未注册时）
    if (auth && auth.users && auth.users.length > 0) {
      if (this._isDeviceLimitReached()) {
        showErr('已达到最大授权设备数（' + this.MAX_DEVICES + '台），请在旧设备上撤销后再试');
        return false;
      }
    }

    // 创建授权记录
    auth = auth || {};
    auth.users = auth.users || [];
    auth.users.push({
      phone: phone,
      password: this._hash(password),
      activatedAt: new Date().toISOString()
    });
    auth.codeVersion = this.ACT_CODE_VERSION;
    // 设备列表初始化
    auth.devices = auth.devices || [];
    this._saveAuth(auth);

    // 注册当前设备
    this._registerCurrentDevice();

    // 自动登录
    this._saveSession(phone, true);
    this._clearRateLimit();
    errorEl.style.display = 'none';
    this._showApp();
    App.init();
    // 刷新设置页设备信息
    if (typeof DeviceManager !== 'undefined') DeviceManager.refreshSettingsInfo();
    return false;
  },

  /** 邀请码激活 */
  async _handleInviteActivate(event) {
    const code = document.getElementById('inviteCodeInput').value;
    const phone = document.getElementById('invitePhone').value.trim();
    const password = document.getElementById('invitePassword').value;
    const confirm = document.getElementById('inviteConfirm').value;
    const errorEl = document.getElementById('inviteError');

    const showErr = (msg) => {
      errorEl.textContent = msg;
      errorEl.style.display = 'block';
    };

    // 限速检查
    const lockCheck = this._isLocked();
    if (lockCheck.locked) {
      showErr('尝试次数过多，请' + lockCheck.minutes + '分钟后再试');
      return false;
    }

    // 验证手机号
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      showErr('请输入正确的11位手机号');
      return false;
    }

    // 验证密码
    if (password.length < 6) {
      showErr('密码至少6位');
      return false;
    }
    if (password !== confirm) {
      showErr('两次输入的密码不一致');
      return false;
    }

    // 验证邀请码
    const result = await InviteCode.verifyInviteCode(code);
    if (!result.valid) {
      this._recordFailedAttempt();
      showErr(result.error);
      return false;
    }

    // 检查是否已有该用户
    let auth = this._getAuth();
    if (auth && auth.users && auth.users.find(u => u.phone === phone)) {
      showErr('该手机号已激活，请直接登录');
      return false;
    }

    // 检查设备数上限
    if (auth && auth.users && auth.users.length > 0) {
      if (Auth._isDeviceLimitReached()) {
        showErr('已达到最大授权设备数（' + this.MAX_DEVICES + '台），请在旧设备上撤销后再试');
        return false;
      }
    }

    // 创建授权记录
    auth = auth || {};
    auth.users = auth.users || [];
    auth.users.push({
      phone: phone,
      password: this._hash(password),
      activatedAt: new Date().toISOString(),
      inviteId: result.payload.id
    });
    auth.codeVersion = this.ACT_CODE_VERSION;
    auth.devices = auth.devices || [];
    this._saveAuth(auth);

    // 注册当前设备
    this._registerCurrentDevice();

    // 标记邀请码已使用（本地记录）
    InviteCode.markInviteUsed(result.payload.id, phone);

    // 自动登录
    this._saveSession(phone, true);
    this._clearRateLimit();
    errorEl.style.display = 'none';
    this._showApp();
    App.init();
    if (typeof DeviceManager !== 'undefined') DeviceManager.refreshSettingsInfo();
    return false;
  },

  /** 处理登录 */
  handleLogin(event) {
    event.preventDefault();
    const phone = document.getElementById('loginPhone').value.trim();
    const password = document.getElementById('loginPassword').value;
    const remember = document.getElementById('loginRemember').checked;
    const errorEl = document.getElementById('loginError');

    const showErr = (msg) => {
      errorEl.textContent = msg;
      errorEl.style.display = 'block';
    };

    // 限速检查
    const lockCheck = this._isLocked();
    if (lockCheck.locked) {
      showErr('登录失败次数过多，请' + lockCheck.minutes + '分钟后再试');
      return false;
    }

    // 验证手机号格式
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      this._recordFailedAttempt();
      showErr('请输入正确的11位手机号');
      return false;
    }

    // 检查授权是否存在
    const auth = this._getAuth();
    if (!auth || !auth.users) {
      this._recordFailedAttempt();
      showErr('设备未激活，请先输入授权码激活');
      return false;
    }

    // 验证密码
    if (this._verifyPassword(phone, password)) {
      this._saveSession(phone, remember);
      this._clearRateLimit();
      errorEl.style.display = 'none';
      this._showApp();
      App.init();
    } else {
      this._recordFailedAttempt();
      const rl = this._getRateLimit();
      const remaining = this.MAX_ATTEMPTS - (rl.attempts || 0);
      showErr(remaining > 0 ? '手机号或密码错误，还可尝试' + remaining + '次' : '账号已锁定，请15分钟后再试');
    }
    return false;
  },

  /** 修改密码 */
  handleChangePassword(event) {
    event.preventDefault();
    const oldPwd = document.getElementById('oldPassword').value;
    const newPwd = document.getElementById('newPassword').value;
    const confirmPwd = document.getElementById('confirmPassword').value;

    if (newPwd.length < 6) {
      alert('新密码至少6位');
      return false;
    }
    if (newPwd !== confirmPwd) {
      alert('两次输入的新密码不一致');
      return false;
    }

    const currentUser = this.getCurrentUser();
    if (!this._verifyPassword(currentUser, oldPwd)) {
      alert('当前密码错误');
      return false;
    }

    const auth = this._getAuth();
    const user = auth.users.find(u => u.phone === currentUser);
    if (user) {
      user.password = this._hash(newPwd);
      this._saveAuth(auth);
      alert('密码修改成功');
      document.getElementById('changePwdForm').reset();
    }
    return false;
  },

  /** 退出登录 */
  logout() {
    if (!confirm('确定退出登录？')) return;
    localStorage.removeItem(this.SESSION_KEY);
    location.reload();
  },

  /** 显示管理面板 */
  showAdmin() {
    const code = document.getElementById('adminCode').value;
    if (!this._verifyActCode(code)) {
      alert('授权码错误');
      return;
    }
    document.getElementById('adminEntry').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'block';
    this._renderAdminList();
  },

  hideAdmin() {
    document.getElementById('adminPanel').style.display = 'none';
    document.getElementById('adminEntry').style.display = 'block';
    document.getElementById('adminCode').value = '';
  },

  _renderAdminList() {
    const auth = this._getAuth();
    const currentUser = this.getCurrentUser();
    const container = document.getElementById('adminUserList');
    if (!container || !auth || !auth.users) return;

    container.innerHTML = auth.users.map(u => {
      const d = u.activatedAt ? new Date(u.activatedAt) : null;
      const dateStr = d ? (d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0')) : '未知';
      return '<div class="phone-item">' +
        '<span>📱 ' + u.phone + ' ' + (u.phone === currentUser ? '<span class="phone-tag">(当前)</span>' : '') +
        '<br><small style="color:var(--text-muted)">激活：' + dateStr + '</small></span>' +
        (u.phone !== currentUser ? '<button class="del-btn" onclick="Auth.revokeUser(\'' + u.phone + '\')">撤销授权</button>' : '') +
        '</div>';
    }).join('');
  },

  /** 撤销某用户授权（仅本设备） */
  revokeUser(phone) {
    if (!confirm('确定撤销 ' + phone + ' 的授权？\n该用户在本设备下次启动时需重新激活。')) return;
    const auth = this._getAuth();
    if (!auth) return;
    auth.users = auth.users.filter(u => u.phone !== phone);
    this._saveAuth(auth);
    this._renderAdminList();
  },

  /** 设置页面初始化 */
  initSettingsPage() {
    const currentUser = this.getCurrentUser();
    const phoneEl = document.getElementById('settingsCurrentUser');
    if (phoneEl) phoneEl.textContent = currentUser || '--';

    const authInfo = document.getElementById('settingsAuthInfo');
    if (authInfo) {
      const auth = this._getAuth();
      const user = auth && auth.users ? auth.users.find(u => u.phone === currentUser) : null;
      if (user && user.activatedAt) {
        const d = new Date(user.activatedAt);
        authInfo.textContent = '授权激活于 ' + d.getFullYear() + '-' +
          String(d.getMonth()+1).padStart(2,'0') + '-' +
          String(d.getDate()).padStart(2,'0') + ' · 授权版本 ' + (auth.codeVersion || '未知');
      } else {
        authInfo.textContent = '授权版本 ' + (auth ? auth.codeVersion || '未知' : '未激活');
      }
    }

    // 刷新设备信息
    if (typeof DeviceManager !== 'undefined') DeviceManager.refreshSettingsInfo();

    // v4.4 P20: 每日自动扫描榜单开关
    const autoScanToggle = document.getElementById('autoScanToggle');
    if (autoScanToggle) {
      try {
        const enabled = localStorage.getItem('zhigu_auto_scan') !== 'false';
        autoScanToggle.checked = enabled;
      } catch (e) { autoScanToggle.checked = true; }
    }
  },

  /** v4.4 P20: 切换每日自动扫描设置 */
  toggleAutoScan(checked) {
    try {
      localStorage.setItem('zhigu_auto_scan', checked ? 'true' : 'false');
      Utils.toast ? Utils.toast(checked ? '已开启每日自动扫描' : '已关闭每日自动扫描') : null;
    } catch (e) {}
  },
};

// ============================================================
// 13b. DeviceManager - 设备管理与授权迁移
// ============================================================
const DeviceManager = {
  _renameDeviceId: null,

  /** 刷新设置页设备信息 */
  refreshSettingsInfo() {
    const deviceInfo = Auth._getCurrentDeviceInfo();
    const devices = Auth._getDevices();
    
    const nameEl = document.getElementById('currentDeviceName');
    if (nameEl) nameEl.textContent = deviceInfo.name;
    
    const typeEl = document.getElementById('currentDeviceType');
    if (typeEl) typeEl.textContent = '💻 ' + deviceInfo.type;
    
    const browserEl = document.getElementById('currentDeviceBrowser');
    if (browserEl) browserEl.textContent = '🌐 ' + deviceInfo.browser;
    
    const countEl = document.getElementById('deviceCount');
    if (countEl) countEl.textContent = devices.length + '/' + Auth.MAX_DEVICES + '台';
  },

  /** 格式化日期 */
  _formatDate(isoStr) {
    if (!isoStr) return '未知';
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return '未知';
    return d.getFullYear() + '-' +
      String(d.getMonth()+1).padStart(2,'0') + '-' +
      String(d.getDate()).padStart(2,'0');
  },

  /** 获取设备图标 */
  _getDeviceIcon(type) {
    if (type === '手机') return '📱';
    if (type === '平板') return '📟';
    return '💻';
  },

  // ===== 设备列表弹窗 =====

  showDeviceList() {
    this._renderDeviceList();
    const modal = document.getElementById('deviceListModal');
    if (modal) modal.style.display = 'flex';
  },

  hideDeviceList() {
    const modal = document.getElementById('deviceListModal');
    if (modal) modal.style.display = 'none';
  },

  _renderDeviceList() {
    const devices = Auth._getDevices();
    const currentId = Auth._getDeviceId();
    const container = document.getElementById('deviceListContainer');
    const countEl = document.getElementById('deviceCountModal');
    
    if (countEl) countEl.textContent = devices.length;
    
    if (!container) return;
    
    if (devices.length === 0) {
      container.innerHTML = '<div style="text-align:center;padding:30px;color:var(--text-muted);font-size:13px">暂无设备记录</div>';
      return;
    }
    
    // 当前设备排第一
    const sorted = [...devices].sort((a, b) => {
      if (a.id === currentId) return -1;
      if (b.id === currentId) return 1;
      return new Date(b.activatedAt || 0) - new Date(a.activatedAt || 0);
    });
    
    container.innerHTML = sorted.map(d => {
      const isCurrent = d.id === currentId;
      return '<div class="device-item ' + (isCurrent ? 'device-current-item' : '') + '">' +
        '<div class="device-icon">' + this._getDeviceIcon(d.type) + '</div>' +
        '<div class="device-info">' +
          '<div class="device-name">' +
            (d.name || '未命名设备') +
            (isCurrent ? '<span class="device-current-tag">当前</span>' : '') +
          '</div>' +
          '<div class="device-detail">' +
            (d.type || '未知') + ' · ' + (d.browser || '未知浏览器') + 
            '<br>激活：' + this._formatDate(d.activatedAt) +
          '</div>' +
        '</div>' +
        '<div class="device-actions">' +
          '<button class="device-action-btn" onclick="DeviceManager.showRenameModal(\'' + d.id + '\')">重命名</button>' +
          (isCurrent ? '' : '<button class="device-action-btn revoke-btn" onclick="DeviceManager.revokeDevice(\'' + d.id + '\')">撤销</button>') +
        '</div>' +
      '</div>';
    }).join('');
  },

  // ===== 重命名设备 =====

  showRenameModal(deviceId) {
    this._renameDeviceId = deviceId;
    const devices = Auth._getDevices();
    const device = devices.find(d => d.id === deviceId);
    const input = document.getElementById('renameDeviceInput');
    if (input && device) input.value = device.name || '';
    const modal = document.getElementById('renameDeviceModal');
    if (modal) modal.style.display = 'flex';
  },

  hideRenameModal() {
    this._renameDeviceId = null;
    const modal = document.getElementById('renameDeviceModal');
    if (modal) modal.style.display = 'none';
  },

  doRename() {
    const input = document.getElementById('renameDeviceInput');
    const newName = input ? input.value.trim() : '';
    if (!newName) {
      alert('请输入设备名称');
      return;
    }
    if (newName.length > 20) {
      alert('设备名称不能超过20个字符');
      return;
    }
    if (this._renameDeviceId) {
      Auth._renameDevice(this._renameDeviceId, newName);
      this._renderDeviceList();
      this.refreshSettingsInfo();
      this.hideRenameModal();
      this._toast('设备已重命名');
    }
  },

  // ===== 撤销设备 =====

  revokeDevice(deviceId) {
    const devices = Auth._getDevices();
    const device = devices.find(d => d.id === deviceId);
    if (!device) return;
    
    if (!confirm('确定撤销设备 "' + (device.name || '未命名') + '" 的授权？\n\n⚠️ 注意：纯前端架构下，此操作仅移除本地记录，无法远程撤销该设备的实际授权。该设备上的已激活状态不会受影响。')) {
      return;
    }
    
    Auth._revokeDevice(deviceId);
    this._renderDeviceList();
    this.refreshSettingsInfo();
    this._toast('设备已从列表移除');
  },

  // ===== 导出迁移码 =====

  showExportModal() {
    // 重置状态
    const pwd1 = document.getElementById('exportPassword');
    const pwd2 = document.getElementById('exportPasswordConfirm');
    const step2 = document.getElementById('exportStep2');
    const generateBtn = document.getElementById('exportGenerateBtn');
    const copied = document.getElementById('exportCodeCopied');
    if (pwd1) pwd1.value = '';
    if (pwd2) pwd2.value = '';
    if (step2) step2.style.display = 'none';
    if (generateBtn) {
      generateBtn.style.display = '';
      generateBtn.textContent = '生成迁移码';
      generateBtn.disabled = false;
    }
    if (copied) copied.style.display = 'none';
    
    const modal = document.getElementById('exportModal');
    if (modal) modal.style.display = 'flex';
  },

  hideExportModal() {
    const modal = document.getElementById('exportModal');
    if (modal) modal.style.display = 'none';
  },

  async generateExportCode() {
    const pwd1 = document.getElementById('exportPassword').value;
    const pwd2 = document.getElementById('exportPasswordConfirm').value;
    const generateBtn = document.getElementById('exportGenerateBtn');
    const step2 = document.getElementById('exportStep2');
    
    if (pwd1.length < 6) {
      alert('迁移密码至少6位');
      return;
    }
    if (pwd1 !== pwd2) {
      alert('两次输入的密码不一致');
      return;
    }
    
    generateBtn.disabled = true;
    generateBtn.textContent = '加密中...';
    
    try {
      const code = await Auth.generateMigrationCode(pwd1);
      const codeText = document.getElementById('exportCodeText');
      if (codeText) codeText.value = code;
      if (step2) step2.style.display = 'block';
      generateBtn.style.display = 'none';
    } catch (e) {
      alert('生成迁移码失败：' + e.message);
      generateBtn.disabled = false;
      generateBtn.textContent = '生成迁移码';
    }
  },

  copyExportCode() {
    const codeText = document.getElementById('exportCodeText');
    if (!codeText) return;
    
    // 尝试使用现代 API
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(codeText.value).then(() => {
        this._showCopied();
      }).catch(() => {
        this._fallbackCopy(codeText);
      });
    } else {
      this._fallbackCopy(codeText);
    }
  },

  _fallbackCopy(el) {
    el.select();
    el.setSelectionRange(0, el.value.length);
    try {
      document.execCommand('copy');
      this._showCopied();
    } catch (e) {
      alert('复制失败，请手动选择并复制');
    }
  },

  _showCopied() {
    const copied = document.getElementById('exportCodeCopied');
    if (copied) {
      copied.style.display = 'block';
      setTimeout(() => { copied.style.display = 'none'; }, 2000);
    }
  },

  // ===== 导入迁移码 =====

  showImportModal() {
    const codeEl = document.getElementById('importCodeText');
    const pwdEl = document.getElementById('importPassword');
    const errEl = document.getElementById('importError');
    if (codeEl) codeEl.value = '';
    if (pwdEl) pwdEl.value = '';
    if (errEl) {
      errEl.style.display = 'none';
      errEl.textContent = '';
    }
    const modal = document.getElementById('importModal');
    if (modal) modal.style.display = 'flex';
  },

  hideImportModal() {
    const modal = document.getElementById('importModal');
    if (modal) modal.style.display = 'none';
  },

  async doImport() {
    const code = document.getElementById('importCodeText').value.trim();
    const password = document.getElementById('importPassword').value;
    const errEl = document.getElementById('importError');
    
    const showErr = (msg) => {
      errEl.textContent = msg;
      errEl.style.display = 'block';
    };
    
    if (!code) {
      showErr('请输入迁移码');
      return;
    }
    if (password.length < 6) {
      showErr('请输入迁移密码（至少6位）');
      return;
    }
    
    errEl.style.display = 'none';
    
    try {
      const result = await Auth.importMigrationCode(code, password);
      alert('🎉 授权导入成功！\n\n用户数：' + result.userCount + ' 个\n设备数：' + result.deviceCount + ' 台\n\n即将刷新页面...');
      this.hideImportModal();
      // 自动登录第一个用户
      const auth = Auth._getAuth();
      if (auth && auth.users && auth.users.length > 0) {
        Auth._saveSession(auth.users[0].phone, true);
      }
      location.reload();
    } catch (e) {
      showErr(e.message || '导入失败，请检查迁移码和密码');
    }
  },

  // ===== Toast 提示 =====
  _toast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) {
      alert(msg);
      return;
    }
    toast.textContent = msg;
    toast.style.display = 'block';
    setTimeout(() => {
      toast.style.display = 'none';
    }, 2000);
  }
};

// ============================================================
// 13c. InviteCode - 邀请码授权系统（RSA-PSS 非对称签名）
// v4.4-p38: 内置固定RSA密钥对，所有设备使用同一对密钥生成和验证邀请码，解决跨设备验证失败问题
// ========================================================================
const InviteCode = {
  // 内置RSA密钥对（v4.4-p38：所有设备使用同一对密钥，解决跨设备验证问题）
  PUBLIC_KEY: {"key_ops":["verify"],"ext":true,"alg":"PS256","kty":"RSA","n":"zMDVd5Y1k3e2iXh3tUP1dtHN9_03osolnwumfbW3E2wLhqW5-GFqXDIW2iKr87h5KZlWMHuQNWFn4NcEoNjM9uRJUIPcbL_Ma3ZcI5div9C6B7Vky-v8AKKIO24iNF30Vuz_8m7l3RgZ1UId7tNRjjc0WAUmbhx_ByDax5-Z3qlfWbC9ytaO7bKOyFYVdHDCMfpmwf5tq5UIGz-yMcadNdcXLCzbq2apuoap8wtF5_ClaWmng8Mx5AliELS5W6yXhSWeWAgHAS04S750DWztQzupXGBY5a9s2ElZ2HDox6zcHhBSIY8bdz92OUPldfED834hFW8QDEPH8CxzZ4BsHQ","e":"AQAB"},
  PRIVATE_KEY: {"key_ops":["sign"],"ext":true,"alg":"PS256","kty":"RSA","n":"zMDVd5Y1k3e2iXh3tUP1dtHN9_03osolnwumfbW3E2wLhqW5-GFqXDIW2iKr87h5KZlWMHuQNWFn4NcEoNjM9uRJUIPcbL_Ma3ZcI5div9C6B7Vky-v8AKKIO24iNF30Vuz_8m7l3RgZ1UId7tNRjjc0WAUmbhx_ByDax5-Z3qlfWbC9ytaO7bKOyFYVdHDCMfpmwf5tq5UIGz-yMcadNdcXLCzbq2apuoap8wtF5_ClaWmng8Mx5AliELS5W6yXhSWeWAgHAS04S750DWztQzupXGBY5a9s2ElZ2HDox6zcHhBSIY8bdz92OUPldfED834hFW8QDEPH8CxzZ4BsHQ","e":"AQAB","d":"RCdZxs0Od1AtR9P8EK-WyJ6sbwPv3XVpEWgo2oY-cq4PphmK7gTLCPY5ShGpZ947ImAiYs_2X_ZUw-_-X-XaT8IML0s890veaNTEdaph2dRJ39_-tawOvU1ciF-v7ftqJfcMeO91_uKTUruHyCO57VstxrCsKpG8rKxAdpsG9iiUr_Wj-Vk8t8i6HuUCq5u1BF0RcyLaqAOgJhYtqxhDUFHbTxDLt1tDHGvyBCM3EaYnypUCJKs09nNv89MkzmFMJJ2I2eTJxffYgSQaQB2u83o2zVkjpwCnyYweqjNGRiCAK0A1NSpLZtAwKkwXhJWO871s1hXv70BrCG_hpOSl1w","p":"91agg4-eeCKD814h0DG44OhUzw835lKe3_MmjfHZV3J2C8FZ8J9jw_PyLE-qBCwA07A9s_GHy0KEyW9Rl8X1u6QqcLT3At8fnthQPfcg7YYw42hO5W_MaBC3_bcbR23Ekhgww2W9p3-mqpigGegMkDKBQSkr10NKFbjcvapD3Gc","q":"0-xvETLs9XKRwQZt01y1I2vUsEaLAnbXm6EvaYgkElaMtc8f2H9aI2VLK1TkM-3bLvIko0Ct4hoofKN8meUdPM1DhWB8Ck2Dch1BwNlHpndNlEDsZZHxO4u_hiyQ3tVrF-YB6cWX-n_iRT2gP1OyMfxULz3j5Ue8cLqVZi0qINs","dp":"g5959Aktz8iuZ4ikfeK3_BgnabkzikJVgeAnmEon2z1yTHcsobxwnwrmyWXrmCTCm-SiMWxLU4Omnnu69AXI635Fh40GFmUesq1ypkcpIr3SrnIH6llAcfDTuRUEU1K61PRCnvk5oDVyQD7QlHjElsgJuN9sETYh6sVh0x0U1-k","dq":"h5FEK7hsJUe5PcWjFAbGSXZ9hJZb7qOfoYsnDVdt291J_jQVpyUwwFvYDkwr_5w1Dn8QOO7zTSR2qeTbnIcYgQC-JOBn-R9E6wcUPQ3B7Bd9pU0y7HbD3tezGV4A_st_yrX0m1svsauFT83waRJdd-R25hGta8rMHUD-uXJC9Ok","qi":"iqrzn_tOYmCMGXgsF_7_EkE5xtJ6pEWQHL6542CzyI5GFmPfMPbYHdI-xc-jy2MGsmxkFbDxW4Fk2mufbJSTNxRiEwTcedfu6AZNsz5mfKmFJkuLHqm1pfKaUGMPtkPTC8J_D2HWcNCwJQhMvAkoH1C_xIYotsQhNsKD9KfMnhg"},

  ADMIN_PWD_KEY: 'zhigu_admin_pwd',          // 管理员密码hash
  // v4.4-p38: 不再使用localStorage存储密钥
  _PRIVATE_KEY_KEY: 'zhigu_priv_key_enc',
  _PUBLIC_KEY_KEY: 'zhigu_pub_key',
  INVITES_KEY: 'zhigu_invites',              // 邀请码列表
  TTL_MS: 86400000,                           // 24小时有效期
  ADMIN_VERIFIED_KEY: 'zhigu_admin_verified', // 管理员已验证状态
  _countdownTimer: null,
  _pwdFailCount: 0,       // v4.4 P35: 密码连续失败次数
  _lockUntil: 0,          // v4.4 P35: 锁定截止时间戳
  _generating: false,     // v4.4 P35: 是否正在生成中

  // ===== 工具函数 =====

  _strToBytes(str) {
    return new TextEncoder().encode(str);
  },

  _bytesToBase64Url(bytes) {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },

  _base64UrlToBytes(b64url) {
    const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4;
    const padded = pad ? b64 + '='.repeat(4 - pad) : b64;
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  },

  _toast(msg) {
    let t = document.getElementById('zg-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'zg-toast';
      t.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.85);color:#fff;padding:12px 24px;border-radius:8px;font-size:14px;z-index:99999;pointer-events:none;transition:opacity 0.3s;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => { t.style.opacity = '0'; }, 2000);
  },

  // ===== 管理员密码 =====

  hasAdminPassword() {
    return !!localStorage.getItem(this.ADMIN_PWD_KEY);
  },

  hasPrivateKey() {
    return true;  // v4.4-p38: 密钥内置，始终可用
  },

  _verifyAdminPassword(password) {
    const stored = localStorage.getItem(this.ADMIN_PWD_KEY);
    return stored && Auth._hash(password) === stored;
  },

  /** 设置管理员密码（v4.4-p38：仅保护生成入口，不参与密钥生成） */
  async setupAdminPassword() {
    const pwd = document.getElementById('inviteNewPwd').value;
    const confirm = document.getElementById('inviteNewPwdConfirm').value;
    if (pwd.length < 6) {
      this._toast('密码至少6位');
      return;
    }
    if (pwd !== confirm) {
      this._toast('两次输入的密码不一致');
      return;
    }

    try {
      // v4.4-p38: 仅保存密码hash，密钥已内置无需生成
      localStorage.setItem(this.ADMIN_PWD_KEY, Auth._hash(pwd));
      localStorage.setItem(this.ADMIN_VERIFIED_KEY, '1');

      this._showManagePanel();
      this._toast('管理员密码设置成功');
    } catch (e) {
      this._toast('设置失败：' + e.message);
    }
  },

  /** 验证管理员密码（v4.4-p38：仅验证密码hash，无需解密） */
  async verifyAdminPassword() {
    const pwd = document.getElementById('inviteAdminPwd').value;
    const errEl = document.getElementById('inviteAdminError');

    if (!this._verifyAdminPassword(pwd)) {
      errEl.textContent = '密码错误';
      errEl.style.display = 'block';
      return;
    }

    // v4.4-p38: 密码正确即可，密钥已内置无需解密
    localStorage.setItem(this.ADMIN_VERIFIED_KEY, '1');
    errEl.style.display = 'none';
    document.getElementById('inviteAdminPwd').value = '';
    this._showManagePanel();
  },

  /** 获取内置私钥（v4.4-p38：直接导入硬编码的私钥JWK） */
  async _getPrivateKey() {
    return await crypto.subtle.importKey('jwk', this.PRIVATE_KEY, { name: 'RSA-PSS', hash: 'SHA-256' }, false, ['sign']);
  },

  /** 获取内置公钥（v4.4-p38：直接使用硬编码的公钥JWK） */
  async _getPublicKey() {
    return await crypto.subtle.importKey('jwk', this.PUBLIC_KEY, { name: 'RSA-PSS', hash: 'SHA-256' }, false, ['verify']);
  },

  // ===== 邀请码生成（管理员端） =====

  async generateInviteCode() {
    if (!this.hasAdminPassword()) {
      this._toast('请先设置管理员密码');
      return;
    }
    // v4.4 P35: 锁定检查（连续3次失败后锁定60秒）
    if (Date.now() < this._lockUntil) {
      const remainSec = Math.ceil((this._lockUntil - Date.now()) / 1000);
      this._toast('密码错误次数过多，请' + remainSec + '秒后重试');
      return;
    }
    // v4.4 P35: 防止重复点击
    if (this._generating) {
      this._toast('正在生成中，请稍候...');
      return;
    }

    // 需要管理员输入密码才能生成（安全考虑）
    const pwd = prompt('请输入管理员密码以生成邀请码：');
    if (!pwd) {
      this._toast('已取消生成邀请码');  // v4.4 P35: 取消时明确提示
      return;
    }

    this._generating = true;
    try {
      // v4.4-p38: 先验证管理员密码，再使用内置私钥签名
      if (!this._verifyAdminPassword(pwd)) {
        throw new Error('密码错误');
      }
      const privateKey = await this._getPrivateKey();
      // 密码正确，重置失败计数
      this._pwdFailCount = 0;
      const now = Date.now();
      const id = 'inv_' + now + '_' + Math.random().toString(36).substring(2, 6);
      const payload = JSON.stringify({ id: id, ts: now, ttl: this.TTL_MS });
      const payloadB64 = this._bytesToBase64Url(this._strToBytes(payload));

      // RSA-PSS 签名
      const signature = await crypto.subtle.sign(
        { name: 'RSA-PSS', saltLength: 32 },
        privateKey,
        this._strToBytes(payloadB64)
      );
      const sigB64 = this._bytesToBase64Url(new Uint8Array(signature));
      const code = 'ZG' + payloadB64 + '.' + sigB64;

      // 保存邀请码到本地列表
      const invites = this._getInvites();
      invites.unshift({
        id: id,
        code: code,
        createdAt: now,
        expiresAt: now + this.TTL_MS,
        used: false,
        usedBy: null
      });
      localStorage.setItem(this.INVITES_KEY, JSON.stringify(invites));

      // 更新UI
      this._showLatestCode(code, now + this.TTL_MS);
      this._renderInviteList();
      this._toast('邀请码生成成功');
    } catch (e) {
      // v4.4 P35: 区分密码错误和其他错误
      this._pwdFailCount++;
      const isPwdError = e.message === '密码错误' || (e.name && e.name === 'OperationError');
      if (isPwdError || e.message === '密码错误') {
        const remaining = 3 - this._pwdFailCount;
        if (this._pwdFailCount >= 3) {
          // 连续3次失败，锁定60秒
          this._lockUntil = Date.now() + 60000;
          this._pwdFailCount = 0;
          this._toast('密码连续错误3次，已锁定60秒。如忘记密码可重置管理员密码');
          setTimeout(() => {
            if (confirm('是否重置管理员密码？\n⚠ 重置将清除所有邀请码记录！')) {
              this._resetAdminPassword();
            }
          }, 500);
        } else {
          this._toast('密码错误，还剩' + remaining + '次尝试机会');
        }
      } else {
        this._toast('生成失败：' + (e.message || '未知错误'));
      }
    } finally {
      this._generating = false;
    }
  },

  /** v4.4 P38: 重置管理员密码（仅清除密码和验证状态，密钥为内置不可清除） */
  _resetAdminPassword() {
    try {
      localStorage.removeItem(this.ADMIN_PWD_KEY);
      localStorage.removeItem(this.ADMIN_VERIFIED_KEY);
      localStorage.removeItem(this.INVITES_KEY);
      // 清理旧版遗留的localStorage数据
      localStorage.removeItem('zhigu_priv_key_enc');
      localStorage.removeItem('zhigu_pub_key');
      this._lockUntil = 0;
      this._pwdFailCount = 0;
      this._toast('管理员密码已重置，请重新设置');
      // 刷新面板
      const overlay = document.getElementById('invite-overlay');
      if (overlay) overlay.style.display = 'none';
    } catch (e) {
      this._toast('重置失败：' + e.message);
    }
  },

  // ===== 邀请码验证（任何人都可验证，无需管理员密码） =====

  async verifyInviteCode(code) {
    const clean = (code || '').replace(/\s+/g, '');
    if (!clean.startsWith('ZG')) {
      return { valid: false, error: '邀请码格式无效' };
    }

    const parts = clean.substring(2).split('.');
    if (parts.length !== 2) {
      return { valid: false, error: '邀请码格式无效' };
    }

    const [payloadB64, providedSig] = parts;

    try {
      // 用内置公钥验签
      const publicKey = await this._getPublicKey();
      const sigBytes = this._base64UrlToBytes(providedSig);
      const isValid = await crypto.subtle.verify(
        { name: 'RSA-PSS', saltLength: 32 },
        publicKey,
        sigBytes,
        this._strToBytes(payloadB64)
      );

      if (!isValid) {
        return { valid: false, error: '邀请码签名无效，请检查后重试' };
      }

      // 解析payload
      const payloadBytes = this._base64UrlToBytes(payloadB64);
      const payload = JSON.parse(new TextDecoder().decode(payloadBytes));

      // 检查有效期
      if (Date.now() > payload.ts + payload.ttl) {
        return { valid: false, error: '邀请码已过期（有效期24小时）' };
      }

      return { valid: true, payload: payload };
    } catch (e) {
      return { valid: false, error: '邀请码验证失败：' + e.message };
    }
  },

  // ===== 邀请码列表管理 =====

  _getInvites() {
    try {
      const data = localStorage.getItem(this.INVITES_KEY);
      return data ? JSON.parse(data) : [];
    } catch(e) { return []; }
  },

  _showLatestCode(code, expiresAt) {
    const container = document.getElementById('latestInviteCode');
    const display = document.getElementById('latestCodeText');
    const expiryEl = document.getElementById('latestCodeExpiry');
    const countdownEl = document.getElementById('latestCodeCountdown');
    if (!container || !display) return;

    display.textContent = code;
    container.style.display = 'block';
    if (expiryEl) {
      const expDate = new Date(expiresAt);
      expiryEl.textContent = '到期时间：' + expDate.toLocaleString('zh-CN');
    }

    // 倒计时
    clearInterval(this._countdownTimer);
    const update = () => {
      const remain = expiresAt - Date.now();
      if (remain <= 0) {
        if (countdownEl) countdownEl.textContent = '已过期';
        clearInterval(this._countdownTimer);
        return;
      }
      const h = Math.floor(remain / 3600000);
      const m = Math.floor((remain % 3600000) / 60000);
      const s = Math.floor((remain % 60000) / 1000);
      if (countdownEl) countdownEl.textContent = '剩余：' + h + '时' + m + '分' + s + '秒';
    };
    update();
    this._countdownTimer = setInterval(update, 1000);
  },

  copyLatestCode() {
    const code = document.getElementById('latestCodeText')?.textContent;
    if (!code) return;
    this._copyToClipboard(code);
  },

  async _copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      this._toast('已复制到剪贴板');
    } catch(e) {
      // fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); this._toast('已复制'); }
      catch(err) { this._toast('复制失败，请手动复制'); }
      document.body.removeChild(ta);
    }
  },

  _renderInviteList() {
    const list = document.getElementById('inviteListContainer');
    if (!list) return;
    const invites = this._getInvites();
    if (invites.length === 0) {
      list.innerHTML = '<div style="text-align:center;color:var(--text-secondary);padding:20px 0">暂无邀请码记录</div>';
      return;
    }
    let html = '';
    const now = Date.now();
    invites.slice(0, 20).forEach(inv => {
      const expired = now > inv.expiresAt;
      const date = new Date(inv.createdAt).toLocaleString('zh-CN');
      const shortCode = inv.code.substring(0, 20) + '...';
      html += '<div style="padding:10px 0;border-bottom:1px solid var(--border-color);display:flex;justify-content:space-between;align-items:center;gap:8px">';
      html += '<div style="flex:1;min-width:0">';
      html += '<div style="font-family:monospace;font-size:12px;color:var(--text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + shortCode + '</div>';
      html += '<div style="font-size:11px;color:var(--text-secondary);margin-top:4px">' + date + ' · ' + (expired ? '已过期' : '有效') + '</div>';
      html += '</div>';
      html += '<button onclick="InviteCode._copyInviteCode(\'' + inv.code.replace(/'/g, '\\\'') + '\')" style="padding:4px 10px;font-size:12px;background:var(--accent-cyan);color:#fff;border:none;border-radius:4px;cursor:pointer;flex-shrink:0">复制</button>';
      html += '</div>';
    });
    list.innerHTML = html;
  },

  _copyInviteCode(code) {
    this._copyToClipboard(code);
  },

  // ===== UI 交互 =====

  showAdminPanel() {
    if (!this.hasAdminPassword()) {
      document.getElementById('inviteSetPassword').style.display = 'block';
      document.getElementById('inviteVerifyPassword').style.display = 'none';
      document.getElementById('inviteManagePanel').style.display = 'none';
    } else if (localStorage.getItem(this.ADMIN_VERIFIED_KEY) === '1') {
      this._showManagePanel();
    } else {
      document.getElementById('inviteSetPassword').style.display = 'none';
      document.getElementById('inviteVerifyPassword').style.display = 'block';
      document.getElementById('inviteManagePanel').style.display = 'none';
    }
    document.getElementById('inviteAdminModal').style.display = 'flex';
  },

  hideAdminPanel() {
    document.getElementById('inviteAdminModal').style.display = 'none';
    clearInterval(this._countdownTimer);
  },

  _showManagePanel() {
    document.getElementById('inviteSetPassword').style.display = 'none';
    document.getElementById('inviteVerifyPassword').style.display = 'none';
    document.getElementById('inviteManagePanel').style.display = 'block';
    this._renderInviteList();
  }
};


// ============================================================
// 离线/网络状态检测
// ============================================================
const NetworkStatus = {
  banner: null,
  init() {
    this.banner = document.getElementById('offlineBanner');
    window.addEventListener('online', () => this.update(true));
    window.addEventListener('offline', () => this.update(false));
    this.update(navigator.onLine);
  },
  update(isOnline) {
    if (!this.banner) return;
    if (!isOnline) {
      this.banner.textContent = '⚠️ 当前网络不可用，显示缓存数据（行情可能延迟）';
      this.banner.style.display = 'block';
      document.body.style.paddingTop = '40px';
    } else {
      this.banner.style.display = 'none';
      document.body.style.paddingTop = '';
    }
  },
  /** 显示数据过期提示（SW返回了stale缓存） */
  showStale(age) {
    if (!this.banner || !navigator.onLine) return;
    const mins = Math.round(age / 60000);
    if (mins < 1) return;
    this.banner.textContent = `📡 数据已过期 ${mins} 分钟，正在刷新…`;
    this.banner.style.display = 'block';
    document.body.style.paddingTop = '40px';
    setTimeout(() => {
      if (navigator.onLine) {
        this.banner.style.display = 'none';
        document.body.style.paddingTop = '';
      }
    }, 3000);
  }
};

// ============================================================
// 应用启动（带登录检查）
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // 初始化网络状态检测
  NetworkStatus.init();
  // 先初始化登录检查
  Auth.init();
  
  // 如果已登录，初始化APP
  if (Auth.isLoggedIn()) {
    App.init();
  }
});
// ============================================================
// v4.4 P17: 价值投资模块 - 巴菲特式六维评分 + 全市场扫描 + 长期持有池
// ============================================================

// ===== 1. ValueInvestor - 巴菲特价值评分算法 =====
const ValueInvestor = {
  // 维度满分配置
  DIM_WEIGHTS: {
    roe: 25,
    margin: 15,
    growth: 15,
    safety: 15,
    cashflow: 15,
    valuation: 15
  },
  DIM_NAMES: {
    roe: '盈利能力',
    margin: '毛利率护城河',
    growth: '成长能力',
    safety: '财务安全',
    cashflow: '现金流质量',
    valuation: '估值安全边际'
  },

  /**
   * 计算巴菲特式价值评分
   * @param {Object} quote - 行情数据（含pe、pb）
   * @param {Object} financials - 财务数据
   * @returns {Object} 评分结果
   */
  calcBuffettScore(quote, financials) {
    if (!financials) {
      return { totalScore: 0, dims: {}, level: 'avoid', summary: '暂无财务数据' };
    }

    const dims = {};

    // ① 盈利能力 ROE（满分25）
    const roe = financials.roe;
    if (roe !== null && roe !== undefined) {
      if (roe >= 20) dims.roe = 25;
      else if (roe >= 15) dims.roe = 20;
      else if (roe >= 10) dims.roe = 12;
      else if (roe >= 5) dims.roe = 6;
      else if (roe >= 0) dims.roe = 2;
      else dims.roe = 0;
    } else {
      dims.roe = 0;
    }

    // ② 毛利率护城河（满分15）
    const gm = financials.grossMargin;
    if (gm !== null && gm !== undefined) {
      if (gm >= 50) dims.margin = 15;
      else if (gm >= 30) dims.margin = 12;
      else if (gm >= 20) dims.margin = 8;
      else if (gm >= 10) dims.margin = 4;
      else dims.margin = 0;
    } else {
      // 金融行业无毛利率，给中性分
      dims.margin = financials.debtRatio > 70 ? 8 : 0;
    }

    // ③ 成长能力（满分15）— 营收+利润双增长
    const revG = financials.revGrowth;
    const profG = financials.profitGrowth;
    const hasRev = revG !== null && revG !== undefined;
    const hasProf = profG !== null && profG !== undefined;
    if (hasRev && hasProf) {
      const revUp = revG > 0;
      const profUp = profG > 0;
      if (revG > 20 && profG > 20) dims.growth = 15;
      else if (revG > 10 && profG > 10) dims.growth = 12;
      else if ((revUp && profUp) || (revG > 5 && profG > 5)) dims.growth = 8;
      else if (revUp !== profUp) dims.growth = 4;
      else if (!revUp && !profUp) dims.growth = 0;
      else dims.growth = 4;
    } else if (hasRev || hasProf) {
      const single = hasRev ? revG : profG;
      if (single > 20) dims.growth = 10;
      else if (single > 10) dims.growth = 8;
      else if (single > 0) dims.growth = 5;
      else dims.growth = 0;
    } else {
      dims.growth = 0;
    }

    // ④ 财务安全（资产负债率，满分15）
    const debt = financials.debtRatio;
    if (debt !== null && debt !== undefined) {
      // 金融行业豁免（天生高负债）
      const isFinancial = (gm === null || gm === undefined) && debt > 70;
      if (isFinancial) {
        if (debt < 92) dims.safety = 12;
        else if (debt < 95) dims.safety = 8;
        else dims.safety = 4;
      } else {
        if (debt < 30) dims.safety = 15;
        else if (debt < 50) dims.safety = 12;
        else if (debt < 65) dims.safety = 8;
        else if (debt < 80) dims.safety = 4;
        else dims.safety = 0;
      }
    } else {
      dims.safety = 5;
    }

    // ⑤ 现金流质量（经营现金流/营收，满分15）
    const c2r = financials.cashToRevenue;
    if (c2r !== null && c2r !== undefined) {
      if (c2r >= 30) dims.cashflow = 15;
      else if (c2r >= 20) dims.cashflow = 12;
      else if (c2r >= 10) dims.cashflow = 8;
      else if (c2r >= 0) dims.cashflow = 4;
      else dims.cashflow = 0;
    } else {
      // 备选：用每股经营现金流/每股收益
      if (financials.ocfps !== null && financials.eps !== null && financials.eps > 0.01) {
        const ratio = financials.ocfps / financials.eps;
        if (ratio >= 1.2) dims.cashflow = 15;
        else if (ratio >= 0.8) dims.cashflow = 12;
        else if (ratio >= 0.5) dims.cashflow = 8;
        else if (ratio >= 0) dims.cashflow = 4;
        else dims.cashflow = 0;
      } else {
        dims.cashflow = 5;
      }
    }

    // ⑥ 估值安全边际（PE/PB，满分15）
    const pe = quote && quote.pe ? quote.pe : (financials && financials.pe ? financials.pe : null);
    const pb = quote && quote.pb ? quote.pb : (financials && financials.bps && quote && quote.price && financials.bps > 0 ? quote.price / financials.bps : null);
    let valScore = 0;
    if (pe !== null && pe !== undefined && pb !== null && pb !== undefined && pe > 0 && pb > 0) {
      if (pe < 10 && pb < 1.5) valScore = 15;      // 深度价值
      else if (pe < 15 && pb < 2) valScore = 12;   // 明显低估
      else if (pe < 25 && pb < 3) valScore = 8;    // 合理偏低
      else if (pe < 40 && pb < 4) valScore = 4;    // 合理偏高
      else if (pe > 50 || pb > 5) valScore = 0;    // 高估
      else valScore = 2;
    } else if (pe !== null && pe !== undefined && pe < 0) {
      // 亏损
      valScore = -5;
    } else {
      valScore = 5;
    }
    dims.valuation = Math.max(-5, Math.min(15, valScore));

    // 总分
    const totalScore = Math.round(
      dims.roe + dims.margin + dims.growth + dims.safety + dims.cashflow + dims.valuation
    );

    // 等级
    let level, levelText;
    if (totalScore >= 85) { level = 'excellent'; levelText = '卓越级'; }
    else if (totalScore >= 70) { level = 'great'; levelText = '优秀级'; }
    else if (totalScore >= 55) { level = 'good'; levelText = '良好级'; }
    else if (totalScore >= 40) { level = 'average'; levelText = '一般级'; }
    else { level = 'avoid'; levelText = '规避级'; }

    // 总结
    const summary = this._generateSummary(dims, level, levelText, financials);

    return { totalScore, dims, level, levelText, summary };
  },

  _generateSummary(dims, level, levelText, f) {
    const points = [];
    if (dims.roe >= 20) points.push('高ROE');
    if (dims.margin >= 12) points.push('宽护城河');
    if (dims.growth >= 12) points.push('高成长');
    if (dims.safety >= 12) points.push('财务稳健');
    if (dims.cashflow >= 12) points.push('现金流充沛');
    if (dims.valuation >= 12) points.push('估值安全');

    const weak = [];
    if (dims.roe <= 6) weak.push('盈利能力偏弱');
    if (dims.margin <= 4) weak.push('护城河不深');
    if (dims.growth <= 4) weak.push('成长动力不足');
    if (dims.safety <= 4) weak.push('财务风险偏高');
    if (dims.cashflow <= 4) weak.push('现金流质量一般');
    if (dims.valuation <= 0) weak.push('估值偏高');

    let text = `巴菲特价值评级：${levelText}（${dims.roe + dims.margin + dims.growth + dims.safety + dims.cashflow + dims.valuation}分）。`;
    if (points.length >= 3) {
      text += points.slice(0, 3).join('+') + '，符合价值投资长期持有标准。';
    } else if (points.length > 0) {
      text += '具备' + points.join('、') + '等优势，';
      if (weak.length > 0) text += '但' + weak.slice(0, 2).join('、') + '，需关注改善空间。';
      else text += '整体质地良好。';
    } else if (weak.length > 0) {
      text += weak.slice(0, 3).join('、') + '，不符合巴菲特选股标准。';
    } else {
      text += '各项指标均衡，质地中等。';
    }
    return text;
  },

  /** 生成风险提示 */
  getRiskTips(dims, financials) {
    const tips = [];
    if (dims.roe <= 6) tips.push('ROE偏低，盈利能力不足');
    if (dims.safety <= 4) tips.push('资产负债率较高，财务风险偏大');
    if (dims.cashflow <= 0) tips.push('经营现金流为负，利润质量存疑');
    if (dims.growth <= 0) tips.push('营收或利润负增长，成长动能不足');
    if (dims.valuation <= 0) tips.push('估值偏高，安全边际不足');
    return tips;
  }
};

// ===== 1.5 IndexMember - 主要指数成分股名单（v5.18）=====
const IndexMember = {
  // 名单基准日，成分股每半年调整一次（6月/12月）
  DATA_DATE: '2026-12-11',
  // 沪深300成分股（300只，逗号分隔，格式 sh600519）
  HS300_STR: 'sh600000,sh600009,sh600010,sh600011,sh600015,sh600016,sh600018,sh600019,sh600023,sh600025,sh600026,sh600027,sh600028,sh600029,sh600030,sh600031,sh600036,sh600039,sh600048,sh600050,sh600066,sh600089,sh600104,sh600111,sh600115,sh600118,sh600150,sh600160,sh600176,sh600183,sh600188,sh600196,sh600219,sh600221,sh600233,sh600236,sh600276,sh600309,sh600346,sh600362,sh600372,sh600406,sh600415,sh600426,sh600436,sh600438,sh600460,sh600482,sh600489,sh600519,sh600522,sh600547,sh600549,sh600584,sh600585,sh600660,sh600674,sh600690,sh600741,sh600760,sh600795,sh600803,sh600809,sh600875,sh600886,sh600887,sh600893,sh600900,sh600905,sh600919,sh600926,sh600930,sh600938,sh600941,sh600958,sh600989,sh600999,sh601006,sh601009,sh601012,sh601018,sh601066,sh601077,sh601088,sh601100,sh601111,sh601127,sh601138,sh601166,sh601168,sh601169,sh601186,sh601211,sh601225,sh601229,sh601238,sh601288,sh601318,sh601319,sh601328,sh601336,sh601360,sh601377,sh601390,sh601398,sh601456,sh601600,sh601601,sh601618,sh601628,sh601633,sh601658,sh601668,sh601669,sh601688,sh601689,sh601698,sh601727,sh601728,sh601766,sh601788,sh601800,sh601816,sh601818,sh601825,sh601838,sh601857,sh601868,sh601869,sh601872,sh601877,sh601881,sh601888,sh601898,sh601899,sh601901,sh601916,sh601919,sh601939,sh601985,sh601988,sh601995,sh601998,sh603019,sh603228,sh603256,sh603259,sh603260,sh603268,sh603288,sh603296,sh603501,sh603799,sh603893,sh603986,sh603993,sh605117,sh605499,sh688008,sh688012,sh688036,sh688041,sh688047,sh688072,sh688082,sh688111,sh688120,sh688126,sh688183,sh688223,sh688249,sh688256,sh688271,sh688347,sh688361,sh688396,sh688498,sh688506,sh688521,sh688525,sh688702,sh688729,sh688783,sh688981,sz000001,sz000063,sz000100,sz000157,sz000166,sz000301,sz000333,sz000338,sz000408,sz000425,sz000538,sz000568,sz000617,sz000625,sz000630,sz000651,sz000657,sz000708,sz000725,sz000768,sz000776,sz000792,sz000807,sz000858,sz000895,sz000938,sz000958,sz000963,sz000975,sz000977,sz000988,sz001248,sz001280,sz001309,sz001399,sz001965,sz001979,sz002001,sz002008,sz002027,sz002028,sz002049,sz002050,sz002074,sz002080,sz002128,sz002142,sz002156,sz002179,sz002202,sz002230,sz002236,sz002241,sz002281,sz002294,sz002304,sz002311,sz002352,sz002353,sz002371,sz002379,sz002384,sz002415,sz002422,sz002460,sz002463,sz002466,sz002475,sz002493,sz002532,sz002558,sz002594,sz002600,sz002602,sz002625,sz002648,sz002709,sz002714,sz002736,sz002837,sz002916,sz002920,sz002938,sz003816,sz300014,sz300015,sz300033,sz300059,sz300124,sz300274,sz300308,sz300316,sz300394,sz300408,sz300418,sz300433,sz300442,sz300450,sz300476,sz300498,sz300502,sz300604,sz300661,sz300750,sz300760,sz300803,sz300857,sz300866,sz300999,sz301165,sz301200,sz301269,sz301308,sz301377,sz301526,sz302132',
  // 上证50成分股（50只）
  SZ50_STR: 'sh600028,sh600030,sh600031,sh600036,sh600089,sh600111,sh600150,sh600176,sh600183,sh600276,sh600309,sh600406,sh600519,sh600887,sh600900,sh600989,sh601012,sh601088,sh601127,sh601166,sh601211,sh601288,sh601318,sh601328,sh601398,sh601600,sh601601,sh601628,sh601668,sh601688,sh601728,sh601857,sh601869,sh601888,sh601899,sh601919,sh601988,sh603019,sh603259,sh603501,sh603986,sh603993,sh688008,sh688012,sh688041,sh688072,sh688111,sh688256,sh688498,sh688981',
  // 科创50成分股（50只）
  KC50_STR: 'sh688002,sh688008,sh688009,sh688012,sh688027,sh688036,sh688041,sh688047,sh688072,sh688082,sh688099,sh688111,sh688120,sh688122,sh688126,sh688172,sh688183,sh688187,sh688188,sh688200,sh688223,sh688249,sh688256,sh688271,sh688303,sh688313,sh688347,sh688361,sh688375,sh688396,sh688469,sh688472,sh688498,sh688506,sh688521,sh688525,sh688568,sh688578,sh688629,sh688702,sh688728,sh688729,sh688775,sh688777,sh688783,sh688795,sh688802,sh688820,sh688825,sh688981',
  // 标签配色（内联样式，不新增CSS文件依赖）
  _STYLE: {
    '沪深300': 'background:rgba(33,150,243,0.15);border:1px solid rgba(33,150,243,0.45);color:#42a5f5',
    '上证50': 'background:rgba(244,67,54,0.15);border:1px solid rgba(244,67,54,0.45);color:#ef5350',
    '科创50': 'background:rgba(156,39,176,0.15);border:1px solid rgba(156,39,176,0.45);color:#ba68c8'
  },
  _sets: null,

  /** 懒建三个 Set（单字符串存储省体积） */
  _init() {
    if (this._sets) return this._sets;
    const mk = function(str) {
      const out = new Set();
      String(str || '').split(',').forEach(function(x) {
        x = x.trim();
        if (x) out.add(x);
      });
      return out;
    };
    this._sets = { hs300: mk(this.HS300_STR), sz50: mk(this.SZ50_STR), kc50: mk(this.KC50_STR) };
    return this._sets;
  },

  /** 返回所属指数名数组，顺序固定：沪深300 → 上证50 → 科创50；无成分或非法入参返回 [] */
  getIndexes(code) {
    if (typeof code !== 'string' || !code) return [];
    let c = code;
    // v5.19: 6位纯数字自动推断交易所前缀（6→sh，0/3→sz，8/4/9→bj）
    if (/^\d{6}$/.test(c)) {
      const h = c.charAt(0);
      c = (h === '6' ? 'sh' : (h === '0' || h === '3') ? 'sz' : 'bj') + c;
    }
    if (!/^(sh|sz|bj)\d{6}$/.test(c)) return [];
    const s = this._init();
    const out = [];
    if (s.hs300.has(c)) out.push('沪深300');
    if (s.sz50.has(c)) out.push('上证50');
    if (s.kc50.has(c)) out.push('科创50');
    return out;
  },

  isHS300(code) { return this.getIndexes(code).indexOf('沪深300') >= 0; },
  isSZ50(code) { return this.getIndexes(code).indexOf('上证50') >= 0; },
  isKC50(code) { return this.getIndexes(code).indexOf('科创50') >= 0; },

  /** 指数标签 HTML 片段，无成分返回 ''；v5.19 支持 opts.compact 紧凑模式；v5.21 支持 opts.limit 限制标签个数（窄容器用） */
  tagHtml(code, opts) {
    const idx = this.getIndexes(code);
    if (!idx.length) return '';
    const compact = !!(opts && opts.compact === true);
    const limit = (opts && typeof opts.limit === 'number' && opts.limit > 0) ? opts.limit : 0;
    const baseStyle = compact
      ? 'font-size:9px;padding:0 4px;border-radius:2px;margin-left:3px;line-height:14px;display:inline-block;vertical-align:middle;white-space:nowrap;'
      : 'font-size:10px;padding:1px 5px;border-radius:3px;margin-left:4px;vertical-align:middle;white-space:nowrap;';
    const shown = limit > 0 ? idx.slice(0, limit) : idx;
    let out = '';
    for (let i = 0; i < shown.length; i++) {
      const name = shown[i];
      out += ' <span class="vs-index-tag" style="' + baseStyle
        + (this._STYLE[name] || '') + '" title="' + name + ' 成分股（名单基准 ' + this.DATA_DATE + '）">' + name + '</span>';
    }
    return out;
  },

  /** 统计一组代码的指数覆盖情况 */
  stats(codes) {
    const r = { total: 0, hs300: 0, sz50: 0, kc50: 0, any: 0 };
    if (!Array.isArray(codes)) return r;
    for (let i = 0; i < codes.length; i++) {
      r.total++;
      const idx = this.getIndexes(codes[i]);
      if (idx.length) r.any++;
      if (idx.indexOf('沪深300') >= 0) r.hs300++;
      if (idx.indexOf('上证50') >= 0) r.sz50++;
      if (idx.indexOf('科创50') >= 0) r.kc50++;
    }
    return r;
  },

  /** 榜单头部统计文案 */
  statsLine(codes) {
    const st = this.stats(codes);
    if (!st.total) return '';
    return '📊 指数覆盖：沪深300 ' + st.hs300 + ' 只 · 上证50 ' + st.sz50 + ' 只 · 科创50 ' + st.kc50 + ' 只（' + st.total + ' 只中 ' + st.any + ' 只属至少一个）';
  }
};

// v5.22: 名单基准日期由 DATA_DATE 单一来源驱动，避免 index.html 文案与数据不同步
(function () {
  try {
    var el = document.getElementById('imDataDate');
    if (el) el.textContent = IndexMember.DATA_DATE;
  } catch (e) {}
})();

// ===== 2. ValueScreener - 价值投资扫描引擎 =====
const ValueScreener = {
  STORAGE_KEY: 'zhigu_value_screener',
  SNAPSHOT_KEY: 'zhigu_value_snapshots',
  MAX_SNAPSHOTS: 30,
  CACHE_TTL: 24 * 60 * 60 * 1000, // 24小时
  _scanning: false,

  /** 获取缓存数据 */
  getCache() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) return null;
      const parsed = JSON.parse(data);
      if (!parsed.scanTime || Date.now() - parsed.scanTime > this.CACHE_TTL) return null;
      return parsed;
    } catch(e) { return null; }
  },

  /** 保存缓存 */
  _saveCache(data) {
    try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data)); } catch(e) {}
  },

  /** 获取快照列表 */
  _getSnapshots() {
    try {
      const data = localStorage.getItem(this.SNAPSHOT_KEY);
      return data ? JSON.parse(data) : [];
    } catch(e) { return []; }
  },

  /** 保存快照 */
  _saveSnapshot(snapshot) {
    try {
      const list = this._getSnapshots();
      list.unshift(snapshot);
      if (list.length > this.MAX_SNAPSHOTS) list.length = this.MAX_SNAPSHOTS;
      localStorage.setItem(this.SNAPSHOT_KEY, JSON.stringify(list));
    } catch(e) {}
  },

  /** 是否需要刷新 */
  needsRefresh() {
    const cache = this.getCache();
    return !cache;
  },

  /**
   * 扫描全市场价值股
   * @param {boolean} silent - 是否静默模式（不弹窗提示）
   */
  async scan(silent = false) {
    if (this._scanning) {
      if (!silent) Utils.toast('正在扫描中，请稍候...');
      return null;
    }
    this._scanning = true;

    try {
      await HeavyTaskLock.run('ValueScreener.scan', async () => {
      if (!silent) {
        this._showProgress(true);
        this._updateProgress(0, 80);
      }

      // 第一步：获取全市场成交额前300
      const topStocks = await DataAPI.fetchTopMarketStocks(300);
      if (!topStocks || topStocks.length === 0) {
        throw new Error('行情数据源暂不可用（东财/新浪均失败），请稍后点击「重新扫描」');
      }

      // 第二步：硬过滤 + PE/PB粗筛
      const candidates = this._filterAndPreRank(topStocks);
      if (!silent) this._updateProgress(0, candidates.length);

      // 第三步：分批请求详细财务数据并评分
      const scored = [];
      let failedCount = 0;
      const batchSize = 10;
      let useFallback = false;
      for (let i = 0; i < candidates.length; i += batchSize) {
        const batch = candidates.slice(i, i + batchSize);
        const results = await Promise.all(
          batch.map(s => this._scoreOne(s, useFallback).catch(() => ({ _failed: true, code: s.code })))
        );
        results.forEach(r => {
          if (r && r._failed) { failedCount++; return; }
          if (r) scored.push(r);
        });

        // 首批失败率超 80%，触发降级模式（剩余批次只用 PE/PB 简易评分）
        if (!useFallback && i + batchSize >= 20) {
          const processed = Math.min(i + batchSize, candidates.length);
          if (processed > 0 && failedCount / processed > 0.8) {
            console.warn('[ValueScreener] 财务接口失败率过高，触发降级模式');
            useFallback = true;
          }
        }

        if (!silent) {
          this._updateProgress(Math.min(i + batchSize, candidates.length), candidates.length);
        }
      }

      const successCount = scored.length;
      const failRate = candidates.length > 0 ? (failedCount / candidates.length) : 0;
      console.log('[ValueScreener] 扫描统计：成功', successCount, '失败', failedCount, '失败率', (failRate*100).toFixed(1)+'%');

      // 第四步：排序取TOP30，做注销式回购校验后重新排序取TOP20
      scored.sort((a, b) => b.score - a.score);
      const top30 = scored.slice(0, 30);

      // v5.9: 注销式回购识别 — 5只一批并发校验
      const bbBonusMap = { strong: 6, done: 4, normal: 3 };
      try {
        for (let bi = 0; bi < top30.length; bi += 5) {
          const batch = top30.slice(bi, bi + 5);
          const results = await Promise.all(batch.map(function(s) {
            return Promise.race([
              ValueScreener._checkBuybackCancel(s.code),
              new Promise(function(resolve) { setTimeout(function() { resolve({ hit: false }); }, 8000); })
            ]);
          }));
          for (let bj = 0; bj < batch.length; bj++) {
            const bb = results[bj];
            if (bb && bb.hit) {
              batch[bj].buybackCancel = bb;
              const bonus = bbBonusMap[bb.level] || 3;
              batch[bj].score = Math.min(100, batch[bj].score + bonus);
            }
          }
        }
      } catch (e) {
        console.warn('[ValueScreener] buyback check failed, using original ranking:', e && e.message);
      }

      // 加分后重新排序取TOP20
      top30.sort((a, b) => b.score - a.score);
      const top20 = top30.slice(0, 20);

      // 构建结果
      const today = new Date();
      const dateStr = today.getFullYear() + '-' +
        String(today.getMonth() + 1).padStart(2, '0') + '-' +
        String(today.getDate()).padStart(2, '0');

      const result = {
        date: dateStr,
        scanTime: Date.now(),
        totalScanned: topStocks.length,
        filteredCount: candidates.length,
        scoredCount: scored.length,
        failedCount: failedCount,
        failRate: failRate,
        fallbackMode: useFallback,
        stocks: top20.map(s => ({
          code: s.code,
          name: s.name,
          industry: s.industry,
          score: s.score,
          level: s.level,
          levelText: s.levelText,
          roe: s.roe,
          grossMargin: s.grossMargin,
          netMargin: s.netMargin,
          revGrowth: s.revGrowth,
          profitGrowth: s.profitGrowth,
          debtRatio: s.debtRatio,
          pe: s.pe,
          pb: s.pb,
          cashToRevenue: s.cashToRevenue,
          dims: s.dims,
          buybackCancel: s.buybackCancel || null
        }))
      };

      // 保存缓存和快照
      this._saveCache(result);
      this._saveSnapshot(result);

      // 渲染
      this.renderLatest();

      if (!silent) {
        this._showProgress(false);
        if (useFallback) {
          Utils.toast(`财务接口受限，已降级为PE/PB估值评分（${scored.length}只）`);
        } else if (failedCount > 0) {
          Utils.toast(`扫描完成，评估${scored.length}只，${failedCount}只获取财务数据失败`);
        } else {
          Utils.toast(`扫描完成，共评估${scored.length}只股票，TOP20已更新`);
        }
      }

      return result;
      }); // end HeavyTaskLock.run
    } catch (e) {
      console.error('[ValueScreener] scan error:', e);
      if (!silent) {
        this._showProgress(false);
        Utils.toast('扫描失败：' + (e.message || '未知错误'));
      }
      return null;
    } finally {
      this._scanning = false;
    }
  },

  /** 硬过滤 + PE/PB粗筛，选出80只估值相对合理的 */
  _filterAndPreRank(stocks) {
    // 硬过滤
    const filtered = stocks.filter(s => {
      // 排除北交所
      if (s.code.startsWith('bj')) return false;
      // 排除ST
      if (s.name.indexOf('ST') >= 0) return false;
      // 有价格
      if (!s.price || s.price <= 0) return false;
      // 成交额 > 5000万（amount 单位为元，来自东方财富 f6 成交额字段）
      const amtYuan = s.amount || 0;
      if (amtYuan < 50000000) return false;
      return true;
    });

    // PE/PB粗筛评分，选出前80只估值相对合理的
    const scored = filtered.map(s => {
      let valScore = 0;
      const pe = s.pe || 0;
      const pb = s.pb || 0;
      if (pe > 0 && pb > 0) {
        if (pe < 10 && pb < 1.5) valScore = 15;
        else if (pe < 15 && pb < 2) valScore = 12;
        else if (pe < 25 && pb < 3) valScore = 8;
        else if (pe < 40 && pb < 4) valScore = 4;
        else if (pe > 50 || pb > 5) valScore = -5;
        else valScore = 2;
      } else if (pe < 0) {
        valScore = -10;
      }
      // 加上行业分散度简单加权
      return { ...s, _valScore: valScore };
    });

    // 按估值分降序（高分在前）
    scored.sort((a, b) => b._valScore - a._valScore);
    return scored.slice(0, 80);
  },

  /** 单只股票评分 */
  async _scoreOne(stock, fallbackMode = false) {
    try {
      const financials = await DataAPI.fetchFinancials(stock.code);
      // 完全失败且不在降级模式：返回null交由调用方统计失败率
      if (!financials && !fallbackMode) return { _failed: true, code: stock.code };
      if (!financials && fallbackMode) {
        // 降级模式：只用 quote 中的 PE/PB 做简易评分，ROE 置 0
        const simpleResult = ValueInvestor.calcBuffettScore(stock, { roe: null, grossMargin: null, debtRatio: null, revGrowth: null, profitGrowth: null, cashToRevenue: null, pe: stock.pe, bps: null });
        return {
          code: stock.code,
          name: stock.name,
          industry: stock.industry || '',
          price: stock.price,
          pe: stock.pe,
          pb: stock.pb,
          roe: null,
          grossMargin: null,
          netMargin: null,
          revGrowth: null,
          profitGrowth: null,
          debtRatio: null,
          cashToRevenue: null,
          score: simpleResult.totalScore,
          level: simpleResult.level,
          levelText: simpleResult.levelText,
          dims: simpleResult.dims,
          _simple: true
        };
      }

      // 注意：ROE 为 null 时仍然评分（按 0 分处理），只有完全无数据才跳过
      const result = ValueInvestor.calcBuffettScore(stock, financials);
      return {
        code: stock.code,
        name: stock.name,
        industry: stock.industry || '',
        price: stock.price,
        pe: stock.pe,
        pb: stock.pb,
        roe: financials.roe,
        grossMargin: financials.grossMargin,
        netMargin: financials.netMargin,
        revGrowth: financials.revGrowth,
        profitGrowth: financials.profitGrowth,
        debtRatio: financials.debtRatio,
        cashToRevenue: financials.cashToRevenue,
        score: result.totalScore,
        level: result.level,
        levelText: result.levelText,
        dims: result.dims
      };
    } catch (e) {
      return { _failed: true, code: stock.code };
    }
  },

  _showProgress(show) {
    const bar = document.getElementById('valueProgressBar');
    if (bar) bar.style.display = show ? '' : 'none';
  },

  _updateProgress(done, total) {
    const fill = document.getElementById('valueProgressFill');
    const text = document.getElementById('valueProgressText');
    const pct = total > 0 ? Math.round(done / total * 100) : 0;
    if (fill) fill.style.width = pct + '%';
    if (text) text.textContent = `扫描中 ${done}/${total}`;
  },

  /** v5.9: 注销式回购识别 — 拉取东财公告，匹配注销式回购标题 */
  _buybackExcludeKeywords: ['限制性股票', '员工持股', '股权激励', '业绩补偿', '业绩承诺', '法律意见书'],

  async _checkBuybackCancel(code, days) {
    days = days || 180;
    // 先查本地缓存（localStorage, 24h TTL）
    const cacheKey = 'bbcancel_' + code;
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached.ts && Date.now() - cached.ts < 24 * 60 * 60 * 1000) {
          return cached.result;
        }
      }
    } catch(e) {}

    const defaultResult = { hit: false };
    try {
      const stockCode = code.substring(2); // 去掉 sh/sz/bj 前缀
      const url = CONFIG.EM_NEWS + '?sr=-1&page_size=50&page_index=1&ann_type=A&stock_list=' + stockCode + '&f_node=0&s_node=0';
      const ctrl = new AbortController();
      const timer = setTimeout(function() { ctrl.abort(); }, 8000);
      const resp = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timer);
      const text = await resp.text();
      const data = DataAPI._parseEastMoneyResp(text);

      if (!data || !data.data || !data.data.list || !Array.isArray(data.data.list)) {
        try { localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), result: defaultResult })); } catch(e) {}
        return defaultResult;
      }

      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      const list = data.data.list;
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        let title = item.title || '';
        // 清洗标题：去掉 "公司名:" 或 "公司名：" 前缀
        title = title.replace(/^[^:：]*[:：]\s*/, '');
        const noticeDate = item.notice_date || '';
        // 检查日期是否在范围内
        if (noticeDate) {
          const d = new Date(noticeDate.replace(' ', 'T'));
          if (d.getTime() < cutoff) continue;
        }
        // 命中条件：同时包含"回购"和"注销"
        if (title.indexOf('回购') < 0 || title.indexOf('注销') < 0) continue;
        // 排除条件：包含干扰关键词
        let excluded = false;
        for (let j = 0; j < this._buybackExcludeKeywords.length; j++) {
          if (title.indexOf(this._buybackExcludeKeywords[j]) >= 0) { excluded = true; break; }
        }
        if (excluded) continue;
        // 分级
        let level = 'normal';
        if (title.indexOf('变更') >= 0 && title.indexOf('用途') >= 0 && title.indexOf('注销') >= 0) {
          level = 'strong';
        } else if (title.indexOf('注销完成') >= 0 || title.indexOf('股份变动') >= 0) {
          level = 'done';
        }
        const dateOnly = noticeDate ? noticeDate.substring(0, 10) : '';
        const result = { hit: true, level: level, date: dateOnly, title: title };
        try { localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), result: result })); } catch(e) {}
        return result;
      }
      // 无匹配
      try { localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), result: defaultResult })); } catch(e) {}
      return defaultResult;
    } catch (e) {
      console.warn('[ValueScreener] _checkBuybackCancel error:', e && e.message);
      return defaultResult;
    }
  },

  /** 渲染最新榜单 */
  renderLatest() {
    const container = document.getElementById('valueTopList');
    const dateEl = document.getElementById('valueInvestDate');
    if (!container) return;

    const data = this.getCache();
    if (!data || !data.stocks || data.stocks.length === 0) {
      let hint = '暂无价值投资数据<br><span style="font-size:11px;color:var(--text-muted)">点击下方「重新扫描」生成巴菲特价值TOP20榜单</span>';
      if (data && data.failedCount && data.failRate > 0.5) {
        hint = '价值扫描无结果<br><span style="font-size:11px;color:var(--text-muted)">可能原因：财务接口跨域受限<br>请尝试：1) 切换网络环境 2) 稍后重试<br>接口降级后将自动使用PE/PB估值评分</span>';
      }
      // v5.6: 无缓存数据时提示数据源连接异常
      if (!data) {
        hint += '<br><span style="font-size:10px;color:var(--text-muted)">若连续多次失败，可能是数据源连接异常，可稍后重试</span>';
      }
      container.innerHTML = '<div class="empty-tip">' + hint + '</div>';
      return;
    }

    if (dateEl) {
      dateEl.textContent = `数据基准日：${data.date} · 共评估${data.scoredCount || '?'}只`;
    }

    let html = '';
    // v5.18: 指数覆盖统计条（当前榜单TOP20）
    const idxStatsLine = IndexMember.statsLine(data.stocks.map(function(x) { return x.code; }));
    if (idxStatsLine) {
      html += '<div class="vs-index-stats" style="font-size:11px;color:var(--text-muted);margin-bottom:8px;padding:6px 8px;background:rgba(255,255,255,0.03);border-radius:4px">' + idxStatsLine + '</div>';
    }
    data.stocks.forEach((s, i) => {
      const rank = i + 1;
      const rankClass = rank <= 3 ? ' top' + rank : '';
      const levelClass = 'level-' + s.level;
      const roeStr = s.roe !== null && s.roe !== undefined ? s.roe.toFixed(1) + '%' : '--';
      const gmStr = s.grossMargin !== null && s.grossMargin !== undefined ? s.grossMargin.toFixed(1) + '%' : '--';
      const peStr = s.pe && s.pe > 0 ? s.pe.toFixed(1) : (s.pe < 0 ? '亏损' : '--');
      const pbStr = s.pb && s.pb > 0 ? s.pb.toFixed(2) : '--';

      html += '<div class="value-stock-card ' + levelClass + '" onclick="App.analyzeStock(\'' + s.code + '\')">';
      html += '<div class="vsc-header">';
      html += '<div class="vsc-rank-name">';
      html += '<div class="vsc-rank' + rankClass + '">' + rank + '</div>';
      html += '<div>';
      html += '<div class="vsc-name">' + s.name;
      if (s.buybackCancel && s.buybackCancel.hit) {
        const bbTitle = '注销式回购' + (s.buybackCancel.date ? ' · ' + s.buybackCancel.date : '') + (s.buybackCancel.title ? ' · ' + s.buybackCancel.title : '');
        html += ' <span class="vs-buyback-badge" title="' + bbTitle.replace(/"/g, '&quot;') + '">🔄</span>';
      }
      // v5.18: 指数成分标签（沪深300/上证50/科创50）
      html += IndexMember.tagHtml(s.code);
      html += '</div>';
      html += '<div class="vsc-industry">' + (s.industry || '--') + '</div>';
      html += '</div></div>';
      html += '<div class="vsc-score-block">';
      html += '<div class="vsc-score">' + s.score + '</div>';
      html += '<div class="vsc-level">' + s.levelText + '</div>';
      html += '</div></div>';
      if (s.buybackCancel && s.buybackCancel.hit && (s.buybackCancel.level === 'strong' || s.buybackCancel.level === 'done')) {
        html += '<div class="vs-buyback-note">注销式回购｜预计增厚EPS</div>';
      }
      html += '<div class="vsc-metrics">';
      html += '<div class="vsc-metric"><div class="vsc-metric-label">ROE</div><div class="vsc-metric-value">' + roeStr + '</div></div>';
      html += '<div class="vsc-metric"><div class="vsc-metric-label">毛利率</div><div class="vsc-metric-value">' + gmStr + '</div></div>';
      html += '<div class="vsc-metric"><div class="vsc-metric-label">PE</div><div class="vsc-metric-value">' + peStr + '</div></div>';
      html += '<div class="vsc-metric"><div class="vsc-metric-label">PB</div><div class="vsc-metric-value">' + pbStr + '</div></div>';
      html += '</div></div>';
    });

    container.innerHTML = html;
  },

  /** 静默自动刷新（APP启动时调用） */
  async autoRefreshIfNeeded() {
    if (!this.needsRefresh()) return;
    try {
      await this.scan(true);
    } catch (e) {
      console.warn('[ValueScreener] 自动刷新失败:', e);
    }
  }
};

// ===== 3. LongTermPortfolio - 长期持有股票池 =====
const LongTermPortfolio = {
  STORAGE_KEY: 'zhigu_longterm_portfolio',

  /** 获取持仓列表 */
  getPortfolio() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch(e) { return []; }
  },

  /** 保存持仓 */
  _save(list) {
    try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list)); } catch(e) {}
  },

  /** 添加股票 */
  addStock(code, name, buyPrice) {
    const list = this.getPortfolio();
    if (list.find(s => s.code === code)) {
      Utils.toast('该股票已在持有池中');
      return false;
    }
    list.push({
      code,
      name: name || code,
      buyPrice: buyPrice || 0,
      addedAt: Date.now()
    });
    this._save(list);
    Utils.toast('已加入长期持有池');
    return true;
  },

  /** 删除股票 */
  removeStock(code) {
    const list = this.getPortfolio().filter(s => s.code !== code);
    this._save(list);
    Utils.toast('已从持有池移除');
  },

  /** 更新买入价 */
  updateBuyPrice(code, price) {
    const list = this.getPortfolio();
    const item = list.find(s => s.code === code);
    if (item) {
      item.buyPrice = parseFloat(price) || 0;
      this._save(list);
    }
  },

  /** 是否在持有池中 */
  contains(code) {
    return this.getPortfolio().some(s => s.code === code);
  },

  /** 静默更新持仓价格（APP启动时调用） */
  async refreshPrices() {
    const list = this.getPortfolio();
    if (list.length === 0) return;
    try {
      const codes = list.map(s => s.code);
      const quotes = await DataAPI.fetchQuotes(codes).catch(() => []);
      if (!quotes || quotes.length === 0) return;
      const priceMap = {};
      quotes.forEach(q => { if (q && q.code) priceMap[q.code] = q.price; });
      let changed = false;
      list.forEach(s => {
        if (priceMap[s.code]) {
          s.currentPrice = priceMap[s.code];
          changed = true;
        }
      });
      if (changed) this._save(list);
    } catch (e) {
      console.warn('[LongTerm] 价格刷新失败:', e);
    }
  },

  /** 计算总盈亏率（等权平均） */
  getTotalReturn() {
    const list = this.getPortfolio();
    const valid = list.filter(s => s.buyPrice > 0 && s.currentPrice > 0);
    if (valid.length === 0) return 0;
    const total = valid.reduce((sum, s) => sum + (s.currentPrice - s.buyPrice) / s.buyPrice * 100, 0);
    return total / valid.length;
  },

  /** 显示管理弹窗 */
  showManager() {
    const overlay = document.createElement('div');
    overlay.className = 'lt-modal-overlay';
    overlay.id = 'ltModalOverlay';
    overlay.onclick = (e) => { if (e.target === overlay) this._closeManager(); };

    const portfolio = this.getPortfolio();
    const totalReturn = this.getTotalReturn();
    const returnColor = totalReturn >= 0 ? '#ff5252' : '#00e676';

    let html = '<div class="lt-modal">';
    html += '<div class="lt-modal-header">';
    html += '<div class="lt-modal-title">⭐ 长期持有池</div>';
    html += '<button class="modal-close" onclick="LongTermPortfolio._closeManager()">✕</button>';
    html += '</div>';
    html += '<div class="lt-modal-body">';

    // 汇总
    html += '<div class="lt-summary-row">';
    html += '<div class="lt-summary-item"><div class="lt-summary-label">持仓数量</div><div class="lt-summary-val">' + portfolio.length + '</div></div>';
    html += '<div class="lt-summary-item"><div class="lt-summary-label">总盈亏率</div><div class="lt-summary-val" style="color:' + returnColor + '">' + (totalReturn >= 0 ? '+' : '') + totalReturn.toFixed(2) + '%</div></div>';
    html += '</div>';

    // 持仓列表
    html += '<div class="lt-list" id="ltListBody">';
    if (portfolio.length === 0) {
      html += '<div style="text-align:center;color:var(--text-muted);padding:20px 0;font-size:12px">暂无持仓，快去添加看好的价值股吧</div>';
    } else {
      portfolio.forEach(s => {
        const curP = s.currentPrice || 0;
        const buyP = s.buyPrice || 0;
        let pnlStr = '--';
        let pnlClass = '';
        if (buyP > 0 && curP > 0) {
          const pnl = (curP - buyP) / buyP * 100;
          pnlStr = (pnl >= 0 ? '+' : '') + pnl.toFixed(2) + '%';
          pnlClass = pnl >= 0 ? 'up' : 'down';
        }
        html += '<div class="lt-item">';
        html += '<div class="lt-item-row1">';
        html += '<div class="lt-item-name" onclick="LongTermPortfolio._closeManager();App.analyzeStock(\'' + s.code + '\')">' + s.name + IndexMember.tagHtml(s.code) + '</div>';
        html += '<div class="lt-item-score">' + (s.score || '--') + '分</div>';
        html += '</div>';
        html += '<div class="lt-item-row2">';
        html += '<div class="lt-item-metric"><div class="lt-item-metric-label">买入价</div><div class="lt-item-metric-val">' + (buyP > 0 ? buyP.toFixed(2) : '未设置') + '</div></div>';
        html += '<div class="lt-item-metric"><div class="lt-item-metric-label">当前价</div><div class="lt-item-metric-val">' + (curP > 0 ? curP.toFixed(2) : '--') + '</div></div>';
        html += '<div class="lt-item-metric"><div class="lt-item-metric-label">盈亏</div><div class="lt-item-metric-val ' + pnlClass + '">' + pnlStr + '</div></div>';
        html += '</div>';
        html += '<div class="lt-item-actions">';
        html += '<button class="lt-btn" onclick="LongTermPortfolio._editBuyPrice(\'' + s.code + '\')">修改买入价</button>';
        html += '<button class="lt-btn lt-btn-danger" onclick="LongTermPortfolio._removeItem(\'' + s.code + '\')">移除</button>';
        html += '</div>';
        html += '</div>';
      });
    }
    html += '</div>';

    // 添加股票
    html += '<div class="lt-add-row">';
    html += '<input id="ltAddCode" type="text" class="lt-add-input" placeholder="输入股票代码，如 sh600519">';
    html += '<input id="ltAddPrice" type="number" class="lt-add-input" placeholder="买入价" style="max-width:90px">';
    html += '<button class="lt-add-btn" onclick="LongTermPortfolio._addFromInput()">添加</button>';
    html += '</div>';

    html += '</div></div>';

    overlay.innerHTML = html;
    document.body.appendChild(overlay);

    // 刷新价格
    this.refreshPrices().then(() => this._refreshListDisplay());
  },

  _closeManager() {
    const overlay = document.getElementById('ltModalOverlay');
    if (overlay) overlay.remove();
  },

  _addFromInput() {
    const codeInput = document.getElementById('ltAddCode');
    const priceInput = document.getElementById('ltAddPrice');
    let code = (codeInput?.value || '').trim();
    const price = parseFloat(priceInput?.value || 0);
    if (!code) { Utils.toast('请输入股票代码'); return; }

    // 规范化代码
    code = this._normalizeCode(code);
    if (!code) { Utils.toast('股票代码格式不正确'); return; }

    // 查询名称
    DataAPI.fetchQuote(code).then(q => {
      const name = q ? q.name : code;
      const success = this.addStock(code, name, price);
      if (success) {
        if (codeInput) codeInput.value = '';
        if (priceInput) priceInput.value = '';
        this._refreshListDisplay();
      }
    }).catch(() => {
      this.addStock(code, code, price);
      this._refreshListDisplay();
    });
  },

  _normalizeCode(code) {
    code = code.toLowerCase().replace(/\s/g, '');
    if (/^(sh|sz|bj)\d{6}$/.test(code)) return code;
    if (/^\d{6}$/.test(code)) {
      if (code.startsWith('6')) return 'sh' + code;
      if (code.startsWith('0') || code.startsWith('3')) return 'sz' + code;
      if (code.startsWith('8') || code.startsWith('4')) return 'bj' + code;
      return 'sh' + code;
    }
    return null;
  },

  _removeItem(code) {
    if (!confirm('确定要从持有池移除这只股票吗？')) return;
    this.removeStock(code);
    this._refreshListDisplay();
  },

  _editBuyPrice(code) {
    const list = this.getPortfolio();
    const item = list.find(s => s.code === code);
    if (!item) return;
    const newPrice = prompt('请输入买入价：', item.buyPrice || '');
    if (newPrice === null) return;
    const p = parseFloat(newPrice);
    if (isNaN(p) || p <= 0) { Utils.toast('价格无效'); return; }
    this.updateBuyPrice(code, p);
    this._refreshListDisplay();
  },

  _refreshListDisplay() {
    // 重新渲染列表
    const list = this.getPortfolio();
    const body = document.getElementById('ltListBody');
    if (!body) return;

    const totalReturn = this.getTotalReturn();
    const returnColor = totalReturn >= 0 ? '#ff5252' : '#00e676';

    // 更新汇总
    const parent = body.parentElement;
    const sumRow = parent.querySelector('.lt-summary-row');
    if (sumRow) {
      sumRow.innerHTML = '<div class="lt-summary-item"><div class="lt-summary-label">持仓数量</div><div class="lt-summary-val">' + list.length + '</div></div>' +
        '<div class="lt-summary-item"><div class="lt-summary-label">总盈亏率</div><div class="lt-summary-val" style="color:' + returnColor + '">' + (totalReturn >= 0 ? '+' : '') + totalReturn.toFixed(2) + '%</div></div>';
    }

    if (list.length === 0) {
      body.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:20px 0;font-size:12px">暂无持仓，快去添加看好的价值股吧</div>';
      return;
    }

    let html = '';
    list.forEach(s => {
      const curP = s.currentPrice || 0;
      const buyP = s.buyPrice || 0;
      let pnlStr = '--';
      let pnlClass = '';
      if (buyP > 0 && curP > 0) {
        const pnl = (curP - buyP) / buyP * 100;
        pnlStr = (pnl >= 0 ? '+' : '') + pnl.toFixed(2) + '%';
        pnlClass = pnl >= 0 ? 'up' : 'down';
      }
      html += '<div class="lt-item">';
      html += '<div class="lt-item-row1">';
      html += '<div class="lt-item-name" onclick="LongTermPortfolio._closeManager();App.analyzeStock(\'' + s.code + '\')">' + s.name + IndexMember.tagHtml(s.code) + '</div>';
      html += '<div class="lt-item-score">' + (s.score || '--') + '分</div>';
      html += '</div>';
      html += '<div class="lt-item-row2">';
      html += '<div class="lt-item-metric"><div class="lt-item-metric-label">买入价</div><div class="lt-item-metric-val">' + (buyP > 0 ? buyP.toFixed(2) : '未设置') + '</div></div>';
      html += '<div class="lt-item-metric"><div class="lt-item-metric-label">当前价</div><div class="lt-item-metric-val">' + (curP > 0 ? curP.toFixed(2) : '--') + '</div></div>';
      html += '<div class="lt-item-metric"><div class="lt-item-metric-label">盈亏</div><div class="lt-item-metric-val ' + pnlClass + '">' + pnlStr + '</div></div>';
      html += '</div>';
      html += '<div class="lt-item-actions">';
      html += '<button class="lt-btn" onclick="LongTermPortfolio._editBuyPrice(\'' + s.code + '\')">修改买入价</button>';
      html += '<button class="lt-btn lt-btn-danger" onclick="LongTermPortfolio._removeItem(\'' + s.code + '\')">移除</button>';
      html += '</div>';
      html += '</div>';
    });
    body.innerHTML = html;
  }
};

// ============================================================
// 14. RiskRadar - 全维度股票风险雷达（v4.4 P21）
// 四大维度：财务运营(25) + 资金交易(25) + 价格趋势(25) + 合规基本面(25)
// 纯前端，零Token，降级友好（任一维度数据缺失时优雅降级）
// ============================================================
const RiskRadar = {

  /** 风险等级定义 */
  LEVELS: {
    low:      { min: 80, label: '低风险',     icon: '🟢', color: '#00e676', bg: 'rgba(0,230,118,0.1)' },
    medium:   { min: 60, label: '中风险',     icon: '🟡', color: '#ffc107', bg: 'rgba(255,193,7,0.1)' },
    high:     { min: 40, label: '较高风险',   icon: '🟠', color: '#ff9800', bg: 'rgba(255,152,0,0.1)' },
    critical: { min: 0,  label: '高风险',     icon: '🔴', color: '#ff5252', bg: 'rgba(255,82,82,0.1)' }
  },

  DIM_NAMES: {
    financial: '💰 财务运营',
    capital:   '🔄 资金交易',
    price:     '📈 价格趋势',
    compliance:'🛡️ 合规基本面'
  },

  /**
   * 计算全维度风险评分（100分制）
   * @param {Object} quote - 行情对象
   * @param {Array} klines - K线数据 [{date,open,high,low,close,volume}]
   * @param {Object|Array} capitalFlow - 资金流向（fetchCapitalFlow 返回数组 或 fetchCapitalFlowStock 返回对象）
   * @param {Object|null} financials - 财务数据（fetchFinancials 返回）
   * @param {Object} opts - 附加选项 { sectorFlow: 板块资金流入 }
   * @returns {Object} { totalScore, level, levelInfo, dims, indicators, topRisks, summary }
   */
  calcRiskScore(quote, klines, capitalFlow, financials, opts) {
    opts = opts || {};
    const result = {
      totalScore: 50,
      level: 'medium',
      levelInfo: this.LEVELS.medium,
      dims: { financial: 12, capital: 12, price: 12, compliance: 12 },
      dimDetails: {},
      indicators: [],
      topRisks: [],
      summary: '风险数据不足'
    };

    if (!quote || quote.price <= 0) return result;

    // 维度1：财务与运营风险（25分）
    const dim1 = this._calcFinancialRisk(financials);
    // 维度2：资金与交易风险（25分）
    const dim2 = this._calcCapitalRisk(capitalFlow, quote, klines);
    // 维度3：价格与趋势风险（25分）
    const dim3 = this._calcPriceRisk(klines, quote);
    // 维度4：合规与基本面风险（25分）
    const dim4 = this._calcComplianceRisk(quote, opts.sectorFlow);

    const total = dim1.score + dim2.score + dim3.score + dim4.score;
    result.dims = { financial: dim1.score, capital: dim2.score, price: dim3.score, compliance: dim4.score };
    result.dimDetails = { financial: dim1, capital: dim2, price: dim3, compliance: dim4 };
    result.totalScore = Math.round(Math.max(0, Math.min(100, total)));

    // 风险等级
    if (result.totalScore >= 80) { result.level = 'low'; result.levelInfo = this.LEVELS.low; }
    else if (result.totalScore >= 60) { result.level = 'medium'; result.levelInfo = this.LEVELS.medium; }
    else if (result.totalScore >= 40) { result.level = 'high'; result.levelInfo = this.LEVELS.high; }
    else { result.level = 'critical'; result.levelInfo = this.LEVELS.critical; }

    // 汇总所有指标
    result.indicators = [].concat(dim1.indicators || [], dim2.indicators || [], dim3.indicators || [], dim4.indicators || []);

    // 提取TOP3风险点（得分最低的3个指标）
    const sorted = result.indicators
      .filter(ind => ind.score !== null && ind.maxScore > 0)
      .sort((a, b) => (a.score / a.maxScore) - (b.score / b.maxScore));
    result.topRisks = sorted.slice(0, 3).map(ind => ({
      name: ind.name,
      score: ind.score,
      maxScore: ind.maxScore,
      status: ind.status,
      desc: ind.desc || '',
      riskLevel: ind.riskLevel
    }));

    // 一句话总结
    result.summary = this._genSummary(result);

    return result;
  },

  /** 快速风险评估（仅用quote数据，用于榜单徽标） */
  quickRiskLevel(quote) {
    if (!quote || quote.price <= 0) return { level: 'medium', icon: '🟡', score: 50 };
    let score = 50;
    const name = quote.name || '';
    // ST一票否决
    if (/[*Ｓ]*ST/i.test(name)) return { level: 'critical', icon: '🔴', score: 10 };
    // PE
    const pe = quote.pe || 0;
    if (pe > 100 || pe < 0) score -= 8;
    else if (pe > 50) score -= 4;
    else if (pe < 15 && pe > 0) score += 5;
    // PB
    const pb = quote.pb || 0;
    if (pb > 8) score -= 4;
    else if (pb > 4) score -= 2;
    else if (pb > 0 && pb < 1) score += 5;
    // 市值
    const mc = quote.marketCap || 0;
    if (mc < 30) score -= 5;
    else if (mc < 50) score -= 3;
    else if (mc > 500) score += 3;
    // 换手异常
    const tr = quote.turnover || 0;
    if (tr > 15) score -= 3;
    else if (tr > 8) score -= 1;
    // 大幅涨跌
    const chg = Math.abs(quote.changePct || 0);
    if (chg > 9) score -= 3;

    score = Math.max(0, Math.min(100, score));
    if (score >= 80) return { level: 'low', icon: '🟢', score };
    if (score >= 60) return { level: 'medium', icon: '🟡', score };
    if (score >= 40) return { level: 'high', icon: '🟠', score };
    return { level: 'critical', icon: '🔴', score };
  },

  // ===== 维度1：财务与运营风险（25分） =====
  _calcFinancialRisk(fin) {
    const indicators = [];
    let score = 0;
    const maxTotal = 25;
    const hasData = fin && (fin.debtRatio !== null || fin.roe !== null || fin.revGrowth !== null || fin.grossMargin !== null);

    if (!hasData) {
      // 无财务数据时给中间分
      return { score: 12, indicators: [], maxScore: maxTotal, dataAvailable: false };
    }

    // 1.1 资产负债率（5分）
    if (fin.debtRatio !== null && fin.debtRatio !== undefined) {
      const v = fin.debtRatio;
      let s, status, risk;
      if (v < 30) { s = 5; status = '优'; risk = 'low'; }
      else if (v < 50) { s = 4; status = '良好'; risk = 'low'; }
      else if (v < 60) { s = 3; status = '一般'; risk = 'medium'; }
      else if (v < 70) { s = 2; status = '警示'; risk = 'high'; }
      else { s = 0; status = '高危'; risk = 'critical'; }
      score += s;
      indicators.push({ name: '资产负债率', value: v.toFixed(1) + '%', score: s, maxScore: 5, status, riskLevel: risk, desc: v >= 70 ? '负债率超70%，债务压力大' : v >= 60 ? '负债率偏高，需关注偿债能力' : '' });
    }

    // 1.2 净资产现金含量（5分）= 每股经营现金流 / 每股净资产 或 经营现金流/净利润
    if (fin.ocfps !== null && fin.ocfps !== undefined && fin.bps !== null && fin.bps !== undefined && fin.bps > 0) {
      const v = fin.ocfps / fin.bps; // 简化：每股经营现金流/每股净资产
      let s, status, risk;
      if (v > 0.15) { s = 5; status = '优'; risk = 'low'; }
      else if (v > 0.10) { s = 4; status = '良好'; risk = 'low'; }
      else if (v > 0.05) { s = 3; status = '一般'; risk = 'medium'; }
      else if (v > 0) { s = 1; status = '警示'; risk = 'high'; }
      else { s = 0; status = '高危'; risk = 'critical'; }
      score += s;
      indicators.push({ name: '现金含量', value: v.toFixed(3), score: s, maxScore: 5, status, riskLevel: risk, desc: v <= 0 ? '盈利未转化为现金，质量堪忧' : '' });
    } else if (fin.cashToRevenue !== null && fin.cashToRevenue !== undefined) {
      // 用经营现金流/营收作为替代
      const v = fin.cashToRevenue;
      let s, status, risk;
      if (v > 15) { s = 5; status = '优'; risk = 'low'; }
      else if (v > 10) { s = 4; status = '良好'; risk = 'low'; }
      else if (v > 5) { s = 3; status = '一般'; risk = 'medium'; }
      else if (v > 0) { s = 1; status = '警示'; risk = 'high'; }
      else { s = 0; status = '高危'; risk = 'critical'; }
      score += s;
      indicators.push({ name: '现金流/营收', value: v.toFixed(1) + '%', score: s, maxScore: 5, status, riskLevel: risk, desc: '' });
    }

    // 1.3 营收同比增速（5分）
    if (fin.revGrowth !== null && fin.revGrowth !== undefined) {
      const v = fin.revGrowth;
      let s, status, risk;
      if (v > 20) { s = 5; status = '优'; risk = 'low'; }
      else if (v > 10) { s = 4; status = '良好'; risk = 'low'; }
      else if (v > 0) { s = 3; status = '一般'; risk = 'medium'; }
      else if (v > -20) { s = 2; status = '警示'; risk = 'high'; }
      else { s = 0; status = '高危'; risk = 'critical'; }
      score += s;
      indicators.push({ name: '营收增速', value: v.toFixed(1) + '%', score: s, maxScore: 5, status, riskLevel: risk, desc: v < -20 ? '营收大幅下滑，经营恶化' : v < 0 ? '营收同比负增长' : '' });
    }

    // 1.4 毛利率水平（5分）
    if (fin.grossMargin !== null && fin.grossMargin !== undefined) {
      const v = fin.grossMargin;
      let s, status, risk;
      if (v > 40) { s = 5; status = '优'; risk = 'low'; }
      else if (v > 20) { s = 4; status = '良好'; risk = 'low'; }
      else if (v > 10) { s = 3; status = '一般'; risk = 'medium'; }
      else if (v > 0) { s = 2; status = '警示'; risk = 'high'; }
      else { s = 0; status = '高危'; risk = 'critical'; }
      score += s;
      indicators.push({ name: '毛利率', value: v.toFixed(1) + '%', score: s, maxScore: 5, status, riskLevel: risk, desc: v < 10 ? '毛利率偏低，护城河弱' : '' });
    }

    // 1.5 ROE稳定性（5分）
    if (fin.roe !== null && fin.roe !== undefined) {
      const v = fin.roe;
      const prevRoe = fin.prevProfitGrowth; // 用利润增速估算ROE变化方向
      let s, status, risk;
      if (v > 15) { s = 5; status = '优'; risk = 'low'; }
      else if (v > 10) { s = 4; status = '良好'; risk = 'low'; }
      else if (v > 5) { s = 3; status = '一般'; risk = 'medium'; }
      else if (v > 0) { s = 2; status = '警示'; risk = 'high'; }
      else { s = 0; status = '高危'; risk = 'critical'; }
      // 若ROE大幅下滑额外扣分
      if (prevRoe !== null && prevRoe !== undefined && prevRoe < -30) {
        s = Math.max(0, s - 1);
      }
      score += s;
      indicators.push({ name: 'ROE', value: v.toFixed(1) + '%', score: s, maxScore: 5, status, riskLevel: risk, desc: v < 5 ? 'ROE偏低，盈利能力不足' : '' });
    }

    // 按比例缩放到25分
    const actualMax = indicators.reduce((sum, ind) => sum + ind.maxScore, 0) || 25;
    const normalizedScore = actualMax > 0 ? Math.round(score / actualMax * 25) : 12;

    return { score: normalizedScore, indicators, maxScore: maxTotal, dataAvailable: true };
  },

  // ===== 维度2：资金与交易风险（25分） =====
  _calcCapitalRisk(capitalFlow, quote, klines) {
    const indicators = [];
    let score = 0;
    const maxTotal = 25;

    // 解析资金流数据
    let flows = [];
    if (Array.isArray(capitalFlow)) {
      flows = capitalFlow;
    } else if (capitalFlow && capitalFlow.flows) {
      flows = capitalFlow.flows;
    }

    const hasFlowData = flows.length > 0;

    if (hasFlowData) {
      // 2.1 主力资金连续方向（5分）
      const mainFlows = flows.map(f => f.mainIn || f.main || 0);
      const recent = mainFlows.slice(-5);
      let consecOut = 0, consecIn = 0;
      for (let i = recent.length - 1; i >= 0; i--) {
        if (recent[i] < 0) { if (consecIn === 0) consecOut++; else break; }
        else if (recent[i] > 0) { if (consecOut === 0) consecIn++; else break; }
        else break;
      }
      let s;
      if (consecIn >= 3) s = 5;
      else if (consecIn >= 1) s = 4;
      else if (consecOut <= 1 && consecIn === 0) s = 3;
      else if (consecOut >= 5) s = 0;
      else if (consecOut >= 3) s = 1;
      else s = 2;
      score += s;
      const flowDesc = consecOut >= 3 ? `主力连续${consecOut}日净流出` : consecIn >= 2 ? `主力连续${consecIn}日净流入` : '主力资金方向不明';
      indicators.push({ name: '主力资金方向', value: flowDesc, score: s, maxScore: 5, status: s >= 4 ? '优' : s >= 3 ? '一般' : s >= 2 ? '警示' : '高危', riskLevel: s >= 4 ? 'low' : s >= 3 ? 'medium' : s >= 2 ? 'high' : 'critical', desc: consecOut >= 5 ? '主力持续大额出逃，高度警惕' : consecOut >= 3 ? '主力连续流出，资金面恶化' : '' });

      // 2.2 大单净流出比例（5分）
      const todayMain = mainFlows[mainFlows.length - 1] || 0;
      const amount = (quote.amount || 0) * 1e4; // 万元转元
      const ratio = amount > 0 ? (todayMain / amount * 100) : 0;
      let s2;
      if (ratio > 3) s2 = 5;
      else if (ratio > 0) s2 = 4;
      else if (ratio > -1) s2 = 3;
      else if (ratio > -3) s2 = 2;
      else s2 = 0;
      score += s2;
      indicators.push({ name: '主力净流入比', value: ratio.toFixed(1) + '%', score: s2, maxScore: 5, status: s2 >= 4 ? '优' : s2 >= 3 ? '一般' : s2 >= 2 ? '警示' : '高危', riskLevel: s2 >= 4 ? 'low' : s2 >= 3 ? 'medium' : s2 >= 2 ? 'high' : 'critical', desc: ratio < -3 ? '主力大额净流出，抛压沉重' : '' });
    }

    // 2.3 换手率异常（5分）
    if (klines && klines.length >= 20 && quote.turnover > 0) {
      // 从K线估算20日平均成交量作为基准（K线volume单位是手）
      const recentVols = klines.slice(-20).map(k => k.volume);
      const avgVol = recentVols.reduce((a, b) => a + b, 0) / 20;
      const todayVol = klines[klines.length - 1].volume;
      const volRatio = avgVol > 0 ? todayVol / avgVol : 1;
      const priceDown = (klines[klines.length - 1].close < klines[klines.length - 2].close);

      let s;
      if (volRatio >= 0.7 && volRatio <= 1.3) s = 5;
      else if (volRatio > 1.3 && volRatio <= 1.5) s = 4;
      else if (volRatio > 1.5 && volRatio <= 2) s = 3;
      else if (volRatio > 2 && volRatio <= 3) s = 1;
      else if (volRatio > 3 && priceDown) s = 0;
      else s = 2;
      score += s;
      indicators.push({ name: '换手异常度', value: volRatio.toFixed(1) + '倍', score: s, maxScore: 5, status: s >= 4 ? '优' : s >= 3 ? '一般' : s >= 2 ? '警示' : '高危', riskLevel: s >= 4 ? 'low' : s >= 3 ? 'medium' : s >= 2 ? 'high' : 'critical', desc: volRatio > 3 && priceDown ? '放量下跌，主力出货迹象' : volRatio > 2 ? '换手异常放大，注意风险' : '' });
    }

    // 2.4 5日振幅波动（5分）
    if (klines && klines.length >= 5) {
      const recent5 = klines.slice(-5);
      const maxH = Math.max(...recent5.map(k => k.high));
      const minL = Math.min(...recent5.map(k => k.low));
      const base = klines[klines.length - 6] ? klines[klines.length - 6].close : recent5[0].open;
      const amplitude5d = base > 0 ? (maxH - minL) / base * 100 : 0;

      let s;
      if (amplitude5d < 5) s = 5;
      else if (amplitude5d < 10) s = 4;
      else if (amplitude5d < 15) s = 3;
      else if (amplitude5d < 25) s = 2;
      else s = 0;
      score += s;
      indicators.push({ name: '5日振幅', value: amplitude5d.toFixed(1) + '%', score: s, maxScore: 5, status: s >= 4 ? '优' : s >= 3 ? '一般' : s >= 2 ? '警示' : '高危', riskLevel: s >= 4 ? 'low' : s >= 3 ? 'medium' : s >= 2 ? 'high' : 'critical', desc: amplitude5d > 25 ? '近期剧烈震荡，风险极高' : '' });
    }

    // 2.5 量价背离（5分）
    if (klines && klines.length >= 5) {
      const last = klines[klines.length - 1];
      const prev = klines[klines.length - 2];
      const priceUp = last.close > prev.close;
      const volUp = last.volume > prev.volume;
      const priceChg = Math.abs((last.close - prev.close) / prev.close * 100);
      const volChg = Math.abs((last.volume - prev.volume) / (prev.volume || 1) * 100);

      let s;
      if ((priceUp && volUp) || (!priceUp && !volUp)) s = 5; // 量价配合
      else if (priceChg < 2 || volChg < 20) s = 4; // 波动小，轻微背离
      else if ((priceUp && !volUp && priceChg > 3) || (!priceUp && volUp && volChg > 50)) s = 2; // 明显背离
      else s = 0; // 严重背离
      score += s;
      const vpDesc = (priceUp && !volUp) ? '价涨量缩' : (!priceUp && volUp) ? '价跌量增' : '量价配合';
      indicators.push({ name: '量价关系', value: vpDesc, score: s, maxScore: 5, status: s >= 4 ? '优' : s >= 2 ? '一般' : '高危', riskLevel: s >= 4 ? 'low' : s >= 2 ? 'medium' : 'critical', desc: s <= 2 ? '量价明显背离，趋势存疑' : '' });
    }

    // 按比例缩放到25分
    const actualMax = indicators.reduce((sum, ind) => sum + ind.maxScore, 0) || 25;
    const normalizedScore = actualMax > 0 ? Math.round(score / actualMax * 25) : 12;

    return { score: normalizedScore, indicators, maxScore: maxTotal, dataAvailable: hasFlowData || (klines && klines.length >= 5) };
  },

  // ===== 维度3：价格与趋势风险（25分） =====
  _calcPriceRisk(klines, quote) {
    const indicators = [];
    let score = 0;
    const maxTotal = 25;

    if (!klines || klines.length < 10) {
      return { score: 12, indicators: [], maxScore: maxTotal, dataAvailable: false };
    }

    const price = quote.price || (klines.length > 0 ? klines[klines.length - 1].close : 0);
    const closes = klines.map(k => k.close);

    // 3.1 相对年线位置（5分）— MA250或最长可用MA
    const maLen = Math.min(250, closes.length);
    const maLong = closes.slice(-maLen).reduce((a, b) => a + b, 0) / maLen;
    const deviation = maLong > 0 ? (price / maLong - 1) * 100 : 0;

    let s;
    if (deviation > 0 && deviation < 30) s = 5;
    else if (deviation >= 30) s = 4; // 偏离大但也有风险
    else if (deviation >= -5 && deviation <= 0) s = 3;
    else if (deviation >= -10 && deviation < -5) s = 2;
    else s = 0;
    score += s;
    indicators.push({ name: '年线位置', value: (deviation >= 0 ? '+' : '') + deviation.toFixed(1) + '%', score: s, maxScore: 5, status: s >= 4 ? '优' : s >= 3 ? '一般' : s >= 2 ? '警示' : '高危', riskLevel: s >= 4 ? 'low' : s >= 3 ? 'medium' : s >= 2 ? 'high' : 'critical', desc: deviation < -20 ? '股价远低于年线，深度套牢区' : '' });

    // 3.2 均线系统排列（5分）
    const ma5 = closes.slice(-5).reduce((a, b) => a + b, 0) / Math.min(5, closes.length);
    const ma10 = closes.slice(-10).reduce((a, b) => a + b, 0) / Math.min(10, closes.length);
    const ma20 = closes.slice(-20).reduce((a, b) => a + b, 0) / Math.min(20, closes.length);
    const ma60 = closes.length >= 60 ? closes.slice(-60).reduce((a, b) => a + b, 0) / 60 : ma20;

    // 多头排列：MA5>MA10>MA20>MA60
    let bullCount = 0;
    if (ma5 > ma10) bullCount++;
    if (ma10 > ma20) bullCount++;
    if (ma20 > ma60) bullCount++;
    if (price > ma5) bullCount++;

    let s2;
    if (bullCount >= 4) s2 = 5; // 完美多头
    else if (bullCount === 3) s2 = 4;
    else if (bullCount === 2) s2 = 3;
    else if (bullCount === 1) s2 = 2;
    else s2 = 0; // 空头排列
    score += s2;
    const arrDesc = bullCount >= 4 ? '多头排列' : bullCount >= 3 ? '偏多' : bullCount >= 2 ? '混合' : bullCount === 1 ? '偏空' : '空头排列';
    indicators.push({ name: '均线排列', value: arrDesc, score: s2, maxScore: 5, status: s2 >= 4 ? '优' : s2 >= 3 ? '一般' : s2 >= 2 ? '警示' : '高危', riskLevel: s2 >= 4 ? 'low' : s2 >= 3 ? 'medium' : s2 >= 2 ? 'high' : 'critical', desc: bullCount <= 1 ? '均线空头排列，趋势向下' : '' });

    // 3.3 近30日最大回撤（5分）
    const recent30 = closes.slice(-Math.min(30, closes.length));
    let maxDD = 0;
    let peak = recent30[0];
    for (let i = 1; i < recent30.length; i++) {
      if (recent30[i] > peak) peak = recent30[i];
      const dd = (peak - recent30[i]) / peak * 100;
      if (dd > maxDD) maxDD = dd;
    }

    let s3;
    if (maxDD < 5) s3 = 5;
    else if (maxDD < 10) s3 = 4;
    else if (maxDD < 20) s3 = 3;
    else if (maxDD < 30) s3 = 1;
    else s3 = 0;
    score += s3;
    indicators.push({ name: '30日最大回撤', value: maxDD.toFixed(1) + '%', score: s3, maxScore: 5, status: s3 >= 4 ? '优' : s3 >= 3 ? '一般' : s3 >= 1 ? '警示' : '高危', riskLevel: s3 >= 4 ? 'low' : s3 >= 3 ? 'medium' : s3 >= 1 ? 'high' : 'critical', desc: maxDD > 30 ? '回撤超30%，极端风险' : maxDD > 20 ? '回撤较大，下行风险显著' : '' });

    // 3.4 支撑位距离（5分）— 用MA60近似
    const supportDist = ma60 > 0 ? (price / ma60 - 1) * 100 : 0;
    let s4;
    if (supportDist > 10) s4 = 5;
    else if (supportDist > 0) s4 = 4;
    else if (supportDist > -3) s4 = 2;
    else if (supportDist > -10) s4 = 1;
    else s4 = 0;
    score += s4;
    indicators.push({ name: '支撑距离', value: (supportDist >= 0 ? '+' : '') + supportDist.toFixed(1) + '%', score: s4, maxScore: 5, status: s4 >= 4 ? '优' : s4 >= 2 ? '一般' : s4 >= 1 ? '警示' : '高危', riskLevel: s4 >= 4 ? 'low' : s4 >= 2 ? 'medium' : s4 >= 1 ? 'high' : 'critical', desc: supportDist < -10 ? '已跌破支撑位，技术面破位' : '' });

    // 3.5 波动率（5分）— 20日标准差/均值
    if (closes.length >= 20) {
      const recent20 = closes.slice(-20);
      const mean = recent20.reduce((a, b) => a + b, 0) / 20;
      const variance = recent20.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / 20;
      const stdDev = Math.sqrt(variance);
      const cv = mean > 0 ? (stdDev / mean * 100) : 0;

      let s5;
      if (cv < 2) s5 = 5;
      else if (cv < 3) s5 = 4;
      else if (cv < 5) s5 = 3;
      else if (cv < 7) s5 = 1;
      else s5 = 0;
      score += s5;
      indicators.push({ name: '波动率', value: cv.toFixed(2) + '%', score: s5, maxScore: 5, status: s5 >= 4 ? '优' : s5 >= 3 ? '一般' : s5 >= 1 ? '警示' : '高危', riskLevel: s5 >= 4 ? 'low' : s5 >= 3 ? 'medium' : s5 >= 1 ? 'high' : 'critical', desc: cv > 7 ? '波动极大，风险极高' : '' });
    }

    const actualMax = indicators.reduce((sum, ind) => sum + ind.maxScore, 0) || 25;
    const normalizedScore = actualMax > 0 ? Math.round(score / actualMax * 25) : 12;

    return { score: normalizedScore, indicators, maxScore: maxTotal, dataAvailable: true };
  },

  // ===== 维度4：合规与基本面风险（25分） =====
  _calcComplianceRisk(quote, sectorFlow) {
    const indicators = [];
    let score = 0;
    const maxTotal = 25;
    const name = quote.name || '';

    // 4.1 ST/退市风险（8分，一票否决）
    const isST = /[*Ｓ]*ST/i.test(name);
    if (isST) {
      indicators.push({ name: 'ST风险', value: 'ST股', score: 0, maxScore: 8, status: '高危', riskLevel: 'critical', desc: 'ST/*ST股票，存在退市风险' });
      // ST一票否决：直接低分
      return { score: 3, indicators, maxScore: maxTotal, dataAvailable: true, isST: true };
    } else {
      score += 8;
      indicators.push({ name: 'ST风险', value: '正常', score: 8, maxScore: 8, status: '优', riskLevel: 'low', desc: '' });
    }

    // 4.2 市盈率合理性（5分）
    const pe = quote.pe || 0;
    if (pe > 0) {
      let s;
      if (pe <= 15) s = 5;
      else if (pe <= 30) s = 4;
      else if (pe <= 50) s = 3;
      else if (pe <= 100) s = 1;
      else s = 0;
      score += s;
      indicators.push({ name: '市盈率PE', value: pe.toFixed(1), score: s, maxScore: 5, status: s >= 4 ? '优' : s >= 3 ? '一般' : s >= 1 ? '警示' : '高危', riskLevel: s >= 4 ? 'low' : s >= 3 ? 'medium' : s >= 1 ? 'high' : 'critical', desc: pe > 100 ? 'PE超100倍，估值泡沫严重' : pe > 50 ? '估值偏高' : '' });
    } else if (pe < 0) {
      // 亏损
      indicators.push({ name: '市盈率PE', value: '亏损', score: 0, maxScore: 5, status: '高危', riskLevel: 'critical', desc: '公司亏损，基本面恶化' });
    }
    // pe=0 不加分

    // 4.3 市净率安全性（5分）
    const pb = quote.pb || 0;
    if (pb > 0) {
      let s;
      if (pb < 1) s = 5;
      else if (pb < 2) s = 4;
      else if (pb < 4) s = 3;
      else if (pb < 8) s = 1;
      else s = 0;
      score += s;
      indicators.push({ name: '市净率PB', value: pb.toFixed(2), score: s, maxScore: 5, status: s >= 4 ? '优' : s >= 3 ? '一般' : s >= 1 ? '警示' : '高危', riskLevel: s >= 4 ? 'low' : s >= 3 ? 'medium' : s >= 1 ? 'high' : 'critical', desc: pb > 8 ? 'PB极高，资产溢价过大' : '' });
    }

    // 4.4 市值规模风险（3分）
    const mc = quote.marketCap || 0;
    if (mc > 0) {
      let s;
      if (mc > 500) s = 3;
      else if (mc > 100) s = 2.5;
      else if (mc > 50) s = 2;
      else if (mc > 30) s = 1;
      else s = 0;
      score += s;
      indicators.push({ name: '市值规模', value: mc.toFixed(0) + '亿', score: s, maxScore: 3, status: s >= 2.5 ? '优' : s >= 2 ? '一般' : s >= 1 ? '警示' : '高危', riskLevel: s >= 2.5 ? 'low' : s >= 2 ? 'medium' : s >= 1 ? 'high' : 'critical', desc: mc < 30 ? '小市值股票，流动性差' : '' });
    }

    // 4.5 行业风险（4分）— 基于板块资金流向
    if (sectorFlow !== undefined && sectorFlow !== null) {
      let s;
      if (sectorFlow > 0) s = 4;
      else if (sectorFlow > -0.5e8) s = 3;
      else if (sectorFlow > -2e8) s = 2;
      else s = 1;
      score += s;
      indicators.push({ name: '板块资金', value: sectorFlow > 0 ? '净流入' : '净流出', score: s, maxScore: 4, status: s >= 3 ? '优' : s >= 2 ? '一般' : '警示', riskLevel: s >= 3 ? 'low' : s >= 2 ? 'medium' : 'high', desc: sectorFlow < -2e8 ? '板块资金大幅流出，行业承压' : '' });
    }

    const actualMax = indicators.reduce((sum, ind) => sum + ind.maxScore, 0) || 25;
    const normalizedScore = actualMax > 0 ? Math.round(score / actualMax * 25) : 12;

    return { score: normalizedScore, indicators, maxScore: maxTotal, dataAvailable: true };
  },

  /** 生成一句话总结 */
  _genSummary(result) {
    const s = result.totalScore;
    const lvl = result.levelInfo;
    const risks = result.topRisks;
    let text = `综合风险评分${s}分（${lvl.label}），`;

    if (s >= 80) {
      text += '整体风险可控，各项指标表现稳健';
    } else if (s >= 60) {
      text += '存在一定风险因素，需持续关注';
    } else if (s >= 40) {
      text += '风险因素较多，建议谨慎对待';
    } else {
      text += '风险信号密集，建议高度警惕';
    }

    if (risks.length > 0) {
      text += '。主要风险点：' + risks.map(r => r.name + (r.desc ? '（' + r.desc + '）' : '')).join('、');
    }

    return text;
  },

  /** 获取板块资金流向（从缓存的板块排行中查找） */
  getSectorFlowForStock(quote) {
    try {
      const industry = quote.industry || '';
      const sectorInfo = CONFIG.SECTORS[quote.code];
      const sectorName = industry || (sectorInfo ? sectorInfo.name : '');
      if (!sectorName) return null;

      // 从DataAPI缓存中查找板块排行数据
      const cache = DataAPI._cache || {};
      for (const key of Object.keys(cache)) {
        if (key.startsWith('sectorRank_')) {
          const data = cache[key];
          if (data && data.value && Array.isArray(data.value)) {
            const match = data.value.find(s => s.name === sectorName || s.name.includes(sectorName));
            if (match) return match.mainFlow || 0;
          }
        }
      }
    } catch (e) { /* ignore */ }
    return null;
  }
};

// ============================================================
// v5.10: ReportCalendar - 财报披露期日历（A股法定披露期）
// ============================================================
const ReportCalendar = {
  // A股法定披露期规则
  _WINDOWS: [
    { key: 'annual',   name: '年报',   startMonth: 1,  startDay: 1,  endMonth: 4,  endDay: 30 },
    { key: 'q1',       name: '一季报', startMonth: 4,  startDay: 1,  endMonth: 4,  endDay: 30 },
    { key: 'semi',     name: '半年报', startMonth: 7,  startDay: 1,  endMonth: 8,  endDay: 31 },
    { key: 'q3',       name: '三季报', startMonth: 10, startDay: 1,  endMonth: 10, endDay: 31 }
  ],

  /** 辅助：计算距某月某日的自然天数（可为负） */
  _daysTo(month, day, fromDate) {
    const y = fromDate.getFullYear();
    let target = new Date(y, month - 1, day);
    // 如果今年已过该日期，推到明年
    if (target < new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate())) {
      target = new Date(y + 1, month - 1, day);
    }
    const diff = target - new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
    return Math.round(diff / 86400000);
  },

  /** 辅助：检查 date 是否在某披露窗口内 */
  _isInWindow(win, date) {
    const m = date.getMonth() + 1;
    const d = date.getDate();
    const startVal = m * 100 + d;
    const winStart = win.startMonth * 100 + win.startDay;
    const winEnd = win.endMonth * 100 + win.endDay;
    return startVal >= winStart && startVal <= winEnd;
  },

  /** 辅助：计算披露窗口内距截止日的天数 */
  _daysLeftInWindow(win, date) {
    const y = date.getFullYear();
    const endDate = new Date(y, win.endMonth - 1, win.endDay);
    const today = new Date(y, date.getMonth(), date.getDate());
    return Math.max(0, Math.round((endDate - today) / 86400000));
  },

  /** 获取当前财报日历状态
   *  返回：{ phase, startDate, endDate, daysLeft, isInWindow, alsoIn, nextReport, nextWindowStart, daysToNext } */
  getStatus(date) {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
      date = new Date();
    }

    // 找出当前处于哪些披露窗口
    const activeWindows = this._WINDOWS.filter(w => this._isInWindow(w, date));

    // 披露期重叠时（1-4月年报+一季报），优先显示年报
    let primary = null;
    let alsoIn = null;
    if (activeWindows.length > 0) {
      // 优先级：年报 > 一季报 > 半年报 > 三季报
      const priority = { annual: 4, q1: 3, semi: 2, q3: 1 };
      activeWindows.sort((a, b) => (priority[b.key] || 0) - (priority[a.key] || 0));
      primary = activeWindows[0];
      if (activeWindows.length > 1) {
        alsoIn = activeWindows[1].name;
      }
    }

    if (primary) {
      const startStr = primary.startMonth + '/' + primary.startDay;
      const endStr = primary.endMonth + '/' + primary.endDay;
      const daysLeft = this._daysLeftInWindow(primary, date);
      // 计算下一个披露期
      const nextInfo = this._findNextWindow(date);
      return {
        phase: primary.name + '披露期',
        startDate: startStr,
        endDate: endStr,
        daysLeft: daysLeft,
        isInWindow: true,
        alsoIn: alsoIn,
        nextReport: nextInfo.name,
        nextWindowStart: nextInfo.startStr,
        daysToNext: nextInfo.daysToNext
      };
    }

    // 不在披露期内
    const nextInfo = this._findNextWindow(date);
    return {
      phase: '披露期外',
      startDate: '',
      endDate: '',
      daysLeft: 0,
      isInWindow: false,
      alsoIn: null,
      nextReport: nextInfo.name,
      nextWindowStart: nextInfo.startStr,
      daysToNext: nextInfo.daysToNext
    };
  },

  /** 查找距当前日期最近的下一个披露窗口 */
  _findNextWindow(date) {
    let minDays = Infinity;
    let nearest = this._WINDOWS[0]; // 默认年报
    for (const win of this._WINDOWS) {
      const d = this._daysTo(win.startMonth, win.startDay, date);
      // 如果当前就在窗口内，跳过（应已由 primary 处理）
      if (this._isInWindow(win, date)) continue;
      if (d > 0 && d < minDays) {
        minDays = d;
        nearest = win;
      }
    }
    // 如果所有窗口都在今年已过（12月），返回明年最近的
    if (minDays === Infinity) {
      for (const win of this._WINDOWS) {
        const d = this._daysTo(win.startMonth, win.startDay, date);
        if (d < minDays) {
          minDays = d;
          nearest = win;
        }
      }
    }
    return {
      name: nearest.name,
      startStr: nearest.startMonth + '/' + nearest.startDay,
      daysToNext: minDays
    };
  }
};

// ============================================================
// v5.7: SelfCheck - APP内置功能自检面板
// ============================================================
const SelfCheck = {
  _overlay: null,
  _results: [],
  _summaryEl: null,
  _listEl: null,
  _btnStart: null,
  _btnDiag: null,

  open() {
    if (this._overlay) { this._overlay.remove(); this._overlay = null; }
    const overlay = document.createElement('div');
    overlay.id = 'selfcheck-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;padding:12px';
    overlay.innerHTML = `
      <div class="modal-card" style="width:100%;max-width:520px;max-height:85vh;display:flex;flex-direction:column;background:var(--bg-card,#1a1a2e);border-radius:12px;overflow:hidden">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid var(--border-divider,rgba(255,255,255,0.08))">
          <h3 style="margin:0;font-size:16px;color:var(--text-primary,#e0e0e0)">🔧 功能自检</h3>
          <button onclick="SelfCheck.close()" style="background:none;border:none;color:var(--text-muted,#888);font-size:20px;cursor:pointer;padding:0 4px">✕</button>
        </div>
        <div style="padding:12px 16px;flex:1;overflow-y:auto">
          <div id="selfcheck-summary" style="font-size:13px;color:var(--text-secondary,#aaa);margin-bottom:10px;text-align:center">点击「开始检测」检查所有数据源和功能模块</div>
          <div id="selfcheck-list" style="font-size:12px"></div>
        </div>
        <div style="padding:10px 16px;border-top:1px solid var(--border-divider,rgba(255,255,255,0.08));display:flex;gap:8px;flex-wrap:wrap">
          <button id="selfcheck-btn-start" onclick="SelfCheck.run()" style="flex:1;padding:8px;border-radius:8px;border:none;background:var(--accent,#4a9eff);color:#fff;font-size:13px;cursor:pointer">▶ 开始检测</button>
          <button onclick="SelfCheck.copyReport()" style="flex:1;padding:8px;border-radius:8px;border:1px solid var(--border-divider,rgba(255,255,255,0.15));background:transparent;color:var(--text-secondary,#aaa);font-size:13px;cursor:pointer">📋 复制报告</button>
          <button id="selfcheck-btn-diag" onclick="SelfCheck.diagnoseQuoteChain()" style="flex:1 0 100%;padding:8px;border-radius:8px;border:1px solid var(--border-divider,rgba(255,255,255,0.15));background:transparent;color:var(--text-secondary,#aaa);font-size:13px;cursor:pointer">🩺 行情链路诊断</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    this._overlay = overlay;
    this._summaryEl = overlay.querySelector('#selfcheck-summary');
    this._listEl = overlay.querySelector('#selfcheck-list');
    this._btnStart = overlay.querySelector('#selfcheck-btn-start');
    this._btnDiag = overlay.querySelector('#selfcheck-btn-diag');
    this._results = [];
  },

  close() {
    if (this._overlay) { this._overlay.remove(); this._overlay = null; }
  },

  _addItem(idx, name, status, timeMs, note) {
    const icons = { pass: '✅', warn: '⚠️', fail: '❌' };
    const colors = { pass: '#4caf50', warn: '#ff9800', fail: '#f44336' };
    const el = document.getElementById('selfcheck-item-' + idx);
    if (el) {
      el.innerHTML = `<span style="color:${colors[status]}">${icons[status]}</span> ${name} <span style="color:var(--text-muted,#888);font-size:11px">(${timeMs}ms)</span> ${note ? '<span style="color:var(--text-muted,#888);font-size:11px">— ' + note + '</span>' : ''}`;
    }
  },

  _updateSummary() {
    const pass = this._results.filter(r => r.status === 'pass').length;
    const warn = this._results.filter(r => r.status === 'warn').length;
    const fail = this._results.filter(r => r.status === 'fail').length;
    const total = this._results.length;
    if (this._summaryEl) {
      this._summaryEl.innerHTML = `检测完成：<span style="color:#4caf50">${pass}通过</span> / <span style="color:#ff9800">${warn}降级</span> / <span style="color:#f44336">${fail}失败</span>（共${total}项）`;
    }
  },

  async _runOne(idx, name, fn, timeoutMs) {
    timeoutMs = timeoutMs || 30000;
    // 预渲染占位
    if (this._listEl) {
      const div = document.createElement('div');
      div.id = 'selfcheck-item-' + idx;
      div.style.cssText = 'padding:6px 0;border-bottom:1px solid var(--border-divider,rgba(255,255,255,0.05))';
      div.textContent = '⏳ ' + name + ' ...';
      this._listEl.appendChild(div);
    }
    const t0 = Date.now();
    try {
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('超时' + timeoutMs + 'ms')), timeoutMs));
      const result = await Promise.race([fn(), timeoutPromise]);
      const timeMs = Date.now() - t0;
      this._results.push({ name, status: result.status, timeMs, note: result.note || '' });
      this._addItem(idx, name, result.status, timeMs, result.note);
      this._updateSummary();
    } catch (e) {
      const timeMs = Date.now() - t0;
      this._results.push({ name, status: 'fail', timeMs, note: e.message || String(e) });
      this._addItem(idx, name, 'fail', timeMs, e.message || String(e));
      this._updateSummary();
    }
  },

  async run() {
    if (this._btnStart) this._btnStart.disabled = true;
    if (this._listEl) this._listEl.innerHTML = '';
    if (this._summaryEl) this._summaryEl.textContent = '检测中...';
    this._results = [];

    // 1. 本地存储读写
    await this._runOne(0, '本地存储读写', async () => {
      const key = '__selfcheck_test_' + Date.now();
      localStorage.setItem(key, 'test');
      const v = localStorage.getItem(key);
      localStorage.removeItem(key);
      if (v === 'test') return { status: 'pass', note: '读写正常' };
      return { status: 'fail', note: '读取值不匹配' };
    }, 5000);

    // 2. 腾讯实时行情
    await this._runOne(1, '腾讯实时行情', async () => {
      const q = await DataAPI.fetchQuote('sh600519');
      if (q && q.price > 0) return { status: 'pass', note: 'price=' + q.price };
      return { status: 'fail', note: 'price无效' };
    });

    // 3. 日K线
    await this._runOne(2, '日K线(60日)', async () => {
      const klines = await DataAPI.fetchKline('sh600519', 60);
      const len = klines ? klines.length : 0;
      if (len >= 20) return { status: 'pass', note: len + '条' };
      if (len > 0) return { status: 'warn', note: '仅' + len + '条(不足20)' };
      return { status: 'fail', note: '无数据' };
    });

    // 4. 全市场排行
    await this._runOne(3, '全市场排行(50)', async () => {
      const stocks = await DataAPI.fetchTopMarketStocks(50);
      const len = stocks ? stocks.length : 0;
      if (len >= 20) return { status: 'pass', note: len + '只' };
      if (len > 0) return { status: 'warn', note: '仅' + len + '只' };
      return { status: 'fail', note: '无数据' };
    });

    // 5. 大盘指数
    await this._runOne(4, '大盘指数', async () => {
      const mb = await DataAPI.fetchMarketBreadth();
      if (mb && mb.indexes && mb.indexes.length > 0) return { status: 'pass', note: mb.indexes.length + '个指数' };
      return { status: 'fail', note: '无数据' };
    });

    // 6. 行业板块
    await this._runOne(5, '行业板块', async () => {
      const sectors = await DataAPI.fetchSectorRank(10);
      const len = sectors ? sectors.length : 0;
      if (len > 0) {
        const hasAgg = sectors[0] && sectors[0].code === '';
        return { status: hasAgg ? 'warn' : 'pass', note: len + '个' + (hasAgg ? '(聚合降级)' : '') };
      }
      return { status: 'fail', note: '无数据' };
    });

    // 7. 资金流
    await this._runOne(6, '资金流(茅台3日)', async () => {
      const cf = await DataAPI.fetchCapitalFlowStock('sh600519', 3);
      if (cf && cf.flows && cf.flows.length > 0) return { status: 'pass', note: cf.flows.length + '条,来源:' + (cf.source || '未知') };
      return { status: 'fail', note: '无数据' };
    });

    // 8. 次日榜快照
    await this._runOne(7, '次日榜快照', async () => {
      const snaps = NextDayPrediction._loadSnapshots();
      if (snaps.length > 0) {
        const latest = snaps[0];
        return { status: 'pass', note: snaps.length + '个,目标日:' + (latest.targetDate || latest.date || '--') + ',基准:' + (latest.baseDate || '--') };
      }
      return { status: 'warn', note: '无快照(尚未执行过扫描)' };
    }, 5000);

    // 9. 短线榜快照
    await this._runOne(8, '短线榜快照', async () => {
      const snaps = ShortTermLedger._loadSnapshots();
      if (snaps.length > 0) {
        const latest = snaps[0];
        const baseDate = latest.baseDate || latest.date || '--';
        const afterClose = latest.afterClose ? '收盘后' : '盘中';
        return { status: 'pass', note: snaps.length + '个,基准:' + baseDate + ',' + afterClose };
      }
      return { status: 'warn', note: '无快照' };
    }, 5000);

    // 10. 价值榜单缓存
    await this._runOne(9, '价值榜单缓存', async () => {
      const cache = ValueScreener.getCache();
      if (cache) {
        const scanTime = cache.scanTime ? new Date(cache.scanTime).toLocaleString() : '--';
        const count = cache.stocks ? cache.stocks.length : 0;
        return { status: 'pass', note: count + '只,扫描时间:' + scanTime };
      }
      return { status: 'warn', note: '无缓存(尚未扫描)' };
    }, 5000);

    // 11. 预测生成链路(dry-run)
    await this._runOne(10, '预测链路(dry-run)', async () => {
      // 只检查关键依赖是否可用，不实际执行scan
      const stocks = await DataAPI.fetchTopMarketStocks(10);
      if (!stocks || stocks.length < 5) return { status: 'fail', note: 'fetchTopMarketStocks不可用' };
      const klines = await DataAPI.fetchKline(stocks[0].code, 10);
      if (!klines || klines.length < 5) return { status: 'warn', note: 'fetchKline数据不足,预测可能失败' };
      return { status: 'pass', note: '依赖正常,可执行scan' };
    });

    // 12. CONFIG常量完整性
    await this._runOne(11, 'CONFIG常量完整性', async () => {
      const requiredKeys = ['TENCENT_QUOTE','TENCENT_KLINE','TENCENT_SEARCH','EM_QUOTE','EM_CAPITAL','EM_CAPITAL_CHANNELS','EM_CLIST_CHANNELS','EM_SEARCH','EM_FINANCE','EM_NEWS'];
      const missing = [];
      for (const k of requiredKeys) {
        const v = typeof CONFIG !== 'undefined' ? CONFIG[k] : undefined;
        if (v === undefined || v === null || v === '') { missing.push(k); continue; }
        if (Array.isArray(v) && v.length === 0) { missing.push(k); }
      }
      if (missing.length === 0) return { status: 'pass', note: '全部' + requiredKeys.length + '个常量正常' };
      return { status: 'fail', note: '缺失: ' + missing.join(',') };
    }, 5000);

    // 13. 注销式回购识别
    await this._runOne(12, '注销式回购识别', async () => {
      const result = await ValueScreener._checkBuybackCancel('sh688234');
      if (result && result.hit) {
        return { status: 'pass', note: '天岳先进命中:' + result.level + ' · ' + (result.date || '') + ' · ' + (result.title || '').substring(0, 30) };
      }
      return { status: 'fail', note: '天岳先进未命中注销式回购(hit=' + (result ? result.hit : 'null') + ')' };
    });

    // 14. v5.10: 财报日历
    await this._runOne(13, '财报日历', async () => {
      const status = ReportCalendar.getStatus(new Date());
      if (!status || !status.phase) return { status: 'fail', note: '返回结构不完整' };
      if (typeof status.daysLeft !== 'number' || status.daysLeft < 0) return { status: 'fail', note: 'daysLeft无效:' + status.daysLeft };
      if (typeof status.daysToNext !== 'number' || status.daysToNext < 0) return { status: 'fail', note: 'daysToNext无效:' + status.daysToNext };
      let note = status.phase;
      if (status.isInWindow) {
        note += ' 截止' + status.endDate + ' 剩' + status.daysLeft + '天';
        if (status.alsoIn) note += ' (同处' + status.alsoIn + ')';
      } else {
        note += ' 下一:' + status.nextReport + '(' + status.nextWindowStart + '起 还有' + status.daysToNext + '天)';
      }
      return { status: 'pass', note: note };
    }, 5000);

    // 15. v5.18: 指数成分名单完整性
    await this._runOne(14, '指数成分名单', async () => {
      const lists = [
        ['沪深300', IndexMember.HS300_STR, 300],
        ['上证50', IndexMember.SZ50_STR, 50],
        ['科创50', IndexMember.KC50_STR, 50]
      ];
      const badLen = [];
      const badDup = [];
      const badFmt = [];
      lists.forEach(function(item) {
        const name = item[0];
        const arr = String(item[1] || '').split(',').filter(function(x) { return x; });
        if (arr.length !== item[2]) badLen.push(name + ' ' + arr.length + '(应' + item[2] + ')');
        const seen = new Set();
        const dups = [];
        arr.forEach(function(c) { if (seen.has(c)) dups.push(c); else seen.add(c); });
        if (dups.length) badDup.push(name + ' 重复' + dups.length + '(' + dups.slice(0, 3).join(',') + ')');
        arr.forEach(function(c) { if (!/^(sh|sz)\d{6}$/.test(c)) badFmt.push(name + ':' + c); });
      });
      if (badLen.length) return { status: 'fail', note: '名单长度异常 ' + badLen.join('；') };
      if (badDup.length) return { status: 'fail', note: badDup.join('；') };
      if (badFmt.length) return { status: 'fail', note: '代码格式非法 ' + badFmt.slice(0, 5).join(',') };
      // 抽样成员关系校验
      const sample = [
        ['sh600519', ['沪深300', '上证50']],
        ['sh688981', ['沪深300', '上证50', '科创50']],
        ['sh688002', ['科创50']],
        ['bj920000', []]
      ];
      for (let i = 0; i < sample.length; i++) {
        const code = sample[i][0];
        const want = sample[i][1];
        const got = IndexMember.getIndexes(code);
        if (got.join(',') !== want.join(',')) {
          return { status: 'fail', note: code + ' 期望[' + want.join(',') + '] 实际[' + got.join(',') + ']' };
        }
      }
      return { status: 'pass', note: '沪深300 300 · 上证50 50 · 科创50 50 · 基准 ' + IndexMember.DATA_DATE };
    }, 5000);

    // 16. v5.23: 交易日历覆盖与推算自洽
    await this._runOne(15, '交易日历', async () => {
      const covered = TradingCalendar._coveredUntil || 0;
      const thisYear = new Date().getFullYear();
      const days = TradingCalendar.HOLIDAYS.size;
      if (days === 0) return { status: 'fail', note: 'HOLIDAYS 为空' };
      // 动态抽样：取最近一个未来的放假日，校验它本身休市、前后推算出的交易日确实可交易
      const todayStr = TradingCalendar.ymd(new Date());
      const sorted = Array.from(TradingCalendar.HOLIDAYS).sort();
      let probe = null;
      for (let i = 0; i < sorted.length; i++) { if (sorted[i] >= todayStr) { probe = sorted[i]; break; } }
      if (!probe) probe = sorted[sorted.length - 1];
      const hd = new Date(probe + 'T12:00:00');
      if (TradingCalendar.isTradingDay(hd)) {
        return { status: 'fail', note: probe + ' 已配为放假日，但被判成交易日' };
      }
      const prevTd = TradingCalendar.ymd(TradingCalendar.prevTradingDay(hd));
      if (!TradingCalendar.isTradingDay(new Date(prevTd + 'T12:00:00'))) {
        return { status: 'fail', note: 'prevTradingDay(' + probe + ')=' + prevTd + ' 仍非交易日' };
      }
      const nextTd = TradingCalendar.ymd(TradingCalendar.nextTradingDay(hd));
      if (!TradingCalendar.isTradingDay(new Date(nextTd + 'T12:00:00'))) {
        return { status: 'fail', note: 'nextTradingDay(' + probe + ')=' + nextTd + ' 仍非交易日' };
      }
      if (thisYear > covered) {
        return { status: 'warn', note: '仅覆盖至' + covered + '年(' + days + '天)，' + thisYear + '年已退回只排周末，请补充HOLIDAYS' };
      }
      if (covered - thisYear < 1) {
        return { status: 'warn', note: '覆盖至' + covered + '年(' + days + '天)，仅够今年，请尽快补充次年安排' };
      }
      return { status: 'pass', note: '覆盖至' + covered + '年 · ' + days + '个放假日 · 抽样 ' + probe + ' 前后推算自洽' };
    }, 5000);

    if (this._btnStart) {
      this._btnStart.disabled = false;
      this._btnStart.textContent = '🔄 重新检测';
    }
    this._updateSummary();
  },

  /**
   * v5.13: 行情链路诊断 —— 逐环实测，一眼定位是哪一环失败
   * 7 项探测，每项 Promise.race 8 秒超时，任一项失败不影响其他项
   */
  async diagnoseQuoteChain() {
    const T = 8000;       // 每项总超时
    const T_INNER = 7000; // 内部请求超时（略小于总超时，便于暴露真实错误信息）

    if (this._btnDiag) this._btnDiag.disabled = true;
    if (this._btnStart) this._btnStart.disabled = true;
    if (this._listEl) this._listEl.innerHTML = '';
    this._results = [];
    if (this._summaryEl) this._summaryEl.textContent = '🩺 行情链路诊断中，请稍候...';

    // 探测用代码：优先自选股第一只非港股，否则茅台
    let probeCode = 'sh600519';
    try {
      const wl = (typeof Watchlist !== 'undefined' && Watchlist.getList) ? Watchlist.getList() : [];
      const first = (wl || []).find(c => c && !String(c).startsWith('hk'));
      if (first) probeCode = String(first);
    } catch (e) { /* 用默认 */ }

    const _short = (s, n) => {
      s = String(s == null ? '' : s);
      return s.length > (n || 80) ? s.substring(0, n || 80) + '…' : s;
    };

    // ① 腾讯行情（普通A股）
    await this._runOne(0, '① 腾讯行情 qt.gtimg.cn (' + probeCode + ')', async () => {
      const url = CONFIG.TENCENT_QUOTE + probeCode + '&_t=' + Date.now();
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), T_INNER);
      let resp;
      try {
        resp = await fetch(url, { signal: ctrl.signal });
      } catch (e) {
        clearTimeout(timer);
        throw new Error('请求异常/超时: ' + (e && e.message ? e.message : e));
      }
      clearTimeout(timer);
      const buf = await resp.arrayBuffer();
      const text = Utils.gbkToUtf8(buf);
      if (!text || text.indexOf('~') < 0) {
        return { status: 'fail', note: 'HTTP' + resp.status + ' 无有效字段(长度' + (text ? text.length : 0) + ') ' + _short(text, 60) };
      }
      const parsed = Utils.parseTencentQuote(text);
      if (parsed && (parsed.price > 0 || parsed.prevClose > 0)) {
        return { status: 'pass', note: 'HTTP' + resp.status + ' ' + (parsed.name || '') + ' price=' + parsed.price + ' prev=' + parsed.prevClose };
      }
      return { status: 'fail', note: 'HTTP' + resp.status + ' 解析后 price/prevClose 均为0' };
    }, T);

    // ② 腾讯行情（北交所）
    await this._runOne(1, '② 腾讯行情 北交所 (bj920627 力王股份)', async () => {
      const url = CONFIG.TENCENT_QUOTE + 'bj920627&_t=' + Date.now();
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), T_INNER);
      let resp;
      try {
        resp = await fetch(url, { signal: ctrl.signal });
      } catch (e) {
        clearTimeout(timer);
        throw new Error('请求异常/超时: ' + (e && e.message ? e.message : e));
      }
      clearTimeout(timer);
      const buf = await resp.arrayBuffer();
      const text = Utils.gbkToUtf8(buf);
      if (!text || text.indexOf('~') < 0 || text.indexOf('pv_none_match') >= 0) {
        return { status: 'fail', note: 'HTTP' + resp.status + ' 北交所无有效字段 ' + _short(text, 60) };
      }
      const parsed = Utils.parseTencentQuote(text);
      if (parsed && (parsed.price > 0 || parsed.prevClose > 0)) {
        return { status: 'pass', note: 'HTTP' + resp.status + ' ' + (parsed.name || '') + ' price=' + parsed.price + ' prev=' + parsed.prevClose };
      }
      return { status: 'fail', note: 'HTTP' + resp.status + ' 解析后 price/prevClose 均为0' };
    }, T);

    // ③ 腾讯K线 proxy
    await this._runOne(2, '③ 腾讯K线 proxy.finance.qq.com (sh600519)', async () => {
      const url = 'https://proxy.finance.qq.com/ifzqgtimg/appstock/app/newfqkline/get?param=sh600519,day,,,5,qfq&_t=' + Date.now();
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), T_INNER);
      let resp;
      try {
        resp = await fetch(url, { signal: ctrl.signal, headers: { 'Referer': 'https://gu.qq.com/' } });
      } catch (e) {
        clearTimeout(timer);
        throw new Error('请求异常/超时: ' + (e && e.message ? e.message : e));
      }
      clearTimeout(timer);
      if (!resp.ok) return { status: 'fail', note: 'HTTP' + resp.status };
      let data = null;
      try { data = await resp.json(); } catch (e2) { return { status: 'fail', note: 'HTTP' + resp.status + ' 非JSON: ' + _short(e2.message, 50) }; }
      const node = data && data.data && data.data['sh600519'];
      const arr = node ? (node.qfqday || node.day || []) : [];
      if (arr.length > 0) return { status: 'pass', note: 'HTTP' + resp.status + ' ' + arr.length + '条 最新' + (arr[arr.length - 1] && arr[arr.length - 1][0]) };
      return { status: 'fail', note: 'HTTP' + resp.status + ' 无K线数据 code=' + (data && data.code) };
    }, T);

    // ④ 东财搜索 JSONP
    await this._runOne(3, '④ 东财搜索JSONP searchapi.eastmoney.com', async () => {
      const cbName = 'zhiguDiagCb_' + Date.now();
      const url = CONFIG.EM_SEARCH + '?input=' + encodeURIComponent('力王股份') + '&type=14&token=D43BF722C8E33BDC906FB84D85E326E8&count=5&cb=' + cbName;
      let data;
      try {
        data = await DataAPI._jsonpCallback(url, cbName, T_INNER);
      } catch (e) {
        throw new Error('JSONP失败: ' + (e && e.message ? e.message : e));
      }
      const arr = data && data.QuotationCodeTable && data.QuotationCodeTable.Data;
      if (Array.isArray(arr) && arr.length > 0) {
        const hit = arr.find(x => String(x.Code) === '920627') || arr[0];
        return { status: 'pass', note: arr.length + '条 首条=' + (hit.Name || '') + '/' + (hit.Code || '') + '/' + (hit.SecurityTypeName || '') };
      }
      return { status: 'fail', note: '无QuotationCodeTable.Data: ' + _short(JSON.stringify(data), 60) };
    }, T);

    // ⑤ 新浪 suggest3 JSONP
    await this._runOne(4, '⑤ 新浪搜索JSONP suggest3.sinajs.cn', async () => {
      const url = 'https://suggest3.sinajs.cn/suggest/type=&key=' + encodeURIComponent('力王股份') + '&_t=' + Date.now();
      let raw;
      try {
        raw = await DataAPI._jsonp(url, 'suggestvalue', T_INNER);
      } catch (e) {
        throw new Error('JSONP失败: ' + (e && e.message ? e.message : e));
      }
      if (!raw || typeof raw !== 'string' || raw.trim() === '' || raw.trim() === 'N') {
        return { status: 'fail', note: '返回空/N: ' + _short(raw, 40) };
      }
      const hit = raw.split(';').find(x => x.indexOf('920627') >= 0);
      return { status: 'pass', note: '长度' + raw.length + (hit ? ' 命中920627: ' + _short(hit, 40) : ' 未含920627') };
    }, T);

    // ⑥ 新浪行业 JSONP
    await this._runOne(5, '⑥ 新浪行业JSONP newSinaHy.php', async () => {
      const url = 'https://vip.stock.finance.sina.com.cn/q/view/newSinaHy.php?_t=' + Date.now();
      let raw;
      try {
        raw = await DataAPI._jsonp(url, 'S_Finance_bankuai_sinaindustry', T_INNER);
      } catch (e) {
        try { delete window.S_Finance_bankuai_sinaindustry; } catch (e3) {}
        throw new Error('JSONP失败: ' + (e && e.message ? e.message : e));
      }
      let count = 0;
      try { count = (raw && typeof raw === 'object') ? Object.keys(raw).length : 0; } catch (e4) {}
      try { delete window.S_Finance_bankuai_sinaindustry; } catch (e5) {}
      if (count > 0) return { status: 'pass', note: count + '个行业' };
      return { status: 'fail', note: '返回空或非对象: ' + _short(raw, 40) };
    }, T);

    // ⑦ 新浪行业成分股
    await this._runOne(6, '⑦ 新浪行业成分股 getHQNodeData(new_blhy)', async () => {
      const url = 'https://vip.stock.finance.sina.com.cn/quotes_service/api/json_v2.php/Market_Center.getHQNodeData'
        + '?page=1&num=5&sort=amount&asc=0&node=new_blhy&_t=' + Date.now();
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), T_INNER);
      let resp;
      try {
        resp = await fetch(url, { signal: ctrl.signal });
      } catch (e) {
        clearTimeout(timer);
        throw new Error('请求异常/超时: ' + (e && e.message ? e.message : e));
      }
      clearTimeout(timer);
      if (!resp.ok) return { status: 'fail', note: 'HTTP' + resp.status };
      const buf = await resp.arrayBuffer();
      const text = Utils.gbkToUtf8(buf);
      let arr = null;
      try { arr = JSON.parse(text); } catch (e6) { arr = null; }
      if (Array.isArray(arr) && arr.length > 0) {
        return { status: 'pass', note: arr.length + '只 首只=' + (arr[0].name || '') + '/' + (arr[0].symbol || '') };
      }
      return { status: 'fail', note: 'HTTP' + resp.status + ' 非数组或空: ' + _short(text, 60) };
    }, T);

    // 汇总
    const pass = this._results.filter(r => r.status === 'pass').length;
    const fail = this._results.filter(r => r.status === 'fail').length;
    const warn = this._results.filter(r => r.status === 'warn').length;
    if (this._summaryEl) {
      const head = fail === 0
        ? '<span style="color:#4caf50">✅ 行情链路全部正常</span>'
        : '<span style="color:#f44336">❌ 有 ' + fail + ' 项失败，见下方标记</span>';
      this._summaryEl.innerHTML = head + '<br><span style="font-size:12px;color:var(--text-muted,#888)">' + pass + '通过 / ' + warn + '降级 / ' + fail + '失败（共' + this._results.length + '项） · ' + new Date().toLocaleTimeString() + '</span>';
    }
    if (this._btnDiag) { this._btnDiag.disabled = false; this._btnDiag.textContent = '🔄 重新诊断行情链路'; }
    if (this._btnStart) this._btnStart.disabled = false;

    // v5.14: 7项探测结果下方追加「通道健康度」面板
    try { this._renderChannelHealth(); } catch (e) { console.warn('[SelfCheck] 通道健康度渲染异常:', e && e.message); }
    return this._results;
  },

  /** v5.14: 渲染通道健康度（按域列出每个通道的可用性/连败/延迟/冷却剩余） */
  _renderChannelHealth() {
    try {
      if (typeof ChannelManager === 'undefined' || !this._listEl) return;
      const st = ChannelManager.getStatus();
      const domName = { quote: '行情', kline: 'K线', search: '搜索', industry: '行业' };
      const wrap = document.createElement('div');
      wrap.id = 'selfcheck-channel-health';
      wrap.style.cssText = 'margin-top:10px;padding-top:8px;border-top:1px dashed var(--border-divider,rgba(255,255,255,0.12))';
      let h = '<div style="font-size:12px;font-weight:600;color:var(--text-primary,#e0e0e0);margin-bottom:4px">🩺 通道健康度（自动扫描 · 连续失败3次冷却5分钟）</div>';
      const keys = Object.keys(st);
      if (keys.length === 0) {
        h += '<div style="font-size:11px;color:var(--text-muted,#888)">暂无通道状态数据</div>';
      }
      for (const d of keys) {
        h += '<div style="margin:7px 0 2px;font-size:11px;color:var(--text-secondary,#aaa);font-weight:600">▌' + (domName[d] || d) + '（' + d + '）</div>';
        for (const c of st[d]) {
          const cooling = c.cooldownRemainSec > 0;
          const col = cooling ? '#f44336' : (c.usable ? '#4caf50' : '#ff9800');
          const flag = cooling ? ('❄ 冷却中 ' + c.cooldownRemainSec + 's') : (c.usable ? '✅ 可用' : '⚠️ 不可用');
          h += '<div style="display:flex;gap:6px;font-size:11px;padding:3px 0 3px 10px;color:' + col + ';align-items:center">'
            + '<span style="min-width:118px">' + c.name + '</span>'
            + '<span style="min-width:78px">' + flag + '</span>'
            + '<span style="color:var(--text-muted,#888)">连败' + c.failStreak + ' · 延迟' + (c.avgLatency || 0) + 'ms · 成功' + c.okCount + '/失败' + c.failCount + '</span>'
            + '</div>';
        }
      }
      wrap.innerHTML = h;
      const old = this._listEl.querySelector ? this._listEl.querySelector('#selfcheck-channel-health') : null;
      if (old && old.parentNode) old.parentNode.removeChild(old);
      this._listEl.appendChild(wrap);
      console.log('[SelfCheck] 通道健康度已渲染', JSON.stringify(st));
    } catch (e) {
      console.warn('[SelfCheck] _renderChannelHealth 异常:', e && e.message);
    }
  },

  copyReport() {
    const ver = (typeof CONFIG !== 'undefined' && CONFIG.VERSION) ? CONFIG.VERSION : 'unknown';
    const time = new Date().toLocaleString();
    let text = '=== 智股分析 功能自检报告 ===\n';
    text += '版本: ' + ver + '\n';
    text += '时间: ' + time + '\n';
    text += '---\n';
    const pass = this._results.filter(r => r.status === 'pass').length;
    const warn = this._results.filter(r => r.status === 'warn').length;
    const fail = this._results.filter(r => r.status === 'fail').length;
    text += '汇总: ' + pass + '通过 / ' + warn + '降级 / ' + fail + '失败 (共' + this._results.length + '项)\n';
    text += '---\n';
    const icons = { pass: '✅', warn: '⚠️', fail: '❌' };
    for (const r of this._results) {
      text += (icons[r.status] || '?') + ' ' + r.name + ' (' + r.timeMs + 'ms)';
      if (r.note) text += ' — ' + r.note;
      text += '\n';
    }
    text += '=== END ===';
    try {
      navigator.clipboard.writeText(text).then(() => {
        if (typeof Utils !== 'undefined' && Utils.toast) Utils.toast('报告已复制');
      }).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;left:-9999px';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); if (typeof Utils !== 'undefined' && Utils.toast) Utils.toast('报告已复制'); }
        catch(e2) { if (typeof Utils !== 'undefined' && Utils.toast) Utils.toast('复制失败'); }
        document.body.removeChild(ta);
      });
    } catch(e) {
      if (typeof Utils !== 'undefined' && Utils.toast) Utils.toast('复制失败');
    }
  }
};
