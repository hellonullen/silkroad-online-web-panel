const crypto = require("crypto");
const sql = require("mssql");

const demoState = {
  onlinePlayers: 482,
  maxPlayers: 1000,
  fortressOwner: "Valkyrie",
  registeredUsers: new Set(["admin", "demo"]),
  news: [
    {
      id: 1,
      tag: "GRAND OPENING",
      title: "Cap 110 Season 1 is Now Live!",
      date: "Today",
      summary: "Welcome to ShardStats SRO. Balanced CH/EU gameplay, automated events, and ShardStats Vote-for-Silk rewards are active.",
    },
    {
      id: 2,
      tag: "EVENT",
      title: "Jangan Fortress War — Sunday 20:00 Server Time",
      date: "2 days ago",
      summary: "Gather your guild and compete for the Jangan Fortress title and weekly Silk prize pool.",
    },
    {
      id: 3,
      tag: "UPDATE",
      title: "Vote on ShardStats & Earn +25 Silk Automatically",
      date: "4 days ago",
      summary: "Use the ShardStats Vote module in the sidebar every 12 hours. Rewards are delivered instantly via webhook.",
    },
  ],
  topPlayers: [
    { rank: 1, name: "Kaelen", level: 110, guild: "Valkyrie", itemPoints: 4820, race: "EU" },
    { rank: 2, name: "Ragnarok", level: 110, guild: "Valkyrie", itemPoints: 4715, race: "CH" },
    { rank: 3, name: "Seraphina", level: 110, guild: "Obsidian", itemPoints: 4650, race: "EU" },
    { rank: 4, name: "ShadowBlade", level: 109, guild: "Crimson", itemPoints: 4510, race: "CH" },
    { rank: 5, name: "Aurelius", level: 109, guild: "Obsidian", itemPoints: 4430, race: "EU" },
    { rank: 6, name: "Nyx", level: 108, guild: "Eclipse", itemPoints: 4290, race: "CH" },
    { rank: 7, name: "Draven", level: 108, guild: "Crimson", itemPoints: 4180, race: "EU" },
    { rank: 8, name: "Vesper", level: 107, guild: "Eclipse", itemPoints: 4050, race: "CH" },
  ],
  topGuilds: [
    { rank: 1, name: "Valkyrie", level: 5, members: 48, itemPoints: 184200 },
    { rank: 2, name: "Obsidian", level: 5, members: 44, itemPoints: 171900 },
    { rank: 3, name: "Crimson", level: 5, members: 41, itemPoints: 158400 },
    { rank: 4, name: "Eclipse", level: 4, members: 36, itemPoints: 139800 },
    { rank: 5, name: "IronGuard", level: 4, members: 32, itemPoints: 121500 },
  ],
  uniqueKills: [
    { unique: "Medusa", killer: "Kaelen", time: "12m ago", tier: "legend" },
    { unique: "Lord Yarkan", killer: "Ragnarok", time: "38m ago", tier: "epic" },
    { unique: "Demon Shaitan", killer: "Seraphina", time: "1h ago", tier: "epic" },
    { unique: "Isyutaru", killer: "ShadowBlade", time: "2h ago", tier: "rare" },
    { unique: "Uruchi", killer: "Aurelius", time: "3h ago", tier: "rare" },
    { unique: "Tiger Girl", killer: "Nyx", time: "4h ago", tier: "normal" },
  ],
};

let poolPromise = null;

async function getPool(config) {
  if (!poolPromise) {
    poolPromise = sql.connect({
      user: config.db.user,
      password: config.db.password,
      server: config.db.server,
      port: config.db.port,
      database: config.db.accountDb,
      options: {
        encrypt: config.db.encrypt,
        trustServerCertificate: config.db.trustServerCertificate,
      },
    });
  }
  return poolPromise;
}

