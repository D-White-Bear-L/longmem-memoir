/**
 * 视觉标签中文名 + 场景归纳。
 * 与 `longmem/label_zh.py` 保持同一套叫法；查不到的标签原样显示，不编造。
 */

const LABEL_TO_ZH: Record<string, string> = {
  person: "人", people: "人",
  cup: "杯子", mug: "马克杯", bottle: "瓶子", thermos: "保温杯",
  "thermos bottle": "保温杯", glass: "玻璃杯", "wine glass": "高脚杯",
  "insulated cup": "保温杯", "milk can": "奶罐",
  laptop: "笔记本电脑", notebook: "笔记本", computer: "电脑",
  keyboard: "键盘", mouse: "鼠标", "computer mouse": "鼠标",
  monitor: "显示器", screen: "屏幕", television: "电视", tv: "电视",
  phone: "手机", "cell phone": "手机", smartphone: "手机",
  book: "书", pen: "笔", pencil: "铅笔", ruler: "尺子",
  scissors: "剪刀", tissue: "纸巾", "paper towel": "纸巾", napkin: "餐巾纸",
  "facial tissue holder": "抽纸盒", "toilet paper": "厕纸",
  lamp: "台灯", "table lamp": "台灯", "desk lamp": "台灯", "lamp shade": "灯罩",
  plug: "插头", charger: "充电器", adapter: "电源适配器", cable: "数据线",
  headphone: "耳机", earphone: "耳机", "head phone": "耳机", speaker: "音箱",
  remote: "遥控器", "remote control": "遥控器", camera: "相机", webcam: "摄像头",
  "camera lens": "相机镜头", "surveillance camera": "监控摄像头",
  "storage box": "收纳箱", box: "盒子", basket: "篮子", "laundry basket": "洗衣篮",
  cabinet: "柜子", "cabinet/shelf": "柜子", drawer: "抽屉", bookcase: "书架",
  shelf: "架子", wardrobe: "衣柜", "file cabinet": "文件柜", "side cabinet": "边柜",
  table: "桌子", desk: "书桌", "office desk": "办公桌", chair: "椅子",
  "swivel chair": "转椅", stool: "凳子", "step stool": "踏步凳",
  sofa: "沙发", couch: "沙发", bed: "床", "bunk bed": "上下铺",
  pillow: "枕头", blanket: "毯子", curtain: "窗帘", carpet: "地毯", rug: "地毯",
  mirror: "镜子", "cosmetics mirror": "化妆镜", "trash can": "垃圾桶",
  "trash bin/can": "垃圾桶", "waste container": "垃圾桶", bucket: "桶",
  broom: "扫把", mop: "拖把", hanger: "衣架", detergent: "洗涤剂",
  bowl: "碗", plate: "盘子", "glass plate": "玻璃盘", dish: "盘子",
  spoon: "勺子", fork: "叉子", knife: "刀", chopstick: "筷子", chopsticks: "筷子",
  pot: "锅", pan: "平底锅", kettle: "水壶", teapot: "茶壶", tray: "托盘",
  can: "易拉罐", jar: "罐子", canned: "罐头", food: "食物", fruit: "水果",
  apple: "苹果", banana: "香蕉", bread: "面包", snack: "零食", cookies: "饼干",
  bag: "包", backpack: "背包", handbag: "手提包", wallet: "钱包",
  key: "钥匙", keys: "钥匙", umbrella: "雨伞", glasses: "眼镜",
  sunglasses: "墨镜", hat: "帽子", cap: "帽子", clothing: "衣物", cloth: "布",
  shirt: "衬衫", jacket: "外套", coat: "大衣", shoe: "鞋", shoes: "鞋",
  sneakers: "运动鞋", slippers: "拖鞋", sandals: "凉鞋", boots: "靴子",
  "leather shoe": "皮鞋", "leather shoes": "皮鞋", "high heels": "高跟鞋",
  sock: "袜子", socks: "袜子", tie: "领带", necklace: "项链", watch: "手表",
  clock: "时钟", "alarm clock": "闹钟", "digital clock": "电子钟",
  flower: "花", plant: "植物", "potted plant": "盆栽", vase: "花瓶",
  calendar: "日历", picture: "照片", "picture frame": "相框", frame: "相框",
  "photo frame": "相框", "picture/frame": "相框", toy: "玩具",
  "teddy bear": "泰迪熊", "stuffed toy": "毛绒玩具",
  tape: "胶带", "adhesive tape": "胶带", "duct tape": "强力胶带",
  card: "卡", coin: "硬币", pin: "别针",
  "toilet bowl": "马桶", toilet: "马桶", "toilet brush": "马桶刷",
  "toilet seat": "马桶圈", urinal: "小便池",
  "soap dispenser": "洗手液瓶", "hand soap": "洗手液", soap: "香皂",
  "liquid soap": "洗手液", "bar soap": "香皂", shampoo: "洗发水",
  "shampoo/shower gel": "洗发水", "body wash": "沐浴露", towel: "毛巾",
  towels: "毛巾", "towel/napkin": "毛巾", "sanitary napkin": "卫生巾",
  "sanitary pad": "卫生巾", pad: "护垫", "panty liner": "护垫",
  "wet wipe": "湿厕纸", diaper: "纸尿裤", toothpaste: "牙膏",
  toothbrush: "牙刷", shower: "淋浴", "shower head": "花洒",
  "shower cap": "浴帽", "shower curtain": "浴帘", "shower door": "淋浴门",
  bathtub: "浴缸", drain: "地漏", "floor drain": "地漏",
  lipstick: "口红", "face mask": "面膜", "facial mask": "面膜",
  skincare: "护肤品", cosmetic: "化妆品", makeup: "化妆品",
  "makeup tool": "化妆工具", toiletries: "洗漱用品",
  refrigerator: "冰箱", oven: "烤箱", microwave: "微波炉", stove: "灶台",
  "gas stove": "燃气灶", "electronic stove and gas stove": "电磁炉",
  "crock pot": "电炖锅", "rice cooker": "电饭煲", "coffee machine": "咖啡机",
  "dining table": "餐桌", "dinning table": "餐桌", "coffee table": "茶几",
  "cocktail table": "茶几", "cutting board": "砧板",
  "cutting/chopping board": "砧板", "can opener": "开罐器",
  sink: "水池", faucet: "水龙头", faucets: "水龙头",
  glove: "手套", "baseball glove": "棒球手套", saddle: "鞍",
  "washing machine": "洗衣机", "air conditioner": "空调", radiator: "暖气片",
  door: "门", "office window": "办公室窗户", "window screen": "纱窗",
  "window sill": "窗台", "car window": "车窗", "glass floor": "玻璃地板",
  bench: "长凳", "car": "汽车", suv: "越野车", van: "面包车",
  "pickup truck": "皮卡", truck: "卡车", bus: "公交车", bicycle: "自行车",
  motorcycle: "摩托车", train: "火车", airplane: "飞机", boat: "船",
  sailboat: "帆船", ship: "轮船", "traffic light": "红绿灯",
  "traffic sign": "交通标志", "stop sign": "停止标志", "parking meter": "停车计时器",
  "fire hydrant": "消防栓", "fire extinguisher": "灭火器",
  "power outlet": "插座", "extension cord": "插线板", "router/modem": "路由器",
  folder: "文件夹", notepaper: "便签纸", paper: "纸", "marker": "马克笔",
  stapler: "订书机", "calculator": "计算器", "printer": "打印机",
  "sports ball": "球", "basketball": "篮球", "soccer": "足球",
  "tennis racket": "网球拍", batter: "击球手",
  cat: "猫", dog: "狗", bird: "鸟", "wild bird": "鸟", duck: "鸭子",
  pigeon: "鸽子", parrot: "鹦鹉", fish: "鱼", goldfish: "金鱼",
};

