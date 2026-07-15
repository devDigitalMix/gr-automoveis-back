import bannerRepositories from "../repositories/banner.repositories.js";

async function getAllBannersService() {
  const banners = await bannerRepositories.getAllBannersRepository();
  return banners;
}

async function createBannerService(data) {
  // Produto e marca são opcionais — banner pode ser criado só com nome e imagem
  if (!data.name || !data.image)
    throw new Error("Preencha todos os campos necessários");

  const newBanner = await bannerRepositories.createBannerRepository(data);
  if (newBanner) return newBanner;
}

async function getBannerByIdService(id) {
  const banner = await bannerRepositories.findByIdBannerRepository(id);
  if (!banner) throw new Error("Banner não encontrado");
  return banner;
}

async function updateBannerService(id, data) {
  // if (
  //   !data.name &&
  //   !data.brand &&
  //   !data.image &&
  //   !data.imageV2 &&
  //   !data.imageV3
  // )
  //   throw new Error("Envie pelo menos um campo");
  const banner = await bannerRepositories.findByIdBannerRepository(id);
  if (!banner) throw new Error("Banner não encontrado");
  const bannerATT = await bannerRepositories.updateBannerRepository(id, data);
  return bannerATT;
}

async function deleteBannerService(id) {
  const banner = await bannerRepositories.findByIdBannerRepository(id);
  if (!banner) throw new Error("Banner não encontrado");
  await bannerRepositories.deleteBannerRepository(id);
  return;
}

export default {
  getAllBannersService,
  createBannerService,
  updateBannerService,
  deleteBannerService,
  getBannerByIdService,
};
