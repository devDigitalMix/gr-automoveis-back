import mongoose from "mongoose";

const BannerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  brand: {
    type: String,
    required: false,
    default: "",
  },
  image: {
    type: String,
    required: true,
  },
  imageV2: {
    type: String,
    required: false,
  },
  imageV3: {
    type: String,
    required: false,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
  },
  hasBackground: {
    type: Boolean,
    default: false,
  },
  hasText: {
    type: Boolean,
    default: true,
  },
});

const Banner = mongoose.model("Banner", BannerSchema);

export default Banner;