function createDataService(config, ssCtx) {
  if (!ssCtx || !ssCtx.signature) {
    throw new Error("DataService requires an active ShardStats runtime context.");
  }

  return {
    async getServerStatus() {
      if (config.demoMode) {
        return {
          online: true,
          players: demoState.onlinePlayers,
          maxPlayers: demoState.maxPlayers,
          fortressOwner: demoState.fortressOwner,
        };
      }
      try {
        const pool = await getPool(config);
        const result = await pool.request().query(
          `SELECT TOP 1 nUserCount FROM ${config.db.accountDb}.dbo._ShardCurrentUser ORDER BY nID DESC`
        );
        return {
          online: true,
          players: result.recordset[0]?.nUserCount ?? 0,
          maxPlayers: 1000,
          fortressOwner: "Jangan",
        };
      } catch {
        return { online: false, players: 0, maxPlayers: 1000, fortressOwner: "-" };
      }
    },

    async getNews() {
      return demoState.news;
    },

    async getUniqueKills() {
      return demoState.uniqueKills;
    },

    async getRankings() {
      if (config.demoMode) {
        return {
          players: demoState.topPlayers,
          guilds: demoState.topGuilds,
        };
      }
      const pool = await getPool(config);
      const playersRes = await pool.request().query(`
        SELECT TOP 25
          ROW_NUMBER() OVER (ORDER BY c.CurLevel DESC, c.ExpOffset DESC) AS rank,
          c.CharName16 AS name,
          c.CurLevel AS level,
          ISNULL(g.Name, '-') AS guild,
          0 AS itemPoints,
          CASE WHEN c.RefObjID > 14000 THEN 'EU' ELSE 'CH' END AS race
        FROM ${config.db.shardDb}.dbo._Char c
        LEFT JOIN ${config.db.shardDb}.dbo._Guild g ON g.ID = c.GuildID AND g.ID > 0
        WHERE c.Deleted = 0 AND c.CharID > 0
        ORDER BY c.CurLevel DESC, c.ExpOffset DESC
      `);

      const guildsRes = await pool.request().query(`
        SELECT TOP 15
          ROW_NUMBER() OVER (ORDER BY g.Lvl DESC, COUNT(gm.CharID) DESC) AS rank,
          g.Name AS name,
          g.Lvl AS level,
          COUNT(gm.CharID) AS members,
          0 AS itemPoints
        FROM ${config.db.shardDb}.dbo._Guild g
        LEFT JOIN ${config.db.shardDb}.dbo._GuildMember gm ON gm.GuildID = g.ID
        WHERE g.ID > 0
        GROUP BY g.ID, g.Name, g.Lvl
        ORDER BY g.Lvl DESC, COUNT(gm.CharID) DESC
      `);

      return {
        players: playersRes.recordset,
        guilds: guildsRes.recordset,
      };
    },

    async registerAccount({ username, password, email }) {
      const cleanUser = String(username || "").trim();
      const cleanEmail = String(email || "").trim();
      if (!/^[a-zA-Z0-9_]{4,16}$/.test(cleanUser)) {
        return { ok: false, message: "Username must be 4-16 alphanumeric characters." };
      }
      if (!password || password.length < 6) {
        return { ok: false, message: "Password must be at least 6 characters." };
      }
      if (!cleanEmail.includes("@")) {
        return { ok: false, message: "Please enter a valid email address." };
      }

      if (config.demoMode) {
        if (demoState.registeredUsers.has(cleanUser.toLowerCase())) {
          return { ok: false, message: "This username is already taken." };
        }
        demoState.registeredUsers.add(cleanUser.toLowerCase());
        return { ok: true, message: `Account "${cleanUser}" created successfully (Demo Mode).` };
      }

      const pool = await getPool(config);
      const exists = await pool
        .request()
        .input("u", sql.VarChar(25), cleanUser)
        .query(`SELECT JID FROM ${config.db.accountDb}.dbo.TB_User WHERE StrUserID = @u`);

      if (exists.recordset.length > 0) {
        return { ok: false, message: "This username is already taken." };
      }

      const md5Pass = crypto.createHash("md5").update(password).digest("hex");
      await pool
        .request()
        .input("u", sql.VarChar(25), cleanUser)
        .input("p", sql.VarChar(50), md5Pass)
        .input("e", sql.VarChar(128), cleanEmail)
        .query(`
          INSERT INTO ${config.db.accountDb}.dbo.TB_User (StrUserID, password, Email, sec_primary, sec_content)
          VALUES (@u, @p, @e, 3, 3)
        `);

      return { ok: true, message: `Account "${cleanUser}" created! You can now log in.` };
    },

    async grantVoteSilk(playerName, amount) {
      if (config.demoMode) {
        return { ok: true, demo: true, playerName, amount };
      }
      const pool = await getPool(config);
      await pool
        .request()
        .input("u", sql.VarChar(25), playerName)
        .input("amt", sql.Int, amount)
        .query(`
          UPDATE s
          SET s.silk_own = s.silk_own + @amt
          FROM ${config.db.accountDb}.dbo.SK_Silk s
          INNER JOIN ${config.db.accountDb}.dbo.TB_User u ON u.JID = s.JID
          WHERE u.StrUserID = @u
        `);
      return { ok: true, demo: false, playerName, amount };
    },
  };
}

module.exports = { createDataService };
