import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  brand: {
    type: String,
  },
  value: {
    type: Number,
    required: true,
  },
  // Nome exibido para o valor padrão (substitui "Padrão"); vazio usa o da marca
  defaultVariationName: {
    type: String,
    default: "",
  },
  mainImage: {
    type: String,
  },
  // Carro em destaque na página principal (máximo de 3 ao mesmo tempo)
  featured: {
    type: Boolean,
    default: false,
  },
  desc: {
    type: String,
  },
  text: {
    type: String,
  },
  gallery: {
    type: Array,
  },
  category: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
  ],
  atributes: [
    {
      name: String,
      content: String,
      primary: Boolean,
    },
  ],
  variations: [
    {
      name: String,
      value: Number,
    },
  ],
});

const Product = mongoose.model("Product", ProductSchema);

export default Product;
