import geralRepositories from "../repositories/geral.repositories.js";
import productRepositories from "../repositories/product.repositories.js";

async function getGeralService() {
  const geral = await geralRepositories.getGeralRepository();
  if (!geral) {
    createGeralService({
      whatsapp: "(00) 00000-0000",
      telefone: "(00) 0000-0000",
      email: "email@dominio.com",
      endereco: "Rua Exemplo, 123",
      linkEndereco: "https://maps.google.com/?q=Rua+Exemplo,+123",
      instagram: "https://www.instagram.com/exemplo",
      facebook: "https://www.facebook.com/exemplo",
      linkedin: "https://www.linkedin.com/in/exemplo",
      youtube: "https://www.youtube.com/channel/exemplo",
      tiktok: "https://www.tiktok.com/@exemplo",
      horarios: [
        { dias: "Segunda a Sexta", content: "08:00 - 18:00" },
        { dias: "Sábado", content: "09:00 - 14:00" },
        { dias: "Domingo", content: "Fechado" },
      ],
    });
  }
  return geral;
}

async function createGeralService(data) {
  const nGeral = await geralRepositories.getGeralRepository();
  if (nGeral) return nGeral;
  const newGeral = await geralRepositories.createGeralRepository(data);
  if (newGeral) return newGeral;
}

async function updateGeralService(data) {
  if (!data || Object.keys(data).length === 0)
    throw new Error("Envie pelo menos um campo");
  const geral = await geralRepositories.getGeralRepository();
  if (!geral) throw new Error("Geral não encontrado");

  // Atributos, variações e marcas têm endpoints próprios — nunca sobrescrever via update geral
  const { atributes, variations, brands, _id, __v, ...safeData } = data;

  const geralATT = await geralRepositories.updateGeralRepository(safeData);
  return geralATT;
}

async function addAtributeService(data) {
  if (!data.name) throw new Error("O campo 'name' é obrigatório");

  const geral = await geralRepositories.getGeralRepository();
  if (!geral) throw new Error("Geral não encontrado");

  const duplicate = geral.atributes.find(
    (a) => a.name.toLowerCase() === data.name.toLowerCase(),
  );
  if (duplicate) throw new Error("Já existe um atributo com esse nome");

  const updated = await geralRepositories.addAtributeRepository({
    name: data.name,
    content: data.content ?? "",
    primary: data.primary ?? false,
  });
  return updated.atributes;
}

async function updateAtributeService(atributeId, data) {
  if (!data.name) throw new Error("O campo 'name' é obrigatório");

  const geral = await geralRepositories.getGeralRepository();
  if (!geral) throw new Error("Geral não encontrado");

  const exists = geral.atributes.id(atributeId);
  if (!exists) throw new Error("Atributo não encontrado");

  const updated = await geralRepositories.updateAtributeRepository(atributeId, {
    name: data.name,
    content: data.content ?? exists.content,
    primary: data.primary ?? exists.primary,
  });
  return updated.atributes;
}

async function removeAtributeService(atributeId) {
  const geral = await geralRepositories.getGeralRepository();
  if (!geral) throw new Error("Geral não encontrado");

  const exists = geral.atributes.id(atributeId);
  if (!exists) throw new Error("Atributo não encontrado");

  const updated = await geralRepositories.removeAtributeRepository(atributeId);
  return updated.atributes;
}

async function addVariationService(data) {
  if (!data.name) throw new Error("O campo 'name' é obrigatório");

  const geral = await geralRepositories.getGeralRepository();
  if (!geral) throw new Error("Geral não encontrado");

  const duplicate = geral.variations.find(
    (v) => v.name.toLowerCase() === data.name.toLowerCase(),
  );
  if (duplicate) throw new Error("Já existe uma variação com esse nome");

  const updated = await geralRepositories.addVariationRepository({
    name: data.name,
  });
  return updated.variations;
}

async function updateVariationService(variationId, data) {
  if (!data.name) throw new Error("O campo 'name' é obrigatório");

  const geral = await geralRepositories.getGeralRepository();
  if (!geral) throw new Error("Geral não encontrado");

  const exists = geral.variations.id(variationId);
  if (!exists) throw new Error("Variação não encontrada");

  const oldName = exists.name;
  const updated = await geralRepositories.updateVariationRepository(
    variationId,
    { name: data.name },
  );

  // Cascateia para todos os produtos que usam essa variação
  if (oldName !== data.name) {
    await productRepositories.updateVariationNameInProductsRepository(
      oldName,
      data.name,
    );
  }

  return updated.variations;
}

async function removeVariationService(variationId) {
  const geral = await geralRepositories.getGeralRepository();
  if (!geral) throw new Error("Geral não encontrado");

  const exists = geral.variations.id(variationId);
  if (!exists) throw new Error("Variação não encontrada");

  const name = exists.name;
  const updated =
    await geralRepositories.removeVariationRepository(variationId);

  // Remove essa variação de todos os produtos
  await productRepositories.removeVariationFromProductsRepository(name);

  return updated.variations;
}

async function addBrandService(data) {
  if (!data.name) throw new Error("O campo 'name' é obrigatório");

  const geral = await geralRepositories.getGeralRepository();
  if (!geral) throw new Error("Geral não encontrado");

  const duplicate = (geral.brands || []).find(
    (b) => b.name.toLowerCase() === data.name.toLowerCase(),
  );
  if (duplicate) throw new Error("Já existe uma marca com esse nome");

  const updated = await geralRepositories.addBrandRepository({
    name: data.name,
    defaultVariation: data.defaultVariation ?? "",
    image: data.image ?? "",
  });
  return updated.brands;
}

async function updateBrandService(brandId, data) {
  if (!data.name) throw new Error("O campo 'name' é obrigatório");

  const geral = await geralRepositories.getGeralRepository();
  if (!geral) throw new Error("Geral não encontrado");

  const exists = geral.brands.id(brandId);
  if (!exists) throw new Error("Marca não encontrada");

  const oldName = exists.name;
  const updated = await geralRepositories.updateBrandRepository(brandId, {
    name: data.name,
    defaultVariation: data.defaultVariation ?? exists.defaultVariation ?? "",
    image: data.image !== undefined ? data.image : (exists.image ?? ""),
  });

  // Cascateia nome da marca para todos os produtos
  if (oldName !== data.name) {
    await productRepositories.updateBrandInProductsRepository(oldName, data.name);
  }

  return updated.brands;
}

async function removeBrandService(brandId) {
  const geral = await geralRepositories.getGeralRepository();
  if (!geral) throw new Error("Geral não encontrado");

  const exists = geral.brands.id(brandId);
  if (!exists) throw new Error("Marca não encontrada");

  const updated = await geralRepositories.removeBrandRepository(brandId);
  return updated.brands;
}

export default {
  getGeralService,
  createGeralService,
  updateGeralService,
  addAtributeService,
  updateAtributeService,
  removeAtributeService,
  addVariationService,
  updateVariationService,
  removeVariationService,
  addBrandService,
  updateBrandService,
  removeBrandService,
};
