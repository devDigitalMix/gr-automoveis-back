import Geral from "../models/Geral.js";

async function getGeralRepository() {
  return Geral.findOne().sort({ _id: -1 });
}

async function createGeralRepository(data) {
  return Geral.create(data);
}

async function updateGeralRepository(data) {
  return Geral.findOneAndUpdate({}, data, { sort: { _id: -1 }, new: true });
}

async function addAtributeRepository(atribute) {
  return Geral.findOneAndUpdate(
    {},
    { $push: { atributes: atribute } },
    { sort: { _id: -1 }, new: true },
  );
}

async function updateAtributeRepository(atributeId, data) {
  return Geral.findOneAndUpdate(
    { "atributes._id": atributeId },
    {
      $set: {
        "atributes.$.name": data.name,
        "atributes.$.content": data.content,
        "atributes.$.primary": data.primary,
      },
    },
    { new: true },
  );
}

async function removeAtributeRepository(atributeId) {
  return Geral.findOneAndUpdate(
    {},
    { $pull: { atributes: { _id: atributeId } } },
    { sort: { _id: -1 }, new: true },
  );
}

async function addVariationRepository(variation) {
  return Geral.findOneAndUpdate(
    {},
    { $push: { variations: variation } },
    { sort: { _id: -1 }, new: true },
  );
}

async function updateVariationRepository(variationId, data) {
  return Geral.findOneAndUpdate(
    { "variations._id": variationId },
    { $set: { "variations.$.name": data.name } },
    { new: true },
  );
}

async function removeVariationRepository(variationId) {
  return Geral.findOneAndUpdate(
    {},
    { $pull: { variations: { _id: variationId } } },
    { sort: { _id: -1 }, new: true },
  );
}

async function addBrandRepository(brand) {
  return Geral.findOneAndUpdate(
    {},
    { $push: { brands: brand } },
    { sort: { _id: -1 }, new: true },
  );
}

async function updateBrandRepository(brandId, data) {
  return Geral.findOneAndUpdate(
    { "brands._id": brandId },
    {
      $set: {
        "brands.$.name": data.name,
        "brands.$.defaultVariation": data.defaultVariation,
        "brands.$.image": data.image,
      },
    },
    { new: true },
  );
}

async function removeBrandRepository(brandId) {
  return Geral.findOneAndUpdate(
    {},
    { $pull: { brands: { _id: brandId } } },
    { sort: { _id: -1 }, new: true },
  );
}

export default {
  getGeralRepository,
  createGeralRepository,
  updateGeralRepository,
  addAtributeRepository,
  updateAtributeRepository,
  removeAtributeRepository,
  addVariationRepository,
  updateVariationRepository,
  removeVariationRepository,
  addBrandRepository,
  updateBrandRepository,
  removeBrandRepository,
};
