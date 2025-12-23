import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 开始初始化数据...')

  // 创建管理员用户
  const adminPassword = await bcrypt.hash('admin', 10)
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@shenchuji.com',
      passwordHash: adminPassword,
      role: 'ADMIN'
    }
  })
  console.log('✅ 管理员用户创建成功:', admin.username)

  // 创建中华八大菜系
  const chineseCuisines = [
    { name: '苏菜', emoji: '🦐', specialty: '注重刀工，讲究火候', category: 'chinese' },
    { name: '鲁菜', emoji: '🐟', specialty: '咸鲜为主，火候精湛', category: 'chinese' },
    { name: '川菜', emoji: '🌶️', specialty: '麻辣鲜香，百菜百味', category: 'chinese' },
    { name: '粤菜', emoji: '🦆', specialty: '清淡鲜美，讲究时令', category: 'chinese' },
    { name: '浙菜', emoji: '🐠', specialty: '鲜嫩软滑，清爽不腻', category: 'chinese' },
    { name: '湘菜', emoji: '🔥', specialty: '香辣鲜酸，重油重色', category: 'chinese' },
    { name: '闽菜', emoji: '🦀', specialty: '清鲜淡雅，善用海鲜', category: 'chinese' },
    { name: '徽菜', emoji: '🐷', specialty: '重油重色，讲究火工', category: 'chinese' }
  ]

  // 创建国际菜系
  const internationalCuisines = [
    { name: '日式', emoji: '🍣', specialty: '追求食材本味，精致摆盘', category: 'international' },
    { name: '韩式', emoji: '🥢', specialty: '发酵调味，重视泡菜', category: 'international' },
    { name: '意式', emoji: '🍝', specialty: '橄榄油与番茄，简约美味', category: 'international' },
    { name: '法式', emoji: '🥖', specialty: '讲究酱汁，精致烹饪', category: 'international' },
    { name: '印度', emoji: '🍛', specialty: '香料丰富，层次复杂', category: 'international' },
    { name: '泰式', emoji: '🌶️', specialty: '酸辣甜咸，香料交融', category: 'international' },
    { name: '墨西哥', emoji: '🌮', specialty: '玉米辣椒，热情奔放', category: 'international' }
  ]

  const allCuisines = [...chineseCuisines, ...internationalCuisines]

  for (const cuisine of allCuisines) {
    await prisma.cuisine.upsert({
      where: { name: cuisine.name },
      update: cuisine,
      create: cuisine
    })
  }
  console.log(`✅ 菜系数据创建成功: ${allCuisines.length} 个菜系`)

  // ========== 食材数据 ==========
  const ingredients = [
    // 肉类
    { name: '猪肉', category: 'meat', emoji: '🐷' },
    { name: '五花肉', category: 'meat', emoji: '🥓' },
    { name: '排骨', category: 'meat', emoji: '🍖' },
    { name: '猪蹄', category: 'meat', emoji: '🦶' },
    { name: '牛肉', category: 'meat', emoji: '🥩' },
    { name: '牛腩', category: 'meat', emoji: '🥩' },
    { name: '牛腱', category: 'meat', emoji: '🥩' },
    { name: '羊肉', category: 'meat', emoji: '🐑' },
    { name: '羊排', category: 'meat', emoji: '🍖' },
    { name: '鸡肉', category: 'meat', emoji: '🐔' },
    { name: '鸡腿', category: 'meat', emoji: '🍗' },
    { name: '鸡翅', category: 'meat', emoji: '🍗' },
    { name: '鸡胸肉', category: 'meat', emoji: '🐔' },
    { name: '鸭肉', category: 'meat', emoji: '🦆' },
    { name: '鸭腿', category: 'meat', emoji: '🦆' },
    { name: '培根', category: 'meat', emoji: '🥓' },
    { name: '香肠', category: 'meat', emoji: '🌭' },
    { name: '火腿', category: 'meat', emoji: '🍖' },

    // 海鲜
    { name: '鱼', category: 'seafood', emoji: '🐟' },
    { name: '三文鱼', category: 'seafood', emoji: '🍣' },
    { name: '鲈鱼', category: 'seafood', emoji: '🐟' },
    { name: '鳕鱼', category: 'seafood', emoji: '🐟' },
    { name: '带鱼', category: 'seafood', emoji: '🐟' },
    { name: '虾', category: 'seafood', emoji: '🦐' },
    { name: '大虾', category: 'seafood', emoji: '🦐' },
    { name: '虾仁', category: 'seafood', emoji: '🦐' },
    { name: '螃蟹', category: 'seafood', emoji: '🦀' },
    { name: '龙虾', category: 'seafood', emoji: '🦞' },
    { name: '贝类', category: 'seafood', emoji: '🐚' },
    { name: '蛤蜊', category: 'seafood', emoji: '🐚' },
    { name: '扇贝', category: 'seafood', emoji: '🐚' },
    { name: '生蚝', category: 'seafood', emoji: '🦪' },
    { name: '鱿鱼', category: 'seafood', emoji: '🦑' },
    { name: '章鱼', category: 'seafood', emoji: '🐙' },
    { name: '海参', category: 'seafood', emoji: '🌊' },
    { name: '墨鱼', category: 'seafood', emoji: '🦑' },

    // 蔬菜
    { name: '白菜', category: 'vegetable', emoji: '🥬' },
    { name: '大白菜', category: 'vegetable', emoji: '🥬' },
    { name: '小白菜', category: 'vegetable', emoji: '🥬' },
    { name: '青菜', category: 'vegetable', emoji: '🥬' },
    { name: '菠菜', category: 'vegetable', emoji: '🥬' },
    { name: '生菜', category: 'vegetable', emoji: '🥬' },
    { name: '油麦菜', category: 'vegetable', emoji: '🥬' },
    { name: '芹菜', category: 'vegetable', emoji: '🥬' },
    { name: '韭菜', category: 'vegetable', emoji: '🥬' },
    { name: '蒜苔', category: 'vegetable', emoji: '🧄' },
    { name: '西兰花', category: 'vegetable', emoji: '🥦' },
    { name: '花菜', category: 'vegetable', emoji: '🥦' },
    { name: '茄子', category: 'vegetable', emoji: '🍆' },
    { name: '土豆', category: 'vegetable', emoji: '🥔' },
    { name: '红薯', category: 'vegetable', emoji: '🍠' },
    { name: '胡萝卜', category: 'vegetable', emoji: '🥕' },
    { name: '白萝卜', category: 'vegetable', emoji: '🥕' },
    { name: '黄瓜', category: 'vegetable', emoji: '🥒' },
    { name: '西红柿', category: 'vegetable', emoji: '🍅' },
    { name: '番茄', category: 'vegetable', emoji: '🍅' },
    { name: '辣椒', category: 'vegetable', emoji: '🌶️' },
    { name: '青椒', category: 'vegetable', emoji: '🫑' },
    { name: '彩椒', category: 'vegetable', emoji: '🫑' },
    { name: '洋葱', category: 'vegetable', emoji: '🧅' },
    { name: '大葱', category: 'vegetable', emoji: '🧅' },
    { name: '小葱', category: 'vegetable', emoji: '🧅' },
    { name: '蒜', category: 'vegetable', emoji: '🧄' },
    { name: '姜', category: 'vegetable', emoji: '🫚' },
    { name: '莲藕', category: 'vegetable', emoji: '🥬' },
    { name: '竹笋', category: 'vegetable', emoji: '🎋' },
    { name: '冬瓜', category: 'vegetable', emoji: '🥒' },
    { name: '南瓜', category: 'vegetable', emoji: '🎃' },
    { name: '苦瓜', category: 'vegetable', emoji: '🥒' },
    { name: '丝瓜', category: 'vegetable', emoji: '🥒' },
    { name: '豆角', category: 'vegetable', emoji: '🫛' },
    { name: '四季豆', category: 'vegetable', emoji: '🫛' },
    { name: '豌豆', category: 'vegetable', emoji: '🫛' },
    { name: '毛豆', category: 'vegetable', emoji: '🫛' },
    { name: '玉米', category: 'vegetable', emoji: '🌽' },
    { name: '山药', category: 'vegetable', emoji: '🥔' },
    { name: '芋头', category: 'vegetable', emoji: '🥔' },

    // 菌菇
    { name: '香菇', category: 'mushroom', emoji: '🍄' },
    { name: '平菇', category: 'mushroom', emoji: '🍄' },
    { name: '金针菇', category: 'mushroom', emoji: '🍄' },
    { name: '杏鲍菇', category: 'mushroom', emoji: '🍄' },
    { name: '口蘑', category: 'mushroom', emoji: '🍄' },
    { name: '木耳', category: 'mushroom', emoji: '🍄' },
    { name: '银耳', category: 'mushroom', emoji: '🍄' },
    { name: '茶树菇', category: 'mushroom', emoji: '🍄' },
    { name: '松茸', category: 'mushroom', emoji: '🍄' },

    // 豆制品
    { name: '豆腐', category: 'tofu', emoji: '🧈' },
    { name: '嫩豆腐', category: 'tofu', emoji: '🧈' },
    { name: '老豆腐', category: 'tofu', emoji: '🧈' },
    { name: '豆腐干', category: 'tofu', emoji: '🧈' },
    { name: '豆腐皮', category: 'tofu', emoji: '🧈' },
    { name: '腐竹', category: 'tofu', emoji: '🧈' },
    { name: '油豆腐', category: 'tofu', emoji: '🧈' },
    { name: '豆芽', category: 'tofu', emoji: '🌱' },

    // 蛋奶
    { name: '鸡蛋', category: 'egg', emoji: '🥚' },
    { name: '鸭蛋', category: 'egg', emoji: '🥚' },
    { name: '皮蛋', category: 'egg', emoji: '🥚' },
    { name: '咸鸭蛋', category: 'egg', emoji: '🥚' },
    { name: '牛奶', category: 'dairy', emoji: '🥛' },
    { name: '奶酪', category: 'dairy', emoji: '🧀' },
    { name: '黄油', category: 'dairy', emoji: '🧈' },
    { name: '奶油', category: 'dairy', emoji: '🍦' },

    // 主食
    { name: '米饭', category: 'staple', emoji: '🍚' },
    { name: '面条', category: 'staple', emoji: '🍜' },
    { name: '米粉', category: 'staple', emoji: '🍜' },
    { name: '面粉', category: 'staple', emoji: '🌾' },
    { name: '糯米', category: 'staple', emoji: '🍚' },
    { name: '年糕', category: 'staple', emoji: '🍡' },
    { name: '馒头', category: 'staple', emoji: '🍞' },
    { name: '饺子皮', category: 'staple', emoji: '🥟' },
    { name: '馄饨皮', category: 'staple', emoji: '🥟' },

    // 调味料（常用的也作为食材）
    { name: '豆瓣酱', category: 'sauce', emoji: '🫙' },
    { name: '老干妈', category: 'sauce', emoji: '🌶️' },
    { name: '蚝油', category: 'sauce', emoji: '🫙' },
    { name: '酱油', category: 'sauce', emoji: '🫙' },
    { name: '醋', category: 'sauce', emoji: '🫙' },
    { name: '料酒', category: 'sauce', emoji: '🍶' },
    { name: '花椒', category: 'spice', emoji: '🌶️' },
    { name: '八角', category: 'spice', emoji: '⭐' },
    { name: '桂皮', category: 'spice', emoji: '🪵' },
    { name: '香叶', category: 'spice', emoji: '🍃' },

    // 干货
    { name: '虾米', category: 'dried', emoji: '🦐' },
    { name: '干贝', category: 'dried', emoji: '🐚' },
    { name: '腊肉', category: 'dried', emoji: '🥓' },
    { name: '腊肠', category: 'dried', emoji: '🌭' },
    { name: '粉丝', category: 'dried', emoji: '🍜' },
    { name: '粉条', category: 'dried', emoji: '🍜' },
    { name: '紫菜', category: 'dried', emoji: '🌊' },
    { name: '海带', category: 'dried', emoji: '🌊' },
    { name: '红枣', category: 'dried', emoji: '🫘' },
    { name: '枸杞', category: 'dried', emoji: '🔴' },

    // 坚果
    { name: '花生', category: 'nut', emoji: '🥜' },
    { name: '核桃', category: 'nut', emoji: '🌰' },
    { name: '腰果', category: 'nut', emoji: '🥜' },
    { name: '杏仁', category: 'nut', emoji: '🌰' },
    { name: '芝麻', category: 'nut', emoji: '🫘' },
    { name: '板栗', category: 'nut', emoji: '🌰' },
    { name: '松子', category: 'nut', emoji: '🌰' },

    // 更多肉类
    { name: '猪里脊', category: 'meat', emoji: '🐷' },
    { name: '猪肝', category: 'meat', emoji: '🫀' },
    { name: '猪肚', category: 'meat', emoji: '🐷' },
    { name: '牛肚', category: 'meat', emoji: '🐄' },
    { name: '牛百叶', category: 'meat', emoji: '🐄' },
    { name: '牛排', category: 'meat', emoji: '🥩' },
    { name: '肥牛', category: 'meat', emoji: '🥩' },
    { name: '鸡心', category: 'meat', emoji: '🐔' },
    { name: '鸡爪', category: 'meat', emoji: '🐔' },
    { name: '鸡架', category: 'meat', emoji: '🐔' },
    { name: '肉丸', category: 'meat', emoji: '🍡' },
    { name: '午餐肉', category: 'meat', emoji: '🥓' },

    // 更多海鲜
    { name: '金枪鱼', category: 'seafood', emoji: '🐟' },
    { name: '鲫鱼', category: 'seafood', emoji: '🐟' },
    { name: '草鱼', category: 'seafood', emoji: '🐟' },
    { name: '黄花鱼', category: 'seafood', emoji: '🐟' },
    { name: '鲳鱼', category: 'seafood', emoji: '🐟' },
    { name: '秋刀鱼', category: 'seafood', emoji: '🐟' },
    { name: '多春鱼', category: 'seafood', emoji: '🐟' },
    { name: '鳗鱼', category: 'seafood', emoji: '🐍' },
    { name: '基围虾', category: 'seafood', emoji: '🦐' },
    { name: '小龙虾', category: 'seafood', emoji: '🦞' },
    { name: '皮皮虾', category: 'seafood', emoji: '🦐' },
    { name: '海虾', category: 'seafood', emoji: '🦐' },
    { name: '花甲', category: 'seafood', emoji: '🐚' },
    { name: '青口贝', category: 'seafood', emoji: '🐚' },
    { name: '北极贝', category: 'seafood', emoji: '🐚' },
    { name: '鲍鱼', category: 'seafood', emoji: '🐚' },

    // 更多蔬菜
    { name: '空心菜', category: 'vegetable', emoji: '🥬' },
    { name: '茼蒿', category: 'vegetable', emoji: '🥬' },
    { name: '香菜', category: 'vegetable', emoji: '🌿' },
    { name: '芦笋', category: 'vegetable', emoji: '🥒' },
    { name: '秋葵', category: 'vegetable', emoji: '🥒' },
    { name: '莴笋', category: 'vegetable', emoji: '🥬' },
    { name: '娃娃菜', category: 'vegetable', emoji: '🥬' },
    { name: '卷心菜', category: 'vegetable', emoji: '🥬' },
    { name: '紫甘蓝', category: 'vegetable', emoji: '🥬' },
    { name: '西芹', category: 'vegetable', emoji: '🥬' },
    { name: '芥蓝', category: 'vegetable', emoji: '🥬' },
    { name: '小油菜', category: 'vegetable', emoji: '🥬' },
    { name: '荷兰豆', category: 'vegetable', emoji: '🫛' },
    { name: '芸豆', category: 'vegetable', emoji: '🫛' },
    { name: '蚕豆', category: 'vegetable', emoji: '🫛' },
    { name: '豇豆', category: 'vegetable', emoji: '🫛' },

    // 更多菌菇
    { name: '牛肝菌', category: 'mushroom', emoji: '🍄' },
    { name: '鸡枞菌', category: 'mushroom', emoji: '🍄' },
    { name: '竹荪', category: 'mushroom', emoji: '🍄' },
    { name: '白玉菇', category: 'mushroom', emoji: '🍄' },
    { name: '蟹味菇', category: 'mushroom', emoji: '🍄' },
    { name: '真姬菇', category: 'mushroom', emoji: '🍄' },

    // 水果（可入菜）
    { name: '苹果', category: 'fruit', emoji: '🍎' },
    { name: '菠萝', category: 'fruit', emoji: '🍍' },
    { name: '柠檬', category: 'fruit', emoji: '🍋' },
    { name: '橙子', category: 'fruit', emoji: '🍊' },
    { name: '芒果', category: 'fruit', emoji: '🥭' },
    { name: '椰子', category: 'fruit', emoji: '🥥' },
    { name: '百香果', category: 'fruit', emoji: '🍑' },
  ]

  for (const ingredient of ingredients) {
    await prisma.ingredient.upsert({
      where: { name: ingredient.name },
      update: ingredient,
      create: ingredient
    })
  }
  console.log(`✅ 食材数据创建成功: ${ingredients.length} 种食材`)

  console.log('🎉 数据初始化完成!')
}

main()
  .catch((e) => {
    console.error('❌ 初始化失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