export function labelZh(label: string): string {
  if (!label) return "";
  const key = label.trim().toLowerCase();
  return LABEL_TO_ZH[key] ?? label;
}

const SCENE_TO_LABELS: Record<string, string[]> = {
  卫生间: ["toilet", "toilet bowl", "sink", "faucet", "faucets", "mirror", "shower",
    "bathtub", "toilet paper", "tissue", "paper towel", "towel", "towels",
    "soap dispenser", "soap", "toothbrush", "toothpaste", "bathroom cabinet",
    "towel/napkin", "liquid soap", "bar soap", "cleaning products",
    "shampoo/shower gel", "toiletries", "facial cleanser", "facial mask",
    "urinal", "toilet seat", "shower curtain", "shower door", "drain", "floor drain"],
  浴室: ["shower", "shower head", "bathtub", "faucet", "towel", "mirror", "sink",
    "towel/napkin", "shampoo/shower gel", "liquid soap", "bar soap"],
  厨房: ["refrigerator", "oven", "microwave", "stove", "gas stove", "crock pot",
    "pot", "pan", "pot/pan", "knife", "cutting board", "cutting/chopping board",
    "faucet", "sink", "bowl", "plate", "cup", "dishwasher", "kettle",
    "rice cooker", "blender", "range hood"],
  卧室: ["bed", "pillow", "blanket", "wardrobe", "bedside lamp", "lamp",
    "closet", "dresser", "nightstand"],
  客厅: ["sofa", "couch", "coffee table", "cocktail table", "television", "tv",
    "carpet", "rug"],
  书房: ["laptop", "desk", "office desk", "keyboard", "monitor", "bookcase",
    "book", "tablet", "printer", "notepaper"],
  餐厅: ["dining table", "dinning table", "chair", "plate", "bowl", "cup"],
  阳台: ["plant", "flower", "vase", "washing machine", "potted plant"],
  洗衣房: ["washing machine", "laundry basket", "detergent", "cleaning products"],
  门厅: ["shoe", "shoes", "shoe rack", "umbrella", "coat rack",
    "sneakers", "leather shoes", "slippers", "sandals", "boots"],
};

const SCENE_ORDER = Object.keys(SCENE_TO_LABELS);
const SCENE_SETS = new Map(SCENE_ORDER.map((scene) => [scene, new Set(SCENE_TO_LABELS[scene])]));
const SCENE_MIN_LABELS = 2;

export function classifyScene(labels: Iterable<string>): string | null {
  const pool = new Set([...labels].map((label) => label.toLowerCase()).filter(Boolean));
  let best: string | null = null;
  let bestCount = 0;
  for (const scene of SCENE_ORDER) {
    const members = SCENE_SETS.get(scene);
    if (!members) continue;
    let count = 0;
    for (const label of pool) {
      if (members.has(label)) count += 1;
    }
    if (count > bestCount) {
      best = scene;
      bestCount = count;
    }
  }
  return bestCount >= SCENE_MIN_LABELS ? best : null;
}
