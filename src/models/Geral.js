import mongoose from "mongoose";

const GeralSchema = new mongoose.Schema({
  whatsapp: {
    type: String,
  },
  telefone: {
    type: String,
  },
  email: {
    type: String,
  },
  cnpj: {
    type: String,
    default: "",
  },
  endereco: {
    type: String,
  },
  linkEndereco: {
    type: String,
  },
  instagram: {
    type: String,
  },
  facebook: {
    type: String,
  },
  linkedin: {
    type: String,
  },
  youtube: {
    type: String,
  },
  tiktok: {
    type: String,
  },
  horarios: [
    {
      dias: String,
      content: String,
    },
  ],
  tags: [
    {
      name: { type: String, default: "" },
      content: { type: String, default: "" },
    },
  ],
  atributes: [
    {
      name: { type: String, required: true },
      content: { type: String, default: "" },
      primary: { type: Boolean, default: false },
    },
  ],
  variations: [
    {
      name: { type: String, required: true },
    },
  ],
  brands: [
    {
      name: { type: String, required: true },
      defaultVariation: { type: String, default: "" },
      image: { type: String, default: "" },
    },
  ],
});

const Geral = mongoose.model("Geral", GeralSchema);

export default Geral;
