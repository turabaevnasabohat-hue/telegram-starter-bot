
const { InlineKeyboard } = require("grammy");

const users = new Map();
const games = new Map();
const ADMIN_IDS = [];

function getUser(id, name) {
  if (!users.has(id)) {
    users.set(id, {
      name,
      dollars: 100,
      diamonds: 5,
      lastBonus: 0
    });
  }
  return users.get(id);
}

function registerCommands(bot) {
  bot.command("start", async (ctx) => {
    const u = getUser(ctx.from.id, ctx.from.first_name);

    const keyboard = new InlineKeyboard()
      .text("👤 Profil", "profile").text("🎁 Bonus", "bonus").row()
      .text("💎 Almaz", "diamonds").text("💵 Dollar", "dollars").row()
      .text("🎭 O‘yin yaratish", "create").text("🚪 Qo‘shilish", "join").row()
      .text("🛒 Do‘kon", "shop").text("🏆 Reyting", "rating");

    await ctx.reply(
      `🎩 MWP MAFIYA BOT\n\n💎 ${u.diamonds} almaz\n💵 ${u.dollars} dollar`,
      { reply_markup: keyboard }
    );
  });

  bot.callbackQuery("profile", async (ctx) => {
    const u = getUser(ctx.from.id, ctx.from.first_name);
    await ctx.answerCallbackQuery();
    await ctx.reply(`👤 ${u.name}\n💎 ${u.diamonds}\n💵 ${u.dollars}`);
  });

  bot.callbackQuery("bonus", async (ctx) => {
    const u = getUser(ctx.from.id, ctx.from.first_name);
    await ctx.answerCallbackQuery();

    if (Date.now() - u.lastBonus < 86400000) {
      return ctx.reply("⏳ Bonusni ertaga olasiz!");
    }

    u.dollars += 100;
    u.diamonds += 2;
    u.lastBonus = Date.now();

    await ctx.reply("🎁 Bonus olindi!\n💵 +100\n💎 +2");
  });

  bot.callbackQuery("diamonds", async (ctx) => {
    const u = getUser(ctx.from.id, ctx.from.first_name);
    await ctx.answerCallbackQuery();
    await ctx.reply(`💎 Almaz: ${u.diamonds}`);
  });

  bot.callbackQuery("dollars", async (ctx) => {
    const u = getUser(ctx.from.id, ctx.from.first_name);
    await ctx.answerCallbackQuery();
    await ctx.reply(`💵 Dollar: ${u.dollars}`);
  });

  bot.callbackQuery("create", async (ctx) => {
    const id = String(ctx.chat.id);
    await ctx.answerCallbackQuery();

    if (games.has(id)) return ctx.reply("Xona allaqachon bor!");

    games.set(id, {
      host: ctx.from.id,
      players: [ctx.from.id],
      started: false
    });

    await ctx.reply("🎭 Xona yaratildi!\n/join — qo‘shilish\n/players — ro‘yxat\n/begin — boshlash");
  });

  bot.callbackQuery("join", async (ctx) => {
    const game = games.get(String(ctx.chat.id));
    await ctx.answerCallbackQuery();

    if (!game) return ctx.reply("Avval xona yarating!");
    if (game.started) return ctx.reply("O‘yin boshlangan!");

    if (!game.players.includes(ctx.from.id)) {
      game.players.push(ctx.from.id);
    }

    await ctx.reply(`✅ Qo‘shildingiz!\n👥 O‘yinchilar: ${game.players.length}`);
  });

  bot.command("players", async (ctx) => {
    const game = games.get(String(ctx.chat.id));
    if (!game) return ctx.reply("Xona yo‘q!");

    await ctx.reply(`👥 O‘yinchilar soni: ${game.players.length}`);
  });

  bot.command("begin", async (ctx) => {
    const game = games.get(String(ctx.chat.id));

    if (!game) return ctx.reply("Xona yo‘q!");
    if (ctx.from.id !== game.host) return ctx.reply("Faqat xona egasi boshlaydi!");
    if (game.players.length < 4) return ctx.reply("Kamida 4 kishi kerak!");

    game.started = true;
    await ctx.reply("🎭 O‘yin boshlandi!");
  });

  bot.callbackQuery("shop", async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.reply("🛒 DO‘KON\n💎 10 almaz — maxsus bezak\nHozircha xaridlar yopiq.");
  });

  bot.callbackQuery("rating", async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.reply("🏆 Reyting tez orada qo‘shiladi!");
  });

  bot.command("give", async (ctx) => {
    if (!ADMIN_IDS.includes(ctx.from.id)) {
      return ctx.reply("⛔ Bu buyruq faqat admin uchun!");
    }

    const args = ctx.message.text.split(" ");
    const target = Number(args[1]);
    const amount = Number(args[2]);

    if (!target || !Number.isInteger(amount) || amount <= 0) {
      return ctx.reply("Foydalanish: /give USER_ID MIQDOR");
    }

    const u = getUser(target, "O‘yinchi");
    u.diamonds += amount;

    await ctx.reply(`✅ ${amount} almaz berildi!`);
  });
}

module.exports = { registerCommands };
