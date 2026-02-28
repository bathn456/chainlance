/**
 * AI Oracle Service — FreelanceEscrow kontratını dinler,
 * brief ile teslim edilen işi karşılaştırır ve skor verir.
 *
 * Nasıl çalışır:
 *   1. ethers.js ile WorkDelivered event'ini dinler
 *   2. IPFS'den brief ve delivery verisini çeker
 *   3. AI analizi yapar (brief maddeleri vs teslim edilen iş)
 *   4. Detaylı rapor üretir + skor hesaplar
 *   5. Skoru ve rapor hash'ini kontrata yazar
 */

import { ethers } from "ethers";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

// ─── Konfigürasyon ────────────────────────────────────
const CONFIG = {
  rpcUrl: process.env.RPC_URL || "http://127.0.0.1:8545",
  contractAddress: process.env.CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000",
  oraclePrivateKey: process.env.ORACLE_PRIVATE_KEY || "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
  ipfsGateway: process.env.IPFS_GATEWAY || "https://gateway.pinata.cloud/ipfs/",
  aiApiKey: process.env.AI_API_KEY || "",
  aiApiUrl: process.env.AI_API_URL || "https://api.anthropic.com/v1/messages",
};

// ─── Kontrat ABI (sadece kullanılan fonksiyonlar) ─────
const CONTRACT_ABI = [
  "event WorkDelivered(uint256 indexed jobId, address indexed freelancer, string deliveryHash)",
  "event JobCreated(uint256 indexed jobId, address indexed client, uint256 amount, string briefHash, string category)",
  "function submitAIScore(uint256 _jobId, uint8 _score, string calldata _reportHash) external",
  "function getJob(uint256 _jobId) external view returns (tuple(uint256 id, address client, address freelancer, uint256 amount, string briefHash, string deliveryHash, string aiReportHash, uint8 aiScore, uint8 revisionsLeft, uint8 totalRevisions, uint8 status, uint256 createdAt, uint256 deliveredAt, uint256 aiScoredAt, uint256 deadline, string category))",
];

// ─── Provider & Signer ───────────────────────────────
const provider = new ethers.JsonRpcProvider(CONFIG.rpcUrl);
const wallet = new ethers.Wallet(CONFIG.oraclePrivateKey, provider);
const contract = new ethers.Contract(CONFIG.contractAddress, CONTRACT_ABI, wallet);

// ─── IPFS'den Veri Çekme ──────────────────────────────
async function fetchFromIPFS(hash) {
  try {
    const url = `${CONFIG.ipfsGateway}${hash}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`IPFS fetch failed: ${response.status}`);
    const text = await response.text();

    // JSON mı yoksa düz metin mi kontrol et
    try {
      return JSON.parse(text);
    } catch {
      return { content: text };
    }
  } catch (error) {
    console.error(`[IPFS] Error fetching ${hash}:`, error.message);
    // Demo modunda mock veri döndür
    return {
      content: `Demo content for hash: ${hash}`,
      type: "mock",
    };
  }
}

// ─── AI Analiz Servisi ────────────────────────────────
async function analyzeWithAI(brief, delivery, category) {
  const systemPrompt = `Sen bir iş değerlendirme uzmanısın. İşveren brief'ini ve freelancer'ın teslim ettiği işi karşılaştırarak analiz et.

KURALLAR:
1. Brief'teki her maddeyi tek tek kontrol et
2. Her madde için karşılandı/karşılanmadı belirt
3. Genel bir uyumluluk skoru ver (0-100)
4. Skor >= 75 ise: İş kabul edilebilir düzeyde
5. Skor 50-74 ise: Belirsiz bölge, müzakere önerilir
6. Skor < 50 ise: İş yetersiz

ÇIKTI FORMATI (JSON):
{
  "score": <0-100>,
  "summary": "<1-2 cümlelik genel değerlendirme>",
  "requirements": [
    {"item": "<madde>", "met": true/false, "note": "<açıklama>"}
  ],
  "strengths": ["<güçlü yönler>"],
  "weaknesses": ["<zayıf yönler>"],
  "recommendation": "APPROVED" | "REJECTED" | "UNCERTAIN",
  "confidence": <0-100>
}`;

  const userPrompt = `
KATEGORİ: ${category}

İŞVEREN BRİEF'İ:
${typeof brief === "object" ? JSON.stringify(brief, null, 2) : brief}

FREELANCER TESLİMATI:
${typeof delivery === "object" ? JSON.stringify(delivery, null, 2) : delivery}

Lütfen bu teslimati brief'e göre değerlendir.`;

  // API anahtarı varsa gerçek AI çağrısı yap
  if (CONFIG.aiApiKey) {
    try {
      const response = await fetch(CONFIG.aiApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": CONFIG.aiApiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          system: systemPrompt,
          messages: [{ role: "user", content: userPrompt }],
        }),
      });

      const data = await response.json();
      const text = data.content[0].text;

      // JSON bloğunu çıkart
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.error("[AI] API call failed:", error.message);
    }
  }

  // Fallback: Simüle edilmiş AI analizi
  return simulateAIAnalysis(brief, delivery, category);
}

