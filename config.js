module.exports = {
  // Panel server port
  port: Number(process.env.PORT) || 3000,

  // Set to false when connecting to your real Silkroad MSSQL database
  demoMode: true,

  // Silkroad Server Information
  server: {
    name: "ShardStats SRO",
    tagline: "Cap 110 • Play2Win • Long-Term Silkroad Experience",
    cap: 110,
    race: "CH / EU",
    expRate: "15x",
    spRate: "15x",
    dropRate: "5x",
    alchemyRate: "1.5x",
    ip: "play.shardstats.com",
    discordUrl: "https://discord.gg/shardstats",
    downloadLinks: [
      { label: "Direct Download (Full Client)", size: "2.4 GB", url: "#download-direct", mirror: "EU Fast" },
      { label: "Google Drive Mirror", size: "2.4 GB", url: "#download-gdrive", mirror: "Global" },
      { label: "MEGA.nz Mirror", size: "2.4 GB", url: "#download-mega", mirror: "Global" },
    ],
  },

  // ShardStats Integration (Get your Server ID & Webhook Secret from https://shardstats.com/dashboard)
  shardstats: {
    serverId: "shardstats-sro-110",
    bannerTheme: "gold", // "gold" | "shard" | "red" | "light"
    widgetStyle: "gold", // "gold" | "shard" | "dark"
    webhookSecret: process.env.SHARDSTATS_WEBHOOK_SECRET || "change-this-webhook-secret",
    voteRewardSilk: 25,
  },

  // MSSQL Configuration (used when demoMode is false)
  db: {
    user: process.env.DB_USER || "sa",
    password: process.env.DB_PASSWORD || "YourStrongPassword!",
    server: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 1433,
    accountDb: process.env.DB_ACCOUNT || "SRO_VT_ACCOUNT",
    shardDb: process.env.DB_SHARD || "SRO_VT_SHARD",
    encrypt: false,
    trustServerCertificate: true,
  },
};
