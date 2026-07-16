import Banner from "../models/Banner.js";

async function getAllBannersRepository() {
  return Banner.find().sort({ _id: -1 }).lean();
}

async function createBannerRepository(data) {
  return Banner.create(data);
}

async function updateBannerRepository(id, data) {
  const updateData = { ...data };

  if (data.removeImageV2 === "true") {
    updateData.imageV2 = null; // ou undefined, dependendo da estrutura
  }

  if (data.removeImageV3 === "true") {
    updateData.imageV3 = null;
  }

  delete updateData.removeImageV2;
  delete updateData.removeImageV3;

  return Banner.findByIdAndUpdate(id, { $set: updateData }, {
    new: true,
  });
}

async function deleteBannerRepository(id) {
  return Banner.findByIdAndDelete(id);
}

async function findByIdBannerRepository(id) {
  return Banner.findById(id);
}

// Verifica se OUTRO banner (diferente de excludeId) usa a mesma key de
// imagem do S3, para não apagar uma imagem compartilhada.
async function existsOtherBannerUsingImageRepository(key, excludeId) {
  return Banner.exists({
    _id: { $ne: excludeId },
    $or: [{ image: key }, { imageV2: key }, { imageV3: key }],
  });
}

export default {
  getAllBannersRepository,
  createBannerRepository,
  updateBannerRepository,
  deleteBannerRepository,
  findByIdBannerRepository,
  existsOtherBannerUsingImageRepository,
};