// ─── Simüle AI Analizi (Demo Mod) ─────────────────────
function simulateAIAnalysis(brief, delivery, category) {
  const briefText =
    typeof brief === "object" ? JSON.stringify(brief) : brief || "";
  const deliveryText =
    typeof delivery === "object" ? JSON.stringify(delivery) : delivery || "";

  // Brief'ten anahtar kelimeler çıkar
  const keywords = briefText
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 4);
  const uniqueKeywords = [...new Set(keywords)].slice(0, 10);

  // Teslimatta kaç anahtar kelime var
  const deliveryLower = deliveryText.toLowerCase();
  const matchedKeywords = uniqueKeywords.filter((kw) =>
    deliveryLower.includes(kw)
  );

  // Skor hesapla
  const keywordScore =
    uniqueKeywords.length > 0
      ? (matchedKeywords.length / uniqueKeywords.length) * 100
      : 50;

  // Uzunluk bazlı bonus
  const lengthRatio = Math.min(deliveryText.length / Math.max(briefText.length, 1), 2);
  const lengthBonus = lengthRatio * 15;

  // Kategori bazlı ağırlık
  const categoryBonus = category ? 5 : 0;

  const rawScore = Math.min(100, Math.round(keywordScore * 0.6 + lengthBonus + categoryBonus + 10));
  const score = Math.max(0, Math.min(100, rawScore));

  // Gereksinimler listesi oluştur
  const requirements = uniqueKeywords.slice(0, 6).map((kw) => ({
    item: `"${kw}" gereksinimi`,
    met: deliveryLower.includes(kw),
    note: deliveryLower.includes(kw)
      ? "Teslimat içinde bulundu"
      : "Teslimat içinde bulunamadı",
  }));

  const metCount = requirements.filter((r) => r.met).length;

  let recommendation;
  if (score >= 75) recommendation = "APPROVED";
  else if (score >= 50) recommendation = "UNCERTAIN";
  else recommendation = "REJECTED";

  return {
    score,
    summary: `Brief'teki ${requirements.length} gereksinimden ${metCount} tanesi karşılanmış. Genel uyumluluk %${score}.`,
    requirements,
    strengths:
      matchedKeywords.length > 0
        ? [`${matchedKeywords.length} anahtar gereksinim karşılanmış`]
        : ["Temel yapı mevcut"],
    weaknesses:
      matchedKeywords.length < uniqueKeywords.length
        ? [
            `${uniqueKeywords.length - matchedKeywords.length} gereksinim eksik`,
          ]
        : [],
    recommendation,
    confidence: Math.min(90, 40 + uniqueKeywords.length * 5),
  };
}

// ─── Raporu IPFS'e Yükleme (Simüle) ──────────────────
async function uploadReportToIPFS(report) {
  // Gerçek uygulamada Pinata/IPFS'e yüklenecek
  // Demo modunda hash simülasyonu
  const reportJson = JSON.stringify(report, null, 2);
  const hash = crypto.createHash("sha256").update(reportJson).digest("hex");
  const ipfsHash = `Qm${hash.substring(0, 44)}`;

  console.log("[IPFS] Report uploaded (simulated):", ipfsHash);
  console.log("[REPORT]", reportJson);

  return ipfsHash;
}

