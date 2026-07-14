import { generateGoogleFeed, generateMetaFeed } from "../services/feed.service.js";

function sendFeed(res, xml) {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  // Cache de 1h — os crawlers não precisam de resposta em tempo real
  res.setHeader("Cache-Control", "public, max-age=3600");
  return res.status(200).send(xml);
}

async function googleFeedController(req, res) {
  try {
    const xml = await generateGoogleFeed();
    return sendFeed(res, xml);
  } catch (error) {
    console.error("[Feed] Erro ao gerar feed Google:", error);
    return res.status(500).send("Erro ao gerar feed");
  }
}

async function metaFeedController(req, res) {
  try {
    const xml = await generateMetaFeed();
    return sendFeed(res, xml);
  } catch (error) {
    console.error("[Feed] Erro ao gerar feed Meta:", error);
    return res.status(500).send("Erro ao gerar feed");
  }
}

export default { googleFeedController, metaFeedController };