// ─── Ana İş Akışı: Teslimatı İşle ────────────────────
async function processDelivery(jobId) {
  console.log(`\n${"═".repeat(60)}`);
  console.log(`[ORACLE] Processing delivery for Job #${jobId}`);
  console.log(`${"═".repeat(60)}\n`);

  try {
    // 1. Kontratdan iş detaylarını çek
    console.log("[1/5] Fetching job details from contract...");
    const job = await contract.getJob(jobId);
    console.log(`  → Client: ${job.client}`);
    console.log(`  → Freelancer: ${job.freelancer}`);
    console.log(`  → Amount: ${ethers.formatEther(job.amount)} ETH`);
    console.log(`  → Category: ${job.category}`);

    // 2. IPFS'den brief ve teslimat çek
    console.log("\n[2/5] Fetching brief and delivery from IPFS...");
    const brief = await fetchFromIPFS(job.briefHash);
    const delivery = await fetchFromIPFS(job.deliveryHash);
    console.log(`  → Brief loaded: ${JSON.stringify(brief).substring(0, 100)}...`);
    console.log(`  → Delivery loaded: ${JSON.stringify(delivery).substring(0, 100)}...`);

    // 3. AI analizi yap
    console.log("\n[3/5] Running AI analysis...");
    const analysis = await analyzeWithAI(brief, delivery, job.category);
    console.log(`  → Score: ${analysis.score}/100`);
    console.log(`  → Recommendation: ${analysis.recommendation}`);
    console.log(`  → Confidence: ${analysis.confidence}%`);
    console.log(`  → Summary: ${analysis.summary}`);

    // 4. Raporu IPFS'e yükle
    console.log("\n[4/5] Uploading report to IPFS...");
    const reportHash = await uploadReportToIPFS(analysis);

    // 5. Skoru kontrata yaz
    console.log("\n[5/5] Submitting score to contract...");
    const tx = await contract.submitAIScore(jobId, analysis.score, reportHash);
    const receipt = await tx.wait();
    console.log(`  → Transaction hash: ${receipt.hash}`);
    console.log(`  → Gas used: ${receipt.gasUsed.toString()}`);

    console.log(`\n[ORACLE] ✅ Job #${jobId} scored: ${analysis.score}/100`);
    console.log(`  → ${analysis.recommendation === "APPROVED" ? "✅ APPROVED - 72 saat timer başladı" : analysis.recommendation === "REJECTED" ? "❌ REJECTED - Freelancer revizyon yapmalı" : "⚠️ UNCERTAIN - Müşteri kararına bırakıldı"}`);

    return analysis;
  } catch (error) {
    console.error(`[ORACLE] ❌ Error processing Job #${jobId}:`, error.message);

    // Hata durumunda güvenli mod: UNCERTAIN gönder
    try {
      const fallbackReport = {
        score: 50,
        summary: "AI analizi sırasında hata oluştu. Manuel inceleme gerekiyor.",
        requirements: [],
        recommendation: "UNCERTAIN",
        confidence: 0,
        error: error.message,
      };
      const fallbackHash = await uploadReportToIPFS(fallbackReport);
      await contract.submitAIScore(jobId, 50, fallbackHash);
      console.log("[ORACLE] ⚠️ Fallback score (50) submitted - manual review needed");
    } catch (fallbackError) {
      console.error("[ORACLE] ❌ Fallback also failed:", fallbackError.message);
    }
  }
}

// ─── Event Listener: WorkDelivered ────────────────────
function startListening() {
  console.log(`
╔════════════════════════════════════════════════════════╗
║       🤖 AI Oracle Service - FreelanceEscrow          ║
║       Listening for WorkDelivered events...            ║
╠════════════════════════════════════════════════════════╣
║  RPC:      ${CONFIG.rpcUrl.padEnd(42)} ║
║  Contract: ${CONFIG.contractAddress.substring(0, 42)} ║
║  Oracle:   ${wallet.address.substring(0, 42)} ║
╚════════════════════════════════════════════════════════╝
  `);

  // WorkDelivered event'ini dinle
  contract.on("WorkDelivered", async (jobId, freelancer, deliveryHash, event) => {
    console.log(`\n🔔 [EVENT] WorkDelivered received!`);
    console.log(`  → Job ID: ${jobId}`);
    console.log(`  → Freelancer: ${freelancer}`);
    console.log(`  → Delivery Hash: ${deliveryHash}`);
    console.log(`  → Block: ${event.log.blockNumber}`);

    await processDelivery(jobId);
  });

  // JobCreated event'ini de logla
  contract.on("JobCreated", (jobId, client, amount, briefHash, category) => {
    console.log(`\n📋 [EVENT] New Job Created!`);
    console.log(`  → Job ID: ${jobId}`);
    console.log(`  → Client: ${client}`);
    console.log(`  → Amount: ${ethers.formatEther(amount)} ETH`);
    console.log(`  → Category: ${category}`);
  });

  // Bağlantı durumu
  provider.on("error", (error) => {
    console.error("[PROVIDER] Connection error:", error.message);
  });
}

// ─── Başlat ───────────────────────────────────────────
startListening();

console.log("\n[ORACLE] Service started. Press Ctrl+C to stop.\n");
